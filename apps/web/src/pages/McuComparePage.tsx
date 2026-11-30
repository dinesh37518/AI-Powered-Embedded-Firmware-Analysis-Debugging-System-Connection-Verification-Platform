import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Cpu,
  GitCompare,
  Sparkles,
} from 'lucide-react';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { DeviceCategoryBadge, McuStatusBadge } from '@/components/mcu/McuStatusBadge';
import { MCU_FULL_SEED_CATALOG } from '@/data/mcuSeedCatalog';
import { compareMcuDevices, toDeviceSummary } from '@/services/mcuIntelligenceService';
import type { MCUComparisonResponse, McuDataSourceMode } from '@/types/mcu';

const ALL_DEVICE_OPTIONS = Object.values(MCU_FULL_SEED_CATALOG).map(toDeviceSummary);

const PRESETS: Array<{ label: string; ids: string[] }> = [
  {
    label: 'STM32 Variants (F401RE / F103C8 / F407VG)',
    ids: ['stm32f401re', 'stm32f103c8', 'stm32f407vg'],
  },
  {
    label: 'Cross-Architecture (F401RE / ESP32 / RP2040 / ATmega328P)',
    ids: ['stm32f401re', 'esp32-wroom-32', 'rp2040', 'atmega328p'],
  },
];

export const McuComparePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialIds = (searchParams.get('ids') || 'stm32f401re,esp32-wroom-32,rp2040')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((id) => Boolean(MCU_FULL_SEED_CATALOG[id]));

  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.length >= 2 ? initialIds.slice(0, 4) : ['stm32f401re', 'esp32-wroom-32', 'rp2040']
  );
  const [result, setResult] = useState<MCUComparisonResponse | null>(null);
  const [sourceMode, setSourceMode] = useState<McuDataSourceMode>('LOCAL_SNAPSHOT');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (selectedIds.length < 2) {
      setError('Select at least 2 MCUs to build a side-by-side comparison matrix.');
      return;
    }
    let cancelled = false;
    setError(null);
    compareMcuDevices(selectedIds)
      .then((res) => {
        if (cancelled) return;
        setResult(res.comparison);
        setSourceMode(res.mode);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to compare selected MCUs.');
      });
    return () => {
      cancelled = true;
    };
  }, [selectedIds]);

  const toggleDevice = (id: string) => {
    setSelectedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : prev.length >= 4
          ? [...prev.slice(1), id]
          : [...prev, id];
      setSearchParams({ ids: next.join(',') }, { replace: true });
      return next;
    });
  };

  const applyPreset = (ids: string[]) => {
    setSelectedIds(ids);
    setSearchParams({ ids: ids.join(',') }, { replace: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Breadcrumbs
            items={[
              { label: 'Dashboard', to: '/' },
              { label: 'MCU Intelligence', to: '/mcu-library' },
              { label: 'Multi-MCU Comparison' },
            ]}
          />
          <h1 className="mt-1.5 text-xl font-bold tracking-tight text-txt-primary flex items-center gap-2.5">
            <GitCompare className="h-5 w-5 text-accent-cyan" />
            Evidence-Driven Multi-MCU Comparison
          </h1>
          <p className="mt-1 max-w-3xl text-xs sm:text-sm text-txt-secondary">
            Compare 2 to 4 target architectures side-by-side with explicit datasheet citations, RF-module vs bare-die
            boundaries, memory topology, voltage limits, and honest UNKNOWN handling.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-md border border-border-subtle bg-surface-elevated px-2.5 py-1 text-[11px] font-mono text-txt-secondary">
            Source: {sourceMode}
          </span>
          <Link to="/mcu-library">
            <Button variant="secondary" size="sm" icon={<ArrowLeft className="h-3.5 w-3.5" />}>
              Back to Catalog
            </Button>
          </Link>
        </div>
      </div>

      {/* Selector & Presets */}
      <Card>
        <CardHeader className="py-3">
          <CardTitle className="text-xs uppercase tracking-wider text-txt-secondary">
            Select 2–4 Supported Devices ({selectedIds.length}/4 active)
          </CardTitle>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.ids)}
                className="rounded-md border border-border-subtle bg-canvas px-2.5 py-1 text-[11px] text-accent-cyan hover:border-accent-cyan transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2.5 pt-4">
          {ALL_DEVICE_OPTIONS.map((mcu) => {
            const active = selectedIds.includes(mcu.id);
            return (
              <button
                key={mcu.id}
                type="button"
                onClick={() => toggleDevice(mcu.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-mono transition-all ${
                  active
                    ? 'border-accent-cyan bg-cyan-500/15 text-accent-cyan font-semibold shadow-panel'
                    : 'border-border-subtle bg-canvas text-txt-secondary hover:border-border-strong'
                }`}
              >
                <Cpu className="h-3.5 w-3.5" />
                {mcu.part_number}
              </button>
            );
          })}
        </CardContent>
      </Card>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          {error}
        </div>
      )}

      {result && !error && (
        <>
          {/* Architectural Highlights */}
          <Card className="border-cyan-500/25 bg-cyan-500/5">
            <CardHeader className="py-3">
              <CardTitle className="flex items-center gap-2 text-xs uppercase tracking-wider text-accent-cyan">
                <Sparkles className="h-3.5 w-3.5" />
                Deterministic Architectural Highlights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 pt-3 text-xs text-txt-secondary">
              {result.architectural_highlights.map((item) => (
                <div key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-cyan" />
                  <span>{item}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Matrix Table */}
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border-subtle bg-surface-elevated/60">
                  <tr>
                    <th className="px-4 py-3 text-[10px] uppercase tracking-wider text-txt-muted w-48">
                      Engineering Dimension
                    </th>
                    {result.devices.map((dev) => (
                      <th key={dev.id} className="px-4 py-3 min-w-[200px]">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            to={`/mcu-library/${dev.id}`}
                            className="font-mono text-sm font-bold text-accent-cyan hover:underline"
                          >
                            {dev.part_number}
                          </Link>
                          <DeviceCategoryBadge category={dev.device_category} />
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-normal text-txt-muted">
                          <McuStatusBadge status={dev.supported_status} />
                          <span>{dev.primary_datasheet}</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {result.matrix.map((row) => (
                    <tr key={row.dimension} className="hover:bg-surface-elevated/35 align-top">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-txt-primary">{row.dimension}</div>
                        <div className="text-[10px] uppercase tracking-wider text-txt-muted">{row.category}</div>
                      </td>
                      {result.devices.map((dev) => {
                        const val = row.values[dev.id] || 'UNKNOWN';
                        const isUnknown = val.includes('UNKNOWN');
                        return (
                          <td
                            key={`${row.dimension}-${dev.id}`}
                            className={`px-4 py-3 font-mono text-[11px] leading-relaxed ${
                              isUnknown ? 'text-amber-300' : 'text-txt-primary'
                            }`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-border-subtle bg-surface-elevated/30 px-4 py-2.5 text-[11px] text-txt-muted">
              {result.limitations_note}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};
