import type {
  DoctorAccessConsent,
  ExtractedMedicine,
  HealthRecordItem,
  HealthRecordType,
  LanguageCode,
  MedicationLog,
  MedicationSchedule,
  Prescription,
  StructuredSymptomSummary,
} from '../types/healthcare';

export interface AdherenceStats {
  totalDue: number;
  taken: number;
  missed: number;
  remaining: number;
  percentage: number;
}

export function calculateAdherenceStats(
  schedules: MedicationSchedule[],
  logs: MedicationLog[],
  todayDate: string
): AdherenceStats {
  const activeSchedules = schedules.filter((s) => s.verified && s.status !== 'paused');
  const activeIds = new Set(activeSchedules.map((s) => s.id));

  const todayLogs = logs.filter((log) => log.date === todayDate && activeIds.has(log.scheduleId));
  const taken = todayLogs.filter((l) => l.status === 'taken').length;
  const missed = todayLogs.filter((l) => l.status === 'missed').length;
  const remaining = todayLogs.filter((l) => l.status === 'upcoming').length;
  const totalDue = todayLogs.length;
  const percentage = totalDue > 0 ? Math.round((taken / totalDue) * 100) : 0;

  return { totalDue, taken, missed, remaining, percentage };
}

const UNCLEAR_VALUES = new Set(['', 'unclear', 'needs verification', 'unknown', 'illegible']);

export function isFieldUnclear(value: string): boolean {
  return UNCLEAR_VALUES.has(value.trim().toLowerCase());
}

export function computeUnclearFields(med: Pick<ExtractedMedicine, 'name' | 'strength' | 'dosage_instructions' | 'frequency' | 'duration'>) {
  const unclear: Array<'name' | 'strength' | 'dosage_instructions' | 'frequency' | 'duration'> = [];
  if (isFieldUnclear(med.name)) unclear.push('name');
  if (isFieldUnclear(med.strength)) unclear.push('strength');
  if (isFieldUnclear(med.dosage_instructions)) unclear.push('dosage_instructions');
  if (isFieldUnclear(med.frequency)) unclear.push('frequency');
  if (isFieldUnclear(med.duration)) unclear.push('duration');
  return unclear;
}

export function canScheduleMedicine(medicine: ExtractedMedicine): boolean {
  if (!medicine.verifiedByUser) {
    return false;
  }
  const unclear = computeUnclearFields(medicine);
  return unclear.length === 0;
}

export function canDoctorAccessRecord(
  consent: DoctorAccessConsent,
  recordType: 'symptom' | 'prescription' | 'adherence',
  recordId?: string
): boolean {
  if (!consent.granted) {
    return false;
  }
  if (recordType === 'adherence') {
    return consent.includeMedicationAdherence;
  }
  if (recordType === 'symptom') {
    return recordId ? consent.sharedSymptomReportIds.includes(recordId) : consent.sharedSymptomReportIds.length > 0;
  }
  if (recordType === 'prescription') {
    return recordId ? consent.sharedPrescriptionIds.includes(recordId) : consent.sharedPrescriptionIds.length > 0;
  }
  return false;
}

/**
 * Deterministic fallback processor when Gemini API credentials are not configured.
 * Strictly avoids fabricating symptoms, severity, duration, or medical history.
 */
