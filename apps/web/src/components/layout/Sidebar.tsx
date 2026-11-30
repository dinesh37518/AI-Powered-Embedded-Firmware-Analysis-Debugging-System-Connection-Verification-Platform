import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  Cable,
  Camera,
  ChevronLeft,
  ChevronRight,
  Cpu,
  FileCode2,
  FileSpreadsheet,
  FolderGit2,
  GitBranch,
  GitCompare,
  LayoutDashboard,
  MessageSquareCode,
  PanelLeftClose,
  PlusCircle,
  PlusSquare,
  Settings,
  ShieldCheck,
  UploadCloud,
  Wrench,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSemiconStore } from '@/state/SemiconStore';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export const SemiconLogo: React.FC<{ collapsed?: boolean }> = ({ collapsed }) => (
  <div className="flex items-center gap-2.5">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/40 bg-gradient-to-br from-[#1769E0]/35 to-[#00D5FF]/15 shadow-accent">
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 text-accent-cyan"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" className="fill-cyan-400/30" />
        <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      </svg>
    </div>
    {!collapsed && (
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold tracking-tight text-txt-primary">SemiconAI</span>
          <span className="rounded border border-cyan-400/30 bg-cyan-500/12 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-accent-cyan">
            Phase 04
          </span>
        </div>
        <p className="truncate text-[10px] text-txt-secondary">Firmware ↔ Hardware Verifier</p>
      </div>
    )}
  </div>
);

export const Sidebar: React.FC = () => {
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileNavOpen,
    setMobileNavOpen,
    activeProject,
    activeMcu,
    clarifications,
    findings,
  } = useSemiconStore();
  const location = useLocation();

  const activeProjId = activeProject?.id;
  const pendingClarifications = activeProjId
    ? clarifications.filter((c) => c.projectId === activeProjId && c.status === 'PENDING').length
    : 0;
  const projectFindingsCount = activeProjId
    ? findings.filter((f) => f.projectId === activeProjId).length
    : 0;

  const primaryNav: NavEntry[] = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'My Projects', icon: FolderGit2 },
    { to: '/projects/new', label: 'Create Project', icon: PlusSquare },
    { to: '/mcu-library', label: 'MCU Device Library', icon: Cpu },
    { to: '/mcu-library/compare', label: 'MCU Comparison', icon: GitCompare },
    { to: '/mcu-library/unsupported', label: 'Unsupported MCU', icon: PlusCircle },
  ];

  const workspaceNav: NavEntry[] = [
    {
      to: activeProjId ? `/projects/${activeProjId}` : '/projects',
      label: 'Project Overview',
      icon: PanelLeftClose,
    },
    {
      to: activeProjId ? `/projects/${activeProjId}/files` : '/workspace/files',
      label: 'Engineering Files',
      icon: UploadCloud,
    },
    {
      to: '/workspace/firmware',
      label: 'Analysis Workspace',
      icon: FileCode2,
      badge: projectFindingsCount || undefined,
    },
    { to: '/workspace/connections', label: 'System Connections', icon: Cable },
    { to: '/workspace/schematics', label: 'Schematic Inspection', icon: Activity },
    { to: '/workspace/visual', label: 'Visual Inspection', icon: Camera },
    { to: '/workspace/evidence-graph', label: 'Evidence Graph', icon: GitBranch },
    {
      to: '/workspace/clarification',
      label: 'AI Clarification',
      icon: MessageSquareCode,
      badge: pendingClarifications || undefined,
    },
    { to: '/workspace/corrections', label: 'Correction Studio', icon: Wrench },
    { to: '/workspace/verification', label: 'Analysis History', icon: ShieldCheck },
    { to: '/workspace/reports', label: 'Engineering Reports', icon: FileSpreadsheet },
  ];

  const renderSection = (title: string, items: NavEntry[]) => (
    <div className="space-y-0.5">
      {!sidebarCollapsed && (
        <p className="px-3 pb-1.5 pt-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-txt-muted">
          {title}
        </p>
      )}
      {items.map((item) => {
        const Icon = item.icon;
        const isExact = item.to === '/' ? location.pathname === '/' : location.pathname === item.to;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/' || item.to === '/mcu-library'}
            onClick={() => setMobileNavOpen(false)}
            title={sidebarCollapsed ? item.label : undefined}
            className={({ isActive }) => {
              const active = item.to === '/' ? isExact : isActive;
              return cn(
                'group relative flex items-center justify-between gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan',
                active
                  ? 'bg-accent-blue/16 text-txt-primary shadow-[inset_2px_0_0_0_#00D5FF,inset_0_1px_0_0_rgba(242,247,255,0.05)]'
                  : 'text-txt-secondary hover:bg-surface-elevated/75 hover:text-txt-primary',
                sidebarCollapsed && 'justify-center px-2'
              );
            }}
          >
            {({ isActive }) => {
              const active = item.to === '/' ? isExact : isActive;
              return (
                <>
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={cn(
                        'h-4 w-4 shrink-0 transition-colors',
                        active ? 'text-accent-cyan' : 'text-txt-secondary group-hover:text-txt-primary'
                      )}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && item.badge !== undefined && (
                    <span
                      className={cn(
                        'rounded-md border px-1.5 py-0.5 font-mono text-[10px] tabular-nums',
                        active
                          ? 'border-cyan-400/40 bg-cyan-500/15 text-accent-cyan'
                          : 'border-border-subtle bg-canvas text-txt-secondary'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              );
            }}
          </NavLink>
        );
      })}
    </div>
  );

  const sidebarBody = (
    <div className="flex h-full min-h-0 flex-col border-r border-border-subtle bg-surface">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-3.5">
        <SemiconLogo collapsed={sidebarCollapsed} />
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex rounded-lg p-1.5 text-txt-secondary transition-colors hover:bg-surface-elevated hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close mobile menu"
          className="lg:hidden rounded-lg p-1.5 text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Primary Navigation" className="min-h-0 flex-1 space-y-1.5 overflow-y-auto px-2.5 py-2.5">
        {renderSection('Platform', primaryNav)}
        {renderSection('Engineering Workspace', workspaceNav)}
      </nav>

      <div className="shrink-0 border-t border-border-subtle bg-surface p-2.5 space-y-2">
        {!sidebarCollapsed && (
          <div className="rounded-lg border border-border-subtle bg-canvas/75 px-3 py-2 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono font-semibold text-accent-cyan">{activeMcu.partNumber}</span>
              <span className="shrink-0 rounded bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-txt-secondary">
                {activeProject?.nominalRailV ?? '3.3V'}
              </span>
            </div>
            <p className="mt-0.5 truncate text-[10px] text-txt-muted">
              {activeProject ? 'Authenticated Workspace' : 'No Active Project'}
            </p>
          </div>
        )}

        <NavLink
          to="/settings"
          onClick={() => setMobileNavOpen(false)}
          title={sidebarCollapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
              isActive
                ? 'bg-accent-blue/16 text-txt-primary shadow-[inset_2px_0_0_0_#00D5FF]'
                : 'text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary',
              sidebarCollapsed && 'justify-center px-2'
            )
          }
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!sidebarCollapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col h-full overflow-hidden shrink-0 transition-all duration-200 motion-reduce:transition-none no-print',
          sidebarCollapsed ? 'w-[68px]' : 'w-[236px] xl:w-[248px]'
        )}
      >
        {sidebarBody}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#040811]/75 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw]">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
};
