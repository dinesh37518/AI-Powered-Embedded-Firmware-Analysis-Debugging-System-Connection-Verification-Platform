# SemiconAI — UI/UX Design System & Engineering Workbench Specification

**Status:** Phase 00 UX Architecture Specification  
**Primary Aesthetic:** Dark-Navy Semiconductor Engineering Workbench with Cyan & Electric-Blue Accents  
**Non-Negotiable Priorities:** Premium professional visual craft + smooth, intuitive end-to-end engineering workflow  

> [!IMPORTANT]
> **Visual Reference Note:** The prompt references *"the user's selected SemiconAI dashboard screenshot as the primary visual reference."* Because the workspace was empty and no image attachment was included in Phase 00 input, all visual specifications below implement every explicit layout and aesthetic requirement stated in the prompt while keeping exact theme tokens parameterized in Tailwind CSS so the user's reference screenshot can be matched pixel-for-pixel once provided prior to Phase 02 implementation.

---

## 1. Visual Identity & Design Tokens

### 1.1 Color System (Dark Navy Semiconductor Palette)

| Token Role | Hex | Usage | Contrast Discipline |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#060A13` | Deep obsidian-navy application canvas | Base layer |
| `--bg-surface-1` | `#0B1221` | Sidebar, top command bar, primary cards | Elevated navy panel |
| `--bg-surface-2` | `#111B30` | Nested code headers, tables, hover surfaces | Subtle contrast separation |
| `--border-hairline` | `#1E2D4A` | Precision 1px panel borders & grid dividers | Crisp engineering framing |
| `--accent-cyan` | `#00D1FF` | Active telemetry, silicon highlights, primary focus rings | High-contrast semiconductor cyan |
| `--accent-blue` | `#2563EB` | Primary action buttons, selected tabs, electric-blue glows | Paired with `#3B82F6` hover |
| `--text-primary` | `#F1F5F9` | Headings, code values, critical identifiers | `>= 12:1` on canvas |
| `--text-secondary` | `#94A3B8` | Labels, metadata, rule descriptions | `>= 5.5:1` WCAG AA compliant |
| `--text-muted` | `#64748B` | Disabled/auxiliary captions | Non-critical only |

### 1.2 Semantic Evidence State & Severity Tokens

Every finding, net, and visual overlay carries an unmistakable, color-blind-friendly badge (combining **icon + distinct color + uppercase label**, never color alone):

| Epistemic State | Badge Palette | Icon Motif | Meaning in UI |
| :--- | :--- | :--- | :--- |
| `VERIFIED` | `#10B981` / `#059669` tinted border `#064E3B` | Solid Shield-Check | Deterministically proven across consistent digital artifacts |
| `SUSPECTED` | `#F59E0B` / `#D97706` tinted border `#78350F` | Dashed Magnifier / Radar | Heuristic/visual hypothesis; awaiting corroboration or confirmation |
| `USER CONFIRMED` | `#3B82F6` / `#2563EB` tinted border `#1E3A8A` | User Badge Check | Explicitly confirmed by engineer (checked for cross-source conflicts) |
| `UNKNOWN` | `#8B5CF6` or `#94A3B8` tinted border `#334155` | Question Diamond | Missing artifact, occluded wiring, or physical-bench-only measurement |

### 1.3 Typography

- **UI Sans:** `Inter` (`400`, `500`, `600`, `700`) with `tabular-nums` enabled for pin numbers, frequencies, baud rates, and metrics.
- **Technical Monospace:** `JetBrains Mono` (`400`, `500`, `600`) for C/C++ code in Monaco, register bitfields, pin identifiers (`PA9`, `GPIO_AF7_USART1`), net names, and diff views.

---

## 2. Global Application Shell & Navigation Architecture

Every route shares one cohesive desktop-first workbench frame (`min-width: 1280px` primary, responsive collapse to tablet `768px+`):

