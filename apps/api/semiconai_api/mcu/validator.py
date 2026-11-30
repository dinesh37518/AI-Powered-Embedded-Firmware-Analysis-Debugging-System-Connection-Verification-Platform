"""Deterministic 12-rule MCU Profile Validation Engine for SemiconAI Phase 04.

Evidence discipline:
- Never invents missing datasheet specs or fabricates confidence scores.
- Any package with partial pin coverage (< pin_count) or partial TRM scope stays PARTIALLY_VERIFIED.
- Any structural contradiction (duplicate physical pin, input-only pin mapped as output,
  inverted voltage bounds, missing datasheet citation, 5V-tolerant claim on a 3.3V-max device)
  is flagged cleanly as an ERROR and lowers overall_status to SUSPECTED.
"""

from __future__ import annotations

import re
from collections import defaultdict

from .models import (
    DeviceCategory,
    ElectricalSpecCategory,
    EvidenceStatus,
    MCUProfileFull,
    ValidationCheckItem,
    ValidationReport,
)

KNOWN_PERIPHERAL_IDS = {
    "gpio",
    "uart",
    "usart",
    "i2c",
    "spi",
    "adc",
    "dac",
    "pwm_timer",
    "can",
    "usb",
    "ethernet",
    "dma",
    "exti",
    "pio",
}

STM32_AF_PATTERN = re.compile(
    r"^(AF\d{1,2}|ANALOG|VBUS|EVENTOUT|SYS_AF|F\d(?:/F\d)?|GPIO Matrix|AFIO(?:_MAPR)?(?:\s+.*)?)$",
    re.IGNORECASE,
)


def _normalize_pin_key(pin_number: str) -> str:
    return pin_number.strip().upper()


def _is_power_or_nc_gpio(gpio_name: str, pin_type: str) -> bool:
    upper = gpio_name.strip().upper()
    ptype = pin_type.strip().upper()
    if upper in {"NC", "GND", "VDD", "VSS", "VBAT", "VCAP", "VREF", "IOVDD", "DVDD", "3V3"}:
        return True
    if any(prefix in ptype for prefix in ("POWER", "GROUND", "SUPPLY", "NOT CONNECTED")):
        return True
    return False


