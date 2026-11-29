# SemiconAI

> **AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform**
> *"We don't just debug the firmware — we verify whether the firmware and hardware agree."*

**Current Phase:** `Phase 02 – Authentication & Project Workspace` (Implemented & Build/Unit-Tested — Pending Live Supabase Configuration & Phase 03 Approval)  
**Operating Mode:** Strict Software-Only Engineering Verification (No Physical Hardware Required)

---

## Quick Start (Phase 02 Authenticated Workspace)

```bash
# 1. Install frontend dependencies
npm --prefix apps/web install

# 2. Configure local environment variables (copy placeholders, never commit .env.local)
cp .env.example .env.local
# Populate VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) in .env.local
# Apply infra/supabase/migrations/0001_phase_02_projects.sql in Supabase SQL Editor

# 3. Start local Vite development server
npm run dev

# 4. Run typecheck, automated UI/auth/project tests, and production build
npm run typecheck
npm test
npm run build
```

> **Note:** Phase 02 connects real Supabase Authentication and PostgreSQL `public.projects` persistence with strict `auth.uid() = owner_id` Row Level Security (`FORCE ROW LEVEL SECURITY`) while preserving all 15 Phase 01 EDA screens. Downstream analysis artifacts (firmware static analysis, schematics, visual inspection, evidence graph mutations, clarifications, and patches) remain Phase 01 workbench demonstrations until Phases 03–14.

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
