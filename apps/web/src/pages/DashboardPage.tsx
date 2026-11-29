import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Cable,
  Cpu,
  FileCode2,
  FileSpreadsheet,
  FolderGit2,
  GitBranch,
  Layers,
  Plus,
  ShieldAlert,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  DemoNoticeBanner,
  EpistemicBadge,
  ProjectStatusBadge,
  SeverityBadge,
} from '@/components/ui/Badges';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useSemiconStore } from '@/state/SemiconStore';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    projects,
    activeProject,
    setActiveProjectId,
    findings,
    verificationHistory,
    activities,
    clarifications,
  } = useSemiconStore();

  const totalFindings = findings.length;
  const verifiedCount = findings.filter((f) => f.epistemicState === 'VERIFIED').length;
  const suspectedCount = findings.filter((f) => f.epistemicState === 'SUSPECTED').length;
  const confirmedCount = findings.filter((f) => f.epistemicState === 'USER_CONFIRMED').length;
  const unknownCount = findings.filter((f) => f.epistemicState === 'UNKNOWN').length;
  const pendingClarify = clarifications.filter((c) => c.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-cyan">
            SemiconAI Engineering Command Center
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-txt-primary">
            Welcome back, Architect
          </h1>
          <p className="mt-1 text-xs text-txt-secondary">
            Software-Only Firmware ↔ Hardware Verification Workbench • Phase 01 UI Foundation
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            icon={<UploadCloud className="h-4 w-4" />}
            onClick={() => navigate(`/projects/${activeProject.id}/upload`)}
          >
            Start New Analysis
          </Button>
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/projects/new')}
          >
            Create New Project
          </Button>
        </div>
      </div>

      <DemoNoticeBanner description="Metrics, findings, schematics, and evidence trails on this dashboard use clearly labelled Phase 01 demonstration fixtures. Live backend Clang, Supabase, and Gemini engines connect in later phases." />

      {/* Semiconductor Hero Banner */}
      <section
        aria-label="SemiconAI Platform Overview"
        className="relative overflow-hidden rounded-2xl border border-border-strong bg-gradient-to-br from-[#0b162c] via-[#091224] to-[#060a13] p-6 sm:p-7 shadow-panel"
      >
        <svg
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.12]"
          viewBox="0 0 400 220"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M40 40H140L170 70H340M80 95H190L215 120H370M20 155H120L155 185H330"
            stroke="#00D1FF"
            strokeWidth="1.5"
          />
          <circle cx="140" cy="40" r="3" fill="#00D1FF" />
          <circle cx="190" cy="95" r="3" fill="#2563EB" />
          <circle cx="120" cy="155" r="3" fill="#00D1FF" />
          <rect x="245" y="45" width="70" height="70" rx="6" stroke="#3B82F6" strokeWidth="1.5" />
          <rect x="262" y="62" width="36" height="36" rx="3" stroke="#00D1FF" strokeWidth="1.2" />
        </svg>

        <div className="relative z-10 grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2 space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold text-accent-cyan">
              <Cpu className="h-3.5 w-3.5" />
              Evidence-Driven Firmware ↔ Hardware Verification Platform
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-txt-primary">
              &ldquo;We don&apos;t just debug the firmware — we verify whether the firmware and hardware agree.&rdquo;
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-txt-secondary">
              Correlate C/C++ firmware intent, curated silicon pinout matrices, circuit schematics,
              manual connection tables, and board photographs inside an inspectable Engineering
              Evidence Graph without requiring physical hardware.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                variant="cyan"
                size="sm"
                icon={<GitBranch className="h-3.5 w-3.5" />}
                onClick={() => navigate('/workspace/evidence-graph')}
              >
                Explore Evidence Graph
              </Button>
              <Button
                variant="secondary"
                size="sm"
                icon={<FileCode2 className="h-3.5 w-3.5" />}
                onClick={() => navigate('/workspace/firmware')}
              >
                Inspect Demo Firmware
              </Button>
              <Button
                variant="ghost"
                size="sm"
                icon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => navigate(`/projects/${activeProject.id}`)}
              >
                Active Project Overview
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface/85 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-txt-primary">
                Epistemic Coverage (Demo)
              </span>
              <span className="font-mono text-[11px] text-accent-cyan">
                {activeProject.mcuId.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                <p className="text-[10px] text-txt-muted">VERIFIED</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
                  {verifiedCount}
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                <p className="text-[10px] text-txt-muted">SUSPECTED</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-amber-400">
                  {suspectedCount}
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                <p className="text-[10px] text-txt-muted">USER CONFIRMED</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-blue-400">
                  {confirmedCount}
                </p>
              </div>
              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                <p className="text-[10px] text-txt-muted">UNKNOWN / BENCH</p>
                <p className="mt-0.5 font-mono text-lg font-bold text-slate-300">
                  {unknownCount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Compact Analytics KPI Strip */}
      <section aria-label="Dashboard Analytics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-txt-secondary">
              <span>Total Projects</span>
              <FolderGit2 className="h-4 w-4 text-accent-cyan" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-txt-primary">{projects.length}</p>
            <p className="mt-1 text-[11px] text-txt-muted">Across STM32, ESP32 &amp; RP2040 demo baselines</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-txt-secondary">
              <span>Recent Analyses (Demo)</span>
              <Activity className="h-4 w-4 text-blue-400" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-txt-primary">
              {verificationHistory.length}
            </p>
            <p className="mt-1 text-[11px] text-txt-muted">Latest snapshot: Rev 02 (Demo)</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-txt-secondary">
              <span>Issues &amp; Observations</span>
              <ShieldAlert className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-txt-primary">{totalFindings}</p>
            <p className="mt-1 text-[11px] text-txt-muted">
              {pendingClarify} clarification prompts awaiting confirmation
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between text-xs text-txt-secondary">
              <span>Verification Overview</span>
              <Layers className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-2.5">
              <ProgressBar
                value={4}
                max={8}
                label="Checks Passed (Demo Rev 02)"
                accent="emerald"
              />
            </div>
            <p className="mt-2 text-[11px] text-txt-muted">Physical continuity remains bench-only</p>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Recent Projects + Guided Quick Upload */}
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Engineering Projects (Demo)</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>
                View All Projects
              </Button>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((proj) => (
                <div
                  key={proj.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                    proj.id === activeProject.id
                      ? 'border-cyan-500/45 bg-surface-elevated'
                      : 'border-border-subtle bg-canvas/50 hover:border-border-strong'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-blue-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-300">
                        {proj.mcuId.toUpperCase()}
                      </span>
                      <ProjectStatusBadge status={proj.status} />
                    </div>
                    <h4 className="mt-2.5 text-sm font-semibold text-txt-primary line-clamp-2">
                      {proj.name}
                    </h4>
                    <p className="mt-1 text-xs text-txt-secondary line-clamp-2">
                      {proj.description}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3 text-[11px] text-txt-muted">
                    <span>{proj.framework}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProjectId(proj.id);
                        navigate(`/projects/${proj.id}`);
                      }}
                      className="font-medium text-accent-cyan hover:underline"
                    >
                      Open →
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Key Engineering Insights (Demonstration Findings)</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => navigate('/workspace/firmware')}>
                Open Firmware IDE
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {findings.slice(0, 4).map((f) => (
                <div
                  key={f.id}
                  className="flex flex-col gap-2 rounded-lg border border-border-subtle bg-surface-elevated/60 p-3.5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-accent-cyan">
                        {f.id}
                      </span>
                      <SeverityBadge severity={f.severity} />
                      <EpistemicBadge state={f.epistemicState} />
                    </div>
                    <p className="text-sm font-medium text-txt-primary">{f.title}</p>
                    <p className="text-xs text-txt-secondary">{f.explanation}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setActiveProjectId(f.projectId);
                      navigate(
                        f.category === 'VISUAL_AMBIGUITY'
                          ? '/workspace/clarification'
                          : '/workspace/evidence-graph'
                      );
                    }}
                  >
                    Inspect
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Guided Upload Panel, Workflow Shortcuts & Activity Timeline */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-accent-cyan" />
                Guided Verification Shortcuts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                {
                  label: '1. Stage Firmware & Schematics',
                  sub: 'Validate C/C++, KiCad & photo formats locally',
                  to: `/projects/${activeProject.id}/upload`,
                  icon: UploadCloud,
                },
                {
                  label: '2. Inspect MCU Pinout Library',
                  sub: '6 approved targets (STM32, ESP32, RP2040, AVR)',
                  to: '/mcu-library',
                  icon: Cpu,
                },
                {
                  label: '3. Edit System Connections',
                  sub: 'Pin mux, UART/I2C/SPI wiring & conflict check',
                  to: '/workspace/connections',
                  icon: Cable,
                },
                {
                  label: '4. Review Evidence & Clarify',
                  sub: 'Interactive Evidence Graph & AI doubt inbox',
                  to: '/workspace/evidence-graph',
                  icon: GitBranch,
                },
                {
                  label: '5. Export Engineering Report',
                  sub: 'Demo verification summary in CSV / Print PDF',
                  to: '/workspace/reports',
                  icon: FileSpreadsheet,
                },
              ].map((shortcut) => {
                const Icon = shortcut.icon;
                return (
                  <button
                    key={shortcut.to}
                    type="button"
                    onClick={() => navigate(shortcut.to)}
                    className="flex w-full items-center gap-3 rounded-lg border border-border-subtle bg-surface-elevated/50 p-3 text-left transition-colors hover:border-cyan-500/40 hover:bg-surface-elevated"
                  >
                    <div className="rounded-lg border border-border-subtle bg-canvas p-2 text-accent-cyan">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-txt-primary">{shortcut.label}</p>
                      <p className="truncate text-[11px] text-txt-secondary">{shortcut.sub}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-txt-muted" />
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="border-l-2 border-blue-500/50 pl-3 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px] text-txt-muted">
                    <span className="font-medium text-accent-cyan">{act.actor}</span>
                    <span>{act.timestamp}</span>
                  </div>
                  <p className="mt-0.5 font-medium text-txt-primary">{act.projectName}</p>
                  <p className="mt-0.5 text-txt-secondary">{act.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
