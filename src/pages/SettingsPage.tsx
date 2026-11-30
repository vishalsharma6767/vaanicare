import { useState } from 'react';
import { Bell, RotateCcw, ShieldAlert, ShieldCheck, User } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useVaaniCare } from '../context/VaaniCareContext';
import type { LanguageCode } from '../types/healthcare';
import { SUPPORTED_LANGUAGES } from '../utils/i18n';

export function SettingsPage() {
  const {
    t,
    profile,
    updateProfile,
    doctorConsent,
    revokeDoctorConsent,
    setShareDialogOpen,
    notificationPermission,
    requestBrowserNotifications,
    resetDemoData,
    showToast,
  } = useVaaniCare();

  const [nameInput, setNameInput] = useState(profile.name);
  const [ageInput, setAgeInput] = useState(String(profile.age));
  const [langInput, setLangInput] = useState<LanguageCode>(profile.preferredLanguage);
  const [confirmRevokeOpen, setConfirmRevokeOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = Number(ageInput);
    if (!nameInput.trim() || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      showToast({
        title: 'Invalid profile details',
        description: 'Please enter a valid name and age between 1 and 120.',
        variant: 'warning',
      });
      return;
    }
    updateProfile({
      name: nameInput.trim(),
      age: ageNum,
      preferredLanguage: langInput,
    });
    showToast({ title: 'Profile updated', variant: 'success' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {t.settings.title}
        </h1>
        <p className="text-slate-600 mt-1">{t.settings.subtitle}</p>
      </div>

      {/* Patient Profile */}
      <form onSubmit={handleSaveProfile} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-teal-700" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.settings.profileSection}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="settings-name" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.settings.nameLabel}
            </label>
            <input
              id="settings-name"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="settings-age" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.settings.ageLabel}
            </label>
            <input
              id="settings-age"
              type="number"
              min={1}
              max={120}
              value={ageInput}
              onChange={(e) => setAgeInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl tabular-nums"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="settings-lang" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.settings.preferredLangLabel}
            </label>
            <select
              id="settings-lang"
              value={langInput}
              onChange={(e) => setLangInput(e.target.value as LanguageCode)}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors"
          >
            {t.settings.saveProfile}
          </button>
        </div>
      </form>

      {/* Doctor Sharing Consent */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          {doctorConsent.granted ? (
            <ShieldCheck className="w-5 h-5 text-teal-700" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-amber-700" />
          )}
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.settings.sharingSection}
          </h2>
        </div>

        <p className="text-sm text-slate-700">
          {doctorConsent.granted ? t.settings.sharingActive : t.settings.sharingInactive}
        </p>

        {doctorConsent.granted && (
          <p className="text-xs text-slate-500">
            Sharing {doctorConsent.sharedSymptomReportIds.length} symptom summary,{' '}
            {doctorConsent.sharedPrescriptionIds.length} prescription(s),{' '}
            {doctorConsent.includeMedicationAdherence ? 'and adherence logs.' : 'without adherence logs.'}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShareDialogOpen(true)}
            className="px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors"
          >
            {t.settings.grantAccess}
          </button>
          {doctorConsent.granted && (
            <button
              type="button"
              onClick={() => setConfirmRevokeOpen(true)}
              className="px-4 py-2.5 text-sm font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors"
            >
              {t.settings.revokeAccess}
            </button>
          )}
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-sky-700" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.settings.notificationsSection}
          </h2>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{t.medicines.browserLimitationNote}</p>
        <div className="pt-1">
          <button
            type="button"
            onClick={requestBrowserNotifications}
            className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            {notificationPermission === 'granted'
              ? t.medicines.notificationsEnabled
              : t.medicines.enableNotifications}
          </button>
        </div>
      </section>

      {/* Demo Data Reset */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <RotateCcw className="w-5 h-5 text-slate-700" />
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.settings.demoDataSection}
          </h2>
        </div>
        <p className="text-xs text-slate-600">
          Restore all Rahul Sharma sample records, prescriptions, schedules, and consent defaults.
        </p>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl"
        >
          {t.settings.resetDemoData}
        </button>
      </section>

      <ConfirmDialog
        open={confirmRevokeOpen}
        title="Revoke doctor access?"
        description="Dr. Ananya Deshmukh will immediately lose access to your symptom summaries, prescriptions, and medication logs."
        confirmLabel={t.settings.revokeAccess}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setConfirmRevokeOpen(false)}
        onConfirm={() => {
          revokeDoctorConsent();
          setConfirmRevokeOpen(false);
          showToast({ title: 'Doctor sharing access revoked', variant: 'info' });
        }}
      />

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset all demo data?"
        description="This restores the default Rahul Sharma sample dataset and clears custom browser edits."
        confirmLabel={t.settings.resetDemoData}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
      />
    </div>
  );
}
