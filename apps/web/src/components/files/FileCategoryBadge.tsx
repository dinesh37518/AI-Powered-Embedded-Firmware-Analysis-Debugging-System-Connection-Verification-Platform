import React from 'react';
import {
  Camera,
  CheckCircle2,
  Cpu,
  FileCode2,
  FileCog,
  FileText,
  Layers,
  Loader2,
  AlertCircle,
  CircuitBoard,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { EngineeringFileCategory, EngineeringFileUploadStatus } from '@/types/semiconai';

const CATEGORY_UI: Record<
  EngineeringFileCategory,
  { label: string; classes: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  firmware_source: {
    label: 'Firmware Source',
    classes: 'border-cyan-500/35 bg-cyan-500/12 text-accent-cyan',
    Icon: FileCode2,
  },
  firmware_build: {
    label: 'Build Artifact',
    classes: 'border-blue-400/35 bg-accent-blue/15 text-blue-300',
    Icon: Cpu,
  },
  schematic: {
    label: 'Schematic',
    classes: 'border-indigo-400/35 bg-indigo-500/12 text-indigo-300',
    Icon: CircuitBoard,
  },
  pcb_design: {
    label: 'PCB Design',
    classes: 'border-violet-400/35 bg-violet-500/12 text-violet-300',
    Icon: Layers,
  },
  hardware_image: {
    label: 'HW Reference Image',
    classes: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300',
    Icon: Camera,
  },
  datasheet_doc: {
    label: 'Datasheet & Doc',
    classes: 'border-amber-500/35 bg-amber-500/12 text-amber-300',
    Icon: FileText,
  },
  config: {
    label: 'Config File',
    classes: 'border-slate-400/30 bg-slate-500/15 text-txt-secondary',
    Icon: FileCog,
  },
};

export const FileCategoryBadge: React.FC<{
  category: EngineeringFileCategory;
  className?: string;
}> = ({ category, className }) => {
  const { label, classes, Icon } = CATEGORY_UI[category];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap',
        classes,
        className
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {label}
    </span>
  );
};

export const FileUploadStatusBadge: React.FC<{
  status: EngineeringFileUploadStatus;
  className?: string;
}> = ({ status, className }) => {
  if (status === 'UPLOADING') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/12 px-2 py-0.5 font-mono text-[10px] text-accent-cyan',
          className
        )}
      >
        <Loader2 className="h-3 w-3 animate-spin" />
        UPLOADING
      </span>
    );
  }
  if (status === 'FAILED') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-md border border-red-500/40 bg-red-500/12 px-2 py-0.5 font-mono text-[10px] text-red-300',
          className
        )}
      >
        <AlertCircle className="h-3 w-3" />
        FAILED
      </span>
    );
  }
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] text-emerald-300',
        className
      )}
    >
      <CheckCircle2 className="h-3 w-3" />
      STORED
    </span>
  );
};