```text
+-----------------------------------------------------------------------------------+
| [SemiconAI Logo] | [Project: STM32_Sensor_Hub v3] | [Cmd+K Search/Run] | [AI Pane]|
+------------------+------------------------------------------------+---------------+
|                  |                                                |               |
|  LEFT SIDEBAR    |          MAIN WORKSPACE CANVAS                 |  PERSISTENT   |
|                  |                                                |  AI ASSISTANT |
|  - Overview      |  (Dashboard Hero + Analytics OR                |  (Collapsible |
|  - Guided Flow   |   Synchronized Engineering Screen:             |   Right       |
|  - MCU Pinout    |   Firmware IDE / Net Studio / Schematic /      |   Drawer)     |
|  - Firmware IDE  |   Photo Overlay / Evidence Graph / Delta)      |               |
|  - Connections   |                                                |  - Grounded   |
|  - Schematics    |                                                |    Citations  |
|  - Visual Inspect|                                                |  - Click-to-  |
|  - Evidence Graph|                                                |    Jump Links |
|  - Clarify (3)   |                                                |  - Scope Guard|
|  - Patches & Fix |                                                |               |
|  - Revalidation  |                                                |               |
|  - Reports       |                                                |               |
+------------------+------------------------------------------------+---------------+
```

### 2.1 Core Shell Components

1. **Left Sidebar Navigation (Collapsible `240px` <-> `64px` icon rail):**
   - Grouped into *Command Center* (`Overview`, `Guided Workflow`), *Design Artifacts* (`MCU Pinout`, `Firmware IDE`, `Connection Studio`, `Schematic Inspector`, `Visual Photo Inspector`), and *Verification Loop* (`Evidence Graph`, `Clarifications` with live counter badge, `Patches & Fixes`, `Revalidation`, `Audit Reports`).
2. **Top Command & Search Interface:**
   - Instant `Ctrl/Cmd + K` command palette jumping directly to any MCU pin (`PA9`), C symbol (`MX_I2C1_Init`), schematic net (`I2C1_SDA`), Finding ID, or action (`Run Revalidation`).
   - Active Project & Revision Switcher (`Rev 03 - Patched` vs `Rev 01 - Baseline`) + Software-Only Scope indicator pill.
3. **Semiconductor-Inspired Hero Banner (Dashboard Overview):**
   - Subtle dark-navy gradient with precision SVG PCB trace/silicon-pad backdrop (restrained opacity `<= 12%` so text remains razor-sharp).
   - Displays current active project status, **Software-Verifiable Readiness Breakdown** (Confirmed Agreement vs. Ambiguities vs. Critical Mismatches vs. Physical Bench Only), and one-click primary CTA (`Resume Verification` or `New Verification Project`).
4. **Dashboard Analytics & Recent Projects:**
   - Epistemic Health Distribution chart (4 states clearly broken out—never aggregated into a vague single percentage).
   - Recent Projects grid showing target MCU badge, artifact coverage icons (`C/C++`, `KiCad`, `Photo`, `Manual`), last run timestamp, and quick-launch links.
5. **Persistent AI Engineering Assistant (Dockable Right Drawer):**
   - Context-aware across all views: knows which file, line, pin, or finding the user is currently inspecting.
   - Displays clickable Evidence Graph reference pills (`[AST:main.c:48]`, `[MCU:STM32F401:PA9]`, `[NET:USB_UART_RX]`).
   - Refuses speculative hardware claims and reminds users whenever a question enters physical bench measurement territory.

---

## 3. Smooth 6-Stage Guided Engineering Workflow

To prevent the multi-tool confusion common in complex EDA/IDE apps, SemiconAI provides a dedicated **Guided Verification Wizard** alongside direct sidebar navigation:

```mermaid
flowchart LR
    S1["1. Select MCU & Create Project"] --> S2["2. Ingest Firmware, Schematic, Photo & Wiring"]
    S2 --> S3["3. Run Multi-Modal Analysis"]
    S3 --> S4["4. Inspect Findings & Evidence Graph"]
    S4 --> S5["5. Clarify Ambiguities & Review Patches"]
    S5 --> S6["6. Revalidate Delta & Export Report"]
```

- **Stage 1 — Target Selection:** Pick exact MCU part + package (`STM32F401RET6 LQFP64`), immediately previewing pin count, voltage rating (`3.3V`), and supported peripherals.
- **Stage 2 — Unified Ingestion Dropzone:** Drag-and-drop firmware files/zip, native or image schematics, and optional board photos into clearly separated slots, or open the **Manual Connection Studio** if no schematic exists. Shows upload progress and immutable `SHA-256` fingerprint confirmation.
- **Stage 3 — Live Analysis Progress:** Real-time streamed stage tracker (`Sandboxed Clang AST` -> `MCU Profile Match` -> `Schematic / CV Extraction` -> `Cross-Domain Rules`), allowing users to inspect partial findings while longer vision jobs finish.
- **Stage 4 — Synchronized Inspection:** Clicking any finding automatically centers the relevant code line in Monaco, highlights the pin on the MCU package diagram, and highlights the schematic net or photo bounding box.
- **Stage 5 — Clarify & Fix:** Targeted Clarification Cards appear first for blocking `SUSPECTED`/`UNKNOWN` items; once resolved, Evidence-linked Monaco Diffs and Hardware Advisories unlock for explicit **Approve & Apply**.
- **Stage 6 — Revalidate & Report:** Shows crisp before/after delta pills (`RESOLVED`, `STILL_OPEN`, `NEW_ISSUE`) and generates the clean Verification Audit Report.

