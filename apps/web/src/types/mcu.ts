/** TypeScript contracts for SemiconAI Phase 04 MCU Intelligence Engine. */

export type EvidenceStatus =
  | 'VERIFIED'
  | 'PARTIALLY_VERIFIED'
  | 'SUSPECTED'
  | 'UNKNOWN'
  | 'UNSUPPORTED';

export type DeviceCategory = 'BARE_MCU' | 'RF_MODULE_SOC';

export type ElectricalSpecCategory =
  | 'RECOMMENDED_OPERATING'
  | 'ABSOLUTE_MAXIMUM'
  | 'TYPICAL'
  | 'MAXIMUM_RATING';

export interface DatasheetSource {
  id: string;
  manufacturer: string;
  document_title: string;
  document_id: string;
  document_revision: string;
  official_url?: string | null;
  page_number?: string | null;
  section_ref: string;
  supported_scope: string;
  verification_status: EvidenceStatus;
  last_reviewed_date: string;
}

export interface ElectricalSpecification {
  id: string;
  category: ElectricalSpecCategory;
  parameter_name: string;
  symbol: string;
  min_value?: number | null;
  typical_value?: number | null;
  max_value?: number | null;
  unit: string;
  conditions: string;
  datasheet_ref: string;
  verification_status: EvidenceStatus;
}

export interface PinPeripheralMapping {
  peripheral_id: string;
  instance_name: string;
  signal_name: string;
  alternate_function?: string | null;
  direction: string;
  notes?: string | null;
  datasheet_ref: string;
}

export interface PinSpec {
  id: string;
  package_name: string;
  physical_pin_number: string;
  gpio_name: string;
  port_name: string;
  pin_type: string;
  input_capable: boolean;
  output_capable: boolean;
  analog_capable: boolean;
  adc_channel?: string | null;
  dac_capable: boolean;
  dac_channel?: string | null;
  five_volt_tolerant?: boolean | null;
  max_current_ma?: number | null;
  reset_state: string;
  alternate_functions: string[];
  peripheral_mappings: PinPeripheralMapping[];
  restrictions?: string | null;
  datasheet_ref: string;
  verification_status: EvidenceStatus;
}

export interface PackageDefinition {
  id: string;
  package_name: string;
  pin_count: number;
  geometry_type: string;
  diagram_verified: boolean;
  package_notes: string;
  pins: PinSpec[];
}

export interface PeripheralSummary {
  peripheral_id: string;
  name: string;
  instance_count: string;
  max_clock_or_rate?: string | null;
  notes: string;
  verification_status: EvidenceStatus;
}

export interface CoreSpecifications {
  cpu_architecture: string;
  core_type: string;
  core_count: number;
  cpu_frequency_mhz: number;
  flash_kb?: number | null;
  flash_note?: string | null;
  sram_kb?: number | null;
  eeprom_kb?: number | null;
  rom_note: string;
  dma_capabilities: string;
  interrupt_controller: string;
  clock_architecture: string;
  operating_voltage_summary: string;
  temperature_range_c?: string | null;
  special_features: string[];
  strapping_pins: string[];
}

export interface ValidationCheckItem {
  rule_id: string;
  rule_name: string;
  status: EvidenceStatus;
  passed: boolean;
  severity: 'INFO' | 'WARNING' | 'ERROR';
  message: string;
  evidence_ref?: string | null;
}

export interface ValidationReport {
  device_id: string;
  profile_version: string;
  overall_status: EvidenceStatus;
  checks_total: number;
  checks_passed: number;
  warnings_count: number;
  errors_count: number;
  mapped_pins_count: number;
  package_pin_totals: Record<string, number>;
  checks: ValidationCheckItem[];
}

export interface MCUProfileFull {
  id: string;
  part_number: string;
  manufacturer_id: string;
  manufacturer: string;
  family_id: string;
  family: string;
  device_category: DeviceCategory;
  architecture: string;
  core_type: string;
  core_count: number;
  revision?: string | null;
  supported_status: EvidenceStatus;
  profile_version: string;
  completeness_note: string;
  core_specs: CoreSpecifications;
  packages: PackageDefinition[];
  peripherals: PeripheralSummary[];
  electrical_specs: ElectricalSpecification[];
  datasheet_sources: DatasheetSource[];
  validation_report?: ValidationReport | null;
}

export interface MCUDeviceSummary {
  id: string;
  part_number: string;
  manufacturer: string;
  family: string;
  device_category: DeviceCategory;
  architecture: string;
  core_type: string;
  core_count: number;
  cpu_frequency_mhz: number;
  flash_kb?: number | null;
  flash_note?: string | null;
  sram_kb?: number | null;
  operating_voltage_summary: string;
  supported_status: EvidenceStatus;
  profile_version: string;
  packages: string[];
  peripheral_ids: string[];
  mapped_pins_total: number;
  total_package_pins: number;
  completeness_note: string;
  primary_datasheet: string;
}

export interface ComparisonMetricRow {
  dimension: string;
  category: string;
  values: Record<string, string>;
  difference_note?: string | null;
  evidence_citations: Record<string, string>;
}

export interface MCUComparisonResponse {
  devices: MCUDeviceSummary[];
  matrix: ComparisonMetricRow[];
  architectural_highlights: string[];
  limitations_note: string;
}

export interface ExtractedCandidateField {
  field_name: string;
  extracted_value: string;
  page_number?: number | null;
  excerpt: string;
  status: string;
  user_confirmed: boolean;
}

export interface UnsupportedMCUAnalysisResponse {
  requested_part_number: string;
  matched_verified_id?: string | null;
  classification: 'SUPPORTED' | 'UNSUPPORTED' | 'USER_CANDIDATE';
  explanation: string;
  source_filename?: string | null;
  total_pages_scanned: number;
  extracted_candidates: ExtractedCandidateField[];
  validation_report?: ValidationReport | null;
  next_steps: string[];
}

export interface CandidateValidationRequest {
  requested_part_number: string;
  manufacturer?: string;
  architecture?: string;
  core_type?: string;
  cpu_frequency_mhz?: number;
  flash_kb?: number;
  sram_kb?: number;
  package_name?: string;
  pin_count?: number;
  operating_voltage_min_v?: number;
  operating_voltage_max_v?: number;
  abs_max_voltage_v?: number;
  official_datasheet_url?: string;
  user_confirmed_fields: string[];
}

export interface UserCandidateMcuRecord {
  id: string;
  owner_id: string;
  project_id?: string | null;
  requested_part_number: string;
  manufacturer?: string | null;
  candidate_status: 'UNVERIFIED' | 'USER_CONFIRMED' | 'NEEDS_REVIEW' | 'UNSUPPORTED';
  source_filename?: string | null;
  extracted_specs: ExtractedCandidateField[];
  validation_report?: ValidationReport | null;
  user_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface McuCatalogFilters {
  search?: string;
  manufacturer?: string;
  family?: string;
  architecture?: string;
  peripheral?: string;
  package_name?: string;
  supported_status?: string;
  min_flash_kb?: number;
}

export type McuDataSourceMode = 'FASTAPI' | 'SUPABASE_DB' | 'LOCAL_SNAPSHOT';
