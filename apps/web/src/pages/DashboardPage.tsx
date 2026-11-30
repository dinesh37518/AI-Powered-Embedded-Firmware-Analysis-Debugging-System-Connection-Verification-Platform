import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Archive,
  ArrowRight,
  Bot,
  Cable,
  Cpu,
  FileSpreadsheet,
  FolderGit2,
  GitBranch,
  Layers,
  Plus,
  ShieldCheck,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import {
  DemoNoticeBanner,
  EpistemicBadge,
  ProjectStatusBadge,
  SeverityBadge,
} from '@/components/ui/Badges';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { formatProjectTimestamp } from '@/services/projectService';
import { useSemiconStore } from '@/state/SemiconStore';
import type { EpistemicState } from '@/types/semiconai';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    projects,
    projectsLoading,
    projectsError,
    refreshProjects,
    activeProject,
    activeMcu,
    setActiveProjectId,
    findings,
    activities,
    setAssistantOpen,
    sendAssistantPrompt,
  } = useSemiconStore();

  const activeProjects = projects.filter((p) => !p.archivedAt && p.status !== 'ARCHIVED');
  const archivedProjects = projects.filter((p) => Boolean(p.archivedAt || p.status === 'ARCHIVED'));

  const verifiedCount = findings.filter((f) => f.epistemicState === 'VERIFIED').length;
  const suspectedCount = findings.filter((f) => f.epistemicState === 'SUSPECTED').length;
  const confirmedCount = findings.filter((f) => f.epistemicState === 'USER_CONFIRMED').length;
  const unknownCount = findings.filter((f) => f.epistemicState === 'UNKNOWN').length;

  const userDisplay =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email ||
    'Architect';

  const statusSummaryCards: Array<{
    state: EpistemicState;
    count: number;
    countTone: string;
    note: string;
  }> = [
    {
      state: 'VERIFIED',
      count: verifiedCount,
      countTone: 'text-emerald-400',
      note: 'Proven deterministically across artifacts (Demo)',
    },
    {
      state: 'SUSPECTED',
      count: suspectedCount,
      countTone: 'text-amber-400',
      note: 'Heuristic or visual flag awaiting review (Demo)',
    },
    {
      state: 'USER_CONFIRMED',
      count: confirmedCount,
      countTone: 'text-blue-400',
      note: 'Explicitly confirmed by engineer input (Demo)',
    },
    {
      state: 'UNKNOWN',
      count: unknownCount,
      countTone: 'text-txt-secondary',
      note: 'Physical continuity or missing artifact boundary',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Authenticated Engineering Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <p className="truncate text-[11px] font-semibold uppercase tracking-[0.09em] text-accent-cyan">
              SemiconAI Engineering Command Center
            </p>
          </div>
          <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-txt-primary">
            Welcome, {userDisplay}
          </h1>
          <p className="mt-0.5 truncate text-xs text-txt-secondary">
            Authenticated Supabase Workspace ({user?.email}) • Firmware ↔ Hardware Verification
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            icon={<FolderGit2 className="h-4 w-4" />}
            onClick={() => navigate('/projects')}
          >
            Open Projects
          </Button>
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/projects/new')}
          >
            Create Project
          </Button>
        </div>
      </div>

      {/* Epistemic Verification Status Summary Cards */}
      <section aria-label="Epistemic Verification Status Summary" className="ws-grid-4 gap-4">
        {statusSummaryCards.map((item) => (
          <Card key={item.state} className="flex h-full flex-col justify-between hover:border-border-strong">
            <CardContent className="flex h-full flex-col justify-between gap-2.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <EpistemicBadge state={item.state} />
                <span className={`font-mono text-xl font-bold tabular-nums ${item.countTone}`}>
                  {item.count}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-txt-secondary">{item.note}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Semiconductor EDA Hero Banner */}
      <section
        aria-label="SemiconAI Platform Hero"
        className="bg-eda-grid relative overflow-hidden rounded-2xl border border-border-strong bg-gradient-to-br from-[#0F1F3A] via-[#0B1528] to-[#080E1B] p-5 sm:p-7 shadow-elevated"
      >
        <div className="ws-hero-grid gap-6">
          <div className="min-w-0 space-y-4">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-accent-cyan">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">
                Evidence-Driven Firmware ↔ Hardware Verification Platform
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold leading-snug tracking-tight text-txt-primary">
              &ldquo;We don&apos;t just debug the firmware — we verify whether the firmware and hardware agree.&rdquo;
            </h2>

            <p className="max-w-2xl text-xs sm:text-sm leading-relaxed text-txt-secondary">
              Your engineering projects are persisted privately via Supabase Row Level Security.
              Create or open a project to manage silicon targets and preview the multi-stage
              verification workbench.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button
                variant="primary"
                size="md"
                icon={<UploadCloud className="h-4 w-4" />}
                onClick={() =>
                  navigate(activeProject ? `/projects/${activeProject.id}/files` : '/projects/new')
                }
              >
                Engineering Files
              </Button>
              <Button
                variant="secondary"
                size="md"
                icon={<FolderGit2 className="h-4 w-4" />}
                onClick={() => navigate('/projects')}
              >
                Open Projects
              </Button>
              <Button
                variant="cyan"
                size="md"
                icon={<Plus className="h-4 w-4" />}
                onClick={() => navigate('/projects/new')}
              >
                Create Project
              </Button>
            </div>
          </div>

          {/* Precision Chip / Circuit Preview (Explicitly Labelled Illustrative Reference) */}
          <div className="min-w-0">
            <div className="w-full overflow-hidden rounded-xl border border-border-strong bg-[#070D19]/90 p-4 shadow-panel">
              <div className="mb-2.5 flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="truncate uppercase tracking-wider text-accent-cyan">
                  Verification Model Preview (Demo)
                </span>
                <span className="shrink-0 text-txt-muted">
                  {activeProject ? activeMcu.partNumber : 'STM32F401RE'}
                </span>
              </div>

              <svg
                viewBox="0 0 380 185"
                className="h-auto w-full max-w-full"
                role="img"
                aria-label="SemiconAI chip package and firmware-hardware cross-check schematic"
              >
                <path d="M 18 52 H 126" stroke="#1769E0" strokeWidth="1.6" />
                <path d="M 18 92 H 126" stroke="#00D5FF" strokeWidth="1.6" />
                <path d="M 18 132 H 126" stroke="#10B981" strokeWidth="1.6" />
                <path d="M 254 52 H 362" stroke="#EF4444" strokeWidth="1.6" strokeDasharray="4 3" />
                <path d="M 254 92 H 362" stroke="#F59E0B" strokeWidth="1.6" />
                <path d="M 254 132 H 362" stroke="#00D5FF" strokeWidth="1.6" />

                <rect x="8" y="37" width="84" height="28" rx="5" fill="#101D32" stroke="#1E3354" />
                <text x="50" y="55" textAnchor="middle" fill="#F2F7FF" fontSize="9.5" fontFamily="monospace">
                  FW: USART1
                </text>
                <rect x="8" y="77" width="84" height="28" rx="5" fill="#101D32" stroke="#00D5FF" />
                <text x="50" y="95" textAnchor="middle" fill="#00D5FF" fontSize="9.5" fontFamily="monospace">
                  FW: I2C1_OD
                </text>
                <rect x="8" y="117" width="84" height="28" rx="5" fill="#101D32" stroke="#1E3354" />
                <text x="50" y="135" textAnchor="middle" fill="#8FA8C5" fontSize="9.5" fontFamily="monospace">
                  FW: GPIO_PA5
                </text>

                <rect x="126" y="22" width="128" height="140" rx="10" fill="#101D32" stroke="#2E4B78" strokeWidth="1.8" />
                <g fill="#00D5FF" opacity="0.85">
                  <rect x="119" y="47" width="7" height="10" rx="1" />
                  <rect x="119" y="87" width="7" height="10" rx="1" />
                  <rect x="119" y="127" width="7" height="10" rx="1" />
                  <rect x="254" y="47" width="7" height="10" rx="1" />
                  <rect x="254" y="87" width="7" height="10" rx="1" />
                  <rect x="254" y="127" width="7" height="10" rx="1" />
                  <rect x="158" y="15" width="10" height="7" rx="1" />
                  <rect x="185" y="15" width="10" height="7" rx="1" />
                  <rect x="212" y="15" width="10" height="7" rx="1" />
                  <rect x="158" y="162" width="10" height="7" rx="1" />
                  <rect x="185" y="162" width="10" height="7" rx="1" />
                  <rect x="212" y="162" width="10" height="7" rx="1" />
                </g>
                <rect x="148" y="44" width="84" height="96" rx="6" fill="#080E1B" stroke="#00D5FF" strokeWidth="1.2" />
                <circle cx="158" cy="54" r="2.5" fill="#00D5FF" />
                <text x="190" y="82" textAnchor="middle" fill="#F2F7FF" fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                  SILICON DIE
                </text>
                <text x="190" y="97" textAnchor="middle" fill="#00D5FF" fontSize="9" fontFamily="monospace">
                  AF MUX CHECK
                </text>
                <text x="190" y="114" textAnchor="middle" fill="#8FA8C5" fontSize="8.5" fontFamily="monospace">
                  3.3V / FT GATE
                </text>

                <rect x="288" y="37" width="84" height="28" rx="5" fill="#101D32" stroke="#EF4444" />
                <text x="330" y="55" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontFamily="monospace">
                  NET: TX-TX!
                </text>
                <rect x="288" y="77" width="84" height="28" rx="5" fill="#101D32" stroke="#F59E0B" />
                <text x="330" y="95" textAnchor="middle" fill="#FCD34D" fontSize="9.5" fontFamily="monospace">
                  NET: NO_PU
                </text>
                <rect x="288" y="117" width="84" height="28" rx="5" fill="#101D32" stroke="#10B981" />
                <text x="330" y="135" textAnchor="middle" fill="#6EE7B7" fontSize="9.5" fontFamily="monospace">
                  SCH: VERIFIED
                </text>
              </svg>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border-subtle pt-3 text-center sm:grid-cols-4">
                <div className="rounded-lg bg-surface-elevated/70 px-2 py-1.5">
                  <p className="font-mono text-sm font-bold text-emerald-400">{verifiedCount}</p>
                  <p className="text-[10px] font-medium uppercase text-txt-muted">Verified</p>
                </div>
                <div className="rounded-lg bg-surface-elevated/70 px-2 py-1.5">
                  <p className="font-mono text-sm font-bold text-amber-400">{suspectedCount}</p>
                  <p className="text-[10px] font-medium uppercase text-txt-muted">Suspected</p>
                </div>
                <div className="rounded-lg bg-surface-elevated/70 px-2 py-1.5">
                  <p className="font-mono text-sm font-bold text-blue-400">{confirmedCount}</p>
                  <p className="text-[10px] font-medium uppercase text-txt-muted">Confirmed</p>
                </div>
                <div className="rounded-lg bg-surface-elevated/70 px-2 py-1.5">
                  <p className="font-mono text-sm font-bold text-txt-secondary">{unknownCount}</p>
                  <p className="text-[10px] font-medium uppercase text-txt-muted">Unknown</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real User Workspace Analytics Strip */}
      <section aria-label="Authenticated Workspace Metrics" className="ws-grid-4 gap-4">
        <Card className="h-full hover:border-border-strong">
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-txt-secondary">
              <span>Your Supabase Projects</span>
              <FolderGit2 className="h-4 w-4 shrink-0 text-accent-cyan" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-txt-primary tabular-nums">
              {projects.length}
            </p>
            <p className="mt-1 truncate text-[11px] text-txt-muted">Private to {user?.email}</p>
          </CardContent>
        </Card>

        <Card className="h-full hover:border-border-strong">
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-txt-secondary">
              <span>Active Workspaces</span>
              <Activity className="h-4 w-4 shrink-0 text-emerald-400" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {activeProjects.length}
            </p>
            <p className="mt-1 text-[11px] text-txt-muted">Ready for workflow setup</p>
          </CardContent>
        </Card>

        <Card className="h-full hover:border-border-strong">
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-txt-secondary">
              <span>Archived Projects</span>
              <Archive className="h-4 w-4 shrink-0 text-txt-secondary" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-txt-secondary tabular-nums">
              {archivedProjects.length}
            </p>
            <p className="mt-1 text-[11px] text-txt-muted">Recoverable anytime</p>
          </CardContent>
        </Card>

        <Card className="h-full hover:border-border-strong">
          <CardContent className="flex h-full flex-col justify-between p-4">
            <div className="flex items-center justify-between gap-2 text-xs text-txt-secondary">
              <span>Active Target Silicon</span>
              <Layers className="h-4 w-4 shrink-0 text-blue-400" />
            </div>
            <p className="mt-2 truncate font-mono text-xl font-bold text-accent-cyan">
              {activeProject ? activeMcu.partNumber : 'None Selected'}
            </p>
            <p className="mt-1 truncate text-[11px] text-txt-muted">
              {activeProject ? `${activeMcu.architecture}` : 'Create a project to select MCU'}
            </p>
          </CardContent>
        </Card>
      </section>

      <div className="ws-split-8-4 gap-6 items-start">
        {/* Left Main Column: Real Authenticated Projects + Clearly Separated Demo Preview */}
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <div className="min-w-0">
                <CardTitle>Your Engineering Projects (Supabase)</CardTitle>
                <p className="text-[11px] text-txt-secondary">
                  Row Level Security isolated projects belonging to your authenticated account
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>
                Manage All →
              </Button>
            </CardHeader>
            <CardContent>
              {projectsLoading ? (
                <LoadingState label="Loading your authenticated projects..." lines={3} />
              ) : projectsError ? (
                <ErrorState
                  title="Unable to Load Projects"
                  message={projectsError}
                  onRetry={() => void refreshProjects()}
                />
              ) : activeProjects.length === 0 ? (
                <EmptyState
                  title="No engineering projects yet."
                  description="Create your first project to begin firmware, connection and evidence analysis."
                  actionLabel="Create Project"
                  onAction={() => navigate('/projects/new')}
                />
              ) : (
                <div className="ws-project-cards gap-3.5">
                  {activeProjects.slice(0, 6).map((proj) => {
                    const isSelected = proj.id === activeProject?.id;
                    return (
                      <div
                        key={proj.id}
                        className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-150 ${
                          isSelected
                            ? 'border-cyan-400/50 bg-surface-elevated shadow-accent'
                            : 'border-border-subtle bg-canvas/55 hover:border-border-strong hover:bg-surface-elevated/60'
                        }`}
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded border border-blue-400/30 bg-accent-blue/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-blue-300">
                              {proj.mcuId.toUpperCase()}
                            </span>
                            <ProjectStatusBadge status={proj.status} />
                          </div>
                          <h3 className="mt-3 text-sm font-semibold text-txt-primary line-clamp-2">
                            {proj.name}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-txt-secondary line-clamp-2">
                            {proj.description}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border-subtle/80 pt-3 text-[11px]">
                          <span className="truncate text-txt-muted">
                            {formatProjectTimestamp(proj.updatedAt)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveProjectId(proj.id);
                              navigate(`/projects/${proj.id}`);
                            }}
                            className="shrink-0 font-semibold text-accent-cyan hover:underline"
                          >
                            Open →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="min-w-0">
                <CardTitle>Illustrative Findings Preview (Phase 01 Demo Model)</CardTitle>
                <p className="text-[11px] text-txt-secondary">
                  Reference verification fixtures demonstrating future cross-domain analysis output
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/workspace/firmware')}>
                Open Firmware IDE
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <DemoNoticeBanner
                title="Illustrative Analysis Preview"
                description="Real firmware analysis engines connect in Phase 04+. Findings below demonstrate SemiconAI's Evidence Graph model."
              />
              {findings.slice(0, 3).map((f) => (
                <div
                  key={f.id}
                  className="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface-elevated/55 p-3.5 transition-colors hover:border-border-strong sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-accent-cyan">{f.id}</span>
                      <SeverityBadge severity={f.severity} />
                      <EpistemicBadge state={f.epistemicState} />
                    </div>
                    <p className="text-sm font-medium text-txt-primary">{f.title}</p>
                    <p className="text-xs leading-relaxed text-txt-secondary">{f.explanation}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0"
                    onClick={() =>
                      navigate(
                        f.category === 'VISUAL_AMBIGUITY'
                          ? '/workspace/clarification'
                          : '/workspace/evidence-graph'
                      )
                    }
                  >
                    Inspect
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: AI Assistant Entry, Guided Shortcuts & Activity Overview */}
        <div className="min-w-0 space-y-6">
          <Card className="border-cyan-500/30 bg-gradient-to-br from-surface-elevated to-surface">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-4 w-4 shrink-0 text-accent-cyan" />
                AI Engineering Assistant (Demo)
              </CardTitle>
              <span className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                Offline Demo
              </span>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="leading-relaxed text-txt-secondary">
                Preview grounded engineering explanations. Live Google Gemini integration connects
                via backend adapter in later phases.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="cyan"
                  size="sm"
                  icon={<Sparkles className="h-3.5 w-3.5" />}
                  onClick={() => {
                    setAssistantOpen(true);
                    sendAssistantPrompt('Why does FND-001 flag PA9 / USART1?', '/');
                  }}
                >
                  Ask About FND-001
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setAssistantOpen(true)}>
                  Open Assistant Panel
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guided Engineering Workflow</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                {
                  label: '01. Create or Select Project',
                  sub: 'Persist target MCU & metadata in Supabase',
                  to: '/projects/new',
                  icon: Plus,
                },
                {
                  label: '02. Inspect MCU Silicon Library',
                  sub: '6 initial targets (STM32, ESP32, RP2040, AVR)',
                  to: '/mcu-library',
                  icon: Cpu,
                },
                {
                  label: '03. Verify System Connections',
                  sub: 'Pin mux & wiring preview workspace',
                  to: '/workspace/connections',
                  icon: Cable,
                },
                {
                  label: '04. Trace Evidence Graph',
                  sub: 'Inspect 8-node provenance relationships',
                  to: '/workspace/evidence-graph',
                  icon: GitBranch,
                },
                {
                  label: '05. Review Diffs & Export Report',
                  sub: 'Monaco Diff Studio & CSV/Print PDF preview',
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
                    className="group flex w-full items-center gap-3 rounded-xl border border-border-subtle bg-canvas/55 p-3 text-left transition-all duration-150 hover:border-cyan-400/45 hover:bg-surface-elevated"
                  >
                    <div className="shrink-0 rounded-lg border border-border-subtle bg-surface-elevated p-2 text-accent-cyan transition-colors group-hover:border-cyan-400/40">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-txt-primary">{shortcut.label}</p>
                      <p className="truncate text-[11px] text-txt-secondary">{shortcut.sub}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-txt-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent-cyan" />
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Engineering Activity Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {activities.slice(0, 4).map((act) => (
                <div key={act.id} className="border-l-2 border-accent-blue/65 pl-3 text-xs">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-txt-muted">
                    <span className="truncate font-semibold text-accent-cyan">{act.actor}</span>
                    <span className="shrink-0">{act.timestamp}</span>
                  </div>
                  <p className="mt-0.5 truncate font-medium text-txt-primary">{act.projectName}</p>
                  <p className="mt-0.5 leading-relaxed text-txt-secondary">{act.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
