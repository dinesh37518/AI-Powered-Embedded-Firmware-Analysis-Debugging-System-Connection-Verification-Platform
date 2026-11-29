import React, { useState } from 'react';
import { Maximize2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge, SeverityBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';

export const SchematicsPage: React.FC = () => {
  const { activeProject, schematics, findings } = useSemiconStore();
  const activeSchematic =
    schematics.find((s) => s.projectId === activeProject.id) ?? schematics[0];

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });
  const [selectedComp, setSelectedComp] = useState(activeSchematic.components[0]);
  const [showNetLabels, setShowNetLabels] = useState(true);

  const schFindings = findings.filter(
    (f) => f.projectId === activeProject.id && (f.netName || f.category === 'CROSS_DOMAIN')
  );

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: activeProject.name, to: `/projects/${activeProject.id}` },
          { label: 'Schematic Inspection' },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-txt-primary">Schematic Inspection</h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Interactive schematic canvas with zoom, pan, component metadata, and netlist preview
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowNetLabels((v) => !v)}
          >
            {showNetLabels ? 'Hide Net Labels' : 'Show Net Labels'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Zoom out schematic"
            icon={<ZoomOut className="h-3.5 w-3.5" />}
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
          >
            Out
          </Button>
          <Button
            variant="secondary"
            size="sm"
            aria-label="Zoom in schematic"
            icon={<ZoomIn className="h-3.5 w-3.5" />}
            onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.15).toFixed(2)))}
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

      <DemoNoticeBanner
        title="Phase 01 Preview Viewer (No Live Connectivity Verification Claimed)"
        description="Displaying sample schematic fixture sensor_hub_revB.kicad_sch. Automated KiCad S-expression, PDF/SVG, and raster OCR schematic extraction pipelines connect in Phase 07."
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle className="font-mono">{activeSchematic.fileName}</CardTitle>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-accent-cyan">
              <Maximize2 className="h-3.5 w-3.5" />
              {Math.round(zoom * 100)}%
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
              <svg
                viewBox="0 0 620 340"
                className="h-full w-full"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
              >
                <defs>
                  <pattern id="sch-grid" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#122038" strokeWidth="0.7" />
                  </pattern>
                </defs>
                <rect width="620" height="340" fill="url(#sch-grid)" />

                {/* Schematic wires */}
                <path d="M 250 105 L 375 82" stroke="#EF4444" strokeWidth="2" />
                <path d="M 250 128 L 375 106" stroke="#3B82F6" strokeWidth="2" />
                <path d="M 250 205 L 375 202" stroke="#F59E0B" strokeWidth="2" />
                <path d="M 250 225 L 375 224" stroke="#F59E0B" strokeWidth="2" />

                {showNetLabels && (
                  <g fontFamily="monospace" fontSize="10">
                    <text x="305" y="84" fill="#FCA5A5">USB_UART_TX</text>
                    <text x="305" y="128" fill="#93C5FD">USB_UART_RX</text>
                    <text x="305" y="196" fill="#FCD34D">I2C1_SCL (No PU)</text>
                    <text x="305" y="238" fill="#FCD34D">I2C1_SDA (No PU)</text>
                  </g>
                )}

                {activeSchematic.components.map((comp) => {
                  const isSelected = comp.designator === selectedComp.designator;
                  return (
                    <g
                      key={comp.designator}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedComp(comp);
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={comp.x}
                        y={comp.y}
                        width={comp.width}
                        height={comp.height}
                        rx="6"
                        fill="#0B1221"
                        stroke={isSelected ? '#00D1FF' : '#3B82F6'}
                        strokeWidth={isSelected ? 2.2 : 1.3}
                      />
                      <text
                        x={comp.x + 10}
                        y={comp.y + 20}
                        fill="#00D1FF"
                        fontSize="11"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {comp.designator}: {comp.partName}
                      </text>
                      {comp.pins.map((p, idx) => (
                        <text
                          key={`${comp.designator}-${p.pinNumber}`}
                          x={comp.x + 12}
                          y={comp.y + 42 + idx * 24}
                          fill="#CBD5E1"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          [{p.pinNumber}] {p.pinName} → {p.netName}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </svg>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Component &amp; Net Inspector</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3">
                <p className="font-mono font-bold text-accent-cyan">
                  {selectedComp.designator} — {selectedComp.partName}
                </p>
                <p className="mt-1 text-txt-secondary">
                  Nominal Rail: <span className="text-txt-primary">{selectedComp.nominalRailV}</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-semibold text-txt-secondary uppercase text-[10px]">
                  Pins &amp; Connected Nets
                </p>
                {selectedComp.pins.map((p) => (
                  <div
                    key={p.pinNumber}
                    className="flex items-center justify-between rounded border border-border-subtle bg-canvas px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    <span className="text-txt-primary">
                      #{p.pinNumber} {p.pinName}
                    </span>
                    <span className="text-accent-cyan">{p.netName}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 pt-2">
                <p className="font-semibold text-txt-secondary uppercase text-[10px]">
                  Extracted Nets (Demo)
                </p>
                {activeSchematic.nets.map((net) => (
                  <div
                    key={net.id}
                    className="flex items-center justify-between rounded border border-border-subtle bg-surface-elevated/60 px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-mono text-txt-primary">{net.name}</span>
                    <EpistemicBadge state={net.state} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Related Findings (Demo)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs">
              {schFindings.map((f) => (
                <div
                  key={f.id}
                  className="rounded-lg border border-border-subtle bg-surface-elevated/60 p-2.5 space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-semibold text-accent-cyan">{f.id}</span>
                    <SeverityBadge severity={f.severity} />
                  </div>
                  <p className="text-txt-primary">{f.title}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
