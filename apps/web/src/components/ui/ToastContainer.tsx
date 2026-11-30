import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSemiconStore } from '@/state/SemiconStore';
import { cn } from '@/lib/utils';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast, assistantOpen, assistantWidth } = useSemiconStore();

  if (toasts.length === 0) return null;

  const desktopRightOffset = assistantOpen ? assistantWidth + 20 : 48;

  return (
    <div
      aria-live="polite"
      style={{ ['--toast-desktop-right' as string]: `${desktopRightOffset}px` }}
      className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto z-50 flex max-w-sm flex-col gap-2 xl:right-[var(--toast-desktop-right)] no-print"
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
            ? 'border-emerald-500/45'
            : toast.variant === 'error'
              ? 'border-red-500/45'
              : toast.variant === 'warning'
                ? 'border-amber-500/45'
                : 'border-cyan-500/40';
        const iconTone =
          toast.variant === 'success'
            ? 'text-emerald-400'
            : toast.variant === 'error'
              ? 'text-red-400'
              : toast.variant === 'warning'
                ? 'text-amber-400'
                : 'text-accent-cyan';

        return (
          <div
            key={toast.id}
            role={toast.variant === 'error' ? 'alert' : 'status'}
            className={cn(
              'pointer-events-auto surface-glass flex items-start gap-3 rounded-xl border p-3 shadow-elevated',
              borderTone
            )}
          >
            <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', iconTone)} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-txt-primary">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 break-words text-[11px] leading-relaxed text-txt-secondary">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 text-txt-secondary transition-colors hover:bg-surface-hover hover:text-txt-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
