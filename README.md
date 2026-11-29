# SemiconAI

> **AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform**
> *"We don't just debug the firmware — we verify whether the firmware and hardware agree."*

**Current Phase:** `Phase 00 – Competition & Technical Foundation` (Architecture & Specification Gate — Pending Approval)
**Operating Mode:** Strict Software-Only Engineering Verification (No Physical Hardware Required)

---

## Project Positioning

SemiconAI is an **Evidence-Driven Firmware ↔ Hardware Verification Platform**. Rather than treating firmware static analysis, microcontroller pin selection, circuit schematics, and board wiring photos as isolated tasks, SemiconAI correlates all available digital design artifacts inside an **Engineering Evidence Graph** and assigns every engineering finding a strict epistemic state:

- `VERIFIED` — Proven deterministically from consistent, authoritative digital artifacts.
- `SUSPECTED` — Inferred heuristically from noisy/incomplete sources (e.g., raster schematic OCR or board photo vision) pending corroboration or confirmation.
- `USER CONFIRMED` — Explicitly confirmed or supplied by the engineer through targeted clarification or manual connection entry.
- `UNKNOWN` — Missing, occluded, ambiguous, or physically measurable only (never fabricated as verified).

---

## Phase 00 Documentation Index

| Document | Purpose | Link |
| :--- | :--- | :--- |
| **Phase 00 Technical Foundation** | Master 18-section engineering specification covering problem statement, 10 core modules, architecture, stack trade-offs, Evidence Graph, security, benchmarks, competition positioning, 15-phase roadmap, and risks | [PHASE_00_TECHNICAL_FOUNDATION.md](docs/PHASE_00_TECHNICAL_FOUNDATION.md) |
| **Evidence Graph & Rules Spec** | Canonical node/edge taxonomy, PostgreSQL + Pydantic data contracts, 4-state transition logic, cross-domain rule catalog, and LLM grounding invariants | [EVIDENCE_GRAPH_SCHEMA.md](docs/architecture/EVIDENCE_GRAPH_SCHEMA.md) |
| **UI/UX Design System & Workflows** | Dark-navy/cyan semiconductor visual architecture, layout hierarchy, screen blueprints, Monaco diagnostics/diff UX, and 6-stage guided workflow | [UI_UX_DESIGN_SYSTEM.md](docs/design/UI_UX_DESIGN_SYSTEM.md) |
| **Security & Sandbox Controls** | Threat model, upload sanitization, isolated firmware build/analysis container profile, immutable artifact retention, patch approval gate, and audit trail | [SECURITY_AND_SANDBOX_CONTROLS.md](docs/architecture/SECURITY_AND_SANDBOX_CONTROLS.md) |
| **Phase 00 Approval Checklist** | Gate criteria, verified baseline findings, and open architectural/product decisions requiring explicit sign-off before Phase 01 | [PHASE_00_APPROVAL_CHECKLIST.md](docs/PHASE_00_APPROVAL_CHECKLIST.md) |

---

## Planned Target Repository Layout (Phase 01+)

> **Note:** No application source code has been generated in Phase 00 per strict gate discipline. The structure below defines the target layout to be scaffolded in Phase 01 upon approval.

```text
semiconai/
├── apps/
│   ├── web/                    # React + TypeScript + Tailwind + Monaco Editor SPA
│   └── api/                    # Python + FastAPI orchestration & deterministic rules backend
├── workers/
│   ├── firmware-sandbox/       # Isolated Clang/Cppcheck/AST/simulation container worker
│   └── vision-schematic/       # OpenCV + KiCad/PDF/OCR + VLM structured extraction worker
├── packages/
│   ├── mcu-profiles/           # Curated versioned MCU pinout, AF mux, electrical & datasheet profiles
│   └── schemas/                # Shared OpenAPI / JSON Schema contracts for Evidence Graph & Findings
├── benchmarks/                 # Reproducible software-only test cases & evaluation harness
├── docs/                       # Phase 00+ architecture, UI/UX, security & verification specs
└── infra/                      # Docker Compose, PostgreSQL + pgvector, worker sandbox policies
```

---

## Strict Engineering Guardrails

1. **No Hallucinated Verification:** AI models may propose hypotheses (`SUSPECTED`), draft questions, or suggest diffs, but only deterministic rule evaluators operating on structured artifacts may promote a finding to `VERIFIED`.
2. **Software-Only Honesty:** SemiconAI never claims to have measured physical voltage, current, continuity, solder quality, or signal integrity. Properties requiring physical bench equipment are explicitly categorized as `UNKNOWN (Requires Physical Measurement)`.
3. **Human-in-the-Loop Code Safety:** Original uploaded firmware and schematics remain immutable. Every AI-proposed firmware patch requires explicit engineer review and approval in a Monaco Diff view before application and revalidation.
