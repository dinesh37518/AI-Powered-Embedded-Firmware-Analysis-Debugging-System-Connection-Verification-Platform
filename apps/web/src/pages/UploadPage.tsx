import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DemoNoticeBanner } from '@/components/ui/Badges';
import { FileUploadZone } from '@/components/ui/FileUploadZone';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';
import type { ArtifactCategory } from '@/types/semiconai';

const UPLOAD_CATEGORIES: {
  category: ArtifactCategory;
  title: string;
  hint: string;
}[] = [
  {
    category: 'firmware',
    title: 'Firmware Source & Archives',
    hint: 'Supported: .c, .cpp, .cc, .h, .hpp, .ino, .s, .ld, .zip (max 15 MB)',
  },
  {
    category: 'schematic',
    title: 'Circuit Schematics & Netlists',
    hint: 'Supported: .kicad_sch, .net, .cir, .svg, .pdf, .png, .jpg (max 15 MB)',
  },
  {
    category: 'photo',
    title: 'Hardware Photographs',
    hint: 'Supported: .png, .jpg, .jpeg, .webp (max 25 MB; EXIF stripped on backend)',
  },
  {
    category: 'datasheet',
    title: 'Component & Sensor Datasheets',
    hint: 'Supported: .pdf, .txt, .md (max 25 MB)',
  },
  {
    category: 'config',
    title: 'Build & Pin Configuration Files',
    hint: 'Supported: .ioc, .json, .yaml, .yml, .cmake, Makefile, CMakeLists.txt',
  },
];

export const UploadPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const {
    projects,
    activeProject,
    setActiveProjectId,
    stagedUploads,
    addStagedFile,
    removeStagedFile,
    addToast,
  } = useSemiconStore();

  useEffect(() => {
    if (projectId && projects.some((p) => p.id === projectId) && projectId !== activeProject?.id) {
      setActiveProjectId(projectId);
    }
  }, [projectId, projects, activeProject?.id, setActiveProjectId]);

  const targetProjId = activeProject?.id ?? projectId ?? 'staging-default';
  const targetProjName = activeProject?.name ?? 'Active Workspace';
  const projectFiles = stagedUploads[targetProjId] ?? [];
  const validCount = projectFiles.filter((f) => f.status === 'VALIDATED_LOCAL').length;
  const errorCount = projectFiles.filter((f) => f.status === 'UNSUPPORTED_ERROR').length;

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: targetProjName, to: activeProject ? `/projects/${activeProject.id}` : '/projects' },
          { label: 'Engineering File Upload' },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-txt-primary">Engineering File Upload</h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Stage firmware, schematics, photographs, datasheets, and configuration files for{' '}
            <span className="font-medium text-accent-cyan">{targetProjName}</span>
          </p>
        </div>
        <Button
          variant="cyan"
          icon={<ArrowRight className="h-4 w-4" />}
          onClick={() => navigate('/workspace/firmware')}
        >
          Proceed to Firmware Workspace
        </Button>
      </div>

      <DemoNoticeBanner
        title="No Backend Analysis Claimed in Phase 01"
        description="Selecting or dropping files validates file extensions and sizes locally in your browser. Sandboxed Clang compilation, KiCad parsing, and VLM photo inspection connect in Phases 04–08."
      />

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border-subtle bg-surface px-4 py-3 text-xs shadow-panel">
        <span>
          Staged Valid Files:{' '}
          <strong className="font-mono text-emerald-400">{validCount}</strong>
        </span>
        <span>
          Validation Errors:{' '}
          <strong className="font-mono text-red-400">{errorCount}</strong>
        </span>
        {errorCount > 0 && (
          <span className="inline-flex items-center gap-1.5 text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            Remove or replace invalid files before backend submission.
          </span>
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {UPLOAD_CATEGORIES.map((cfg) => (
          <FileUploadZone
            key={cfg.category}
            category={cfg.category}
            title={cfg.title}
            acceptedHint={cfg.hint}
            files={projectFiles.filter((f) => f.category === cfg.category)}
            onFilesStaged={(staged) => {
              staged.forEach((item) => {
                addStagedFile(targetProjId, item);
                if (item.status === 'UNSUPPORTED_ERROR') {
                  addToast({
                    title: 'Unsupported File Rejected',
                    description: `${item.fileName}: ${item.errorMessage}`,
                    variant: 'error',
                  });
                } else {
                  addToast({
                    title: 'File Staged Locally',
                    description: `${item.fileName} passed client format validation (awaiting backend analysis).`,
                    variant: 'info',
                  });
                }
              });
            }}
            onRemoveFile={(fileId) => removeStagedFile(targetProjId, fileId)}
          />
        ))}
      </div>
    </div>
  );
};
