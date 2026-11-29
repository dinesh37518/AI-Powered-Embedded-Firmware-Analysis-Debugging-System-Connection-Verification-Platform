# SemiconAI — Engineering Evidence Graph (EEG) & Verification Rule Schema

**Status:** Phase 00 Architectural Contract  
**Companion To:** [PHASE_00_TECHNICAL_FOUNDATION.md](../PHASE_00_TECHNICAL_FOUNDATION.md)  

---

## 1. Epistemic Design Invariants

The **Engineering Evidence Graph (EEG)** enforces a strict separation between raw artifact facts, heuristic interpretations, human confirmations, and derived engineering conclusions:

1. **Every claim has a mandatory epistemic state:**
   - `VERIFIED`: Deterministic match across consistent, authoritative digital artifacts (e.g., Clang AST constant + MCU Profile + Native KiCad netlist) with zero contradictions.
   - `SUSPECTED`: Probabilistic, heuristic, or noisy inference (e.g., VLM board photo trace, raster schematic OCR, unresolved pointer indirection).
   - `USER_CONFIRMED`: Explicitly confirmed or authored by the engineer through Clarification or Manual Connection Studio, carrying immutable user/timestamp provenance.
   - `UNKNOWN`: Missing digital artifact, occluded physical path, runtime-external configuration, or physical-bench-only measurement.
2. **State Ceiling Enforcement:** Extraction adapters tagged `extractor_kind = "VLM"` or `"LLM"` or `"RASTER_OCR"` are programmatically barred at the Pydantic validation layer from emitting `VERIFIED`. Any payload attempting to set `VERIFIED` from a non-deterministic extractor raises a `SchemaViolationError` and downgrades or rejects the payload.
3. **Immutable Provenance:** Nodes point to immutable `(artifact_id, sha256, locator)` coordinates (`line:col`, `sexpr_path`, `bbox [x,y,w,h]`, or `datasheet_doc:page:table`).

---

## 2. Canonical Graph Schema (PostgreSQL + Pydantic Target Contract)

### 2.1 Relational Persistence Tables (PostgreSQL 16)

