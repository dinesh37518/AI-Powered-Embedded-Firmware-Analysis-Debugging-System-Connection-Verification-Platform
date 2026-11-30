"""Comprehensive test suite for SemiconAI Phase 04 MCU Intelligence Engine."""

from __future__ import annotations

from pathlib import Path
import sys

from fastapi import HTTPException
import pytest

API_ROOT = Path(__file__).resolve().parents[1]
if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

from semiconai_api.main import app  # noqa: E402
from semiconai_api.mcu import router as mcu_router_mod  # noqa: E402
from semiconai_api.mcu.catalog import (  # noqa: E402
    get_device_profile,
    list_all_profiles,
    query_package_pins,
)
from semiconai_api.mcu.comparator import compare_mcu_profiles  # noqa: E402
from semiconai_api.mcu.models import (  # noqa: E402
    CandidateValidationRequest,
    DeviceCategory,
    ElectricalSpecCategory,
    ElectricalSpecification,
    EvidenceStatus,
    MCUCompareRequest,
    PinPeripheralMapping,
)
from semiconai_api.mcu.unsupported import analyze_unsupported_mcu, validate_candidate_profile  # noqa: E402
from semiconai_api.mcu.validator import validate_mcu_profile  # noqa: E402


def _build_minimal_pdf(text_lines: list[str]) -> bytes:
    """Create a valid minimal single-page PDF containing searchable Helvetica text for pypdf tests."""
    escaped_ops = []
    y = 740
    for line in text_lines:
        safe = line.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
        escaped_ops.append(f"BT /F1 12 Tf 72 {y} Td ({safe}) Tj ET")
        y -= 18
    stream_bytes = ("\n".join(escaped_ops)).encode("latin-1")
    objs = [
        b"1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
        b"2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
        b"3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
        f"4 0 obj << /Length {len(stream_bytes)} >>\nstream\n".encode("latin-1")
        + stream_bytes
        + b"\nendstream\nendobj\n",
        b"5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
    ]
    out = bytearray(b"%PDF-1.4\n")
    offsets = []
    for obj in objs:
        offsets.append(len(out))
        out.extend(obj)
    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode("latin-1"))
    for off in offsets:
        out.extend(f"{off:010d} 00000 n \n".encode("latin-1"))
    out.extend(
        f"trailer << /Size {len(objs) + 1} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("latin-1")
    )
    return bytes(out)


def test_catalog_contains_six_verified_seed_mcus_and_passes_validation():
    profiles = list_all_profiles()
    assert len(profiles) == 6
    assert {p.id for p in profiles} == {
        "stm32f401re",
        "stm32f103c8",
        "stm32f407vg",
        "esp32-wroom-32",
        "rp2040",
        "atmega328p",
    }
    for p in profiles:
        assert p.validation_report is not None
        assert p.validation_report.errors_count == 0
        # Honest completeness: none force-claim full catalog VERIFIED while TRM/SVD/CAD are partial
        assert p.supported_status == EvidenceStatus.PARTIALLY_VERIFIED
        assert p.datasheet_sources[0].official_url and p.datasheet_sources[0].official_url.startswith("https://")


def test_stm32_variants_remain_strictly_distinct_and_never_substitute():
    f401 = get_device_profile("STM32F401RE")
    f103 = get_device_profile("STM32F103C8")
    f407 = get_device_profile("STM32F407VG")
    sibling = get_device_profile("STM32F411RE")

    assert f401 and f103 and f407
    assert sibling is None

    assert f401.core_specs.cpu_frequency_mhz == 84 and f401.core_specs.flash_kb == 512 and f401.core_specs.sram_kb == 96
    assert f401.datasheet_sources[0].document_id == "DS10086"

    assert f103.core_specs.cpu_frequency_mhz == 72 and f103.core_specs.flash_kb == 64 and f103.core_specs.sram_kb == 20
    assert any("AFIO_MAPR" in (m.alternate_function or "") for pkg in f103.packages for pin in pkg.pins for m in pin.peripheral_mappings)
    assert not any(pin.gpio_name == "PD5" for pkg in f103.packages for pin in pkg.pins)

    assert f407.core_specs.cpu_frequency_mhz == 168 and f407.core_specs.flash_kb == 1024 and f407.core_specs.sram_kb == 192
    assert any(pin.gpio_name == "PD5" for pkg in f407.packages for pin in pkg.pins)


