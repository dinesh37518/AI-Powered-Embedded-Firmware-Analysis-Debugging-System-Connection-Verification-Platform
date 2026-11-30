import { MCU_FULL_SEED_CATALOG } from '@/data/mcuSeedCatalog';
import { getSupabaseClient } from '@/lib/supabaseClient';
import type {
  CandidateValidationRequest,
  ComparisonMetricRow,
  DatasheetSource,
  ElectricalSpecification,
  EvidenceStatus,
  ExtractedCandidateField,
  McuCatalogFilters,
  McuDataSourceMode,
  MCUComparisonResponse,
  MCUDeviceSummary,
  MCUProfileFull,
  PackageDefinition,
  PinPeripheralMapping,
  PinSpec,
  UnsupportedMCUAnalysisResponse,
  UserCandidateMcuRecord,
  ValidationCheckItem,
  ValidationReport,
} from '@/types/mcu';

function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').trim();
  return raw.replace(/\/+$/, '');
}

function shouldSkipNetworkApiProbe(): boolean {
  return import.meta.env.MODE === 'test';
}

async function readFileAsTextSafe(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    return file.text();
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Unable to read uploaded file.'));
    reader.readAsText(file);
  });
}

async function fetchJsonWithTimeout<T>(url: string, init?: RequestInit, timeoutMs = 2200): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(url, { ...init, signal: controller.signal });
    if (!resp.ok) {
      const detail = await resp.text().catch(() => resp.statusText);
      const err = new Error(detail || `HTTP ${resp.status}`) as Error & { status?: number };
      err.status = resp.status;
      throw err;
    }
    return (await resp.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export function toDeviceSummary(profile: MCUProfileFull): MCUDeviceSummary {
  const mappedTotal = profile.packages.reduce((acc, pkg) => acc + pkg.pins.length, 0);
  const physTotal = profile.packages.reduce((acc, pkg) => acc + pkg.pin_count, 0);
  const src = profile.datasheet_sources[0];
  return {
    id: profile.id,
    part_number: profile.part_number,
    manufacturer: profile.manufacturer,
    family: profile.family,
    device_category: profile.device_category,
    architecture: profile.architecture,
    core_type: profile.core_type,
    core_count: profile.core_count,
    cpu_frequency_mhz: profile.core_specs.cpu_frequency_mhz,
    flash_kb: profile.core_specs.flash_kb ?? null,
    flash_note: profile.core_specs.flash_note ?? null,
    sram_kb: profile.core_specs.sram_kb ?? null,
    operating_voltage_summary: profile.core_specs.operating_voltage_summary,
    supported_status: profile.supported_status,
    profile_version: profile.profile_version,
    packages: profile.packages.map((p) => p.package_name),
    peripheral_ids: profile.peripherals.map((p) => p.peripheral_id),
    mapped_pins_total: mappedTotal,
    total_package_pins: physTotal,
    completeness_note: profile.completeness_note,
    primary_datasheet: src ? `${src.document_id} (${src.document_revision})` : 'UNKNOWN',
  };
}

function findLocalExactProfile(idOrPart: string): MCUProfileFull | null {
  const needle = idOrPart.trim().toLowerCase();
  if (!needle) return null;
  if (MCU_FULL_SEED_CATALOG[needle]) return MCU_FULL_SEED_CATALOG[needle];
  for (const profile of Object.values(MCU_FULL_SEED_CATALOG)) {
    if (profile.part_number.toLowerCase() === needle) return profile;
  }
  return null;
}

function filterLocalSummaries(filters?: McuCatalogFilters): MCUDeviceSummary[] {
  const profiles = Object.values(MCU_FULL_SEED_CATALOG);
  const q = (filters?.search || '').trim().toLowerCase();
  return profiles
    .filter((p) => {
      if (q) {
        const hay = [
          p.id,
          p.part_number,
          p.manufacturer,
          p.family,
          p.architecture,
          p.core_type,
          p.completeness_note,
          ...p.peripherals.map((x) => `${x.peripheral_id} ${x.name}`),
          ...p.packages.map((pkg) => pkg.package_name),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters?.manufacturer && p.manufacturer.toLowerCase() !== filters.manufacturer.toLowerCase()) {
        return false;
      }
      if (filters?.family && p.family.toLowerCase() !== filters.family.toLowerCase()) {
        return false;
      }
      if (filters?.architecture && p.architecture.toLowerCase() !== filters.architecture.toLowerCase()) {
        return false;
      }
      if (filters?.peripheral) {
        const perQ = filters.peripheral.toLowerCase();
        if (!p.peripherals.some((x) => x.peripheral_id.toLowerCase() === perQ || x.name.toLowerCase().includes(perQ))) {
          return false;
        }
      }
      if (filters?.package_name) {
        const pkgQ = filters.package_name.toLowerCase();
        if (!p.packages.some((pkg) => pkg.package_name.toLowerCase() === pkgQ)) return false;
      }
      if (filters?.supported_status && p.supported_status !== filters.supported_status) {
        return false;
      }
      if (typeof filters?.min_flash_kb === 'number' && !Number.isNaN(filters.min_flash_kb)) {
        const flash = p.core_specs.flash_kb;
        if (flash === null || flash === undefined || flash < filters.min_flash_kb) return false;
      }
      return true;
    })
    .map(toDeviceSummary);
}

function buildLocalFacets(): Record<string, string[]> {
  const all = Object.values(MCU_FULL_SEED_CATALOG);
  return {
    manufacturers: Array.from(new Set(all.map((p) => p.manufacturer))).sort(),
    families: Array.from(new Set(all.map((p) => p.family))).sort(),
    architectures: Array.from(new Set(all.map((p) => p.architecture))).sort(),
    core_types: Array.from(new Set(all.map((p) => p.core_type))).sort(),
    peripherals: Array.from(new Set(all.flatMap((p) => p.peripherals.map((per) => per.peripheral_id)))).sort(),
    packages: Array.from(new Set(all.flatMap((p) => p.packages.map((pkg) => pkg.package_name)))).sort(),
    statuses: Array.from(new Set(all.map((p) => p.supported_status))).sort(),
  };
}

export async function checkFastApiHealth(): Promise<{
  reachable: boolean;
  devicesLoaded?: number;
  aiConfigured?: boolean;
}> {
  if (shouldSkipNetworkApiProbe()) return { reachable: false };
  try {
    const res = await fetchJsonWithTimeout<{
      status: string;
      catalog_devices_loaded?: number;
      ai_extraction_configured?: boolean;
    }>(`${getApiBaseUrl()}/api/v1/health`, undefined, 1600);
    return {
      reachable: res.status === 'ok',
      devicesLoaded: res.catalog_devices_loaded,
      aiConfigured: res.ai_extraction_configured,
    };
  } catch {
    return { reachable: false };
  }
}

export async function fetchCatalogSummaryList(filters?: McuCatalogFilters): Promise<{
  mode: McuDataSourceMode;
  devices: MCUDeviceSummary[];
  facets: Record<string, string[]>;
}> {
  // 1. Live FastAPI engine if running
  if (!shouldSkipNetworkApiProbe()) {
    try {
      const qs = new URLSearchParams();
      if (filters?.search) qs.set('search', filters.search);
      if (filters?.manufacturer) qs.set('manufacturer', filters.manufacturer);
      if (filters?.family) qs.set('family', filters.family);
      if (filters?.architecture) qs.set('architecture', filters.architecture);
      if (filters?.peripheral) qs.set('peripheral', filters.peripheral);
      if (filters?.package_name) qs.set('package_name', filters.package_name);
      if (filters?.supported_status) qs.set('supported_status', filters.supported_status);
      if (typeof filters?.min_flash_kb === 'number' && !Number.isNaN(filters.min_flash_kb)) {
        qs.set('min_flash_kb', String(filters.min_flash_kb));
      }
      const [devices, facets] = await Promise.all([
        fetchJsonWithTimeout<MCUDeviceSummary[]>(`${getApiBaseUrl()}/api/v1/mcu/devices?${qs.toString()}`),
        fetchJsonWithTimeout<Record<string, string[]>>(`${getApiBaseUrl()}/api/v1/mcu/facets`),
      ]);
      return { mode: 'FASTAPI', devices, facets };
    } catch {
      // Fall through cleanly to Supabase / local snapshot
    }
  }

  // 2. Authenticated Supabase PostgreSQL catalog
  const sb = getSupabaseClient();
  if (sb && !shouldSkipNetworkApiProbe()) {
    try {
      const { data: devRows, error: devErr } = await sb
        .from('mcu_devices')
        .select(
          'id, part_number, device_category, architecture, core_type, core_count, supported_status, profile_version, cpu_frequency_mhz, flash_kb, flash_note, sram_kb, operating_voltage_summary, completeness_note, mcu_manufacturers(name), mcu_families(name), mcu_packages(package_name, pin_count), mcu_datasheet_sources(document_id, document_revision)'
        );
      if (!devErr && devRows && devRows.length > 0) {
        const [{ data: pinRows }, { data: mapRows }] = await Promise.all([
          sb.from('mcu_pins').select('device_id'),
          sb.from('mcu_pin_peripheral_mappings').select('device_id, peripheral_id'),
        ]);
        const pinCounts: Record<string, number> = {};
        for (const r of pinRows || []) {
          pinCounts[r.device_id] = (pinCounts[r.device_id] || 0) + 1;
        }
        const periphSets: Record<string, Set<string>> = {};
        for (const m of mapRows || []) {
          if (!periphSets[m.device_id]) periphSets[m.device_id] = new Set();
          periphSets[m.device_id].add(m.peripheral_id);
        }

        const mappedAll: MCUDeviceSummary[] = (devRows as unknown as Array<Record<string, unknown>>).map((row) => {
          const mfr = row.mcu_manufacturers as { name?: string } | null;
          const fam = row.mcu_families as { name?: string } | null;
          const pkgs = (row.mcu_packages as Array<{ package_name: string; pin_count: number }> | null) || [];
          const srcs = (row.mcu_datasheet_sources as Array<{ document_id: string; document_revision: string }> | null) || [];
          const localMatch = MCU_FULL_SEED_CATALOG[String(row.id)];
          const mergedPeriphs = Array.from(
            new Set([
              ...Array.from(periphSets[String(row.id)] || []),
              ...(localMatch ? localMatch.peripherals.map((x) => x.peripheral_id) : []),
            ])
          );
          return {
            id: String(row.id),
            part_number: String(row.part_number),
            manufacturer: mfr?.name || 'UNKNOWN',
            family: fam?.name || 'UNKNOWN',
            device_category: (row.device_category as MCUDeviceSummary['device_category']) || 'BARE_MCU',
            architecture: String(row.architecture),
            core_type: String(row.core_type),
            core_count: Number(row.core_count),
            cpu_frequency_mhz: Number(row.cpu_frequency_mhz),
            flash_kb: row.flash_kb === null ? null : Number(row.flash_kb),
            flash_note: row.flash_note ? String(row.flash_note) : null,
            sram_kb: row.sram_kb === null ? null : Number(row.sram_kb),
            operating_voltage_summary: String(row.operating_voltage_summary),
            supported_status: row.supported_status as EvidenceStatus,
            profile_version: String(row.profile_version),
            packages: pkgs.map((p) => p.package_name),
            peripheral_ids: mergedPeriphs,
            mapped_pins_total: pinCounts[String(row.id)] || 0,
            total_package_pins: pkgs.reduce((s, p) => s + Number(p.pin_count), 0),
            completeness_note: String(row.completeness_note),
            primary_datasheet: srcs[0] ? `${srcs[0].document_id} (${srcs[0].document_revision})` : 'UNKNOWN',
          };
        });

        const q = (filters?.search || '').trim().toLowerCase();
        const filteredDb = mappedAll.filter((d) => {
          if (
            q &&
            ![
              d.id,
              d.part_number,
              d.manufacturer,
              d.family,
              d.architecture,
              d.core_type,
              d.completeness_note,
              ...d.packages,
              ...d.peripheral_ids,
            ]
              .join(' ')
              .toLowerCase()
              .includes(q)
          ) {
            return false;
          }
          if (filters?.manufacturer && d.manufacturer.toLowerCase() !== filters.manufacturer.toLowerCase()) return false;
          if (filters?.family && d.family.toLowerCase() !== filters.family.toLowerCase()) return false;
          if (filters?.architecture && d.architecture.toLowerCase() !== filters.architecture.toLowerCase()) return false;
          if (filters?.peripheral && !d.peripheral_ids.some((pid) => pid.toLowerCase() === filters.peripheral!.toLowerCase())) return false;
          if (filters?.package_name && !d.packages.some((pkg) => pkg.toLowerCase() === filters.package_name!.toLowerCase())) return false;
          if (filters?.supported_status && d.supported_status !== filters.supported_status) return false;
          if (typeof filters?.min_flash_kb === 'number' && !Number.isNaN(filters.min_flash_kb) && (d.flash_kb === null || d.flash_kb === undefined || d.flash_kb < filters.min_flash_kb)) {
            return false;
          }
          return true;
        });

        const liveFacets: Record<string, string[]> = {
          manufacturers: Array.from(new Set(mappedAll.map((d) => d.manufacturer))).sort(),
          families: Array.from(new Set(mappedAll.map((d) => d.family))).sort(),
          architectures: Array.from(new Set(mappedAll.map((d) => d.architecture))).sort(),
          core_types: Array.from(new Set(mappedAll.map((d) => d.core_type))).sort(),
          peripherals: Array.from(new Set(mappedAll.flatMap((d) => d.peripheral_ids))).sort(),
          packages: Array.from(new Set(mappedAll.flatMap((d) => d.packages))).sort(),
          statuses: Array.from(new Set(mappedAll.map((d) => d.supported_status))).sort(),
        };

        return { mode: 'SUPABASE_DB', devices: filteredDb, facets: liveFacets };
      }
    } catch {
      // Fall back cleanly to synchronized snapshot
    }
  }

  return {
    mode: 'LOCAL_SNAPSHOT',
    devices: filterLocalSummaries(filters),
    facets: buildLocalFacets(),
  };
}

export async function fetchDeviceFull(deviceIdOrPart: string): Promise<{
  mode: McuDataSourceMode;
  profile: MCUProfileFull | null;
}> {
  const needle = deviceIdOrPart.trim();
  if (!needle) return { mode: 'LOCAL_SNAPSHOT', profile: null };

  // 1. Live FastAPI engine
  if (!shouldSkipNetworkApiProbe()) {
    try {
      const profile = await fetchJsonWithTimeout<MCUProfileFull>(
        `${getApiBaseUrl()}/api/v1/mcu/devices/${encodeURIComponent(needle)}`
      );
      return { mode: 'FASTAPI', profile };
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 404) {
        return { mode: 'FASTAPI', profile: null };
      }
    }
  }

  // 2. Authenticated Supabase DB catalog lookup (exact id OR part_number)
  const sb = getSupabaseClient();
  if (sb && !shouldSkipNetworkApiProbe()) {
    try {
      const { data: devRow, error: devErr } = await sb
        .from('mcu_devices')
        .select(
          '*, mcu_manufacturers(id, name), mcu_families(id, name)'
        )
        .or(`id.eq.${needle.toLowerCase()},part_number.ilike.${needle}`)
        .maybeSingle();

      if (!devErr) {
        if (!devRow) return { mode: 'SUPABASE_DB', profile: null };
        const devId = String(devRow.id);
        const [
          { data: pkgRows },
          { data: pinRows },
          { data: mapRows },
          { data: elecRows },
          { data: srcRows },
          { data: valRow },
        ] = await Promise.all([
          sb.from('mcu_packages').select('*').eq('device_id', devId),
          sb.from('mcu_pins').select('*').eq('device_id', devId),
          sb.from('mcu_pin_peripheral_mappings').select('*').eq('device_id', devId),
          sb.from('mcu_electrical_specs').select('*').eq('device_id', devId),
          sb.from('mcu_datasheet_sources').select('*').eq('device_id', devId),
          sb
            .from('mcu_profile_validation_results')
            .select('report_json')
            .eq('device_id', devId)
            .order('validated_at', { ascending: false })
            .limit(1)
            .maybeSingle(),
        ]);

        const mapsByPin: Record<string, PinPeripheralMapping[]> = {};
        for (const m of mapRows || []) {
          const pid = String(m.pin_id);
          if (!mapsByPin[pid]) mapsByPin[pid] = [];
          mapsByPin[pid].push({
            peripheral_id: String(m.peripheral_id),
            instance_name: String(m.instance_name),
            signal_name: String(m.signal_name),
            alternate_function: m.alternate_function ? String(m.alternate_function) : null,
            direction: String(m.direction),
            notes: m.notes ? String(m.notes) : null,
            datasheet_ref: String(m.datasheet_ref),
          });
        }

        const pinsByPkg: Record<string, PinSpec[]> = {};
        for (const row of pinRows || []) {
          const pkgId = String(row.package_id);
          if (!pinsByPkg[pkgId]) pinsByPkg[pkgId] = [];
          pinsByPkg[pkgId].push({
            id: String(row.id),
            package_name: '',
            physical_pin_number: String(row.physical_pin_number),
            gpio_name: String(row.gpio_name),
            port_name: String(row.port_name),
            pin_type: String(row.pin_type),
            input_capable: Boolean(row.input_capable),
            output_capable: Boolean(row.output_capable),
            analog_capable: Boolean(row.analog_capable),
            adc_channel: row.adc_channel ? String(row.adc_channel) : null,
            dac_capable: Boolean(row.dac_capable),
            dac_channel: row.dac_channel ? String(row.dac_channel) : null,
            five_volt_tolerant: row.five_volt_tolerant === null ? null : Boolean(row.five_volt_tolerant),
            max_current_ma: row.max_current_ma === null ? null : Number(row.max_current_ma),
            reset_state: String(row.reset_state),
            alternate_functions: Array.isArray(row.alternate_functions) ? row.alternate_functions.map(String) : [],
            peripheral_mappings: mapsByPin[String(row.id)] || [],
            restrictions: row.restrictions ? String(row.restrictions) : null,
            datasheet_ref: String(row.datasheet_ref),
            verification_status: row.verification_status as EvidenceStatus,
          });
        }

        const packages: PackageDefinition[] = (pkgRows || []).map((pkg) => {
          const pkgName = String(pkg.package_name);
          const pins = (pinsByPkg[String(pkg.id)] || []).map((pin) => ({ ...pin, package_name: pkgName }));
          return {
            id: String(pkg.id),
            package_name: pkgName,
            pin_count: Number(pkg.pin_count),
            geometry_type: String(pkg.geometry_type),
            diagram_verified: Boolean(pkg.diagram_verified),
            package_notes: String(pkg.package_notes),
            pins,
          };
        });

        const seedRef = MCU_FULL_SEED_CATALOG[devId];
        const mfrObj = devRow.mcu_manufacturers as { id?: string; name?: string } | null;
        const famObj = devRow.mcu_families as { id?: string; name?: string } | null;

        const profile: MCUProfileFull = {
          id: devId,
          part_number: String(devRow.part_number),
          manufacturer_id: String(devRow.manufacturer_id),
          manufacturer: mfrObj?.name || seedRef?.manufacturer || 'UNKNOWN',
          family_id: String(devRow.family_id),
          family: famObj?.name || seedRef?.family || 'UNKNOWN',
          device_category: devRow.device_category as MCUProfileFull['device_category'],
          architecture: String(devRow.architecture),
          core_type: String(devRow.core_type),
          core_count: Number(devRow.core_count),
          revision: devRow.revision ? String(devRow.revision) : null,
          supported_status: devRow.supported_status as EvidenceStatus,
          profile_version: String(devRow.profile_version),
          completeness_note: String(devRow.completeness_note),
          core_specs: {
            cpu_architecture: seedRef?.core_specs.cpu_architecture || String(devRow.architecture),
            core_type: String(devRow.core_type),
            core_count: Number(devRow.core_count),
            cpu_frequency_mhz: Number(devRow.cpu_frequency_mhz),
            flash_kb: devRow.flash_kb === null ? null : Number(devRow.flash_kb),
            flash_note: devRow.flash_note ? String(devRow.flash_note) : null,
            sram_kb: devRow.sram_kb === null ? null : Number(devRow.sram_kb),
            eeprom_kb: devRow.eeprom_kb === null ? null : Number(devRow.eeprom_kb),
            rom_note: String(devRow.rom_note),
            dma_capabilities: String(devRow.dma_capabilities),
            interrupt_controller: String(devRow.interrupt_controller),
            clock_architecture: String(devRow.clock_architecture),
            operating_voltage_summary: String(devRow.operating_voltage_summary),
            temperature_range_c: devRow.temperature_range_c ? String(devRow.temperature_range_c) : null,
            special_features: Array.isArray(devRow.special_features) ? devRow.special_features.map(String) : [],
            strapping_pins: Array.isArray(devRow.strapping_pins) ? devRow.strapping_pins.map(String) : [],
          },
          packages,
          peripherals: seedRef?.peripherals || [],
          electrical_specs: (elecRows || []).map(
            (e): ElectricalSpecification => ({
              id: String(e.id),
              category: e.spec_category as ElectricalSpecification['category'],
              parameter_name: String(e.parameter_name),
              symbol: String(e.symbol),
              min_value: e.min_value === null ? null : Number(e.min_value),
              typical_value: e.typical_value === null ? null : Number(e.typical_value),
              max_value: e.max_value === null ? null : Number(e.max_value),
              unit: String(e.unit),
              conditions: String(e.conditions),
              datasheet_ref: String(e.datasheet_ref),
              verification_status: e.verification_status as EvidenceStatus,
            })
          ),
          datasheet_sources: (srcRows || []).map(
            (s): DatasheetSource => ({
              id: String(s.id),
              manufacturer: String(s.manufacturer),
              document_title: String(s.document_title),
              document_id: String(s.document_id),
              document_revision: String(s.document_revision),
              official_url: s.official_url ? String(s.official_url) : null,
              page_number: s.page_number ? String(s.page_number) : null,
              section_ref: String(s.section_ref),
              supported_scope: String(s.supported_scope),
              verification_status: s.verification_status as EvidenceStatus,
              last_reviewed_date: String(s.last_reviewed_date),
            })
          ),
          validation_report: (valRow?.report_json as ValidationReport | null) || seedRef?.validation_report || null,
        };
        return { mode: 'SUPABASE_DB', profile };
      }
    } catch {
      // Fallback safely
    }
  }

  return {
    mode: 'LOCAL_SNAPSHOT',
    profile: findLocalExactProfile(needle),
  };
}

export async function compareMcuDevices(deviceIds: string[]): Promise<{
  mode: McuDataSourceMode;
  comparison: MCUComparisonResponse;
}> {
  if (deviceIds.length < 2 || deviceIds.length > 4) {
    throw new Error('Select between 2 and 4 supported MCUs to compare.');
  }

  if (!shouldSkipNetworkApiProbe()) {
    try {
      const comparison = await fetchJsonWithTimeout<MCUComparisonResponse>(
        `${getApiBaseUrl()}/api/v1/mcu/compare`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ device_ids: deviceIds }),
        },
        3000
      );
      return { mode: 'FASTAPI', comparison };
    } catch {
      // Fall back to deterministic frontend engine
    }
  }

  const fetchedResults = await Promise.all(deviceIds.map((id) => fetchDeviceFull(id)));
  const profiles = fetchedResults
    .map((r) => r.profile)
    .filter((p): p is MCUProfileFull => p !== null);
  const resolvedMode: McuDataSourceMode = fetchedResults.some((r) => r.mode === 'SUPABASE_DB')
    ? 'SUPABASE_DB'
    : 'LOCAL_SNAPSHOT';

  if (profiles.length < 2) {
    throw new Error('Selected device IDs could not be resolved cleanly.');
  }

  const citations: Record<string, string> = {};
  for (const p of profiles) {
    const s = p.datasheet_sources[0];
    citations[p.id] = s ? `${s.document_id} (${s.document_revision})` : 'UNKNOWN';
  }

  const row = (dimension: string, category: string, fn: (p: MCUProfileFull) => string, note?: string): ComparisonMetricRow => {
    const values: Record<string, string> = {};
    for (const p of profiles) values[p.id] = fn(p);
    const distinct = new Set(Object.values(values)).size;
    return {
      dimension,
      category,
      values,
      difference_note: note ?? (distinct > 1 ? 'Differs across selected devices' : undefined),
      evidence_citations: citations,
    };
  };

  const matrix: ComparisonMetricRow[] = [
    row(
      'Device Classification',
      'Identity',
      (p) => (p.device_category === 'RF_MODULE_SOC' ? 'RF Module w/ Integrated SoC + Flash' : 'Bare Microcontroller (IC)')
    ),
    row('Manufacturer & Family', 'Identity', (p) => `${p.manufacturer} — ${p.family}`),
    row('CPU Architecture', 'Core & Compute', (p) => p.core_specs.cpu_architecture),
    row('Core Count & Max Clock', 'Core & Compute', (p) => `${p.core_count}x ${p.core_type} @ ${p.core_specs.cpu_frequency_mhz} MHz`),
    row('Program Flash Memory', 'Memory', (p) =>
      p.core_specs.flash_kb === null || p.core_specs.flash_kb === undefined
        ? 'UNKNOWN'
        : p.core_specs.flash_kb === 0
          ? `0 KB on-die (${p.core_specs.flash_note || 'External QSPI required'})`
          : p.device_category === 'RF_MODULE_SOC'
            ? `${p.core_specs.flash_kb} KB (${p.core_specs.flash_note})`
            : `${p.core_specs.flash_kb} KB Internal Flash`
    ),
    row(
      'SRAM / EEPROM',
      'Memory',
      (p) =>
        `${p.core_specs.sram_kb ?? 'UNKNOWN'} KB SRAM / ${p.core_specs.eeprom_kb ? `${p.core_specs.eeprom_kb} KB EEPROM` : 'No dedicated EEPROM'}`
    ),
    row('Supported Packages', 'Packages & Pins', (p) => p.packages.map((x) => `${x.package_name} (${x.pin_count} pins)`).join(', ')),
    row('Verified Pin Coverage', 'Packages & Pins', (p) => p.packages.map((x) => `${x.package_name}: ${x.pins.length}/${x.pin_count}`).join(', ')),
    row('Operating Voltage Summary', 'Electrical', (p) => p.core_specs.operating_voltage_summary),
    row('Verification Status', 'Evidence', (p) => p.supported_status),
  ];

  const highlights: string[] = [];
  const cats = new Set(profiles.map((p) => p.device_category));
  if (cats.has('RF_MODULE_SOC') && cats.has('BARE_MCU')) {
    highlights.push('Architectural Boundary: Comparing RF module(s) with integrated SPI flash/shielding against bare microcontroller ICs.');
  }
  if (profiles.some((p) => p.core_specs.flash_kb === 0)) {
    highlights.push('Memory Topology: RP2040 has 0 KB internal Flash and requires external QSPI NOR Flash.');
  }
  if (profiles.some((p) => p.id === 'stm32f103c8') && profiles.some((p) => p.id.startsWith('stm32f4'))) {
    highlights.push('STM32 Pin-Mux Model: STM32F103C8 uses AFIO_MAPR peripheral remapping, whereas STM32F401RE/F407VG use per-pin AF0–AF15 registers.');
  }
  if (profiles.some((p) => p.id === 'atmega328p')) {
    highlights.push('ATmega328P Package Rule: TQFP-32 exposes ADC6/ADC7 unavailable on DIP-28, and clock max scales with supply voltage.');
  }

  return {
    mode: resolvedMode,
    comparison: {
      devices: profiles.map(toDeviceSummary),
      matrix,
      architectural_highlights: highlights,
      limitations_note: 'Values reflect verified datasheet subsets only; unparsed details stay UNKNOWN rather than guessed.',
    },
  };
}

