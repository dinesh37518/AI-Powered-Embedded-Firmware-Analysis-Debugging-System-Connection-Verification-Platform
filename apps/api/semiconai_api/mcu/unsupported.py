"""Unsupported MCU workflow & evidence-backed datasheet candidate extraction.

Rules:
- Never pretend an uncatalogued MCU is verified.
- Never allow raw LLM / regex datasheet extraction to auto-publish to the trusted global catalog.
- Extracted candidate fields ALWAYS preserve status='UNVERIFIED' with exact page_number and excerpt.
- User confirmation sets candidate field status explicitly to user-confirmed before deterministic validation.
"""

from __future__ import annotations

import io
import json
import os
import re
from typing import Optional

import httpx
from pypdf import PdfReader

from ..core.config import settings
from .catalog import get_device_profile
from .models import (
    CandidateValidationRequest,
    CoreSpecifications,
    DatasheetSource,
    DeviceCategory,
    ElectricalSpecCategory,
    ElectricalSpecification,
    EvidenceStatus,
    ExtractedCandidateField,
    MCUProfileFull,
    PackageDefinition,
    UnsupportedMCUAnalysisResponse,
    ValidationReport,
)
from .validator import validate_mcu_profile

_ALLOWED_TEXT_EXTENSIONS = {".txt", ".md", ".csv", ".log"}


def _extract_pages(file_bytes: bytes, filename: str) -> list[tuple[int, str]]:
    lower_name = (filename or "").lower()
    if lower_name.endswith(".pdf") or file_bytes.startswith(b"%PDF"):
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            pages: list[tuple[int, str]] = []
            for idx, page in enumerate(reader.pages[:40], start=1):
                txt = page.extract_text() or ""
                if txt.strip():
                    pages.append((idx, txt))
            if not pages:
                raise ValueError("Uploaded PDF contains no extractable text layer (scanned image PDF requires OCR).")
            return pages
        except ValueError:
            raise
        except Exception as exc:
            raise ValueError(f"Unable to parse PDF datasheet '{filename}': {exc}") from exc

    if any(lower_name.endswith(ext) for ext in _ALLOWED_TEXT_EXTENSIONS) or b"\x00" not in file_bytes[:1024]:
        decoded = file_bytes.decode("utf-8", errors="replace")
        raw_pages = decoded.split("\f") if "\f" in decoded else [decoded]
        return [(idx, p) for idx, p in enumerate(raw_pages, start=1) if p.strip()]

    raise ValueError(f"Unsupported datasheet format for '{filename}'. Upload a PDF or plain-text/markdown datasheet excerpt.")


def _snippet(text: str, start: int, end: int, radius: int = 80) -> str:
    lo = max(0, start - radius)
    hi = min(len(text), end + radius)
    cleaned = re.sub(r"\s+", " ", text[lo:hi]).strip()
    return cleaned[:220]


