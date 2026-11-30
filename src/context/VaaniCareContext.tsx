import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEMO_DOCTOR_PROFILE,
  INITIAL_DOCTOR_CONSENT,
  INITIAL_DOCTOR_NOTES,
  INITIAL_HEALTH_RECORDS,
  INITIAL_MEDICATION_LOGS,
  INITIAL_MEDICATION_SCHEDULES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PATIENT_PROFILE,
  INITIAL_PRESCRIPTIONS,
  INITIAL_SYMPTOM_REPORTS,
  TODAY_ISO_DATE,
} from '../data/demoData';
import type {
  AppNotification,
  DoctorAccessConsent,
  DoctorNote,
  DoctorProfile,
  HealthRecordItem,
  LanguageCode,
  MedicationLog,
  MedicationSchedule,
  NavPage,
  PatientProfile,
  Prescription,
  SymptomReport,
  TimeOfDaySlot,
  ToastMessage,
} from '../types/healthcare';
import { TRANSLATIONS, resolveUiLanguage, type TranslationDictionary } from '../utils/i18n';

const STORAGE_KEY = 'vaanicare_demo_state_v1';

interface PersistedState {
  profile: PatientProfile;
  language: LanguageCode;
  symptomReports: SymptomReport[];
  prescriptions: Prescription[];
  schedules: MedicationSchedule[];
  medicationLogs: MedicationLog[];
  doctorConsent: DoctorAccessConsent;
  doctorNotes: DoctorNote[];
  healthRecords: HealthRecordItem[];
  notifications: AppNotification[];
}

function getDefaultPersistedState(): PersistedState {
  return {
    profile: INITIAL_PATIENT_PROFILE,
    language: 'en',
    symptomReports: INITIAL_SYMPTOM_REPORTS,
    prescriptions: INITIAL_PRESCRIPTIONS,
    schedules: INITIAL_MEDICATION_SCHEDULES,
    medicationLogs: INITIAL_MEDICATION_LOGS,
    doctorConsent: INITIAL_DOCTOR_CONSENT,
    doctorNotes: INITIAL_DOCTOR_NOTES,
    healthRecords: INITIAL_HEALTH_RECORDS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const defaults = getDefaultPersistedState();
    return {
      profile: parsed.profile ?? defaults.profile,
      language: parsed.language ?? defaults.language,
      symptomReports: parsed.symptomReports ?? defaults.symptomReports,
      prescriptions: parsed.prescriptions ?? defaults.prescriptions,
      schedules: parsed.schedules ?? defaults.schedules,
      medicationLogs: parsed.medicationLogs ?? defaults.medicationLogs,
      doctorConsent: parsed.doctorConsent ?? defaults.doctorConsent,
      doctorNotes: parsed.doctorNotes ?? defaults.doctorNotes,
      healthRecords: parsed.healthRecords ?? defaults.healthRecords,
      notifications: parsed.notifications ?? defaults.notifications,
    };
  } catch {
    return getDefaultPersistedState();
  }
}

interface VaaniCareContextValue {
  activePage: NavPage;
  setActivePage: (page: NavPage) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
  profile: PatientProfile;
  updateProfile: (updates: Partial<PatientProfile>) => void;
  doctorProfile: DoctorProfile;
  symptomReports: SymptomReport[];
  addSymptomReport: (report: SymptomReport) => void;
  updateSymptomReport: (report: SymptomReport) => void;
  prescriptions: Prescription[];
  addPrescription: (rx: Prescription) => void;
  updatePrescription: (rx: Prescription) => void;
  schedules: MedicationSchedule[];
  addMedicationSchedule: (schedule: MedicationSchedule) => void;
  updateMedicationSchedule: (schedule: MedicationSchedule) => void;
  deleteMedicationSchedule: (scheduleId: string) => void;
  medicationLogs: MedicationLog[];
  logMedicationStatus: (logId: string, status: 'taken' | 'missed') => void;
  logScheduleDose: (scheduleId: string, slot: TimeOfDaySlot, time: string, status: 'taken' | 'missed') => void;
  doctorConsent: DoctorAccessConsent;
  grantDoctorConsent: (payload: {
    symptomIds: string[];
    prescriptionIds: string[];
    includeAdherence: boolean;
  }) => void;
  revokeDoctorConsent: () => void;
  doctorNotes: DoctorNote[];
  addDoctorNote: (noteText: string) => void;
  healthRecords: HealthRecordItem[];
  deleteHealthRecord: (recordId: string) => void;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  notificationPermission: NotificationPermission | 'unsupported';
  requestBrowserNotifications: () => Promise<void>;
  toasts: ToastMessage[];
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  shareDialogOpen: boolean;
  setShareDialogOpen: (open: boolean) => void;
  resetDemoData: () => void;
}

