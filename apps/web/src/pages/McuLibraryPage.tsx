import React, { useMemo, useState } from 'react';
import { Cpu, Info, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DataTable, type ColumnDef } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/States';
import { useSemiconStore } from '@/state/SemiconStore';
import type { MCUPinSpec } from '@/types/semiconai';

export const McuLibraryPage: React.FC = () => {
  const { mcuProfiles } = useSemiconStore();
  const [search, setSearch] = useState('');
  const [manufacturer, setManufacturer] = useState('ALL');
  const [selectedId, setSelectedId] = useState(mcuProfiles[0].id);

  const manufacturers = useMemo(
    () => Array.from(new Set(mcuProfiles.map((m) => m.manufacturer))),
    [mcuProfiles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mcuProfiles.filter((m) => {
      if (manufacturer !== 'ALL' && m.manufacturer !== manufacturer) return false;
      if (!q) return true;
      return (
        m.partNumber.toLowerCase().includes(q) ||
        m.architecture.toLowerCase().includes(q) ||
        m.family.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q)
      );
    });
  }, [mcuProfiles, search, manufacturer]);

  const activeMcu =
    filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? mcuProfiles[0];

  const pinColumns: ColumnDef<MCUPinSpec>[] = [
    {
      key: 'pin',
      header: 'Pin / Pkg',
      render: (p) => (
        <div>
          <span className="font-mono font-semibold text-accent-cyan">{p.pinName}</span>
          <span className="ml-2 font-mono text-[11px] text-txt-muted">#{p.packagePin}</span>
        </div>
      ),
    },
    {
      key: 'default',
      header: 'Reset State',
      render: (p) => <span className="text-xs text-txt-secondary">{p.defaultState}</span>,
    },
    {
      key: 'af',
      header: 'Verified Alternate Functions',
      render: (p) => (
        <div className="flex flex-wrap gap-1">
          {p.alternateFunctions.map((af) => (
            <span
              key={af}
              className="rounded border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-txt-primary"
            >
              {af}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: '5v',
      header: '5V Tolerance',
      render: (p) =>
        p.fiveVoltTolerant ? (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> 5V Tolerant
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5" /> 3.3V Max
          </span>
        ),
    },
    {
      key: 'notes',
      header: 'Datasheet Notes',
      render: (p) => <span className="text-xs text-txt-secondary">{p.notes ?? '—'}</span>,
    },
  ];

  const leftPins = activeMcu.verifiedPins.slice(0, Math.ceil(activeMcu.verifiedPins.length / 2));
  const rightPins = activeMcu.verifiedPins.slice(Math.ceil(activeMcu.verifiedPins.length / 2));

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'Dashboard', to: '/' }, { label: 'MCU Device Library' }]} />

      <div>
        <h1 className="text-xl font-bold tracking-tight text-txt-primary">MCU Device Library</h1>
        <p className="mt-0.5 text-xs text-txt-secondary">
          Approved Phase 00/01 silicon profiles with verified core pin subsets and electrical ratings
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border-subtle bg-surface p-3.5 shadow-panel">
        <div className="relative min-w-[220px] flex-1 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-accent-cyan" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search MCU part, Cortex-M4, Xtensa, RP2040..."
            aria-label="Search MCU device library"
            className="semicon-input pl-8"
          />
        </div>

        <select
          aria-label="Filter by manufacturer"
          value={manufacturer}
          onChange={(e) => setManufacturer(e.target.value)}
          className="semicon-select"
        >
          <option value="ALL">All Manufacturers</option>
          {manufacturers.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching MCU profiles"
          description="Clear search or manufacturer filter to inspect the 6 approved silicon targets."
          actionLabel="Reset Filters"
          onAction={() => {
            setSearch('');
            setManufacturer('ALL');
          }}
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-12">
          <div className="space-y-3 xl:col-span-4">
            {filtered.map((m) => {
              const selected = m.id === activeMcu.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-all duration-150 ${
                    selected
                      ? 'border-cyan-400/60 bg-accent-blue/16 shadow-accent'
                      : 'border-border-subtle bg-surface hover:border-border-strong'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-txt-primary">
                      {m.partNumber}
                    </span>
                    <span className="rounded border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                      Core Subset
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-txt-secondary">
                    {m.manufacturer} • {m.architecture}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 font-mono text-[11px] text-txt-muted">
                    <span>{m.packageType}</span>
                    <span>•</span>
                    <span>{m.coreClockMhz} MHz</span>
                    <span>•</span>
                    <span>{m.verifiedPins.length} verified pins shown</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-5 xl:col-span-8">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-5 w-5 text-accent-cyan" />
                  <div>
                    <CardTitle className="text-base font-mono">{activeMcu.partNumber}</CardTitle>
                    <p className="text-xs text-txt-secondary">
                      {activeMcu.manufacturer} • {activeMcu.family}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-accent-cyan">{activeMcu.datasheetRef}</span>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>{activeMcu.completenessNote}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-xl border border-border-subtle bg-canvas/70 p-3">
                    <span className="text-txt-muted">Architecture</span>
                    <p className="mt-1 font-medium text-txt-primary">{activeMcu.architecture}</p>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-canvas/70 p-3">
                    <span className="text-txt-muted">Package</span>
                    <p className="mt-1 font-mono font-medium text-txt-primary">
                      {activeMcu.packageType} ({activeMcu.pinCount} pins)
                    </p>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-canvas/70 p-3">
                    <span className="text-txt-muted">Memory</span>
                    <p className="mt-1 font-mono font-medium text-txt-primary">
                      {activeMcu.flashKb > 0 ? `${activeMcu.flashKb} KB Flash` : 'Ext QSPI'} / {activeMcu.ramKb} KB RAM
                    </p>
                  </div>
                  <div className="rounded-xl border border-border-subtle bg-canvas/70 p-3">
                    <span className="text-txt-muted">Nominal Supply</span>
                    <p className="mt-1 font-medium text-accent-cyan">{activeMcu.nominalVoltageV}</p>
                  </div>
                </div>

                {/* Package Pin Subset Diagram */}
                <div className="bg-eda-grid rounded-xl border border-border-subtle bg-[#070D19] p-4">
                  <div className="mb-2 flex items-center justify-between text-[10px] font-mono text-txt-muted">
                    <span className="uppercase tracking-wider text-accent-cyan">
                      Verified Pin Subset Package View ({activeMcu.packageType})
                    </span>
                    <span>Green = 5V Tolerant • Amber = 3.3V Max</span>
                  </div>
                  <svg viewBox="0 0 560 155" className="w-full" role="img" aria-label="Silicon pinout preview">
                    <rect x="195" y="16" width="170" height="122" rx="10" fill="#101D32" stroke="#2E4B78" strokeWidth="1.6" />
                    <circle cx="212" cy="32" r="4" fill="#00D5FF" />
                    <text x="280" y="72" textAnchor="middle" fill="#F2F7FF" fontSize="12" fontWeight="bold" fontFamily="monospace">
                      {activeMcu.partNumber}
                    </text>
                    <text x="280" y="90" textAnchor="middle" fill="#8FA8C5" fontSize="9.5" fontFamily="monospace">
                      {activeMcu.coreClockMhz} MHz • {activeMcu.pinCount}-Pin
                    </text>

                    {leftPins.map((p, idx) => {
                      const y = 30 + idx * 22;
                      return (
                        <g key={p.pinName}>
                          <line x1="150" y1={y} x2="195" y2={y} stroke={p.fiveVoltTolerant ? '#10B981' : '#F59E0B'} strokeWidth="2" />
                          <text x="142" y={y + 3} textAnchor="end" fill="#F2F7FF" fontSize="9.5" fontFamily="monospace">
                            {p.pinName} (#{p.packagePin})
                          </text>
                        </g>
                      );
                    })}

                    {rightPins.map((p, idx) => {
                      const y = 30 + idx * 22;
                      return (
                        <g key={p.pinName}>
                          <line x1="365" y1={y} x2="410" y2={y} stroke={p.fiveVoltTolerant ? '#10B981' : '#F59E0B'} strokeWidth="2" />
                          <text x="418" y={y + 3} textAnchor="start" fill="#F2F7FF" fontSize="9.5" fontFamily="monospace">
                            {p.pinName} (#{p.packagePin})
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-txt-secondary">
                    Peripheral Overview &amp; Boot/Strapping Pins
                  </h3>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {activeMcu.peripherals.map((per) => (
                      <div
                        key={per.name}
                        className="rounded-xl border border-border-subtle bg-canvas/55 p-3 text-xs"
                      >
                        <div className="flex justify-between font-semibold text-txt-primary">
                          <span>{per.name}</span>
                          <span className="font-mono text-accent-cyan">{per.count}</span>
                        </div>
                        <p className="mt-1 text-txt-secondary">{per.notes}</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs text-txt-secondary">
                    <strong className="text-txt-primary">Critical Strapping / Debug Pins:</strong>{' '}
                    <span className="font-mono text-amber-300">
                      {activeMcu.strappingPins.join(', ')}
                    </span>
                  </p>
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-txt-secondary">
                    Curated Pin Configuration Subset ({activeMcu.verifiedPins.length} of {activeMcu.pinCount} pins)
                  </h3>
                  <DataTable
                    columns={pinColumns}
                    data={activeMcu.verifiedPins}
                    rowKey={(p) => p.pinName}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