def _find_regex_candidates(pages: list[tuple[int, str]]) -> list[ExtractedCandidateField]:
    candidates: list[ExtractedCandidateField] = []
    seen_fields: set[str] = set()

    patterns: list[tuple[str, re.Pattern[str], callable]] = [
        (
            "manufacturer",
            re.compile(
                r"\b(STMicroelectronics|Espressif Systems|Raspberry Pi|Microchip Technology|Nordic Semiconductor|Texas Instruments|NXP Semiconductors|Infineon|Renesas)\b",
                re.IGNORECASE,
            ),
            lambda m: m.group(1),
        ),
        (
            "core_type",
            re.compile(
                r"\b(ARM\s+Cortex-M(?:0\+|0|3|4F?|7|33)|RISC-V(?:\s+RV32[A-Z]*)?|Xtensa\s+(?:Dual-Core\s+)?LX[67]|AVR(?:\s+Enhanced)?\s+RISC)\b",
                re.IGNORECASE,
            ),
            lambda m: re.sub(r"\s+", " ", m.group(1)).strip(),
        ),
        (
            "cpu_frequency_mhz",
            re.compile(r"(?:up\s+to|max(?:imum)?(?:\s+CPU)?\s+(?:clock|frequency)?|@)\s*(\d{1,3})\s*MHz\b", re.IGNORECASE),
            lambda m: f"{m.group(1)} MHz",
        ),
        (
            "flash_kb",
            re.compile(r"(\d+(?:\.\d+)?)\s*(MB|KB|Kbytes?)\s+(?:of\s+)?(?:on-chip\s+|embedded\s+|SPI\s+|in-system\s+)?Flash\b", re.IGNORECASE),
            lambda m: (
                f"{int(float(m.group(1)) * 1024)} KB ({m.group(1)} MB)"
                if m.group(2).upper() == "MB"
                else f"{int(float(m.group(1)))} KB"
            ),
        ),
        (
            "sram_kb",
            re.compile(r"(\d+(?:\.\d+)?)\s*(KB|Kbytes?|bytes)\s+(?:of\s+)?(?:on-chip\s+|internal\s+)?SRAM\b", re.IGNORECASE),
            lambda m: (
                f"{round(float(m.group(1)) / 1024.0, 2)} KB"
                if m.group(2).lower() == "bytes"
                else f"{int(float(m.group(1)))} KB"
            ),
        ),
        (
            "operating_voltage_range",
            re.compile(r"(\d\.\d{1,2})\s*(?:V)?\s*(?:to|–|-)\s*(\d\.\d{1,2})\s*V\b", re.IGNORECASE),
            lambda m: f"{m.group(1)}V – {m.group(2)}V",
        ),
        (
            "package_name",
            re.compile(r"\b((?:LQFP|WLCSP|UFQFPN|QFN|TQFP|DIP|PDIP|SOIC|TSSOP|BGA)-?\d{2,3})\b", re.IGNORECASE),
            lambda m: m.group(1).upper(),
        ),
    ]

    for page_num, text in pages:
        for field_name, pat, formatter in patterns:
            if field_name in seen_fields:
                continue
            match = pat.search(text)
            if match:
                seen_fields.add(field_name)
                candidates.append(
                    ExtractedCandidateField(
                        field_name=field_name,
                        extracted_value=formatter(match),
                        page_number=page_num,
                        excerpt=_snippet(text, match.start(), match.end()),
                        status="UNVERIFIED",
                        user_confirmed=False,
                    )
                )
    return candidates


def _optional_gemini_extract(
    requested_part: str,
    pages: list[tuple[int, str]],
    existing_fields: set[str],
) -> list[ExtractedCandidateField]:
    """Server-side optional Gemini candidate extractor (strictly marked UNVERIFIED)."""
    if not settings.has_gemini_key or os.environ.get("PYTEST_CURRENT_TEST"):
        return []
    excerpt_corpus = "\n\n".join(f"[Page {p}] {t[:1400]}" for p, t in pages[:4])
    prompt = (
        f"Extract ONLY explicitly stated facts for MCU '{requested_part}' from these datasheet pages. "
        "Return a JSON array of objects with keys: field_name, extracted_value, page_number, excerpt. "
        "If unknown, omit. Excerpt MUST be verbatim.\n\n" + excerpt_corpus
    )
    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={settings.gemini_api_key}"
    )
    try:
        with httpx.Client(timeout=4.0) as client:
            resp = client.post(
                url,
                json={
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"responseMimeType": "application/json", "temperature": 0.0},
                },
            )
            if resp.status_code != 200:
                return []
            payload = resp.json()
            text_out = (
                payload.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "[]")
            )
            parsed = json.loads(text_out)
            results: list[ExtractedCandidateField] = []
            for row in parsed if isinstance(parsed, list) else []:
                fname = str(row.get("field_name", "")).strip()
                fval = str(row.get("extracted_value", "")).strip()
                fexc = str(row.get("excerpt", "")).strip()[:220]
                if not fname or not fval or not fexc or fname in existing_fields:
                    continue
                results.append(
                    ExtractedCandidateField(
                        field_name=fname,
                        extracted_value=fval,
                        page_number=int(row["page_number"]) if row.get("page_number") else None,
                        excerpt=f"[AI-Assisted Candidate] {fexc}"[:220],
                        status="UNVERIFIED",
                        user_confirmed=False,
                    )
                )
            return results
    except Exception:
        return []