export async function analyzeUnsupportedMcu(params: {
  requestedPartNumber: string;
  file?: File | null;
  allowAiFallback?: boolean;
}): Promise<{ mode: McuDataSourceMode; analysis: UnsupportedMCUAnalysisResponse }> {
  const part = params.requestedPartNumber.trim();
  if (part.length < 2) throw new Error('Enter a microcontroller part number (at least 2 characters).');

  if (!shouldSkipNetworkApiProbe()) {
    try {
      const formData = new FormData();
      formData.append('requested_part_number', part);
      formData.append('allow_ai_fallback', String(Boolean(params.allowAiFallback)));
      if (params.file) formData.append('datasheet', params.file);
      const analysis = await fetchJsonWithTimeout<UnsupportedMCUAnalysisResponse>(
        `${getApiBaseUrl()}/api/v1/mcu/unsupported/analyze`,
        { method: 'POST', body: formData },
        8000
      );
      return { mode: 'FASTAPI', analysis };
    } catch (err) {
      const status = (err as { status?: number }).status;
      if (status === 400) throw err;
    }
  }

  const existingCheck = await fetchDeviceFull(part);
  if (existingCheck.profile) {
    const existing = existingCheck.profile;
    return {
      mode: existingCheck.mode,
      analysis: {
        requested_part_number: part,
        matched_verified_id: existing.id,
        classification: 'SUPPORTED',
        explanation: `'${existing.part_number}' is already in the verified catalog (${existing.supported_status}).`,
        total_pages_scanned: 0,
        extracted_candidates: [],
        next_steps: [`Open /mcu-library/${existing.id} for full pinouts and electrical ratings.`],
      },
    };
  }

  if (!params.file) {
    return {
      mode: 'LOCAL_SNAPSHOT',
      analysis: {
        requested_part_number: part,
        matched_verified_id: null,
        classification: 'UNSUPPORTED',
        explanation: `'${part}' is not in the SemiconAI verified MCU catalog. Sibling parts are never substituted. Upload an official datasheet (PDF via FastAPI, or plain-text/markdown excerpt offline) to inspect candidate specs.`,
        total_pages_scanned: 0,
        extracted_candidates: [],
        next_steps: [
          'Download the official vendor PDF datasheet.',
          'Run the FastAPI backend on port 8000 for multi-page PDF parsing, or upload a plain-text datasheet excerpt.',
          'Confirm extracted UNVERIFIED fields explicitly before validation.',
        ],
      },
    };
  }

  const lower = params.file.name.toLowerCase();
  if (lower.endsWith('.pdf')) {
    return {
      mode: 'LOCAL_SNAPSHOT',
      analysis: {
        requested_part_number: part,
        matched_verified_id: null,
        classification: 'UNSUPPORTED',
        source_filename: params.file.name,
        total_pages_scanned: 0,
        extracted_candidates: [],
        explanation:
          'Binary PDF datasheet parsing requires the FastAPI Python backend (`pypdf` service at VITE_API_BASE_URL). Start `uvicorn semiconai_api.main:app` or enter verified parameters manually below.',
        next_steps: [
          'Start the FastAPI backend to enable automatic page-cited PDF extraction.',
          'Or enter candidate specifications below and mark confirmed fields manually.',
        ],
      },
    };
  }

  const txt = await readFileAsTextSafe(params.file);
  const candidates: ExtractedCandidateField[] = [];
  const tryMatch = (field: string, regex: RegExp, fmt: (m: RegExpMatchArray) => string) => {
    const m = txt.match(regex);
    if (m && m[0]) {
      const idx = m.index ?? 0;
      candidates.push({
        field_name: field,
        extracted_value: fmt(m),
        page_number: 1,
        excerpt: txt.slice(Math.max(0, idx - 40), Math.min(txt.length, idx + 120)).replace(/\s+/g, ' ').trim(),
        status: 'UNVERIFIED',
        user_confirmed: false,
      });
    }
  };
  tryMatch('core_type', /\b(ARM\s+Cortex-M(?:0\+|0|3|4F?|7|33)|RISC-V|Xtensa\s+LX[67]|AVR)\b/i, (m) => m[1]);
  tryMatch('cpu_frequency_mhz', /(?:up\s+to|max|@)\s*(\d{1,3})\s*MHz\b/i, (m) => `${m[1]} MHz`);
  tryMatch('operating_voltage_range', /(\d\.\d{1,2})\s*(?:V)?\s*(?:to|–|-)\s*(\d\.\d{1,2})\s*V\b/i, (m) => `${m[1]}V – ${m[2]}V`);

  return {
    mode: 'LOCAL_SNAPSHOT',
    analysis: {
      requested_part_number: part,
      matched_verified_id: null,
      classification: 'USER_CANDIDATE',
      source_filename: params.file.name,
      total_pages_scanned: 1,
      extracted_candidates: candidates,
      explanation: `Extracted ${candidates.length} UNVERIFIED candidate field(s) from text file '${params.file.name}'. Review carefully before confirming.`,
      next_steps: ['Confirm extracted fields against the official vendor datasheet before saving.'],
    },
  };
}

