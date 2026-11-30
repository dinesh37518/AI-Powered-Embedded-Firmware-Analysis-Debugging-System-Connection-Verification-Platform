import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Cpu,
  Database,
  Filter,
  GitCompare,
  Layers,
  PlusCircle,
  Search,
  Server,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DeviceCategoryBadge, McuStatusBadge } from '@/components/mcu/McuStatusBadge';
import { MCU_FULL_SEED_CATALOG } from '@/data/mcuSeedCatalog';
import {
  fetchCatalogSummaryList,
  toDeviceSummary,
} from '@/services/mcuIntelligenceService';
import type { McuCatalogFilters, McuDataSourceMode, MCUDeviceSummary } from '@/types/mcu';

const INITIAL_DEVICES: MCUDeviceSummary[] = Object.values(MCU_FULL_SEED_CATALOG).map(toDeviceSummary);
const INITIAL_FACETS: Record<string, string[]> = {
  manufacturers: Array.from(new Set(INITIAL_DEVICES.map((d) => d.manufacturer))).sort(),
  families: Array.from(new Set(INITIAL_DEVICES.map((d) => d.family))).sort(),
  architectures: Array.from(new Set(INITIAL_DEVICES.map((d) => d.architecture))).sort(),
  peripherals: Array.from(new Set(INITIAL_DEVICES.flatMap((d) => d.peripheral_ids))).sort(),
  packages: Array.from(new Set(INITIAL_DEVICES.flatMap((d) => d.packages))).sort(),
  statuses: Array.from(new Set(INITIAL_DEVICES.map((d) => d.supported_status))).sort(),
};

const SOURCE_LABELS: Record<McuDataSourceMode, { label: string; tone: string }> = {
  FASTAPI: {
    label: 'Live FastAPI Engine (:8000)',
    tone: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300',
  },
  SUPABASE_DB: {
    label: 'Live Supabase Catalog DB',
    tone: 'border-cyan-500/35 bg-cyan-500/12 text-accent-cyan',
  },
  LOCAL_SNAPSHOT: {
    label: 'Synchronized Curated Catalog',
    tone: 'border-border-subtle bg-surface-elevated text-txt-secondary',
  },
};

