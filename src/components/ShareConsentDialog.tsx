import { useEffect, useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useVaaniCare } from '../context/VaaniCareContext';

export function ShareConsentDialog() {
  const {
    shareDialogOpen,
    setShareDialogOpen,
    symptomReports,
    prescriptions,
    doctorProfile,
    doctorConsent,
    grantDoctorConsent,
    showToast,
    language,
  } = useVaaniCare();

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedPrescriptions, setSelectedPrescriptions] = useState<string[]>([]);
  const [includeAdherence, setIncludeAdherence] = useState(true);
  const [confirmedCheck, setConfirmedCheck] = useState(false);

  useEffect(() => {
    if (shareDialogOpen) {
      setSelectedSymptoms(
        doctorConsent.sharedSymptomReportIds.length > 0
          ? doctorConsent.sharedSymptomReportIds
          : symptomReports.map((s) => s.id)
      );
      setSelectedPrescriptions(
        doctorConsent.sharedPrescriptionIds.length > 0
          ? doctorConsent.sharedPrescriptionIds
          : prescriptions.map((p) => p.id)
      );
      setIncludeAdherence(true);
      setConfirmedCheck(false);
    }
  }, [shareDialogOpen, doctorConsent, symptomReports, prescriptions]);

  if (!shareDialogOpen) return null;

  const isHi = language === 'hi';

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleRx = (id: string) => {
    setSelectedPrescriptions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmShare = () => {
    if (!confirmedCheck) return;
    grantDoctorConsent({
      symptomIds: selectedSymptoms,
      prescriptionIds: selectedPrescriptions,
      includeAdherence,
    });
    setShareDialogOpen(false);
    showToast({
      title: isHi ? 'डॉक्टर के साथ साझाकरण चालू हो गया' : 'Shared with doctor',
      description: isHi
        ? `${doctorProfile.name} अब चयनित सारांश देख सकती हैं।`
        : `${doctorProfile.name} can now view your selected records in the Doctor Portal.`,
      variant: 'success',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-consent-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="share-consent-title" className="text-lg font-semibold text-slate-900">
                {isHi ? 'डॉक्टर के साथ साझा करने की सहमति' : 'Share health records with doctor'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {doctorProfile.name} · {doctorProfile.specialty}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShareDialogOpen(false)}
            aria-label="Close sharing consent dialog"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-600 mt-4 leading-relaxed">
          {isHi
            ? 'केवल वही जानकारी चुने जो आप डॉक्टर को दिखाना चाहते हैं। आप सेटिंग्स से कभी भी यह अनुमति हटा सकते हैं।'
            : 'Select the exact records you want to share. Your doctor cannot view anything without this confirmation, and you can revoke access anytime in Settings.'}
        </p>

        <div className="mt-5 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              {isHi ? 'लक्षण सारांश' : 'Symptom summaries'}
            </h3>
            {symptomReports.length === 0 ? (
              <p className="text-sm text-slate-500">No symptom summaries recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {symptomReports.map((rep) => (
                  <label
                    key={rep.id}
                    className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSymptoms.includes(rep.id)}
                      onChange={() => toggleSymptom(rep.id)}
                      className="mt-1 w-4 h-4 accent-teal-700 rounded"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{rep.summary.chief_complaint}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {rep.createdAt.slice(0, 10)} · {rep.summary.duration}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              {isHi ? 'पर्चे' : 'Prescriptions'}
            </h3>
            {prescriptions.length === 0 ? (
              <p className="text-sm text-slate-500">No prescriptions uploaded yet.</p>
            ) : (
              <div className="space-y-2">
                {prescriptions.map((rx) => (
                  <label
                    key={rx.id}
                    className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPrescriptions.includes(rx.id)}
                      onChange={() => toggleRx(rx.id)}
                      className="mt-1 w-4 h-4 accent-teal-700 rounded"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{rx.clinicName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {rx.prescriptionDate} · {rx.medicines.length} medicines
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeAdherence}
              onChange={(e) => setIncludeAdherence(e.target.checked)}
              className="mt-1 w-4 h-4 accent-teal-700 rounded"
            />
            <div>
              <p className="text-sm font-medium text-slate-900">
                {isHi ? 'दवाई लेने का हालिया विवरण शामिल करें' : 'Include recent medication adherence'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'आज और हाल की खुराक की स्थिति साझा होगी।' : 'Shares taken/missed medicine log status.'}
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 cursor-pointer">
            <input
              type="checkbox"
              checked={confirmedCheck}
              onChange={(e) => setConfirmedCheck(e.target.checked)}
              className="mt-1 w-4 h-4 accent-teal-700 rounded"
            />
            <span className="text-sm font-medium text-slate-900">
              {isHi
                ? `मैं ${doctorProfile.name} के साथ चुने गए स्वास्थ्य रिकॉर्ड साझा करने की स्पष्ट सहमति देता हूँ।`
                : `I explicitly consent to share the selected health records with ${doctorProfile.name}.`}
            </span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShareDialogOpen(false)}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
          >
            {isHi ? 'रद्द करें' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={!confirmedCheck}
            onClick={handleConfirmShare}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-colors"
          >
            {isHi ? 'सहमति दें और साझा करें' : 'Confirm & share records'}
          </button>
        </div>
      </div>
    </div>
  );
}
