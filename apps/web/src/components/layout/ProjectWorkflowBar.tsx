import React from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useSemiconStore } from '@/state/SemiconStore';

export const ProjectWorkflowBar: React.FC = () => {
  const { activeProject } = useSemiconStore();

  const projId = activeProject?.id;

  const stages = [
    { step: 1, label: 'Overview', to: projId ? `/projects/${projId}` : '/projects' },
    { step: 2, label: 'Files', to: projId ? `/projects/${projId}/files` : '/workspace/files' },
    { step: 3, label: 'Firmware', to: '/workspace/firmware' },
    { step: 4, label: 'Connections', to: '/workspace/connections' },
    { step: 5, label: 'Schematics', to: '/workspace/schematics' },
    { step: 6, label: 'Visual', to: '/workspace/visual' },
    { step: 7, label: 'Evidence Graph', to: '/workspace/evidence-graph' },
    { step: 8, label: 'Clarify', to: '/workspace/clarification' },
    { step: 9, label: 'Corrections', to: '/workspace/corrections' },
    { step: 10, label: 'Verify', to: '/workspace/verification' },
    { step: 11, label: 'Reports', to: '/workspace/reports' },
  ];

  return (
    <div className="mb-4 overflow-x-auto rounded-xl border border-border-subtle bg-surface p-1.5 shadow-panel no-print">
      <div className="flex min-w-max items-center gap-1">
        {stages.map((s) => (
          <NavLink
            key={s.to}
            to={s.to}
            end
            className={({ isActive }) =>
              cn(
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150',
                isActive
                  ? 'border border-cyan-400/35 bg-accent-blue text-white shadow-cta'
                  : 'border border-transparent text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary'
              )
            }
          >
            <span className="font-mono text-[10px] opacity-80">{String(s.step).padStart(2, '0')}</span>
            <span>{s.label}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
};
