import { GoogleGenAI, Type } from '@google/genai';
import type { LanguageCode, StructuredSymptomSummary } from '../src/types/healthcare';
import {
  computeUnclearFields,
  deterministicPrescriptionExtractor,
  deterministicSymptomProcessor,
} from '../src/utils/careLogic';

function getConfiguredApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function isGeminiConfigured(): boolean {
  return getConfiguredApiKey() !== null;
}

async function withTransientRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = /503|UNAVAILABLE|429|ECONNRESET|ETIMEDOUT/i.test(msg);
      if (!isTransient || attempt === maxRetries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

export async function summarizeSymptomsWithAI(params: {
  transcript: string;
  language: LanguageCode;
  forceDemo?: boolean;
}): Promise<{
  mode: 'gemini' | 'demo';
  warning?: string;
  summary: StructuredSymptomSummary;
}> {
  const apiKey = getConfiguredApiKey();
  if (!apiKey || params.forceDemo) {
    return {
      mode: 'demo',
      warning: 'Demo AI mode — responses are sample-generated.',
      summary: deterministicSymptomProcessor(params.transcript, params.language),
    };
  }

  const ai = createGeminiClient(apiKey);
  const systemInstruction = `You are VaaniCare's clinical communication organizer for Indian patients.
Your role is ONLY to translate and structure what the patient explicitly stated so a doctor can read it clearly.
STRICT SAFETY RULES:
1. NEVER provide a medical diagnosis, differential diagnosis, or treatment recommendation.
2. NEVER recommend or change medications.
3. NEVER invent symptoms, severity, duration, triggers, or patient medical history not present in the transcript.
4. If severity is not explicitly mentioned by the patient, set severity to null.
5. If duration is not explicitly mentioned, set duration to "Not specified by patient" (and in Hindi "मरीज़ द्वारा अवधि नहीं बताई गई").
6. Preserve the original_transcript verbatim.
7. Provide clear, patient-friendly English and Hindi structured summaries.`;

  const prompt = `Patient preferred language code: ${params.language}
Patient original transcript:
"""
${params.transcript}
"""

Organize ONLY the reported information into the structured JSON schema.`;

  const summaryBlockSchema = {
    type: Type.OBJECT,
    properties: {
      chief_complaint: { type: Type.STRING },
      symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
      duration: { type: Type.STRING },
      severity: { type: Type.STRING, nullable: true },
      associated_symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
      patient_context: { type: Type.ARRAY, items: { type: Type.STRING } },
      doctor_questions: { type: Type.ARRAY, items: { type: Type.STRING } },
    },
    required: [
      'chief_complaint',
      'symptoms',
      'duration',
      'associated_symptoms',
      'patient_context',
      'doctor_questions',
    ],
  };

  const response = await withTransientRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            original_transcript: { type: Type.STRING },
            translated_transcript: { type: Type.STRING },
            chief_complaint: { type: Type.STRING },
            symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            duration: { type: Type.STRING },
            severity: { type: Type.STRING, nullable: true },
            associated_symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
            patient_context: { type: Type.ARRAY, items: { type: Type.STRING } },
            doctor_questions: { type: Type.ARRAY, items: { type: Type.STRING } },
            uncertain_information: { type: Type.ARRAY, items: { type: Type.STRING } },
            english_summary: summaryBlockSchema,
            hindi_summary: summaryBlockSchema,
          },
          required: [
            'original_transcript',
            'translated_transcript',
            'chief_complaint',
            'symptoms',
            'duration',
            'associated_symptoms',
            'patient_context',
            'doctor_questions',
            'uncertain_information',
            'english_summary',
            'hindi_summary',
          ],
        },
      },
    })
  );

  const text = (response.text ?? '{}').trim();
  const parsed = JSON.parse(text) as StructuredSymptomSummary;
  parsed.original_transcript = params.transcript;
  return {
    mode: 'gemini',
    summary: parsed,
  };
}

export async function extractPrescriptionWithAI(params: {
  fileName: string;
  mimeType: string;
  base64Data?: string;
  useSampleDemo?: boolean;
}) {
  const apiKey = getConfiguredApiKey();
  if (!apiKey || params.useSampleDemo || !params.base64Data) {
    return {
      mode: 'demo' as const,
      warning: 'Demo AI mode — responses are sample-generated.',
      extracted: deterministicPrescriptionExtractor(params.fileName),
    };
  }

  const ai = createGeminiClient(apiKey);
  const systemInstruction = `You are VaaniCare's prescription reading assistant.
Extract ONLY clearly legible text from the uploaded medical prescription image or PDF.
CRITICAL SAFETY RULES:
1. NEVER guess illegible medicine names, strengths, dosages, frequencies, or durations.
2. Whenever ANY field (name, strength, dosage_instructions, frequency, duration) is illegible, cut off, smudged, or uncertain, write the exact string "Needs verification" for that field and include that field name in unclear_fields.
3. Provide simple, calm, non-diagnostic explanations in English and Hindi explaining what the written instructions mean for the patient.`;

  const response = await withTransientRetry(() =>
    ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: params.mimeType,
              data: params.base64Data!,
            },
          },
          {
            text: 'Extract prescription metadata and each medicine card using the required JSON schema. Mark unclear fields as "Needs verification".',
          },
        ],
      },
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            prescriptionDate: { type: Type.STRING },
            doctorName: { type: Type.STRING },
            clinicName: { type: Type.STRING },
            doctorInstructions: { type: Type.STRING },
            medicines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  strength: { type: Type.STRING },
                  dosage_instructions: { type: Type.STRING },
                  frequency: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  simple_explanation_en: { type: Type.STRING },
                  simple_explanation_hi: { type: Type.STRING },
                },
                required: [
                  'name',
                  'strength',
                  'dosage_instructions',
                  'frequency',
                  'duration',
                  'simple_explanation_en',
                  'simple_explanation_hi',
                ],
              },
            },
          },
          required: [
            'prescriptionDate',
            'doctorName',
            'clinicName',
            'doctorInstructions',
            'medicines',
          ],
        },
      },
    })
  );

  const text = (response.text ?? '{}').trim();
  const raw = JSON.parse(text) as {
    prescriptionDate: string;
    doctorName: string;
    clinicName: string;
    doctorInstructions: string;
    medicines: Array<{
      name: string;
      strength: string;
      dosage_instructions: string;
      frequency: string;
      duration: string;
      simple_explanation_en: string;
      simple_explanation_hi: string;
    }>;
  };

  const medicines = (raw.medicines ?? []).map((med, index) => ({
    id: `med-${Date.now()}-${index}`,
    ...med,
    unclear_fields: computeUnclearFields(med),
    verifiedByUser: false,
  }));

  return {
    mode: 'gemini' as const,
    extracted: {
      prescriptionDate: raw.prescriptionDate || 'Needs verification',
      doctorName: raw.doctorName || 'Needs verification',
      clinicName: raw.clinicName || 'Clinic name not listed',
      doctorInstructions: raw.doctorInstructions || 'Follow doctor advice as written on prescription.',
      fileName: params.fileName,
      fileType: params.mimeType,
      aiMode: 'gemini' as const,
      confirmedByUser: false,
      isDemo: false,
      medicines,
    },
  };
}