def test_esp32_module_representation_input_only_and_flash_reserved_pins():
    esp = get_device_profile("esp32-wroom-32")
    assert esp is not None
    assert esp.device_category == DeviceCategory.RF_MODULE_SOC
    assert len(esp.packages) == 1
    assert len(esp.packages[0].pins) == 38

    pins_by_gpio = {pin.gpio_name: pin for pin in esp.packages[0].pins}
    for io_only in ("SENSOR_VP (GPIO36)", "SENSOR_VN (GPIO39)", "IO34 (GPIO34)", "IO35 (GPIO35)"):
        pin = pins_by_gpio[io_only]
        assert pin.input_capable is True
        assert pin.output_capable is False
        assert pin.five_volt_tolerant is False

    flash_reserved = [p for p in esp.packages[0].pins if p.port_name == "FLASH_RSV"]
    assert len(flash_reserved) == 6  # GPIO6–GPIO11


def test_rp2040_external_flash_and_pio_capability():
    rp = get_device_profile("rp2040")
    assert rp is not None
    assert rp.core_specs.flash_kb == 0
    assert rp.core_specs.flash_note and "QSPI" in rp.core_specs.flash_note
    assert rp.core_specs.sram_kb == 264
    pio_pins = query_package_pins("rp2040", "QFN-56", peripheral="pio")
    assert pio_pins and len(pio_pins) >= 4


def test_atmega328p_dual_package_pin_separation():
    dip_pins = query_package_pins("atmega328p", "DIP-28")
    tqfp_pins = query_package_pins("atmega328p", "TQFP-32")
    assert dip_pins and tqfp_pins

    dip_map = {p.gpio_name: p.physical_pin_number for p in dip_pins}
    tqfp_map = {p.gpio_name: p.physical_pin_number for p in tqfp_pins}

    assert dip_map["PB2"] == "16"
    assert tqfp_map["PB2"] == "14"
    assert "ADC6" not in dip_map and "ADC7" not in dip_map
    assert tqfp_map["ADC6"] == "19" and tqfp_map["ADC7"] == "22"


def test_validation_rejects_duplicate_physical_pin_and_duplicate_gpio():
    base = get_device_profile("stm32f401re").model_copy(deep=True)
    dup_pin = base.packages[0].pins[1].model_copy(deep=True)
    base.packages[0].pins.append(dup_pin)  # Same pin 14 & GPIO PA0
    report = validate_mcu_profile(base)

    assert report.overall_status == EvidenceStatus.SUSPECTED
    assert report.errors_count >= 2
    failed_rules = {c.rule_id for c in report.checks if not c.passed}
    assert {"VAL-04", "VAL-05"}.issubset(failed_rules)


def test_validation_rejects_input_only_pin_mapped_as_output_peripheral():
    esp = get_device_profile("esp32-wroom-32").model_copy(deep=True)
    pin34 = next(p for p in esp.packages[0].pins if "GPIO34" in p.gpio_name)
    pin34.peripheral_mappings.append(
        PinPeripheralMapping(
            peripheral_id="uart",
            instance_name="UART1",
            signal_name="UART1_TX",
            direction="OUT",
            datasheet_ref="Synthetic Bad Mapping",
        )
    )
    report = validate_mcu_profile(esp)
    assert report.overall_status == EvidenceStatus.SUSPECTED
    val07 = next(c for c in report.checks if c.rule_id == "VAL-07")
    assert not val07.passed


def test_validation_rejects_missing_source_and_invalid_voltage_ranges_and_5v_contradiction():
    rp = get_device_profile("rp2040").model_copy(deep=True)
    rp.datasheet_sources = []
    rp.electrical_specs.append(
        ElectricalSpecification(
            id="bad-v",
            category=ElectricalSpecCategory.RECOMMENDED_OPERATING,
            parameter_name="Inverted Test Voltage",
            symbol="VDD_BAD",
            min_value=5.0,
            max_value=3.3,
            unit="V",
            conditions="Invalid test",
            datasheet_ref="Test",
            verification_status=EvidenceStatus.SUSPECTED,
        )
    )
    rp.packages[0].pins[1].five_volt_tolerant = True
    report = validate_mcu_profile(rp)

    assert report.overall_status == EvidenceStatus.UNKNOWN  # No valid sources + errors
    failed = {c.rule_id for c in report.checks if not c.passed}
    assert {"VAL-08", "VAL-10", "VAL-11"}.issubset(failed)


def test_compare_engine_differences_and_citations():
    f401 = get_device_profile("stm32f401re")
    esp = get_device_profile("esp32-wroom-32")
    rp = get_device_profile("rp2040")
    cmp = compare_mcu_profiles([f401, esp, rp])

    assert len(cmp.devices) == 3
    flash_row = next(r for r in cmp.matrix if r.dimension == "Program Flash Memory")
    assert "0 KB on-die" in flash_row.values["rp2040"]
    assert "Integrated Module SPI Flash" in flash_row.values["esp32-wroom-32"] or "4096 KB" in flash_row.values["esp32-wroom-32"]
    assert any("RF module" in h or "Architectural Boundary" in h for h in cmp.architectural_highlights)


