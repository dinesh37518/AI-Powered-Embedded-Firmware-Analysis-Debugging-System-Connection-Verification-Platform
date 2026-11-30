"""Deterministic Multi-MCU Comparison Engine for SemiconAI Phase 04."""

from __future__ import annotations

from .catalog import _summarize_profile
from .models import (
    ComparisonMetricRow,
    DeviceCategory,
    ElectricalSpecCategory,
    MCUComparisonResponse,
    MCUProfileFull,
)


def _format_voltage_spec(profile: MCUProfileFull, category: ElectricalSpecCategory) -> str:
    matches = [
        s
        for s in profile.electrical_specs
        if s.category == category
        and s.unit == "V"
        and any(tok in s.symbol.upper() for tok in ("VDD", "VCC", "IOVDD", "VIN"))
    ]
    if not matches:
        return "UNKNOWN"
    spec = matches[0]
    bounds: list[str] = []
    if spec.min_value is not None and spec.max_value is not None:
        bounds.append(f"{spec.min_value}–{spec.max_value} V")
    elif spec.max_value is not None:
        bounds.append(f"<= {spec.max_value} V")
    elif spec.min_value is not None:
        bounds.append(f">= {spec.min_value} V")
    if spec.typical_value is not None:
        bounds.append(f"typ {spec.typical_value} V")
    return f"{spec.symbol}: {', '.join(bounds)}"


def _has_5v_tolerance(profile: MCUProfileFull) -> str:
    pins = [pin for pkg in profile.packages for pin in pkg.pins]
    if not pins:
        return "UNKNOWN"
    if any(pin.five_volt_tolerant is True for pin in pins):
        ft_count = sum(1 for pin in pins if pin.five_volt_tolerant is True)
        if profile.core_specs.operating_voltage_summary.startswith("1.8V – 5.5V"):
            return f"Native up to 5.5V VCC ({ft_count} mapped pins)"
        return f"Selective 5V-tolerant (FT) pins ({ft_count} in verified subset; analog TTa/BOOT pins NOT 5V-tolerant)"
    return "No (strictly <= 3.6V / IOVDD domain)"


def _peripheral_capability_cell(profile: MCUProfileFull, periph_id: str, aliases: tuple[str, ...] = ()) -> str:
    ids = {periph_id.lower(), *(a.lower() for a in aliases)}
    matches = [p for p in profile.peripherals if p.peripheral_id.lower() in ids]
    if not matches:
        return "Not declared in verified scope"
    return "; ".join(f"{m.name} ({m.instance_count})" for m in matches)


