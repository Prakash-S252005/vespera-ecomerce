import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '../hooks/useToast';

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[70] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        const isSuccess = toast.type === 'success';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border shadow-lg animate-modal-in transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isError
                ? 'bg-[#232220] text-[#F7F4EE] border-[#232220]'
                : isSuccess
                  ? 'bg-[#4F5D42] text-[#F7F4EE] border-[#3F4B35]'
                  : 'bg-[#F7F4EE] text-[#232220] border-[#232220]/20'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {isError ? (
                <AlertCircle className="w-4 h-4 text-[#DFD7C8]" />
              ) : isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-[#F7F4EE]" />
              ) : (
                <Info className="w-4 h-4 text-[#4F5D42]" />
              )}
            </div>
            <p className="flex-1 text-xs leading-relaxed tracking-wide">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