export function deterministicSymptomProcessor(
  rawTranscript: string,
  language: LanguageCode
): StructuredSymptomSummary {
  const cleaned = rawTranscript.trim();
  const lower = cleaned.toLowerCase();

  const symptomRules: Array<{ pattern: RegExp; en: string; hi: string }> = [
    { pattern: /bukhar|बुखार|fever|tap|तापा|jwara/i, en: 'Fever', hi: 'बुखार' },
    { pattern: /sir\s*dard|sar\s*(mein\s*)?dard|सिर\s*दर्द|सर\s*दर्द|headache/i, en: 'Headache', hi: 'सिर दर्द' },
    { pattern: /kamzori|कमज़ोरी|कमजोरी|weakness|fatigue|thakan|थकान/i, en: 'General weakness', hi: 'कमज़ोरी' },
    { pattern: /khansi|खांसी|खाँसी|cough/i, en: 'Cough', hi: 'खांसी' },
    { pattern: /gala|गले|sore throat|throat pain/i, en: 'Throat discomfort', hi: 'गले में तकलीफ़' },
    { pattern: /pet\s*(mein\s*)?dard|पेट\s*दर्द|stomach\s*(pain|ache)/i, en: 'Stomach pain', hi: 'पेट दर्द' },
    { pattern: /chakkar|चक्कर|dizziness|dizzy/i, en: 'Dizziness', hi: 'चक्कर आना' },
    { pattern: /ulti|उल्टी|vomit|nausea|जी मचलाना/i, en: 'Nausea or vomiting', hi: 'जी मचलाना / उल्टी' },
    { pattern: /body\s*ache|badan\s*dard|बदन\s*दर्द|joint pain/i, en: 'Body ache', hi: 'बदन दर्द' },
    { pattern: /sans|सांस|breath/i, en: 'Breathing discomfort', hi: 'सांस लेने में तकलीफ़' },
  ];

  const matched = symptomRules.filter((r) => r.pattern.test(lower));
  const symptomsEn = matched.map((m) => m.en);
  const symptomsHi = matched.map((m) => m.hi);

  let durationEn = 'Not specified by patient';
  let durationHi = 'मरीज़ द्वारा अवधि नहीं बताई गई';
  if (/kal\s*se|कल\s*से|yesterday|1\s*day|ek\s*din|एक\s*दिन/i.test(lower)) {
    durationEn = 'Approximately 1 day (since yesterday)';
    durationHi = 'लगभग 1 दिन (कल से)';
  } else if (/do\s*din|2\s*din|दो\s*दिन|2\s*days/i.test(lower)) {
    durationEn = 'Approximately 2 days';
    durationHi = 'लगभग 2 दिन';
  } else if (/teen\s*din|3\s*din|तीन\s*दिन|3\s*days/i.test(lower)) {
    durationEn = 'Approximately 3 days';
    durationHi = 'लगभग 3 दिन';
  } else if (/hafte|week|सप्ताह|हफ़्ते/i.test(lower)) {
    durationEn = 'Approximately 1 week';
    durationHi = 'लगभग 1 सप्ताह';
  }

  let severityEn: string | null = null;
  let severityHi: string | null = null;
  if (/bahut\s*tez|tez|severe|बहुत\s*तेज़|ज़्यादा|heavy|intense/i.test(lower)) {
    severityEn = 'Reported as severe/high by patient';
    severityHi = 'मरीज़ ने तेज़ / अधिक बताया';
  } else if (/halka|mild|थोड़ा|हल्का/i.test(lower)) {
    severityEn = 'Reported as mild by patient';
    severityHi = 'मरीज़ ने हल्का बताया';
  }

  const uncertain: string[] = [];
  if (durationEn === 'Not specified by patient') {
    uncertain.push('Symptom onset / duration not mentioned');
  }
  if (!severityEn) {
    uncertain.push('Severity not reported by patient');
  }
  if (symptomsEn.length === 0) {
    uncertain.push('Specific clinical symptom keywords require direct review of transcript');
  }

  const chiefEn = symptomsEn.length > 0 ? symptomsEn[0] : 'Patient-reported symptoms (see transcript)';
  const chiefHi = symptomsHi.length > 0 ? symptomsHi[0] : 'मरीज़ द्वारा बताए गए लक्षण (मूल विवरण देखें)';

  const finalSymptomsEn = symptomsEn.length > 0 ? symptomsEn : [cleaned || 'No transcript text provided'];
  const finalSymptomsHi = symptomsHi.length > 0 ? symptomsHi : [cleaned || 'कोई विवरण उपलब्ध नहीं'];

  const doctorQuestionsEn = [
    ...(severityEn ? [] : ['How severe are the symptoms on a scale of mild to severe?']),
    ...(durationEn === 'Not specified by patient' ? ['Exactly when did these symptoms begin?'] : []),
    'Are you currently taking any medicines or managing existing conditions like diabetes or blood pressure?',
  ];
  const doctorQuestionsHi = [
    ...(severityHi ? [] : ['लक्षण हल्के हैं या बहुत तेज़ हैं?']),
    ...(durationEn === 'Not specified by patient' ? ['ये लक्षण कब से शुरू हुए हैं?'] : []),
    'क्या आप अभी कोई अन्य दवाई ले रहे हैं या ब्लड प्रेशर / शुगर जैसी कोई स्थिति है?',
  ];

  const translated =
    language === 'hi'
      ? `${finalSymptomsEn.join(', ')}${durationEn !== 'Not specified by patient' ? ` (${durationEn})` : ''}`
      : cleaned;

  return {
    original_transcript: cleaned,
    translated_transcript: translated,
    chief_complaint: chiefEn,
    symptoms: finalSymptomsEn,
    duration: durationEn,
    severity: severityEn,
    associated_symptoms: finalSymptomsEn.slice(1),
    patient_context: [],
    doctor_questions: doctorQuestionsEn,
    uncertain_information: uncertain,
    english_summary: {
      chief_complaint: chiefEn,
      symptoms: finalSymptomsEn,
      duration: durationEn,
      severity: severityEn,
      associated_symptoms: finalSymptomsEn.slice(1),
      patient_context: [],
      doctor_questions: doctorQuestionsEn,
    },
    hindi_summary: {
      chief_complaint: chiefHi,
      symptoms: finalSymptomsHi,
      duration: durationHi,
      severity: severityHi,
      associated_symptoms: finalSymptomsHi.slice(1),
      patient_context: [],
      doctor_questions: doctorQuestionsHi,
    },
  };
}

