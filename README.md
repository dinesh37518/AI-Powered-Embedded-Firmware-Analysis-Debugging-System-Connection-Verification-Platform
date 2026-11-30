# SemiconAI

> **AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform**
> *"We don't just debug the firmware — we verify whether the firmware and hardware agree."*

**Current Phase:** `Phase 04 – MCU Intelligence Engine` (FastAPI + Supabase Catalog Schema/Seed Applied & Verified — Pending Phase 05 Approval)  
**Operating Mode:** Strict Software-Only Engineering Verification (No Physical Hardware Required)

---

## Quick Start (Phase 04 Workspace + MCU Intelligence API)

```bash
# 1. Install frontend dependencies & set up Python backend virtualenv
npm --prefix apps/web install
python -m venv apps/api/.venv
apps/api/.venv/Scripts/pip install -r apps/api/requirements.txt

# 2. Configure root environment variables (copy placeholders, never commit .env)
cp .env.example .env
# Populate VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and backend-only GEMINI_API_KEY in root .env
# Migrations in infra/supabase/migrations/ (0001 through 0005) are already applied to the live SemiconAI project;
# for a fresh Supabase instance, apply 0001 -> 0002 -> 0003 -> 0004 -> 0005 in order.

# 3. Start backend API (terminal 1) & frontend dev server (terminal 2)
apps/api/.venv/Scripts/python.exe -m uvicorn semiconai_api.main:app --app-dir apps/api --port 8000
npm run dev

# 4. Run backend tests, typecheck, frontend tests, and production build
apps/api/.venv/Scripts/python.exe -m pytest apps/api/tests -v
npm run typecheck
npm test
npm run build
```

> **Note:** Phase 04 adds the FastAPI + Pydantic v2 MCU Intelligence Engine (`apps/api`), read-only Supabase PostgreSQL catalog tables (`mcu_devices`, `mcu_packages`, `mcu_pins`, `mcu_electrical_specs`, `mcu_datasheet_sources`, `mcu_profile_validation_results`), RLS-isolated `user_candidate_mcu_profiles`, the 12-rule deterministic validator, multi-MCU comparison, and PDF/text unsupported datasheet onboarding while preserving Phase 01–03 UI, auth, project, and file workflows. Firmware parsing and connection verification begin in Phases 05–06.

---

## Documentation Index

| Document | Purpose | Link |
| :--- | :--- | :--- |
| **Phase 00 Technical Foundation** | Complete 18-section architecture, 10 core modules, stack evaluation, benchmarks & 15-phase roadmap | [PHASE_00_TECHNICAL_FOUNDATION.md](docs/PHASE_00_TECHNICAL_FOUNDATION.md) |
| **Evidence Graph & Rules Spec** | Canonical node/edge taxonomy, PostgreSQL + Pydantic data contracts, 4-state transition logic | [EVIDENCE_GRAPH_SCHEMA.md](docs/architecture/EVIDENCE_GRAPH_SCHEMA.md) |
| **UI/UX Design System** | Dark-navy/cyan visual architecture, design tokens, and 6-stage guided workflow | [UI_UX_DESIGN_SYSTEM.md](docs/design/UI_UX_DESIGN_SYSTEM.md) |
| **Security & Sandbox Controls** | Threat model, upload sanitization, isolated firmware worker profile & audit log | [SECURITY_AND_SANDBOX_CONTROLS.md](docs/architecture/SECURITY_AND_SANDBOX_CONTROLS.md) |
| **Phase 01 Implementation Guide** | Implemented frontend architecture, design tokens, demo boundaries & verification results | [PHASE_01_UI_UX_IMPLEMENTATION.md](docs/design/PHASE_01_UI_UX_IMPLEMENTATION.md) |
| **Phase 01 Screen Inventory** | Full route table across all 15 core screens + Settings | [PHASE_01_SCREEN_INVENTORY.md](docs/design/PHASE_01_SCREEN_INVENTORY.md) |
| **Phase 01 Acceptance Checklist** | Gate verification results and Phase 01 release record | [PHASE_01_ACCEPTANCE_CHECKLIST.md](docs/design/PHASE_01_ACCEPTANCE_CHECKLIST.md) |
| **Phase 02 Auth & Project Workspace** | Supabase Auth, PostgreSQL `projects` schema, RLS policies, route guards & workspace lifecycle | [PHASE_02_AUTH_AND_PROJECT_WORKSPACE.md](docs/PHASE_02_AUTH_AND_PROJECT_WORKSPACE.md) |
| **Phase 03 Engineering File Management** | Private Supabase Storage bucket, `engineering_files` schema, Storage/DB RLS, upload validation & previews | [PHASE_03_ENGINEERING_FILE_MANAGEMENT.md](docs/PHASE_03_ENGINEERING_FILE_MANAGEMENT.md) |
| **Phase 04 MCU Intelligence Engine** | FastAPI + Supabase MCU catalog, 6 verified device profiles, 12-rule validator, comparator & onboarding | [PHASE_04_MCU_INTELLIGENCE_ENGINE.md](docs/PHASE_04_MCU_INTELLIGENCE_ENGINE.md) |

---

## Repository Layout

```text
semiconai/
├── apps/
│   ├── api/                    # Python FastAPI MCU Intelligence Engine, 12-rule validator & PDF extractor
│   └── web/                    # React + TypeScript + Tailwind + Monaco + React Flow workbench
├── docs/                       # Phase 00–04 architecture, UI/UX, DB, security & MCU specs
├── infra/
│   └── supabase/migrations/    # PostgreSQL schema, catalog seeds & RLS migrations (0001–0005)
├── .env.example                # Placeholder environment template (no secrets committed)
├── .gitignore                  # Excludes node_modules, .venv, dist, .env*, local caches
└── package.json                # Root npm convenience scripts
```

---

## Strict Engineering Guardrails

1. **No Hallucinated Verification:** AI models may never promote findings to `VERIFIED`; only deterministic engines operating over structured digital artifacts may assign `VERIFIED`.
2. **Software-Only Honesty:** SemiconAI never claims to measure physical voltage, current, continuity, solder quality, or signal integrity.
3. **Human-in-the-Loop Code Safety:** Original firmware files stay immutable; proposed diffs require explicit user review and approval.
4. **Server-Side Secrets Only:** Google Gemini and Supabase service keys stay strictly outside frontend code.
