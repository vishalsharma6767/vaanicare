import { useState } from 'react';
import {
  FileText,
  Lock,
  Printer,
  Search,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { useVaaniCare } from '../context/VaaniCareContext';
import { TODAY_ISO_DATE } from '../data/demoData';
import { calculateAdherenceStats, canDoctorAccessRecord } from '../utils/careLogic';

export function DoctorPortalPage() {
  const {
    t,
    profile,
    doctorProfile,
    doctorConsent,
    symptomReports,
    prescriptions,
    schedules,
    medicationLogs,
    doctorNotes,
    addDoctorNote,
    setShareDialogOpen,
    showToast,
  } = useVaaniCare();

  const [patientSearch, setPatientSearch] = useState('');
  const [summaryLang, setSummaryLang] = useState<'original' | 'hindi' | 'english'>('english');
  const [noteInput, setNoteInput] = useState('');
  const [docAvatarFailed, setDocAvatarFailed] = useState(false);

  const patients = [
    {
      id: profile.id,
      name: profile.name,
      age: profile.age,
      city: profile.city,
      hasConsent: doctorConsent.granted,
    },
  ].filter((p) => p.name.toLowerCase().includes(patientSearch.toLowerCase()));

  const consentedSymptoms = symptomReports.filter((s) =>
    canDoctorAccessRecord(doctorConsent, 'symptom', s.id)
  );
  const consentedPrescriptions = prescriptions.filter((rx) =>
    canDoctorAccessRecord(doctorConsent, 'prescription', rx.id)
  );
  const canViewAdherence = canDoctorAccessRecord(doctorConsent, 'adherence');
  const adherenceStats = calculateAdherenceStats(schedules, medicationLogs, TODAY_ISO_DATE);

  const handleSaveNote = () => {
    if (!noteInput.trim()) return;
    addDoctorNote(noteInput);
    setNoteInput('');
    showToast({ title: 'Demo clinical note saved', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {docAvatarFailed ? (
            <div className="w-12 h-12 rounded-xl bg-teal-700 text-white font-semibold flex items-center justify-center shrink-0">
              AD
            </div>
          ) : (
            <img
              src={doctorProfile.avatarUrl}
              alt={doctorProfile.name}
              referrerPolicy="no-referrer"
              onError={() => setDocAvatarFailed(true)}
              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
            />
          )}
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {t.doctor.title}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{t.doctor.demoBanner}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={!doctorConsent.granted}
          className="no-print inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors self-start"
        >
          <Printer className="w-4 h-4" />
          <span>{t.doctor.exportPdf}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Patient List */}
        <aside className="no-print lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 self-start">
          <h2 className="font-display text-base font-semibold text-slate-900">
            {t.doctor.patientListTitle}
          </h2>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <label htmlFor="doctor-patient-search" className="sr-only">
              {t.doctor.searchPatients}
            </label>
            <input
              id="doctor-patient-search"
              type="search"
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              placeholder={t.doctor.searchPatients}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            {patients.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{p.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Age {p.age} · {p.hasConsent ? 'Consent granted' : 'Consent locked'}
                  </p>
                </div>
                {p.hasConsent ? (
                  <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0" />
                ) : (
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* Patient Detail View */}
        <section className="lg:col-span-8 space-y-6">
          {!doctorConsent.granted ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {t.doctor.consentLockedTitle}
              </h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                {t.doctor.consentLockedBody}
              </p>
              <button
                type="button"
                onClick={() => setShareDialogOpen(true)}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors"
              >
                {t.doctor.goToShareConsent}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Language Toggle Bar */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    {profile.name} (Age {profile.age})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Consent granted on {doctorConsent.grantedAt?.slice(0, 10)} · Demo Patient Record
                  </p>
                </div>
                <div className="no-print flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {(
                    [
                      { id: 'original', label: t.doctor.originalLabel },
                      { id: 'hindi', label: t.doctor.hindiLabel },
                      { id: 'english', label: t.doctor.englishLabel },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSummaryLang(opt.id)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        summaryLang === opt.id
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* A-D & G: Shared Symptom Summaries */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
                <h3 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <Stethoscope className="w-4.5 h-4.5 text-teal-700" />
                  <span>{t.doctor.symptomSummarySection}</span>
                </h3>

                {consentedSymptoms.length === 0 ? (
                  <p className="text-sm text-slate-500">No symptom summaries included in patient consent.</p>
                ) : (
                  consentedSymptoms.map((rep) => {
                    const block =
                      summaryLang === 'hindi' && rep.summary.hindi_summary
                        ? rep.summary.hindi_summary
                        : rep.summary.english_summary ?? rep.summary;

                    return (
                      <div key={rep.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-4">
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span>Reported {rep.createdAt.slice(0, 10)}</span>
                          <span>Patient confirmed · {rep.aiMode === 'demo' ? 'Demo AI' : 'Gemini AI'}</span>
                        </div>

                        {summaryLang === 'original' ? (
                          <div>
                            <p className="text-xs font-medium text-slate-500">{t.doctor.originalTranscriptSection}</p>
                            <p className="text-base text-slate-900 mt-1">&ldquo;{rep.originalTranscript}&rdquo;</p>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <p className="text-xs font-medium text-slate-500">{t.voice.chiefComplaint}</p>
                              <p className="font-semibold text-slate-900 mt-0.5">{block.chief_complaint}</p>
                              <p className="text-xs font-medium text-slate-500 mt-3">{t.voice.reportedSymptoms}</p>
                              <ul className="mt-1 list-disc list-inside text-slate-800 space-y-0.5">
                                {block.symptoms.map((s, i) => (
                                  <li key={i}>{s}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-slate-500">{t.voice.duration} & {t.voice.severity}</p>
                              <p className="text-slate-800 mt-0.5">
                                {block.duration} · Severity: {block.severity ?? 'Not reported'}
                              </p>
                              <p className="text-xs font-medium text-slate-500 mt-3">{t.doctor.questionsSection}</p>
                              <ul className="mt-1 list-disc list-inside text-slate-700 space-y-0.5">
                                {block.doctor_questions.map((q, i) => (
                                  <li key={i}>{q}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}

                        <div className="pt-2 border-t border-slate-200/70 text-xs text-slate-500">
                          Original words: &ldquo;{rep.originalTranscript}&rdquo;
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* E: Shared Prescriptions */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-sky-700" />
                  <span>{t.doctor.prescriptionSection}</span>
                </h3>
                {consentedPrescriptions.length === 0 ? (
                  <p className="text-sm text-slate-500">No prescriptions included in consent.</p>
                ) : (
                  consentedPrescriptions.map((rx) => (
                    <div key={rx.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <p className="text-sm font-semibold text-slate-900">
                        {rx.clinicName} · {rx.prescriptionDate}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                        {rx.medicines.map((med) => (
                          <div key={med.id} className="p-3 bg-white rounded-xl border border-slate-200">
                            <p className="font-bold text-slate-900">{med.name} ({med.strength})</p>
                            <p className="text-slate-600 mt-0.5">
                              {med.dosage_instructions} · {med.frequency} · {med.duration}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* F: Adherence */}
              {canViewAdherence && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                    {t.doctor.adherenceSection}
                  </h3>
                  <p className="text-sm text-slate-700 tabular-nums">
                    Today adherence: <strong>{adherenceStats.percentage}%</strong> ({adherenceStats.taken} taken of {adherenceStats.totalDue} scheduled doses · Demo)
                  </p>
                </div>
              )}

              {/* Doctor Demo Clinical Notes */}
              <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {t.doctor.doctorNotesSection}
                </h3>
                <div className="no-print space-y-3">
                  <textarea
                    rows={2}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={t.doctor.notePlaceholder}
                    className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={handleSaveNote}
                    className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl"
                  >
                    {t.doctor.saveNote}
                  </button>
                </div>

                {doctorNotes.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    {doctorNotes.map((n) => (
                      <div key={n.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                        <p className="text-xs text-slate-500">
                          {n.doctorName} · {n.createdAt.slice(0, 10)} · DEMO
                        </p>
                        <p className="text-sm text-slate-900 mt-1">{n.note}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
