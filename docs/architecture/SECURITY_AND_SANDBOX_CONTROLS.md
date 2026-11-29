# SemiconAI — Security Architecture & Engineering Reliability Controls

**Status:** Phase 00 Security Specification  
**Scope:** Artifact Ingestion, Isolated Firmware Analysis, AI Grounding, Immutable Revisions & Audit Trail  

---

## 1. Threat Model & Attack Surfaces

SemiconAI processes untrusted user-supplied source code, build manifests, archives, circuit schematics, and images. Key threat vectors include:

1. **Malicious Firmware Build/Preprocessor Exploits:** `#include "/etc/shadow"`, compiler plugin injection flags (`-fplugin=`), infinite macro/template expansion DoS, or shell commands hidden inside `Makefile` / `CMakeLists.txt` (`execute_process`, `$(shell ...)`).
2. **Archive & File Upload Attacks:** Zip-slip path traversal (`../../`), symlink escapes, decompression zip bombs, disguised executables, or oversized image pixel bombs.
3. **Indirect Prompt Injection:** Adversarial instructions embedded inside C comments, schematic net labels, or photo silkscreen text attempting to coerce the LLM/VLM into asserting `VERIFIED` or emitting malicious diffs.
4. **Unauthorized File Mutation:** AI or background processes altering original uploaded firmware without explicit engineer consent.
5. **Epistemic / Safety Misrepresentation:** Tooling failing open or misstating physical hardware guarantees when evidence is missing.

---

## 2. Upload Validation & Immutable Artifact Retention

### 2.1 Ingestion Gate Controls

- **Allowlisted Extensions & Magic-Byte Checks:**
  - Firmware: `.c`, `.cpp`, `.cc`, `.h`, `.hpp`, `.ino`, `.s`, `.ld`, `.ioc`, `Makefile`, `CMakeLists.txt`, `compile_commands.json`, `.zip` (validated UTF-8 text check for source files; no ELF/EXE binary execution).
  - Schematics: `.kicad_sch`, `.net`, `.cir`, `.svg`, `.pdf`, `.png`, `.jpg`, `.jpeg` (magic header validated via `python-magic` / image header decode).
  - Photos: `.png`, `.jpg`, `.jpeg`, `.webp` with EXIF stripped upon storage copy and pixel-count cap (`<= 32 MP`, `<= 25 MB` per file) to prevent decompression DoS.
- **Archive Extraction Guards:**
  - Reject symlinks, absolute paths, and `..` traversal components.
  - Hard bounds per upload bundle: max `200` files, max `50 MB` uncompressed total size, max compression ratio `50:1`.
- **Immutable Original Storage:**
  - Every uploaded artifact is hashed (`SHA-256`) and written to an immutable artifact bucket (`artifacts/originals/<sha256>`).
  - Active engineering sessions and approved AI patches operate exclusively on cloned revision trees (`Revision N -> Revision N+1`), preserving byte-for-byte original sources for rollback and audit comparison.

---

## 3. Isolated Firmware Analysis Worker Specification

Untrusted C/C++ code is **never** parsed or compiled inside the FastAPI API container or host OS. All Clang AST, Clang Static Analyzer, Cppcheck, and optional simulator runs execute inside disposable worker containers:

| Control Dimension | Enforced Sandbox Policy |
| :--- | :--- |
| **Network Isolation** | `--network=none` (zero outbound or internal lateral network access inside firmware worker). |
| **Build Script Safety** | User `Makefile` / `CMakeLists.txt` files are **parsed declaratively** for source file lists and `-D` macro defines only — `make` and `cmake` shell execution are **disabled** for untrusted uploads. |
| **Compiler Flag Allowlist** | Only safe sanitized flags (`-std=*`, `-D*`, relative workspace `-I*`, `--target=*`) pass to `clang` / `cppcheck`; `-Xclang -load`, `-plugin`, and absolute include paths outside workspace/curated MCU SDK shims are stripped. |
| **Filesystem Isolation** | Root filesystem mounted `--read-only`; target workspace mounted read-only (`ro`) except dedicated capped `/tmp/work` (`tmpfs`, `nosuid,nodev,noexec,size=256m`). |
| **Privilege & Capabilities** | Non-root UID/GID (`65532:65532`), `--cap-drop=ALL`, `--security-opt=no-new-privileges`, custom `seccomp` profile blocking `ptrace`, `mount`, `socket`, `execve` outside allowlisted analyzer binaries. |
| **Resource Limits & Timeouts** | `--cpus=1.0`, `--memory=1024m`, `--pids-limit=64`, per-file/job hard timeout `<= 60 s` (worker killed and recycled on breach). |

---

## 4. Mandatory Human Approval Gate & Audit Trail

### 4.1 Code Modification Gate

1. AI correction proposals generate a structured `PatchProposal` containing:
   - Target file path and immutable base `SHA-256`.
   - Unified diff string.
   - Linked `FINDING` and Evidence Graph IDs justifying the fix.
   - Pre-flight **Ephemeral Dry-Run Validation Result** (verifying clean syntax/compile in sandbox before user sees the patch).
2. Clicking **Approve & Apply** sends `(proposal_id, expected_base_sha256, reviewer_id, decision_note)` to the API.
3. Optimistic hash verification rejects stale patches if the workspace changed since generation.
4. Only upon valid confirmation does the backend create `Revision N+1`, apply the patch, and enqueue a Revalidation Run.

### 4.2 Append-Only Audit Log Schema

```sql
CREATE TABLE audit_events (
    id              UUID PRIMARY KEY,
    project_id      UUID NOT NULL,
    revision_id     UUID,
    actor_type      TEXT NOT NULL, -- 'USER', 'DETERMINISTIC_ENGINE', 'SANDBOX_WORKER', 'AI_ADAPTER'
    actor_id        TEXT NOT NULL,
    event_type      TEXT NOT NULL, -- 'ARTIFACT_UPLOADED', 'ANALYSIS_COMPLETED', 'CLARIFICATION_ANSWERED', 'PATCH_PROPOSED', 'PATCH_APPROVED', 'PATCH_REJECTED', 'REVALIDATION_COMPLETED', 'REPORT_EXPORTED'
    details         JSONB NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

## 5. AI Grounding & Prompt Injection Defenses

1. **Strict Delimiter Isolation:** Untrusted user code comments, schematic text strings, and OCR outputs are serialized inside typed JSON data fields, never concatenated into system instructions.
2. **Epistemic Role Separation:** Only deterministic analyzers assign `VERIFIED`. LLM/VLM responses undergo Pydantic schema validation verifying:
   - Every cited node ID exists in the active `revision_id` Evidence Graph.
   - `asserted_state` cannot equal `VERIFIED` or `USER_CONFIRMED`.
   - Zero ungrounded assertions of physical electrical measurements.
3. **Secrets & Privacy Hygiene:** API keys for external LLM/VLM providers live strictly in backend environment variables (never exposed to browser clients or isolated firmware containers).
