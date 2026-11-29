import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Archive, ArrowLeft, ArrowRight, Cpu, Edit3, FileCode2, GitBranch, Trash2, UploadCloud } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { AppServiceError } from '@/auth/authErrors';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, ProjectStatusBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import {
  ArchiveProjectModal,
  DeleteProjectModal,
  RenameProjectModal,
} from '@/components/projects/ProjectActionsModals';
import { formatProjectTimestamp, projectService } from '@/services/projectService';
import { useSemiconStore } from '@/state/SemiconStore';
import type { Project } from '@/types/semiconai';

export const ProjectOverviewPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    projects,
    setActiveProjectId,
    mcuProfiles,
    fileCountsByProject,
  } = useSemiconStore();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [renameOpen, setRenameOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const loadProject = useCallback(async () => {
    if (!projectId || !user) {
      setLoading(false);
      setLoadError('Project identifier is missing.');
      return;
    }

    setLoading(true);
    setLoadError(null);
    try {
      const fetched = await projectService.getProjectById(projectId, user.id, user.email ?? undefined);
      setProject(fetched);
      setActiveProjectId(fetched.id);
    } catch (err) {
      const msg =
        err instanceof AppServiceError
          ? err.userMessage
          : 'Unable to load the requested project.';
      setLoadError(msg);
      setProject(null);
    } finally {
      setLoading(false);
    }
  }, [projectId, user, setActiveProjectId]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  // Keep synced when store updates (rename / archive / restore)
  useEffect(() => {
    if (!projectId) return;
    const inStore = projects.find((p) => p.id === projectId);
    if (inStore) setProject(inStore);
  }, [projects, projectId]);

  if (loading) {
    return <LoadingState label="Loading project metadata from Supabase..." lines={4} />;
  }

  if (loadError || !project) {
    return (
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/' },
            { label: 'Project Workspace', to: '/projects' },
            { label: 'Project Access Error' },
          ]}
        />
        <ErrorState
          title="Project Not Accessible"
          message={loadError ?? 'Project not found or you do not have permission to access it.'}
          onRetry={() => void loadProject()}
        />
        <Button
          variant="secondary"
          size="sm"
          icon={<ArrowLeft className="h-3.5 w-3.5" />}
          onClick={() => navigate('/projects')}
        >
          Back to My Projects
        </Button>
      </div>
    );
  }

  const targetMcu = mcuProfiles.find((m) => m.id === project.mcuId) ?? mcuProfiles[0];
  const storedFilesCount = fileCountsByProject[project.id] ?? 0;
  const isArchived = Boolean(project.archivedAt || project.status === 'ARCHIVED');

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: 'My Projects', to: '/projects' },
          { label: project.name },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-txt-primary">{project.name}</h1>
            <ProjectStatusBadge status={project.status} />
          </div>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-txt-secondary">
            {project.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<Edit3 className="h-3.5 w-3.5" />}
            onClick={() => setRenameOpen(true)}
          >
            Rename
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Archive className="h-3.5 w-3.5" />}
            onClick={() => setArchiveOpen(true)}
          >
            {isArchived ? 'Restore' : 'Archive'}
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={() => navigate(`/projects/${project.id}/files`)}
          >
            Engineering Files
          </Button>
        </div>
      </div>

      {isArchived && (
        <div
          role="note"
          className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs text-amber-200"
        >
          This project is currently archived ({formatProjectTimestamp(project.archivedAt ?? project.updatedAt)}).
          You can restore it anytime using the Restore button above.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-accent-cyan" /> Target Silicon Profile
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/mcu-library')}>
              MCU Details
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-txt-muted">Part Number</span>
              <span className="font-mono font-semibold text-accent-cyan">{targetMcu.partNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Architecture</span>
              <span className="text-txt-primary">{targetMcu.architecture}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Package / Pins</span>
              <span className="font-mono text-txt-primary">
                {targetMcu.packageType} ({targetMcu.pinCount})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Board / Rail</span>
              <span className="text-txt-primary">
                {project.boardName} ({project.nominalRailV})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Framework</span>
              <span className="text-txt-primary">{project.framework}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Project Metadata (Supabase)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-txt-muted">Project ID</span>
              <span className="font-mono text-[11px] text-txt-secondary">
                {project.id.slice(0, 8)}...{project.id.slice(-4)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Domain</span>
              <span className="text-txt-primary">{project.projectDomain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Created</span>
              <span className="text-txt-primary">{formatProjectTimestamp(project.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Last Updated</span>
              <span className="text-txt-primary">{formatProjectTimestamp(project.updatedAt)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Stored Engineering Files</span>
              <span className="font-mono text-accent-cyan">{storedFilesCount}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engineering Workflow Container</CardTitle>
            <span className="font-mono text-xs text-accent-cyan">
              Stage {project.workflowStep} / 6
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            <ProgressBar
              value={project.workflowStep}
              max={6}
              label="Verification Readiness Pipeline"
              accent="cyan"
            />
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <Button
                variant="secondary"
                size="sm"
                icon={<UploadCloud className="h-3.5 w-3.5" />}
                onClick={() => navigate(`/projects/${project.id}/files`)}
              >
                Engineering Files
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<FileCode2 className="h-3.5 w-3.5" />}
                onClick={() => navigate('/workspace/firmware')}
              >
                Firmware IDE
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<GitBranch className="h-3.5 w-3.5" />}
                onClick={() => navigate('/workspace/evidence-graph')}
              >
                Evidence Graph
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/workspace/reports')}
              >
                Reports
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <DemoNoticeBanner
        title="Phase 03 Authenticated File Workspace Active"
        description="Project ownership, metadata, and uploaded engineering files are persisted privately in Supabase PostgreSQL and private Storage with Row Level Security. Automated Clang firmware analysis, schematic parsing, and live Gemini verification connect in subsequent phases."
      />

      <RenameProjectModal project={renameOpen ? project : null} onClose={() => setRenameOpen(false)} />
      <ArchiveProjectModal project={archiveOpen ? project : null} onClose={() => setArchiveOpen(false)} />
      <DeleteProjectModal
        project={deleteOpen ? project : null}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => navigate('/projects', { replace: true })}
      />
    </div>
  );
};
