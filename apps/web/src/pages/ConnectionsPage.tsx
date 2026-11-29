import React, { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DemoNoticeBanner, EpistemicBadge } from '@/components/ui/Badges';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { Tabs } from '@/components/ui/Tabs';
import { ProjectWorkflowBar } from '@/components/layout/ProjectWorkflowBar';
import { useSemiconStore } from '@/state/SemiconStore';
import type { ConnectionMapping } from '@/types/semiconai';

export const ConnectionsPage: React.FC = () => {
  const { activeProject, activeMcu, connections, addConnection, deleteConnection } =
    useSemiconStore();

  const [busFilter, setBusFilter] = useState<'ALL' | 'UART' | 'SPI' | 'I2C' | 'GPIO' | 'ADC'>('ALL');
  const [mcuPin, setMcuPin] = useState(activeMcu.verifiedPins[0]?.pinName ?? 'PA2');
  const [bus, setBus] = useState<'UART' | 'SPI' | 'I2C' | 'GPIO' | 'ADC'>('UART');
  const [fwSignal, setFwSignal] = useState('USART2_TX');
  const [extComp, setExtComp] = useState('CP2102');
  const [extPin, setExtPin] = useState('RXD');
  const [netName, setNetName] = useState('MANUAL_UART_TX');
  const [railV, setRailV] = useState('3.3V');
  const [pullConfig, setPullConfig] = useState<ConnectionMapping['pullConfig']>('NONE');

  const projectConns = useMemo(
    () =>
      connections.filter((c) => {
        if (c.projectId !== activeProject.id) return false;
        if (busFilter !== 'ALL' && c.peripheralBus !== busFilter) return false;
        return true;
      }),
    [connections, activeProject.id, busFilter]
  );

  const conflicts = projectConns.filter((c) => Boolean(c.conflictSummary));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mcuPin.trim() || !extComp.trim() || !netName.trim()) return;
    addConnection({
      projectId: activeProject.id,
      mcuPin: mcuPin.trim(),
      peripheralBus: bus,
      firmwareSignal: fwSignal.trim() || 'GPIO',
      externalComponent: extComp.trim(),
      externalPin: extPin.trim() || 'IO',
      netName: netName.trim(),
      nominalVoltageV: railV,
      pullConfig,
      source: 'MANUAL',
      state: 'USER_CONFIRMED',
      conflictSummary:
        railV === '5.0V' && !activeMcu.verifiedPins.find((p) => p.pinName === mcuPin)?.fiveVoltTolerant
          ? `Demo Preview Hint: ${mcuPin} may not be 5V tolerant (full rules run in Phase 05/09).`
          : undefined,
    });
  };

  const columns: ColumnDef<ConnectionMapping>[] = [
    {
      key: 'pin',
      header: 'MCU Pin',
      render: (c) => <span className="font-mono font-semibold text-accent-cyan">{c.mcuPin}</span>,
    },
    {
      key: 'bus',
      header: 'Bus / Signal',
      render: (c) => (
        <div className="text-xs">
          <span className="font-semibold text-txt-primary">{c.peripheralBus}</span>
          <p className="font-mono text-[11px] text-txt-secondary">{c.firmwareSignal}</p>
        </div>
      ),
    },
    {
      key: 'target',
      header: 'External Endpoint',
      render: (c) => (
        <div className="text-xs">
          <span className="font-medium text-txt-primary">{c.externalComponent}</span>
          <p className="font-mono text-[11px] text-txt-secondary">Pin: {c.externalPin}</p>
        </div>
      ),
    },
    {
      key: 'net',
      header: 'Net & Pull / Rail',
      render: (c) => (
        <div className="text-xs font-mono">
          <span className="text-txt-primary">{c.netName}</span>
          <p className="text-[11px] text-txt-muted">
            {c.nominalVoltageV} • {c.pullConfig}
          </p>
        </div>
      ),
    },
    {
      key: 'state',
      header: 'Epistemic State',
      render: (c) => <EpistemicBadge state={c.state} />,
    },
    {
      key: 'remove',
      header: '',
      render: (c) => (
        <button
          type="button"
          onClick={() => deleteConnection(c.id)}
          aria-label={`Delete connection ${c.netName}`}
          className="rounded p-1 text-txt-muted hover:bg-surface-hover hover:text-red-300"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <Breadcrumbs
        items={[
          { label: 'Dashboard', to: '/' },
          { label: activeProject.name, to: `/projects/${activeProject.id}` },
          { label: 'System Connections' },
        ]}
      />

      <ProjectWorkflowBar />

      <div>
        <h1 className="text-xl font-bold text-txt-primary">System Connection Workspace</h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Inspect pin assignments across UART, SPI, I2C, GPIO, and manually configure system wiring
        </p>
      </div>

      <DemoNoticeBanner description="Connection rows and conflict cards below represent Phase 01 demonstration mappings. Deterministic Connection Checker rules connect in Phase 05." />

      <Tabs
        activeTab={busFilter}
        onChange={(id) => setBusFilter(id as typeof busFilter)}
        tabs={[
          { id: 'ALL', label: 'All Buses' },
          { id: 'UART', label: 'UART' },
          { id: 'SPI', label: 'SPI' },
          { id: 'I2C', label: 'I2C' },
          { id: 'GPIO', label: 'GPIO' },
          { id: 'ADC', label: 'ADC' },
        ]}
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-8">
          <Card>
            <CardHeader>
              <CardTitle>Pin Mapping &amp; Connection Table ({projectConns.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <DataTable
                columns={columns}
                data={projectConns}
                rowKey={(c) => c.id}
                emptyFallback={
                  <p className="py-6 text-center text-xs text-txt-secondary">
                    No connections match this filter. Add a manual connection on the right.
                  </p>
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Schematic Net Preview (Demo Topology)</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <svg
                viewBox="0 0 600 170"
                className="w-full rounded-lg border border-border-subtle bg-canvas p-2"
                role="img"
                aria-label="Demonstration connection topology preview"
              >
                <rect x="20" y="20" width="160" height="130" rx="8" fill="#0B1221" stroke="#00D1FF" strokeWidth="1.5" />
                <text x="100" y="45" textAnchor="middle" fill="#F1F5F9" fontSize="12" fontWeight="bold">
                  {activeMcu.partNumber}
                </text>
                <text x="100" y="75" textAnchor="middle" fill="#00D1FF" fontSize="10" fontFamily="monospace">
                  PA9 (USART1_TX)
                </text>
                <text x="100" y="105" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                  PB6/PB7 (I2C1)
                </text>
                <line x1="180" y1="71" x2="400" y2="55" stroke="#EF4444" strokeWidth="2" strokeDasharray="5 3" />
                <text x="290" y="55" textAnchor="middle" fill="#FCA5A5" fontSize="10">
                  TXD ↔ TXD Conflict (Demo)
                </text>
                <line x1="180" y1="101" x2="400" y2="120" stroke="#F59E0B" strokeWidth="2" />
                <text x="290" y="128" textAnchor="middle" fill="#FCD34D" fontSize="10">
                  No Pull-Ups Shown (Demo)
                </text>
                <rect x="400" y="25" width="180" height="50" rx="6" fill="#111B30" stroke="#3B82F6" />
                <text x="490" y="54" textAnchor="middle" fill="#F1F5F9" fontSize="11">
                  CP2102 USB-UART
                </text>
                <rect x="400" y="95" width="180" height="50" rx="6" fill="#111B30" stroke="#10B981" />
                <text x="490" y="124" textAnchor="middle" fill="#F1F5F9" fontSize="11">
                  BME280 Sensor
                </text>
              </svg>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Manual Connection Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAdd} className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-txt-secondary">MCU Pin</label>
                    <input
                      value={mcuPin}
                      onChange={(e) => setMcuPin(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 font-mono text-txt-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-txt-secondary">Bus</label>
                    <select
                      value={bus}
                      onChange={(e) => setBus(e.target.value as typeof bus)}
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-txt-primary"
                    >
                      <option value="UART">UART</option>
                      <option value="SPI">SPI</option>
                      <option value="I2C">I2C</option>
                      <option value="GPIO">GPIO</option>
                      <option value="ADC">ADC</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-txt-secondary">Firmware Signal</label>
                  <input
                    value={fwSignal}
                    onChange={(e) => setFwSignal(e.target.value)}
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 font-mono text-txt-primary"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-txt-secondary">External Device</label>
                    <input
                      value={extComp}
                      onChange={(e) => setExtComp(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 text-txt-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-txt-secondary">Device Pin</label>
                    <input
                      value={extPin}
                      onChange={(e) => setExtPin(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 font-mono text-txt-primary"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-txt-secondary">Net Name</label>
                    <input
                      value={netName}
                      onChange={(e) => setNetName(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 font-mono text-txt-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-txt-secondary">Nominal Voltage</label>
                    <select
                      value={railV}
                      onChange={(e) => setRailV(e.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-txt-primary"
                    >
                      <option value="3.3V">3.3V</option>
                      <option value="5.0V">5.0V</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-txt-secondary">Pull Resistor Network</label>
                  <select
                    value={pullConfig}
                    onChange={(e) => setPullConfig(e.target.value as ConnectionMapping['pullConfig'])}
                    className="mt-1 h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-txt-primary"
                  >
                    <option value="NONE">None</option>
                    <option value="EXT_4K7_UP">External 4.7 kΩ Pull-Up</option>
                    <option value="EXT_10K_UP">External 10 kΩ Pull-Up</option>
                    <option value="INT_UP">Internal Weak Pull-Up</option>
                    <option value="EXT_DOWN">External Pull-Down</option>
                  </select>
                </div>
                <Button type="submit" variant="primary" className="w-full" icon={<Plus className="h-4 w-4" />}>
                  Add Manual Connection
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                Potential Conflict Panel ({conflicts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {conflicts.length === 0 ? (
                <p className="text-txt-secondary">No demo conflicts detected in filtered rows.</p>
              ) : (
                conflicts.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="font-semibold text-amber-200">{c.netName}</span>
                      <EpistemicBadge state={c.state} />
                    </div>
                    <p className="text-amber-100/90">{c.conflictSummary}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
