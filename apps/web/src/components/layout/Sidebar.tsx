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
  LayoutDashboard,
  MessageSquareCode,
  PanelLeftClose,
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
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-cyan-400/35 bg-gradient-to-br from-blue-600/30 to-cyan-500/20 shadow-accent">
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 text-accent-cyan"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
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
          <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-accent-cyan">
            P01 Demo
          </span>
        </div>
        <p className="truncate text-[10px] text-txt-muted">Firmware ↔ Hardware Verifier</p>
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
    clarifications,
    findings,
  } = useSemiconStore();
  const location = useLocation();

  const pendingClarifications = clarifications.filter(
    (c) => c.projectId === activeProject.id && c.status === 'PENDING'
  ).length;
  const projectFindingsCount = findings.filter((f) => f.projectId === activeProject.id).length;

  const primaryNav: NavEntry[] = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/projects', label: 'My Projects', icon: FolderGit2 },
    { to: '/projects/new', label: 'Create Project', icon: PlusSquare },
    { to: '/mcu-library', label: 'MCU Device Library', icon: Cpu },
  ];

  const workspaceNav: NavEntry[] = [
    { to: `/projects/${activeProject.id}`, label: 'Project Overview', icon: PanelLeftClose },
    { to: `/projects/${activeProject.id}/upload`, label: 'Engineering Upload', icon: UploadCloud },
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
    <div className="space-y-1">
      {!sidebarCollapsed && (
        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-txt-muted">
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
            onClick={() => setMobileNavOpen(false)}
            title={sidebarCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              cn(
                'flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan',
                (item.to === '/' ? isExact : isActive)
                  ? 'border border-blue-500/35 bg-accent-blue/15 text-accent-cyan'
                  : 'border border-transparent text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary',
                sidebarCollapsed && 'justify-center px-2'
              )
            }
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
            </span>
            {!sidebarCollapsed && item.badge !== undefined && (
              <span className="rounded-full bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-accent-cyan border border-border-subtle">
                {item.badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </div>
  );

  const sidebarBody = (
    <div className="flex h-full flex-col border-r border-border-subtle bg-surface">
      <div className="flex h-14 items-center justify-between border-b border-border-subtle px-3.5">
        <SemiconLogo collapsed={sidebarCollapsed} />
        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex rounded-md p-1.5 text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close mobile menu"
          className="lg:hidden rounded-md p-1.5 text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Primary Navigation" className="flex-1 space-y-2 overflow-y-auto px-2.5 py-3">
        {renderSection('Platform', primaryNav)}
        {renderSection('Project Workspace', workspaceNav)}
      </nav>

      <div className="border-t border-border-subtle p-2.5">
        <NavLink
          to="/settings"
          onClick={() => setMobileNavOpen(false)}
          title={sidebarCollapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors',
              isActive
                ? 'border border-blue-500/35 bg-accent-blue/15 text-accent-cyan'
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
          'hidden lg:block shrink-0 transition-all duration-200 no-print',
          sidebarCollapsed ? 'w-[72px]' : 'w-[248px]'
        )}
      >
        {sidebarBody}
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw]">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
};
