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
    classes: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    Icon: UserCheck,
  },
  UNKNOWN: {
    label: 'UNKNOWN',
    classes: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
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
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase',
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
    classes: 'bg-cyan-500/12 text-cyan-300 border-cyan-500/30',
    Icon: Info,
  },
  INFO: {
    label: 'INFO',
    classes: 'bg-slate-500/15 text-slate-300 border-slate-500/35',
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
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase',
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
    classes: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
};

export const ProjectStatusBadge: React.FC<{ status: ProjectStatus }> = ({ status }) => {
  const meta = PROJECT_STATUS_META[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        meta.classes
      )}
    >
      <CheckCircle2 className="h-3 w-3" />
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
      'flex items-start gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/5 px-4 py-2.5 text-xs text-txt-secondary',
      className
    )}
    role="note"
  >
    <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-accent-cyan" />
    <div>
      <span className="font-semibold text-accent-cyan">{title}: </span>
      <span>{description}</span>
    </div>
  </div>
);
