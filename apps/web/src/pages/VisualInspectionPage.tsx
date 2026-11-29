import React, { useRef, useState } from 'react';
import { Camera, RotateCcw, ShieldAlert, UploadCloud, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';

export const VisualInspectionPage: React.FC = () => {
  const { activeProject, hardwareImages, addCustomHardwareImage, addToast } = useSemiconStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const projectImages = hardwareImages.filter((i) => i.projectId === activeProject.id);
  const currentImg = projectImages[0] ?? hardwareImages[0];

  const [selectedBoxId, setSelectedBoxId] = useState<string>(
    currentImg.annotations[0]?.id ?? ''
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  const activeBox =
    currentImg.annotations.find((a) => a.id === selectedBoxId) ?? currentImg.annotations[0];

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      addToast({
        title: 'Unsupported Image Format',
        description: 'Select a PNG, JPG, or WEBP hardware photograph.',
        variant: 'error',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        addCustomHardwareImage(activeProject.id, file.name, reader.result, 'Client Preview');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: activeProject.name, to: `/projects/${activeProject.id}` },
          { label: 'Visual Hardware Inspection' },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-txt-primary">Visual Hardware Inspection</h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Inspect board photographs, visible component labels, annotation overlays, and occlusion zones
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handlePhotoSelect}
          />
          <Button
            variant="cyan"
            size="sm"
            icon={<UploadCloud className="h-3.5 w-3.5" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Preview Local Photo
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<ZoomOut className="h-3.5 w-3.5" />}
            onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
          >
            Out
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<ZoomIn className="h-3.5 w-3.5" />}
            onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.15).toFixed(2)))}
          >
            In
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
          >
            Reset
          </Button>
        </div>
      </div>

      {/* Mandatory Honesty Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-100"
      >
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
        <div>
          <p className="font-semibold text-amber-300">
            Strict Visual Inspection Boundary (Software-Only Platform)
          </p>
          <p className="mt-0.5 leading-relaxed">
            Photographs cannot establish hidden internal PCB traces, underside soldering bridges,
            or measure physical voltage, current, or continuity. Visual observations remain{' '}
            <span className="font-mono font-semibold">SUSPECTED</span> or{' '}
            <span className="font-mono font-semibold">UNKNOWN</span> until corroborated or confirmed.
          </p>
        </div>
      </div>

      <DemoNoticeBanner description="Bounding boxes below illustrate Phase 01 visual uncertainty handling. Automated OpenCV + VLM pipeline connects in Phase 08." />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-mono">
              <Camera className="h-4 w-4 text-accent-cyan" />
              {currentImg.fileName}
            </CardTitle>
            <span className="font-mono text-xs text-txt-muted">
              {currentImg.resolution} • {Math.round(zoom * 100)}%
            </span>
          </CardHeader>
          <CardContent className="p-3">
            <div
              className="relative h-[430px] overflow-hidden rounded-lg border border-border-subtle bg-[#050912] cursor-grab active:cursor-grabbing select-none"
              onMouseDown={(e) => {
                setDragging(true);
                setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
              }}
              onMouseMove={(e) => {
                if (!dragging) return;
                setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
              }}
              onMouseUp={() => setDragging(false)}
              onMouseLeave={() => setDragging(false)}
            >
              <div
                className="relative h-full w-full"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
              >
                {currentImg.previewDataUrl ? (
                  <img
                    src={currentImg.previewDataUrl}
                    alt={currentImg.fileName}
                    className="h-full w-full object-contain pointer-events-none"
                  />
                ) : (
                  <svg viewBox="0 0 800 500" className="h-full w-full">
                    <rect width="800" height="500" fill="#070d19" />
                    <rect x="96" y="80" width="304" height="340" rx="14" fill="#0f1d36" stroke="#3b82f6" strokeWidth="2" />
                    <text x="248" y="130" textAnchor="middle" fill="#f1f5f9" fontSize="16" fontFamily="monospace">
                      DEMO BOARD: NUCLEO-F401RE
                    </text>
                    <rect x="190" y="180" width="110" height="110" rx="8" fill="#172440" stroke="#00d1ff" />
                    <text x="245" y="240" textAnchor="middle" fill="#00d1ff" fontSize="12" fontFamily="monospace">
                      STM32F401RE
                    </text>
                    <rect x="496" y="100" width="208" height="130" rx="10" fill="#11223a" stroke="#10b981" />
                    <text x="600" y="168" textAnchor="middle" fill="#a7f3d0" fontSize="13" fontFamily="monospace">
                      BME280 Breakout
                    </text>
                    <path d="M 380 205 C 430 190, 460 155, 496 155" stroke="#00d1ff" strokeWidth="3" fill="none" />
                    <rect x="464" y="290" width="240" height="140" rx="10" fill="#1e1b2e" stroke="#94a3b8" strokeDasharray="6 4" />
                    <text x="584" y="345" textAnchor="middle" fill="#cbd5e1" fontSize="13" fontFamily="monospace">
                      Occluded Ribbon Cable
                    </text>
                    <text x="584" y="370" textAnchor="middle" fill="#94a3b8" fontSize="11">
                      Buzzer wire hidden near PA0–PA2
                    </text>
                  </svg>
                )}

                {/* Annotation Bounding Boxes */}
                {currentImg.annotations.map((box) => {
                  const selected = box.id === activeBox?.id;
                  const borderColor =
                    box.state === 'UNKNOWN' ? 'border-slate-300 bg-slate-500/15' : 'border-amber-400 bg-amber-500/10';
                  return (
                    <button
                      key={box.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBoxId(box.id);
                      }}
                      style={{
                        left: `${box.xPct}%`,
                        top: `${box.yPct}%`,
                        width: `${box.wPct}%`,
                        height: `${box.hPct}%`,
                      }}
                      className={`absolute rounded border-2 text-left transition-all ${borderColor} ${
                        selected ? 'ring-2 ring-accent-cyan' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span className="inline-block rounded-br bg-canvas/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-txt-primary">
                        {box.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Observation List ({currentImg.annotations.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {currentImg.annotations.map((box) => (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => setSelectedBoxId(box.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    box.id === activeBox?.id
                      ? 'border-cyan-400/60 bg-accent-blue/15'
                      : 'border-border-subtle bg-surface-elevated/60 hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-txt-primary">{box.label}</span>
                    <EpistemicBadge state={box.state} />
                  </div>
                  <p className="mt-1 text-txt-secondary">{box.observationText}</p>
                </button>
              ))}
            </CardContent>
          </Card>

          {activeBox && (
            <Card>
              <CardHeader>
                <CardTitle>Selected Annotation Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-txt-primary">{activeBox.componentName}</span>
                  <EpistemicBadge state={activeBox.state} />
                </div>
                {activeBox.suspectedMcuPin && (
                  <p className="font-mono text-accent-cyan">
                    Suspected Pin: {activeBox.suspectedMcuPin}
                  </p>
                )}
                <p className="text-txt-secondary">{activeBox.observationText}</p>
                {activeBox.occlusionNote && (
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-2.5 text-amber-200">
                    <strong>Uncertainty / Occlusion:</strong> {activeBox.occlusionNote}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