export const McuLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const [devices, setDevices] = useState<MCUDeviceSummary[]>(INITIAL_DEVICES);
  const [facets, setFacets] = useState<Record<string, string[]>>(INITIAL_FACETS);
  const [sourceMode, setSourceMode] = useState<McuDataSourceMode>('LOCAL_SNAPSHOT');
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState<McuCatalogFilters>({});
  const [compareIds, setCompareIds] = useState<string[]>(['stm32f401re', 'esp32-wroom-32']);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchCatalogSummaryList(filters)
      .then((res) => {
        if (cancelled) return;
        setDevices(res.devices);
        setFacets(res.facets);
        setSourceMode(res.mode);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const toggleCompare = (deviceId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(deviceId)) return prev.filter((x) => x !== deviceId);
      if (prev.length >= 4) return [...prev.slice(1), deviceId];
      return [...prev, deviceId];
    });
  };

  const hasActiveFilters = Boolean(
    filters.search ||
      filters.manufacturer ||
      filters.family ||
      filters.architecture ||
      filters.peripheral ||
      filters.package_name ||
      filters.supported_status ||
      typeof filters.min_flash_kb === 'number'
  );

  const sourceBadge = SOURCE_LABELS[sourceMode];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ label: 'Dashboard', to: '/' }, { label: 'MCU Intelligence Engine' }]} />
          <h1 className="mt-1.5 text-xl font-bold tracking-tight text-txt-primary flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-accent-cyan" />
            MCU Intelligence Catalog
          </h1>
          <p className="mt-1 max-w-3xl text-xs sm:text-sm text-txt-secondary">
            Official datasheet-cited target specifications, package-aware pinouts, electrical boundaries, and
            deterministic verification audits. Sibling family parts are never substituted.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${sourceBadge.tone}`}
          >
            {sourceMode === 'FASTAPI' ? (
              <Server className="h-3.5 w-3.5" />
            ) : (
              <Database className="h-3.5 w-3.5" />
            )}
            {sourceBadge.label}
          </span>
          <Link to={`/mcu-library/compare?ids=${compareIds.join(',')}`}>
            <Button variant="secondary" size="sm" icon={<GitCompare className="h-3.5 w-3.5" />}>
              Compare Selected ({compareIds.length})
            </Button>
          </Link>
          <Link to="/mcu-library/unsupported">
            <Button variant="cyan" size="sm" icon={<PlusCircle className="h-3.5 w-3.5" />}>
              Unsupported MCU Workflow
            </Button>
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="flex items-center gap-2 text-xs uppercase tracking-wider text-txt-secondary">
            <Filter className="h-3.5 w-3.5 text-accent-cyan" />
            Search & Engineering Facet Filters
          </CardTitle>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => setFilters({})}
              className="inline-flex items-center gap-1 text-xs text-accent-cyan hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </CardHeader>
        <CardContent className="grid gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="mcu-catalog-search" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Search Part Number, Architecture, or Peripheral
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-txt-muted" />
              <input
                id="mcu-catalog-search"
                type="search"
                value={filters.search || ''}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value || undefined }))}
                placeholder="e.g. STM32F407VG, ESP32-WROOM-32, RP2040, CAN, PIO..."
                className="h-9 w-full rounded-lg border border-border-subtle bg-canvas pl-9 pr-3 text-xs text-txt-primary placeholder:text-txt-muted focus:border-accent-cyan focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-manufacturer" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Manufacturer
            </label>
            <select
              id="filter-manufacturer"
              value={filters.manufacturer || ''}
              onChange={(e) => setFilters((f) => ({ ...f, manufacturer: e.target.value || undefined }))}
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="">All Manufacturers</option>
              {(facets.manufacturers || []).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-peripheral" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Required Peripheral
            </label>
            <select
              id="filter-peripheral"
              value={filters.peripheral || ''}
              onChange={(e) => setFilters((f) => ({ ...f, peripheral: e.target.value || undefined }))}
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="">Any Peripheral</option>
              {(facets.peripherals || []).map((p) => (
                <option key={p} value={p}>
                  {p.toUpperCase()}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-architecture" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Architecture
            </label>
            <select
              id="filter-architecture"
              value={filters.architecture || ''}
              onChange={(e) => setFilters((f) => ({ ...f, architecture: e.target.value || undefined }))}
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="">All Architectures</option>
              {(facets.architectures || []).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-package" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Package
            </label>
            <select
              id="filter-package"
              value={filters.package_name || ''}
              onChange={(e) => setFilters((f) => ({ ...f, package_name: e.target.value || undefined }))}
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="">All Packages</option>
              {(facets.packages || []).map((pkg) => (
                <option key={pkg} value={pkg}>
                  {pkg}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-min-flash" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Min Flash (KB)
            </label>
            <input
              id="filter-min-flash"
              type="number"
              min={0}
              value={filters.min_flash_kb ?? ''}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  min_flash_kb: e.target.value === '' ? undefined : Number(e.target.value),
                }))
              }
              placeholder="e.g. 64"
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-xs text-txt-primary placeholder:text-txt-muted focus:border-accent-cyan focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="filter-status" className="mb-1 block text-[11px] font-medium text-txt-secondary">
              Verification Status
            </label>
            <select
              id="filter-status"
              value={filters.supported_status || ''}
              onChange={(e) => setFilters((f) => ({ ...f, supported_status: e.target.value || undefined }))}
              className="h-9 w-full rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs text-txt-primary focus:border-accent-cyan focus:outline-none"
            >
              <option value="">All Statuses</option>
              {(facets.statuses || []).map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Catalog Grid or Honest Unsupported Notice */}
      {devices.length === 0 && !loading ? (
        <Card className="border-amber-500/35 bg-amber-500/5">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                <AlertTriangle className="h-4 w-4" />
                No Verified Catalog Match {filters.search ? `for "${filters.search}"` : ''}
              </div>
              <p className="text-xs text-txt-secondary max-w-2xl">
                SemiconAI never substitutes sibling family variants cleanly matching partial prefixes. If you need an
                unsupported part, upload its official datasheet to extract UNVERIFIED candidate specs into your private
                workspace.
              </p>
            </div>
            <Button
              variant="cyan"
              icon={<PlusCircle className="h-4 w-4" />}
              onClick={() =>
                navigate(
                  filters.search
                    ? `/mcu-library/unsupported?part=${encodeURIComponent(filters.search)}`
                    : '/mcu-library/unsupported'
                )
              }
            >
              Onboard Unsupported MCU
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {devices.map((mcu) => {
            const selected = compareIds.includes(mcu.id);
            const flashLabel =
              mcu.flash_kb === null || mcu.flash_kb === undefined
                ? 'UNKNOWN'
                : mcu.flash_kb === 0
                  ? '0 KB (Ext QSPI)'
                  : `${mcu.flash_kb} KB`;

            return (
              <Card
                key={mcu.id}
                className={`flex flex-col justify-between transition-all ${
                  selected ? 'border-accent-cyan/70 shadow-glow' : 'hover:border-border-strong'
                }`}
              >
                <CardContent className="space-y-3.5 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold tracking-tight text-txt-primary font-mono">
                          {mcu.part_number}
                        </h2>
                        <DeviceCategoryBadge category={mcu.device_category} />
                      </div>
                      <p className="mt-0.5 text-xs text-txt-secondary">
                        {mcu.manufacturer} • {mcu.family}
                      </p>
                    </div>
                    <McuStatusBadge status={mcu.supported_status} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-lg border border-border-subtle bg-canvas/70 p-2.5 text-[11px]">
                    <div>
                      <span className="block text-[10px] uppercase text-txt-muted">Clock</span>
                      <span className="font-mono font-semibold text-txt-primary">
                        {mcu.cpu_frequency_mhz} MHz
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-txt-muted">Flash</span>
                      <span className="font-mono font-semibold text-txt-primary">{flashLabel}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase text-txt-muted">SRAM</span>
                      <span className="font-mono font-semibold text-txt-primary">
                        {mcu.sram_kb !== null && mcu.sram_kb !== undefined ? `${mcu.sram_kb} KB` : 'UNKNOWN'}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-txt-secondary">
                      <span>Core</span>
                      <span className="font-medium text-txt-primary">
                        {mcu.core_count > 1 ? `${mcu.core_count}x ` : ''}
                        {mcu.core_type}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-txt-secondary">
                      <span>Packages</span>
                      <span className="font-mono text-txt-primary">{mcu.packages.join(' / ')}</span>
                    </div>
                    <div className="flex items-center justify-between text-txt-secondary">
                      <span>Pin Coverage</span>
                      <span className="font-mono text-accent-cyan">
                        {mcu.mapped_pins_total}/{mcu.total_package_pins} mapped
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-txt-secondary">
                      <span>Source Ref</span>
                      <span className="font-mono text-[11px] text-txt-primary truncate max-w-[190px]" title={mcu.primary_datasheet}>
                        {mcu.primary_datasheet}
                      </span>
                    </div>
                  </div>

                  <p className="text-[11px] leading-relaxed text-txt-muted border-t border-border-subtle/70 pt-2.5">
                    {mcu.completeness_note}
                  </p>
                </CardContent>

                <div className="flex items-center justify-between gap-2 border-t border-border-subtle bg-surface-elevated/35 px-5 py-3 rounded-b-xl">
                  <label className="inline-flex items-center gap-2 text-xs text-txt-secondary cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleCompare(mcu.id)}
                      className="h-3.5 w-3.5 rounded border-border-strong bg-canvas accent-accent-cyan"
                    />
                    Compare
                  </label>
                  <Link to={`/mcu-library/${mcu.id}`}>
                    <Button variant="primary" size="sm" icon={<ArrowRight className="h-3.5 w-3.5" />}>
                      Open Spec & Pinout
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Honest Scope Banner */}
      <Card className="border-border-subtle bg-surface-elevated/40">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-5 text-xs text-txt-secondary">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-accent-cyan shrink-0" />
            <span>
              <strong>Evidence Honesty Policy:</strong> Verified pin subsets cite vendor datasheets directly; unparsed
              full-matrix pins stay <code className="text-accent-cyan">PARTIALLY_VERIFIED</code> or{' '}
              <code className="text-txt-primary">UNKNOWN</code> cleanly without synthetic confidence scores.
            </span>
          </div>
          <Link to="/mcu-library/compare" className="inline-flex items-center gap-1 text-accent-cyan hover:underline">
            <Layers className="h-3.5 w-3.5" />
            Open Side-by-Side Comparison
          </Link>
        </CardContent>
      </Card>
    </div>
  );
};