export function deterministicPrescriptionExtractor(fileName: string): Omit<Prescription, 'id' | 'patientId' | 'uploadedAt' | 'previewUrl' | 'sharedWithDoctor'> {
  return {
    prescriptionDate: '27 November 2026',
    doctorName: 'Dr. Arun Sharma (Sample Clinic)',
    clinicName: 'Shubham Medical Centre & Clinic (Demo)',
    doctorInstructions: 'Warm water gargles, rest, and adequate fluid intake. Review after 5 days if symptoms persist.',
    fileName: fileName || 'sample_prescription_27nov2026.jpg',
    fileType: 'image/jpeg',
    aiMode: 'demo',
    confirmedByUser: false,
    isDemo: true,
    medicines: [
      {
        id: `med-demo-${Date.now()}-1`,
        name: 'Paracetamol',
        strength: '500 mg (demo extracted)',
        dosage_instructions: '1 tablet after food',
        frequency: 'Needs verification',
        duration: '5 days',
        simple_explanation_en: 'Commonly prescribed for fever or mild pain relief. Confirm exact frequency on the prescription before scheduling.',
        simple_explanation_hi: 'बुखार या हल्के दर्द में आराम के लिए दी जाती है। रिमाइंडर सेट करने से पहले पर्चे पर दिन में कितनी बार लेनी है, इसकी पुष्टि करें।',
        unclear_fields: ['frequency'],
        verifiedByUser: false,
      },
      {
        id: `med-demo-${Date.now()}-2`,
        name: 'Cetirizine',
        strength: '10 mg (demo extracted)',
        dosage_instructions: '1 tablet at bedtime',
        frequency: 'Once daily (HS)',
        duration: '5 days',
        simple_explanation_en: 'Usually taken once at night for allergy or cold symptoms.',
        simple_explanation_hi: 'आमतौर पर जुकाम या एलर्जी के लिए रात को सोने से पहले एक बार ली जाती है।',
        unclear_fields: [],
        verifiedByUser: false,
      },
    ],
  };
}

export function filterHealthHistory(
  records: HealthRecordItem[],
  searchQuery: string,
  typeFilter: 'all' | HealthRecordType | 'shared'
): HealthRecordItem[] {
  const q = searchQuery.trim().toLowerCase();
  return records.filter((record) => {
    if (typeFilter === 'shared' && !record.sharedWithDoctor) {
      return false;
    }
    if (typeFilter !== 'all' && typeFilter !== 'shared' && record.type !== typeFilter) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      record.title.toLowerCase().includes(q) ||
      record.subtitle.toLowerCase().includes(q) ||
      record.date.toLowerCase().includes(q)
    );
  });
}