---

## 4. Detailed Engineering Screen Specifications

All secondary screens inherit identical surface hierarchy, typography, keyboard shortcuts, and Evidence State badges as the Dashboard:

1. **MCU Pinout & Peripheral Mux Matrix (`/projects/:id/mcu`):**
   - Interactive zoomable SVG package diagram (LQFP/QFN/DIP) color-coded by assignment status: `Matched`, `Conflict`, `Unused`, `5V-Tolerant`, `Strapping/Debug`.
   - Clicking a pin reveals alternate-function multiplexer table, electrical ratings (`max_mA`, `5V_tolerant`), firmware symbol bound to it, schematic net connected to it, and cited datasheet excerpt.
2. **Firmware IDE & Diagnostics (`/projects/:id/firmware`):**
   - File tree + **Monaco C/C++ Editor** with custom inline squiggles and gutter icons colored by Epistemic State (`VERIFIED` error vs `SUSPECTED` warning).
   - Hovering over a peripheral call (`HAL_UART_Init`) shows extracted Firmware Intent + corresponding Hardware Net agreement badge right inside the editor.
3. **Manual Connection Studio (`/projects/:id/connections`):**
   - Split table + interactive node-wire mapper allowing rapid pin-to-peripheral wiring without needing KiCad, including quick toggles for `3.3V`/`5V` rail, `4.7kΩ` pull-ups, series resistors, and bidirectional level shifters, triggering instant `< 500 ms` Connection Checker validation.
4. **Schematic & Visual Photo Inspector (`/projects/:id/visual`):**
   - Synchronized pan/zoom viewer with toggleable overlay bounding boxes for detected components, net labels, wires, and shaded **Occlusion / Unknown Zones**.
   - Inline confirmation toolbar (`Confirm Net Label`, `Edit Pin Endpoint`, `Mark Physically Unknown`) directly on raster schematic or photo regions.
5. **Evidence Graph Explorer (`/projects/:id/evidence`):**
   - Powered by React Flow: filterable by Finding ID, Epistemic State, or Domain (`Firmware`, `MCU`, `Schematic`, `Photo`, `User`). Clicking any edge shows exact rule ID and provenance snippet.
6. **Clarification Center (`/projects/:id/clarify`):**
   - Inbox sorted by **Impact Score**; each card embeds side-by-side zoomed photo/schematic crop + C code snippet + concise multiple-choice radio options + `"Cannot verify in software"` escape hatch.
7. **Patches, Diff Gate & Revalidation (`/projects/:id/revalidation`):**
   - Left queue of proposed Firmware Diffs & Hardware Advisories; center **Monaco Side-by-Side Diff Editor** with dry-run compile badge (`Dry-Run Build: Passed`); explicit `Approve & Apply` button with confirmation summary; bottom/right Revalidation Delta comparison table.

---

## 5. UX States, Accessibility & Anti-Clutter Standards

- **Loading & Long-Running Jobs:** Precision skeleton cards matching final layout geometry + streamed stage-by-stage progress (`Clang AST 2/4 files...`) instead of generic spinning circles.
- **Empty States:** Actionable onboarding cards explaining what digital artifacts unlock which verification rules (e.g., *"Upload a KiCad schematic or add 2 manual connections to unlock Cross-Domain UART/I2C verification"*).
- **Degraded / Error States:** If a firmware build lacks headers or a photo is too blurry, surface an explicit banner explaining *what fell back* (e.g., *"STM32 header shim applied; 1 dynamic macro marked SUSPECTED"*) rather than crashing or failing silently.
- **Accessibility (WCAG 2.1 AA):** Visible cyan keyboard focus rings (`2px solid #00D1FF`), semantic ARIA landmarks, full keyboard navigation across sidebar/tables/clarification cards, and `prefers-reduced-motion` compliance.
