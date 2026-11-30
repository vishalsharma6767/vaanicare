import { useState } from 'react';
import { Clock, FileText, Mic, Pill, Search, Share2, Trash2, X } from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useVaaniCare } from '../context/VaaniCareContext';
import type { HealthRecordItem, HealthRecordType } from '../types/healthcare';
import { filterHealthHistory } from '../utils/careLogic';

export function HealthHistoryPage() {
  const {
    t,
    healthRecords,
    symptomReports,
    prescriptions,
    deleteHealthRecord,
    setShareDialogOpen,
    showToast,
  } = useVaaniCare();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | HealthRecordType | 'shared'>('all');
  const [selectedRecord, setSelectedRecord] = useState<HealthRecordItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HealthRecordItem | null>(null);

  const filtered = filterHealthHistory(healthRecords, searchQuery, typeFilter);

  const renderIcon = (type: HealthRecordType) => {
    switch (type) {
      case 'symptom':
        return <Mic className="w-4.5 h-4.5 text-teal-700" />;
      case 'prescription':
        return <FileText className="w-4.5 h-4.5 text-sky-700" />;
      case 'medication':
        return <Pill className="w-4.5 h-4.5 text-teal-700" />;
      case 'doctor_share':
        return <Share2 className="w-4.5 h-4.5 text-slate-700" />;
    }
  };

  const matchedSymptom =
    selectedRecord?.type === 'symptom'
      ? symptomReports.find((s) => s.id === selectedRecord.refId)
      : null;
  const matchedRx =
    selectedRecord?.type === 'prescription'
      ? prescriptions.find((p) => p.id === selectedRecord.refId)
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            {t.history.title}
          </h1>
          <p className="text-slate-600 mt-1">{t.history.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShareDialogOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors self-start"
        >
          <Share2 className="w-4 h-4" />
          <span>{t.voice.shareWithDoctor}</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="history-search" className="sr-only">
            {t.history.searchPlaceholder}
          </label>
          <input
            id="history-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl">
          {(
            [
              { id: 'all', label: t.history.filterAll },
              { id: 'symptom', label: t.history.filterSymptoms },
              { id: 'prescription', label: t.history.filterPrescriptions },
              { id: 'medication', label: t.history.filterMedication },
              { id: 'shared', label: t.history.filterShared },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                typeFilter === f.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Clock className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-slate-900">{t.history.emptyTitle}</h2>
          <p className="text-sm text-slate-500 mt-1">{t.history.emptyBody}</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                  {renderIcon(item.type)}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 tabular-nums">
                    <span>{item.date}</span>
                    <span aria-hidden="true"> · </span>
                    <span className={item.sharedWithDoctor ? 'text-teal-700 font-medium' : 'text-slate-500'}>
                      {item.sharedWithDoctor ? t.history.sharedLabel : t.history.privateLabel}
                    </span>
                    {item.isDemo && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <span>DEMO</span>
                      </>
                    )}
                  </p>
                  <h2 className="text-base font-semibold text-slate-900 mt-0.5">{item.title}</h2>
                  <p className="text-sm text-slate-600 mt-0.5">{item.subtitle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(item)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  {t.history.viewDetails}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  aria-label={`Delete ${item.title}`}
                  className="p-2 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-detail-title"
        >
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 tabular-nums">{selectedRecord.date}</p>
                <h2 id="history-detail-title" className="text-lg font-bold text-slate-900 mt-0.5">
                  {selectedRecord.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close record details"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {matchedSymptom ? (
              <div className="space-y-3 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs text-slate-500">Original transcript</p>
                  <p className="text-slate-900 mt-1">&ldquo;{matchedSymptom.originalTranscript}&rdquo;</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Symptoms</p>
                  <p className="font-medium text-slate-900 mt-0.5">
                    {matchedSymptom.summary.symptoms.join(', ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Duration & Severity</p>
                  <p className="text-slate-800 mt-0.5">
                    {matchedSymptom.summary.duration} · Severity:{' '}
                    {matchedSymptom.summary.severity ?? 'Not reported'}
                  </p>
                </div>
                <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                  {t.voice.disclaimer}
                </p>
              </div>
            ) : matchedRx ? (
              <div className="space-y-3 text-sm">
                <p className="text-slate-600">
                  <strong>Doctor:</strong> {matchedRx.doctorName} · {matchedRx.prescriptionDate}
                </p>
                <div className="space-y-2">
                  {matchedRx.medicines.map((med) => (
                    <div key={med.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <p className="font-semibold text-slate-900">
                        {med.name} — {med.strength}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {med.dosage_instructions} · {med.frequency} · {med.duration}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-700">{selectedRecord.subtitle}</p>
            )}

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete demo record?"
        description={`Are you sure you want to delete "${deleteTarget?.title}" from your Health History?`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteHealthRecord(deleteTarget.id);
            showToast({ title: 'Record deleted', variant: 'info' });
          }
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
