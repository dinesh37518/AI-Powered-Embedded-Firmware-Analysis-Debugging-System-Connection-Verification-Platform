import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, Grid3x3, List, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DemoNoticeBanner, ProjectStatusBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState } from '@/components/ui/States';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { useSemiconStore } from '@/state/SemiconStore';
import type { Project, ProjectStatus } from '@/types/semiconai';

export const ProjectsPage: React.FC = () => {
  const navigate = useNavigate();
  const { projects, setActiveProjectId } = useSemiconStore();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ProjectStatus>('ALL');
  const [sortBy, setSortBy] = useState<'modified' | 'name' | 'mcu'>('modified');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.mcuId.toLowerCase().includes(q) ||
        p.boardName.toLowerCase().includes(q) ||
        p.framework.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'mcu') return a.mcuId.localeCompare(b.mcuId);
      return a.lastModified.localeCompare(b.lastModified);
    });
  }, [projects, search, statusFilter, sortBy]);

  const openProject = (proj: Project) => {
    setActiveProjectId(proj.id);
    navigate(`/projects/${proj.id}`);
  };

  const columns: ColumnDef<Project>[] = [
    {
      key: 'name',
      header: 'Project',
      render: (p) => (
        <div>
          <p className="font-semibold text-txt-primary">{p.name}</p>
          <p className="text-xs text-txt-secondary">{p.boardName}</p>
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
      key: 'modified',
      header: 'Last Modified',
      render: (p) => <span className="text-xs text-txt-secondary">{p.lastModified}</span>,
    },
    {
      key: 'actions',
      header: 'Action',
      render: (p) => (
        <Button variant="cyan" size="sm" onClick={() => openProject(p)}>
          Open Project
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/' }, { label: 'My Projects' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-txt-primary">My Engineering Projects</h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Manage embedded firmware &amp; hardware verification workspaces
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

      <DemoNoticeBanner description="Projects below include Phase 01 demonstration baselines plus any projects you create locally during this browser session." />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 shadow-panel">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-accent-cyan" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project name, MCU, board..."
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
            <option value="ISSUES_DETECTED">Issues Detected</option>
            <option value="NEEDS_CLARIFICATION">Needs Clarification</option>
            <option value="READY_FOR_REVIEW">Ready for Review</option>
            <option value="DRAFT_SETUP">Draft Setup</option>
          </select>

          <select
            aria-label="Sort projects"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'modified' | 'name' | 'mcu')}
            className="semicon-select"
          >
            <option value="modified">Sort: Last Modified</option>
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

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching verification projects"
          description="Adjust your search query or status filter, or create a new SemiconAI project targeting one of the 6 approved MCU profiles."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setStatusFilter('ALL');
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
                    <ProjectStatusBadge status={proj.status} />
                  </div>
                  <h2 className="mt-3 text-base font-semibold tracking-tight text-txt-primary">
                    {proj.name}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-txt-secondary">
                    {proj.description}
                  </p>
                  <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-xl border border-border-subtle bg-canvas/65 p-3 text-[11px]">
                    <div>
                      <span className="text-txt-muted">Board / Target</span>
                      <p className="truncate font-medium text-txt-primary">{proj.boardName}</p>
                    </div>
                    <div>
                      <span className="text-txt-muted">Framework</span>
                      <p className="truncate font-medium text-txt-primary">{proj.framework}</p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10px] text-txt-secondary">
                    <span className="rounded border border-border-subtle bg-surface-elevated px-2 py-0.5">
                      FW: {proj.artifactCounts.firmware}
                    </span>
                    <span className="rounded border border-border-subtle bg-surface-elevated px-2 py-0.5">
                      SCH: {proj.artifactCounts.schematics}
                    </span>
                    <span className="rounded border border-border-subtle bg-surface-elevated px-2 py-0.5">
                      IMG: {proj.artifactCounts.photos}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <span className="text-[11px] text-txt-muted">Updated {proj.lastModified}</span>
                  <Button variant="cyan" size="sm" onClick={() => openProject(proj)}>
                    Open Project
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
