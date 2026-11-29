# SemiconAI

> **AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform**
> *"We don't just debug the firmware — we verify whether the firmware and hardware agree."*

**Current Phase:** `Phase 01 – SemiconAI Product UI/UX Foundation` (Implemented & Tested — Pending User Approval)  
**Operating Mode:** Strict Software-Only Engineering Verification (No Physical Hardware Required)

---

## Quick Start (Phase 01 Frontend Workbench)

```bash
# 1. Install frontend dependencies
npm --prefix apps/web install

# 2. Start local Vite development server
npm run dev

# 3. Run typecheck, automated UI tests, and production build
npm run typecheck
npm test
npm run build
```

> **Note:** Phase 01 implements the complete dark-navy/cyan UI/UX foundation across all 15 engineering screens using clearly labelled demonstration data. Backend engines (FastAPI, Supabase persistence, sandboxed Clang/Cppcheck workers, and server-side Google Gemini integration) connect in subsequent phases.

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

---

## Repository Layout

```text
semiconai/
├── apps/
│   └── web/                    # React + TypeScript + Tailwind + Monaco + React Flow workbench
├── docs/                       # Phase 00 & Phase 01 architecture, UI/UX, security & gate docs
├── .env.example                # Placeholder environment template (no secrets committed)
├── .gitignore                  # Excludes node_modules, dist, .env, local caches
└── package.json                # Root npm convenience scripts
```

---

## Strict Engineering Guardrails

1. **No Hallucinated Verification:** AI models may never promote findings to `VERIFIED`; only deterministic engines operating over structured digital artifacts may assign `VERIFIED`.
2. **Software-Only Honesty:** SemiconAI never claims to measure physical voltage, current, continuity, solder quality, or signal integrity.
3. **Human-in-the-Loop Code Safety:** Original firmware files stay immutable; proposed diffs require explicit user review and approval.
4. **Server-Side Secrets Only:** Google Gemini and Supabase service keys stay strictly outside frontend code.