export async function validateCandidateMcu(req: CandidateValidationRequest): Promise<{
  mode: McuDataSourceMode;
  report: ValidationReport;
}> {
  if (!shouldSkipNetworkApiProbe()) {
    try {
      const report = await fetchJsonWithTimeout<ValidationReport>(
        `${getApiBaseUrl()}/api/v1/mcu/unsupported/validate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(req),
        },
        3000
      );
      return { mode: 'FASTAPI', report };
    } catch {
      // Offline validation fallback mirrors Python rules cleanly
    }
  }

  const checks: ValidationCheckItem[] = [];
  const hasSource = Boolean(req.official_datasheet_url?.trim()) || req.user_confirmed_fields.length > 0;
  const vMin = req.operating_voltage_min_v;
  const vMax = req.operating_voltage_max_v;
  const vAbs = req.abs_max_voltage_v;
  const badRange =
    (vMin !== undefined && vMax !== undefined && vMin > vMax) ||
    (vMax !== undefined && vAbs !== undefined && vMax > vAbs) ||
    (vMin !== undefined && vMin < 0);

  checks.push({
    rule_id: 'VAL-08',
    rule_name: 'Official Datasheet Source Grounding',
    status: hasSource ? 'PARTIALLY_VERIFIED' : 'UNKNOWN',
    passed: hasSource,
    severity: hasSource ? 'INFO' : 'ERROR',
    message: hasSource
      ? 'Datasheet reference or user-confirmed review recorded for candidate device.'
      : 'Missing official datasheet reference URL or confirmed fields.',
  });
  checks.push({
    rule_id: 'VAL-10',
    rule_name: 'Electrical Numerical Bounds & Operating Range Sanity',
    status: badRange ? 'SUSPECTED' : vMin !== undefined && vMax !== undefined ? 'VERIFIED' : 'UNKNOWN',
    passed: !badRange && vMin !== undefined && vMax !== undefined,
    severity: badRange ? 'ERROR' : 'WARNING',
    message: badRange
      ? 'Voltage bounds contain invalid min > max or recommended > abs-max contradiction.'
      : vMin !== undefined && vMax !== undefined
        ? `Operating range ${vMin}V–${vMax}V is consistent.`
        : 'Supply voltage bounds not supplied yet.',
  });

  const errors = checks.filter((c) => !c.passed && c.severity === 'ERROR').length;
  const warnings = checks.filter((c) => c.severity === 'WARNING').length;
  const overall: EvidenceStatus = !hasSource ? 'UNKNOWN' : errors > 0 ? 'SUSPECTED' : 'PARTIALLY_VERIFIED';

  return {
    mode: 'LOCAL_SNAPSHOT',
    report: {
      device_id: `candidate-${req.requested_part_number.toLowerCase()}`,
      profile_version: 'candidate-draft',
      overall_status: overall,
      checks_total: checks.length,
      checks_passed: checks.filter((c) => c.passed).length,
      warnings_count: warnings,
      errors_count: errors,
      mapped_pins_count: 0,
      package_pin_totals: req.package_name && req.pin_count ? { [req.package_name]: req.pin_count } : {},
      checks,
    },
  };
}

export async function listUserCandidates(ownerId: string): Promise<UserCandidateMcuRecord[]> {
  const sb = getSupabaseClient();
  if (!sb || shouldSkipNetworkApiProbe()) return [];
  const { data, error } = await sb
    .from('user_candidate_mcu_profiles')
    .select('*')
    .eq('owner_id', ownerId)
    .order('updated_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as UserCandidateMcuRecord[];
}

export async function saveUserCandidate(params: {
  ownerId: string;
  projectId?: string | null;
  requestedPartNumber: string;
  manufacturer?: string | null;
  candidateStatus: UserCandidateMcuRecord['candidate_status'];
  sourceFilename?: string | null;
  extractedSpecs: ExtractedCandidateField[];
  validationReport?: ValidationReport | null;
  userNotes?: string | null;
}): Promise<UserCandidateMcuRecord> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase authentication session is required to persist candidate MCU profiles.');
  const { data, error } = await sb
    .from('user_candidate_mcu_profiles')
    .insert({
      owner_id: params.ownerId,
      project_id: params.projectId || null,
      requested_part_number: params.requestedPartNumber.trim(),
      manufacturer: params.manufacturer?.trim() || null,
      candidate_status: params.candidateStatus,
      source_filename: params.sourceFilename || null,
      extracted_specs: params.extractedSpecs,
      validation_report: params.validationReport || null,
      user_notes: params.userNotes?.trim() || null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as UserCandidateMcuRecord;
}

export async function deleteUserCandidate(candidateId: string): Promise<void> {
  const sb = getSupabaseClient();
  if (!sb) throw new Error('Supabase client is not configured.');
  const { error } = await sb.from('user_candidate_mcu_profiles').delete().eq('id', candidateId);
  if (error) throw new Error(error.message);
}
