"""Deterministic SQL seed generator for Phase 04 Supabase migration 0004.

Reads validated MCU JSON profiles through catalog.list_all_profiles() and emits
non-destructive idempotent INSERT ... ON CONFLICT DO UPDATE SQL for all 11 global
catalog tables cleanly.
"""

from __future__ import annotations

import json
from pathlib import Path
import sys

API_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(API_ROOT))

from semiconai_api.mcu.catalog import list_all_profiles  # noqa: E402

MANUFACTURER_WEBSITES = {
    "stmicroelectronics": "https://www.st.com",
    "espressif": "https://www.espressif.com",
    "raspberrypi": "https://www.raspberrypi.com",
    "microchip": "https://www.microchip.com",
}

PERIPHERAL_CATALOG = {
    "gpio": ("General Purpose I/O", "Digital I/O"),
    "uart": ("UART Asynchronous Serial", "Communication"),
    "usart": ("USART Synchronous/Asynchronous Serial", "Communication"),
    "i2c": ("I2C / TWI Two-Wire Interface", "Communication"),
    "spi": ("SPI Serial Peripheral Interface", "Communication"),
    "adc": ("Analog-to-Digital Converter (ADC)", "Analog"),
    "dac": ("Digital-to-Analog Converter (DAC)", "Analog"),
    "pwm_timer": ("Timer / PWM Capture-Compare", "Timing"),
    "can": ("Controller Area Network (CAN / bxCAN)", "Industrial Bus"),
    "usb": ("Universal Serial Bus (USB OTG / Device)", "Communication"),
    "ethernet": ("Ethernet 10/100 MAC", "Networking"),
    "dma": ("Direct Memory Access (DMA)", "System"),
    "exti": ("External Interrupt Controller (EXTI)", "System"),
    "pio": ("Programmable I/O State Machines (PIO)", "Programmable Logic"),
}


def q(val: object) -> str:
    if val is None:
        return "NULL"
    if isinstance(val, bool):
        return "true" if val else "false"
    if isinstance(val, (int, float)):
        return str(val)
    text = str(val).replace("'", "''")
    return f"'{text}'"


def qjson(obj: object) -> str:
    raw = json.dumps(obj, ensure_ascii=False).replace("'", "''")
    return f"'{raw}'::jsonb"


