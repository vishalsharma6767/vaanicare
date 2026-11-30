import type { LanguageCode, LanguageOption, UiLanguageCode } from '../types/healthcare';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', speechLocale: 'en-IN', supportLevel: 'full' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', speechLocale: 'hi-IN', supportLevel: 'full' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', speechLocale: 'bn-IN', supportLevel: 'demo' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', speechLocale: 'ta-IN', supportLevel: 'demo' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', speechLocale: 'te-IN', supportLevel: 'demo' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', speechLocale: 'mr-IN', supportLevel: 'demo' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', speechLocale: 'kn-IN', supportLevel: 'demo' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', speechLocale: 'ml-IN', supportLevel: 'demo' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', speechLocale: 'gu-IN', supportLevel: 'demo' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN', supportLevel: 'demo' },
];

export function resolveUiLanguage(code: LanguageCode): UiLanguageCode {
  return code === 'hi' ? 'hi' : 'en';
}

export function getLanguageOption(code: LanguageCode): LanguageOption {
  return SUPPORTED_LANGUAGES.find((lang) => lang.code === code) ?? SUPPORTED_LANGUAGES[0];
}

export interface TranslationDictionary {
  brandTagline: string;
  heroVision: string;
  nav: {
    dashboard: string;
    voice: string;
    scanner: string;
    medicines: string;
    history: string;
    doctor: string;
    settings: string;
  };
  topbar: {
    greeting: string;
    languageLabel: string;
    notifications: string;
    markAllRead: string;
    noNotifications: string;
    demoTag: string;
    languageDemoHint: string;
    patientView: string;
    doctorView: string;
  };
  dashboard: {
    subtitle: string;
    voiceHeroTitle: string;
    voiceHeroSubtitle: string;
    startSpeaking: string;
    supportedLanguagesLabel: string;
    todaysMedication: string;
    dueToday: string;
    nextReminder: string;
    takenLabel: string;
    remainingLabel: string;
    upcomingReminders: string;
    markAsTaken: string;
    recentActivity: string;
    quickActions: string;
    speakSymptomsAction: string;
    scanPrescriptionAction: string;
    viewMedicinesAction: string;
    shareDoctorAction: string;
    demoDataNotice: string;
    noUpcoming: string;
  };
  voice: {
    title: string;
    subtitle: string;
    stepSelectLang: string;
    stepSpeak: string;
    stepConfirm: string;
    stepSummary: string;
    consentTitle: string;
    consentBody: string;
    consentAccept: string;
    startRecording: string;
    stopRecording: string;
    listeningNow: string;
    recordingTimer: string;
    speechUnavailableTitle: string;
    speechUnavailableBody: string;
    samplePromptLabel: string;
    loadSampleHindi: string;
    loadSampleEnglish: string;
    transcriptLabel: string;
    transcriptPlaceholder: string;
    replayRecording: string;
    confirmAndSummarize: string;
    processingSummary: string;
    tabOriginal: string;
    tabEnglish: string;
    tabHindi: string;
    chiefComplaint: string;
    reportedSymptoms: string;
    duration: string;
    severity: string;
    severityNotReported: string;
    associatedSymptoms: string;
    patientContext: string;
    doctorQuestions: string;
    uncertainInfo: string;
    editSummary: string;
    saveEdits: string;
    regenerate: string;
    copySummary: string;
    saveToHistory: string;
    shareWithDoctor: string;
    disclaimer: string;
    demoAiLabel: string;
  };
  scanner: {
    title: string;
    subtitle: string;
    uploadTitle: string;
    uploadHint: string;
    chooseFile: string;
    takePhoto: string;
    loadSample: string;
    removeFile: string;
    extractBtn: string;
    extracting: string;
    extractedTitle: string;
    prescriptionDate: string;
    doctorLabel: string;
    instructionsLabel: string;
    strengthLabel: string;
    dosageLabel: string;
    frequencyLabel: string;
    durationLabel: string;
    needsVerification: string;
    verifyCheckbox: string;
    editFields: string;
    doneEditing: string;
    confirmAndSave: string;
    saveSuccessHint: string;
    disclaimer: string;
    unverifiedScheduleWarning: string;
  };
  medicines: {
    title: string;
    subtitle: string;
    activeTab: string;
    timelineTab: string;
    reminderSettingsTitle: string;
    enableNotifications: string;
    notificationsEnabled: string;
    notificationsDenied: string;
    browserLimitationNote: string;
    markTaken: string;
    markMissed: string;
    editSchedule: string;
    deleteMedication: string;
    morning: string;
    afternoon: string;
    evening: string;
    unverifiedLock: string;
    verifyNow: string;
    adherenceRate: string;
    demoBadge: string;
    unverifiedBadge: string;
    statusUpcoming: string;
    statusTaken: string;
    statusMissed: string;
    statusPaused: string;
    emptyTitle: string;
    emptyBody: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterAll: string;
    filterSymptoms: string;
    filterPrescriptions: string;
    filterMedication: string;
    filterShared: string;
    viewDetails: string;
    deleteRecord: string;
    sharedLabel: string;
    privateLabel: string;
    emptyTitle: string;
    emptyBody: string;
  };
  doctor: {
    title: string;
    subtitle: string;
    demoBanner: string;
    patientListTitle: string;
    searchPatients: string;
    consentLockedTitle: string;
    consentLockedBody: string;
    goToShareConsent: string;
    languageToggleLabel: string;
    originalLabel: string;
    hindiLabel: string;
    englishLabel: string;
    symptomSummarySection: string;
    originalTranscriptSection: string;
    prescriptionSection: string;
    adherenceSection: string;
    questionsSection: string;
    doctorNotesSection: string;
    notePlaceholder: string;
    saveNote: string;
    exportPdf: string;
  };
  settings: {
    title: string;
    subtitle: string;
    profileSection: string;
    nameLabel: string;
    ageLabel: string;
    preferredLangLabel: string;
    saveProfile: string;
    sharingSection: string;
    sharingActive: string;
    sharingInactive: string;
    revokeAccess: string;
    grantAccess: string;
    notificationsSection: string;
    demoDataSection: string;
    resetDemoData: string;
  };
  common: {
    cancel: string;
    confirm: string;
    save: string;
    delete: string;
    close: string;
    back: string;
    verified: string;
    unverified: string;
    loading: string;
  };
}