const VaaniCareContext = createContext<VaaniCareContextValue | null>(null);

export function VaaniCareProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return window.Notification.permission;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const showToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const setLanguage = useCallback((language: LanguageCode) => {
    setState((prev) => ({
      ...prev,
      language,
      profile: { ...prev.profile, preferredLanguage: language },
    }));
  }, []);

  const updateProfile = useCallback((updates: Partial<PatientProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
      language: updates.preferredLanguage ?? prev.language,
    }));
  }, []);

  const addSymptomReport = useCallback((report: SymptomReport) => {
    setState((prev) => {
      const exists = prev.symptomReports.some((r) => r.id === report.id);
      const nextReports = exists
        ? prev.symptomReports.map((r) => (r.id === report.id ? report : r))
        : [report, ...prev.symptomReports];

      const recordItem: HealthRecordItem = {
        id: `hist-${report.id}`,
        type: 'symptom',
        title: report.summary.chief_complaint,
        subtitle: `${report.summary.symptoms.slice(0, 3).join(', ')} · ${report.summary.duration}`,
        date: report.createdAt.slice(0, 10),
        sharedWithDoctor: report.sharedWithDoctor,
        refId: report.id,
        isDemo: report.isDemo,
      };
      const nextHistory = [
        recordItem,
        ...prev.healthRecords.filter((h) => h.id !== recordItem.id),
      ];
      return {
        ...prev,
        symptomReports: nextReports,
        healthRecords: nextHistory,
      };
    });
  }, []);

  const updateSymptomReport = useCallback((report: SymptomReport) => {
    setState((prev) => ({
      ...prev,
      symptomReports: prev.symptomReports.map((r) => (r.id === report.id ? report : r)),
    }));
  }, []);

  const addPrescription = useCallback((rx: Prescription) => {
    setState((prev) => {
      const nextPrescriptions = [rx, ...prev.prescriptions.filter((p) => p.id !== rx.id)];
      const unclearCount = rx.medicines.filter((m) => m.unclear_fields.length > 0 && !m.verifiedByUser).length;
      const recordItem: HealthRecordItem = {
        id: `hist-${rx.id}`,
        type: 'prescription',
        title: `${rx.clinicName}`,
        subtitle: `${rx.prescriptionDate} · ${rx.medicines.length} medicines${unclearCount > 0 ? ` · ${unclearCount} needs verification` : ''}`,
        date: rx.uploadedAt.slice(0, 10),
        sharedWithDoctor: rx.sharedWithDoctor,
        refId: rx.id,
        isDemo: rx.isDemo,
      };
      return {
        ...prev,
        prescriptions: nextPrescriptions,
        healthRecords: [recordItem, ...prev.healthRecords.filter((h) => h.id !== recordItem.id)],
      };
    });
  }, []);

  const updatePrescription = useCallback((rx: Prescription) => {
    setState((prev) => ({
      ...prev,
      prescriptions: prev.prescriptions.map((p) => (p.id === rx.id ? rx : p)),
    }));
  }, []);

  const addMedicationSchedule = useCallback((schedule: MedicationSchedule) => {
    setState((prev) => {
      const existing = prev.schedules.some((s) => s.id === schedule.id);
      const nextSchedules = existing
        ? prev.schedules.map((s) => (s.id === schedule.id ? schedule : s))
        : [schedule, ...prev.schedules];

      const enabledSlots = schedule.slots.filter((sl) => sl.enabled);
      let nextLogs = [...prev.medicationLogs];
      if (schedule.verified && enabledSlots.length > 0) {
        for (const slot of enabledSlots) {
          const logExists = nextLogs.some(
            (l) => l.scheduleId === schedule.id && l.date === TODAY_ISO_DATE && l.slot === slot.slot
          );
          if (!logExists) {
            nextLogs = [
              {
                id: `log-${schedule.id}-${slot.slot}-${Date.now()}`,
                scheduleId: schedule.id,
                medicineName: schedule.medicineName,
                date: TODAY_ISO_DATE,
                slot: slot.slot,
                scheduledTime: slot.time,
                status: 'upcoming',
                isDemo: schedule.isDemo,
              },
              ...nextLogs,
            ];
          }
        }
      }

      return {
        ...prev,
        schedules: nextSchedules,
        medicationLogs: nextLogs,
      };
    });
  }, []);

  const updateMedicationSchedule = useCallback((schedule: MedicationSchedule) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.id === schedule.id ? schedule : s)),
    }));
  }, []);

  const deleteMedicationSchedule = useCallback((scheduleId: string) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.filter((s) => s.id !== scheduleId),
      medicationLogs: prev.medicationLogs.filter((l) => l.scheduleId !== scheduleId),
    }));
  }, []);

  const logMedicationStatus = useCallback((logId: string, status: 'taken' | 'missed') => {
    setState((prev) => {
      const target = prev.medicationLogs.find((l) => l.id === logId);
      const nextLogs = prev.medicationLogs.map((l) =>
        l.id === logId ? { ...l, status, recordedAt: new Date().toISOString() } : l
      );
      const nextSchedules = target
        ? prev.schedules.map((s) => (s.id === target.scheduleId ? { ...s, status } : s))
        : prev.schedules;

      const newHistoryItem: HealthRecordItem | null = target
        ? {
            id: `hist-med-${Date.now()}`,
            type: 'medication',
            title: `${target.medicineName} marked ${status}`,
            subtitle: `${target.slot} dose (${target.scheduledTime})`,
            date: TODAY_ISO_DATE,
            sharedWithDoctor: prev.doctorConsent.granted && prev.doctorConsent.includeMedicationAdherence,
            refId: target.scheduleId,
            isDemo: target.isDemo,
          }
        : null;

      return {
        ...prev,
        medicationLogs: nextLogs,
        schedules: nextSchedules,
        healthRecords: newHistoryItem ? [newHistoryItem, ...prev.healthRecords] : prev.healthRecords,
      };
    });
  }, []);

  const logScheduleDose = useCallback(
    (scheduleId: string, slot: TimeOfDaySlot, time: string, status: 'taken' | 'missed') => {
      setState((prev) => {
        const sched = prev.schedules.find((s) => s.id === scheduleId);
        if (!sched) return prev;
        const existingLog = prev.medicationLogs.find(
          (l) => l.scheduleId === scheduleId && l.date === TODAY_ISO_DATE && l.slot === slot
        );
        const nextLogs = existingLog
          ? prev.medicationLogs.map((l) =>
              l.id === existingLog.id ? { ...l, status, recordedAt: new Date().toISOString() } : l
            )
          : [
              {
                id: `log-${scheduleId}-${slot}-${Date.now()}`,
                scheduleId,
                medicineName: sched.medicineName,
                date: TODAY_ISO_DATE,
                slot,
                scheduledTime: time,
                status,
                recordedAt: new Date().toISOString(),
                isDemo: sched.isDemo,
              },
              ...prev.medicationLogs,
            ];

        return {
          ...prev,
          medicationLogs: nextLogs,
          schedules: prev.schedules.map((s) => (s.id === scheduleId ? { ...s, status } : s)),
        };
      });
    },
    []
  );

  const grantDoctorConsent = useCallback(
    (payload: { symptomIds: string[]; prescriptionIds: string[]; includeAdherence: boolean }) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const nextSymptomReports = prev.symptomReports.map((r) => ({
          ...r,
          sharedWithDoctor: payload.symptomIds.includes(r.id),
        }));
        const nextPrescriptions = prev.prescriptions.map((p) => ({
          ...p,
          sharedWithDoctor: payload.prescriptionIds.includes(p.id),
        }));
        const nextHistory = prev.healthRecords.map((h) => {
          if (h.type === 'symptom') {
            return { ...h, sharedWithDoctor: payload.symptomIds.includes(h.refId) };
          }
          if (h.type === 'prescription') {
            return { ...h, sharedWithDoctor: payload.prescriptionIds.includes(h.refId) };
          }
          if (h.type === 'medication') {
            return { ...h, sharedWithDoctor: payload.includeAdherence };
          }
          return h;
        });

        const shareLog: HealthRecordItem = {
          id: `hist-share-${Date.now()}`,
          type: 'doctor_share',
          title: `Shared records with ${DEMO_DOCTOR_PROFILE.name}`,
          subtitle: `${payload.symptomIds.length} symptom summary, ${payload.prescriptionIds.length} prescription(s)`,
          date: TODAY_ISO_DATE,
          sharedWithDoctor: true,
          refId: DEMO_DOCTOR_PROFILE.id,
          isDemo: true,
        };

        const notif: AppNotification = {
          id: `notif-share-${Date.now()}`,
          title: 'Sharing consent active',
          message: `You shared selected records with ${DEMO_DOCTOR_PROFILE.name}. You can revoke anytime in Settings.`,
          createdAt: now,
          read: false,
          type: 'consent',
        };

        return {
          ...prev,
          symptomReports: nextSymptomReports,
          prescriptions: nextPrescriptions,
          healthRecords: [shareLog, ...nextHistory],
          notifications: [notif, ...prev.notifications],
          doctorConsent: {
            granted: true,
            grantedAt: now,
            doctorId: DEMO_DOCTOR_PROFILE.id,
            doctorName: DEMO_DOCTOR_PROFILE.name,
            sharedSymptomReportIds: payload.symptomIds,
            sharedPrescriptionIds: payload.prescriptionIds,
            includeMedicationAdherence: payload.includeAdherence,
          },
        };
      });
    },
    []
  );

  const revokeDoctorConsent = useCallback(() => {
    setState((prev) => ({
      ...prev,
      symptomReports: prev.symptomReports.map((r) => ({ ...r, sharedWithDoctor: false })),
      prescriptions: prev.prescriptions.map((p) => ({ ...p, sharedWithDoctor: false })),
      healthRecords: prev.healthRecords.map((h) => ({ ...h, sharedWithDoctor: false })),
      doctorConsent: {
        ...prev.doctorConsent,
        granted: false,
        grantedAt: null,
        sharedSymptomReportIds: [],
        sharedPrescriptionIds: [],
        includeMedicationAdherence: false,
      },
      notifications: [
        {
          id: `notif-revoke-${Date.now()}`,
          title: 'Doctor sharing revoked',
          message: 'Dr. Ananya Deshmukh no longer has access to your health records.',
          createdAt: new Date().toISOString(),
          read: false,
          type: 'consent',
        },
        ...prev.notifications,
      ],
    }));
  }, []);

  const addDoctorNote = useCallback((noteText: string) => {
    const note: DoctorNote = {
      id: `doc-note-${Date.now()}`,
      patientId: state.profile.id,
      doctorName: DEMO_DOCTOR_PROFILE.name,
      createdAt: new Date().toISOString(),
      note: noteText.trim(),
      isDemo: true,
    };
    setState((prev) => ({
      ...prev,
      doctorNotes: [note, ...prev.doctorNotes],
    }));
  }, [state.profile.id]);

  const deleteHealthRecord = useCallback((recordId: string) => {
    setState((prev) => {
      const target = prev.healthRecords.find((h) => h.id === recordId);
      let nextSymptoms = prev.symptomReports;
      let nextRx = prev.prescriptions;
      if (target?.type === 'symptom') {
        nextSymptoms = prev.symptomReports.filter((s) => s.id !== target.refId);
      }
      if (target?.type === 'prescription') {
        nextRx = prev.prescriptions.filter((p) => p.id !== target.refId);
      }
      return {
        ...prev,
        symptomReports: nextSymptoms,
        prescriptions: nextRx,
        healthRecords: prev.healthRecords.filter((h) => h.id !== recordId),
      };
    });
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const requestBrowserNotifications = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationPermission('unsupported');
      showToast({
        title: 'Browser notifications unavailable',
        description: 'In-app medication reminders will continue to appear inside VaaniCare.',
        variant: 'info',
      });
      return;
    }

    try {
      const perm = await window.Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        new window.Notification('VaaniCare Reminders Enabled', {
          body: 'You will receive medication alerts while this browser is open.',
        });
        showToast({
          title: 'Notifications enabled',
          description: 'Browser reminders are active while the browser remains open.',
          variant: 'success',
        });
      } else {
        showToast({
          title: 'Notifications not granted',
          description: 'In-app reminders remain active inside My Medicines and Home.',
          variant: 'warning',
        });
      }
    } catch {
      showToast({
        title: 'Could not request notification permission',
        description: 'In-app reminders remain active.',
        variant: 'warning',
      });
    }
  }, [showToast]);

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultPersistedState();
    setState(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast({
      title: 'Demo data restored',
      description: 'Rahul Sharma demo records have been reset.',
      variant: 'info',
    });
  }, [showToast]);

  const t = useMemo(() => TRANSLATIONS[resolveUiLanguage(state.language)], [state.language]);

  const value: VaaniCareContextValue = {
    activePage,
    setActivePage,
    language: state.language,
    setLanguage,
    t,
    profile: state.profile,
    updateProfile,
    doctorProfile: DEMO_DOCTOR_PROFILE,
    symptomReports: state.symptomReports,
    addSymptomReport,
    updateSymptomReport,
    prescriptions: state.prescriptions,
    addPrescription,
    updatePrescription,
    schedules: state.schedules,
    addMedicationSchedule,
    updateMedicationSchedule,
    deleteMedicationSchedule,
    medicationLogs: state.medicationLogs,
    logMedicationStatus,
    logScheduleDose,
    doctorConsent: state.doctorConsent,
    grantDoctorConsent,
    revokeDoctorConsent,
    doctorNotes: state.doctorNotes,
    addDoctorNote,
    healthRecords: state.healthRecords,
    deleteHealthRecord,
    notifications: state.notifications,
    markAllNotificationsRead,
    notificationPermission,
    requestBrowserNotifications,
    toasts,
    showToast,
    dismissToast,
    shareDialogOpen,
    setShareDialogOpen,
    resetDemoData,
  };

  return <VaaniCareContext.Provider value={value}>{children}</VaaniCareContext.Provider>;
}

export function useVaaniCare() {
  const ctx = useContext(VaaniCareContext);
  if (!ctx) throw new Error('useVaaniCare must be used inside VaaniCareProvider');
  return ctx;
}
