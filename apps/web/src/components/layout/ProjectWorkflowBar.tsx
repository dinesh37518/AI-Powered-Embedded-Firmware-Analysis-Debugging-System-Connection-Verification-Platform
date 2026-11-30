import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useSemiconStore } from '@/state/SemiconStore';

export const ProjectWorkflowBar: React.FC = () => {
  const { activeProject } = useSemiconStore();
  const location = useLocation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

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

  const activeStage = stages.find((s) => location.pathname === s.to);

  const updateScrollIndicators = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    updateScrollIndicators();
    const el = scrollContainerRef.current;
    if (!el) return;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateScrollIndicators())
        : null;
    ro?.observe(el);
    window.addEventListener('resize', updateScrollIndicators);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollIndicators);
    };
  }, [updateScrollIndicators]);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const activeLink = el.querySelector<HTMLElement>('[aria-current="page"]');
    activeLink?.scrollIntoView?.({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
    updateScrollIndicators();
  }, [location.pathname, updateScrollIndicators]);

  const scrollByStep = (delta: number) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <nav
      aria-label="Project Verification Workflow"
      className="relative mb-4 flex items-center gap-1 rounded-xl border border-border-subtle bg-surface p-1.5 shadow-panel no-print"
    >
      {activeStage && (
        <span className="hidden md:inline-flex shrink-0 items-center rounded-lg border border-border-subtle bg-canvas/80 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-accent-cyan">
          Stage {String(activeStage.step).padStart(2, '0')}/11
        </span>
      )}

      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByStep(-220)}
          aria-label="Scroll workflow stages left"
          className="inline-flex h-8 w-7 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-txt-secondary transition-colors hover:border-cyan-400/45 hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="relative min-w-0 flex-1">
        {canScrollLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-surface to-transparent"
          />
        )}
        <div
          ref={scrollContainerRef}
          onScroll={updateScrollIndicators}
          className="flex items-center gap-1 overflow-x-auto scroll-smooth py-0.5"
        >
          {stages.map((s) => (
            <NavLink
              key={s.to}
              to={s.to}
              end
              className={({ isActive }) =>
                cn(
                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan',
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
        {canScrollRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-surface to-transparent"
          />
        )}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByStep(220)}
          aria-label="Scroll workflow stages right"
          className="inline-flex h-8 w-7 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-elevated text-txt-secondary transition-colors hover:border-cyan-400/45 hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      )}
    </nav>
  );
};
