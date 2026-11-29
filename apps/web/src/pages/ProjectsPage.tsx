import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Grid3x3, List, Plus, Search } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ProjectStatusBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Tabs } from '@/components/ui/Tabs';
import {
  ArchiveProjectModal,
  DeleteProjectModal,
  ProjectActionsMenu,
  RenameProjectModal,
} from '@/components/projects/ProjectActionsModals';
import { formatProjectTimestamp } from '@/services/projectService';
import { useSemiconStore } from '@/state/SemiconStore';
import type { Project, ProjectStatus } from '@/types/semiconai';

export const ProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    projects,
    projectsLoading,
    projectsError,
    refreshProjects,
    fileCountsByProject,
    setActiveProjectId,
  } = useSemiconStore();

  const [lifecycleTab, setLifecycleTab] = useState<'ACTIVE' | 'ARCHIVED' | 'ALL'>('ACTIVE');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');
  const [sortBy, setSortBy] = useState<'updated' | 'name' | 'mcu'>('updated');

  const [renameTarget, setRenameTarget] = useState<Project | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const activeCount = projects.filter((p) => !p.archivedAt && p.status !== 'ARCHIVED').length;
  const archivedCount = projects.filter((p) => Boolean(p.archivedAt || p.status === 'ARCHIVED')).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      const isArchived = Boolean(p.archivedAt || p.status === 'ARCHIVED');
      if (lifecycleTab === 'ACTIVE' && isArchived) return false;
      if (lifecycleTab === 'ARCHIVED' && !isArchived) return false;
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.mcuId.toLowerCase().includes(q) ||
        p.boardName.toLowerCase().includes(q) ||
        p.projectDomain.toLowerCase().includes(q) ||
        p.framework.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'mcu') return a.mcuId.localeCompare(b.mcuId);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [projects, lifecycleTab, search, statusFilter, sortBy]);

  const openProject = (proj: Project) => {
    setActiveProjectId(proj.id);
    navigate(`/projects/${proj.id}`);
  };

  const columns: ColumnDef<Project>[] = [
    {
      key: 'name',
      header: 'Project & Domain',
      render: (p) => (
        <div>
          <p className="font-semibold text-txt-primary">{p.name}</p>
          <p className="text-xs text-txt-secondary">
            {p.projectDomain} • {p.boardName}
          </p>
        </div>
      ),
    },
    {
      key: 'mcu',
      header: 'Target Silicon',
      render: (p) => (
        <span className="inline-flex items-center gap-1.5 rounded border border-blue-400/30 bg-accent-blue/15 px-2 py-0.5 font-mono text-xs text-blue-300">
          <Cpu className="h-3 w-3" />
          {p.mcuId.toUpperCase()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (p) => <ProjectStatusBadge status={p.status} />,
    },
    {
      key: 'updated',
      header: 'Last Updated',
      render: (p) => (
        <span className="text-xs text-txt-secondary">{formatProjectTimestamp(p.updatedAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-2">
          <Button variant="cyan" size="sm" onClick={() => openProject(p)}>
            Open Project
          </Button>
          <ProjectActionsMenu
            project={p}
            onOpen={() => openProject(p)}
            onRename={() => setRenameTarget(p)}
            onArchiveOrRestore={() => setArchiveTarget(p)}
            onDelete={() => setDeleteTarget(p)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/' }, { label: 'Project Workspace' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-txt-primary">
            Engineering Project Workspace
          </h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Private Supabase workspaces owned by <span className="font-mono text-accent-cyan">{user?.email}</span>
          </p>
        </div>
        <Button
          variant="primary"
          icon={<Plus className="h-4 w-4" />}
          onClick={() => navigate('/projects/new')}
        >
          Create Project
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          activeTab={lifecycleTab}
          onChange={(id) => setLifecycleTab(id as typeof lifecycleTab)}
          tabs={[
            { id: 'ACTIVE', label: 'Active Projects', count: activeCount },
            { id: 'ARCHIVED', label: 'Archived', count: archivedCount },
            { id: 'ALL', label: 'All', count: projects.length },
          ]}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 shadow-panel">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-accent-cyan" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project name, MCU, domain..."
              aria-label="Search projects"
              className="semicon-input pl-8"
            />
          </div>

          <select
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ProjectStatus)}
            className="semicon-select"
          >
            <option value="ALL">All Statuses</option>
            <option value="DRAFT_SETUP">Draft Setup</option>
            <option value="ISSUES_DETECTED">Issues Detected</option>
            <option value="NEEDS_CLARIFICATION">Needs Clarification</option>
            <option value="READY_FOR_REVIEW">Ready for Review</option>
            <option value="ARCHIVED">Archived</option>
          </select>

          <select
            aria-label="Sort projects"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'updated' | 'name' | 'mcu')}
            className="semicon-select"
          >
            <option value="updated">Sort: Last Updated</option>
            <option value="name">Sort: Project Name</option>
            <option value="mcu">Sort: Target MCU</option>
          </select>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-border-subtle bg-canvas p-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`rounded-md p-1.5 transition-colors ${
              viewMode === 'grid'
                ? 'bg-accent-blue text-white shadow-cta'
                : 'text-txt-secondary hover:text-txt-primary'
            }`}
          >
            <Grid3x3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`rounded-md p-1.5 transition-colors ${
              viewMode === 'list'
                ? 'bg-accent-blue text-white shadow-cta'
                : 'text-txt-secondary hover:text-txt-primary'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {projectsLoading ? (
        <LoadingState label="Loading your engineering projects from Supabase..." lines={4} />
      ) : projectsError ? (
        <ErrorState
          title="Unable to Load Projects"
          message={projectsError}
          onRetry={() => void refreshProjects()}
        />
      ) : projects.length === 0 ? (
        <EmptyState
          title="No engineering projects yet."
          description="Create your first project to begin firmware, connection and evidence analysis."
          actionLabel="Create Project"
          onAction={() => navigate('/projects/new')}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching verification projects"
          description="Adjust your search query, lifecycle tab, or status filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('ALL');
            setLifecycleTab('ALL');
          }}
        />
      ) : viewMode === 'list' ? (
        <DataTable columns={columns} data={filtered} rowKey={(p) => p.id} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((proj) => (
            <Card
              key={proj.id}
              className="flex flex-col justify-between transition-all duration-150 hover:border-cyan-400/45 hover:bg-surface-elevated/40"
            >
              <CardContent className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded border border-blue-400/30 bg-accent-blue/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-300">
                      <Cpu className="h-3 w-3" />
                      {proj.mcuId.toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <ProjectStatusBadge status={proj.status} />
                      <ProjectActionsMenu
                        project={proj}
                        onOpen={() => openProject(proj)}
                        onRename={() => setRenameTarget(proj)}
                        onArchiveOrRestore={() => setArchiveTarget(proj)}
                        onDelete={() => setDeleteTarget(proj)}
                      />
                    </div>
                  </div>
                  <h2 className="mt-3 text-base font-semibold tracking-tight text-txt-primary">
                    {proj.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-txt-secondary">
                    {proj.description}
                  </p>
                  <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-canvas/65 p-3 text-[11px]">
                    <div>
                      <span className="text-txt-muted">Domain</span>
                      <p className="truncate font-medium text-txt-primary">{proj.projectDomain}</p>
                    </div>
                    <div>
                      <span className="text-txt-muted">Framework</span>
                      <p className="truncate font-medium text-txt-primary">{proj.framework}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <span className="text-[11px] text-txt-muted">
                    {fileCountsByProject[proj.id] ?? 0} file
                    {(fileCountsByProject[proj.id] ?? 0) === 1 ? '' : 's'} • Updated{' '}
                    {formatProjectTimestamp(proj.updatedAt)}
                  </span>
                  <Button variant="cyan" size="sm" onClick={() => openProject(proj)}>
                    Open Project
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <RenameProjectModal project={renameTarget} onClose={() => setRenameTarget(null)} />
      <ArchiveProjectModal project={archiveTarget} onClose={() => setArchiveTarget(null)} />
      <DeleteProjectModal project={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  );
};
