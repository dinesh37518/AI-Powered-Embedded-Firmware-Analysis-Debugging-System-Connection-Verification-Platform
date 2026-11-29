import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bot, ExternalLink, Send, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useSemiconStore } from '@/state/SemiconStore';

const SUGGESTED_QUESTIONS = [
  'Why does FND-001 flag PA9 / USART1?',
  'Explain the I2C pull-up warning on PB6/PB7',
  'Can SemiconAI verify physical voltage or continuity?',
];

export const AiAssistantDrawer: React.FC = () => {
  const {
    assistantOpen,
    setAssistantOpen,
    assistantMessages,
    sendAssistantPrompt,
    activeProject,
    activeMcu,
  } = useSemiconStore();
  const [draft, setDraft] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  if (!assistantOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendAssistantPrompt(draft, location.pathname);
    setDraft('');
  };

  return (
    <aside
      aria-label="Persistent AI Engineering Assistant"
      className="fixed inset-y-0 right-0 z-40 flex w-[340px] max-w-[92vw] flex-col border-l border-border-subtle bg-surface shadow-2xl xl:static xl:z-auto xl:shadow-none no-print"
    >
      <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-500/15 text-accent-cyan">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-txt-primary">AI Engineering Assistant</h2>
            <p className="text-[10px] text-amber-300">
              Demo Mode • Gemini Backend Not Connected
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAssistantOpen(false)}
          aria-label="Close AI Assistant"
          className="rounded-md p-1 text-txt-secondary hover:bg-surface-elevated hover:text-txt-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-border-subtle bg-surface-elevated/60 px-4 py-2 text-[11px]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium text-txt-primary">{activeProject.name}</span>
          <span className="shrink-0 font-mono text-accent-cyan">{activeMcu.partNumber}</span>
        </div>
        <p className="mt-0.5 truncate text-[10px] text-txt-muted">
          Route: <span className="font-mono">{location.pathname}</span>
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
        {assistantMessages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl border p-3 text-xs leading-relaxed ${
              msg.role === 'user'
                ? 'ml-5 border-blue-500/40 bg-accent-blue/15 text-txt-primary'
                : 'mr-2 border-border-subtle bg-surface-elevated text-txt-secondary'
            }`}
          >
            <div className="mb-1 flex items-center justify-between text-[10px] text-txt-muted">
              <span className="font-semibold uppercase tracking-wider">
                {msg.role === 'user' ? 'Engineer' : 'SemiconAI (Demo)'}
              </span>
              <span>{msg.timestamp}</span>
            </div>
            <p className="text-txt-primary/95">{msg.content}</p>
            {msg.evidenceRefs && msg.evidenceRefs.length > 0 && (
              <div className="mt-2.5 border-t border-border-subtle pt-2">
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-txt-muted">
                  Evidence References
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {msg.evidenceRefs.map((ref) => (
                    <button
                      key={ref.id}
                      type="button"
                      onClick={() => navigate(ref.targetRoute)}
                      className="inline-flex items-center gap-1 rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-accent-cyan hover:bg-cyan-500/20"
                    >
                      <span>{ref.label}</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="border-t border-border-subtle p-3 space-y-2.5 bg-surface-elevated/40">
        <div>
          <p className="mb-1.5 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-txt-muted">
            <Sparkles className="h-3 w-3 text-accent-cyan" /> Suggested Demo Queries
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendAssistantPrompt(q, location.pathname)}
                className="rounded-md border border-border-subtle bg-surface px-2 py-1 text-left text-[11px] text-txt-secondary hover:border-cyan-500/40 hover:text-txt-primary"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about pins, evidence, or scope..."
            aria-label="Ask AI Engineering Assistant"
            className="h-9 flex-1 rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary placeholder:text-txt-muted focus:border-accent-cyan focus:outline-none"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            aria-label="Send message"
            icon={<Send className="h-3.5 w-3.5" />}
          >
            Send
          </Button>
        </form>
      </div>
    </aside>
  );
};
