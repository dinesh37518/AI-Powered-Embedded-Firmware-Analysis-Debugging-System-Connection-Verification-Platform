import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Cpu, FileCode2, GitBranch, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  DemoNoticeBanner,
  EpistemicBadge,
  ProjectStatusBadge,
  SeverityBadge,
} from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';

export const ProjectOverviewPage: React.FC = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const {
    projects,
    activeProject,
    setActiveProjectId,
    activeMcu,
    firmwareArtifacts,
    schematics,
    hardwareImages,
    findings,
    verificationHistory,
    stagedUploads,
  } = useSemiconStore();

  useEffect(() => {
    if (projectId && projects.some((p) => p.id === projectId) && projectId !== activeProject.id) {
      setActiveProjectId(projectId);
    }
  }, [projectId, projects, activeProject.id, setActiveProjectId]);

  const projFindings = findings.filter((f) => f.projectId === activeProject.id);
  const projFw = firmwareArtifacts.filter((f) => f.projectId === activeProject.id);
  const projSch = schematics.filter((s) => s.projectId === activeProject.id);
  const projImg = hardwareImages.filter((i) => i.projectId === activeProject.id);
  const projRuns = verificationHistory.filter((v) => v.projectId === activeProject.id);
  const projStaged = stagedUploads[activeProject.id] ?? [];

  const recommendedNext =
    projFw.length === 0 && projStaged.length === 0
      ? { label: 'Upload Firmware & Hardware Artifacts', route: `/projects/${activeProject.id}/upload` }
      : projFindings.some((f) => f.epistemicState === 'SUSPECTED')
      ? { label: 'Resolve Pending AI Clarifications', route: '/workspace/clarification' }
      : { label: 'Inspect Evidence Graph & Corrections', route: '/workspace/evidence-graph' };

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: 'My Projects', to: '/projects' },
          { label: activeProject.name },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-txt-primary">{activeProject.name}</h1>
            <ProjectStatusBadge status={activeProject.status} />
          </div>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-txt-secondary">
            {activeProject.description}
          </p>
        </div>

        <Button
          variant="primary"
          icon={<ArrowRight className="h-4 w-4" />}
          onClick={() => navigate(recommendedNext.route)}
        >
          Recommended: {recommendedNext.label}
        </Button>
      </div>

      <DemoNoticeBanner description="Project overview displays Phase 01 demonstration artifacts and findings alongside any locally staged uploads." />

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
              <span className="font-mono font-semibold text-accent-cyan">{activeMcu.partNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Architecture</span>
              <span className="text-txt-primary">{activeMcu.architecture}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Package / Pins</span>
              <span className="font-mono text-txt-primary">
                {activeMcu.packageType} ({activeMcu.pinCount})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Nominal Voltage</span>
              <span className="text-txt-primary">{activeMcu.nominalVoltageV}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-txt-muted">Board / Rail</span>
              <span className="text-txt-primary">
                {activeProject.boardName} ({activeProject.nominalRailV})
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workflow Progress</CardTitle>
            <span className="font-mono text-xs text-accent-cyan">
              Stage {activeProject.workflowStep} / 6
            </span>
          </CardHeader>
          <CardContent className="space-y-3">
            <ProgressBar
              value={activeProject.workflowStep}
              max={6}
              label="End-to-End Guided Workflow"
              accent="cyan"
            />
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <Button
                variant="secondary"
                size="sm"
                icon={<UploadCloud className="h-3.5 w-3.5" />}
                onClick={() => navigate(`/projects/${activeProject.id}/upload`)}
              >
                Upload Files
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
                Export Report
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Artifact Inventory</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-lg border border-border-subtle bg-canvas/60 p-2.5">
              <span className="text-txt-muted">Demo Firmware</span>
              <p className="mt-1 font-mono text-lg font-bold text-txt-primary">{projFw.length}</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-canvas/60 p-2.5">
              <span className="text-txt-muted">Demo Schematics</span>
              <p className="mt-1 font-mono text-lg font-bold text-txt-primary">{projSch.length}</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-canvas/60 p-2.5">
              <span className="text-txt-muted">Demo Photos</span>
              <p className="mt-1 font-mono text-lg font-bold text-txt-primary">{projImg.length}</p>
            </div>
            <div className="rounded-lg border border-border-subtle bg-canvas/60 p-2.5">
              <span className="text-txt-muted">Staged Uploads</span>
              <p className="mt-1 font-mono text-lg font-bold text-accent-cyan">{projStaged.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Findings Summary (Demo)</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/workspace/firmware')}>
              Open All Findings
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {projFindings.length === 0 ? (
              <p className="text-xs text-txt-secondary">
                No demonstration findings seeded for this project yet. Upload artifacts or explore STM32F401 Sensor Hub for the full interactive demonstration.
              </p>
            ) : (
              projFindings.map((f) => (
                <div
                  key={f.id}
                  className="rounded-xl border border-border-subtle bg-surface-elevated/60 p-3 text-xs transition-colors hover:border-border-strong"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-accent-cyan">{f.id}</span>
                    <SeverityBadge severity={f.severity} />
                    <EpistemicBadge state={f.epistemicState} />
                  </div>
                  <p className="mt-1.5 font-medium text-txt-primary">{f.title}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Analysis History (Demo)</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/workspace/verification')}>
              Verification Centre
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {projRuns.length === 0 ? (
              <p className="text-xs text-txt-secondary">
                No verification runs recorded yet. Automated analysis engines connect in Phases 04–12.
              </p>
            ) : (
              projRuns.map((run) => (
                <div
                  key={run.id}
                  className="flex items-center justify-between rounded-xl border border-border-subtle bg-surface-elevated/60 p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-txt-primary">{run.revisionLabel}</p>
                    <p className="text-[11px] text-txt-muted">{run.executedAt}</p>
                  </div>
                  <div className="flex gap-2 font-mono text-[11px]">
                    <span className="text-emerald-400">{run.passedCount} PASS</span>
                    <span className="text-red-400">{run.failedCount} FAIL</span>
                    <span className="text-amber-400">{run.suspectedCount} SUSP</span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
