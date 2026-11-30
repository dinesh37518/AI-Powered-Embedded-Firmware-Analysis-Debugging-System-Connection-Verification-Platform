import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  FileCode2,
  FolderGit2,
  HardDrive,
  Info,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { AppServiceError, type AppErrorCategory } from '@/auth/authErrors';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import {
  FileCategoryBadge,
  FileUploadStatusBadge,
} from '@/components/files/FileCategoryBadge';
import { FilePreviewPane } from '@/components/files/FilePreviewPane';
import { DeleteFileModal } from '@/components/files/DeleteFileModal';
import { engineeringFileService } from '@/services/engineeringFileService';
import {
  CATEGORY_MAP,
  ENGINEERING_FILE_CATEGORIES,
  getConfiguredMaxFileSizeBytes,
  resolveCategoryForFile,
  extractFileExtension,
  type DuplicatePolicy,
} from '@/services/fileValidation';
import { formatProjectTimestamp, isValidUuid, projectService } from '@/services/projectService';
import { cn, formatBytes } from '@/lib/utils';
import { useSemiconStore } from '@/state/SemiconStore';
import type {
  EngineeringFileCategory,
  EngineeringFileRecord,
  Project,
  UploadTransferItem,
} from '@/types/semiconai';

type FileSortOrder = 'newest' | 'oldest' | 'name' | 'size_desc' | 'category';

interface UploadDiagnosticBanner {
  fileName: string;
  category: AppErrorCategory;
  message: string;
  diagnosticCode?: string;
  technicalDetail?: string;
}

const ERROR_CATEGORY_META: Record<
  AppErrorCategory,
  { label: string; toneClass: string }
> = {
  authentication: {
    label: 'Authentication Error',
    toneClass: 'border-amber-500/40 bg-amber-500/12 text-amber-200',
  },
  ownership: {
    label: 'Project Ownership Error',
    toneClass: 'border-red-500/40 bg-red-500/12 text-red-200',
  },
  storage_policy: {
    label: 'Storage Policy Error',
    toneClass: 'border-red-500/45 bg-red-500/12 text-red-200',
  },
  validation: {
    label: 'File Validation Error',
    toneClass: 'border-amber-500/40 bg-amber-500/12 text-amber-200',
  },
  network: {
    label: 'Network Error',
    toneClass: 'border-red-500/40 bg-red-500/10 text-red-200',
  },
  database: {
    label: 'Database Error',
    toneClass: 'border-red-500/40 bg-red-500/10 text-red-200',
  },
  not_found: {
    label: 'Resource Not Found',
    toneClass: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
  },
  unknown: {
    label: 'Upload Error',
    toneClass: 'border-red-500/40 bg-red-500/10 text-red-200',
  },
};

