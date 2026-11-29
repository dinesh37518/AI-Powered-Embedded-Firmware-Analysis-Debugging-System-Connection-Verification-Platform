import React from 'react';
import { AlertTriangle, FolderOpen, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}> = ({ title, description, actionLabel, onAction, icon }) => (
  <div className="bg-eda-grid flex flex-col items-center justify-center rounded-xl border border-dashed border-border-strong bg-surface/65 px-6 py-12 text-center shadow-panel">
    <div className="mb-3 rounded-xl border border-cyan-500/25 bg-surface-elevated p-3 text-accent-cyan">
      {icon ?? <FolderOpen className="h-6 w-6" />}
    </div>
    <h3 className="text-sm font-semibold text-txt-primary">{title}</h3>
    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-txt-secondary">{description}</p>
    {actionLabel && onAction && (
      <Button variant="cyan" size="sm" className="mt-4" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export const LoadingState: React.FC<{ label?: string; lines?: number }> = ({
  label = 'Loading engineering workspace view...',
  lines = 3,
}) => (
  <div
    className="rounded-xl border border-border-subtle bg-surface p-5 shadow-panel"
    role="status"
    aria-label={label}
  >
    <div className="flex items-center gap-2 text-xs font-medium text-accent-cyan">
      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
      <span>{label}</span>
    </div>
    <div className="mt-4 space-y-2.5">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="h-3.5 animate-pulse rounded bg-surface-elevated"
          style={{ width: `${92 - idx * 14}%` }}
        />
      ))}
    </div>
  </div>
);

export const ErrorState: React.FC<{
  title: string;
  message: string;
  onRetry?: () => void;
}> = ({ title, message, onRetry }) => (
  <div
    className="flex flex-col items-start gap-3 rounded-xl border border-red-500/40 bg-red-500/10 p-5 shadow-panel"
    role="alert"
  >
    <div className="flex items-center gap-2 text-sm font-semibold text-red-300">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>{title}</span>
    </div>
    <p className="text-xs leading-relaxed text-red-200/90">{message}</p>
    {onRetry && (
      <Button variant="danger" size="sm" onClick={onRetry}>
        Retry Operation
      </Button>
    )}
  </div>
);