def build_sql() -> str:
    profiles = list_all_profiles()
    lines: list[str] = [
        "-- SemiconAI Phase 04: Verified Seed Catalog & Validation Snapshots",
        "-- Generated deterministically from validated backend MCU profiles (idempotent, non-destructive).",
        "",
    ]

    # 1. Manufacturers
    seen_mfr: dict[str, tuple[str, str]] = {}
    for p in profiles:
        seen_mfr[p.manufacturer_id] = (p.manufacturer, MANUFACTURER_WEBSITES.get(p.manufacturer_id, ""))
    for mid, (name, site) in sorted(seen_mfr.items()):
        lines.append(
            "INSERT INTO public.mcu_manufacturers (id, name, official_website) "
            f"VALUES ({q(mid)}, {q(name)}, {q(site or None)}) "
            "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, official_website = EXCLUDED.official_website;"
        )
    lines.append("")

    # 2. Families
    seen_fam: dict[str, tuple[str, str, str, str]] = {}
    for p in profiles:
        seen_fam[p.family_id] = (
            p.manufacturer_id,
            p.family,
            p.architecture,
            f"{p.manufacturer} {p.family} ({p.architecture})",
        )
    for fid, (mid, fname, arch, desc) in sorted(seen_fam.items()):
        lines.append(
            "INSERT INTO public.mcu_families (id, manufacturer_id, name, architecture, description) "
            f"VALUES ({q(fid)}, {q(mid)}, {q(fname)}, {q(arch)}, {q(desc)}) "
            "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, architecture = EXCLUDED.architecture, description = EXCLUDED.description;"
        )
    lines.append("")

    # 3. Peripheral definitions
    for pid, (disp, cat) in sorted(PERIPHERAL_CATALOG.items()):
        lines.append(
            "INSERT INTO public.mcu_peripheral_definitions (id, display_name, category) "
            f"VALUES ({q(pid)}, {q(disp)}, {q(cat)}) "
            "ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name, category = EXCLUDED.category;"
        )
    lines.append("")

    # 4. Per-device records
    for p in profiles:
        if p.validation_report and p.validation_report.errors_count > 0:
            raise ValueError(f"Refusing to emit seed SQL for profile {p.id} with validation errors!")

        lines.append(
            "INSERT INTO public.mcu_devices ("
            "id, family_id, manufacturer_id, part_number, device_category, architecture, core_type, core_count, "
            "revision, supported_status, profile_version, cpu_frequency_mhz, flash_kb, flash_note, sram_kb, eeprom_kb, "
            "rom_note, dma_capabilities, interrupt_controller, clock_architecture, operating_voltage_summary, "
            "temperature_range_c, special_features, strapping_pins, completeness_note"
            ") VALUES ("
            f"{q(p.id)}, {q(p.family_id)}, {q(p.manufacturer_id)}, {q(p.part_number)}, {q(p.device_category.value)}, "
            f"{q(p.architecture)}, {q(p.core_type)}, {q(p.core_count)}, {q(p.revision)}, {q(p.supported_status.value)}, "
            f"{q(p.profile_version)}, {q(p.core_specs.cpu_frequency_mhz)}, {q(p.core_specs.flash_kb)}, "
            f"{q(p.core_specs.flash_note)}, {q(p.core_specs.sram_kb)}, {q(p.core_specs.eeprom_kb)}, "
            f"{q(p.core_specs.rom_note)}, {q(p.core_specs.dma_capabilities)}, {q(p.core_specs.interrupt_controller)}, "
            f"{q(p.core_specs.clock_architecture)}, {q(p.core_specs.operating_voltage_summary)}, "
            f"{q(p.core_specs.temperature_range_c)}, {qjson(p.core_specs.special_features)}, "
            f"{qjson(p.core_specs.strapping_pins)}, {q(p.completeness_note)}"
            ") ON CONFLICT (id) DO UPDATE SET "
            "supported_status = EXCLUDED.supported_status, profile_version = EXCLUDED.profile_version, "
            "completeness_note = EXCLUDED.completeness_note, special_features = EXCLUDED.special_features, "
            "strapping_pins = EXCLUDED.strapping_pins, updated_at = pg_catalog.now();"
        )

        for pkg in p.packages:
            lines.append(
                "INSERT INTO public.mcu_packages (id, device_id, package_name, pin_count, geometry_type, diagram_verified, package_notes) "
                f"VALUES ({q(pkg.id)}, {q(p.id)}, {q(pkg.package_name)}, {q(pkg.pin_count)}, {q(pkg.geometry_type)}, "
                f"{q(pkg.diagram_verified)}, {q(pkg.package_notes)}) "
                "ON CONFLICT (id) DO UPDATE SET pin_count = EXCLUDED.pin_count, geometry_type = EXCLUDED.geometry_type, "
                "diagram_verified = EXCLUDED.diagram_verified, package_notes = EXCLUDED.package_notes;"
            )
            for pin in pkg.pins:
                lines.append(
                    "INSERT INTO public.mcu_pins ("
                    "id, device_id, package_id, physical_pin_number, gpio_name, port_name, pin_type, "
                    "input_capable, output_capable, analog_capable, adc_channel, dac_capable, dac_channel, "
                    "five_volt_tolerant, max_current_ma, reset_state, alternate_functions, restrictions, "
                    "datasheet_ref, verification_status"
                    ") VALUES ("
                    f"{q(pin.id)}, {q(p.id)}, {q(pkg.id)}, {q(pin.physical_pin_number)}, {q(pin.gpio_name)}, "
                    f"{q(pin.port_name)}, {q(pin.pin_type)}, {q(pin.input_capable)}, {q(pin.output_capable)}, "
                    f"{q(pin.analog_capable)}, {q(pin.adc_channel)}, {q(pin.dac_capable)}, {q(pin.dac_channel)}, "
                    f"{q(pin.five_volt_tolerant)}, {q(pin.max_current_ma)}, {q(pin.reset_state)}, "
                    f"{qjson(pin.alternate_functions)}, {q(pin.restrictions)}, {q(pin.datasheet_ref)}, {q(pin.verification_status.value)}"
                    ") ON CONFLICT (id) DO UPDATE SET gpio_name = EXCLUDED.gpio_name, alternate_functions = EXCLUDED.alternate_functions, "
                    "restrictions = EXCLUDED.restrictions, verification_status = EXCLUDED.verification_status;"
                )
                for idx, mp in enumerate(pin.peripheral_mappings):
                    mp_id = f"{pin.id}-mp-{idx}"
                    lines.append(
                        "INSERT INTO public.mcu_pin_peripheral_mappings ("
                        "id, device_id, package_id, pin_id, peripheral_id, instance_name, signal_name, "
                        "alternate_function, direction, notes, datasheet_ref"
                        ") VALUES ("
                        f"{q(mp_id)}, {q(p.id)}, {q(pkg.id)}, {q(pin.id)}, {q(mp.peripheral_id)}, "
                        f"{q(mp.instance_name)}, {q(mp.signal_name)}, {q(mp.alternate_function)}, "
                        f"{q(mp.direction)}, {q(mp.notes)}, {q(mp.datasheet_ref)}"
                        ") ON CONFLICT (id) DO UPDATE SET instance_name = EXCLUDED.instance_name, signal_name = EXCLUDED.signal_name, "
                        "alternate_function = EXCLUDED.alternate_function;"
                    )

        for spec in p.electrical_specs:
            lines.append(
                "INSERT INTO public.mcu_electrical_specs ("
                "id, device_id, spec_category, parameter_name, symbol, min_value, typical_value, max_value, "
                "unit, conditions, datasheet_ref, verification_status"
                ") VALUES ("
                f"{q(spec.id)}, {q(p.id)}, {q(spec.category.value)}, {q(spec.parameter_name)}, {q(spec.symbol)}, "
                f"{q(spec.min_value)}, {q(spec.typical_value)}, {q(spec.max_value)}, {q(spec.unit)}, "
                f"{q(spec.conditions)}, {q(spec.datasheet_ref)}, {q(spec.verification_status.value)}"
                ") ON CONFLICT (id) DO UPDATE SET min_value = EXCLUDED.min_value, max_value = EXCLUDED.max_value, "
                "conditions = EXCLUDED.conditions, verification_status = EXCLUDED.verification_status;"
            )

        for src in p.datasheet_sources:
            lines.append(
                "INSERT INTO public.mcu_datasheet_sources ("
                "id, device_id, manufacturer, document_title, document_id, document_revision, official_url, "
                "page_number, section_ref, supported_scope, verification_status, last_reviewed_date"
                ") VALUES ("
                f"{q(src.id)}, {q(p.id)}, {q(src.manufacturer)}, {q(src.document_title)}, {q(src.document_id)}, "
                f"{q(src.document_revision)}, {q(src.official_url)}, {q(src.page_number)}, {q(src.section_ref)}, "
                f"{q(src.supported_scope)}, {q(src.verification_status.value)}, {q(src.last_reviewed_date)}"
                ") ON CONFLICT (id) DO UPDATE SET official_url = EXCLUDED.official_url, document_revision = EXCLUDED.document_revision, "
                "supported_scope = EXCLUDED.supported_scope, verification_status = EXCLUDED.verification_status;"
            )

        rep = p.validation_report
        assert rep is not None
        val_id = f"val-{p.id}-{p.profile_version}"
        lines.append(
            "INSERT INTO public.mcu_profile_validation_results ("
            "id, device_id, profile_version, overall_status, checks_total, checks_passed, warnings_count, errors_count, report_json"
            ") VALUES ("
            f"{q(val_id)}, {q(p.id)}, {q(rep.profile_version)}, {q(rep.overall_status.value)}, "
            f"{q(rep.checks_total)}, {q(rep.checks_passed)}, {q(rep.warnings_count)}, {q(rep.errors_count)}, "
            f"{qjson(rep.model_dump(mode='json'))}"
            ") ON CONFLICT (id) DO UPDATE SET overall_status = EXCLUDED.overall_status, "
            "checks_passed = EXCLUDED.checks_passed, warnings_count = EXCLUDED.warnings_count, "
            "errors_count = EXCLUDED.errors_count, report_json = EXCLUDED.report_json;"
        )

        ver_id = f"ver-{p.id}-{p.profile_version}"
        lines.append(
            "INSERT INTO public.mcu_profile_versions (id, device_id, version_tag, changelog, validation_status) "
            f"VALUES ({q(ver_id)}, {q(p.id)}, {q(p.profile_version)}, "
            f"{q('Phase 04 initial official datasheet-cited profile verification')}, {q(rep.overall_status.value)}) "
            "ON CONFLICT (id) DO UPDATE SET changelog = EXCLUDED.changelog, validation_status = EXCLUDED.validation_status;"
        )
        lines.append("")

    return "\n".join(lines) + "\n"


