# SemiconAI

> **AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform**
> *"We don't just debug the firmware — we verify whether the firmware and hardware agree."*

**Current Phase:** `Phase 03 – Engineering File Management & Secure File Storage` (Live Supabase Schema/Bucket Applied & Verified — Pending Phase 04 Approval)  
**Operating Mode:** Strict Software-Only Engineering Verification (No Physical Hardware Required)

---

## Quick Start (Phase 03 Authenticated File Workspace)

```bash
# 1. Install frontend dependencies
npm --prefix apps/web install

# 2. Configure root environment variables (copy placeholders, never commit .env)
cp .env.example .env
# Populate VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and backend-only GEMINI_API_KEY in root .env
# Migrations in infra/supabase/migrations/ (0001 then 0002) are already applied to the live SemiconAI project;
# for a fresh Supabase instance, run:
#   1) infra/supabase/migrations/0001_phase_02_projects.sql
#   2) infra/supabase/migrations/0002_phase_03_engineering_files.sql

# 3. Start local Vite development server
npm run dev

# 4. Run typecheck, automated tests, and production build
npm run typecheck
npm test
npm run build
```

> **Note:** Phase 03 adds private Supabase Storage (`semiconai-engineering-files`), PostgreSQL `public.engineering_files` metadata with `FORCE ROW LEVEL SECURITY`, validation/magic-byte anti-spoofing, SHA-256 checksums, genuine upload transfer progress, and read-only previews (Monaco, Image, PDF) while keeping Gemini keys strictly backend-only. Automated static C/C++ parsing, KiCad extraction, and AI reasoning connect in Phases 04–11.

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

---

## Repository Layout

```text
semiconai/
├── apps/
│   └── web/                    # React + TypeScript + Tailwind + Monaco + React Flow workbench
├── docs/                       # Phase 00, Phase 01, and Phase 02 architecture, UI/UX & security docs
├── infra/
│   └── supabase/migrations/    # PostgreSQL schema & Row Level Security migrations (Phase 02+)
├── .env.example                # Placeholder environment template (no secrets committed)
├── .gitignore                  # Excludes node_modules, dist, .env*, local caches
└── package.json                # Root npm convenience scripts
```

---

## Strict Engineering Guardrails

1. **No Hallucinated Verification:** AI models may never promote findings to `VERIFIED`; only deterministic engines operating over structured digital artifacts may assign `VERIFIED`.
2. **Software-Only Honesty:** SemiconAI never claims to measure physical voltage, current, continuity, solder quality, or signal integrity.
3. **Human-in-the-Loop Code Safety:** Original firmware files stay immutable; proposed diffs require explicit user review and approval.
4. **Server-Side Secrets Only:** Google Gemini and Supabase service keys stay strictly outside frontend code.
