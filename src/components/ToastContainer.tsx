import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useVaaniCare } from '../context/VaaniCareContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useVaaniCare();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 inset-x-4 sm:inset-x-auto sm:right-6 z-50 flex flex-col gap-2.5 sm:max-w-sm sm:w-full pointer-events-none lg:bottom-6"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />,
          info: <Info className="w-5 h-5 text-sky-700 shrink-0" />,
          warning: <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />,
          error: <XCircle className="w-5 h-5 text-rose-700 shrink-0" />,
        };
        const borderMap = {
          success: 'border-teal-200 bg-white',
          info: 'border-sky-200 bg-white',
          warning: 'border-amber-200 bg-amber-50/95',
          error: 'border-rose-200 bg-rose-50/95',
        };

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg transition-all duration-200 ${borderMap[toast.variant]}`}
          >
            {iconMap[toast.variant]}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label={`Dismiss notification ${toast.title}`}
              className="p-1 text-slate-400 hover:text-slate-700 rounded-md focus-visible:outline-2 focus-visible:outline-teal-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
