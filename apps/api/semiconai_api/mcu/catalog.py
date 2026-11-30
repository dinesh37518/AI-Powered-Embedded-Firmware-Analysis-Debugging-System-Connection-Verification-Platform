"""Trusted MCU Profile Catalog service backed by verified JSON/DB profiles."""

from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path
from typing import Optional

from .models import (
    DatasheetSource,
    ElectricalSpecCategory,
    ElectricalSpecification,
    EvidenceStatus,
    MCUDeviceSummary,
    MCUProfileFull,
    PackageDefinition,
    PeripheralSummary,
    PinSpec,
    ValidationReport,
)
from .validator import validate_mcu_profile

PROFILES_DIR = Path(__file__).resolve().parent / "data" / "profiles"


def _summarize_profile(profile: MCUProfileFull) -> MCUDeviceSummary:
    mapped_pins_total = sum(len(pkg.pins) for pkg in profile.packages)
    total_package_pins = sum(pkg.pin_count for pkg in profile.packages)
    primary_ds = (
        f"{profile.datasheet_sources[0].document_id} ({profile.datasheet_sources[0].document_revision})"
        if profile.datasheet_sources
        else "UNKNOWN"
    )
    return MCUDeviceSummary(
        id=profile.id,
        part_number=profile.part_number,
        manufacturer=profile.manufacturer,
        family=profile.family,
        device_category=profile.device_category,
        architecture=profile.architecture,
        core_type=profile.core_type,
        core_count=profile.core_count,
        cpu_frequency_mhz=profile.core_specs.cpu_frequency_mhz,
        flash_kb=profile.core_specs.flash_kb,
        flash_note=profile.core_specs.flash_note,
        sram_kb=profile.core_specs.sram_kb,
        operating_voltage_summary=profile.core_specs.operating_voltage_summary,
        supported_status=profile.supported_status,
        profile_version=profile.profile_version,
        packages=[pkg.package_name for pkg in profile.packages],
        peripheral_ids=[p.peripheral_id for p in profile.peripherals],
        mapped_pins_total=mapped_pins_total,
        total_package_pins=total_package_pins,
        completeness_note=profile.completeness_note,
        primary_datasheet=primary_ds,
    )


@lru_cache(maxsize=1)
def _load_all_profiles() -> dict[str, MCUProfileFull]:
    profiles: dict[str, MCUProfileFull] = {}
    for path in sorted(PROFILES_DIR.glob("*.json")):
        raw = json.loads(path.read_text(encoding="utf-8"))
        profile = MCUProfileFull.model_validate(raw)
        report = validate_mcu_profile(profile)
        profile.validation_report = report
        # Never overstate status above deterministic validation output
        if report.overall_status != EvidenceStatus.VERIFIED and profile.supported_status == EvidenceStatus.VERIFIED:
            profile.supported_status = report.overall_status
        profiles[profile.id.lower()] = profile
    return profiles


def list_all_profiles() -> list[MCUProfileFull]:
    return list(_load_all_profiles().values())


def get_device_profile(device_id_or_part: str) -> Optional[MCUProfileFull]:
    """Resolve an MCU strictly by exact ID or exact part number (case-insensitive).

    Never guesses or falls back to a sibling family variant (e.g. STM32F411RE != STM32F401RE).
    """
    needle = device_id_or_part.strip().lower()
    if not needle:
        return None
    catalog = _load_all_profiles()
    if needle in catalog:
        return catalog[needle]
    for profile in catalog.values():
        if profile.part_number.strip().lower() == needle:
            return profile
    return None


