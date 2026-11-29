import React, { useMemo, useState } from 'react';
import {
  Background,
  Controls,
  Handle,
  MiniMap,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import { GitBranch } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { EmptyState } from '@/components/ui/States';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';
import type { EpistemicState, EvidenceNode, EvidenceNodeCategory } from '@/types/semiconai';

const CATEGORY_LABELS: Record<EvidenceNodeCategory, { label: string; border: string }> = {
  firmware_config: { label: 'Firmware Config', border: 'border-cyan-400/60' },
  mcu_pin: { label: 'MCU Pin', border: 'border-blue-400/60' },
  peripheral: { label: 'Peripheral', border: 'border-indigo-400/60' },
  schematic_net: { label: 'Schematic Net', border: 'border-emerald-400/60' },
  hardware_observation: { label: 'HW Observation', border: 'border-amber-400/60' },
  datasheet_evidence: { label: 'Datasheet Evidence', border: 'border-teal-400/60' },
  user_confirmation: { label: 'User Confirmation', border: 'border-violet-400/60' },
  engineering_finding: { label: 'Engineering Finding', border: 'border-red-400/70' },
};

const EvidenceFlowNode: React.FC<NodeProps> = ({ data, selected }) => {
  const nodeData = data as { ev: EvidenceNode };
  const ev = nodeData.ev;
  const meta = CATEGORY_LABELS[ev.category];
  return (
    <div
      className={`min-w-[215px] rounded-xl border bg-surface-elevated px-3 py-2.5 shadow-lg transition-shadow ${
        meta.border
      } ${selected ? 'ring-2 ring-accent-cyan' : ''}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-accent-cyan" />
      <div className="flex items-center justify-between gap-2 text-[10px]">
        <span className="font-semibold uppercase tracking-wider text-txt-muted">
          {meta.label}
        </span>
        <EpistemicBadge state={ev.state} />
      </div>
      <p className="mt-1.5 text-xs font-semibold text-txt-primary">{ev.label}</p>
      <p className="mt-0.5 font-mono text-[10px] text-txt-secondary">{ev.subtitle}</p>
      <Handle type="source" position={Position.Right} className="!bg-accent-cyan" />
    </div>
  );
};

const NODE_TYPES = { evidenceNode: EvidenceFlowNode };

export const EvidenceGraphPage: React.FC = () => {
  const { activeProject, evidenceNodes, evidenceEdges } = useSemiconStore();

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | EvidenceNodeCategory>('ALL');
  const [stateFilter, setStateFilter] = useState<'ALL' | EpistemicState>('ALL');

  const projectNodes = useMemo(() => {
    const base = evidenceNodes.filter((n) => n.projectId === activeProject.id);
    const sourceNodes = base.length > 0 ? base : evidenceNodes;
    return sourceNodes.filter((n) => {
      if (categoryFilter !== 'ALL' && n.category !== categoryFilter) return false;
      if (stateFilter !== 'ALL' && n.state !== stateFilter) return false;
      return true;
    });
  }, [evidenceNodes, activeProject.id, categoryFilter, stateFilter]);

  const [selectedNodeId, setSelectedNodeId] = useState<string>(projectNodes[0]?.id ?? '');

  const visibleIds = new Set(projectNodes.map((n) => n.id));
  const rfNodes: Node[] = useMemo(
    () =>
      projectNodes.map((n) => ({
        id: n.id,
        type: 'evidenceNode',
        position: n.position,
        data: { ev: n },
      })),
    [projectNodes]
  );

  const rfEdges: Edge[] = useMemo(
    () =>
      evidenceEdges
        .filter((e) => visibleIds.has(e.sourceId) && visibleIds.has(e.targetId))
        .map((e) => ({
          id: e.id,
          source: e.sourceId,
          target: e.targetId,
          label: e.label,
          animated: e.relationship === 'CONTRADICTS',
          style: {
            stroke: e.relationship === 'CONTRADICTS' ? '#EF4444' : '#00D1FF',
            strokeWidth: 1.8,
          },
          labelStyle: { fill: '#F1F5F9', fontSize: 10, fontFamily: 'JetBrains Mono' },
          labelBgStyle: { fill: '#0B1221', fillOpacity: 0.9 },
        })),
    [evidenceEdges, visibleIds]
  );

  const selectedNode =
    projectNodes.find((n) => n.id === selectedNodeId) ?? projectNodes[0];

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: activeProject.name, to: `/projects/${activeProject.id}` },
          { label: 'Engineering Evidence Graph' },
        ]}
      />

      <ProjectWorkflowBar />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-txt-primary">Engineering Evidence Graph</h1>
          <p className="mt-0.5 text-xs text-txt-secondary">
            Interactive provenance graph correlating firmware, MCU pins, peripherals, schematics, photos, and findings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter graph by node type"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | EvidenceNodeCategory)}
            className="h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs text-txt-primary"
          >
            <option value="ALL">All 8 Node Types</option>
            {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter graph by epistemic state"
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value as 'ALL' | EpistemicState)}
            className="h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs text-txt-primary"
          >
            <option value="ALL">All States</option>
            <option value="VERIFIED">VERIFIED</option>
            <option value="SUSPECTED">SUSPECTED</option>
            <option value="USER_CONFIRMED">USER CONFIRMED</option>
            <option value="UNKNOWN">UNKNOWN</option>
          </select>
        </div>
      </div>

      <DemoNoticeBanner description="Displaying labelled Phase 01 demonstration Evidence Graph nodes and relationships. Live graph persistence and rule propagation connect in Phase 06 & Phase 09." />

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-accent-cyan" />
              Interactive Provenance Canvas ({rfNodes.length} nodes / {rfEdges.length} edges)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-3">
            {rfNodes.length === 0 ? (
              <EmptyState
                title="No Evidence Nodes Match Filter"
                description="Reset node type or epistemic state filters to view the full demonstration Evidence Graph."
                actionLabel="Reset Filters"
                onAction={() => {
                  setCategoryFilter('ALL');
                  setStateFilter('ALL');
                }}
              />
            ) : (
              <div className="h-[520px] w-full overflow-hidden rounded-lg border border-border-subtle bg-canvas">
                <ReactFlow
                  nodes={rfNodes}
                  edges={rfEdges}
                  nodeTypes={NODE_TYPES}
                  fitView
                  onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                >
                  <Background color="#1E2D4A" gap={20} />
                  <Controls />
                  <MiniMap
                    nodeColor={() => '#2563EB'}
                    maskColor="rgba(6, 10, 19, 0.75)"
                  />
                </ReactFlow>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Selected Node Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {selectedNode ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-accent-cyan">{selectedNode.id}</span>
                    <EpistemicBadge state={selectedNode.state} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-txt-primary">{selectedNode.label}</p>
                    <p className="text-txt-secondary">{selectedNode.subtitle}</p>
                  </div>
                  <div className="rounded-lg border border-border-subtle bg-surface-elevated p-3 space-y-1.5">
                    <p>
                      <span className="text-txt-muted">Source Artifact:</span>{' '}
                      <span className="font-mono text-txt-primary">{selectedNode.sourceArtifact}</span>
                    </p>
                    <p>
                      <span className="text-txt-muted">Locator:</span>{' '}
                      <span className="font-mono text-txt-primary">{selectedNode.sourceLocation}</span>
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-txt-muted">
                      Structured Attributes
                    </p>
                    {Object.entries(selectedNode.details).map(([k, v]) => (
                      <div
                        key={k}
                        className="flex justify-between gap-2 rounded border border-border-subtle bg-canvas px-2.5 py-1.5"
                      >
                        <span className="text-txt-muted">{k}</span>
                        <span className="font-mono text-right text-txt-primary">{v}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-txt-secondary">Click any node in the graph to inspect details.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>8-Node Type Legend</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2 text-[11px]">
              {Object.entries(CATEGORY_LABELS).map(([k, meta]) => (
                <div
                  key={k}
                  className={`rounded-md border bg-surface-elevated px-2.5 py-1.5 font-medium text-txt-primary ${meta.border}`}
                >
                  {meta.label}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
