# SemiconAI — Phase 04: MCU Intelligence Engine

> **Product:** SemiconAI — AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform  
> **Positioning:** Evidence-Driven Firmware ↔ Hardware Verification Platform  
> **Phase Status:** Implemented, Supabase Schema & Seed Applied, Backend Pytest + Frontend Vitest + Live Uvicorn Probed (Pending Phase 05 Approval)

---

## 1. Phase 04 Objective & Architectural Overview

Phase 04 introduces SemiconAI's **MCU Intelligence Engine**: an extensible, datasheet-grounded device knowledge layer across Python (`apps/api`), Supabase PostgreSQL (`infra/supabase/migrations`), and React + TypeScript (`apps/web`).

### Core Guarantees
- **No Fake Verification:** Seed profiles whose full CMSIS-SVD / TRM / CAD pin coordinates are incomplete remain honestly marked `PARTIALLY_VERIFIED` or `UNKNOWN` (zero fabricated confidence percentages).
- **Variant & Sibling Precision:** Distinct STM32 family variants (`STM32F401RE`, `STM32F103C8`, `STM32F407VG`) remain strictly isolated; uncatalogued parts such as `STM32F411RE` return `UNSUPPORTED` / HTTP `404` and never silently fall back to siblings.
- **Module vs Bare-Die Distinction:** `ESP32-WROOM-32` is classified explicitly as `RF_MODULE_SOC` (SMD-38 castellated Wi-Fi/BT module housing an ESP32 SoC + integrated 4 MB SPI flash reserving GPIO6–11).
- **Package-Aware Pinouts:** `ATmega328P` tracks distinct physical pin mappings across `DIP-28` and `TQFP-32` (exposing `ADC6`/`ADC7` exclusive to `TQFP-32`). `RP2040` tracks `flash_kb = 0` with external QSPI flash requirements and dual PIO state-machine blocks.
- **Server-Side Secrets Only:** `GEMINI_API_KEY` is read strictly server-side from root `.env` by `apps/api/semiconai_api/core/config.py` and excluded from Vite browser bundles (`DIST_LEAKS=0`).

---

## 2. Database Schema, Seed Data & RLS Security

Migrations applied cleanly in exact sequence on Supabase project `efszndlqqetfqamoiqdf`:

1. [`infra/supabase/migrations/0003_phase_04_mcu_intelligence.sql`](../infra/supabase/migrations/0003_phase_04_mcu_intelligence.sql) (`phase_04_mcu_intelligence`)
2. [`infra/supabase/migrations/0004_phase_04_mcu_seed_data.sql`](../infra/supabase/migrations/0004_phase_04_mcu_seed_data.sql) (`phase_04_mcu_seed_data`)
3. [`infra/supabase/migrations/0005_phase_04_rls_privilege_hardening.sql`](../infra/supabase/migrations/0005_phase_04_rls_privilege_hardening.sql) (`phase_04_rls_privilege_hardening`)

### Tables Created
- **Trusted Global Catalog Tables (Read-Only `SELECT` to `authenticated`; zero `anon` access; zero user writes):**
  - `public.mcu_manufacturers` (4 rows)
  - `public.mcu_families` (5 rows)
  - `public.mcu_peripheral_definitions` (14 rows)
  - `public.mcu_devices` (6 rows)
  - `public.mcu_packages` (9 rows)
  - `public.mcu_pins` (95 rows)
  - `public.mcu_pin_peripheral_mappings` (98 rows)
  - `public.mcu_electrical_specs` (26 rows)
  - `public.mcu_datasheet_sources` (6 rows)
  - `public.mcu_profile_validation_results` (6 rows)
  - `public.mcu_profile_versions` (6 rows)
- **User-Isolated Workspace Table (`ENABLE` + `FORCE ROW LEVEL SECURITY`):**
  - `public.user_candidate_mcu_profiles`: strictly enforces `(SELECT auth.uid()) = owner_id` across `SELECT`, `INSERT`, `UPDATE`, and `DELETE`, plus ownership checks on linked `project_id` and immutability of `id` and `owner_id` via `trg_user_candidate_mcu_before_update`. Revoked all privileges from `anon` and `PUBLIC`.

---

## 3. First 6 Seeded Microcontrollers & Evidence Matrix

| Part Number | Manufacturer | Category | Core & Clock | Memory | Packages (Mapped / Total) | Primary Datasheet Ref | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `STM32F401RE` | STMicroelectronics | `BARE_MCU` | Cortex-M4F @ 84 MHz | 512 KB Flash, 96 KB SRAM | `LQFP64` (12/64), `WLCSP49` (0/49) | ST `DS10086 Rev 5` | `PARTIALLY_VERIFIED` |
| `STM32F103C8` | STMicroelectronics | `BARE_MCU` | Cortex-M3 @ 72 MHz | 64 KB Flash, 20 KB SRAM | `LQFP48` (8/48), `UFQFPN48` (0/48) | ST `DS5319` | `PARTIALLY_VERIFIED` |
| `STM32F407VG` | STMicroelectronics | `BARE_MCU` | Cortex-M4F @ 168 MHz | 1024 KB Flash, 192 KB SRAM | `LQFP100` (7/100) | ST `DS8626` | `PARTIALLY_VERIFIED` |
| `ESP32-WROOM-32` | Espressif Systems | `RF_MODULE_SOC` | Dual LX6 @ 240 MHz | 4096 KB Module SPI Flash, 520 KB SRAM | `SMD-38 Module` (38/38) | Espressif `DS v3.8` | `PARTIALLY_VERIFIED` |
| `RP2040` | Raspberry Pi | `BARE_MCU` | Dual Cortex-M0+ @ 133 MHz | 0 KB internal (Ext QSPI), 264 KB SRAM | `QFN-56` (10/56) | `RP-008371-DS` | `PARTIALLY_VERIFIED` |
| `ATmega328P` | Microchip Technology | `BARE_MCU` | 8-bit AVR @ 20 MHz | 32 KB Flash, 2 KB SRAM, 1 KB EEPROM | `DIP-28` (9/28), `TQFP-32` (11/32) | Microchip `DS40002061B` | `PARTIALLY_VERIFIED` |