def compare_mcu_profiles(profiles: list[MCUProfileFull]) -> MCUComparisonResponse:
    """Compare 2 to 4 verified/partially-verified MCU profiles deterministically."""
    if len(profiles) < 2 or len(profiles) > 4:
        raise ValueError("Between 2 and 4 MCU profiles must be supplied for comparison.")

    summaries = [_summarize_profile(p) for p in profiles]
    citations = {
        p.id: (
            f"{p.datasheet_sources[0].document_id} ({p.datasheet_sources[0].document_revision})"
            if p.datasheet_sources
            else "UNKNOWN"
        )
        for p in profiles
    }

    rows: list[ComparisonMetricRow] = []

    def add_row(dimension: str, category: str, fn, note: str | None = None) -> None:
        vals = {p.id: fn(p) for p in profiles}
        distinct = set(vals.values())
        auto_note = note
        if not auto_note and len(distinct) > 1:
            auto_note = "Differs across selected devices"
        rows.append(
            ComparisonMetricRow(
                dimension=dimension,
                category=category,
                values=vals,
                difference_note=auto_note,
                evidence_citations=citations,
            )
        )

    add_row(
        "Device Classification",
        "Identity",
        lambda p: (
            "RF Module w/ Integrated SoC + Flash"
            if p.device_category == DeviceCategory.RF_MODULE_SOC
            else "Bare Microcontroller (IC)"
        ),
        note="Modules integrate external flash, crystal, and RF shielding; bare ICs expose raw die pins.",
    )
    add_row("Manufacturer & Family", "Identity", lambda p: f"{p.manufacturer} — {p.family}")
    add_row("CPU Architecture", "Core & Compute", lambda p: p.core_specs.cpu_architecture)
    add_row("Core Count & Max Clock", "Core & Compute", lambda p: f"{p.core_count}x {p.core_type} @ {p.core_specs.cpu_frequency_mhz} MHz")
    add_row(
        "Program Flash Memory",
        "Memory",
        lambda p: (
            "UNKNOWN"
            if p.core_specs.flash_kb is None
            else (
                f"0 KB on-die ({p.core_specs.flash_note or 'External QSPI required'})"
                if p.core_specs.flash_kb == 0
                else (
                    f"{p.core_specs.flash_kb} KB ({p.core_specs.flash_note})"
                    if p.device_category == DeviceCategory.RF_MODULE_SOC
                    else f"{p.core_specs.flash_kb} KB Internal Flash"
                )
            )
        ),
    )
    add_row(
        "SRAM / EEPROM",
        "Memory",
        lambda p: (
            f"{p.core_specs.sram_kb if p.core_specs.sram_kb is not None else 'UNKNOWN'} KB SRAM / "
            f"{f'{p.core_specs.eeprom_kb} KB EEPROM' if p.core_specs.eeprom_kb else 'No dedicated EEPROM'}"
        ),
    )
    add_row(
        "Supported Packages",
        "Packages & Pins",
        lambda p: ", ".join(f"{pkg.package_name} ({pkg.pin_count} pins)" for pkg in p.packages),
    )
    add_row(
        "Verified Pin Coverage",
        "Packages & Pins",
        lambda p: ", ".join(f"{pkg.package_name}: {len(pkg.pins)}/{pkg.pin_count}" for pkg in p.packages),
    )
    add_row(
        "Recommended Operating Supply",
        "Electrical",
        lambda p: _format_voltage_spec(p, ElectricalSpecCategory.RECOMMENDED_OPERATING),
    )
    add_row(
        "Absolute Maximum Supply",
        "Electrical",
        lambda p: _format_voltage_spec(p, ElectricalSpecCategory.ABSOLUTE_MAXIMUM),
    )
    add_row("5V I/O Tolerance", "Electrical", _has_5v_tolerance)
    add_row("UART / USART Interfaces", "Peripherals", lambda p: _peripheral_capability_cell(p, "usart", ("uart",)))
    add_row("I2C / SPI Interfaces", "Peripherals", lambda p: f"I2C: {_peripheral_capability_cell(p, 'i2c')} | SPI: {_peripheral_capability_cell(p, 'spi')}")
    add_row("ADC / DAC Analog", "Peripherals", lambda p: f"ADC: {_peripheral_capability_cell(p, 'adc')} | DAC: {_peripheral_capability_cell(p, 'dac')}")
    add_row("CAN / USB / Ethernet / PIO", "Peripherals", lambda p: _peripheral_summary_special(p))
    add_row("Verification Status", "Evidence", lambda p: p.supported_status.value)

    highlights: list[str] = []
    categories = {p.device_category for p in profiles}
    if DeviceCategory.RF_MODULE_SOC in categories and DeviceCategory.BARE_MCU in categories:
        highlights.append(
            "Architectural Boundary: Comparing RF module(s) with integrated SPI flash/shielding against bare microcontroller ICs."
        )
    if any(p.core_specs.flash_kb == 0 for p in profiles):
        highlights.append(
            "Memory Topology: RP2040 has 0 KB internal Flash and requires external QSPI NOR Flash; STM32/ESP32-WROOM-32/ATmega328P include integrated Flash."
        )
    if any(p.id == "stm32f103c8" for p in profiles) and any(p.id.startswith("stm32f4") for p in profiles):
        highlights.append(
            "STM32 Pin-Mux Model: STM32F103C8 uses AFIO_MAPR peripheral-level remap (no per-pin AF0–AF15), whereas STM32F401RE/F407VG use per-pin AF0–AF15 GPIOx_AFR registers."
        )
    if any(p.id == "atmega328p" for p in profiles):
        highlights.append(
            "ATmega328P Voltage/Package Rules: Supports up to 5.5V (with frequency derating below 4.5V), and TQFP-32 exposes analog-only ADC6/ADC7 absent on DIP-28."
        )
    if any(p.id == "rp2040" for p in profiles):
        highlights.append(
            "RP2040 PIO & ESD Rule: Dual PIO state machines provide programmable protocols, while ADC pins GPIO26–29 carry IOVDD + 0.3V ESD diode limits."
        )
    if not highlights:
        highlights.append(
            "Voltage & Pinout Cross-Check: Verify supply rails, 5V-tolerance rules, and package-specific pin assignments before locking schematic nets."
        )

    return MCUComparisonResponse(
        devices=summaries,
        matrix=rows,
        architectural_highlights=highlights,
        limitations_note=(
            "Values reflect verified datasheet/profile subsets only; unparsed sub-fields remain UNKNOWN rather than guessed."
        ),
    )


def _peripheral_summary_special(profile: MCUProfileFull) -> str:
    bits: list[str] = []
    for pid, label in (("can", "CAN"), ("usb", "USB"), ("ethernet", "Ethernet"), ("pio", "PIO")):
        match = next((m for m in profile.peripherals if m.peripheral_id == pid), None)
        if match:
            bits.append(f"{label}: {match.instance_count}")
    return "; ".join(bits) if bits else "None in declared peripheral scope"
