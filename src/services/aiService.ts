import type { LanguageCode, Prescription, StructuredSymptomSummary } from '../types/healthcare';

export interface SummarizeSymptomsResponse {
  mode: 'gemini' | 'demo';
  warning?: string;
  summary: StructuredSymptomSummary;
}

export interface ExtractPrescriptionResponse {
  mode: 'gemini' | 'demo';
  warning?: string;
  extracted: Omit<Prescription, 'id' | 'patientId' | 'uploadedAt' | 'previewUrl' | 'sharedWithDoctor'>;
}

export async function summarizeSymptomsApi(
  transcript: string,
  language: LanguageCode,
  forceDemo = false
): Promise<SummarizeSymptomsResponse> {
  const res = await fetch('/api/ai/summarize-symptoms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, language, forceDemo }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to summarize symptoms.');
  }
  return data as SummarizeSymptomsResponse;
}

export async function extractPrescriptionApi(payload: {
  fileName: string;
  mimeType: string;
  base64Data?: string;
  useSampleDemo?: boolean;
}): Promise<ExtractPrescriptionResponse> {
  const res = await fetch('/api/ai/extract-prescription', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Failed to extract prescription.');
  }
  return data as ExtractPrescriptionResponse;
}

export async function fetchAiHealthStatus(): Promise<{ status: string; aiMode: 'gemini' | 'demo' }> {
  const res = await fetch('/api/health');
  if (!res.ok) {
    return { status: 'error', aiMode: 'demo' };
  }
  return res.json();
}