export const EngineeringFilesPage: React.FC = () => {
  const { projectId: routeProjectId } = useParams<{ projectId?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    projects,
    activeProject,
    setActiveProjectId,
    setProjectFileCount,
    assistantOpen,
    editorFontSize,
    addToast,
  } = useSemiconStore();

  const targetProjectId = routeProjectId ?? activeProject?.id ?? '';

  const [verifiedProject, setVerifiedProject] = useState<Project | null>(null);
  const [projectLoading, setProjectLoading] = useState<boolean>(true);
  const [projectError, setProjectError] = useState<string | null>(null);

  const [files, setFiles] = useState<EngineeringFileRecord[]>([]);
  const [filesLoading, setFilesLoading] = useState<boolean>(false);
  const [filesError, setFilesError] = useState<string | null>(null);

  const [selectedFileId, setSelectedFileId] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<EngineeringFileRecord | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | EngineeringFileCategory>('ALL');
  const [sortOrder, setSortOrder] = useState<FileSortOrder>('newest');

  const [preferredCategory, setPreferredCategory] = useState<EngineeringFileCategory | 'auto'>('auto');
  const [duplicatePolicy, setDuplicatePolicy] = useState<DuplicatePolicy>('version');
  const [showSupportedFormats, setShowSupportedFormats] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [transfers, setTransfers] = useState<UploadTransferItem[]>([]);
  const [lastUploadDiagnostic, setLastUploadDiagnostic] = useState<UploadDiagnosticBanner | null>(null);
  const [copiedChecksum, setCopiedChecksum] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const latestFilesRef = useRef<EngineeringFileRecord[]>([]);
  latestFilesRef.current = files;

  const maxUploadBytes = getConfiguredMaxFileSizeBytes();

  const loadWorkspaceAndFiles = useCallback(async () => {
    if (!user) return;
    if (!targetProjectId) {
      setVerifiedProject(null);
      setProjectLoading(false);
      setProjectError(null);
      setFiles([]);
      setFilesLoading(false);
      return;
    }

    if (!isValidUuid(targetProjectId)) {
      setVerifiedProject(null);
      setProjectLoading(false);
      setProjectError('The requested project identifier is invalid.');
      setFiles([]);
      return;
    }

    setProjectLoading(true);
    setProjectError(null);
    setFilesError(null);
    setFiles([]);

    let loadedProject: Project | null = null;
    try {
      loadedProject = await projectService.getProjectById(
        targetProjectId,
        user.id,
        user.email ?? undefined
      );
      setVerifiedProject(loadedProject);
      setActiveProjectId(loadedProject.id);
      setProjectLoading(false);

      setFilesLoading(true);
      const list = await engineeringFileService.listProjectFiles(loadedProject.id, user.id);
      setFiles(list);
      setProjectFileCount(loadedProject.id, list.length);
      setSelectedFileId((curr) =>
        curr && list.some((f) => f.id === curr) ? curr : (list[0]?.id ?? '')
      );
    } catch (err) {
      const msg =
        err instanceof AppServiceError
          ? err.userMessage
          : 'Unable to load engineering files for this project.';
      if (!loadedProject) {
        setProjectError(msg);
      } else {
        setFilesError(msg);
      }
      setProjectLoading(false);
    } finally {
      setFilesLoading(false);
    }
  }, [targetProjectId, user, setActiveProjectId, setProjectFileCount]);

  useEffect(() => {
    setVerifiedProject(null);
    setSelectedFileId('');
    setTransfers([]);
    setLastUploadDiagnostic(null);
    void loadWorkspaceAndFiles();
  }, [targetProjectId, user?.id]);

  // Keep verified project metadata synced if store updates project name/status
  useEffect(() => {
    if (!targetProjectId) return;
    const match = projects.find((p) => p.id === targetProjectId);
    if (match) setVerifiedProject(match);
  }, [projects, targetProjectId]);

  useEffect(() => {
    if (verifiedProject && !filesLoading) {
      setProjectFileCount(verifiedProject.id, files.length);
    }
  }, [verifiedProject?.id, files.length, filesLoading, setProjectFileCount]);

  const refreshFilesOnly = useCallback(async () => {
    if (!user || !verifiedProject) return;
    setFilesLoading(true);
    setFilesError(null);
    try {
      const list = await engineeringFileService.listProjectFiles(verifiedProject.id, user.id);
      setFiles(list);
      setProjectFileCount(verifiedProject.id, list.length);
      setSelectedFileId((curr) =>
        curr && list.some((f) => f.id === curr) ? curr : (list[0]?.id ?? '')
      );
    } catch (err) {
      setFilesError(
        err instanceof AppServiceError ? err.userMessage : 'Unable to refresh engineering files.'
      );
    } finally {
      setFilesLoading(false);
    }
  }, [user, verifiedProject, setProjectFileCount]);

  const handleUploadFiles = async (fileList: FileList | File[] | null) => {
    if (!fileList || !user || !verifiedProject) return;
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    setLastUploadDiagnostic(null);
    const currentSnapshot = [...latestFilesRef.current];

    for (const rawFile of incoming) {
      const localId = `xfer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const detected = resolveCategoryForFile(extractFileExtension(rawFile.name), preferredCategory);

      setTransfers((prev) => [
        {
          localId,
          fileName: rawFile.name,
          fileSizeBytes: rawFile.size,
          category: detected.category,
          stage: 'validating',
          progressPct: null,
          loadedBytes: 0,
        },
        ...prev.slice(0, 14),
      ]);

      try {
        const uploaded = await engineeringFileService.uploadEngineeringFile({
          projectId: verifiedProject.id,
          ownerId: user.id,
          file: rawFile,
          preferredCategory,
          duplicatePolicy,
          existingFiles: currentSnapshot,
          onProgress: (prog) => {
            setTransfers((prev) =>
              prev.map((item) =>
                item.localId === localId
                  ? {
                      ...item,
                      stage: prog.stage,
                      loadedBytes: prog.loadedBytes,
                      progressPct: prog.progressPct,
                    }
                  : item
              )
            );
          },
        });

        currentSnapshot.unshift(uploaded);
        setFiles((prev) => [uploaded, ...prev]);
        setSelectedFileId(uploaded.id);
        setTransfers((prev) =>
          prev.map((item) =>
            item.localId === localId
              ? {
                  ...item,
                  stage: 'completed',
                  progressPct: 100,
                  loadedBytes: uploaded.fileSizeBytes,
                  category: uploaded.category,
                  record: uploaded,
                }
              : item
          )
        );
        addToast({
          title: 'File Uploaded Safely',
          description: `${uploaded.originalFilename} stored under ${CATEGORY_MAP[uploaded.category].label}.`,
          variant: 'success',
        });
      } catch (err) {
        const appErr = err instanceof AppServiceError ? err : null;
        const message =
          appErr?.userMessage ?? (err instanceof Error ? err.message : 'Upload failed.');
        const errCategory: AppErrorCategory = appErr?.errorCategory ?? 'unknown';
        const diagnosticMeta = ERROR_CATEGORY_META[errCategory];

        setLastUploadDiagnostic({
          fileName: rawFile.name,
          category: errCategory,
          message,
          diagnosticCode: appErr?.diagnosticCode,
          technicalDetail: appErr?.technicalDetail,
        });

        setTransfers((prev) =>
          prev.map((item) =>
            item.localId === localId
              ? { ...item, stage: 'failed', errorMessage: message }
              : item
          )
        );
        addToast({
          title: diagnosticMeta.label,
          description: `${rawFile.name}: ${message}`,
          variant: 'error',
        });
      }
    }
  };

  const handleDownload = async (file: EngineeringFileRecord) => {
    try {
      await engineeringFileService.triggerBrowserDownload(file);
      addToast({
        title: 'Download Started',
        description: `Downloaded ${file.originalFilename} from private storage.`,
        variant: 'info',
      });
    } catch (err) {
      addToast({
        title: 'Download Failed',
        description:
          err instanceof AppServiceError
            ? err.userMessage
            : 'Unable to download engineering file.',
        variant: 'error',
      });
    }
  };

  const handleDeleteConfirmed = async (file: EngineeringFileRecord) => {
    if (!user || !verifiedProject) return;
    await engineeringFileService.deleteEngineeringFile(file, user.id);
    const remaining = latestFilesRef.current.filter((item) => item.id !== file.id);
    setFiles(remaining);
    if (selectedFileId === file.id) {
      setSelectedFileId(remaining[0]?.id ?? '');
    }
    addToast({
      title: 'Engineering File Deleted',
      description: `${file.originalFilename} was removed from Supabase Storage and PostgreSQL.`,
      variant: 'warning',
    });
  };

  const filteredFiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = files.filter((f) => {
      if (categoryFilter !== 'ALL' && f.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        f.originalFilename.toLowerCase().includes(q) ||
        f.fileExtension.toLowerCase().includes(q) ||
        f.checksumSha256.toLowerCase().includes(q) ||
        CATEGORY_MAP[f.category].label.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortOrder === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      if (sortOrder === 'name') return a.originalFilename.localeCompare(b.originalFilename);
      if (sortOrder === 'size_desc') return b.fileSizeBytes - a.fileSizeBytes;
      if (sortOrder === 'category') return a.category.localeCompare(b.category);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [files, searchQuery, categoryFilter, sortOrder]);

  const selectedFile =
    files.find((f) => f.id === selectedFileId) ?? filteredFiles[0] ?? null;

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<EngineeringFileCategory, number>> = {};
    for (const file of files) {
      counts[file.category] = (counts[file.category] ?? 0) + 1;
    }
    return counts;
  }, [files]);

  const totalBytes = useMemo(
    () => files.reduce((acc, f) => acc + f.fileSizeBytes, 0),
    [files]
  );

  if (!targetProjectId) {
    return (
      <div className="space-y-5">
        <Breadcrumbs items={[{ label: 'Dashboard', to: '/' }, { label: 'Engineering Files' }]} />
        <EmptyState
          title="Select or Create a Project First"
          description="Engineering files are isolated inside private Supabase project buckets. Create or open a project to manage its artifacts."
          actionLabel="Open My Projects"
          onAction={() => navigate('/projects')}
          icon={<FolderGit2 className="h-6 w-6" />}
        />
      </div>
    );
  }

  if (projectLoading) {
    return <LoadingState label="Verifying project ownership and loading Engineering Files..." lines={4} />;
  }

  if (projectError || !verifiedProject) {
    return (
      <div className="space-y-5">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/' },
            { label: 'Project Workspace', to: '/projects' },
            { label: 'Access Denied' },
          ]}
        />
        <ErrorState
          title="Project Not Accessible"
          message={
            projectError ??
            'You do not have permission to view or upload files for this project.'
          }
          onRetry={() => void loadWorkspaceAndFiles()}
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

  const splitGridClass = assistantOpen
    ? 'grid gap-5 2xl:grid-cols-12'
    : 'grid gap-5 xl:grid-cols-12';
  const leftSplitSpan = assistantOpen ? 'space-y-4 min-w-0 2xl:col-span-7' : 'space-y-4 min-w-0 xl:col-span-7';
  const rightSplitSpan = assistantOpen ? 'min-w-0 2xl:col-span-5' : 'min-w-0 xl:col-span-5';

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: 'My Projects', to: '/projects' },
          { label: verifiedProject.name, to: `/projects/${verifiedProject.id}` },
          { label: 'Engineering Files' },
        ]}
      />

      <ProjectWorkflowBar />

      {/* Header */}
      <div className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface/65 p-4 shadow-panel sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-txt-primary">
              Engineering Files Workspace
            </h1>
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/35 bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3 w-3 shrink-0" />
              PRIVATE RLS BUCKET
            </span>
          </div>
          <p className="mt-1 truncate text-xs text-txt-secondary">
            Project:{' '}
            <span className="font-semibold text-accent-cyan">{verifiedProject.name}</span>
            <span className="mx-1.5 text-txt-muted">•</span>
            <span className="font-mono">{verifiedProject.mcuId.toUpperCase()}</span>
            <span className="mx-1.5 text-txt-muted">•</span>
            <span className="font-mono">
              {files.length} file{files.length === 1 ? '' : 's'} ({formatBytes(totalBytes)})
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className={cn('h-3.5 w-3.5', filesLoading && 'animate-spin')} />}
            onClick={() => void refreshFilesOnly()}
            disabled={filesLoading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<UploadCloud className="h-3.5 w-3.5" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Upload Files
          </Button>
          <Button
            variant="cyan"
            size="sm"
            icon={<ArrowRight className="h-3.5 w-3.5" />}
            onClick={() => navigate('/workspace/firmware')}
          >
            Firmware IDE
          </Button>
        </div>
      </div>

      <DemoNoticeBanner
        title="Phase 03 Private Storage & Format Integrity"
        description="Files undergo client extension/MIME/magic-byte validation and SHA-256 hashing before upload to your private Supabase Storage bucket. No files are executed or analyzed as firmware in Phase 03."
      />

      {/* Secure Artifact Ingestion */}
      <Card>
        <CardHeader className="py-3">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2">
              <UploadCloud className="h-4 w-4 shrink-0 text-accent-cyan" />
              Secure Artifact Ingestion
            </CardTitle>
            <p className="mt-0.5 text-[11px] text-txt-secondary">
              Max {Math.round(maxUploadBytes / (1024 * 1024))} MB per artifact • SHA-256 verified prior to persistence
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={
              showSupportedFormats ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )
            }
            onClick={() => setShowSupportedFormats((v) => !v)}
          >
            Supported Formats (7 Categories)
          </Button>
        </CardHeader>

        <CardContent className="space-y-4 p-4 sm:p-5">
          {/* Compact Bucket & Path Isolation Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-border-subtle bg-canvas/80 px-3.5 py-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-txt-secondary">
              <span className="inline-flex items-center gap-1.5">
                <HardDrive className="h-3.5 w-3.5 shrink-0 text-accent-cyan" />
                <span>Bucket:</span>
                <span className="font-mono font-medium text-txt-primary">
                  semiconai-engineering-files
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="text-txt-muted">Path:</span>
                <span className="font-mono text-txt-secondary">
                  user_id/project_id/file_id/filename
                </span>
              </span>
            </div>
            <span className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
              <ShieldCheck className="h-3 w-3" />
              Private RLS • Zero Public URLs
            </span>
          </div>

          {/* Balanced Two-Column Upload Configuration */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="upload-category-select"
                className="text-xs font-semibold text-txt-primary"
              >
                Target File Category
              </label>
              <select
                id="upload-category-select"
                value={preferredCategory}
                onChange={(e) =>
                  setPreferredCategory(e.target.value as EngineeringFileCategory | 'auto')
                }
                className="semicon-select h-9 w-full"
              >
                <option value="auto">Auto-detect from file extension</option>
                {ENGINEERING_FILE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label} ({cat.extensions.join(', ')})
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-txt-muted">
                Matches file extension and header bytes automatically or enforces chosen category.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="duplicate-policy-select"
                className="text-xs font-semibold text-txt-primary"
              >
                Duplicate Filename Handling
              </label>
              <select
                id="duplicate-policy-select"
                value={duplicatePolicy}
                onChange={(e) => setDuplicatePolicy(e.target.value as DuplicatePolicy)}
                className="semicon-select h-9 w-full"
              >
                <option value="version">Keep Both (Save as Versioned Copy _v2)</option>
                <option value="skip">Skip Duplicate Filename</option>
              </select>
              <p className="text-[11px] text-txt-muted">
                Automatically appends a version suffix or skips identical filenames on conflict.
              </p>
            </div>
          </div>

          {showSupportedFormats && (
            <div className="grid gap-2.5 rounded-xl border border-border-subtle bg-canvas/65 p-3.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
              {ENGINEERING_FILE_CATEGORIES.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between rounded-lg border border-border-subtle bg-surface p-3 text-[11px]"
                >
                  <div>
                    <FileCategoryBadge category={cat.id} />
                    <p className="mt-2 font-mono text-txt-primary">{cat.extensions.join(', ')}</p>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-txt-muted">{cat.parseStatusNote}</p>
                </div>
              ))}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            aria-label="Upload engineering files"
            className="hidden"
            onChange={(e) => {
              void handleUploadFiles(e.target.files);
              e.target.value = '';
            }}
          />

          <div
            data-testid="engineering-dropzone"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void handleUploadFiles(e.dataTransfer.files);
            }}
            className={cn(
              'flex flex-col items-center justify-between gap-4 rounded-xl border border-dashed px-5 py-5 transition-all duration-150 sm:flex-row sm:text-left text-center',
              dragging
                ? 'border-accent-cyan bg-cyan-500/10 shadow-accent'
                : 'border-border-strong bg-canvas/55 hover:border-blue-400/55'
            )}
          >
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-500/25 bg-surface-elevated text-accent-cyan">
                <UploadCloud className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-txt-primary">
                  Drag and drop multiple engineering files here, or{' '}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-semibold text-accent-cyan hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded"
                  >
                    browse files
                  </button>
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-txt-muted">
                  Firmware (.c/.h/.cpp/.hpp/.ino/.elf/.hex/.bin/.map), Schematics (.sch/.kicad_sch/.pdf),
                  PCB (.kicad_pcb/.brd), Photos, Datasheets &amp; Configs. Never executed.
                </p>
              </div>
            </div>

            <Button
              variant="cyan"
              size="sm"
              className="shrink-0"
              icon={<UploadCloud className="h-3.5 w-3.5" />}
              onClick={() => fileInputRef.current?.click()}
            >
              Select Files
            </Button>
          </div>

          {/* Categorized Upload Diagnostic Alert */}
          {lastUploadDiagnostic && (
            <div
              role="alert"
              data-testid="upload-diagnostic-banner"
              className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 text-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider',
                          ERROR_CATEGORY_META[lastUploadDiagnostic.category].toneClass
                        )}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        {ERROR_CATEGORY_META[lastUploadDiagnostic.category].label}
                      </span>
                      <span className="truncate font-mono text-[11px] font-semibold text-txt-primary">
                        {lastUploadDiagnostic.fileName}
                      </span>
                      {lastUploadDiagnostic.diagnosticCode && (
                        <span className="rounded border border-border-subtle bg-canvas/80 px-1.5 py-0.5 font-mono text-[10px] text-txt-muted">
                          {lastUploadDiagnostic.diagnosticCode}
                        </span>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-red-100">
                      {lastUploadDiagnostic.message}
                    </p>
                    {lastUploadDiagnostic.technicalDetail && (
                      <p className="font-mono text-[10px] text-txt-secondary">
                        Diagnostic: {lastUploadDiagnostic.technicalDetail}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLastUploadDiagnostic(null)}
                  aria-label="Dismiss upload diagnostic"
                  className="rounded-md p-1 text-txt-secondary hover:bg-surface-hover hover:text-txt-primary"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {transfers.length > 0 && (
            <div className="space-y-2" aria-label="Upload transfer queue">
              <div className="flex items-center justify-between text-[11px] text-txt-secondary">
                <span className="font-semibold uppercase tracking-wider text-txt-muted">
                  Recent Transfers ({transfers.length})
                </span>
                <button
                  type="button"
                  onClick={() => setTransfers([])}
                  className="text-txt-muted hover:text-txt-primary"
                >
                  Clear queue
                </button>
              </div>
              <div className="space-y-2">
                {transfers.map((item) => (
                  <div
                    key={item.localId}
                    className={cn(
                      'rounded-lg border px-3.5 py-2.5 text-xs',
                      item.stage === 'failed'
                        ? 'border-red-500/35 bg-red-500/8'
                        : item.stage === 'completed'
                          ? 'border-emerald-500/30 bg-emerald-500/8'
                          : 'border-border-subtle bg-canvas/70'
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-mono font-medium text-txt-primary">
                          {item.fileName}
                        </span>
                        <span className="font-mono text-[11px] text-txt-muted">
                          {formatBytes(item.fileSizeBytes)}
                        </span>
                        {item.category && <FileCategoryBadge category={item.category} />}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-txt-secondary">
                          {item.stage === 'validating' && 'Validating & hashing...'}
                          {item.stage === 'uploading' &&
                            (item.progressPct !== null
                              ? `Uploading ${item.progressPct}% (${formatBytes(item.loadedBytes)})`
                              : 'Uploading to private bucket...')}
                          {item.stage === 'recording' && 'Saving metadata...'}
                          {item.stage === 'completed' && 'Stored safely'}
                          {item.stage === 'failed' && 'Failed'}
                        </span>
                        <button
                          type="button"
                          aria-label={`Dismiss ${item.fileName}`}
                          onClick={() =>
                            setTransfers((prev) => prev.filter((t) => t.localId !== item.localId))
                          }
                          className="rounded p-0.5 text-txt-muted hover:text-txt-primary"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {(item.stage === 'uploading' || item.stage === 'recording') &&
                      item.progressPct !== null && (
                        <div className="mt-2">
                          <ProgressBar value={item.progressPct} max={100} accent="cyan" />
                        </div>
                      )}

                    {item.errorMessage && (
                      <p role="alert" className="mt-1.5 text-[11px] text-red-300">
                        {item.errorMessage}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main Split Workspace: Adaptive width based on assistant visibility */}
      <div className={splitGridClass}>
        {/* Left: Search, Filter, Sort, File Table */}
        <div className={leftSplitSpan}>
          <div className="grid gap-2.5 rounded-xl border border-border-subtle bg-surface p-3 shadow-panel sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-accent-cyan" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search filename, extension, SHA-256..."
                aria-label="Search engineering files"
                className="semicon-input h-9 pl-8"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                aria-label="Filter files by category"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'ALL' | EngineeringFileCategory)
                }
                className="semicon-select h-9 w-full"
              >
                <option value="ALL">All Categories ({files.length})</option>
                {ENGINEERING_FILE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.shortLabel} ({categoryCounts[cat.id] ?? 0})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                aria-label="Sort engineering files"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as FileSortOrder)}
                className="semicon-select h-9 w-full"
              >
                <option value="newest">Sort: Newest</option>
                <option value="oldest">Sort: Oldest</option>
                <option value="name">Sort: Name</option>
                <option value="size_desc">Sort: Largest</option>
                <option value="category">Sort: Category</option>
              </select>
            </div>
          </div>

          {filesLoading ? (
            <LoadingState label="Loading project engineering files from Supabase..." lines={5} />
          ) : filesError ? (
            <ErrorState
              title="Unable to Load Project Files"
              message={filesError}
              onRetry={() => void refreshFilesOnly()}
            />
          ) : files.length === 0 ? (
            <EmptyState
              title="No engineering files uploaded yet."
              description="Drag and drop firmware C/C++ sources, build artifacts, schematics, PCB designs, board photos, datasheets, or configs above to store them privately in this project."
              actionLabel="Browse Engineering Files"
              onAction={() => fileInputRef.current?.click()}
              icon={<FileCode2 className="h-6 w-6" />}
            />
          ) : filteredFiles.length === 0 ? (
            <EmptyState
              title="No matching engineering files"
              description="Try clearing your search term or resetting the category filter."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearchQuery('');
                setCategoryFilter('ALL');
              }}
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface shadow-panel">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-elevated/60 text-[11px] uppercase tracking-wider text-txt-muted">
                  <tr>
                    <th className="px-3.5 py-2.5">File</th>
                    <th className="px-3 py-2.5">Category</th>
                    <th className="px-3 py-2.5">Size</th>
                    <th className="px-3 py-2.5">Uploaded</th>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3.5 py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {filteredFiles.map((file) => {
                    const isSelected = selectedFile?.id === file.id;
                    return (
                      <tr
                        key={file.id}
                        onClick={() => setSelectedFileId(file.id)}
                        className={cn(
                          'cursor-pointer transition-colors',
                          isSelected
                            ? 'bg-accent-blue/14'
                            : 'hover:bg-surface-elevated/45'
                        )}
                      >
                        <td className="px-3.5 py-3">
                          <div className="max-w-[220px]">
                            <p className="truncate font-mono font-semibold text-txt-primary">
                              {file.originalFilename}
                            </p>
                            <p className="mt-0.5 font-mono text-[10px] text-txt-muted">
                              {file.fileExtension} • {file.checksumSha256.slice(0, 10)}…
                            </p>
                          </div>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <FileCategoryBadge category={file.category} />
                        </td>
                        <td className="px-3 py-3 font-mono text-[11px] text-txt-secondary whitespace-nowrap">
                          {formatBytes(file.fileSizeBytes)}
                        </td>
                        <td className="px-3 py-3 text-[11px] text-txt-secondary whitespace-nowrap">
                          {formatProjectTimestamp(file.createdAt)}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <FileUploadStatusBadge status={file.uploadStatus} />
                        </td>
                        <td
                          className="px-3.5 py-3 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              title="Inspect & Preview"
                              aria-label={`Preview ${file.originalFilename}`}
                              onClick={() => setSelectedFileId(file.id)}
                              className="rounded-lg p-1.5 text-txt-secondary transition-colors hover:bg-surface-hover hover:text-accent-cyan"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Download Original"
                              aria-label={`Download ${file.originalFilename}`}
                              onClick={() => void handleDownload(file)}
                              className="rounded-lg p-1.5 text-txt-secondary transition-colors hover:bg-surface-hover hover:text-accent-cyan"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Delete File"
                              aria-label={`Delete ${file.originalFilename}`}
                              onClick={() => setDeleteTarget(file)}
                              className="rounded-lg p-1.5 text-txt-secondary transition-colors hover:bg-red-500/15 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Metadata Details & Live Preview Inspector */}
        <div className={rightSplitSpan}>
          <Card>
            <CardHeader className="py-3">
              <div className="min-w-0">
                <CardTitle className="truncate">
                  {selectedFile ? selectedFile.originalFilename : 'Artifact Details & Preview'}
                </CardTitle>
                <p className="mt-0.5 truncate text-[11px] text-txt-secondary">
                  {selectedFile
                    ? `Project: ${verifiedProject.name}`
                    : 'Choose any file row to inspect metadata and preview'}
                </p>
              </div>
              {selectedFile && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Download className="h-3.5 w-3.5" />}
                    onClick={() => void handleDownload(selectedFile)}
                  >
                    Download
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    icon={<Trash2 className="h-3.5 w-3.5" />}
                    onClick={() => setDeleteTarget(selectedFile)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </CardHeader>

            <CardContent className="space-y-4 p-4 sm:p-5">
              {selectedFile && (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    <FileCategoryBadge category={selectedFile.category} />
                    <FileUploadStatusBadge status={selectedFile.uploadStatus} />
                    <span className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-[10px] text-txt-secondary">
                      {selectedFile.fileExtension}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-border-subtle bg-canvas/70 p-3.5 text-[11px] sm:grid-cols-2">
                    <div>
                      <span className="text-txt-muted">File Size</span>
                      <p className="mt-0.5 font-mono font-semibold text-txt-primary">
                        {formatBytes(selectedFile.fileSizeBytes)}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <span className="text-txt-muted">MIME Type</span>
                      <p className="mt-0.5 truncate font-mono text-txt-primary">
                        {selectedFile.mimeType}
                      </p>
                    </div>
                    <div>
                      <span className="text-txt-muted">Uploaded At</span>
                      <p className="mt-0.5 text-txt-primary">
                        {formatProjectTimestamp(selectedFile.createdAt)}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <span className="text-txt-muted">Associated Project</span>
                      <p className="mt-0.5 truncate font-medium text-txt-primary">
                        {verifiedProject.name}
                      </p>
                    </div>
                    <div className="sm:col-span-2 border-t border-border-subtle/70 pt-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-txt-muted">SHA-256 Checksum</span>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(selectedFile.checksumSha256);
                            setCopiedChecksum(true);
                            setTimeout(() => setCopiedChecksum(false), 1800);
                          }}
                          className="inline-flex items-center gap-1 text-[10px] text-accent-cyan hover:underline"
                        >
                          {copiedChecksum ? (
                            <>
                              <Check className="h-3 w-3" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="mt-0.5 break-all font-mono text-[10px] text-txt-secondary">
                        {selectedFile.checksumSha256}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-surface-elevated/45 px-3 py-2 text-[11px] text-txt-secondary">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-cyan" />
                    <span>{CATEGORY_MAP[selectedFile.category].parseStatusNote}</span>
                  </div>
                </>
              )}

              <FilePreviewPane
                file={selectedFile}
                editorFontSize={editorFontSize}
                onDownload={(f) => void handleDownload(f)}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <DeleteFileModal
        file={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirmDelete={handleDeleteConfirmed}
      />
    </div>
  );
};
