import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSemiconStore } from '@/state/SemiconStore';
import { cn } from '@/lib/utils';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useSemiconStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error' || toast.variant === 'warning'
            ? AlertCircle
            : Info;
        const borderTone =
          toast.variant === 'success'
            ? 'border-emerald-500/40'
            : toast.variant === 'error'
            ? 'border-red-500/40'
            : toast.variant === 'warning'
            ? 'border-amber-500/40'
            : 'border-cyan-500/40';

        return (
          <div
            key={toast.id}
            className={cn(
              'flex items-start gap-3 rounded-lg border bg-surface-elevated p-3.5 shadow-xl',
              borderTone
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-txt-primary">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-txt-secondary">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-txt-secondary hover:bg-surface-hover hover:text-txt-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
