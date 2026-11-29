import React from 'react';
import { Download, Printer, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge, SeverityBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { downloadCsvFile } from '@/lib/utils';
import { useSemiconStore } from '@/state/SemiconStore';

export const ReportsPage: React.FC = () => {
  const {
    activeProject,
    activeMcu,
    findings,
    connections,
    corrections,
    verificationHistory,
    addToast,
  } = useSemiconStore();

  const activeProjId = activeProject?.id ?? 'proj-stm32-hub';
  const activeProjName = activeProject?.name ?? 'Demo Reference Project';
  const matchedFindings = findings.filter((f) => f.projectId === activeProjId);
  const projFindings =
    matchedFindings.length > 0 ? matchedFindings : findings.filter((f) => f.projectId === 'proj-stm32-hub');
  const matchedConns = connections.filter((c) => c.projectId === activeProjId);
  const projConns =
    matchedConns.length > 0 ? matchedConns : connections.filter((c) => c.projectId === 'proj-stm32-hub');
  const matchedCorr = corrections.filter((c) => c.projectId === activeProjId);
  const projCorrections = matchedCorr.length > 0 ? matchedCorr : corrections;
  const matchedRuns = verificationHistory.filter((r) => r.projectId === activeProjId);
  const projRuns = matchedRuns.length > 0 ? matchedRuns : verificationHistory;

  const handleExportCsv = () => {
    const rows: string[][] = [
      [
        'DemoNotice',
        'Project',
        'MCU',
        'FindingID',
        'RuleID',
        'Severity',
        'EpistemicState',
        'FileOrPin',
        'Title',
        'SoftwareVerifiable',
      ],
      ...projFindings.map((f) => [
        'PHASE_01_02_DEMO_PREVIEW',
        activeProjName,
        activeMcu.partNumber,
        f.id,
        f.ruleId,
        f.severity,
        f.epistemicState,
        f.filePath ? `${f.filePath}:${f.lineNumber ?? 1}` : f.mcuPin ?? 'N/A',
        f.title,
        String(f.softwareVerifiable),
      ]),
    ];
    downloadCsvFile(`semiconai-demo-report-${activeProjId}.csv`, rows);
    addToast({
      title: 'CSV Demonstration Report Exported',
      description: 'Downloaded findings summary tagged clearly as DEMO_PREVIEW.',
      variant: 'success',
    });
  };

  const handlePrintPdf = () => {
    window.print();
    addToast({
      title: 'Print / PDF Export Triggered',
      description: 'Use browser Save as PDF to archive the formatted engineering report.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-5">
      <div className="no-print space-y-5">
        <Breadcrumbs
          items={[
            { label: 'Dashboard', to: '/' },
            {
              label: activeProjName,
              to: activeProject ? `/projects/${activeProject.id}` : '/projects',
            },
            { label: 'Engineering Reports' },
          ]}
        />
        <ProjectWorkflowBar />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-txt-primary">
            Engineering Verification Report
          </h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Technical firmware ↔ hardware audit report (Demonstration Data)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <Button
            variant="secondary"
            size="sm"
            icon={<Download className="h-3.5 w-3.5" />}
            onClick={handleExportCsv}
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Printer className="h-3.5 w-3.5" />}
            onClick={handlePrintPdf}
          >
            Export PDF / Print
          </Button>
        </div>
      </div>

      <DemoNoticeBanner
        title="Report Based on Phase 01 Demonstration Data"
        description="Every finding, connection row, and correction proposal in this report originates from Phase 01 demonstration fixtures."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project &amp; Silicon Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <p>
              <strong className="text-txt-primary">Project:</strong> {activeProjName}
            </p>
            <p>
              <strong className="text-txt-primary">Board / Rail:</strong>{' '}
              {activeProject?.boardName ?? 'Custom Carrier'} ({activeProject?.nominalRailV ?? '3.3V'})
            </p>
            <p>
              <strong className="text-txt-primary">Target MCU:</strong>{' '}
              <span className="font-mono text-accent-cyan">{activeMcu.partNumber}</span> (
              {activeMcu.manufacturer}, {activeMcu.packageType})
            </p>
            <p>
              <strong className="text-txt-primary">Datasheet Basis:</strong> {activeMcu.datasheetRef}
            </p>
          </CardContent>
        </Card>

        <Card className="border-amber-500/35">
          <CardHeader>
            <CardTitle>Software-Only Scope Disclaimer</CardTitle>
          </CardHeader>
          <CardContent className="flex items-start gap-2.5 text-xs text-amber-200">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <p className="leading-relaxed">
              SemiconAI evaluates digital firmware, MCU capabilities, schematic netlists, and board
              photographs. It does not measure physical rail voltage, current draw, trace continuity,
              solder integrity, or signal integrity on live hardware.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Firmware &amp; Cross-Domain Findings ({projFindings.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {projFindings.map((f) => (
            <div
              key={f.id}
              className="rounded-xl border border-border-subtle bg-surface-elevated/55 p-3.5 space-y-1.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-accent-cyan">{f.id}</span>
                <SeverityBadge severity={f.severity} />
                <EpistemicBadge state={f.epistemicState} />
                <span className="font-mono text-[10px] text-txt-muted">
                  Evidence: {f.evidenceNodeIds.join(', ') || 'Demo Inline'}
                </span>
              </div>
              <p className="font-semibold text-txt-primary">{f.title}</p>
              <p className="text-txt-secondary leading-relaxed">{f.explanation}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Connection Verification Summary ({projConns.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {projConns.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-canvas/70 p-2.5"
              >
                <span className="font-mono text-txt-primary">
                  {c.mcuPin} → {c.externalComponent}.{c.externalPin} ({c.netName})
                </span>
                <EpistemicBadge state={c.state} />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Correction Proposals &amp; Verification History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {projCorrections.map((p) => (
              <div key={p.id} className="rounded-lg border border-border-subtle bg-canvas/70 p-2.5">
                <span className="font-mono text-accent-cyan">{p.id}</span> — {p.title}{' '}
                <span className="text-txt-muted">({p.approvalStatus})</span>
              </div>
            ))}
            {projRuns.map((r) => (
              <div key={r.id} className="rounded-lg border border-border-subtle bg-surface-elevated p-2.5">
                <strong>{r.revisionLabel}:</strong> {r.passedCount} passed, {r.failedCount} failed,{' '}
                {r.suspectedCount} suspected, {r.unknownCount} unknown ({r.executedAt})
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