---

## 4. Python Backend Architecture (`apps/api/`)

- `semiconai_api/core/config.py`: Pydantic Settings loader reading root `.env` server-side only.
- `semiconai_api/mcu/models.py`: Pydantic v2 schemas for profiles, package pins, electrical categories (`RECOMMENDED_OPERATING`, `ABSOLUTE_MAXIMUM`), validation audits, comparisons, and unsupported candidate extraction.
- `semiconai_api/mcu/validator.py`: Deterministic 12-rule engine (`VAL-01`..`VAL-12`) auditing identity, unique packages, duplicate physical pins (`VAL-04`), duplicate GPIOs (`VAL-05`), AF tags & ADC/DAC integrity (`VAL-06`), input-only vs output direction contradictions (`VAL-07`), mandatory source refs (`VAL-08`), citations (`VAL-09`), voltage bounds (`VAL-10`), recommended vs abs-max & 5V tolerance contradictions (`VAL-11`), and honest partial completeness (`VAL-12`).
- `semiconai_api/mcu/catalog.py`: Exact lookup (no sibling substitution) and multi-facet query service.
- `semiconai_api/mcu/comparator.py`: Side-by-side 2–4 device comparator highlighting architectural boundaries and datasheet citations.
- `semiconai_api/mcu/unsupported.py`: PDF (`pypdf`) and text/markdown candidate extractor tagging every extracted fact `UNVERIFIED` with 1-indexed page numbers and excerpts, plus deterministic candidate validation.

### FastAPI Endpoints (`/api/v1`)
- `GET /api/v1/health`
- `GET /api/v1/mcu/facets`
- `GET /api/v1/mcu/devices`
- `GET /api/v1/mcu/devices/{device_id}`
- `GET /api/v1/mcu/devices/{device_id}/packages/{package_name}/pins`
- `GET /api/v1/mcu/devices/{device_id}/peripherals`
- `GET /api/v1/mcu/devices/{device_id}/electrical`
- `GET /api/v1/mcu/devices/{device_id}/sources`
- `GET /api/v1/mcu/devices/{device_id}/validation`
- `POST /api/v1/mcu/compare`
- `POST /api/v1/mcu/unsupported/analyze`
- `POST /api/v1/mcu/unsupported/validate`

---

## 5. Frontend Workspace & Local Startup

- **Catalog & Facets:** `/mcu-library` (`McuLibraryPage.tsx`)
- **Deep Device Workspace:** `/mcu-library/:deviceId` (`McuDetailPage.tsx` with Overview, Package-Aware Pinout Explorer + honest `diagram_verified = false` notice, Peripherals, Electrical Specs, Datasheet Sources, and 12-Rule Validation Report)
- **Side-by-Side Comparison:** `/mcu-library/compare` (`McuComparePage.tsx`)
- **Unsupported MCU Onboarding:** `/mcu-library/unsupported` (`McuUnsupportedPage.tsx` with PDF/text upload, `UNVERIFIED` page-cited review, confirmation checkboxes, deterministic validation, and RLS-isolated `user_candidate_mcu_profiles` storage)

```bash
# Start Python FastAPI MCU Intelligence API (port 8000)
apps\api\.venv\Scripts\python.exe -m uvicorn semiconai_api.main:app --app-dir apps\api --port 8000

# Start Frontend UI (port 5173)
npm run dev
```

---

## 6. Verification Results & Honest Limitations

- **Backend (`pytest apps/api/tests -v`):** 11/11 passed in 0.91s covering all 6 profiles, variant isolation, `STM32F411RE` non-substitution, dual-package ATmega328P pinouts, duplicate-pin/input-only/voltage-contradiction rejections, multi-MCU comparison, and PDF page-cited `UNVERIFIED` extraction.
- **Typecheck (`npm run typecheck`):** Exited 0 (`tsc --noEmit`).
- **Frontend Suite (`npm test`):** 4/4 test files passed, 38/38 tests passed (`App.test.tsx`, `authAndProjects.test.tsx`, `engineeringFiles.test.tsx`, `mcuIntelligence.test.tsx`).
- **Production Build & Secret Audit (`npm run build`):** Exited 0 (`2775 modules transformed`); bundle secret scan confirmed `DIST_LEAKS=0`.
- **Live HTTP & Supabase Checks:** Uvicorn HTTP probe confirmed `200 OK` on `/api/v1/health`, `6` catalog devices, `404` on `/api/v1/mcu/devices/stm32f411re`, and `200 OK` on `/api/v1/mcu/compare`. Supabase SQL check confirmed `devices=6`, `pins=95`, `pin_mappings=98`, `anon_can_select_devices=false`, `auth_can_insert_devices=false`, and `anon_can_select_candidates=false`.
- **Honest Limitations:** Raw PDF binary parsing (`pypdf`) and full 100%-pin CMSIS-SVD ingestion require the Python FastAPI server (or future SVD pipeline); full 2D CAD pinout geometry remains marked `diagram_verified = false` pending verified package drawings; AI candidate fallback requires outbound internet and server-side `GEMINI_API_KEY`.
