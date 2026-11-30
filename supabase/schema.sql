-- VaaniCare PostgreSQL / Supabase Schema with Row Level Security (RLS)
-- Patient data is strictly scoped to owning user; doctor access requires explicit consent.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('patient', 'doctor')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS patient_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  age INTEGER CHECK (age > 0 AND age < 130),
  preferred_language TEXT NOT NULL DEFAULT 'hi',
  city TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS doctor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  specialty TEXT,
  clinic_name TEXT,
  registration_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS symptom_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  language TEXT NOT NULL,
  original_transcript TEXT NOT NULL,
  structured_summary JSONB NOT NULL,
  patient_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  ai_mode TEXT NOT NULL DEFAULT 'gemini',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  prescription_date TEXT,
  doctor_name TEXT,
  clinic_name TEXT,
  doctor_instructions TEXT,
  file_name TEXT,
  file_mime_type TEXT,
  confirmed_by_user BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS prescription_medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  medicine_name TEXT NOT NULL,
  strength TEXT NOT NULL,
  dosage_instructions TEXT NOT NULL,
  frequency TEXT NOT NULL,
  duration TEXT NOT NULL,
  unclear_fields TEXT[] NOT NULL DEFAULT '{}',
  verified_by_user BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS medication_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  prescription_medicine_id UUID REFERENCES prescription_medicines(id) ON DELETE SET NULL,
  medicine_name TEXT NOT NULL,
  confirmed_strength TEXT NOT NULL,
  confirmed_instructions TEXT NOT NULL,
  slots JSONB NOT NULL,
  days_of_week TEXT[] NOT NULL DEFAULT '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}',
  reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'taken', 'missed', 'paused')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_id UUID NOT NULL REFERENCES medication_schedules(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  slot TEXT NOT NULL CHECK (slot IN ('morning', 'afternoon', 'evening')),
  scheduled_time TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('upcoming', 'taken', 'missed')),
  recorded_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS doctor_patient_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  consent_granted BOOLEAN NOT NULL DEFAULT FALSE,
  shared_symptom_report_ids UUID[] NOT NULL DEFAULT '{}',
  shared_prescription_ids UUID[] NOT NULL DEFAULT '{}',
  include_medication_adherence BOOLEAN NOT NULL DEFAULT FALSE,
  granted_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  UNIQUE (patient_id, doctor_id)
);

CREATE TABLE IF NOT EXISTS health_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID NOT NULL REFERENCES patient_profiles(id) ON DELETE CASCADE,
  record_type TEXT NOT NULL CHECK (record_type IN ('symptom', 'prescription', 'medication', 'doctor_share')),
  title TEXT NOT NULL,
  subtitle TEXT,
  reference_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security across all patient-sensitive tables
ALTER TABLE patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptom_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_patient_access ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Patient ownership policies
CREATE POLICY patient_owns_profile ON patient_profiles
  FOR ALL USING (user_id = auth.uid());

CREATE POLICY patient_owns_symptom_reports ON symptom_reports
  FOR ALL USING (
    patient_id IN (SELECT id FROM patient_profiles WHERE user_id = auth.uid())
  );

-- Doctor read access ONLY after explicit patient consent
CREATE POLICY doctor_reads_consented_symptoms ON symptom_reports
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM doctor_patient_access dpa
      JOIN doctor_profiles dp ON dp.id = dpa.doctor_id
      WHERE dp.user_id = auth.uid()
        AND dpa.patient_id = symptom_reports.patient_id
        AND dpa.consent_granted = TRUE
        AND symptom_reports.id = ANY(dpa.shared_symptom_report_ids)
    )
  );

CREATE POLICY doctor_reads_consented_prescriptions ON prescriptions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM doctor_patient_access dpa
      JOIN doctor_profiles dp ON dp.id = dpa.doctor_id
      WHERE dp.user_id = auth.uid()
        AND dpa.patient_id = prescriptions.patient_id
        AND dpa.consent_granted = TRUE
        AND prescriptions.id = ANY(dpa.shared_prescription_ids)
    )
  );
