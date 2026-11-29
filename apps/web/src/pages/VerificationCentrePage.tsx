import React, { useMemo, useState } from 'react';
import { CheckCircle2, History, ShieldAlert, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Tabs } from '@/components/ui/Tabs';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';
import type { VerificationCheckItem } from '@/types/semiconai';

export const VerificationCentrePage: React.FC = () => {
  const { activeProject, verificationHistory } = useSemiconStore();

  const runs = verificationHistory.filter((v) => v.projectId === (activeProject?.id ?? ''));
  const displayRuns = runs.length > 0 ? runs : verificationHistory;
  const latestRun = displayRuns[0];

  const [resultFilter, setResultFilter] = useState<'ALL' | 'PASSED' | 'FAILED' | 'SUSPECTED' | 'UNKNOWN'>('ALL');

  const filteredChecks = useMemo(() => {
    if (!latestRun) return [];
    if (resultFilter === 'ALL') return latestRun.checks;
    return latestRun.checks.filter((c) => c.result === resultFilter);
  }, [latestRun, resultFilter]);

  const columns: ColumnDef<VerificationCheckItem>[] = [
    {
      key: 'id',
      header: 'Check ID',
      render: (c) => <span className="font-mono text-xs font-semibold text-accent-cyan">{c.id}</span>,
    },
    {
      key: 'cat',
      header: 'Category',
      render: (c) => <span className="text-xs font-medium text-txt-primary">{c.category}</span>,
    },
    {
      key: 'name',
      header: 'Verification Check',
      render: (c) => (
        <div className="text-xs">
          <p className="font-semibold text-txt-primary">{c.name}</p>
          <p className="text-txt-secondary">{c.summary}</p>
        </div>
      ),
    },
    {
      key: 'result',
      header: 'Outcome',
      render: (c) => {
        if (c.result === 'PASSED') {
          return (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" /> PASSED (Demo)
            </span>
          );
        }
        if (c.result === 'FAILED') {
          return (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-300">
              <XCircle className="h-3.5 w-3.5" /> FAILED (Demo)
            </span>
          );
        }
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" /> {c.result}
          </span>
        );
      },
    },
    {
      key: 'state',
      header: 'Epistemic State',
      render: (c) => <EpistemicBadge state={c.epistemicState} />,
    },
    {
      key: 'refs',
      header: 'Evidence Refs',
      render: (c) => (
        <div className="flex flex-wrap gap-1">
          {c.evidenceRefs.map((ref) => (
            <span
              key={ref}
              className="rounded-md border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-accent-cyan"
            >
              {ref}
            </span>
          ))}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          {
            label: activeProject?.name ?? 'Project Workspace',
            to: activeProject ? `/projects/${activeProject.id}` : '/projects',
          },
          { label: 'Verification Centre & History' },
        ]}
      />

      <ProjectWorkflowBar />

      <div>
        <h1 className="text-xl font-bold tracking-tight text-txt-primary">Verification Centre</h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Software-verifiable check matrix, historical verification snapshots, and evidence traceability
        </p>
      </div>

      <DemoNoticeBanner
        title="Demonstration Verification Snapshot"
        description="Results below are Phase 01 demonstration fixtures illustrating passed, failed, suspected, and physical-bench-unknown outcomes."
      />

      {latestRun && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card className="border-t-2 border-t-emerald-400">
              <CardContent className="p-4">
                <p className="text-xs text-txt-secondary">Passed Checks (Demo)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-400 tabular-nums">
                  {latestRun.passedCount}
                </p>
              </CardContent>
            </Card>
            <Card className="border-t-2 border-t-red-400">
              <CardContent className="p-4">
                <p className="text-xs text-txt-secondary">Failed Checks (Demo)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-red-400 tabular-nums">
                  {latestRun.failedCount}
                </p>
              </CardContent>
            </Card>
            <Card className="border-t-2 border-t-amber-400">
              <CardContent className="p-4">
                <p className="text-xs text-txt-secondary">Suspected Issues (Demo)</p>
                <p className="mt-1 font-mono text-2xl font-bold text-amber-400 tabular-nums">
                  {latestRun.suspectedCount}
                </p>
              </CardContent>
            </Card>
            <Card className="border-t-2 border-t-slate-400">
              <CardContent className="p-4">
                <p className="text-xs text-txt-secondary">Unknown / Physical Bench</p>
                <p className="mt-1 font-mono text-2xl font-bold text-txt-secondary tabular-nums">
                  {latestRun.unknownCount}
                </p>
              </CardContent>
            </Card>
          </div>

          <Tabs
            activeTab={resultFilter}
            onChange={(id) => setResultFilter(id as typeof resultFilter)}
            tabs={[
              { id: 'ALL', label: 'All Checks', count: latestRun.checks.length },
              { id: 'PASSED', label: 'Passed', count: latestRun.passedCount },
              { id: 'FAILED', label: 'Failed', count: latestRun.failedCount },
              { id: 'SUSPECTED', label: 'Suspected', count: latestRun.suspectedCount },
              { id: 'UNKNOWN', label: 'Unknown', count: latestRun.unknownCount },
            ]}
          />

          <DataTable columns={columns} data={filteredChecks} rowKey={(c) => c.id} />
        </>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4 text-accent-cyan" />
            Historical Verification Runs (Demo)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 text-xs">
          {displayRuns.map((run) => (
            <div
              key={run.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-canvas/60 p-3.5"
            >
              <div>
                <p className="font-semibold text-txt-primary">
                  {run.id} — {run.revisionLabel}
                </p>
                <p className="text-[11px] text-txt-muted">{run.executedAt}</p>
              </div>
              <div className="flex gap-3 font-mono text-[11px]">
                <span className="text-emerald-400">{run.passedCount} PASS</span>
                <span className="text-red-400">{run.failedCount} FAIL</span>
                <span className="text-amber-400">{run.suspectedCount} SUSPECTED</span>
                <span className="text-txt-secondary">{run.unknownCount} UNKNOWN</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