def test_unsupported_mcu_identification_and_pdf_candidate_extraction_always_unverified():
    # Step 1: Uncatalogued part without file -> UNSUPPORTED (never substituted)
    res_empty = analyze_unsupported_mcu("STM32H743VIT6")
    assert res_empty.classification == "UNSUPPORTED"
    assert res_empty.matched_verified_id is None

    # Step 2: Upload real PDF text datasheet -> extracted candidate fields remain strictly UNVERIFIED w/ page citation
    pdf_bytes = _build_minimal_pdf(
        [
            "STMicroelectronics STM32H743VI Reference Overview",
            "High-performance ARM Cortex-M7 running up to 480 MHz",
            "Memory: 2 MB Flash memory and 1024 KB SRAM",
            "Supply range: 1.62 V to 3.6 V in LQFP100 package",
        ]
    )
    res_pdf = analyze_unsupported_mcu("STM32H743VIT6", file_bytes=pdf_bytes, filename="stm32h743vi.pdf")
    assert res_pdf.classification == "USER_CANDIDATE"
    assert res_pdf.total_pages_scanned == 1
    assert len(res_pdf.extracted_candidates) >= 5
    for field in res_pdf.extracted_candidates:
        assert field.status == "UNVERIFIED"
        assert field.user_confirmed is False
        assert field.page_number == 1
        assert len(field.excerpt) > 0

    # Step 3: User-confirmed validation stays PARTIALLY_VERIFIED (never global VERIFIED) and rejects bad voltage
    ok_report = validate_candidate_profile(
        CandidateValidationRequest(
            requested_part_number="STM32H743VIT6",
            manufacturer="STMicroelectronics",
            architecture="ARM Cortex-M7",
            core_type="ARM Cortex-M7",
            cpu_frequency_mhz=480,
            flash_kb=2048,
            sram_kb=1024,
            package_name="LQFP100",
            pin_count=100,
            operating_voltage_min_v=1.62,
            operating_voltage_max_v=3.6,
            abs_max_voltage_v=4.0,
            official_datasheet_url="https://www.st.com/resource/en/datasheet/stm32h743vi.pdf",
            user_confirmed_fields=["manufacturer", "operating_voltage_range"],
        )
    )
    assert ok_report.overall_status == EvidenceStatus.PARTIALLY_VERIFIED

    bad_report = validate_candidate_profile(
        CandidateValidationRequest(
            requested_part_number="STM32H743VIT6",
            operating_voltage_min_v=3.8,
            operating_voltage_max_v=3.3,
            abs_max_voltage_v=3.6,
        )
    )
    assert bad_report.overall_status == EvidenceStatus.UNKNOWN


def test_fastapi_routes_handlers_and_no_secret_leak():
    registered_paths = set(app.openapi()["paths"].keys())
    expected_paths = {
        "/api/v1/health",
        "/api/v1/mcu/facets",
        "/api/v1/mcu/devices",
        "/api/v1/mcu/devices/{device_id}",
        "/api/v1/mcu/devices/{device_id}/packages/{package_name}/pins",
        "/api/v1/mcu/devices/{device_id}/peripherals",
        "/api/v1/mcu/devices/{device_id}/electrical",
        "/api/v1/mcu/devices/{device_id}/sources",
        "/api/v1/mcu/devices/{device_id}/validation",
        "/api/v1/mcu/compare",
        "/api/v1/mcu/unsupported/analyze",
        "/api/v1/mcu/unsupported/validate",
    }
    assert expected_paths.issubset(registered_paths)

    health_route = next(r for r in app.routes if getattr(r, "path", "") == "/api/v1/health")
    health_body = health_route.endpoint()
    assert health_body["status"] == "ok"
    assert health_body["catalog_devices_loaded"] == 6
    assert "gemini_api_key" not in str(health_body).lower()

    can_devices = mcu_router_mod.list_devices(peripheral="can")
    assert {d.id for d in can_devices} == {"stm32f103c8", "stm32f407vg"}

    with pytest.raises(HTTPException) as exc_info:
        mcu_router_mod.get_device("stm32f411re")
    assert exc_info.value.status_code == 404

    tqfp_analog_pins = mcu_router_mod.get_device_package_pins("atmega328p", "TQFP-32", analog_only=True)
    assert {p.adc_channel for p in tqfp_analog_pins} >= {"ADC4", "ADC5", "ADC6", "ADC7"}

    cmp_out = mcu_router_mod.compare_devices(MCUCompareRequest(device_ids=["stm32f401re", "atmega328p"]))
    assert len(cmp_out.matrix) >= 12
