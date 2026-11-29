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
      className="fixed inset-y-0 right-0 z-40 flex w-[350px] max-w-[92vw] flex-col border-l border-border-subtle bg-surface shadow-elevated xl:static xl:z-auto xl:shadow-none no-print"
    >
      <div className="flex items-center justify-between border-b border-border-subtle bg-surface-elevated/45 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/35 bg-gradient-to-br from-[#1769E0]/30 to-[#00D5FF]/15 text-accent-cyan">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-xs font-semibold text-txt-primary">AI Engineering Assistant</h2>
            <p className="text-[10px] font-medium text-amber-300">
              Demo Mode • Gemini Backend Not Connected
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAssistantOpen(false)}
          aria-label="Close AI Assistant"
          className="rounded-lg p-1 text-txt-secondary transition-colors hover:bg-surface-hover hover:text-txt-primary"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="border-b border-border-subtle bg-canvas/70 px-4 py-2.5 text-[11px]">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium text-txt-primary">
            {activeProject?.name ?? 'No Active Project Selected'}
          </span>
          <span className="shrink-0 rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-accent-cyan">
            {activeMcu.partNumber}
          </span>
        </div>
        <p className="mt-1 truncate text-[10px] text-txt-muted">
          Screen Context: <span className="font-mono text-txt-secondary">{location.pathname}</span>
        </p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
        {assistantMessages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-xl border p-3 text-xs leading-relaxed shadow-sm ${
              msg.role === 'user'
                ? 'ml-5 border-blue-400/40 bg-accent-blue/16 text-txt-primary'
                : 'mr-1.5 border-border-subtle bg-surface-elevated/85 text-txt-secondary'
            }`}
          >
            <div className="mb-1.5 flex items-center justify-between text-[10px] text-txt-muted">
              <span className="font-semibold uppercase tracking-wider text-txt-secondary">
                {msg.role === 'user' ? 'Architect' : 'SemiconAI (Demo)'}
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
                      className="inline-flex items-center gap-1 rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-accent-cyan transition-colors hover:bg-cyan-500/20"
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

      <div className="border-t border-border-subtle bg-surface-elevated/45 p-3 space-y-2.5">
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
                className="rounded-lg border border-border-subtle bg-canvas/80 px-2.5 py-1 text-left text-[11px] text-txt-secondary transition-colors hover:border-cyan-400/45 hover:text-txt-primary"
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
            className="semicon-input flex-1"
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
