"""Pydantic v2 data models for SemiconAI Phase 04 MCU Intelligence Engine."""

from __future__ import annotations

from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class EvidenceStatus(str, Enum):
    VERIFIED = "VERIFIED"
    PARTIALLY_VERIFIED = "PARTIALLY_VERIFIED"
    SUSPECTED = "SUSPECTED"
    UNKNOWN = "UNKNOWN"
    UNSUPPORTED = "UNSUPPORTED"


class DeviceCategory(str, Enum):
    BARE_MCU = "BARE_MCU"
    RF_MODULE_SOC = "RF_MODULE_SOC"


class ElectricalSpecCategory(str, Enum):
    RECOMMENDED_OPERATING = "RECOMMENDED_OPERATING"
    ABSOLUTE_MAXIMUM = "ABSOLUTE_MAXIMUM"
    TYPICAL = "TYPICAL"
    MAXIMUM_RATING = "MAXIMUM_RATING"


class DatasheetSource(BaseModel):
    id: str
    manufacturer: str
    document_title: str
    document_id: str
    document_revision: str
    official_url: Optional[str] = None
    page_number: Optional[str] = None
    section_ref: str
    supported_scope: str
    verification_status: EvidenceStatus
    last_reviewed_date: str


class ElectricalSpecification(BaseModel):
    id: str
    category: ElectricalSpecCategory
    parameter_name: str
    symbol: str
    min_value: Optional[float] = None
    typical_value: Optional[float] = None
    max_value: Optional[float] = None
    unit: str
    conditions: str
    datasheet_ref: str
    verification_status: EvidenceStatus


class PinPeripheralMapping(BaseModel):
    peripheral_id: str
    instance_name: str
    signal_name: str
    alternate_function: Optional[str] = None
    direction: str = "BIDIR"
    notes: Optional[str] = None
    datasheet_ref: str


class PinSpec(BaseModel):
    id: str
    package_name: str
    physical_pin_number: str
    gpio_name: str
    port_name: str
    pin_type: str
    input_capable: bool = True
    output_capable: bool = True
    analog_capable: bool = False
    adc_channel: Optional[str] = None
    dac_capable: bool = False
    dac_channel: Optional[str] = None
    five_volt_tolerant: Optional[bool] = None
    max_current_ma: Optional[float] = None
    reset_state: str = "UNKNOWN"
    alternate_functions: list[str] = Field(default_factory=list)
    peripheral_mappings: list[PinPeripheralMapping] = Field(default_factory=list)
    restrictions: Optional[str] = None
    datasheet_ref: str
    verification_status: EvidenceStatus = EvidenceStatus.VERIFIED


class PackageDefinition(BaseModel):
    id: str
    package_name: str
    pin_count: int = Field(gt=0)
    geometry_type: str
    diagram_verified: bool = False
    package_notes: str
    pins: list[PinSpec] = Field(default_factory=list)


class PeripheralSummary(BaseModel):
    peripheral_id: str
    name: str
    instance_count: str
    max_clock_or_rate: Optional[str] = None
    notes: str
    verification_status: EvidenceStatus = EvidenceStatus.VERIFIED


class CoreSpecifications(BaseModel):
    cpu_architecture: str
    core_type: str
    core_count: int = Field(ge=1)
    cpu_frequency_mhz: int = Field(gt=0)
    flash_kb: Optional[int] = Field(default=None, ge=0)
    flash_note: Optional[str] = None
    sram_kb: Optional[int] = Field(default=None, ge=0)
    eeprom_kb: Optional[int] = Field(default=None, ge=0)
    rom_note: str = "UNKNOWN"
    dma_capabilities: str = "UNKNOWN"
    interrupt_controller: str = "UNKNOWN"
    clock_architecture: str = "UNKNOWN"
    operating_voltage_summary: str
    temperature_range_c: Optional[str] = None
    special_features: list[str] = Field(default_factory=list)
    strapping_pins: list[str] = Field(default_factory=list)


class ValidationCheckItem(BaseModel):
    rule_id: str
    rule_name: str
    status: EvidenceStatus
    passed: bool
    severity: str  # INFO | WARNING | ERROR
    message: str
    evidence_ref: Optional[str] = None


class ValidationReport(BaseModel):
    device_id: str
    profile_version: str
    overall_status: EvidenceStatus
    checks_total: int
    checks_passed: int
    warnings_count: int
    errors_count: int
    mapped_pins_count: int
    package_pin_totals: dict[str, int]
    checks: list[ValidationCheckItem]


class MCUProfileFull(BaseModel):
    id: str
    part_number: str
    manufacturer_id: str
    manufacturer: str
    family_id: str
    family: str
    device_category: DeviceCategory
    architecture: str
    core_type: str
    core_count: int
    revision: Optional[str] = None
    supported_status: EvidenceStatus
    profile_version: str
    completeness_note: str
    core_specs: CoreSpecifications
    packages: list[PackageDefinition]
    peripherals: list[PeripheralSummary]
    electrical_specs: list[ElectricalSpecification]
    datasheet_sources: list[DatasheetSource]
    validation_report: Optional[ValidationReport] = None


class MCUDeviceSummary(BaseModel):
    id: str
    part_number: str
    manufacturer: str
    family: str
    device_category: DeviceCategory
    architecture: str
    core_type: str
    core_count: int
    cpu_frequency_mhz: int
    flash_kb: Optional[int]
    flash_note: Optional[str] = None
    sram_kb: Optional[int]
    operating_voltage_summary: str
    supported_status: EvidenceStatus
    profile_version: str
    packages: list[str]
    peripheral_ids: list[str]
    mapped_pins_total: int
    total_package_pins: int
    completeness_note: str
    primary_datasheet: str


class MCUCompareRequest(BaseModel):
    device_ids: list[str] = Field(min_length=2, max_length=4)


class ComparisonMetricRow(BaseModel):
    dimension: str
    category: str
    values: dict[str, str]
    difference_note: Optional[str] = None
    evidence_citations: dict[str, str] = Field(default_factory=dict)


class MCUComparisonResponse(BaseModel):
    devices: list[MCUDeviceSummary]
    matrix: list[ComparisonMetricRow]
    architectural_highlights: list[str]
    limitations_note: str


class ExtractedCandidateField(BaseModel):
    field_name: str
    extracted_value: str
    page_number: Optional[int] = None
    excerpt: str
    status: str = "UNVERIFIED"
    user_confirmed: bool = False


class UnsupportedMCUAnalysisResponse(BaseModel):
    requested_part_number: str
    matched_verified_id: Optional[str] = None
    classification: str  # UNSUPPORTED | USER_CANDIDATE
    explanation: str
    source_filename: Optional[str] = None
    total_pages_scanned: int = 0
    extracted_candidates: list[ExtractedCandidateField] = Field(default_factory=list)
    validation_report: Optional[ValidationReport] = None
    next_steps: list[str] = Field(default_factory=list)


class CandidateValidationRequest(BaseModel):
    requested_part_number: str
    manufacturer: Optional[str] = None
    architecture: Optional[str] = None
    core_type: Optional[str] = None
    cpu_frequency_mhz: Optional[int] = None
    flash_kb: Optional[int] = None
    sram_kb: Optional[int] = None
    package_name: Optional[str] = None
    pin_count: Optional[int] = None
    operating_voltage_min_v: Optional[float] = None
    operating_voltage_max_v: Optional[float] = None
    abs_max_voltage_v: Optional[float] = None
    official_datasheet_url: Optional[str] = None
    user_confirmed_fields: list[str] = Field(default_factory=list)
