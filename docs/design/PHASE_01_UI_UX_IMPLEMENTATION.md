# SemiconAI — Phase 01 UI/UX Implementation Guide

**Phase:** `Phase 01 – SemiconAI Product UI/UX Foundation`  
**Stack:** React 18, TypeScript 5, Tailwind CSS 3, Vite 6, Monaco Editor, React Flow (`@xyflow/react`), Lucide Icons  
**Status:** Implemented & Tested Locally (Pending Final Git Push & User Approval)  

---

## 1. Architecture & Directory Structure

```text
apps/web/
├── index.html
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                       # BrowserRouter + route map across all 15 screens & Settings
    ├── main.tsx
    ├── index.css                     # Font imports, React Flow overrides, print styles
    ├── styles/tokens.css             # CSS custom properties (Deep Navy & High-Contrast Obsidian)
    ├── types/semiconai.ts            # Canonical TS interfaces (Project, MCUProfile, EvidenceNode, etc.)
    ├── services/interfaces.ts        # Service ports prepared for FastAPI, Supabase & Google Gemini
    ├── state/SemiconStore.tsx        # Client session store for demo flows & local staging
    ├── data/
    │   ├── mcuProfiles.ts            # 6 approved Phase 00/01 MCU targets (Core Subset labeled)
    │   └── demoData.ts               # Labelled demonstration projects, firmware, schematics & findings
    ├── lib/utils.ts                  # Class merger, file validation, CSV export helper
    ├── components/
    │   ├── layout/                   # AppShell, Sidebar, TopNav, AiAssistantDrawer, CommandPaletteModal, ProjectWorkflowBar
    │   └── ui/                       # Button, Card, Badges, DataTable, Tabs, Modal, Dropdown, Tooltip, ToastContainer, States, Breadcrumbs, ProgressBar, FileUploadZone, CodeEditorPanel
    ├── pages/                        # 15 core screens + SettingsPage
    └── test/                         # Vitest setup & 12 automated UI/workflow test cases
```

---

## 2. Design Tokens & Visual Language

| Token | Value (Deep Navy Default) | Purpose |
| :--- | :--- | :--- |
| `--bg-canvas` | `#060a13` | Primary application canvas |
| `--bg-surface` | `#0b1221` | Sidebar, top command bar, primary panel surfaces |
| `--bg-elevated` | `#111b30` | Elevated cards, code headers, menus |
| `--border-subtle` | `#1e2d4a` | Hairline engineering framing |
| `--accent-blue` | `#2563eb` | Primary CTA accent |
| `--accent-cyan` | `#00d1ff` | Active telemetry, semiconductor highlights, focus rings |
| `--text-primary` | `#f1f5f9` | Headings, identifiers, primary labels |
| `--text-secondary` | `#94a3b8` | Supporting labels & descriptions |

- **Typography:** `@fontsource/inter` for UI chrome; `@fontsource/jetbrains-mono` for C/C++ code, pins, net names, and metrics (bundled locally for offline reliability).
- **Epistemic Badges:** Distinct icons + borders + labels for `VERIFIED`, `SUSPECTED`, `USER CONFIRMED`, and `UNKNOWN`.
- **Responsive Design:** Desktop-first multi-pane workbench (`1280px+`), collapsible left rail (`248px` ↔ `72px`), mobile slide-over sidebar drawer (`lg:hidden`), and collapsible AI Assistant right panel (`xl:static`, overlay drawer on smaller screens).

---

## 3. Demonstration Data Boundaries & Honesty Rules

1. **Clear Labelling:** Every screen displaying pre-seeded projects, static findings, schematics, photos, Evidence Graph nodes, verification runs, or reports renders an explicit `Phase 01 Demonstration Data` notice.
2. **Backend Service Separation:** `src/services/interfaces.ts` defines clean `ProjectRepositoryPort`, `McuCatalogPort`, `EvidenceVerificationPort`, and `AiAssistantServicePort` boundaries ready for Phase 02+ FastAPI, Supabase, and server-side Google Gemini integration. No API keys or `service_role` secrets exist in client code.
3. **No False Engineering Claims:**
   - File Upload validates file extensions and byte sizes locally without claiming static compilation or analysis occurred.
   - Schematic Inspection states no live connectivity verification is running yet.
   - Visual Hardware Inspection displays a prominent banner stating photographs cannot establish hidden PCB traces or measure physical voltage, current, or continuity.
   - Correction Studio explicitly labels diffs as demonstration-only and never modifies source files.

---

## 4. Local Run, Test & Build Instructions

```bash
# Install frontend dependencies (from repo root or apps/web)
npm --prefix apps/web install

# Start local development server
npm run dev

# Run TypeScript check, Vitest automated UI tests, and Vite production build
npm run typecheck
npm test
npm run build
```

---

## 5. Phase 01 Verification Summary

- `npm --prefix apps/web run typecheck` (`tsc --noEmit`): **Passed (0 errors)**
- `npm --prefix apps/web test` (`vitest run`): **Passed (1 test file, 12/12 tests passing)**
- `npm --prefix apps/web run build` (`tsc -b && vite build`): **Passed (`2708` modules transformed cleanly)**
- Secret scan across `apps/web/src`: **Passed (0 exposed keys or credentials)**
- Local HTTP production preview probe (`http://127.0.0.1:4174/`): **HTTP 200**
- **Known Limitation (Live Chrome Screenshots):** Automated Chrome DevTools browser screenshot capture could not run because Google Chrome remote debugging (`chrome://inspect/#remote-debugging`, `DevToolsActivePort`) was not enabled on the host machine.
