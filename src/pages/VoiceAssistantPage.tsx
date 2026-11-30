import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookmarkCheck,
  Check,
  Copy,
  Edit3,
  Mic,
  RefreshCw,
  Share2,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react';
import { AudioWaveform } from '../components/AudioWaveform';
import { useVaaniCare } from '../context/VaaniCareContext';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { summarizeSymptomsApi } from '../services/aiService';
import type { LanguageCode, StructuredSymptomSummary, SymptomReport } from '../types/healthcare';
import { SUPPORTED_LANGUAGES, getLanguageOption } from '../utils/i18n';

const SAMPLE_HINDI =
  'Mujhe kal se bukhar hai, sir dard ho raha hai aur kaafi kamzori lag rahi hai.';
const SAMPLE_ENGLISH =
  'I have had a fever since yesterday, headache, and mild body weakness since morning.';

export function VoiceAssistantPage() {
  const {
    t,
    language,
    setLanguage,
    profile,
    addSymptomReport,
    setShareDialogOpen,
    showToast,
  } = useVaaniCare();

  const [voiceConsentAccepted, setVoiceConsentAccepted] = useState(false);
  const [selectedVoiceLang, setSelectedVoiceLang] = useState<LanguageCode>(language);
  const langOption = getLanguageOption(selectedVoiceLang);

  const {
    supported,
    isRecording,
    interimText,
    finalText,
    setFinalText,
    elapsedSeconds,
    audioUrl,
    audioLevels,
    errorMessage,
    startRecording,
    stopRecording,
  } = useSpeechRecognition(langOption.speechLocale);

  const [isProcessing, setIsProcessing] = useState(false);
  const [summaryResult, setSummaryResult] = useState<StructuredSymptomSummary | null>(null);
  const [aiMode, setAiMode] = useState<'gemini' | 'demo'>('demo');
  const [aiWarning, setAiWarning] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [summaryTab, setSummaryTab] = useState<'original' | 'english' | 'hindi'>('english');
  const [editingSummary, setEditingSummary] = useState(false);
  const [editedComplaint, setEditedComplaint] = useState('');
  const [editedSymptomsText, setEditedSymptomsText] = useState('');
  const [editedDuration, setEditedDuration] = useState('');
  const [savedReportId, setSavedReportId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedVoiceLang(language);
  }, [language]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60).toString().padStart(2, '0');
    const rem = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${rem}`;
  };

  const handleToggleRecording = async () => {
    if (!voiceConsentAccepted) return;
    if (isRecording) {
      stopRecording();
    } else {
      await startRecording();
    }
  };

  const handleGenerateSummary = async (forceDemo = false) => {
    const transcript = `${finalText} ${interimText}`.trim();
    if (transcript.length < 3) {
      showToast({
        title: 'Please speak or enter your symptoms first',
        variant: 'warning',
      });
      return;
    }

    setIsProcessing(true);
    setAiError(null);
    setSavedReportId(null);
    try {
      const res = await summarizeSymptomsApi(transcript, selectedVoiceLang, forceDemo);
      setSummaryResult(res.summary);
      setAiMode(res.mode);
      setAiWarning(res.warning ?? null);
      setEditedComplaint(res.summary.chief_complaint);
      setEditedSymptomsText(res.summary.symptoms.join(', '));
      setEditedDuration(res.summary.duration);
      setSummaryTab(selectedVoiceLang === 'hi' ? 'hindi' : 'english');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error';
      setAiError(msg);
      showToast({
        title: 'AI service temporarily unavailable',
        description: 'You can retry or switch to Demo AI mode below.',
        variant: 'warning',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveSummaryEdits = () => {
    if (!summaryResult) return;
    const updatedSymptoms = editedSymptomsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const updated: StructuredSymptomSummary = {
      ...summaryResult,
      chief_complaint: editedComplaint.trim() || summaryResult.chief_complaint,
      symptoms: updatedSymptoms.length > 0 ? updatedSymptoms : summaryResult.symptoms,
      duration: editedDuration.trim() || summaryResult.duration,
      english_summary: summaryResult.english_summary
        ? {
            ...summaryResult.english_summary,
            chief_complaint: editedComplaint.trim() || summaryResult.english_summary.chief_complaint,
            symptoms: updatedSymptoms.length > 0 ? updatedSymptoms : summaryResult.english_summary.symptoms,
            duration: editedDuration.trim() || summaryResult.english_summary.duration,
          }
        : undefined,
    };
    setSummaryResult(updated);
    setEditingSummary(false);
    showToast({ title: 'Summary updated', variant: 'success' });
  };

  const buildReportObject = (): SymptomReport | null => {
    if (!summaryResult) return null;
    const id = savedReportId ?? `sym-${Date.now()}`;
    return {
      id,
      patientId: profile.id,
      createdAt: new Date().toISOString(),
      language: selectedVoiceLang,
      originalTranscript: summaryResult.original_transcript,
      summary: summaryResult,
      aiMode,
      patientConfirmed: true,
      sharedWithDoctor: false,
      isDemo: aiMode === 'demo',
    };
  };

  const handleSaveToHistory = () => {
    const report = buildReportObject();
    if (!report) return;
    addSymptomReport(report);
    setSavedReportId(report.id);
    showToast({
      title: 'Saved to Health History',
      description: 'You can review or share this summary anytime.',
      variant: 'success',
    });
  };

  const handleShareWithDoctor = () => {
    const report = buildReportObject();
    if (report) {
      addSymptomReport(report);
      setSavedReportId(report.id);
    }
    setShareDialogOpen(true);
  };

  const handleCopySummary = async () => {
    if (!summaryResult) return;
    const block =
      summaryTab === 'hindi' && summaryResult.hindi_summary
        ? summaryResult.hindi_summary
        : summaryResult.english_summary ?? summaryResult;

    const textToCopy =
      summaryTab === 'original'
        ? summaryResult.original_transcript
        : [
            `Main Complaint: ${block.chief_complaint}`,
            `Symptoms: ${block.symptoms.join(', ')}`,
            `Duration: ${block.duration}`,
            `Severity: ${block.severity ?? 'Not reported by patient'}`,
            'Note: This summary organizes what the patient reported. It is not a diagnosis.',
          ].join('\n');

    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast({ title: 'Summary copied to clipboard', variant: 'success' });
    } catch {
      showToast({ title: 'Copy failed', variant: 'warning' });
    }
  };

  const activeBlock =
    summaryResult && summaryTab === 'hindi' && summaryResult.hindi_summary
      ? summaryResult.hindi_summary
      : summaryResult?.english_summary ?? summaryResult;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {t.voice.title}
        </h1>
        <p className="text-slate-600 mt-1">{t.voice.subtitle}</p>
      </div>

      {/* Step 1: Language & Consent */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              {t.voice.stepSelectLang}
            </p>
            <p className="text-sm text-slate-600 mt-0.5">
              Speech locale: <span className="font-mono-tabular font-medium text-slate-800">{langOption.speechLocale}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="voice-lang-select" className="sr-only">
              Voice input language
            </label>
            <select
              id="voice-lang-select"
              value={selectedVoiceLang}
              onChange={(e) => {
                const next = e.target.value as LanguageCode;
                setSelectedVoiceLang(next);
                if (next === 'en' || next === 'hi') {
                  setLanguage(next);
                }
              }}
              className="px-3.5 py-2.5 text-sm font-medium bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name}) · {l.speechLocale}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Consent before recording */}
        {!voiceConsentAccepted ? (
          <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-teal-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-slate-900">{t.voice.consentTitle}</p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.voice.consentBody}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setVoiceConsentAccepted(true)}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              {t.voice.consentAccept}
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs text-teal-800">
            <Check className="w-4 h-4 text-teal-700" />
            <span>{t.voice.consentTitle} active · Audio stays in memory only.</span>
          </div>
        )}
      </div>

      {/* Step 2: Voice Capture Centerpiece */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 text-center">
          {t.voice.stepSpeak}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <button
            type="button"
            disabled={!voiceConsentAccepted || !supported}
            onClick={handleToggleRecording}
            aria-label={isRecording ? t.voice.stopRecording : t.voice.startRecording}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700 ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white scale-105'
                : voiceConsentAccepted && supported
                ? 'bg-teal-700 hover:bg-teal-800 text-white'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-10 h-10" />}
          </button>

          <div className="mt-4 flex flex-col items-center gap-2">
            <AudioWaveform active={isRecording} levels={audioLevels} />
            <div className="flex items-center gap-3 text-sm">
              <span className={`font-medium ${isRecording ? 'text-rose-700' : 'text-slate-700'}`}>
                {isRecording ? t.voice.listeningNow : supported ? t.voice.startRecording : 'Fallback text mode active'}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="font-mono-tabular text-slate-700 font-semibold">
                {formatTimer(elapsedSeconds)}
              </span>
            </div>
          </div>

          {!supported && (
            <div className="mt-6 w-full max-w-2xl p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-amber-950">{t.voice.speechUnavailableTitle}</p>
                <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                  {t.voice.speechUnavailableBody}
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="mt-4 w-full max-w-2xl p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {errorMessage}
            </div>
          )}
        </div>

        {/* Step 3: Transcript Editing & Samples */}
        <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="symptom-transcript-input" className="text-sm font-semibold text-slate-900">
              {t.voice.transcriptLabel}
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-500">{t.voice.samplePromptLabel}</span>
              <button
                type="button"
                onClick={() => setFinalText(SAMPLE_HINDI)}
                className="px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg transition-colors"
              >
                {t.voice.loadSampleHindi}
              </button>
              <button
                type="button"
                onClick={() => setFinalText(SAMPLE_ENGLISH)}
                className="px-3 py-1.5 text-xs font-medium text-sky-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors"
              >
                {t.voice.loadSampleEnglish}
              </button>
            </div>
          </div>

          <textarea
            id="symptom-transcript-input"
            rows={3}
            value={isRecording && interimText ? `${finalText} ${interimText}`.trim() : finalText}
            onChange={(e) => setFinalText(e.target.value)}
            placeholder={t.voice.transcriptPlaceholder}
            className="w-full p-4 text-base text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-600/30 focus:bg-white transition-colors"
          />

          <div className="flex flex-wrap items-center justify-between gap-4">
            {audioUrl ? (
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-teal-700" />
                <span className="text-xs font-medium text-slate-700">{t.voice.replayRecording}:</span>
                <audio controls src={audioUrl} className="h-8" />
              </div>
            ) : (
              <span className="text-xs text-slate-500">
                {t.voice.stepConfirm}
              </span>
            )}

            <button
              type="button"
              disabled={isProcessing || `${finalText} ${interimText}`.trim().length < 3}
              onClick={() => handleGenerateSummary(false)}
              className="px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl transition-colors inline-flex items-center gap-2"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{t.voice.processingSummary}</span>
                </>
              ) : (
                <span>{t.voice.confirmAndSummarize}</span>
              )}
            </button>
          </div>

          {aiError && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-950">
                    Live AI service is currently busy
                  </p>
                  <p className="text-xs text-amber-900 mt-0.5">{aiError}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleGenerateSummary(false)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl"
                >
                  Retry AI
                </button>
                <button
                  type="button"
                  onClick={() => handleGenerateSummary(true)}
                  className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl"
                >
                  Use Demo AI Mode
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Step 4: Patient-to-Doctor Structured Summary */}
      {summaryResult && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                {t.voice.stepSummary}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 mt-1">
                Patient-to-Doctor Summary
              </h2>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
              {(
                [
                  { id: 'original', label: t.voice.tabOriginal },
                  { id: 'english', label: t.voice.tabEnglish },
                  { id: 'hindi', label: t.voice.tabHindi },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSummaryTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    summaryTab === tab.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {aiWarning && (
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 font-medium">
              {t.voice.demoAiLabel}
            </div>
          )}

          {summaryTab === 'original' ? (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-500 mb-2">{t.voice.tabOriginal}</p>
              <p className="text-base text-slate-900 leading-relaxed">
                &ldquo;{summaryResult.original_transcript}&rdquo;
              </p>
            </div>
          ) : editingSummary ? (
            <div className="space-y-4 p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.voice.chiefComplaint}
                </label>
                <input
                  type="text"
                  value={editedComplaint}
                  onChange={(e) => setEditedComplaint(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.voice.reportedSymptoms} (comma-separated)
                </label>
                <input
                  type="text"
                  value={editedSymptomsText}
                  onChange={(e) => setEditedSymptomsText(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.voice.duration}
                </label>
                <input
                  type="text"
                  value={editedDuration}
                  onChange={(e) => setEditedDuration(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveSummaryEdits}
                className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl"
              >
                {t.voice.saveEdits}
              </button>
            </div>
          ) : (
            activeBlock && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <p className="text-xs font-medium text-slate-500">{t.voice.chiefComplaint}</p>
                    <p className="text-base font-semibold text-slate-900 mt-1">
                      {activeBlock.chief_complaint}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <p className="text-xs font-medium text-slate-500">{t.voice.reportedSymptoms}</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-800 list-disc list-inside">
                      {activeBlock.symptoms.map((sym, idx) => (
                        <li key={idx}>{sym}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-xs font-medium text-slate-500">{t.voice.duration}</p>
                      <p className="text-sm font-semibold text-slate-900 mt-1">{activeBlock.duration}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-xs font-medium text-slate-500">{t.voice.severity}</p>
                      <p className="text-sm font-semibold text-slate-900 mt-1">
                        {activeBlock.severity ?? t.voice.severityNotReported}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                    <p className="text-xs font-medium text-slate-500">{t.voice.doctorQuestions}</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-800 list-disc list-inside">
                      {activeBlock.doctor_questions.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>

                  {summaryResult.uncertain_information.length > 0 && (
                    <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200">
                      <p className="text-xs font-semibold text-amber-900">{t.voice.uncertainInfo}</p>
                      <ul className="mt-1.5 space-y-1 text-xs text-amber-900 list-disc list-inside">
                        {summaryResult.uncertain_information.map((u, idx) => (
                          <li key={idx}>{u}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )
          )}

          {/* Actions */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingSummary((e) => !e)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.voice.editSummary}</span>
              </button>
              <button
                type="button"
                onClick={() => handleGenerateSummary(false)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t.voice.regenerate}</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{t.voice.copySummary}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveToHistory}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-xl transition-colors"
              >
                <BookmarkCheck className="w-4 h-4" />
                <span>{savedReportId ? 'Saved to History' : t.voice.saveToHistory}</span>
              </button>
              <button
                type="button"
                onClick={handleShareWithDoctor}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors"
              >
                <Share2 className="w-4 h-4" />
                <span>{t.voice.shareWithDoctor}</span>
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
            {t.voice.disclaimer}
          </p>
        </section>
      )}
    </div>
  );
}
