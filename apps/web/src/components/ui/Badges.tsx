import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Info,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EpistemicState, ProjectStatus, SeverityLevel } from '@/types/semiconai';

const EPISTEMIC_META: Record<
  EpistemicState,
  { label: string; classes: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  VERIFIED: {
    label: 'VERIFIED',
    classes: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/35',
    Icon: ShieldCheck,
  },
  SUSPECTED: {
    label: 'SUSPECTED',
    classes: 'bg-amber-500/12 text-amber-300 border-amber-500/35',
    Icon: AlertTriangle,
  },
  USER_CONFIRMED: {
    label: 'USER CONFIRMED',
    classes: 'bg-blue-500/15 text-blue-300 border-blue-400/40',
    Icon: UserCheck,
  },
  UNKNOWN: {
    label: 'UNKNOWN',
    classes: 'bg-slate-500/15 text-txt-secondary border-slate-400/30',
    Icon: HelpCircle,
  },
};

export const EpistemicBadge: React.FC<{ state: EpistemicState; className?: string }> = ({
  state,
  className,
}) => {
  const { label, classes, Icon } = EPISTEMIC_META[state];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap',
        classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {label}
    </span>
  );
};

const SEVERITY_META: Record<
  SeverityLevel,
  { label: string; classes: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  CRITICAL: {
    label: 'CRITICAL',
    classes: 'bg-red-500/15 text-red-300 border-red-500/40',
    Icon: AlertOctagon,
  },
  HIGH: {
    label: 'HIGH',
    classes: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
    Icon: AlertTriangle,
  },
  MEDIUM: {
    label: 'MEDIUM',
    classes: 'bg-amber-500/12 text-amber-300 border-amber-500/35',
    Icon: AlertTriangle,
  },
  LOW: {
    label: 'LOW',
    classes: 'bg-cyan-500/12 text-accent-cyan border-cyan-500/30',
    Icon: Info,
  },
  INFO: {
    label: 'INFO',
    classes: 'bg-slate-500/15 text-txt-secondary border-slate-400/30',
    Icon: Info,
  },
};

export const SeverityBadge: React.FC<{ severity: SeverityLevel; className?: string }> = ({
  severity,
  className,
}) => {
  const { label, classes, Icon } = SEVERITY_META[severity];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase whitespace-nowrap',
        classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {label}
    </span>
  );
};

const PROJECT_STATUS_META: Record<ProjectStatus, { label: string; classes: string }> = {
  READY_FOR_REVIEW: {
    label: 'Ready for Review',
    classes: 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30',
  },
  NEEDS_CLARIFICATION: {
    label: 'Needs Clarification',
    classes: 'bg-amber-500/12 text-amber-300 border-amber-500/30',
  },
  ISSUES_DETECTED: {
    label: 'Issues Detected',
    classes: 'bg-red-500/12 text-red-300 border-red-500/30',
  },
  DRAFT_SETUP: {
    label: 'Draft Setup',
    classes: 'bg-slate-500/15 text-txt-secondary border-slate-400/30',
  },
  ARCHIVED: {
    label: 'Archived',
    classes: 'bg-slate-600/20 text-txt-muted border-slate-500/35',
  },
};

export const ProjectStatusBadge: React.FC<{ status: ProjectStatus }> = ({ status }) => {
  const meta = PROJECT_STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap',
        meta.classes
      )}
    >
      <CheckCircle2 className="h-3 w-3 shrink-0" />
      {meta.label}
    </span>
  );
};

export const DemoNoticeBanner: React.FC<{
  title?: string;
  description: string;
  className?: string;
}> = ({ title = 'Phase 01 Demonstration Data', description, className }) => (
  <div
    className={cn(
      'flex items-start gap-3 rounded-xl border border-cyan-500/25 bg-surface/80 px-4 py-2.5 text-xs text-txt-secondary shadow-[inset_0_1px_0_0_rgba(0,213,255,0.08)]',
      className
    )}
    role="note"
  >
    <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-cyan-400/30 bg-cyan-500/10 text-accent-cyan">
      <FlaskConical className="h-3.5 w-3.5" />
    </div>
    <div className="leading-relaxed">
      <span className="mr-1.5 inline-block rounded border border-cyan-400/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-cyan">
        Demo Fixture
      </span>
      <span className="font-semibold text-txt-primary">{title}: </span>
      <span>{description}</span>
    </div>
  </div>
);