def validate_mcu_profile(profile: MCUProfileFull, *, candidate_mode: bool = False) -> ValidationReport:
    """Execute 12 deterministic verification rules against an MCU profile."""
    checks: list[ValidationCheckItem] = []

    # Rule 1: Device identity & category integrity
    has_identity = all(
        bool(v and v.strip())
        for v in (profile.id, profile.part_number, profile.manufacturer, profile.family, profile.architecture)
    )
    rf_module_flash_ok = True
    if profile.device_category == DeviceCategory.RF_MODULE_SOC:
        flash_note = (profile.core_specs.flash_note or "").lower()
        rf_module_flash_ok = "module" in profile.completeness_note.lower() or "integrated" in flash_note
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-01",
            rule_name="Device Identity & Category Classification",
            status=EvidenceStatus.VERIFIED if (has_identity and rf_module_flash_ok) else EvidenceStatus.SUSPECTED,
            passed=has_identity and rf_module_flash_ok,
            severity="INFO" if (has_identity and rf_module_flash_ok) else "ERROR",
            message=(
                f"Classified {profile.part_number} cleanly as {profile.device_category.value} under {profile.manufacturer}."
                if (has_identity and rf_module_flash_ok)
                else "Missing mandatory device identity fields or RF module SoC distinction."
            ),
            evidence_ref=profile.datasheet_sources[0].document_id if profile.datasheet_sources else None,
        )
    )

    # Rule 2: Architecture, core & clock sanity
    core_ok = (
        profile.core_count >= 1
        and profile.core_specs.cpu_frequency_mhz > 0
        and bool(profile.core_specs.core_type.strip())
    )
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-02",
            rule_name="Core Architecture & Clock Frequency Sanity",
            status=EvidenceStatus.VERIFIED if core_ok else EvidenceStatus.SUSPECTED,
            passed=core_ok,
            severity="INFO" if core_ok else "ERROR",
            message=(
                f"{profile.core_specs.cpu_architecture} ({profile.core_count} core(s) @ {profile.core_specs.cpu_frequency_mhz} MHz)."
                if core_ok
                else "Invalid core count, missing core type, or non-positive CPU frequency."
            ),
        )
    )

    # Rule 3: Package definitions & pin-count coverage
    has_packages = len(profile.packages) > 0
    pin_count_overflow = [
        pkg.package_name for pkg in profile.packages if len(pkg.pins) > pkg.pin_count
    ]
    partial_packages = [
        f"{pkg.package_name} ({len(pkg.pins)}/{pkg.pin_count})"
        for pkg in profile.packages
        if len(pkg.pins) < pkg.pin_count
    ]
    total_mapped_pins = sum(len(pkg.pins) for pkg in profile.packages)
    package_totals = {pkg.package_name: pkg.pin_count for pkg in profile.packages}

    if not has_packages or pin_count_overflow:
        checks.append(
            ValidationCheckItem(
                rule_id="VAL-03",
                rule_name="Package Definitions & Pin Coverage",
                status=EvidenceStatus.SUSPECTED if pin_count_overflow else EvidenceStatus.UNKNOWN,
                passed=False,
                severity="ERROR",
                message=(
                    f"Mapped pin entries exceed declared physical pin count for: {', '.join(pin_count_overflow)}."
                    if pin_count_overflow
                    else "No physical packages declared for this device."
                ),
            )
        )
    elif partial_packages:
        checks.append(
            ValidationCheckItem(
                rule_id="VAL-03",
                rule_name="Package Definitions & Pin Coverage",
                status=EvidenceStatus.PARTIALLY_VERIFIED,
                passed=True,
                severity="WARNING",
                message=(
                    f"Partial verified pin subsets loaded for {', '.join(partial_packages)}; full pin matrix requires TRM/SVD ingestion."
                ),
            )
        )
    else:
        checks.append(
            ValidationCheckItem(
                rule_id="VAL-03",
                rule_name="Package Definitions & Pin Coverage",
                status=EvidenceStatus.VERIFIED,
                passed=True,
                severity="INFO",
                message=f"All declared package pins ({total_mapped_pins}) are mapped across {len(profile.packages)} package(s).",
            )
        )

    # Rule 4: Duplicate physical pin detection per package
    duplicate_phys_pins: list[str] = []
    for pkg in profile.packages:
        seen_phys: set[str] = set()
        for pin in pkg.pins:
            norm = _normalize_pin_key(pin.physical_pin_number)
            if not norm:
                duplicate_phys_pins.append(f"{pkg.package_name}:<empty>")
            elif norm in seen_phys:
                duplicate_phys_pins.append(f"{pkg.package_name}#{norm}")
            seen_phys.add(norm)
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-04",
            rule_name="Duplicate Physical Pin Detection",
            status=EvidenceStatus.VERIFIED if not duplicate_phys_pins else EvidenceStatus.SUSPECTED,
            passed=not duplicate_phys_pins,
            severity="INFO" if not duplicate_phys_pins else "ERROR",
            message=(
                "Zero duplicate physical pin numbers within any declared package."
                if not duplicate_phys_pins
                else f"Duplicate or empty physical pin numbers detected: {', '.join(duplicate_phys_pins)}."
            ),
        )
    )

    # Rule 5: Duplicate functional GPIO assignment detection per package
    duplicate_gpios: list[str] = []
    for pkg in profile.packages:
        seen_gpio: set[str] = set()
        for pin in pkg.pins:
            if _is_power_or_nc_gpio(pin.gpio_name, pin.pin_type):
                continue
            norm_gpio = pin.gpio_name.strip().upper()
            if norm_gpio in seen_gpio:
                duplicate_gpios.append(f"{pkg.package_name}:{pin.gpio_name}")
            seen_gpio.add(norm_gpio)
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-05",
            rule_name="Duplicate GPIO Signal Conflict Check",
            status=EvidenceStatus.VERIFIED if not duplicate_gpios else EvidenceStatus.SUSPECTED,
            passed=not duplicate_gpios,
            severity="INFO" if not duplicate_gpios else "ERROR",
            message=(
                "Zero duplicate functional GPIO assignments inside any package."
                if not duplicate_gpios
                else f"Conflicting duplicate GPIO assignments inside package: {', '.join(duplicate_gpios)}."
            ),
        )
    )

    # Rule 6: Peripheral mapping & alternate-function relation integrity
    declared_peripherals = {p.peripheral_id for p in profile.peripherals}
    mapping_errors: list[str] = []
    for pkg in profile.packages:
        for pin in pkg.pins:
            if pin.adc_channel and not pin.analog_capable:
                mapping_errors.append(f"{pkg.package_name} {pin.gpio_name}: adc_channel set while analog_capable=false")
            if pin.dac_channel and not pin.dac_capable:
                mapping_errors.append(f"{pkg.package_name} {pin.gpio_name}: dac_channel set while dac_capable=false")
            seen_pin_sigs: set[tuple[str, str, str]] = set()
            for mp in pin.peripheral_mappings:
                if mp.peripheral_id not in declared_peripherals and mp.peripheral_id not in KNOWN_PERIPHERAL_IDS:
                    mapping_errors.append(f"{pin.gpio_name}: unknown peripheral_id '{mp.peripheral_id}'")
                if not mp.signal_name.strip():
                    mapping_errors.append(f"{pin.gpio_name}: blank signal_name for {mp.peripheral_id}")
                if mp.alternate_function and not STM32_AF_PATTERN.match(mp.alternate_function.strip()):
                    mapping_errors.append(
                        f"{pin.gpio_name}: malformed alternate_function '{mp.alternate_function}'"
                    )
                sig_key = (mp.peripheral_id, mp.instance_name, mp.signal_name)
                if sig_key in seen_pin_sigs:
                    mapping_errors.append(f"{pin.gpio_name}: duplicate peripheral mapping {sig_key}")
                seen_pin_sigs.add(sig_key)

    checks.append(
        ValidationCheckItem(
            rule_id="VAL-06",
            rule_name="Peripheral-to-Pin & Alternate Function Integrity",
            status=EvidenceStatus.VERIFIED if not mapping_errors else EvidenceStatus.SUSPECTED,
            passed=not mapping_errors,
            severity="INFO" if not mapping_errors else "ERROR",
            message=(
                "All pin peripheral mappings, ADC/DAC flags, and alternate function tags are structurally valid."
                if not mapping_errors
                else f"Peripheral mapping errors: {'; '.join(mapping_errors[:5])}."
            ),
        )
    )

    # Rule 7: Input-only / non-I/O electrical direction contradiction check
    direction_contradictions: list[str] = []
    for pkg in profile.packages:
        for pin in pkg.pins:
            if not pin.input_capable and not pin.output_capable and pin.peripheral_mappings:
                direction_contradictions.append(
                    f"{pkg.package_name}#{pin.physical_pin_number} ({pin.gpio_name}): power/NC pin mapped to peripherals"
                )
            if pin.input_capable and not pin.output_capable:
                for mp in pin.peripheral_mappings:
                    if mp.direction.upper() in {"OUT", "BIDIR"}:
                        direction_contradictions.append(
                            f"{pkg.package_name}#{pin.physical_pin_number} ({pin.gpio_name}) is INPUT-ONLY but maps {mp.direction} signal {mp.signal_name}"
                        )
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-07",
            rule_name="Pin Direction & Input-Only Capability Consistency",
            status=EvidenceStatus.VERIFIED if not direction_contradictions else EvidenceStatus.SUSPECTED,
            passed=not direction_contradictions,
            severity="INFO" if not direction_contradictions else "ERROR",
            message=(
                "Pin input/output capabilities agree with all mapped peripheral signal directions."
                if not direction_contradictions
                else f"Direction contradiction(s): {'; '.join(direction_contradictions[:4])}."
            ),
        )
    )

    # Rule 8: Mandatory official datasheet source verification
    valid_sources = [
        s
        for s in profile.datasheet_sources
        if s.document_id.strip() and s.document_title.strip() and s.section_ref.strip() and s.supported_scope.strip()
    ]
    has_sources = len(valid_sources) > 0 and len(valid_sources) == len(profile.datasheet_sources)
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-08",
            rule_name="Official Datasheet Source Grounding",
            status=EvidenceStatus.VERIFIED if has_sources else EvidenceStatus.UNKNOWN,
            passed=has_sources,
            severity="INFO" if has_sources else "ERROR",
            message=(
                f"{len(valid_sources)} datasheet source reference(s) recorded with document ID, revision, and supported scope."
                if has_sources
                else "Missing official datasheet source citation or incomplete document metadata."
            ),
            evidence_ref=valid_sources[0].document_id if valid_sources else None,
        )
    )

    # Rule 9: Pin & electrical spec citation completeness
    uncited_items: list[str] = []
    for pkg in profile.packages:
        for pin in pkg.pins:
            if not pin.datasheet_ref.strip():
                uncited_items.append(f"{pkg.package_name}#{pin.physical_pin_number}")
    for spec in profile.electrical_specs:
        if not spec.datasheet_ref.strip():
            uncited_items.append(f"spec:{spec.id}")
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-09",
            rule_name="Pin & Electrical Citation Completeness",
            status=EvidenceStatus.VERIFIED if not uncited_items else EvidenceStatus.SUSPECTED,
            passed=not uncited_items,
            severity="INFO" if not uncited_items else "ERROR",
            message=(
                "Every mapped pin and electrical parameter cites its backing datasheet reference."
                if not uncited_items
                else f"Missing datasheet_ref on: {', '.join(uncited_items[:5])}."
            ),
        )
    )

    # Rule 10: Voltage & numerical range sanity checks
    range_errors: list[str] = []
    for spec in profile.electrical_specs:
        if spec.min_value is not None and spec.max_value is not None and spec.min_value > spec.max_value:
            range_errors.append(
                f"{spec.symbol}: inverted bounds min ({spec.min_value}) > max ({spec.max_value})"
            )
        if spec.typical_value is not None:
            if spec.min_value is not None and spec.typical_value < spec.min_value:
                range_errors.append(f"{spec.symbol}: typical ({spec.typical_value}) < min ({spec.min_value})")
            if spec.max_value is not None and spec.typical_value > spec.max_value:
                range_errors.append(f"{spec.symbol}: typical ({spec.typical_value}) > max ({spec.max_value})")
        if spec.category == ElectricalSpecCategory.RECOMMENDED_OPERATING and spec.unit == "V":
            if spec.min_value is not None and spec.min_value < 0:
                range_errors.append(f"{spec.symbol}: negative recommended operating voltage ({spec.min_value}V)")

    has_rec_voltage = any(
        s.category == ElectricalSpecCategory.RECOMMENDED_OPERATING and s.unit == "V"
        for s in profile.electrical_specs
    )
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-10",
            rule_name="Electrical Numerical Bounds & Operating Range Sanity",
            status=(
                EvidenceStatus.SUSPECTED
                if range_errors
                else (EvidenceStatus.VERIFIED if has_rec_voltage else EvidenceStatus.UNKNOWN)
            ),
            passed=not range_errors and has_rec_voltage,
            severity="ERROR" if range_errors else ("INFO" if has_rec_voltage else "WARNING"),
            message=(
                "All min/typical/max electrical bounds are monotonically consistent."
                if (not range_errors and has_rec_voltage)
                else (
                    f"Invalid electrical bounds: {'; '.join(range_errors)}."
                    if range_errors
                    else "No recommended operating supply voltage specification provided (status UNKNOWN)."
                )
            ),
        )
    )

    # Rule 11: Recommended operating <= Absolute maximum & 5V-tolerance consistency
    abs_rec_errors: list[str] = []
    rec_voltage_maxes = [
        s.max_value
        for s in profile.electrical_specs
        if s.category == ElectricalSpecCategory.RECOMMENDED_OPERATING and s.unit == "V" and s.max_value is not None
    ]
    abs_voltage_maxes = [
        s.max_value
        for s in profile.electrical_specs
        if s.category == ElectricalSpecCategory.ABSOLUTE_MAXIMUM
        and s.unit == "V"
        and s.max_value is not None
        and any(tok in s.symbol.upper() for tok in ("VDD", "VCC", "IOVDD"))
    ]
    if rec_voltage_maxes and abs_voltage_maxes:
        if max(rec_voltage_maxes) > min(abs_voltage_maxes):
            abs_rec_errors.append(
                f"Recommended operating max ({max(rec_voltage_maxes)}V) exceeds Absolute Maximum ({min(abs_voltage_maxes)}V)"
            )

    # Check if device has no pin/supply tolerance >= 4.5V yet falsely claims 5V-tolerant pins
    max_abs_voltage_any = max(
        (
            s.max_value
            for s in profile.electrical_specs
            if s.category == ElectricalSpecCategory.ABSOLUTE_MAXIMUM and s.unit == "V" and s.max_value is not None
        ),
        default=None,
    )
    if max_abs_voltage_any is not None and max_abs_voltage_any < 4.5:
        false_5v_pins = [
            f"{pkg.package_name}:{pin.gpio_name}"
            for pkg in profile.packages
            for pin in pkg.pins
            if pin.five_volt_tolerant is True
        ]
        if false_5v_pins:
            abs_rec_errors.append(
                f"Pins claim five_volt_tolerant=True despite max absolute voltage rating {max_abs_voltage_any}V: {', '.join(false_5v_pins[:4])}"
            )

    checks.append(
        ValidationCheckItem(
            rule_id="VAL-11",
            rule_name="Recommended vs Absolute Maximum & 5V Tolerance Audit",
            status=EvidenceStatus.VERIFIED if not abs_rec_errors else EvidenceStatus.SUSPECTED,
            passed=not abs_rec_errors,
            severity="INFO" if not abs_rec_errors else "ERROR",
            message=(
                "Recommended operating ceilings respect absolute maximum ratings and 5V-tolerance flags match silicone rules."
                if not abs_rec_errors
                else f"Voltage/5V-tolerance contradiction: {'; '.join(abs_rec_errors)}."
            ),
        )
    )

    # Rule 12: Memory semantics & honest verification classification (no false VERIFIED)
    mem_issues: list[str] = []
    if profile.core_specs.flash_kb == 0 and not (profile.core_specs.flash_note and profile.core_specs.flash_note.strip()):
        mem_issues.append("flash_kb is 0 without explaining external Flash architecture")
    if any(pkg.diagram_verified for pkg in profile.packages):
        # Phase 04 does not attach CAD pin-coordinate tables for unmapped diagrams
        if partial_packages:
            mem_issues.append("diagram_verified cannot be true while package pinout is incomplete")

    unverified_diagrams = [pkg.package_name for pkg in profile.packages if not pkg.diagram_verified]
    checks.append(
        ValidationCheckItem(
            rule_id="VAL-12",
            rule_name="Memory Architecture & Honest Verification Ceiling",
            status=(
                EvidenceStatus.SUSPECTED
                if mem_issues
                else (
                    EvidenceStatus.PARTIALLY_VERIFIED
                    if (partial_packages or unverified_diagrams or candidate_mode)
                    else EvidenceStatus.VERIFIED
                )
            ),
            passed=not mem_issues,
            severity="ERROR" if mem_issues else ("WARNING" if (partial_packages or unverified_diagrams or candidate_mode) else "INFO"),
            message=(
                f"Memory architecture consistent ({profile.core_specs.flash_note or 'standard on-die flash'}). "
                + (
                    "Full physical package CAD coordinates marked unverified; diagram renders honestly in tabular/summary view."
                    if unverified_diagrams
                    else "Complete package geometry verified."
                )
                if not mem_issues
                else f"Integrity issue: {'; '.join(mem_issues)}."
            ),
        )
    )

    errors_count = sum(1 for c in checks if c.severity == "ERROR" and not c.passed)
    warnings_count = sum(1 for c in checks if c.severity == "WARNING")
    checks_passed = sum(1 for c in checks if c.passed)

    # Determine honest overall status
    has_partial_source = any(
        s.verification_status in {EvidenceStatus.PARTIALLY_VERIFIED, EvidenceStatus.UNKNOWN}
        for s in profile.datasheet_sources
    )
    has_partial_pin = any(
        pin.verification_status in {EvidenceStatus.PARTIALLY_VERIFIED, EvidenceStatus.UNKNOWN}
        for pkg in profile.packages
        for pin in pkg.pins
    )

    if errors_count > 0:
        overall_status = EvidenceStatus.SUSPECTED if valid_sources else EvidenceStatus.UNKNOWN
    elif not valid_sources or (total_mapped_pins == 0 and not candidate_mode):
        overall_status = EvidenceStatus.UNKNOWN
    elif candidate_mode or partial_packages or has_partial_source or has_partial_pin or unverified_diagrams:
        overall_status = EvidenceStatus.PARTIALLY_VERIFIED
    elif profile.supported_status == EvidenceStatus.PARTIALLY_VERIFIED:
        overall_status = EvidenceStatus.PARTIALLY_VERIFIED
    else:
        overall_status = EvidenceStatus.VERIFIED

    return ValidationReport(
        device_id=profile.id,
        profile_version=profile.profile_version,
        overall_status=overall_status,
        checks_total=len(checks),
        checks_passed=checks_passed,
        warnings_count=warnings_count,
        errors_count=errors_count,
        mapped_pins_count=total_mapped_pins,
        package_pin_totals=package_totals,
        checks=checks,
    )
