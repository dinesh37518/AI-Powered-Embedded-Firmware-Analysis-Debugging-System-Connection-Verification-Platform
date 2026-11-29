import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileCode2, GitBranch, Search, Terminal, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge, SeverityBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CodeEditorPanel } from '@/components/ui/CodeEditorPanel';
import { EmptyState } from '@/components/ui/States';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';
import type { SeverityLevel } from '@/types/semiconai';

export const FirmwareWorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const { activeProject, firmwareArtifacts, findings, editorFontSize } = useSemiconStore();

  const activeProjId = activeProject?.id ?? '';
  const projectFiles = useMemo(() => {
    const matched = firmwareArtifacts.filter((f) => f.projectId === activeProjId);
    return matched.length > 0 ? matched : firmwareArtifacts.slice(0, 3);
  }, [firmwareArtifacts, activeProjId]);

  const usingFallbackDemo = !firmwareArtifacts.some((f) => f.projectId === activeProjId);

  const [selectedFileId, setSelectedFileId] = useState<string>(projectFiles[0].id);
  const [severityFilter, setSeverityFilter] = useState<'ALL' | SeverityLevel>('ALL');
  const [findingQuery, setFindingQuery] = useState('');
  const [highlightLine, setHighlightLine] = useState<number | undefined>(24);

  const activeFile =
    projectFiles.find((f) => f.id === selectedFileId) ?? projectFiles[0];

  const projectFindings = useMemo(() => {
    const matched = findings.filter((f) => f.projectId === activeProjId);
    const base = matched.length > 0 ? matched : findings.filter((f) => f.projectId === 'proj-stm32-hub');
    return base.filter((f) => {
      if (severityFilter !== 'ALL' && f.severity !== severityFilter) return false;
      if (!findingQuery.trim()) return true;
      const q = findingQuery.toLowerCase();
      return (
        f.title.toLowerCase().includes(q) ||
        f.explanation.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q)
      );
    });
  }, [findings, activeProjId, severityFilter, findingQuery]);

  const [selectedFindingId, setSelectedFindingId] = useState<string>(
    projectFindings[0]?.id ?? ''
  );

  const activeFinding =
    projectFindings.find((f) => f.id === selectedFindingId) ?? projectFindings[0];

  const handleSelectFinding = (findingId: string) => {
    setSelectedFindingId(findingId);
    const f = findings.find((item) => item.id === findingId);
    if (f?.filePath) {
      const targetFile = projectFiles.find((pf) => pf.path === f.filePath);
      if (targetFile) setSelectedFileId(targetFile.id);
    }
    if (f?.lineNumber) setHighlightLine(f.lineNumber);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          {
            label: activeProject?.name ?? 'Project Workspace',
            to: activeProject ? `/projects/${activeProject.id}` : '/projects',
          },
          { label: 'Firmware Analysis Workspace' },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-txt-primary">
            Firmware Analysis Workspace
          </h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Embedded C/C++ IDE with Monaco syntax highlighting, line diagnostics, and cross-domain finding details
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={<GitBranch className="h-3.5 w-3.5" />}
            onClick={() => navigate('/workspace/evidence-graph')}
          >
            Evidence Graph
          </Button>
          <Button
            variant="cyan"
            size="sm"
            icon={<Wrench className="h-3.5 w-3.5" />}
            onClick={() => navigate('/workspace/corrections')}
          >
            Open Correction Studio
          </Button>
        </div>
      </div>

      <DemoNoticeBanner
        description={
          usingFallbackDemo
            ? 'This newly created project has no parsed firmware yet; showing reference demonstration sample code for UI inspection.'
            : 'Code files and diagnostic findings shown below are illustrative Phase 01 demonstration fixtures (Clang/Cppcheck worker connects in Phase 04).'
        }
      />

      <div className="grid gap-4 xl:grid-cols-12">
        {/* IDE File Explorer */}
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Sample File Explorer</CardTitle>
            <span className="font-mono text-[10px] text-txt-muted">{projectFiles.length} files</span>
          </CardHeader>
          <CardContent className="p-2.5 space-y-1">
            {projectFiles.map((file) => {
              const selected = file.id === activeFile.id;
              const fileIssues = projectFindings.filter(
                (f) => f.filePath === file.path
              ).length;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => {
                    setSelectedFileId(file.id);
                    setHighlightLine(1);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-all duration-150 ${
                    selected
                      ? 'bg-accent-blue/16 text-accent-cyan shadow-[inset_2px_0_0_0_#00D5FF]'
                      : 'text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                    <span className="min-w-0">
                      <span className="block truncate font-mono font-medium">{file.fileName}</span>
                      <span className="block truncate text-[10px] text-txt-muted">{file.path}</span>
                    </span>
                  </span>
                  {fileIssues > 0 && (
                    <span className="shrink-0 rounded border border-amber-500/35 bg-amber-500/10 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                      {fileIssues}
                    </span>
                  )}
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Monaco Code Viewer */}
        <Card className="xl:col-span-5">
          <CardHeader>
            <div className="min-w-0">
              <CardTitle className="truncate font-mono">{activeFile.path}</CardTitle>
              <p className="text-[11px] text-txt-muted">
                Read-only demonstration source • Highlighted line {highlightLine ?? 1}
              </p>
            </div>
            <span className="rounded border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-accent-cyan">
              DEMO SOURCE
            </span>
          </CardHeader>
          <CardContent className="p-3 space-y-2">
            <CodeEditorPanel
              value={activeFile.content}
              language="c"
              fontSize={editorFontSize}
              highlightLine={highlightLine}
              height="455px"
            />
            <div className="flex items-center justify-between rounded-lg border border-border-subtle bg-canvas/80 px-3 py-1.5 font-mono text-[10px] text-txt-muted">
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3 w-3 text-accent-cyan" />
                Embedded C • {activeFile.sha256Preview}
              </span>
              <span>Ln {highlightLine ?? 1} • Read-Only Demo</span>
            </div>
          </CardContent>
        </Card>

        {/* Diagnostics & Finding Details */}
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Diagnostics &amp; Findings ({projectFindings.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 p-3.5">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-txt-muted" />
                <input
                  value={findingQuery}
                  onChange={(e) => setFindingQuery(e.target.value)}
                  placeholder="Filter findings..."
                  aria-label="Filter firmware findings"
                  className="semicon-input h-8 pl-8 pr-2.5"
                />
              </div>
              <select
                aria-label="Filter by severity"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | SeverityLevel)}
                className="semicon-select h-8 px-2"
              >
                <option value="ALL">All</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="INFO">Info</option>
              </select>
            </div>

            {projectFindings.length === 0 ? (
              <EmptyState
                title="No findings match filter"
                description="Clear the severity filter or switch to STM32F401 Sensor Hub for the full cross-domain bug walkthrough."
              />
            ) : (
              <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                {projectFindings.map((f) => {
                  const selected = f.id === activeFinding?.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => handleSelectFinding(f.id)}
                      className={`w-full rounded-xl border p-3 text-left transition-all duration-150 ${
                        selected
                          ? 'border-cyan-400/60 bg-accent-blue/16 shadow-accent'
                          : 'border-border-subtle bg-canvas/55 hover:border-border-strong'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-accent-cyan">
                          {f.id}
                        </span>
                        <SeverityBadge severity={f.severity} />
                        <EpistemicBadge state={f.epistemicState} />
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-txt-primary">{f.title}</p>
                      {f.filePath && (
                        <p className="mt-1 font-mono text-[10px] text-txt-muted">
                          {f.filePath}:{f.lineNumber}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {activeFinding && (
              <div className="rounded-xl border border-border-strong bg-canvas/85 p-3.5 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-txt-primary">Finding Explanation</span>
                  <span className="font-mono text-[10px] text-accent-cyan">
                    {activeFinding.ruleId}
                  </span>
                </div>
                <p className="leading-relaxed text-txt-secondary">{activeFinding.explanation}</p>
                <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/8 p-2.5 text-[11px] text-accent-cyan">
                  <strong>Recommended:</strong> {activeFinding.recommendedAction}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
