import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Cpu, FileWarning, FolderGit2, Search } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { useSemiconStore } from '@/state/SemiconStore';

interface SearchResult {
  id: string;
  group: 'Screens' | 'Projects' | 'MCUs' | 'Findings';
  title: string;
  subtitle: string;
  route: string;
  onSelectProjectId?: string;
}

export const CommandPaletteModal: React.FC = () => {
  const navigate = useNavigate();
  const {
    commandOpen,
    setCommandOpen,
    projects,
    setActiveProjectId,
    mcuProfiles,
    findings,
    activeProject,
  } = useSemiconStore();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(!commandOpen);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [commandOpen, setCommandOpen]);

  const results = useMemo<SearchResult[]>(() => {
    const projId = activeProject?.id;
    const screens: SearchResult[] = [
      { id: 'sc-1', group: 'Screens', title: 'Dashboard', subtitle: 'Analytics, Hero & Shortcuts', route: '/' },
      { id: 'sc-2', group: 'Screens', title: 'My Projects', subtitle: 'Browse & filter workspaces', route: '/projects' },
      { id: 'sc-3', group: 'Screens', title: 'Create Project Wizard', subtitle: '5-step guided setup', route: '/projects/new' },
      { id: 'sc-4', group: 'Screens', title: 'Engineering Files', subtitle: 'Firmware, schematics, photos & storage', route: projId ? `/projects/${projId}/files` : '/workspace/files' },
      { id: 'sc-5', group: 'Screens', title: 'Firmware Analysis Workspace', subtitle: 'Monaco IDE & Findings', route: '/workspace/firmware' },
      { id: 'sc-6', group: 'Screens', title: 'MCU Device Library', subtitle: '6 verified MCU profiles & pinouts', route: '/mcu-library' },
      { id: 'sc-6b', group: 'Screens', title: 'Multi-MCU Comparison', subtitle: 'Side-by-side architecture & voltage diff', route: '/mcu-library/compare' },
      { id: 'sc-6c', group: 'Screens', title: 'Unsupported MCU Onboarding', subtitle: 'Datasheet upload & candidate validation', route: '/mcu-library/unsupported' },
      { id: 'sc-7', group: 'Screens', title: 'System Connection Workspace', subtitle: 'Pin mapping & conflicts', route: '/workspace/connections' },
      { id: 'sc-8', group: 'Screens', title: 'Schematic Inspection', subtitle: 'Zoom & pan schematic view', route: '/workspace/schematics' },
      { id: 'sc-9', group: 'Screens', title: 'Visual Hardware Inspection', subtitle: 'Board photo annotations', route: '/workspace/visual' },
      { id: 'sc-10', group: 'Screens', title: 'Evidence Graph', subtitle: 'Interactive React Flow graph', route: '/workspace/evidence-graph' },
      { id: 'sc-11', group: 'Screens', title: 'AI Clarification Workspace', subtitle: 'Resolve ambiguities', route: '/workspace/clarification' },
      { id: 'sc-12', group: 'Screens', title: 'Correction Studio', subtitle: 'Side-by-side Monaco diff', route: '/workspace/corrections' },
      { id: 'sc-13', group: 'Screens', title: 'Verification Centre', subtitle: 'Checks & history', route: '/workspace/verification' },
      { id: 'sc-14', group: 'Screens', title: 'Engineering Reports', subtitle: 'CSV & print/PDF export', route: '/workspace/reports' },
      { id: 'sc-15', group: 'Screens', title: 'Workspace Settings', subtitle: 'Appearance & integration readiness', route: '/settings' },
    ];

    const projItems: SearchResult[] = projects.map((p) => ({
      id: p.id,
      group: 'Projects',
      title: p.name,
      subtitle: `${p.mcuId.toUpperCase()} • ${p.boardName}`,
      route: `/projects/${p.id}`,
      onSelectProjectId: p.id,
    }));

    const mcuItems: SearchResult[] = mcuProfiles.map((m) => ({
      id: m.id,
      group: 'MCUs',
      title: m.partNumber,
      subtitle: `${m.manufacturer} • ${m.architecture}`,
      route: `/mcu-library/${m.id}`,
    }));

    const findingItems: SearchResult[] = findings.map((f) => ({
      id: f.id,
      group: 'Findings',
      title: `${f.id}: ${f.title}`,
      subtitle: `${f.severity} • ${f.epistemicState}`,
      route: '/workspace/firmware',
      onSelectProjectId: f.projectId,
    }));

    const all = [...screens, ...projItems, ...mcuItems, ...findingItems];
    const q = query.trim().toLowerCase();
    if (!q) return all.slice(0, 14);
    return all
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 16);
  }, [query, projects, mcuProfiles, findings, activeProject?.id]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, commandOpen]);

  const selectResult = (item: SearchResult) => {
    if (item.onSelectProjectId) setActiveProjectId(item.onSelectProjectId);
    setCommandOpen(false);
    setQuery('');
    navigate(item.route);
  };

  return (
    <Modal
      open={commandOpen}
      onClose={() => setCommandOpen(false)}
      title="Global Command & Search"
      subtitle="Jump directly to any screen, project, MCU profile, or engineering finding"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-lg border border-border-strong bg-canvas px-3 py-2 focus-within:border-accent-cyan">
          <Search className="h-4 w-4 text-accent-cyan" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                selectResult(results[activeIndex]);
              }
            }}
            placeholder="Type e.g. 'Evidence Graph', 'STM32F401RE', 'PA9', 'FND-001'..."
            className="w-full bg-transparent text-sm text-txt-primary placeholder:text-txt-muted focus:outline-none"
          />
        </div>

        <div className="max-h-80 space-y-1 overflow-y-auto pr-1">
          {results.length === 0 ? (
            <p className="py-6 text-center text-xs text-txt-secondary">
              No matching engineering targets found for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            results.map((item, idx) => {
              const highlighted = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectResult(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                    highlighted
                      ? 'border-cyan-400/50 bg-accent-blue/16'
                      : 'border-transparent hover:bg-surface-elevated'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {item.group === 'MCUs' ? (
                      <Cpu className="h-4 w-4 shrink-0 text-accent-cyan" />
                    ) : item.group === 'Projects' ? (
                      <FolderGit2 className="h-4 w-4 shrink-0 text-blue-400" />
                    ) : item.group === 'Findings' ? (
                      <FileWarning className="h-4 w-4 shrink-0 text-amber-400" />
                    ) : (
                      <ArrowRight className="h-4 w-4 shrink-0 text-txt-secondary" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-txt-primary">{item.title}</p>
                      <p className="truncate text-[11px] text-txt-secondary">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded border border-border-subtle bg-surface-elevated px-2 py-0.5 text-[10px] font-medium text-txt-secondary">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border-subtle pt-2.5 text-[11px] text-txt-muted font-mono">
          <span>↑↓ Navigate • ↵ Open • Esc Close</span>
          <span>{results.length} matches</span>
        </div>
      </div>
    </Modal>
  );
};
