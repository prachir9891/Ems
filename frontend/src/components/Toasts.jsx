import { XIcon } from './Icons.jsx';

const TONES = {
  success: { ring: 'border-emerald-200', dot: 'bg-emerald-500' },
  error: { ring: 'border-rose-200', dot: 'bg-rose-500' },
  info: { ring: 'border-slate-200', dot: 'bg-brand-500' },
};

export default function Toasts({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => {
        const tone = TONES[toast.type] || TONES.info;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${tone.ring} bg-white/95 px-4 py-3 shadow-card backdrop-blur animate-toast-in`}
            role="status"
          >
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${tone.dot}`} />
            <p className="flex-1 text-sm text-slate-700">{toast.message}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="icon-btn h-6 w-6"
              aria-label="Dismiss notification"
            >
              <XIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
