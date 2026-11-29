import React from 'react';
import { RotateCcw, Server } from 'lucide-react';
import { useAuth } from '@/auth/useAuth';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { getIntegrationStatuses } from '@/services/interfaces';
import { useSemiconStore } from '@/state/SemiconStore';

export const SettingsPage: React.FC = () => {
  const { isConfigured } = useAuth();
  const { theme, setTheme, editorFontSize, setEditorFontSize, resetDemoState } =
    useSemiconStore();

  const statuses = getIntegrationStatuses(isConfigured);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/' }, { label: 'Settings' }]} />

      <div>
        <h1 className="text-xl font-bold tracking-tight text-txt-primary">Workspace Settings</h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Configure surface theme, Monaco editor typography, and inspect Phase 02 integration readiness
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Appearance &amp; Code Editor Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 text-xs">
            <div>
              <p className="font-medium text-txt-primary">Dark Semiconductor Surface Variant</p>
              <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
                <Button
                  variant={theme === 'navy' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('navy')}
                >
                  Deep Navy (Default)
                </Button>
                <Button
                  variant={theme === 'obsidian' ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setTheme('obsidian')}
                >
                  High-Contrast Obsidian
                </Button>
              </div>
            </div>

            <div>
              <label htmlFor="editor-font" className="block font-medium text-txt-primary">
                Monaco Editor Font Size:{' '}
                <span className="font-mono text-accent-cyan">{editorFontSize}px</span>
              </label>
              <input
                id="editor-font"
                type="range"
                min={11}
                max={18}
                value={editorFontSize}
                onChange={(e) => setEditorFontSize(Number(e.target.value))}
                className="mt-2 w-full accent-cyan-400"
              />
              <pre
                className="mt-2.5 rounded-lg border border-border-subtle bg-canvas p-3 font-mono text-txt-primary"
                style={{ fontSize: `${editorFontSize}px` }}
              >
                __HAL_RCC_I2C1_CLK_ENABLE();
              </pre>
            </div>

            <div className="border-t border-border-subtle pt-3">
              <Button
                variant="secondary"
                size="sm"
                icon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={resetDemoState}
              >
                Reset Local Demonstration Fixtures
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-accent-cyan" />
              Backend &amp; AI Adapter Readiness (Phase 02)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {statuses.map((svc) => (
              <div
                key={svc.service}
                className="rounded-xl border border-border-subtle bg-canvas/65 p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-txt-primary">{svc.service}</span>
                  <span
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] ${
                      svc.configured
                        ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-300'
                        : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                    }`}
                  >
                    {svc.configured ? 'Connected' : `Not Connected (${svc.phaseTarget})`}
                  </span>
                </div>
                <p className="text-txt-secondary leading-relaxed">{svc.notes}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