def build_ts_catalog() -> str:
    profiles = list_all_profiles()
    payload = {p.id: p.model_dump(mode="json") for p in profiles}
    raw = json.dumps(payload, indent=2, ensure_ascii=False)
    return (
        "/* eslint-disable */\n"
        "// Auto-generated synchronized offline fallback catalog matching Phase 04 FastAPI & Supabase data.\n"
        "// Live API (FastAPI) and authenticated Supabase PostgreSQL queries override this snapshot when available.\n\n"
        "import type { MCUProfileFull } from '@/types/mcu';\n\n"
        f"export const MCU_FULL_SEED_CATALOG: Record<string, MCUProfileFull> = {raw} as Record<string, MCUProfileFull>;\n"
    )


if __name__ == "__main__":
    out_path = REPO_ROOT / "infra" / "supabase" / "migrations" / "0004_phase_04_mcu_seed_data.sql"
    sql = build_sql()
    out_path.write_text(sql, encoding="utf-8")
    ts_path = REPO_ROOT / "apps" / "web" / "src" / "data" / "mcuSeedCatalog.ts"
    ts_out = build_ts_catalog()
    ts_path.write_text(ts_out, encoding="utf-8")
    print(f"Generated {out_path} ({len(sql.splitlines())} lines) and {ts_path} ({len(ts_out.splitlines())} lines)")