export const TRANSLATIONS: Record<UiLanguageCode, TranslationDictionary> = {
  en: {
    brandTagline: 'Your voice. Your health. Understood.',
    heroVision: 'Healthcare that understands your language.',
    nav: {
      dashboard: 'Home',
      voice: 'Speak to Vaani',
      scanner: 'Prescription Scanner',
      medicines: 'My Medicines',
      history: 'Health History',
      doctor: 'Doctor Portal',
      settings: 'Settings',
    },
    topbar: {
      greeting: 'Namaste',
      languageLabel: 'Language',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifications: 'No new notifications.',
      demoTag: 'Demo Data',
      languageDemoHint: 'English & Hindi interfaces are fully translated. Regional languages support voice capture and demo display.',
      patientView: 'Patient View',
      doctorView: 'Doctor View',
    },
    dashboard: {
      subtitle: "Let's take care of your health today.",
      voiceHeroTitle: 'How are you feeling today?',
      voiceHeroSubtitle: "Speak in the language you're comfortable with.",
      startSpeaking: 'Start speaking',
      supportedLanguagesLabel: 'Supported languages',
      todaysMedication: "Today's Medication",
      dueToday: 'Scheduled today',
      nextReminder: 'Next reminder',
      takenLabel: 'Taken',
      remainingLabel: 'Remaining',
      upcomingReminders: 'Upcoming reminders',
      markAsTaken: 'Mark as taken',
      recentActivity: 'Recent health activity',
      quickActions: 'Quick actions',
      speakSymptomsAction: 'Speak symptoms',
      scanPrescriptionAction: 'Scan prescription',
      viewMedicinesAction: 'View medicines',
      shareDoctorAction: 'Share summary with doctor',
      demoDataNotice: 'Sample demo data is shown for Rahul Sharma (Age 52). Edit, verify, or replace anytime.',
      noUpcoming: 'All scheduled reminders for today are handled.',
    },
    voice: {
      title: 'Speak to Vaani',
      subtitle: 'Describe how you feel in your own words. Vaani organizes your symptoms for your doctor.',
      stepSelectLang: '1. Select language',
      stepSpeak: '2. Speak or enter symptoms',
      stepConfirm: '3. Review & confirm words',
      stepSummary: '4. Doctor-ready summary',
      consentTitle: 'Voice recording consent',
      consentBody: 'Audio stays on your device only for immediate playback and is not saved permanently. Your transcript is processed to create a structured summary.',
      consentAccept: 'I agree, allow microphone',
      startRecording: 'Start speaking',
      stopRecording: 'Stop recording',
      listeningNow: 'Listening — speak naturally',
      recordingTimer: 'Recording duration',
      speechUnavailableTitle: 'Live browser speech recognition is unavailable here',
      speechUnavailableBody: 'Your current browser or headless environment does not expose Web Speech API. Type your symptoms below or load a sample Hindi/English phrase.',
      samplePromptLabel: 'Try a realistic patient example:',
      loadSampleHindi: 'Load Hindi sample',
      loadSampleEnglish: 'Load English sample',
      transcriptLabel: 'Your recorded words (editable)',
      transcriptPlaceholder: 'Example: "Mujhe kal se bukhar hai, sir dard ho raha hai aur kaafi kamzori lag rahi hai."',
      replayRecording: 'Replay audio',
      confirmAndSummarize: 'Confirm & generate summary',
      processingSummary: 'Organizing your symptoms...',
      tabOriginal: 'Original transcript',
      tabEnglish: 'English summary',
      tabHindi: 'Hindi summary',
      chiefComplaint: 'Main complaint',
      reportedSymptoms: 'Reported symptoms',
      duration: 'Duration',
      severity: 'Severity',
      severityNotReported: 'Not reported by patient',
      associatedSymptoms: 'Associated symptoms',
      patientContext: 'Patient context',
      doctorQuestions: 'Questions your doctor may ask',
      uncertainInfo: 'Missing / unclear details',
      editSummary: 'Edit summary',
      saveEdits: 'Save edits',
      regenerate: 'Regenerate',
      copySummary: 'Copy summary',
      saveToHistory: 'Save to health history',
      shareWithDoctor: 'Share with doctor',
      disclaimer: 'This summary organizes what you reported. It is not a diagnosis.',
      demoAiLabel: 'Demo AI mode — responses are sample-generated.',
    },
    scanner: {
      title: 'Prescription Scanner',
      subtitle: 'Upload a photo or PDF of your prescription to read medicine names and instructions clearly.',
      uploadTitle: 'Upload prescription image or PDF',
      uploadHint: 'Supports JPG, JPEG, PNG, WEBP, and PDF up to 10 MB.',
      chooseFile: 'Upload file',
      takePhoto: 'Use camera',
      loadSample: 'Load sample prescription',
      removeFile: 'Remove file',
      extractBtn: 'Extract prescription',
      extracting: 'Reading prescription carefully...',
      extractedTitle: 'Extracted prescription details',
      prescriptionDate: 'Prescription date',
      doctorLabel: 'Doctor & clinic',
      instructionsLabel: 'Dosage instructions',
      strengthLabel: 'Strength',
      dosageLabel: 'Dose',
      frequencyLabel: 'Frequency',
      durationLabel: 'Duration',
      needsVerification: 'Needs verification',
      verifyCheckbox: 'I verified this medicine against the original prescription',
      editFields: 'Correct fields',
      doneEditing: 'Done editing',
      confirmAndSave: 'Save verified details',
      saveSuccessHint: 'Only patient-verified medicines can activate medication reminders.',
      disclaimer: 'AI may misread handwriting or medical instructions. Verify with your doctor or pharmacist before following any extracted information.',
      unverifiedScheduleWarning: 'Medicine saved to history. Verify all unclear fields before enabling daily reminders.',
    },
    medicines: {
      title: 'My Medicines',
      subtitle: 'Track confirmed medications, daily schedules, and reminders.',
      activeTab: 'Active medications',
      timelineTab: 'Today timeline',
      reminderSettingsTitle: 'Browser reminder notifications',
      enableNotifications: 'Enable notifications',
      notificationsEnabled: 'Browser notifications enabled',
      notificationsDenied: 'Browser notifications blocked — in-app reminders remain active',
      browserLimitationNote: 'Website notifications may not trigger reliably when this browser tab or device browser is completely closed. In-app reminders are always shown here.',
      markTaken: 'Mark taken',
      markMissed: 'Mark missed',
      editSchedule: 'Edit schedule',
      deleteMedication: 'Delete',
      morning: 'Morning',
      afternoon: 'Afternoon',
      evening: 'Evening',
      unverifiedLock: 'Scheduling locked until all prescription fields are verified.',
      verifyNow: 'Verify in scanner',
      adherenceRate: 'Today adherence',
      demoBadge: 'DEMO',
      unverifiedBadge: 'DEMO · Unverified',
      statusUpcoming: 'Upcoming',
      statusTaken: 'Taken',
      statusMissed: 'Missed',
      statusPaused: 'Paused',
      emptyTitle: 'No medications added yet',
      emptyBody: 'Scan and verify a prescription to build your daily medication schedule.',
    },
    history: {
      title: 'Health History',
      subtitle: 'Your chronological record of symptom summaries, prescriptions, and medication logs.',
      searchPlaceholder: 'Search symptoms, medicines, or notes...',
      filterAll: 'All',
      filterSymptoms: 'Symptoms',
      filterPrescriptions: 'Prescriptions',
      filterMedication: 'Medications',
      filterShared: 'Shared with doctor',
      viewDetails: 'View details',
      deleteRecord: 'Delete record',
      sharedLabel: 'Shared with doctor',
      privateLabel: 'Private to patient',
      emptyTitle: 'No matching health records',
      emptyBody: 'Try clearing your search filter or record a new symptom summary.',
    },
    doctor: {
      title: 'Doctor Portal',
      subtitle: 'Concise, patient-confirmed summaries shared explicitly by patients.',
      demoBanner: 'Demo Doctor Workspace · Dr. Ananya Deshmukh (MD General Medicine)',
      patientListTitle: 'Patients',
      searchPatients: 'Search patient name...',
      consentLockedTitle: 'Patient records are locked pending consent',
      consentLockedBody: 'VaaniCare never exposes patient health records to doctors without explicit patient consent. Ask the patient to confirm sharing via "Share with doctor" or Settings.',
      goToShareConsent: 'Review patient consent',
      languageToggleLabel: 'Summary language',
      originalLabel: 'Original',
      hindiLabel: 'Hindi',
      englishLabel: 'English',
      symptomSummarySection: 'Confirmed symptom summary',
      originalTranscriptSection: 'Patient original words',
      prescriptionSection: 'Shared prescriptions',
      adherenceSection: 'Recent medication adherence',
      questionsSection: 'Suggested follow-up questions',
      doctorNotesSection: 'Doctor clinical notes (Demo)',
      notePlaceholder: 'Add a brief consultation note or follow-up observation...',
      saveNote: 'Save demo note',
      exportPdf: 'Print / Export PDF',
    },
    settings: {
      title: 'Settings & Privacy',
      subtitle: 'Manage your profile, language preferences, doctor sharing consent, and demo data.',
      profileSection: 'Patient profile',
      nameLabel: 'Full name',
      ageLabel: 'Age',
      preferredLangLabel: 'Preferred language',
      saveProfile: 'Save profile',
      sharingSection: 'Doctor sharing consent',
      sharingActive: 'Sharing enabled with Dr. Ananya Deshmukh',
      sharingInactive: 'No health records are shared with any doctor',
      revokeAccess: 'Revoke doctor access',
      grantAccess: 'Configure & share records',
      notificationsSection: 'Reminder notifications',
      demoDataSection: 'Demo data controls',
      resetDemoData: 'Reset demo data',
    },
    common: {
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      delete: 'Delete',
      close: 'Close',
      back: 'Back',
      verified: 'Verified',
      unverified: 'Needs verification',
      loading: 'Loading...',
    },
  },
  hi: {
    brandTagline: 'आपकी आवाज़। आपका स्वास्थ्य। सही समझ।',
    heroVision: 'स्वास्थ्य सेवा जो आपकी भाषा समझे।',
    nav: {
      dashboard: 'होम',
      voice: 'वाणी से बोलें',
      scanner: 'पर्चा स्कैनर',
      medicines: 'मेरी दवाइयाँ',
      history: 'स्वास्थ्य इतिहास',
      doctor: 'डॉक्टर पोर्टल',
      settings: 'सेटिंग्स',
    },
    topbar: {
      greeting: 'नमस्ते',
      languageLabel: 'भाषा',
      notifications: 'सूचनाएँ',
      markAllRead: 'सभी पढ़ी हुई मानें',
      noNotifications: 'कोई नई सूचना नहीं है।',
      demoTag: 'डेमो डेटा',
      languageDemoHint: 'अंग्रेजी और हिंदी इंटरफ़ेस पूरी तरह उपलब्ध हैं। अन्य भारतीय भाषाएँ वॉइस इनपुट और डेमो रूप में समर्थित हैं।',
      patientView: 'मरीज़ दृश्य',
      doctorView: 'डॉक्टर दृश्य',
    },
    dashboard: {
      subtitle: 'आइए आज आपके स्वास्थ्य का ध्यान रखें।',
      voiceHeroTitle: 'आज आप कैसा महसूस कर रहे हैं?',
      voiceHeroSubtitle: 'जिस भाषा में आप सहज हों, उसी में बोलें।',
      startSpeaking: 'बोलना शुरू करें',
      supportedLanguagesLabel: 'समर्थित भाषाएँ',
      todaysMedication: 'आज की दवाइयाँ',
      dueToday: 'आज निर्धारित',
      nextReminder: 'अगला रिमाइंडर',
      takenLabel: 'ली गई',
      remainingLabel: 'बाकी',
      upcomingReminders: 'आने वाले रिमाइंडर',
      markAsTaken: 'दवा ली गई चिह्नित करें',
      recentActivity: 'हाल की स्वास्थ्य गतिविधि',
      quickActions: 'त्वरित कार्य',
      speakSymptomsAction: 'लक्षण बोलकर बताएँ',
      scanPrescriptionAction: 'पर्चा स्कैन करें',
      viewMedicinesAction: 'दवाइयाँ देखें',
      shareDoctorAction: 'डॉक्टर के साथ सारांश साझा करें',
      demoDataNotice: 'राहुल शर्मा (उम्र 52) का डेमो डेटा दिखाया जा रहा है। आप इसे कभी भी बदल या हटा सकते हैं।',
      noUpcoming: 'आज के सभी निर्धारित रिमाइंडर पूरे हो चुके हैं।',
    },
    voice: {
      title: 'वाणी से बोलें',
      subtitle: 'अपनी परेशानी अपने शब्दों में बताएं। वाणी इसे डॉक्टर के लिए स्पष्ट सारांश में बदलती है।',
      stepSelectLang: '1. भाषा चुनें',
      stepSpeak: '2. बोलें या लक्षण लिखें',
      stepConfirm: '3. अपने शब्द जाँचें',
      stepSummary: '4. डॉक्टर-तैयार सारांश',
      consentTitle: 'आवाज़ रिकॉर्डिंग सहमति',
      consentBody: 'आपकी आवाज़ केवल तुरंत सुनने के लिए डिवाइस में रहती है और स्थायी रूप से सेव नहीं होती। आपके शब्दों से केवल सारांश बनाया जाता है।',
      consentAccept: 'मैं सहमत हूँ, माइक्रोफ़ोन चालू करें',
      startRecording: 'बोलना शुरू करें',
      stopRecording: 'रिकॉर्डिंग रोकें',
      listeningNow: 'सुन रहे हैं — आराम से बोलें',
      recordingTimer: 'रिकॉर्डिंग समय',
      speechUnavailableTitle: 'इस ब्राउज़र में लाइव वॉइस पहचान उपलब्ध नहीं है',
      speechUnavailableBody: 'आपका ब्राउज़र Web Speech API का समर्थन नहीं करता। नीचे अपने लक्षण लिखें या नमूना वाक्य लोड करें।',
      samplePromptLabel: 'एक उदाहरण आज़माएँ:',
      loadSampleHindi: 'हिंदी उदाहरण लोड करें',
      loadSampleEnglish: 'अंग्रेज़ी उदाहरण लोड करें',
      transcriptLabel: 'आपके बोले गए शब्द (बदल सकते हैं)',
      transcriptPlaceholder: 'उदाहरण: "मुझे कल से बुखार है, सिर दर्द हो रहा है और काफी कमज़ोरी लग रही है।"',
      replayRecording: 'रिकॉर्डिंग सुनें',
      confirmAndSummarize: 'पुष्टि करें और सारांश बनाएँ',
      processingSummary: 'आपके लक्षणों का सारांश तैयार हो रहा है...',
      tabOriginal: 'मूल शब्द',
      tabEnglish: 'अंग्रेज़ी सारांश',
      tabHindi: 'हिंदी सारांश',
      chiefComplaint: 'मुख्य शिकायत',
      reportedSymptoms: 'बताए गए लक्षण',
      duration: 'अवधि',
      severity: 'गंभीरता',
      severityNotReported: 'मरीज़ द्वारा नहीं बताई गई',
      associatedSymptoms: 'अन्य जुड़े लक्षण',
      patientContext: 'मरीज़ की स्थिति / संदर्भ',
      doctorQuestions: 'डॉक्टर द्वारा पूछे जाने वाले संभावित प्रश्न',
      uncertainInfo: 'अस्पष्ट / अधूरी जानकारी',
      editSummary: 'सारांश बदलें',
      saveEdits: 'बदलाव सहेजें',
      regenerate: 'फिर से बनाएँ',
      copySummary: 'सारांश कॉपी करें',
      saveToHistory: 'स्वास्थ्य इतिहास में सहेजें',
      shareWithDoctor: 'डॉक्टर के साथ साझा करें',
      disclaimer: 'यह सारांश केवल आपके बताए गए लक्षणों को व्यवस्थित करता है। यह चिकित्सीय निदान (diagnosis) नहीं है।',
      demoAiLabel: 'डेमो AI मोड — उत्तर उदाहरण के रूप में तैयार किए गए हैं।',
    },
    scanner: {
      title: 'पर्चा स्कैनर',
      subtitle: 'दवाइयों के नाम और निर्देश सरल भाषा में समझने के लिए पर्चे की फ़ोटो या PDF अपलोड करें।',
      uploadTitle: 'पर्चे की फ़ोटो या PDF अपलोड करें',
      uploadHint: 'JPG, JPEG, PNG, WEBP और PDF (10 MB तक) समर्थित हैं।',
      chooseFile: 'फ़ाइल चुनें',
      takePhoto: 'कैमरा खोलें',
      loadSample: 'नमूना पर्चा लोड करें',
      removeFile: 'फ़ाइल हटाएँ',
      extractBtn: 'पर्चा पढ़ें',
      extracting: 'पर्चे की जानकारी पढ़ी जा रही है...',
      extractedTitle: 'पर्चे से निकाली गई जानकारी',
      prescriptionDate: 'पर्चे की तारीख',
      doctorLabel: 'डॉक्टर और क्लिनिक',
      instructionsLabel: 'दवा लेने के निर्देश',
      strengthLabel: 'मात्रा / ताक़त',
      dosageLabel: 'खुराक',
      frequencyLabel: 'कितनी बार',
      durationLabel: 'कितने दिन',
      needsVerification: 'जाँच आवश्यक',
      verifyCheckbox: 'मैंने मूल पर्चे से इस दवाई की पुष्टि कर ली है',
      editFields: 'जानकारी सुधारें',
      doneEditing: 'सुधार पूरा हुआ',
      confirmAndSave: 'पुष्ट विवरण सहेजें',
      saveSuccessHint: 'केवल मरीज़ द्वारा पुष्ट की गई दवाइयों के लिए ही रिमाइंडर चालू किए जा सकते हैं।',
      disclaimer: 'AI हस्तलेखन या निर्देश पढ़ने में गलती कर सकता है। किसी भी जानकारी का पालन करने से पहले डॉक्टर या फ़ार्मासिस्ट से पुष्टि करें।',
      unverifiedScheduleWarning: 'दवा इतिहास में सहेजी गई है। रिमाइंडर चालू करने से पहले अस्पष्ट जानकारी की पुष्टि करें।',
    },
    medicines: {
      title: 'मेरी दवाइयाँ',
      subtitle: 'पुष्ट दवाइयाँ, दैनिक समय और रिमाइंडर देखें।',
      activeTab: 'चालू दवाइयाँ',
      timelineTab: 'आज की समय-सारणी',
      reminderSettingsTitle: 'ब्राउज़र रिमाइंडर सूचनाएँ',
      enableNotifications: 'सूचनाएँ चालू करें',
      notificationsEnabled: 'ब्राउज़र सूचनाएँ चालू हैं',
      notificationsDenied: 'ब्राउज़र सूचनाएँ बंद हैं — ऐप के अंदर रिमाइंडर दिखते रहेंगे',
      browserLimitationNote: 'वेबसाइट पूरी तरह बंद होने पर ब्राउज़र सूचनाएँ समय पर नहीं आ सकतीं। ऐप में रिमाइंडर हमेशा उपलब्ध रहेंगे।',
      markTaken: 'ली गई',
      markMissed: 'छूट गई',
      editSchedule: 'समय बदलें',
      deleteMedication: 'हटाएँ',
      morning: 'सुबह',
      afternoon: 'दोपहर',
      evening: 'शाम / रात',
      unverifiedLock: 'पर्चे की सभी जानकारी पुष्ट होने तक रिमाइंडर लॉक है।',
      verifyNow: 'स्कैनर में जाँचें',
      adherenceRate: 'आज की नियमितता',
      demoBadge: 'डेमो',
      unverifiedBadge: 'डेमो · अपुष्ट',
      statusUpcoming: 'आने वाला',
      statusTaken: 'ली गई',
      statusMissed: 'छूटी',
      statusPaused: 'रुकी हुई',
      emptyTitle: 'अभी कोई दवाई नहीं जुड़ी है',
      emptyBody: 'दैनिक रिमाइंडर बनाने के लिए पर्चा स्कैन करें और उसकी पुष्टि करें।',
    },
    history: {
      title: 'स्वास्थ्य इतिहास',
      subtitle: 'लक्षण सारांश, पर्चे और दवाइयों का क्रमवार रिकॉर्ड।',
      searchPlaceholder: 'लक्षण, दवाई या नोट खोजें...',
      filterAll: 'सभी',
      filterSymptoms: 'लक्षण',
      filterPrescriptions: 'पर्चे',
      filterMedication: 'दवाइयाँ',
      filterShared: 'डॉक्टर से साझा',
      viewDetails: 'विवरण देखें',
      deleteRecord: 'रिकॉर्ड हटाएँ',
      sharedLabel: 'डॉक्टर से साझा किया गया',
      privateLabel: 'केवल आपके लिए निजी',
      emptyTitle: 'कोई रिकॉर्ड नहीं मिला',
      emptyBody: 'खोज फ़िल्टर साफ़ करें या नया लक्षण सारांश जोड़ें।',
    },
    doctor: {
      title: 'डॉक्टर पोर्टल',
      subtitle: 'मरीज़ों द्वारा सहमति से साझा किए गए स्पष्ट और व्यवस्थित सारांश।',
      demoBanner: 'डेमो डॉक्टर कार्यक्षेत्र · Dr. Ananya Deshmukh (MD General Medicine)',
      patientListTitle: 'मरीज़',
      searchPatients: 'मरीज़ का नाम खोजें...',
      consentLockedTitle: 'मरीज़ की सहमति के बिना रिकॉर्ड बंद हैं',
      consentLockedBody: 'VaaniCare बिना मरीज़ की स्पष्ट अनुमति के कोई भी स्वास्थ्य रिकॉर्ड डॉक्टर को नहीं दिखाता।',
      goToShareConsent: 'सहमति सेटिंग्स देखें',
      languageToggleLabel: 'सारांश भाषा',
      originalLabel: 'मूल शब्द',
      hindiLabel: 'हिंदी',
      englishLabel: 'अंग्रेज़ी',
      symptomSummarySection: 'पुष्ट लक्षण सारांश',
      originalTranscriptSection: 'मरीज़ के मूल शब्द',
      prescriptionSection: 'साझा किए गए पर्चे',
      adherenceSection: 'दवाइयों की नियमितता',
      questionsSection: 'पूछे जाने वाले प्रश्न',
      doctorNotesSection: 'डॉक्टर का डेमो नोट',
      notePlaceholder: 'परामर्श से जुड़ा संक्षिप्त नोट लिखें...',
      saveNote: 'डेमो नोट सहेजें',
      exportPdf: 'प्रिंट / PDF सेव करें',
    },
    settings: {
      title: 'सेटिंग्स और गोपनीयता',
      subtitle: 'प्रोफ़ाइल, भाषा, डॉक्टर साझाकरण सहमति और डेमो डेटा प्रबंधित करें।',
      profileSection: 'मरीज़ प्रोफ़ाइल',
      nameLabel: 'पूरा नाम',
      ageLabel: 'उम्र',
      preferredLangLabel: 'पसंदीदा भाषा',
      saveProfile: 'प्रोफ़ाइल सहेजें',
      sharingSection: 'डॉक्टर साझाकरण सहमति',
      sharingActive: 'Dr. Ananya Deshmukh के साथ साझाकरण चालू है',
      sharingInactive: 'किसी भी डॉक्टर के साथ कोई रिकॉर्ड साझा नहीं है',
      revokeAccess: 'डॉक्टर की अनुमति हटाएँ',
      grantAccess: 'साझाकरण चुनें',
      notificationsSection: 'रिमाइंडर सूचनाएँ',
      demoDataSection: 'डेमो डेटा नियंत्रण',
      resetDemoData: 'डेमो डेटा रीसेट करें',
    },
    common: {
      cancel: 'रद्द करें',
      confirm: 'पुष्टि करें',
      save: 'सहेजें',
      delete: 'हटाएँ',
      close: 'बंद करें',
      back: 'वापस',
      verified: 'पुष्ट',
      unverified: 'जाँच आवश्यक',
      loading: 'लोड हो रहा है...',
    },
  },
};
