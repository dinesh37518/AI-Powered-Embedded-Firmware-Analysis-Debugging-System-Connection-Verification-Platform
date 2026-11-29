import React from 'react';
import { cn } from '@/lib/utils';

export const ProgressBar: React.FC<{
  value: number;
  max?: number;
  label?: string;
  accent?: 'blue' | 'cyan' | 'emerald' | 'amber';
}> = ({ value, max = 100, label, accent = 'cyan' }) => {
  const pct = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const barColor =
    accent === 'emerald'
      ? 'bg-emerald-500'
      : accent === 'amber'
      ? 'bg-amber-500'
      : accent === 'blue'
      ? 'bg-accent-blue'
      : 'bg-accent-cyan';

  return (
    <div className="space-y-1.5">
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-txt-secondary">{label}</span>
          <span className="font-mono text-txt-primary tabular-nums">{pct}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface-elevated">
        <div className={cn('h-full rounded-full transition-all', barColor)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};
