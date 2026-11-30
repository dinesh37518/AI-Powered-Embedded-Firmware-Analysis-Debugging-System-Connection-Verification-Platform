import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Cpu,
  HelpCircle,
  Radio,
  ShieldCheck,
  ShieldQuestion,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DeviceCategory, EvidenceStatus } from '@/types/mcu';

type AnyBadgeStatus =
  | EvidenceStatus
  | 'UNVERIFIED'
  | 'USER_CONFIRMED'
  | 'NEEDS_REVIEW';

const STATUS_STYLES: Record<
  AnyBadgeStatus,
  { label: string; classes: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  VERIFIED: {
    label: 'VERIFIED',
    classes: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/35',
    Icon: ShieldCheck,
  },
  PARTIALLY_VERIFIED: {
    label: 'PARTIALLY VERIFIED',
    classes: 'bg-cyan-500/12 text-accent-cyan border-cyan-500/35',
    Icon: ShieldQuestion,
  },
  SUSPECTED: {
    label: 'SUSPECTED',
    classes: 'bg-amber-500/12 text-amber-300 border-amber-500/40',
    Icon: AlertTriangle,
  },
  UNKNOWN: {
    label: 'UNKNOWN',
    classes: 'bg-slate-500/15 text-txt-secondary border-slate-400/30',
    Icon: HelpCircle,
  },
  UNSUPPORTED: {
    label: 'UNSUPPORTED',
    classes: 'bg-red-500/12 text-red-300 border-red-500/35',
    Icon: AlertOctagon,
  },
  UNVERIFIED: {
    label: 'UNVERIFIED CANDIDATE',
    classes: 'bg-amber-500/15 text-amber-200 border-amber-400/40',
    Icon: AlertTriangle,
  },
  USER_CONFIRMED: {
    label: 'USER CONFIRMED',
    classes: 'bg-blue-500/15 text-blue-300 border-blue-400/40',
    Icon: UserCheck,
  },
  NEEDS_REVIEW: {
    label: 'NEEDS REVIEW',
    classes: 'bg-amber-500/12 text-amber-300 border-amber-500/35',
    Icon: AlertTriangle,
  },
};

export const McuStatusBadge: React.FC<{
  status: AnyBadgeStatus;
  className?: string;
}> = ({ status, className }) => {
  const meta = STATUS_STYLES[status] ?? STATUS_STYLES.UNKNOWN;
  const Icon = meta.Icon;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap',
        meta.classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {meta.label}
    </span>
  );
};

export const DeviceCategoryBadge: React.FC<{
  category: DeviceCategory;
  className?: string;
}> = ({ category, className }) => {
  const isModule = category === 'RF_MODULE_SOC';
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap',
        isModule
          ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/35'
          : 'bg-surface-elevated text-txt-secondary border-border-subtle',
        className
      )}
    >
      {isModule ? <Radio className="h-3 w-3 shrink-0" /> : <Cpu className="h-3 w-3 shrink-0" />}
      {isModule ? 'RF Module w/ SoC' : 'Bare MCU'}
    </span>
  );
};
