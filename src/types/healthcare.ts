export type LanguageCode =
  | 'en'
  | 'hi'
  | 'bn'
  | 'ta'
  | 'te'
  | 'mr'
  | 'kn'
  | 'ml'
  | 'gu'
  | 'pa';

export type UiLanguageCode = 'en' | 'hi';

export type NavPage =
  | 'dashboard'
  | 'voice'
  | 'scanner'
  | 'medicines'
  | 'history'
  | 'doctor'
  | 'settings';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
  speechLocale: string;
  supportLevel: 'full' | 'demo';
}

export interface PatientProfile {
  id: string;
  name: string;
  age: number;
  preferredLanguage: LanguageCode;
  avatarUrl: string;
  city: string;
  isDemo: boolean;
}

export interface StructuredSymptomSummary {
  original_transcript: string;
  translated_transcript: string;
  chief_complaint: string;
  symptoms: string[];
  duration: string;
  severity: string | null;
  associated_symptoms: string[];
  patient_context: string[];
  doctor_questions: string[];
  uncertain_information: string[];
  english_summary?: {
    chief_complaint: string;
    symptoms: string[];
    duration: string;
    severity: string | null;
    associated_symptoms: string[];
    patient_context: string[];
    doctor_questions: string[];
  };
  hindi_summary?: {
    chief_complaint: string;
    symptoms: string[];
    duration: string;
    severity: string | null;
    associated_symptoms: string[];
    patient_context: string[];
    doctor_questions: string[];
  };
}

export interface SymptomReport {
  id: string;
  patientId: string;
  createdAt: string;
  language: LanguageCode;
  originalTranscript: string;
  summary: StructuredSymptomSummary;
  aiMode: 'gemini' | 'demo';
  patientConfirmed: boolean;
  sharedWithDoctor: boolean;
  isDemo: boolean;
}

export type ExtractedFieldName =
  | 'name'
  | 'strength'
  | 'dosage_instructions'
  | 'frequency'
  | 'duration';

export interface ExtractedMedicine {
  id: string;
  name: string;
  strength: string;
  dosage_instructions: string;
  frequency: string;
  duration: string;
  simple_explanation_en: string;
  simple_explanation_hi: string;
  unclear_fields: ExtractedFieldName[];
  verifiedByUser: boolean;
}

export interface Prescription {
  id: string;
  patientId: string;
  uploadedAt: string;
  prescriptionDate: string;
  doctorName: string;
  clinicName: string;
  doctorInstructions: string;
  fileName: string;
  fileType: string;
  previewUrl: string;
  medicines: ExtractedMedicine[];
  aiMode: 'gemini' | 'demo';
  confirmedByUser: boolean;
  sharedWithDoctor: boolean;
  isDemo: boolean;
}

export type TimeOfDaySlot = 'morning' | 'afternoon' | 'evening';

export type MedicationStatus = 'upcoming' | 'taken' | 'missed' | 'paused';

export interface ReminderSlot {
  slot: TimeOfDaySlot;
  time: string;
  enabled: boolean;
}

export interface MedicationSchedule {
  id: string;
  patientId: string;
  prescriptionId?: string;
  medicineName: string;
  confirmedStrength: string;
  confirmedInstructions: string;
  startDate: string;
  endDate: string;
  daysOfWeek: string[];
  slots: ReminderSlot[];
  remindersEnabled: boolean;
  verified: boolean;
  status: MedicationStatus;
  isDemo: boolean;
}

export interface MedicationLog {
  id: string;
  scheduleId: string;
  medicineName: string;
  date: string;
  slot: TimeOfDaySlot;
  scheduledTime: string;
  status: 'taken' | 'missed' | 'upcoming';
  recordedAt?: string;
  isDemo: boolean;
}

export interface DoctorProfile {
  id: string;
  name: string;
  specialty: string;
  clinic: string;
  avatarUrl: string;
  isDemo: boolean;
}

export interface DoctorNote {
  id: string;
  patientId: string;
  doctorName: string;
  createdAt: string;
  note: string;
  isDemo: boolean;
}

export interface DoctorAccessConsent {
  granted: boolean;
  grantedAt: string | null;
  doctorId: string;
  doctorName: string;
  sharedSymptomReportIds: string[];
  sharedPrescriptionIds: string[];
  includeMedicationAdherence: boolean;
}

export type HealthRecordType =
  | 'symptom'
  | 'prescription'
  | 'medication'
  | 'doctor_share';

export interface HealthRecordItem {
  id: string;
  type: HealthRecordType;
  title: string;
  subtitle: string;
  date: string;
  sharedWithDoctor: boolean;
  refId: string;
  isDemo: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  type: 'reminder' | 'consent' | 'info';
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
