import type {
  AppNotification,
  DoctorAccessConsent,
  DoctorNote,
  DoctorProfile,
  HealthRecordItem,
  MedicationLog,
  MedicationSchedule,
  PatientProfile,
  Prescription,
  SymptomReport,
} from '../types/healthcare';

export const TODAY_ISO_DATE = '2026-11-30';

export const INITIAL_PATIENT_PROFILE: PatientProfile = {
  id: 'patient-rahul-demo',
  name: 'Rahul Sharma',
  age: 52,
  preferredLanguage: 'hi',
  avatarUrl: '/src/assets/images/avatar_rahul_patient_1796051664922.jpg',
  city: 'Pune (Demo Profile)',
  isDemo: true,
};

export const DEMO_DOCTOR_PROFILE: DoctorProfile = {
  id: 'doctor-ananya-demo',
  name: 'Dr. Ananya Deshmukh',
  specialty: 'MD General Medicine',
  clinic: 'Arogya Seva Community Clinic (Demo)',
  avatarUrl: '/src/assets/images/avatar_doctor_ananya_1796051663532.jpg',
  isDemo: true,
};

export const INITIAL_SYMPTOM_REPORTS: SymptomReport[] = [
  {
    id: 'sym-demo-1',
    patientId: 'patient-rahul-demo',
    createdAt: '2026-11-29T09:15:00.000Z',
    language: 'hi',
    originalTranscript: 'Mujhe kal se bukhar hai aur sar mein dard ho raha hai.',
    summary: {
      original_transcript: 'Mujhe kal se bukhar hai aur sar mein dard ho raha hai.',
      translated_transcript: 'Fever since yesterday and headache.',
      chief_complaint: 'Fever and headache',
      symptoms: ['Fever', 'Headache'],
      duration: 'Approximately 1 day (since yesterday)',
      severity: null,
      associated_symptoms: ['Headache'],
      patient_context: [],
      doctor_questions: [
        'How high was the fever if measured with a thermometer?',
        'How severe is the headache on a mild-to-severe scale?',
      ],
      uncertain_information: ['Severity: not reported'],
      english_summary: {
        chief_complaint: 'Fever since yesterday',
        symptoms: ['Fever since yesterday', 'Headache'],
        duration: 'Approximately 1 day',
        severity: null,
        associated_symptoms: ['Headache'],
        patient_context: [],
        doctor_questions: [
          'How high was the fever if measured with a thermometer?',
          'How severe is the headache on a mild-to-severe scale?',
        ],
      },
      hindi_summary: {
        chief_complaint: 'कल से बुखार और सिर दर्द',
        symptoms: ['कल से बुखार', 'सिर दर्द'],
        duration: 'लगभग 1 दिन',
        severity: null,
        associated_symptoms: ['सिर दर्द'],
        patient_context: [],
        doctor_questions: [
          'क्या आपने थर्मामीटर से बुखार मापा है?',
          'सिर दर्द हल्का है या तेज़?',
        ],
      },
    },
    aiMode: 'demo',
    patientConfirmed: true,
    sharedWithDoctor: false,
    isDemo: true,
  },
];

export const INITIAL_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'rx-demo-1',
    patientId: 'patient-rahul-demo',
    uploadedAt: '2026-11-27T11:30:00.000Z',
    prescriptionDate: '27 November 2026',
    doctorName: 'Dr. Arun Sharma (Sample Clinic)',
    clinicName: 'Shubham Medical Centre & Clinic (Demo)',
    doctorInstructions: 'Warm water gargles, adequate fluids, and rest. Follow up after 5 days if fever continues.',
    fileName: 'sample_prescription_27nov2026.jpg',
    fileType: 'image/jpeg',
    previewUrl: '/src/assets/images/sample_prescription_paper_1796051664845.jpg',
    aiMode: 'demo',
    confirmedByUser: false,
    sharedWithDoctor: false,
    isDemo: true,
    medicines: [
      {
        id: 'rx-med-demo-1',
        name: 'Paracetamol',
        strength: '500 mg (demo extracted)',
        dosage_instructions: 'As written on prescription',
        frequency: 'Needs verification',
        duration: '5 days',
        simple_explanation_en: 'Common fever & pain reliever. Confirm exact frequency before turning on reminders.',
        simple_explanation_hi: 'बुखार और दर्द कम करने की दवाई। रिमाइंडर चालू करने से पहले दिन में कितनी बार लेनी है, इसकी पुष्टि करें।',
        unclear_fields: ['frequency'],
        verifiedByUser: false,
      },
      {
        id: 'rx-med-demo-2',
        name: 'Cetirizine',
        strength: '10 mg (demo extracted)',
        dosage_instructions: '1 tablet at bedtime',
        frequency: 'Once daily (HS)',
        duration: '5 days',
        simple_explanation_en: 'Usually taken once at night for cold or allergy relief.',
        simple_explanation_hi: 'जुकाम या एलर्जी के लिए रात में सोने से पहले एक बार ली जाती है।',
        unclear_fields: [],
        verifiedByUser: true,
      },
    ],
  },
];

