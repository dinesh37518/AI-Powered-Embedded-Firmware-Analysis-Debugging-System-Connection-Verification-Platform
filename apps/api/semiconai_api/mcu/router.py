"""FastAPI routes for SemiconAI Phase 04 MCU Intelligence Engine."""

from __future__ import annotations

from typing import Annotated, Optional

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile

from .catalog import (
    get_device_electrical_specs,
    get_device_peripherals,
    get_device_profile,
    get_device_sources,
    get_device_validation,
    list_device_summaries,
    list_filter_facets,
    query_package_pins,
)
from .comparator import compare_mcu_profiles
from .models import (
    CandidateValidationRequest,
    DatasheetSource,
    ElectricalSpecCategory,
    ElectricalSpecification,
    MCUCompareRequest,
    MCUComparisonResponse,
    MCUDeviceSummary,
    MCUProfileFull,
    PeripheralSummary,
    PinSpec,
    UnsupportedMCUAnalysisResponse,
    ValidationReport,
)
from .unsupported import analyze_unsupported_mcu, validate_candidate_profile

router = APIRouter(prefix="/api/v1/mcu", tags=["MCU Intelligence"])


@router.get("/facets")
def get_mcu_facets() -> dict[str, list[str]]:
    return list_filter_facets()


@router.get("/devices", response_model=list[MCUDeviceSummary])
def list_devices(
    search: Annotated[Optional[str], Query()] = None,
    manufacturer: Annotated[Optional[str], Query()] = None,
    family: Annotated[Optional[str], Query()] = None,
    architecture: Annotated[Optional[str], Query()] = None,
    core_type: Annotated[Optional[str], Query()] = None,
    peripheral: Annotated[Optional[str], Query()] = None,
    package_name: Annotated[Optional[str], Query()] = None,
    supported_status: Annotated[Optional[str], Query()] = None,
    min_flash_kb: Annotated[Optional[int], Query(ge=0)] = None,
    max_flash_kb: Annotated[Optional[int], Query(ge=0)] = None,
) -> list[MCUDeviceSummary]:
    return list_device_summaries(
        search=search,
        manufacturer=manufacturer,
        family=family,
        architecture=architecture,
        core_type=core_type,
        peripheral=peripheral,
        package_name=package_name,
        supported_status=supported_status,
        min_flash_kb=min_flash_kb,
        max_flash_kb=max_flash_kb,
    )


@router.get("/devices/{device_id}", response_model=MCUProfileFull)
def get_device(device_id: str) -> MCUProfileFull:
    profile = get_device_profile(device_id)
    if not profile:
        raise HTTPException(
            status_code=404,
            detail=(
                f"MCU '{device_id}' is UNSUPPORTED / not found in SemiconAI verified catalog. "
                "Use /api/v1/mcu/unsupported/analyze to onboard a candidate datasheet."
            ),
        )
    return profile


@router.get("/devices/{device_id}/packages/{package_name}/pins", response_model=list[PinSpec])
def get_device_package_pins(
    device_id: str,
    package_name: str,
    port: Annotated[Optional[str], Query()] = None,
    peripheral: Annotated[Optional[str], Query()] = None,
    analog_only: Annotated[Optional[bool], Query()] = None,
    five_volt_tolerant: Annotated[Optional[bool], Query()] = None,
    search: Annotated[Optional[str], Query()] = None,
) -> list[PinSpec]:
    pins = query_package_pins(
        device_id,
        package_name,
        port=port,
        peripheral=peripheral,
        analog_only=analog_only,
        five_volt_tolerant=five_volt_tolerant,
        search=search,
    )
    if pins is None:
        raise HTTPException(
            status_code=404,
            detail=f"Device '{device_id}' or package '{package_name}' not found.",
        )
    return pins


@router.get("/devices/{device_id}/peripherals", response_model=list[PeripheralSummary])
def get_peripherals(device_id: str) -> list[PeripheralSummary]:
    peripherals = get_device_peripherals(device_id)
    if peripherals is None:
        raise HTTPException(status_code=404, detail=f"MCU '{device_id}' not found.")
    return peripherals


@router.get("/devices/{device_id}/electrical", response_model=list[ElectricalSpecification])
def get_electrical(
    device_id: str,
    category: Annotated[Optional[ElectricalSpecCategory], Query()] = None,
) -> list[ElectricalSpecification]:
    specs = get_device_electrical_specs(device_id, category=category)
    if specs is None:
        raise HTTPException(status_code=404, detail=f"MCU '{device_id}' not found.")
    return specs


@router.get("/devices/{device_id}/sources", response_model=list[DatasheetSource])
def get_sources(device_id: str) -> list[DatasheetSource]:
    sources = get_device_sources(device_id)
    if sources is None:
        raise HTTPException(status_code=404, detail=f"MCU '{device_id}' not found.")
    return sources


@router.get("/devices/{device_id}/validation", response_model=ValidationReport)
def get_validation(device_id: str) -> ValidationReport:
    report = get_device_validation(device_id)
    if report is None:
        raise HTTPException(status_code=404, detail=f"MCU '{device_id}' not found.")
    return report


@router.post("/compare", response_model=MCUComparisonResponse)
def compare_devices(request: MCUCompareRequest) -> MCUComparisonResponse:
    resolved: list[MCUProfileFull] = []
    missing: list[str] = []
    seen_ids: set[str] = set()
    for raw_id in request.device_ids:
        prof = get_device_profile(raw_id)
        if not prof:
            missing.append(raw_id)
        elif prof.id not in seen_ids:
            seen_ids.add(prof.id)
            resolved.append(prof)

    if missing:
        raise HTTPException(
            status_code=404,
            detail=f"Cannot compare unsupported/unknown MCU(s): {', '.join(missing)}.",
        )
    if len(resolved) < 2:
        raise HTTPException(
            status_code=400,
            detail="Select at least 2 distinct supported MCUs to compare.",
        )
    return compare_mcu_profiles(resolved)


@router.post("/unsupported/analyze", response_model=UnsupportedMCUAnalysisResponse)
async def analyze_unsupported(
    requested_part_number: str = Form(...),
    allow_ai_fallback: bool = Form(default=False),
    datasheet: Optional[UploadFile] = File(default=None),
) -> UnsupportedMCUAnalysisResponse:
    file_bytes: Optional[bytes] = None
    filename: Optional[str] = None
    if datasheet is not None:
        file_bytes = await datasheet.read()
        if len(file_bytes) > 25 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="Datasheet upload exceeds 25 MB limit.")
        filename = datasheet.filename or "datasheet.pdf"
    try:
        return analyze_unsupported_mcu(
            requested_part_number=requested_part_number,
            file_bytes=file_bytes,
            filename=filename,
            allow_ai_fallback=allow_ai_fallback,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.post("/unsupported/validate", response_model=ValidationReport)
def validate_unsupported_candidate(request: CandidateValidationRequest) -> ValidationReport:
    try:
        return validate_candidate_profile(request)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