```sql
CREATE TYPE evidence_state AS ENUM (
    'VERIFIED',
    'SUSPECTED',
    'USER_CONFIRMED',
    'UNKNOWN'
);

CREATE TYPE evidence_node_type AS ENUM (
    'MCU_SPEC',
    'FIRMWARE_INTENT',
    'STATIC_DEFECT',
    'SCHEMATIC_NET',
    'MANUAL_CONNECTION',
    'VISUAL_OBSERVATION',
    'SIMULATION_TRACE',
    'USER_CONFIRMATION',
    'FINDING',
    'PATCH_PROPOSAL'
);

CREATE TYPE evidence_edge_type AS ENUM (
    'EXTRACTED_FROM',
    'MAPS_TO_MCU_PIN',
    'CONNECTED_ON_NET',
    'SUPPORTS',
    'CONTRADICTS',
    'CLARIFIES',
    'DEPENDS_ON',
    'PATCHED_BY',
    'REVALIDATED_IN'
);

CREATE TABLE evidence_nodes (
    id              UUID PRIMARY KEY,
    revision_id     UUID NOT NULL,
    node_type       evidence_node_type NOT NULL,
    state           evidence_state NOT NULL,
    extractor_kind  TEXT NOT NULL, -- 'CLANG_AST', 'CSA', 'CPPCHECK', 'KICAD_SEXPR', 'MCU_LIB', 'MANUAL', 'VLM', 'OCR', 'RULE_ENGINE', 'RENODE_SIM'
    canonical_key   TEXT NOT NULL, -- Deterministic deduplication key (e.g. 'fw:main.c:48:USART2_TX')
    title           TEXT NOT NULL,
    payload         JSONB NOT NULL, -- Typed per node_type
    provenance      JSONB NOT NULL, -- {artifact_id, sha256, file, line, col, bbox, datasheet_ref}
    confidence      REAL,           -- Nullable; required for SUSPECTED heuristic nodes (0.0-1.0)
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE evidence_edges (
    id              UUID PRIMARY KEY,
    revision_id     UUID NOT NULL,
    source_node_id  UUID NOT NULL REFERENCES evidence_nodes(id) ON DELETE CASCADE,
    target_node_id  UUID NOT NULL REFERENCES evidence_nodes(id) ON DELETE CASCADE,
    edge_type       evidence_edge_type NOT NULL,
    weight          REAL DEFAULT 1.0,
    metadata        JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 2.2 Node Payload Contracts (JSON Examples)

#### `FIRMWARE_INTENT` Node
```json
{
  "symbol": "MX_USART1_UART_Init",
  "peripheral": "USART1",
  "signal": "TX",
  "gpio_port": "GPIOA",
  "gpio_pin": "PA9",
  "af_mode": "GPIO_AF7_USART1",
  "gpio_electrical_mode": "AF_PP",
  "pull_config": "GPIO_NOPULL",
  "clock_enabled_verified": true,
  "baud_rate": 115200
}
```

#### `SCHEMATIC_NET` Node
```json
{
  "net_name": "USB_UART_RX",
  "source_tier": "TIER_1_KICAD_SEXPR",
  "nominal_rail_v": 3.3,
  "endpoints": [
    {"designator": "U1", "part": "STM32F401RET6", "pin_num": "42", "pin_name": "PA9"},
    {"designator": "J2", "part": "CP2102_HEADER", "pin_num": "2", "pin_name": "TXD"}
  ],
  "series_components": [],
  "pull_network": null
}
```

#### `VISUAL_OBSERVATION` Node (Strict `SUSPECTED` / `UNKNOWN` Cap)
```json
{
  "image_artifact_id": "img_board_top_01",
  "observation_kind": "WIRE_ENDPOINT",
  "detected_module": "BUZZER_MODULE",
  "suspected_mcu_pin": "PA0",
  "bbox_norm": [0.412, 0.588, 0.085, 0.062],
  "occlusion_detected": true,
  "occlusion_reason": "Ribbon cable shadows header pins PA0-PA2",
  "physical_disclaimer": "Visual path observation only; physical electrical continuity cannot be verified in software."
}
```

#### `FINDING` Node
```json
{
  "rule_id": "XDOM_UART_TX_TX_SWAP",
  "category": "PROTOCOL_DIRECTION",
  "severity": "CRITICAL",
  "software_verifiable": true,
  "requires_physical_bench_check": false,
  "summary": "Firmware configures PA9 as USART1_TX, while schematic net connects PA9 directly to CP2102 TXD (TX-to-TX contention).",
  "recommended_action_type": "HARDWARE_OR_FIRMWARE_CHOICE",
  "blocking_clarification_ids": []
}
```

---

## 3. State Propagation Rules (Deterministic Lattice)

When a cross-domain rule correlates `N` input Evidence Nodes (`n_1 ... n_k`), the resulting `FINDING` state follows a strict epistemic lattice:

1. **Direct Contradiction with Deterministic Truth:** If a `VERIFIED` firmware/MCU node contradicts a `VERIFIED` schematic/manual node (or `VERIFIED` MCU capability alone), the finding state is **`VERIFIED`** (i.e., deterministically proven defect).
2. **Involving Heuristic Inputs (`SUSPECTED`):** If the proof path relies on at least one `SUSPECTED` node (e.g., raster OCR or board photo observation) and no `VERIFIED` contradiction overrides it, the finding state is **`SUSPECTED`**, triggering a Clarification candidate if impact >= threshold.
3. **Involving Engineer Confirmation (`USER_CONFIRMED`):**
   - If no contradictions exist and missing ambiguity was supplied via `USER_CONFIRMED`, the finding becomes **`USER_CONFIRMED`**.
   - If a `USER_CONFIRMED` claim conflicts with a `VERIFIED` schematic or `MCU_SPEC` node, emit a **`CROSS_SOURCE_CONFLICT`** finding preserving both nodes for explicit human resolution.
4. **Missing or Physical-Only Dependencies:** If a required endpoint is missing (`UNKNOWN`) or the rule requires physical electrical probing (continuity, ripple, solder joint), the finding remains **`UNKNOWN`** with `requires_physical_bench_check = true`.

---

## 4. Core Cross-Domain Consistency Rule Catalog (Phase 09 Baseline)

| Rule ID | Domain Pair | Condition Checked | Min Evidence Needed for `VERIFIED` |
| :--- | :--- | :--- | :--- |
| `MCU_AF_INVALID` | Firmware ↔ MCU | Selected `AF` index/peripheral signal not supported on configured GPIO pin | `FIRMWARE_INTENT` (AST) + `MCU_SPEC` |
| `FW_RCC_CLOCK_MISSING` | Firmware ↔ MCU | Peripheral or GPIO port configured without enabling corresponding RCC/bus clock | `FIRMWARE_INTENT` (CFG/AST) + `MCU_SPEC` |
| `XDOM_PIN_NET_MISMATCH` | Firmware ↔ Schematic | Firmware initializes peripheral on `Pin A`, schematic routes target device to `Pin B` | `FIRMWARE_INTENT` + `SCHEMATIC_NET` (Tier 1/2) |
| `XDOM_UART_TX_TX_SWAP` | Firmware ↔ Schematic | MCU `TX` pin connected to external `TX/TXD` rather than `RX/RXD` | `FIRMWARE_INTENT` + `SCHEMATIC_NET` (Tier 1/2) |
| `XDOM_I2C_MISSING_PULLUP` | Firmware ↔ Schematic | Firmware enables I2C while net lacks external pull-ups (`1k–10kΩ`) to `VDD` | `FIRMWARE_INTENT` + `SCHEMATIC_NET` |
| `XDOM_I2C_PUSHPULL_MODE` | Firmware ↔ Protocol | Firmware configures I2C SDA/SCL as `OUTPUT_PP` / `AF_PP` instead of Open-Drain | `FIRMWARE_INTENT` + `MCU_SPEC` |
| `XDOM_VOLTAGE_TOLERANCE` | Schematic ↔ MCU | Pin connected to nominal rail `> VDD_max` and `5V_tolerant = false` | `SCHEMATIC_NET` + `MCU_SPEC` |
| `XDOM_ADC_CHANNEL_MISMATCH` | Firmware ↔ Schematic | Firmware reads `ADC_CHx` while analog sensor connects to pin mapped to `ADC_CHy` | `FIRMWARE_INTENT` + `MCU_SPEC` + `SCHEMATIC_NET` |
| `XDOM_STRAPPING_BOOT_CONFLICT` | Firmware/Net ↔ MCU | External pull or firmware drive conflicts with boot/debug pin (`BOOT0`, `SWDIO`, ESP32 `GPIO12`) | `MCU_SPEC` + (`FIRMWARE_INTENT` or `SCHEMATIC_NET`) |
| `XDOM_CROSS_SOURCE_CONFLICT` | Schematic ↔ Visual/User | Deterministic schematic net contradicts manual wiring or user confirmation | `SCHEMATIC_NET` + (`MANUAL_CONNECTION` or `USER_CONFIRMATION`) |
| `XDOM_ISR_SHARED_NONVOLATILE` | Firmware Internal | Global variable mutated in ISR and read in main loop lacks `volatile` or atomic guard | `FIRMWARE_INTENT` (AST) |
| `BENCH_PHYSICAL_CHECK_REQUIRED` | Physical Boundary | Verification depends on unobservable physical continuity, ripple, thermal, or solder joint | Always emits `UNKNOWN` |

---

## 5. Grounded LLM / VLM Output Contract

Every AI-generated explanation, clarification question, or patch proposal returned by the LLM Adapter must pass strict Pydantic validation before reaching the API or UI:

```python
class GroundedAssistantClaim(BaseModel):
    statement: str
    cited_node_ids: list[UUID] = Field(min_length=1)
    asserted_state: Literal["SUSPECTED", "UNKNOWN"]  # LLMs may NEVER assert VERIFIED or USER_CONFIRMED
    physical_measurement_claimed: Literal[False]       # Guardrail flag checked by post-validator
```

- **Rejection Policy:** If `cited_node_ids` contains an ID absent from the current `revision_id` Evidence Graph, or if text heuristic detectors catch phrases claiming physical voltage/continuity measurement without a physical disclaimer, the response is rejected and regenerated with stricter error feedback or degraded to an explicit `"Insufficient Evidence"` message.
