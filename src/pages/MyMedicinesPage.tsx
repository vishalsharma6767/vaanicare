import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Calendar,
  Check,
  Clock,
  Edit3,
  Info,
  Lock,
  Pill,
  Trash2,
  X,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useVaaniCare } from '../context/VaaniCareContext';
import { TODAY_ISO_DATE } from '../data/demoData';
import type { MedicationSchedule, TimeOfDaySlot } from '../types/healthcare';
import { calculateAdherenceStats } from '../utils/careLogic';

const DAYS_LIST = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function MyMedicinesPage() {
  const {
    t,
    schedules,
    medicationLogs,
    updateMedicationSchedule,
    deleteMedicationSchedule,
    logMedicationStatus,
    logScheduleDose,
    notificationPermission,
    requestBrowserNotifications,
    setActivePage,
    showToast,
  } = useVaaniCare();

  const [viewTab, setViewTab] = useState<'active' | 'timeline'>('active');
  const [editingSchedule, setEditingSchedule] = useState<MedicationSchedule | null>(null);
  const [detailSchedule, setDetailSchedule] = useState<MedicationSchedule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MedicationSchedule | null>(null);

  const stats = calculateAdherenceStats(schedules, medicationLogs, TODAY_ISO_DATE);
  const todayLogs = medicationLogs.filter((l) => l.date === TODAY_ISO_DATE);

  const handleToggleSlot = (slotName: TimeOfDaySlot) => {
    if (!editingSchedule) return;
    const exists = editingSchedule.slots.find((s) => s.slot === slotName);
    const nextSlots = exists
      ? editingSchedule.slots.map((s) =>
          s.slot === slotName ? { ...s, enabled: !s.enabled } : s
        )
      : [
          ...editingSchedule.slots,
          {
            slot: slotName,
            time: slotName === 'morning' ? '08:30' : slotName === 'afternoon' ? '13:30' : '21:00',
            enabled: true,
          },
        ];
    setEditingSchedule({ ...editingSchedule, slots: nextSlots });
  };

  const handleSlotTimeChange = (slotName: TimeOfDaySlot, time: string) => {
    if (!editingSchedule) return;
    setEditingSchedule({
      ...editingSchedule,
      slots: editingSchedule.slots.map((s) => (s.slot === slotName ? { ...s, time } : s)),
    });
  };

  const handleToggleDay = (day: string) => {
    if (!editingSchedule) return;
    const has = editingSchedule.daysOfWeek.includes(day);
    setEditingSchedule({
      ...editingSchedule,
      daysOfWeek: has
        ? editingSchedule.daysOfWeek.filter((d) => d !== day)
        : [...editingSchedule.daysOfWeek, day],
    });
  };

  const handleSaveScheduleEdit = () => {
    if (!editingSchedule) return;
    if (!editingSchedule.verified) {
      showToast({
        title: 'Verification required',
        description: 'Verify prescription instructions before enabling reminders.',
        variant: 'warning',
      });
      return;
    }
    updateMedicationSchedule(editingSchedule);
    setEditingSchedule(null);
    showToast({ title: 'Medication schedule updated', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {t.medicines.title}
          </h1>
          <p className="text-slate-600 mt-1">{t.medicines.subtitle}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setViewTab('active')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              viewTab === 'active'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.medicines.activeTab}
          </button>
          <button
            type="button"
            onClick={() => setViewTab('timeline')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              viewTab === 'timeline'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.medicines.timelineTab}
          </button>
        </div>
      </div>

      {/* Browser Notification Permission & Limitations Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900">
              {t.medicines.reminderSettingsTitle}
            </p>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed max-w-2xl">
              {t.medicines.browserLimitationNote}
            </p>
          </div>
        </div>

        <div className="shrink-0">
          {notificationPermission === 'granted' ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 px-3.5 py-2 rounded-xl">
              <Check className="w-4 h-4" />
              <span>{t.medicines.notificationsEnabled}</span>
            </span>
          ) : notificationPermission === 'denied' ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-900 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl">
              <Info className="w-4 h-4" />
              <span>{t.medicines.notificationsDenied}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={requestBrowserNotifications}
              className="px-4 py-2.5 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap"
            >
              {t.medicines.enableNotifications}
            </button>
          )}
        </div>
      </section>

      {/* Summary strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.medicines.adherenceRate}</p>
          <p className="text-2xl font-bold text-teal-700 tabular-nums mt-1">{stats.percentage}%</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.dashboard.dueToday}</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.totalDue}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.dashboard.takenLabel}</p>
          <p className="text-2xl font-bold text-slate-900 tabular-nums mt-1">{stats.taken}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <p className="text-xs text-slate-500">{t.dashboard.remainingLabel}</p>
          <p className="text-2xl font-bold text-sky-700 tabular-nums mt-1">{stats.remaining}</p>
        </div>
      </div>

      {schedules.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Pill className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900">{t.medicines.emptyTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.medicines.emptyBody}</p>
          <button
            type="button"
            onClick={() => setActivePage('scanner')}
            className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl"
          >
            {t.nav.scanner}
          </button>
        </div>
      ) : viewTab === 'timeline' ? (
        <section className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-4">
            {t.medicines.timelineTab} · {TODAY_ISO_DATE}
          </h2>
          {todayLogs.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No scheduled reminders for today.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {todayLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 font-mono-tabular text-xs font-semibold">
                      {log.scheduledTime}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{log.medicineName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {log.slot} · {log.status.toUpperCase()} {log.isDemo ? '· DEMO' : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        logMedicationStatus(log.id, 'taken');
                        showToast({ title: `${log.medicineName} marked taken`, variant: 'success' });
                      }}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                        log.status === 'taken'
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-teal-50 text-teal-800 border-teal-200 hover:bg-teal-100'
                      }`}
                    >
                      {t.medicines.markTaken}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        logMedicationStatus(log.id, 'missed');
                        showToast({ title: `${log.medicineName} marked missed`, variant: 'warning' });
                      }}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                        log.status === 'missed'
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t.medicines.markMissed}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {schedules.map((sched) => {
            const enabledSlots = sched.slots.filter((s) => s.enabled);
            const firstSlot = enabledSlots[0];

            return (
              <article
                key={sched.id}
                className={`bg-white border rounded-2xl p-6 flex flex-col justify-between ${
                  !sched.verified ? 'border-amber-300 bg-amber-50/20' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        {sched.verified ? t.medicines.demoBadge : t.medicines.unverifiedBadge}
                        <span aria-hidden="true"> · </span>
                        <span>
                          {sched.status === 'taken'
                            ? t.medicines.statusTaken
                            : sched.status === 'missed'
                            ? t.medicines.statusMissed
                            : sched.status === 'paused'
                            ? t.medicines.statusPaused
                            : t.medicines.statusUpcoming}
                        </span>
                      </p>
                      <h2 className="font-display text-lg font-bold text-slate-900 mt-1">
                        {sched.medicineName}
                      </h2>
                      <p className="text-sm font-medium text-teal-800 mt-0.5">
                        {sched.confirmedStrength}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setDetailSchedule(sched)}
                        aria-label={`View details for ${sched.medicineName}`}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(sched)}
                        aria-label={`Delete ${sched.medicineName}`}
                        className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 mt-3">{sched.confirmedInstructions}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {sched.startDate} to {sched.endDate}
                    </span>
                    {firstSlot && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        Next: {firstSlot.time} ({firstSlot.slot})
                      </span>
                    )}
                  </div>

                  {!sched.verified ? (
                    <div className="mt-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
                      <Lock className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                      <div className="text-xs text-amber-950">
                        <p className="font-semibold">{t.medicines.unverifiedLock}</p>
                        <button
                          type="button"
                          onClick={() => setActivePage('scanner')}
                          className="mt-1.5 font-semibold text-teal-800 underline hover:text-teal-950"
                        >
                          {t.medicines.verifyNow}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2 text-xs">
                      {enabledSlots.map((sl) => (
                        <span
                          key={sl.slot}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono-tabular"
                        >
                          {sl.slot} · {sl.time}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!sched.verified}
                      onClick={() => {
                        const slot = firstSlot?.slot ?? 'morning';
                        const time = firstSlot?.time ?? '09:00';
                        logScheduleDose(sched.id, slot, time, 'taken');
                        showToast({ title: `${sched.medicineName} marked taken`, variant: 'success' });
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-200 disabled:text-slate-400 rounded-xl transition-colors"
                    >
                      {t.medicines.markTaken}
                    </button>
                    <button
                      type="button"
                      disabled={!sched.verified}
                      onClick={() => {
                        const slot = firstSlot?.slot ?? 'morning';
                        const time = firstSlot?.time ?? '09:00';
                        logScheduleDose(sched.id, slot, time, 'missed');
                        showToast({ title: `${sched.medicineName} marked missed`, variant: 'warning' });
                      }}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 rounded-xl transition-colors"
                    >
                      {t.medicines.markMissed}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!sched.verified}
                    onClick={() => setEditingSchedule(sched)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 rounded-xl"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.medicines.editSchedule}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Edit Schedule Modal */}
      {editingSchedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-schedule-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="edit-schedule-title" className="text-lg font-semibold text-slate-900">
                {editingSchedule.medicineName} — Schedule
              </h2>
              <button
                type="button"
                onClick={() => setEditingSchedule(null)}
                aria-label="Close schedule editor"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Time slots
              </p>
              {(['morning', 'afternoon', 'evening'] as TimeOfDaySlot[]).map((slotName) => {
                const found = editingSchedule.slots.find((s) => s.slot === slotName);
                const enabled = found?.enabled ?? false;
                const timeVal = found?.time ?? (slotName === 'morning' ? '08:30' : slotName === 'afternoon' ? '13:30' : '21:00');
                return (
                  <div key={slotName} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200">
                    <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 capitalize cursor-pointer">
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => handleToggleSlot(slotName)}
                        className="w-4 h-4 accent-teal-700 rounded"
                      />
                      <span>{slotName}</span>
                    </label>
                    <input
                      type="time"
                      aria-label={`${slotName} reminder time`}
                      disabled={!enabled}
                      value={timeVal}
                      onChange={(e) => handleSlotTimeChange(slotName, e.target.value)}
                      className="px-2.5 py-1 text-sm border border-slate-200 rounded-lg font-mono-tabular disabled:opacity-40"
                    />
                  </div>
                );
              })}
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Days of week
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DAYS_LIST.map((day) => {
                  const selected = editingSchedule.daysOfWeek.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleDay(day)}
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border ${
                        selected
                          ? 'bg-teal-700 text-white border-teal-700'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={editingSchedule.remindersEnabled}
                onChange={(e) =>
                  setEditingSchedule({ ...editingSchedule, remindersEnabled: e.target.checked })
                }
                className="w-4 h-4 accent-teal-700 rounded"
              />
              <span>Enable reminders for this medicine</span>
            </label>

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingSchedule(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={handleSaveScheduleEdit}
                className="px-5 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl"
              >
                {t.common.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailSchedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="med-detail-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="med-detail-title" className="text-lg font-bold text-slate-900">
                  {detailSchedule.medicineName}
                </h2>
                <p className="text-sm text-teal-800 font-medium">{detailSchedule.confirmedStrength}</p>
              </div>
              <button
                type="button"
                onClick={() => setDetailSchedule(null)}
                aria-label="Close medication details"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm text-slate-700">
              <p><strong>Instructions:</strong> {detailSchedule.confirmedInstructions}</p>
              <p><strong>Schedule dates:</strong> {detailSchedule.startDate} to {detailSchedule.endDate}</p>
              <p><strong>Days:</strong> {detailSchedule.daysOfWeek.join(', ')}</p>
              <p><strong>Verification:</strong> {detailSchedule.verified ? 'Verified by patient' : 'Needs verification'}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2 text-xs text-amber-950">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Always verify dosage changes directly with your doctor or pharmacist.</span>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete medication schedule?"
        description={`Remove "${deleteTarget?.medicineName}" and its today reminder logs from My Medicines?`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMedicationSchedule(deleteTarget.id);
            showToast({ title: `${deleteTarget.medicineName} removed`, variant: 'info' });
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
