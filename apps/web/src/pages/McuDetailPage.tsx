import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Cpu,
  ExternalLink,
  GitCompare,
  Layers,
  PlusCircle,
  Search,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Tabs } from '@/components/ui/Tabs';
import { DeviceCategoryBadge, McuStatusBadge } from '@/components/mcu/McuStatusBadge';
import { MCU_FULL_SEED_CATALOG } from '@/data/mcuSeedCatalog';
import { fetchDeviceFull } from '@/services/mcuIntelligenceService';
import type { McuDataSourceMode, MCUProfileFull, PinSpec } from '@/types/mcu';

type DetailTab = 'overview' | 'pins' | 'peripherals' | 'electrical' | 'sources' | 'validation';

export const McuDetailPage: React.FC = () => {
  const { deviceId = '' } = useParams();
  const initialLocal = MCU_FULL_SEED_CATALOG[deviceId.trim().toLowerCase()] ?? null;

  const [profile, setProfile] = useState<MCUProfileFull | null>(initialLocal);
  const [sourceMode, setSourceMode] = useState<McuDataSourceMode>('LOCAL_SNAPSHOT');
  const [loading, setLoading] = useState(!initialLocal);
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  // Pin explorer filters
  const [selectedPkgName, setSelectedPkgName] = useState<string>('');
  const [pinSearch, setPinSearch] = useState('');
  const [pinPortFilter, setPinPortFilter] = useState('');
  const [pinPeripheralFilter, setPinPeripheralFilter] = useState('');
  const [onlyAnalog, setOnlyAnalog] = useState(false);
  const [onlyFiveVolt, setOnlyFiveVolt] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchDeviceFull(deviceId)
      .then((res) => {
        if (cancelled) return;
        setProfile(res.profile);
        setSourceMode(res.mode);
        if (res.profile && res.profile.packages.length > 0) {
          setSelectedPkgName((prev) =>
            res.profile!.packages.some((p) => p.package_name === prev)
              ? prev
              : res.profile!.packages[0].package_name
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [deviceId]);

  const activePackage = useMemo(() => {
    if (!profile || profile.packages.length === 0) return null;
    return profile.packages.find((p) => p.package_name === selectedPkgName) || profile.packages[0];
  }, [profile, selectedPkgName]);

  const filteredPins = useMemo<PinSpec[]>(() => {
    if (!activePackage) return [];
    const q = pinSearch.trim().toLowerCase();
    return activePackage.pins.filter((pin) => {
      if (pinPortFilter && pin.port_name !== pinPortFilter) return false;
      if (onlyAnalog && !pin.analog_capable) return false;
      if (onlyFiveVolt && pin.five_volt_tolerant !== true) return false;
      if (pinPeripheralFilter) {
        const hit =
          pin.peripheral_mappings.some((m) => m.peripheral_id === pinPeripheralFilter) ||
          pin.alternate_functions.some((af) => af.toLowerCase().includes(pinPeripheralFilter));
        if (!hit) return false;
      }
      if (q) {
        const hay = [
          pin.physical_pin_number,
          pin.gpio_name,
          pin.port_name,
          pin.pin_type,
          pin.restrictions || '',
          ...pin.alternate_functions,
          ...pin.peripheral_mappings.map((m) => `${m.instance_name} ${m.signal_name} ${m.alternate_function || ''}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activePackage, pinSearch, pinPortFilter, pinPeripheralFilter, onlyAnalog, onlyFiveVolt]);

  const availablePorts = useMemo(() => {
    if (!activePackage) return [];
    return Array.from(new Set(activePackage.pins.map((p) => p.port_name))).sort();
  }, [activePackage]);

  if (!profile && loading) {
    return (
      <div className="space-y-4">
        <Breadcrumbs items={[{ label: 'MCU Intelligence', to: '/mcu-library' }, { label: deviceId }]} />
        <Card>
          <CardContent className="p-8 text-sm text-txt-secondary">
            Loading evidence-cited MCU specifications...
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'MCU Intelligence', to: '/mcu-library' }, { label: deviceId }]} />
        <Card className="border-red-500/35 bg-red-500/5">
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center gap-2 text-red-300 font-semibold text-base">
              <AlertTriangle className="h-5 w-5" />
              MCU "{deviceId}" Is Not Supported in Verified Catalog
            </div>
            <p className="text-xs sm:text-sm text-txt-secondary max-w-2xl">
              SemiconAI strictly refuses to guess specifications or substitute sibling family variants cleanly when an
              exact part number is absent from our validated catalog. You can inspect supported parts or upload its
              official vendor datasheet cleanly via the Unsupported MCU Onboarding workflow.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link to="/mcu-library">
                <Button variant="secondary" size="sm" icon={<ArrowLeft className="h-3.5 w-3.5" />}>
                  Back to Catalog
                </Button>
              </Link>
              <Link to={`/mcu-library/unsupported?part=${encodeURIComponent(deviceId)}`}>
                <Button variant="cyan" size="sm" icon={<PlusCircle className="h-3.5 w-3.5" />}>
                  Onboard "{deviceId}" Datasheet
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalMapped = profile.packages.reduce((sum, p) => sum + p.pins.length, 0);
  const totalPackagePins = profile.packages.reduce((sum, p) => sum + p.pin_count, 0);
  const report = profile.validation_report;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Breadcrumbs
            items={[
              { label: 'Dashboard', to: '/' },
              { label: 'MCU Intelligence', to: '/mcu-library' },
              { label: profile.part_number },
            ]}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <Cpu className="h-5 w-5 text-accent-cyan" />
            <h1 className="text-xl font-bold tracking-tight text-txt-primary font-mono">
              {profile.part_number}
            </h1>
            <DeviceCategoryBadge category={profile.device_category} />
            <McuStatusBadge status={profile.supported_status} />
            <span className="rounded-md border border-border-subtle bg-surface-elevated px-2 py-0.5 text-[10px] font-mono text-txt-secondary">
              v{profile.profile_version} • {sourceMode}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-txt-secondary">
            {profile.manufacturer} • {profile.family} {profile.revision ? `• ${profile.revision}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/mcu-library">
            <Button variant="secondary" size="sm" icon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Catalog
            </Button>
          </Link>
          <Link to={`/mcu-library/compare?ids=${profile.id},stm32f401re`}>
            <Button variant="cyan" size="sm" icon={<GitCompare className="h-3.5 w-3.5" />}>
              Compare Target
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary KPI strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <span className="text-[10px] uppercase tracking-wider text-txt-muted">CPU Core & Clock</span>
            <p className="mt-1 font-mono text-sm font-bold text-txt-primary">
              {profile.core_count > 1 ? `${profile.core_count}x ` : ''}
              {profile.core_type} @ {profile.core_specs.cpu_frequency_mhz} MHz
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <span className="text-[10px] uppercase tracking-wider text-txt-muted">Program Flash</span>
            <p className="mt-1 font-mono text-sm font-bold text-txt-primary">
              {profile.core_specs.flash_kb === null || profile.core_specs.flash_kb === undefined
                ? 'UNKNOWN'
                : profile.core_specs.flash_kb === 0
                  ? '0 KB (External QSPI)'
                  : `${profile.core_specs.flash_kb} KB`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <span className="text-[10px] uppercase tracking-wider text-txt-muted">SRAM / EEPROM</span>
            <p className="mt-1 font-mono text-sm font-bold text-txt-primary">
              {profile.core_specs.sram_kb ?? 'UNKNOWN'} KB /{' '}
              {profile.core_specs.eeprom_kb ? `${profile.core_specs.eeprom_kb} KB` : 'None'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <span className="text-[10px] uppercase tracking-wider text-txt-muted">Pin Coverage</span>
            <p className="mt-1 font-mono text-sm font-bold text-accent-cyan">
              {totalMapped} / {totalPackagePins} verified
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <span className="text-[10px] uppercase tracking-wider text-txt-muted">Validation Audit</span>
            <p className="mt-1 font-mono text-sm font-bold text-txt-primary">
              {report ? `${report.checks_passed}/${report.checks_total} rules passed` : 'Pending'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Workspace Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as DetailTab)}
        tabs={[
          { id: 'overview', label: 'Overview', icon: <Cpu className="h-3.5 w-3.5" /> },
          { id: 'pins', label: 'Package & Pinout Explorer', count: totalMapped, icon: <Layers className="h-3.5 w-3.5" /> },
          { id: 'peripherals', label: 'Peripherals', count: profile.peripherals.length },
          { id: 'electrical', label: 'Electrical Specs', count: profile.electrical_specs.length, icon: <Zap className="h-3.5 w-3.5" /> },
          { id: 'sources', label: 'Datasheet Sources', count: profile.datasheet_sources.length, icon: <BookOpen className="h-3.5 w-3.5" /> },
          { id: 'validation', label: 'Validation Report', count: report?.checks_total, icon: <ShieldCheck className="h-3.5 w-3.5" /> },
        ]}
      />

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Architecture, Memory & System Control</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between gap-4 border-b border-border-subtle/60 pb-2">
                <span className="text-txt-secondary">CPU Architecture</span>
                <span className="font-mono text-txt-primary text-right">{profile.core_specs.cpu_architecture}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle/60 pb-2">
                <span className="text-txt-secondary">Flash Architecture</span>
                <span className="text-txt-primary text-right">{profile.core_specs.flash_note || 'Standard'}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle/60 pb-2">
                <span className="text-txt-secondary">Boot ROM / Bootloader</span>
                <span className="text-txt-primary text-right">{profile.core_specs.rom_note}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle/60 pb-2">
                <span className="text-txt-secondary">DMA Engine</span>
                <span className="text-txt-primary text-right">{profile.core_specs.dma_capabilities}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle/60 pb-2">
                <span className="text-txt-secondary">Interrupt Controller</span>
                <span className="text-txt-primary text-right">{profile.core_specs.interrupt_controller}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-border-subtle/60 pb-2">
                <span className="text-txt-secondary">Clock System</span>
                <span className="text-txt-primary text-right">{profile.core_specs.clock_architecture}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-txt-secondary">Operating Voltage Domain</span>
                <span className="font-medium text-accent-cyan text-right">
                  {profile.core_specs.operating_voltage_summary}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Critical Hardware & Strapping Rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div>
                <p className="mb-1.5 font-semibold uppercase tracking-wider text-[10px] text-txt-muted">
                  Device Special Notes
                </p>
                <ul className="space-y-1.5">
                  {profile.core_specs.special_features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-txt-secondary">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-cyan" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-1.5 font-semibold uppercase tracking-wider text-[10px] text-txt-muted">
                  Boot / Strapping / Debug Pins
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.core_specs.strapping_pins.map((sp) => (
                    <span
                      key={sp}
                      className="rounded-md border border-border-strong bg-canvas px-2.5 py-1 font-mono text-[11px] text-txt-primary"
                    >
                      {sp}
                    </span>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-cyan-500/25 bg-cyan-500/8 p-3 text-txt-secondary">
                <strong className="text-txt-primary">Completeness Boundary:</strong> {profile.completeness_note}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'pins' && (
        <div className="space-y-4">
          {/* Package Selector */}
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-txt-secondary">Active Package:</span>
                {profile.packages.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setSelectedPkgName(pkg.package_name);
                      setPinPortFilter('');
                    }}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-mono transition-all ${
                      activePackage?.id === pkg.id
                        ? 'border-accent-cyan bg-cyan-500/15 text-accent-cyan font-semibold'
                        : 'border-border-subtle bg-canvas text-txt-secondary hover:border-border-strong'
                    }`}
                  >
                    {pkg.package_name} ({pkg.pins.length}/{pkg.pin_count})
                  </button>
                ))}
              </div>
              {activePackage && (
                <p className="text-xs text-txt-secondary max-w-xl">{activePackage.package_notes}</p>
              )}
            </CardContent>
          </Card>

          {/* Honest CAD Diagram Warning Notice */}
          {activePackage && !activePackage.diagram_verified && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/8 px-4 py-3 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>Diagram Geometry Integrity Notice:</strong> Full 2D mechanical CAD pin-side perimeter coordinates
                for <strong>{activePackage.package_name}</strong> are marked{' '}
                <code>diagram_verified = false</code>. Inspect the verified physical pin table below directly rather than
                an approximate schematic drawing.
              </span>
            </div>
          )}

          {/* Pin Filters */}
          <Card>
            <CardContent className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-txt-muted" />
                  <input
                    type="search"
                    value={pinSearch}
                    onChange={(e) => setPinSearch(e.target.value)}
                    placeholder="Filter pin#, GPIO, AF (e.g. AF7, ADC6, GPIO34, USART2)..."
                    className="h-9 w-full rounded-lg border border-border-subtle bg-canvas pl-9 pr-3 text-xs text-txt-primary placeholder:text-txt-muted focus:border-accent-cyan focus:outline-none"
                  />
                </div>
              </div>
              <select
                aria-label="Filter by port"
                value={pinPortFilter}
                onChange={(e) => setPinPortFilter(e.target.value)}
                className="h-9 rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary"
              >
                <option value="">All Ports / Groups</option>
                {availablePorts.map((port) => (
                  <option key={port} value={port}>
                    {port}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by peripheral"
                value={pinPeripheralFilter}
                onChange={(e) => setPinPeripheralFilter(e.target.value)}
                className="h-9 rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary"
              >
                <option value="">All Peripherals</option>
                {profile.peripherals.map((per) => (
                  <option key={per.peripheral_id} value={per.peripheral_id}>
                    {per.peripheral_id.toUpperCase()}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-3 text-xs text-txt-secondary">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyAnalog}
                    onChange={(e) => setOnlyAnalog(e.target.checked)}
                    className="accent-accent-cyan"
                  />
                  ADC
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyFiveVolt}
                    onChange={(e) => setOnlyFiveVolt(e.target.checked)}
                    className="accent-accent-cyan"
                  />
                  5V-Tol
                </label>
              </div>
            </CardContent>
          </Card>

          {/* Pin Table */}
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-elevated/60 text-[10px] uppercase tracking-wider text-txt-muted">
                  <tr>
                    <th className="px-4 py-3">Pin #</th>
                    <th className="px-4 py-3">GPIO / Signal</th>
                    <th className="px-4 py-3">Type & Cap</th>
                    <th className="px-4 py-3">5V Tol</th>
                    <th className="px-4 py-3">Mapped Peripherals & AFs</th>
                    <th className="px-4 py-3">Constraints / Notes</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {filteredPins.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-txt-muted">
                        {activePackage && activePackage.pins.length === 0
                          ? `Package '${activePackage.package_name}' is declared in the datasheet (${activePackage.pin_count} pins), with per-pin coordinates still UNKNOWN / pending ingestion.`
                          : 'No mapped pins match the current filters.'}
                      </td>
                    </tr>
                  ) : (
                    filteredPins.map((pin) => (
                      <tr key={pin.id} className="hover:bg-surface-elevated/35 align-top">
                        <td className="px-4 py-3 font-mono font-bold text-accent-cyan whitespace-nowrap">
                          #{pin.physical_pin_number}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-mono font-semibold text-txt-primary">{pin.gpio_name}</div>
                          <div className="text-[10px] text-txt-muted">{pin.port_name} • Reset: {pin.reset_state}</div>
                        </td>
                        <td className="px-4 py-3 text-txt-secondary">
                          <div>{pin.pin_type}</div>
                          <div className="mt-1 flex flex-wrap gap-1 text-[10px]">
                            {pin.input_capable && (
                              <span className="rounded bg-canvas px-1.5 py-0.5 border border-border-subtle">IN</span>
                            )}
                            {pin.output_capable && (
                              <span className="rounded bg-canvas px-1.5 py-0.5 border border-border-subtle">OUT</span>
                            )}
                            {pin.analog_capable && (
                              <span className="rounded bg-cyan-500/10 text-accent-cyan px-1.5 py-0.5 border border-cyan-500/30">
                                {pin.adc_channel || 'ANALOG'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono whitespace-nowrap">
                          {pin.five_volt_tolerant === true ? (
                            <span className="text-emerald-300">Yes (5V)</span>
                          ) : pin.five_volt_tolerant === false ? (
                            <span className="text-amber-300">No</span>
                          ) : (
                            <span className="text-txt-muted">UNKNOWN</span>
                          )}
                        </td>
                        <td className="px-4 py-3 space-y-1">
                          <div className="flex flex-wrap gap-1">
                            {pin.alternate_functions.map((af) => (
                              <span
                                key={af}
                                className="rounded border border-border-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-txt-primary"
                              >
                                {af}
                              </span>
                            ))}
                          </div>
                          {pin.peripheral_mappings.length > 0 && (
                            <div className="text-[10px] text-txt-muted">
                              Signals:{' '}
                              {pin.peripheral_mappings
                                .map((m) => `${m.signal_name}${m.alternate_function ? ` [${m.alternate_function}]` : ''}`)
                                .join(', ')}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[11px] text-txt-secondary max-w-xs">
                          {pin.restrictions || '—'}
                          <div className="mt-1 text-[10px] text-txt-muted">{pin.datasheet_ref}</div>
                        </td>
                        <td className="px-4 py-3">
                          <McuStatusBadge status={pin.verification_status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'peripherals' && (
        <Card>
          <CardHeader>
            <CardTitle>Peripheral Matrix</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-surface-elevated/60 text-[10px] uppercase tracking-wider text-txt-muted">
                <tr>
                  <th className="px-4 py-3">Peripheral</th>
                  <th className="px-4 py-3">Instances / Channels</th>
                  <th className="px-4 py-3">Max Rate</th>
                  <th className="px-4 py-3">Notes & Caveats</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {profile.peripherals.map((per) => (
                  <tr key={per.peripheral_id} className="hover:bg-surface-elevated/35">
                    <td className="px-4 py-3 font-semibold text-txt-primary">{per.name}</td>
                    <td className="px-4 py-3 font-mono text-accent-cyan">{per.instance_count}</td>
                    <td className="px-4 py-3 font-mono text-txt-secondary">{per.max_clock_or_rate || '—'}</td>
                    <td className="px-4 py-3 text-txt-secondary">{per.notes}</td>
                    <td className="px-4 py-3">
                      <McuStatusBadge status={per.verification_status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'electrical' && (
        <Card>
          <CardHeader>
            <CardTitle>Recommended Operating Conditions vs Absolute Maximum Ratings</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border-subtle bg-surface-elevated/60 text-[10px] uppercase tracking-wider text-txt-muted">
                <tr>
                  <th className="px-4 py-3">Classification</th>
                  <th className="px-4 py-3">Parameter & Symbol</th>
                  <th className="px-4 py-3">Min</th>
                  <th className="px-4 py-3">Typ</th>
                  <th className="px-4 py-3">Max</th>
                  <th className="px-4 py-3">Conditions & Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {profile.electrical_specs.map((spec) => {
                  const isAbs = spec.category === 'ABSOLUTE_MAXIMUM';
                  return (
                    <tr key={spec.id} className="hover:bg-surface-elevated/35">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                            isAbs
                              ? 'border-amber-500/40 bg-amber-500/12 text-amber-300'
                              : 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300'
                          }`}
                        >
                          {spec.category.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-txt-primary">{spec.parameter_name}</div>
                        <div className="font-mono text-[11px] text-accent-cyan">{spec.symbol}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-txt-primary">
                        {spec.min_value !== null && spec.min_value !== undefined ? `${spec.min_value} ${spec.unit}` : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono text-txt-secondary">
                        {spec.typical_value !== null && spec.typical_value !== undefined
                          ? `${spec.typical_value} ${spec.unit}`
                          : '—'}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-txt-primary">
                        {spec.max_value !== null && spec.max_value !== undefined ? `${spec.max_value} ${spec.unit}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-txt-secondary">
                        <div>{spec.conditions}</div>
                        <div className="text-[10px] text-txt-muted mt-0.5">{spec.datasheet_ref}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {activeTab === 'sources' && (
        <div className="space-y-4">
          {profile.datasheet_sources.map((src) => (
            <Card key={src.id}>
              <CardContent className="space-y-3 p-5 text-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-txt-primary">{src.document_title}</h3>
                    <p className="text-txt-secondary mt-0.5">
                      {src.manufacturer} • Document ID: <code className="text-accent-cyan">{src.document_id}</code> ({src.document_revision})
                    </p>
                  </div>
                  <McuStatusBadge status={src.verification_status} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2 rounded-lg border border-border-subtle bg-canvas/70 p-3">
                  <div>
                    <span className="block text-[10px] uppercase text-txt-muted">Section Reference</span>
                    <span className="text-txt-primary">{src.section_ref}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase text-txt-muted">Page Index Scope</span>
                    <span className="text-txt-primary">{src.page_number || 'Not specified'}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="block text-[10px] uppercase text-txt-muted">Verified Scope</span>
                    <span className="text-txt-secondary">{src.supported_scope}</span>
                  </div>
                </div>
                {src.official_url && (
                  <a
                    href={src.official_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-accent-cyan hover:underline"
                  >
                    Open Official Vendor Datasheet ({src.document_id})
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'validation' && report && (
        <div className="space-y-4">
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-txt-primary">Deterministic 12-Rule Integrity Audit</span>
                  <McuStatusBadge status={report.overall_status} />
                </div>
                <p className="text-txt-secondary">
                  Checks Passed: <strong>{report.checks_passed}/{report.checks_total}</strong> • Warnings:{' '}
                  <strong>{report.warnings_count}</strong> • Errors: <strong>{report.errors_count}</strong>
                </p>
              </div>
              <div className="text-right font-mono text-txt-muted">
                Total Mapped Pins: {report.mapped_pins_count}
              </div>
            </CardContent>
          </Card>

          <Card>
            <div className="divide-y divide-border-subtle/70">
              {report.checks.map((chk) => (
                <div key={chk.rule_id} className="flex flex-wrap items-start justify-between gap-3 px-5 py-3.5 text-xs">
                  <div className="space-y-1 max-w-3xl">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-accent-cyan">{chk.rule_id}</span>
                      <span className="font-semibold text-txt-primary">{chk.rule_name}</span>
                    </div>
                    <p className="text-txt-secondary">{chk.message}</p>
                    {chk.evidence_ref && (
                      <span className="inline-block text-[10px] font-mono text-txt-muted">
                        Ref: {chk.evidence_ref}
                      </span>
                    )}
                  </div>
                  <McuStatusBadge status={chk.status} />
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
