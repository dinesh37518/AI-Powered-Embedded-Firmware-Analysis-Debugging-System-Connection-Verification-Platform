import React, { useState } from 'react';
import { CheckCircle2, RotateCcw, ShieldAlert, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CodeDiffPanel } from '@/components/ui/CodeEditorPanel';
import { ConfirmDialog } from '@/components/ui/Modal';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';

export const CorrectionStudioPage: React.FC = () => {
  const { activeProject, corrections, reviewCorrection, editorFontSize } = useSemiconStore();

  const items = corrections.filter((c) => c.projectId === (activeProject?.id ?? ''));
  const displayItems = items.length > 0 ? items : corrections;

  const [selectedId, setSelectedId] = useState(displayItems[0]?.id ?? '');
  const activePatch = displayItems.find((p) => p.id === selectedId) ?? displayItems[0];

  const [confirmMode, setConfirmMode] = useState<'approve' | 'reject' | null>(null);

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          {
            label: activeProject?.name ?? 'Project Workspace',
            to: activeProject ? `/projects/${activeProject.id}` : '/projects',
          },
          { label: 'Correction Studio' },
        ]}
      />

      <ProjectWorkflowBar />

      <div>
        <h1 className="text-xl font-bold tracking-tight text-txt-primary">
          Evidence-Based Correction Studio
        </h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Review side-by-side firmware diffs, supporting evidence, expected revalidation impact, and rollback controls
        </p>
      </div>

      <DemoNoticeBanner
        title="Demonstration Diffs Only — Original Firmware Unmodified"
        description="Approving or rejecting a proposal updates the Phase 01 demo review state only. Actual file patching and sandbox dry-run recompilation execute in Phase 11."
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Proposed Corrections ({displayItems.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 p-3">
              {displayItems.map((patch) => {
                const statusTone =
                  patch.approvalStatus === 'APPROVED_DEMO'
                    ? 'text-emerald-300 border-emerald-500/40 bg-emerald-500/12'
                    : patch.approvalStatus === 'REJECTED'
                    ? 'text-red-300 border-red-500/40 bg-red-500/12'
                    : 'text-amber-300 border-amber-500/40 bg-amber-500/12';
                return (
                  <button
                    key={patch.id}
                    type="button"
                    onClick={() => setSelectedId(patch.id)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition-all duration-150 ${
                      patch.id === activePatch?.id
                        ? 'border-cyan-400/60 bg-accent-blue/16 shadow-accent'
                        : 'border-border-subtle bg-canvas/55 hover:border-border-strong'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-accent-cyan">{patch.id}</span>
                      <span className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${statusTone}`}>
                        {patch.approvalStatus.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-1.5 font-medium text-txt-primary">{patch.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-txt-muted">
                      {patch.targetFilePath}
                    </p>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-accent-cyan" />
                Rollback &amp; Revision Guard
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-txt-secondary">
              <p>
                Original uploaded firmware artifacts remain hashed (<span className="font-mono">SHA-256</span>) and
                immutable across every patch cycle.
              </p>
              <div className="rounded-lg border border-border-subtle bg-canvas p-2.5 font-mono text-[11px] text-txt-primary">
                Base Revision: Rev 02 (Immutable) → Target: Rev 03 (Demo Preview)
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 xl:col-span-8">
          {activePatch && (
            <Card>
              <CardHeader>
                <div>
                  <CardTitle className="font-mono">{activePatch.targetFilePath}</CardTitle>
                  <p className="mt-0.5 text-xs text-txt-secondary">{activePatch.title}</p>
                </div>
                <span className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-accent-cyan">
                  {activePatch.dryRunStatus}
                </span>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-canvas/70 px-3 py-1.5 font-mono text-[11px]">
                  <span className="text-red-300">Original Code (Demo)</span>
                  <span className="text-emerald-300">Proposed Code (Demo Diff)</span>
                </div>

                <CodeDiffPanel
                  original={activePatch.originalCode}
                  modified={activePatch.proposedCode}
                  language="c"
                  fontSize={editorFontSize}
                  height="350px"
                />

                <div className="grid gap-3 md:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-border-subtle bg-surface-elevated/70 p-3.5 space-y-1.5">
                    <p className="font-semibold text-txt-primary">Correction Explanation</p>
                    <p className="text-txt-secondary leading-relaxed">{activePatch.explanation}</p>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-surface-elevated/70 p-3.5 space-y-1.5">
                    <p className="font-semibold text-txt-primary">Expected Revalidation Impact</p>
                    <p className="text-txt-secondary leading-relaxed">{activePatch.expectedImpact}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-txt-muted">Supporting Evidence:</span>
                    {activePatch.supportingEvidenceIds.map((id) => (
                      <span
                        key={id}
                        className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-accent-cyan"
                      >
                        {id}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="danger"
                      size="sm"
                      icon={<XCircle className="h-3.5 w-3.5" />}
                      onClick={() => setConfirmMode('reject')}
                    >
                      Reject Proposal
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      onClick={() => setConfirmMode('approve')}
                    >
                      Approve Demo Patch
                    </Button>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-xl border border-border-subtle bg-canvas p-3 text-[11px] text-txt-muted">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    Human-in-the-loop gate: SemiconAI requires explicit engineer approval before applying any code modification.
                  </span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmMode !== null}
        onClose={() => setConfirmMode(null)}
        onConfirm={() => {
          if (!activePatch || !confirmMode) return;
          reviewCorrection(
            activePatch.id,
            confirmMode === 'approve' ? 'APPROVED_DEMO' : 'REJECTED'
          );
        }}
        title={confirmMode === 'approve' ? 'Approve Demonstration Proposal?' : 'Reject Proposal?'}
        description={
          confirmMode === 'approve'
            ? 'This marks the Phase 01 demonstration patch as Approved in your local browser session without modifying any real firmware files.'
            : 'This marks the demonstration patch proposal as Rejected in your local session.'
        }
        confirmLabel={confirmMode === 'approve' ? 'Approve (Demo)' : 'Reject'}
        variant={confirmMode === 'reject' ? 'danger' : 'primary'}
      />
    </div>
  );
};
