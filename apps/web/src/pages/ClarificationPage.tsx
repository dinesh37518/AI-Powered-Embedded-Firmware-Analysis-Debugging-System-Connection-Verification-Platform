import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, MessageSquareCode } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';

export const ClarificationPage: React.FC = () => {
  const { activeProject, clarifications, findings, answerClarification } = useSemiconStore();

  const items = clarifications.filter((c) => c.projectId === (activeProject?.id ?? ''));
  const displayItems = items.length > 0 ? items : clarifications;

  const [selectedId, setSelectedId] = useState(displayItems[0]?.id ?? '');
  const activeQ = displayItems.find((q) => q.id === selectedId) ?? displayItems[0];

  const [selectedOption, setSelectedOption] = useState(activeQ?.options[0] ?? '');
  const [notes, setNotes] = useState('');

  const linkedFinding = findings.find((f) => f.id === activeQ?.findingId);

  const handleConfirm = (markUnknown: boolean) => {
    if (!activeQ) return;
    answerClarification(
      activeQ.id,
      markUnknown ? 'Cannot verify in software' : selectedOption || activeQ.options[0],
      notes,
      markUnknown
    );
    setNotes('');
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
          { label: 'AI Clarification Workspace' },
        ]}
      />

      <ProjectWorkflowBar />

      <div>
        <h1 className="text-xl font-bold tracking-tight text-txt-primary">
          AI Clarification Workspace
        </h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Targeted human-in-the-loop engineering questions when missing or occluded evidence prevents certainty
        </p>
      </div>

      <DemoNoticeBanner description="Clarification items and confirmation transitions use Phase 01 demonstration content. Live Gemini question generation and re-evaluation connect in Phase 10." />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Question Queue &amp; History</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 p-3">
              {displayItems.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(q.id);
                    setSelectedOption(q.options[0] ?? '');
                  }}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition-all duration-150 ${
                    q.id === activeQ?.id
                      ? 'border-cyan-400/60 bg-accent-blue/16 shadow-accent'
                      : 'border-border-subtle bg-canvas/55 hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-accent-cyan">{q.id}</span>
                    <EpistemicBadge
                      state={
                        q.status === 'USER_CONFIRMED'
                          ? 'USER_CONFIRMED'
                          : q.status === 'MARKED_UNKNOWN'
                          ? 'UNKNOWN'
                          : 'SUSPECTED'
                      }
                    />
                  </div>
                  <p className="mt-1.5 font-medium text-txt-primary">{q.title}</p>
                  {q.answeredAt && (
                    <p className="mt-1 text-[11px] text-emerald-300">
                      Answered ({q.answeredAt}): {q.selectedAnswer}
                    </p>
                  )}
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 xl:col-span-8">
          {activeQ && (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <MessageSquareCode className="h-4 w-4 text-accent-cyan" />
                  <CardTitle>{activeQ.title}</CardTitle>
                </div>
                <span className="rounded border border-border-subtle bg-canvas px-2 py-0.5 font-mono text-xs text-accent-cyan">
                  Finding: {activeQ.findingId}
                </span>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div className="rounded-xl border border-border-subtle bg-surface-elevated/80 p-4">
                  <p className="text-sm font-medium leading-relaxed text-txt-primary">
                    {activeQ.question}
                  </p>
                  <p className="mt-2.5 text-amber-300">
                    <strong>Missing Information:</strong> {activeQ.missingInformation}
                  </p>
                </div>

                {linkedFinding && (
                  <div className="rounded-xl border border-border-subtle bg-canvas/70 p-3.5 space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-txt-muted">
                      Finding Under Investigation
                    </p>
                    <p className="font-semibold text-txt-primary">{linkedFinding.title}</p>
                    <p className="leading-relaxed text-txt-secondary">{linkedFinding.explanation}</p>
                  </div>
                )}

                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-txt-muted">
                    Supporting Evidence Context
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeQ.evidenceContext.map((ctx) => (
                      <span
                        key={ctx}
                        className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] text-accent-cyan"
                      >
                        {ctx}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="font-semibold text-txt-primary">Select Confirmation Option</p>
                  {activeQ.options.map((opt) => (
                    <label
                      key={opt}
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 transition-all duration-150 ${
                        selectedOption === opt
                          ? 'border-cyan-400 bg-accent-blue/16 shadow-accent'
                          : 'border-border-subtle bg-canvas/55 hover:border-border-strong'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`clarify-${activeQ.id}`}
                        checked={selectedOption === opt}
                        onChange={() => setSelectedOption(opt)}
                        className="accent-cyan-400"
                      />
                      <span className="text-txt-primary">{opt}</span>
                    </label>
                  ))}
                </div>

                <div>
                  <label htmlFor="clarify-notes" className="block font-medium text-txt-secondary">
                    Engineer Notes (Optional)
                  </label>
                  <textarea
                    id="clarify-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Record pin number, resistor value, or bench verification context..."
                    className="semicon-textarea mt-1.5"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<HelpCircle className="h-3.5 w-3.5" />}
                    onClick={() => handleConfirm(true)}
                  >
                    Mark Unknown (Bench Check)
                  </Button>
                  <Button
                    variant="cyan"
                    size="sm"
                    icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    onClick={() => handleConfirm(false)}
                  >
                    Confirm Response (Demo)
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