def list_device_summaries(
    *,
    search: Optional[str] = None,
    manufacturer: Optional[str] = None,
    family: Optional[str] = None,
    architecture: Optional[str] = None,
    core_type: Optional[str] = None,
    peripheral: Optional[str] = None,
    package_name: Optional[str] = None,
    supported_status: Optional[str] = None,
    min_flash_kb: Optional[int] = None,
    max_flash_kb: Optional[int] = None,
) -> list[MCUDeviceSummary]:
    results: list[MCUDeviceSummary] = []
    q = (search or "").strip().lower()
    periph_q = (peripheral or "").strip().lower()
    pkg_q = (package_name or "").strip().lower()

    for profile in list_all_profiles():
        if q:
            haystack = " ".join(
                [
                    profile.id,
                    profile.part_number,
                    profile.manufacturer,
                    profile.family,
                    profile.architecture,
                    profile.core_type,
                    profile.completeness_note,
                    " ".join(p.name for p in profile.peripherals),
                    " ".join(pkg.package_name for pkg in profile.packages),
                ]
            ).lower()
            if q not in haystack:
                continue
        if manufacturer and profile.manufacturer.lower() != manufacturer.strip().lower():
            continue
        if family and profile.family.lower() != family.strip().lower():
            continue
        if architecture and profile.architecture.lower() != architecture.strip().lower():
            continue
        if core_type and profile.core_type.lower() != core_type.strip().lower():
            continue
        if periph_q and not any(
            p.peripheral_id.lower() == periph_q or periph_q in p.name.lower() for p in profile.peripherals
        ):
            continue
        if pkg_q and not any(pkg.package_name.lower() == pkg_q for pkg in profile.packages):
            continue
        if supported_status and profile.supported_status.value.lower() != supported_status.strip().lower():
            continue
        flash = profile.core_specs.flash_kb
        if min_flash_kb is not None and (flash is None or flash < min_flash_kb):
            continue
        if max_flash_kb is not None and (flash is None or flash > max_flash_kb):
            continue

        results.append(_summarize_profile(profile))
    return results


def list_filter_facets() -> dict[str, list[str]]:
    profiles = list_all_profiles()
    return {
        "manufacturers": sorted({p.manufacturer for p in profiles}),
        "families": sorted({p.family for p in profiles}),
        "architectures": sorted({p.architecture for p in profiles}),
        "core_types": sorted({p.core_type for p in profiles}),
        "peripherals": sorted({per.peripheral_id for p in profiles for per in p.peripherals}),
        "packages": sorted({pkg.package_name for p in profiles for pkg in p.packages}),
        "statuses": sorted({p.supported_status.value for p in profiles}),
    }


def get_package_definition(device_id: str, package_name: str) -> Optional[PackageDefinition]:
    profile = get_device_profile(device_id)
    if not profile:
        return None
    target = package_name.strip().lower()
    for pkg in profile.packages:
        if pkg.package_name.lower() == target or pkg.id.lower() == target:
            return pkg
    return None


def query_package_pins(
    device_id: str,
    package_name: str,
    *,
    port: Optional[str] = None,
    peripheral: Optional[str] = None,
    analog_only: Optional[bool] = None,
    five_volt_tolerant: Optional[bool] = None,
    search: Optional[str] = None,
) -> Optional[list[PinSpec]]:
    pkg = get_package_definition(device_id, package_name)
    if not pkg:
        return None

    q = (search or "").strip().lower()
    periph_q = (peripheral or "").strip().lower()
    port_q = (port or "").strip().lower()
    pins: list[PinSpec] = []

    for pin in pkg.pins:
        if port_q and pin.port_name.lower() != port_q:
            continue
        if analog_only is True and not pin.analog_capable:
            continue
        if five_volt_tolerant is not None and pin.five_volt_tolerant is not five_volt_tolerant:
            continue
        if periph_q:
            matched_periph = any(
                mp.peripheral_id.lower() == periph_q
                or periph_q in mp.instance_name.lower()
                or periph_q in mp.signal_name.lower()
                for mp in pin.peripheral_mappings
            ) or any(periph_q in af.lower() for af in pin.alternate_functions)
            if not matched_periph:
                continue
        if q:
            haystack = " ".join(
                [
                    pin.physical_pin_number,
                    pin.gpio_name,
                    pin.port_name,
                    pin.pin_type,
                    pin.restrictions or "",
                    " ".join(pin.alternate_functions),
                    " ".join(f"{m.instance_name} {m.signal_name} {m.alternate_function or ''}" for m in pin.peripheral_mappings),
                ]
            ).lower()
            if q not in haystack:
                continue
        pins.append(pin)

    return pins


def get_device_peripherals(device_id: str) -> Optional[list[PeripheralSummary]]:
    profile = get_device_profile(device_id)
    return profile.peripherals if profile else None


def get_device_electrical_specs(
    device_id: str,
    category: Optional[ElectricalSpecCategory] = None,
) -> Optional[list[ElectricalSpecification]]:
    profile = get_device_profile(device_id)
    if not profile:
        return None
    if not category:
        return profile.electrical_specs
    return [s for s in profile.electrical_specs if s.category == category]


def get_device_sources(device_id: str) -> Optional[list[DatasheetSource]]:
    profile = get_device_profile(device_id)
    return profile.datasheet_sources if profile else None


def get_device_validation(device_id: str) -> Optional[ValidationReport]:
    profile = get_device_profile(device_id)
    if not profile:
        return None
    return profile.validation_report or validate_mcu_profile(profile)
