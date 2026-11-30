import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  Mic,
  Pill,
  Share2,
  Stethoscope,
} from 'lucide-react';
import { AudioWaveform } from '../components/AudioWaveform';
import { useVaaniCare } from '../context/VaaniCareContext';
import { TODAY_ISO_DATE } from '../data/demoData';
import { calculateAdherenceStats } from '../utils/careLogic';

export function DashboardPage() {
  const {
    t,
    profile,
    setActivePage,
    schedules,
    medicationLogs,
    logMedicationStatus,
    symptomReports,
    prescriptions,
    doctorConsent,
    setShareDialogOpen,
    showToast,
    language,
  } = useVaaniCare();

  const stats = calculateAdherenceStats(schedules, medicationLogs, TODAY_ISO_DATE);
  const upcomingLogs = medicationLogs.filter((l) => l.date === TODAY_ISO_DATE && l.status === 'upcoming');
  const nextReminder = upcomingLogs[0] ?? null;

  const latestSymptom = symptomReports[0];
  const latestPrescription = prescriptions[0];

  const handleQuickMarkTaken = (logId: string, medName: string) => {
    logMedicationStatus(logId, 'taken');
    showToast({
      title: language === 'hi' ? `${medName} ली गई दर्ज हुई` : `${medName} marked as taken`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header / First Screen Vision */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-teal-700">{t.heroVision}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            {t.topbar.greeting}, {profile.name.split(' ')[0]} 👋
          </h1>
          <p className="text-base text-slate-600 mt-1">{t.dashboard.subtitle}</p>
        </div>
        <div className="text-xs text-slate-500 max-w-sm">
          <span>{t.dashboard.demoDataNotice}</span>
        </div>
      </section>

      {/* A. Speak to Vaani — Prominent Hero Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {t.dashboard.voiceHeroTitle}
            </h2>
            <p className="text-slate-600 mt-2 text-base leading-relaxed">
              {t.dashboard.voiceHeroSubtitle}
            </p>
            <p className="text-xs text-slate-500 mt-4">
              <span className="font-medium text-slate-700">{t.dashboard.supportedLanguagesLabel}:</span>{' '}
              English · हिन्दी · বাংলা · தமிழ் · తెలుగు · मराठी · ಕನ್ನಡ · മലയാളം · ગુજરાતી · ਪੰਜਾਬੀ
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActivePage('voice')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors shadow-xs"
              >
                <Mic className="w-5 h-5" />
                <span>{t.dashboard.startSpeaking}</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage('scanner')}
                className="inline-flex items-center gap-2 px-4 py-3.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <Camera className="w-4 h-4" />
                <span>{t.dashboard.scanPrescriptionAction}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-5 bg-teal-50/70 border border-teal-100 rounded-2xl p-5 lg:min-w-[290px]">
            <button
              type="button"
              onClick={() => setActivePage('voice')}
              aria-label="Go to Speak to Vaani voice assistant"
              className="w-16 h-16 rounded-full bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center shrink-0 transition-transform hover:scale-105"
            >
              <Mic className="w-7 h-7" />
            </button>
            <div className="flex-1 min-w-0">
              <AudioWaveform active={false} />
              <p className="text-xs text-teal-900 font-medium mt-2 text-center">
                {language === 'hi' ? 'बोलकर लक्षण बताएँ' : 'Tap to speak symptoms'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* B & C: Today's Medication + Upcoming Reminders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* B. Today's Medication */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {t.dashboard.todaysMedication}
              </h2>
              <span className="text-xs text-slate-500">DEMO</span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 border-y border-slate-100 py-4">
              <div>
                <p className="text-xs text-slate-500">{t.dashboard.dueToday}</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {stats.totalDue}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.dashboard.takenLabel}</p>
                <p className="text-2xl font-bold text-teal-700 tabular-nums mt-0.5">
                  {stats.taken}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">{t.dashboard.remainingLabel}</p>
                <p className="text-2xl font-bold text-sky-700 tabular-nums mt-0.5">
                  {stats.remaining}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-slate-600 mb-1.5">
                <span>{t.medicines.adherenceRate}</span>
                <span className="font-semibold tabular-nums">{stats.percentage}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-700 rounded-full transition-all duration-300"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="text-sm">
              <span className="text-slate-500">{t.dashboard.nextReminder}: </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {nextReminder ? `${nextReminder.medicineName} (${nextReminder.scheduledTime})` : t.dashboard.noUpcoming}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('medicines')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{t.dashboard.viewMedicinesAction}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* C. Upcoming Reminders */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t.dashboard.upcomingReminders}
            </h2>
            <span className="text-xs text-slate-500">DEMO</span>
          </div>

          {upcomingLogs.length === 0 ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-teal-600 mx-auto mb-2" />
              <p className="text-sm text-slate-600">{t.dashboard.noUpcoming}</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcomingLogs.map((log) => (
                <div key={log.id} className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{log.medicineName}</p>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {log.scheduledTime} · {log.slot} · {t.medicines.statusUpcoming}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleQuickMarkTaken(log.id, log.medicineName)}
                    className="px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.dashboard.markAsTaken}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* D & E: Recent Health Activity + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* D. Recent Health Activity */}
        <section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t.dashboard.recentActivity}
            </h2>
            <button
              type="button"
              onClick={() => setActivePage('history')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-900"
            >
              {t.nav.history}
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="py-3.5 first:pt-0 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 mt-0.5">
                <Mic className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {latestSymptom ? latestSymptom.summary.chief_complaint : 'No symptom summaries yet'}
                </p>
                {latestSymptom && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {latestSymptom.createdAt.slice(0, 10)} · &ldquo;{latestSymptom.originalTranscript}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <div className="py-3.5 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 mt-0.5">
                <FileText className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {latestPrescription ? latestPrescription.clinicName : 'No prescriptions uploaded yet'}
                </p>
                {latestPrescription && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    {latestPrescription.prescriptionDate} · {latestPrescription.medicines.length} medicines · Demo
                  </p>
                )}
              </div>
            </div>

            <div className="py-3.5 last:pb-0 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                <Stethoscope className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {doctorConsent.granted
                    ? `${doctorConsent.doctorName} — Sharing active`
                    : `${doctorConsent.doctorName} — Sharing locked`}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {doctorConsent.granted
                    ? `Shared ${doctorConsent.sharedSymptomReportIds.length} summary, ${doctorConsent.sharedPrescriptionIds.length} prescription(s)`
                    : 'Records stay private until you confirm sharing consent.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* E. Quick Actions */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-4">
            {t.dashboard.quickActions}
          </h2>
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setActivePage('voice')}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-teal-50 hover:text-teal-900 border border-slate-200/80 rounded-xl transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Mic className="w-4 h-4 text-teal-700" />
                <span>{t.dashboard.speakSymptomsAction}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setActivePage('scanner')}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-teal-50 hover:text-teal-900 border border-slate-200/80 rounded-xl transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Camera className="w-4 h-4 text-sky-700" />
                <span>{t.dashboard.scanPrescriptionAction}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setActivePage('medicines')}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-medium text-slate-800 bg-slate-50 hover:bg-teal-50 hover:text-teal-900 border border-slate-200/80 rounded-xl transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Pill className="w-4 h-4 text-teal-700" />
                <span>{t.dashboard.viewMedicinesAction}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setShareDialogOpen(true)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Share2 className="w-4 h-4 text-teal-700" />
                <span>{t.dashboard.shareDoctorAction}</span>
              </span>
              <Clock className="w-4 h-4 text-teal-700" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
