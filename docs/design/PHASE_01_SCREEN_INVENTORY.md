# SemiconAI — Phase 01 Screen Inventory & Routing Map

| Screen # | Screen Name | Route | Primary Purpose & Verified Interactive Capabilities |
| :---: | :--- | :--- | :--- |
| **01** | **Dashboard** | `/` | Welcome banner, semiconductor hero motif, epistemic coverage KPIs, recent projects, engineering insights, activity timeline, and guided workflow shortcuts (`DEMO DATA`) |
| **02** | **My Projects** | `/projects` | Grid/List toggle, live search, status filter, sorting, empty/no-results recovery, and project open trigger |
| **03** | **Create Project** | `/projects/new` | 5-step guided wizard (`Project Info`, `MCU Selection`, `Board & System`, `Initial Config`, `Review`) with validation and cross-step state retention |
| **04** | **Project Overview** | `/projects/:projectId` | Project summary, target silicon specs, artifact inventory, findings & run summaries, 6-stage workflow progress, and recommended next action |
| **05** | **Engineering File Upload** | `/projects/:projectId/upload` | 5 dedicated dropzones (Firmware, Schematics, Photos, Datasheets, Configs) with drag/drop, extension/size validation, error/retry, removal, and zero false analysis claims |
| **06** | **Firmware Analysis Workspace** | `/workspace/firmware` | File explorer, locally bundled Monaco C/C++ Editor with line jumping, severity & text filters, and detailed finding explanations (`DEMO DATA`) |
| **07** | **MCU Device Library** | `/mcu-library` | Search & manufacturer filter across all 6 approved MCUs (`STM32F401RE`, `STM32F103C8`, `STM32F407VG`, `ESP32-WROOM-32`, `RP2040`, `ATmega328P`), peripheral summary, and curated pin table (`CORE_SUBSET` labeled) |
| **08** | **System Connection Workspace** | `/workspace/connections` | Bus tabs (`UART`, `SPI`, `I2C`, `GPIO`, `ADC`), connection table, topology SVG preview, working manual connection add/delete form, and potential conflict panel |
| **09** | **Schematic Inspection** | `/workspace/schematics` | Interactive SVG schematic viewer with zoom, drag-to-pan, net label toggle, component/net inspector, and Phase 01 preview-only notice |
| **10** | **Visual Hardware Inspection** | `/workspace/visual` | Local image preview upload + demo board view with zoom/pan, bounding-box overlays, occlusion indicators, and strict physical-measurement honesty notice |
| **11** | **Evidence Graph** | `/workspace/evidence-graph` | Interactive React Flow graph rendering all 8 node types, directional relationship edges, node/state filters, legend, MiniMap, zoom/fit controls, and node inspector |
| **12** | **AI Clarification Workspace** | `/workspace/clarification` | Ambiguity queue, finding context, evidence chips, radio confirmation + custom notes + `"Unknown"` option updating demo status and question history |
| **13** | **Correction Studio** | `/workspace/corrections` | Monaco side-by-side DiffEditor, supporting evidence badges, expected impact, human approval confirmation dialog, rejection, and immutable rollback guard (`DEMO ONLY`) |
| **14** | **Verification Centre** | `/workspace/verification` | Passed/Failed/Suspected/Unknown demonstration summary cards, category filters, historical verification runs, and evidence reference tags |
| **15** | **Engineering Reports** | `/workspace/reports` | Project, MCU, findings, connections, corrections & verification history summary with working CSV download, print/PDF export, and software-only disclaimer |
| **16** | **Workspace Settings** | `/settings` | Deep Navy / High-Contrast Obsidian theme preference, Monaco font size slider, local demo reset, and Phase 01 backend integration readiness matrix |