def analyze_unsupported_mcu(
    requested_part_number: str,
    file_bytes: Optional[bytes] = None,
    filename: Optional[str] = None,
    *,
    allow_ai_fallback: bool = False,
) -> UnsupportedMCUAnalysisResponse:
    """Inspect whether an MCU is catalogued; if unsupported, parse candidate specs from datasheet."""
    part = requested_part_number.strip()
    if len(part) < 2:
        raise ValueError("Part number must contain at least 2 characters.")

    existing = get_device_profile(part)
    if existing:
        return UnsupportedMCUAnalysisResponse(
            requested_part_number=part,
            matched_verified_id=existing.id,
            classification="SUPPORTED",
            explanation=(
                f"'{existing.part_number}' is already present in the trusted SemiconAI MCU catalog "
                f"(status: {existing.supported_status.value})."
            ),
            next_steps=[f"Open /mcu-library/{existing.id} to inspect pinouts and electrical ratings."],
        )

    if not file_bytes:
        return UnsupportedMCUAnalysisResponse(
            requested_part_number=part,
            matched_verified_id=None,
            classification="UNSUPPORTED",
            explanation=(
                f"'{part}' is not in SemiconAI's verified MCU catalog yet. Sibling family parts are never substituted. "
                "Upload the official manufacturer datasheet (PDF or text/markdown excerpt) to extract UNVERIFIED candidate specifications for review."
            ),
            next_steps=[
                "Download the official vendor PDF datasheet from the semiconductor manufacturer.",
                "Upload the datasheet here to extract page-cited UNVERIFIED candidate fields.",
                "Confirm extracted parameters manually before running validation or saving a workspace candidate.",
            ],
        )

    pages = _extract_pages(file_bytes, filename or "datasheet.txt")
    candidates = _find_regex_candidates(pages)
    if allow_ai_fallback and len(candidates) < 2:
        candidates.extend(_optional_gemini_extract(part, pages, {c.field_name for c in candidates}))

    return UnsupportedMCUAnalysisResponse(
        requested_part_number=part,
        matched_verified_id=None,
        classification="USER_CANDIDATE",
        explanation=(
            f"Scanned {len(pages)} page(s) of '{filename or 'uploaded datasheet'}'. Extracted {len(candidates)} "
            "UNVERIFIED candidate field(s) with source page references. Review and explicitly confirm fields before validation."
        ),
        source_filename=filename or "uploaded_datasheet",
        total_pages_scanned=len(pages),
        extracted_candidates=candidates,
        next_steps=[
            "Verify every UNVERIFIED candidate field against the cited page excerpt.",
            "Enter official datasheet URL and explicit package pin count if known.",
            "Run deterministic Candidate Validation and save isolated to your workspace.",
        ],
    )