export const INITIAL_MEDICATION_SCHEDULES: MedicationSchedule[] = [
  {
    id: 'sched-demo-1',
    patientId: 'patient-rahul-demo',
    prescriptionId: 'rx-demo-1',
    medicineName: 'Paracetamol',
    confirmedStrength: '500 mg (DEMO)',
    confirmedInstructions: 'Frequency unclear — verify on prescription',
    startDate: '2026-11-27',
    endDate: '2026-12-02',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    slots: [
      { slot: 'morning', time: '09:00', enabled: false },
      { slot: 'evening', time: '21:00', enabled: false },
    ],
    remindersEnabled: false,
    verified: false,
    status: 'paused',
    isDemo: true,
  },
  {
    id: 'sched-demo-2',
    patientId: 'patient-rahul-demo',
    prescriptionId: 'rx-demo-1',
    medicineName: 'Cetirizine',
    confirmedStrength: '10 mg (DEMO)',
    confirmedInstructions: '1 tablet at bedtime (verified demo)',
    startDate: '2026-11-27',
    endDate: '2026-12-02',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    slots: [
      { slot: 'morning', time: '08:30', enabled: true },
      { slot: 'evening', time: '21:30', enabled: true },
    ],
    remindersEnabled: true,
    verified: true,
    status: 'upcoming',
    isDemo: true,
  },
  {
    id: 'sched-demo-3',
    patientId: 'patient-rahul-demo',
    medicineName: 'Metformin (Sample Chronic Care)',
    confirmedStrength: '500 mg (DEMO)',
    confirmedInstructions: '1 tablet after morning meal (sample schedule)',
    startDate: '2026-11-01',
    endDate: '2026-12-31',
    daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    slots: [{ slot: 'morning', time: '08:00', enabled: true }],
    remindersEnabled: true,
    verified: true,
    status: 'taken',
    isDemo: true,
  },
];

export const INITIAL_MEDICATION_LOGS: MedicationLog[] = [
  {
    id: 'log-demo-1',
    scheduleId: 'sched-demo-3',
    medicineName: 'Metformin (Sample Chronic Care)',
    date: TODAY_ISO_DATE,
    slot: 'morning',
    scheduledTime: '08:00',
    status: 'taken',
    recordedAt: '2026-11-30T08:05:00.000Z',
    isDemo: true,
  },
  {
    id: 'log-demo-2',
    scheduleId: 'sched-demo-2',
    medicineName: 'Cetirizine',
    date: TODAY_ISO_DATE,
    slot: 'morning',
    scheduledTime: '08:30',
    status: 'upcoming',
    isDemo: true,
  },
  {
    id: 'log-demo-3',
    scheduleId: 'sched-demo-2',
    medicineName: 'Cetirizine',
    date: TODAY_ISO_DATE,
    slot: 'evening',
    scheduledTime: '21:30',
    status: 'upcoming',
    isDemo: true,
  },
];

export const INITIAL_DOCTOR_CONSENT: DoctorAccessConsent = {
  granted: false,
  grantedAt: null,
  doctorId: 'doctor-ananya-demo',
  doctorName: 'Dr. Ananya Deshmukh',
  sharedSymptomReportIds: [],
  sharedPrescriptionIds: [],
  includeMedicationAdherence: false,
};

export const INITIAL_DOCTOR_NOTES: DoctorNote[] = [];

export const INITIAL_HEALTH_RECORDS: HealthRecordItem[] = [
  {
    id: 'hist-demo-1',
    type: 'symptom',
    title: 'Fever since yesterday & headache',
    subtitle: 'Reported in Hindi · Duration approx. 1 day · Severity not reported',
    date: '2026-11-29',
    sharedWithDoctor: false,
    refId: 'sym-demo-1',
    isDemo: true,
  },
  {
    id: 'hist-demo-2',
    type: 'prescription',
    title: 'Shubham Medical Centre Prescription (Demo)',
    subtitle: '27 November 2026 · 2 medicines extracted · 1 field needs verification',
    date: '2026-11-27',
    sharedWithDoctor: false,
    refId: 'rx-demo-1',
    isDemo: true,
  },
  {
    id: 'hist-demo-3',
    type: 'medication',
    title: 'Metformin 500 mg morning dose taken (DEMO)',
    subtitle: 'Logged at 08:05 AM · Sample adherence entry',
    date: '2026-11-30',
    sharedWithDoctor: false,
    refId: 'sched-demo-3',
    isDemo: true,
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-demo-1',
    title: 'Upcoming medicine reminder (DEMO)',
    message: 'Cetirizine 10 mg scheduled for 08:30 AM and 09:30 PM.',
    createdAt: '2026-11-30T07:00:00.000Z',
    read: false,
    type: 'reminder',
  },
  {
    id: 'notif-demo-2',
    title: 'Prescription verification needed',
    message: 'Paracetamol frequency on your 27 Nov prescription is marked "Needs verification".',
    createdAt: '2026-11-27T11:35:00.000Z',
    read: false,
    type: 'info',
  },
];
