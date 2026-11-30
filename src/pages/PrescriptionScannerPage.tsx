import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Edit3,
  FileText,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useVaaniCare } from '../context/VaaniCareContext';
import { TODAY_ISO_DATE } from '../data/demoData';
import { extractPrescriptionApi } from '../services/aiService';
import type { ExtractedMedicine, MedicationSchedule, Prescription } from '../types/healthcare';
import { canScheduleMedicine, computeUnclearFields } from '../utils/careLogic';

const SAMPLE_PRESCRIPTION_IMG = '/src/assets/images/sample_prescription_paper_1796051664845.jpg';

export function PrescriptionScannerPage() {
  const {
    t,
    profile,
    language,
    addPrescription,
    addMedicationSchedule,
    setActivePage,
    showToast,
  } = useVaaniCare();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    mimeType: string;
    previewUrl: string;
    base64Data?: string;
    isSampleDemo: boolean;
  } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionMode, setExtractionMode] = useState<'gemini' | 'demo'>('demo');
  const [extractionWarning, setExtractionWarning] = useState<string | null>(null);
  const [draftPrescription, setDraftPrescription] = useState<Omit<
    Prescription,
    'id' | 'patientId' | 'uploadedAt' | 'previewUrl' | 'sharedWithDoctor'
  > | null>(null);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);

  const handleFileObject = (file: File) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
    if (!allowed.includes(file.type.toLowerCase())) {
      showToast({
        title: 'Unsupported file format',
        description: 'Please upload JPG, JPEG, PNG, WEBP, or PDF.',
        variant: 'error',
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast({
        title: 'File too large',
        description: 'Maximum supported file size is 10 MB.',
        variant: 'error',
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      const base64 = resultStr.includes(',') ? resultStr.split(',')[1] : '';
      setSelectedFile({
        name: file.name,
        mimeType: file.type,
        previewUrl: file.type === 'application/pdf' ? '' : resultStr,
        base64Data: base64,
        isSampleDemo: false,
      });
      setDraftPrescription(null);
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSample = () => {
    setSelectedFile({
      name: 'sample_prescription_27nov2026.jpg',
      mimeType: 'image/jpeg',
      previewUrl: SAMPLE_PRESCRIPTION_IMG,
      isSampleDemo: true,
    });
    setDraftPrescription(null);
  };

  const handleExtract = async () => {
    if (!selectedFile) return;
    setIsExtracting(true);
    try {
      const res = await extractPrescriptionApi({
        fileName: selectedFile.name,
        mimeType: selectedFile.mimeType,
        base64Data: selectedFile.base64Data,
        useSampleDemo: selectedFile.isSampleDemo,
      });
      setDraftPrescription(res.extracted);
      setExtractionMode(res.mode);
      setExtractionWarning(res.warning ?? null);
    } catch (err) {
      showToast({
        title: 'Extraction failed',
        description: err instanceof Error ? err.message : 'Unable to process prescription',
        variant: 'error',
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const updateMedicineField = (
    medId: string,
    field: keyof Pick<
      ExtractedMedicine,
      'name' | 'strength' | 'dosage_instructions' | 'frequency' | 'duration'
    >,
    value: string
  ) => {
    if (!draftPrescription) return;
    setDraftPrescription({
      ...draftPrescription,
      medicines: draftPrescription.medicines.map((m) => {
        if (m.id !== medId) return m;
        const updated = { ...m, [field]: value };
        return {
          ...updated,
          unclear_fields: computeUnclearFields(updated),
        };
      }),
    });
  };

  const toggleVerifyMedicine = (medId: string) => {
    if (!draftPrescription) return;
    setDraftPrescription({
      ...draftPrescription,
      medicines: draftPrescription.medicines.map((m) => {
        if (m.id !== medId) return m;
        const unclear = computeUnclearFields(m);
        if (!m.verifiedByUser && unclear.length > 0) {
          showToast({
            title: 'Please resolve "Needs verification" fields first',
            description: `Edit unclear fields (${unclear.join(', ')}) before confirming.`,
            variant: 'warning',
          });
          return m;
        }
        return { ...m, verifiedByUser: !m.verifiedByUser, unclear_fields: unclear };
      }),
    });
  };

  const handleConfirmAndSave = () => {
    if (!draftPrescription || !selectedFile) return;

    const allVerified = draftPrescription.medicines.every((m) => canScheduleMedicine(m));
    const rxId = `rx-${Date.now()}`;
    const savedRx: Prescription = {
      id: rxId,
      patientId: profile.id,
      uploadedAt: new Date().toISOString(),
      previewUrl: selectedFile.previewUrl || SAMPLE_PRESCRIPTION_IMG,
      sharedWithDoctor: false,
      ...draftPrescription,
      confirmedByUser: allVerified,
    };
    addPrescription(savedRx);

    let scheduledCount = 0;
    let lockedCount = 0;
    draftPrescription.medicines.forEach((med) => {
      const canSchedule = canScheduleMedicine(med);
      if (canSchedule) scheduledCount += 1;
      else lockedCount += 1;

      const schedule: MedicationSchedule = {
        id: `sched-${rxId}-${med.id}`,
        patientId: profile.id,
        prescriptionId: rxId,
        medicineName: med.name,
        confirmedStrength: med.strength,
        confirmedInstructions: `${med.dosage_instructions} · ${med.frequency}`,
        startDate: TODAY_ISO_DATE,
        endDate: '2026-12-05',
        daysOfWeek: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        slots: canSchedule
          ? [{ slot: 'morning', time: '09:00', enabled: true }]
          : [{ slot: 'morning', time: '09:00', enabled: false }],
        remindersEnabled: canSchedule,
        verified: canSchedule,
        status: canSchedule ? 'upcoming' : 'paused',
        isDemo: draftPrescription.isDemo,
      };
      addMedicationSchedule(schedule);
    });

    showToast({
      title: 'Prescription saved',
      description:
        lockedCount > 0
          ? `${scheduledCount} verified schedule(s) activated; ${lockedCount} locked pending verification.`
          : `${scheduledCount} verified medication schedule(s) added to My Medicines.`,
      variant: lockedCount > 0 ? 'warning' : 'success',
    });

    setActivePage('medicines');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {t.scanner.title}
        </h1>
        <p className="text-slate-600 mt-1">{t.scanner.subtitle}</p>
      </div>

      {/* Upload Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) handleFileObject(f);
            }}
            className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
              dragOver ? 'border-teal-600 bg-teal-50/50' : 'border-slate-200 bg-slate-50/60'
            }`}
          >
            <Upload className="w-8 h-8 text-teal-700 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-900">{t.scanner.uploadTitle}</p>
            <p className="text-xs text-slate-500 mt-1">{t.scanner.uploadHint}</p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileObject(f);
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileObject(f);
              }}
            />

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors"
              >
                {t.scanner.chooseFile}
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{t.scanner.takePhoto}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="w-full py-2.5 px-4 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors"
          >
            {t.scanner.loadSample} (27 Nov 2026)
          </button>

          {selectedFile && (
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700 truncate">{selectedFile.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setDraftPrescription(null);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-900"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.scanner.removeFile}</span>
                </button>
              </div>

              {selectedFile.mimeType === 'application/pdf' ? (
                <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <FileText className="w-8 h-8 text-sky-700 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-800">{selectedFile.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">PDF document ready for extraction</p>
                </div>
              ) : (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={selectedFile.previewUrl}
                    alt="Uploaded prescription preview"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-80 object-contain"
                  />
                </div>
              )}

              <button
                type="button"
                disabled={isExtracting}
                onClick={handleExtract}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 rounded-xl transition-colors inline-flex items-center justify-center gap-2"
              >
                {isExtracting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>{t.scanner.extracting}</span>
                  </>
                ) : (
                  <span>{t.scanner.extractBtn}</span>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Extracted Results */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {t.scanner.extractedTitle}
            </h2>
            {draftPrescription && (
              <span className="text-xs text-slate-500">
                {extractionMode === 'demo' ? 'Demo AI OCR' : 'Gemini Vision OCR'}
              </span>
            )}
          </div>

          {!draftPrescription ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50 px-6">
              <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-sm font-semibold text-slate-800">
                Upload a prescription or load the sample prescription
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                Unclear handwriting is automatically flagged in amber as &ldquo;Needs verification&rdquo; so nothing is guessed.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {extractionWarning && (
                <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 font-medium">
                  {t.voice.demoAiLabel}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-sm">
                <div>
                  <p className="text-xs text-slate-500">{t.scanner.prescriptionDate}</p>
                  <p className="font-semibold text-slate-900 mt-0.5">{draftPrescription.prescriptionDate}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">{t.scanner.doctorLabel}</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    {draftPrescription.doctorName} · {draftPrescription.clinicName}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-slate-500">{t.scanner.instructionsLabel}</p>
                  <p className="text-slate-800 mt-0.5">{draftPrescription.doctorInstructions}</p>
                </div>
              </div>

              {/* Medicine Cards */}
              <div className="space-y-4">
                {draftPrescription.medicines.map((med) => {
                  const isEditing = editingMedId === med.id;
                  const unclearSet = new Set(med.unclear_fields);
                  const hasUnclear = unclearSet.size > 0;

                  return (
                    <div
                      key={med.id}
                      className={`p-5 rounded-2xl border ${
                        hasUnclear
                          ? 'bg-amber-50/40 border-amber-300'
                          : med.verifiedByUser
                          ? 'bg-teal-50/30 border-teal-200'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">{med.name}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {language === 'hi' ? med.simple_explanation_hi : med.simple_explanation_en}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingMedId(isEditing ? null : med.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditing ? t.scanner.doneEditing : t.scanner.editFields}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                        {(
                          [
                            { key: 'strength', label: t.scanner.strengthLabel },
                            { key: 'dosage_instructions', label: t.scanner.dosageLabel },
                            { key: 'frequency', label: t.scanner.frequencyLabel },
                            { key: 'duration', label: t.scanner.durationLabel },
                          ] as const
                        ).map((field) => {
                          const isUnclear = unclearSet.has(field.key);
                          return (
                            <div
                              key={field.key}
                              className={`p-3 rounded-xl border ${
                                isUnclear
                                  ? 'bg-amber-100/70 border-amber-300 text-amber-950'
                                  : 'bg-white border-slate-200/80'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-medium text-slate-600">
                                  {field.label}
                                </span>
                                {isUnclear && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-900">
                                    <AlertTriangle className="w-3 h-3" />
                                    {t.scanner.needsVerification}
                                  </span>
                                )}
                              </div>
                              {isEditing ? (
                                <input
                                  type="text"
                                  aria-label={`${med.name} ${field.label}`}
                                  value={med[field.key]}
                                  onChange={(e) => updateMedicineField(med.id, field.key, e.target.value)}
                                  className="mt-1 w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900"
                                />
                              ) : (
                                <p className="text-sm font-semibold text-slate-900 mt-1">
                                  {med[field.key]}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <label className="mt-4 flex items-center gap-2.5 text-sm font-medium text-slate-800 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={med.verifiedByUser}
                          onChange={() => toggleVerifyMedicine(med.id)}
                          className="w-4 h-4 accent-teal-700 rounded"
                        />
                        <span>{t.scanner.verifyCheckbox}</span>
                        {med.verifiedByUser && <CheckCircle2 className="w-4 h-4 text-teal-700" />}
                      </label>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-xs text-slate-500">{t.scanner.saveSuccessHint}</p>
                <button
                  type="button"
                  onClick={handleConfirmAndSave}
                  className="px-5 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap"
                >
                  {t.scanner.confirmAndSave}
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-slate-500 pt-3 border-t border-slate-100">
            {t.scanner.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
