import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileCode2, GitBranch, Search, Wrench } from 'lucide-react';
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

  const projectFiles = useMemo(() => {
    const matched = firmwareArtifacts.filter((f) => f.projectId === activeProject.id);
    return matched.length > 0 ? matched : firmwareArtifacts.slice(0, 1);
  }, [firmwareArtifacts, activeProject.id]);

  const usingFallbackDemo = !firmwareArtifacts.some((f) => f.projectId === activeProject.id);

  const [selectedFileId, setSelectedFileId] = useState<string>(projectFiles[0].id);
  const [severityFilter, setSeverityFilter] = useState<'ALL' | SeverityLevel>('ALL');
  const [findingQuery, setFindingQuery] = useState('');
  const [highlightLine, setHighlightLine] = useState<number | undefined>(24);

  const activeFile =
    projectFiles.find((f) => f.id === selectedFileId) ?? projectFiles[0];

  const projectFindings = useMemo(() => {
    const base = findings.filter((f) => f.projectId === activeProject.id);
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
  }, [findings, activeProject.id, severityFilter, findingQuery]);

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
          { label: activeProject.name, to: `/projects/${activeProject.id}` },
          { label: 'Firmware Analysis Workspace' },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-txt-primary">Firmware Analysis Workspace</h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Sample embedded C/C++ inspector with Monaco Editor and linked cross-domain findings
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
        {/* File Explorer */}
        <Card className="xl:col-span-3">
          <CardHeader>
            <CardTitle>Sample File Explorer</CardTitle>
          </CardHeader>
          <CardContent className="p-3 space-y-1">
            {projectFiles.map((file) => {
              const selected = file.id === activeFile.id;
              return (
                <button
                  key={file.id}
                  type="button"
                  onClick={() => {
                    setSelectedFileId(file.id);
                    setHighlightLine(1);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    selected
                      ? 'border border-blue-500/40 bg-accent-blue/15 text-accent-cyan'
                      : 'text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono font-medium">{file.fileName}</p>
                    <p className="truncate text-[10px] text-txt-muted">{file.path}</p>
                  </div>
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
                Read-only demonstration viewer • Line {highlightLine ?? 1}
              </p>
            </div>
            <span className="rounded bg-surface-elevated px-2 py-0.5 font-mono text-[10px] text-accent-cyan">
              DEMO SOURCE
            </span>
          </CardHeader>
          <CardContent className="p-3">
            <CodeEditorPanel
              value={activeFile.content}
              language="c"
              fontSize={editorFontSize}
              highlightLine={highlightLine}
              height="470px"
            />
          </CardContent>
        </Card>

        {/* Findings & Explanations */}
        <Card className="xl:col-span-4">
          <CardHeader>
            <CardTitle>Demonstration Findings ({projectFindings.length})</CardTitle>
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
                  className="h-8 w-full rounded-lg border border-border-subtle bg-canvas pl-8 pr-2.5 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by severity"
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as 'ALL' | SeverityLevel)}
                className="h-8 rounded-lg border border-border-subtle bg-canvas px-2 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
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
                      className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                        selected
                          ? 'border-cyan-400/60 bg-accent-blue/15'
                          : 'border-border-subtle bg-surface-elevated/60 hover:border-border-strong'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-accent-cyan">
                          {f.id}
                        </span>
                        <SeverityBadge severity={f.severity} />
                        <EpistemicBadge state={f.epistemicState} />
                      </div>
                      <p className="mt-1 text-xs font-medium text-txt-primary">{f.title}</p>
                      {f.filePath && (
                        <p className="mt-0.5 font-mono text-[10px] text-txt-muted">
                          {f.filePath}:{f.lineNumber}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {activeFinding && (
              <div className="rounded-lg border border-border-strong bg-canvas/80 p-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-txt-primary">Finding Explanation</span>
                  <span className="font-mono text-[10px] text-txt-muted">
                    {activeFinding.ruleId}
                  </span>
                </div>
                <p className="leading-relaxed text-txt-secondary">{activeFinding.explanation}</p>
                <p className="text-[11px] text-accent-cyan">
                  Recommended: {activeFinding.recommendedAction}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