def validate_candidate_profile(req: CandidateValidationRequest) -> ValidationReport:
    """Validate user-confirmed candidate specs for an unsupported MCU via the 12-rule engine."""
    part = req.requested_part_number.strip()
    if len(part) < 2:
        raise ValueError("requested_part_number is required.")

    confirmed = set(req.user_confirmed_fields)
    elec_specs: list[ElectricalSpecification] = []
    if req.operating_voltage_min_v is not None or req.operating_voltage_max_v is not None:
        elec_specs.append(
            ElectricalSpecification(
                id="cand-vdd-op",
                category=ElectricalSpecCategory.RECOMMENDED_OPERATING,
                parameter_name="Candidate Recommended Supply Voltage",
                symbol="VDD",
                min_value=req.operating_voltage_min_v,
                max_value=req.operating_voltage_max_v,
                unit="V",
                conditions="User-supplied candidate operating voltage",
                datasheet_ref=req.official_datasheet_url or f"User Datasheet ({part})",
                verification_status=(
                    EvidenceStatus.VERIFIED
                    if "operating_voltage_range" in confirmed
                    else EvidenceStatus.PARTIALLY_VERIFIED
                ),
            )
        )
    if req.abs_max_voltage_v is not None:
        elec_specs.append(
            ElectricalSpecification(
                id="cand-vdd-abs",
                category=ElectricalSpecCategory.ABSOLUTE_MAXIMUM,
                parameter_name="Candidate Absolute Maximum Supply Voltage",
                symbol="VDD (Abs Max)",
                max_value=req.abs_max_voltage_v,
                unit="V",
                conditions="User-supplied candidate absolute max",
                datasheet_ref=req.official_datasheet_url or f"User Datasheet ({part})",
                verification_status=EvidenceStatus.PARTIALLY_VERIFIED,
            )
        )

    sources: list[DatasheetSource] = []
    if req.official_datasheet_url or confirmed:
        sources.append(
            DatasheetSource(
                id="cand-src-1",
                manufacturer=req.manufacturer or "Unknown Vendor",
                document_title=f"{part} User-Supplied Datasheet",
                document_id=part,
                document_revision="User Candidate",
                official_url=req.official_datasheet_url,
                section_ref="User-Confirmed Datasheet Review",
                supported_scope="Workspace candidate summary only (not vendor SVD/pinout audited)",
                verification_status=EvidenceStatus.PARTIALLY_VERIFIED,
                last_reviewed_date="2026-11-30",
            )
        )

    packages: list[PackageDefinition] = []
    if req.package_name and req.pin_count and req.pin_count > 0:
        packages.append(
            PackageDefinition(
                id=f"cand-pkg-{req.package_name.lower()}",
                package_name=req.package_name,
                pin_count=req.pin_count,
                geometry_type="OTHER",
                diagram_verified=False,
                package_notes="User candidate package declaration (0 individual pins mapped yet).",
                pins=[],
            )
        )

    profile = MCUProfileFull(
        id=f"candidate-{re.sub(r'[^a-z0-9]+', '-', part.lower()).strip('-')}",
        part_number=part,
        manufacturer_id="user-candidate",
        manufacturer=req.manufacturer or "UNKNOWN",
        family_id="user-candidate",
        family="User Workspace Candidate",
        device_category=DeviceCategory.BARE_MCU,
        architecture=req.architecture or "UNKNOWN",
        core_type=req.core_type or "UNKNOWN",
        core_count=1,
        supported_status=EvidenceStatus.PARTIALLY_VERIFIED,
        profile_version="candidate-draft",
        completeness_note="User workspace candidate profile (never auto-merged into trusted global catalog).",
        core_specs=CoreSpecifications(
            cpu_architecture=req.architecture or "UNKNOWN",
            core_type=req.core_type or "UNKNOWN",
            core_count=1,
            cpu_frequency_mhz=req.cpu_frequency_mhz or 1,
            flash_kb=req.flash_kb,
            flash_note="User candidate entry" if req.flash_kb is not None else "UNKNOWN",
            sram_kb=req.sram_kb,
            operating_voltage_summary=(
                f"{req.operating_voltage_min_v}V – {req.operating_voltage_max_v}V"
                if req.operating_voltage_min_v is not None and req.operating_voltage_max_v is not None
                else "UNKNOWN"
            ),
        ),
        packages=packages,
        peripherals=[],
        electrical_specs=elec_specs,
        datasheet_sources=sources,
    )
    return validate_mcu_profile(profile, candidate_mode=True)
