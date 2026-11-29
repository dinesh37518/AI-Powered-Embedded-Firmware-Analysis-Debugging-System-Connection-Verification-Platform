# SemiconAI — Phase 03: Engineering File Management & Secure File Storage

> **Product:** SemiconAI — AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform  
> **Positioning:** Evidence-Driven Firmware ↔ Hardware Verification Platform  
> **Phase Status:** Implemented, Supabase Migrations Applied & Live DB/Storage RLS Verified (Pending User Sign-Up E2E & Phase 04 Approval)

---

## 1. Environment Configuration & Secret Hygiene

- **Root `.env` (Git-ignored):** Consolidates `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL=http://localhost:8000`, `VITE_APP_MODE=development`, and backend-only `GEMINI_API_KEY`.
- **Root `.env.example` (Committed):** Contains safe placeholders only. Never store real Supabase credentials, service-role keys, or Gemini keys inside `.env.example`.
- **Backend-Only Gemini Key Isolation:** `apps/web/vite.config.ts` restricts Vite's browser exposure via `envPrefix: ['VITE_', 'NEXT_PUBLIC_']`. Any unprefixed backend variable such as `GEMINI_API_KEY` is excluded from frontend bundles (`DIST_LEAKS=0` verified across `apps/web/dist`). When the FastAPI backend is introduced in Phase 04+, Python `pydantic-settings` / `python-dotenv` should read `GEMINI_API_KEY` directly from the repository root `.env` server-side only.
- **Git History Audit:** Checked commit history across `.env`, `.env.local`, and `.env.example` (`git log --all --name-only`); only placeholder `.env.example` versions were ever committed, with zero leaked secrets in Git history.

---

## 2. Database Schema & Private Supabase Storage

Migration file: [`infra/supabase/migrations/0002_phase_03_engineering_files.sql`](../infra/supabase/migrations/0002_phase_03_engineering_files.sql)  
Prerequisite: [`infra/supabase/migrations/0001_phase_02_projects.sql`](../infra/supabase/migrations/0001_phase_02_projects.sql)

### Table `public.engineering_files`
- **Columns:** `id` (`UUID` PK), `project_id` (`UUID` FK `public.projects(id) ON DELETE CASCADE`), `owner_id` (`UUID` FK `auth.users(id) ON DELETE CASCADE`), `original_filename`, `storage_path` (`UNIQUE`, matching `user_id/project_id/file_id/sanitized_filename`), `file_extension`, `mime_type`, `file_size_bytes` (`> 0` and `<= 26214400`), `category` (`CHECK` across the 7 supported category slugs), `checksum_sha256` (64-hex `CHECK`), `upload_status` (`UPLOADING`, `UPLOADED`, `FAILED`), `created_at`, `updated_at`.
- **Indexes:** `idx_engineering_files_project_created`, `idx_engineering_files_owner_project`, `idx_engineering_files_project_checksum`.
- **Immutability Trigger (`trg_engineering_files_before_update`):** Blocks modification of `id`, `owner_id`, `project_id`, and `storage_path`, and refreshes `updated_at`.
- **PostgreSQL RLS (`ENABLE` + `FORCE ROW LEVEL SECURITY`):** `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies strictly enforce `auth.uid() = owner_id` AND project ownership in `public.projects`.

### Private Storage Bucket (`semiconai-engineering-files`)
- Created with `public = false` and `file_size_limit = 26214400` (25 MiB ceiling).
- **Storage Object RLS (`storage.objects`):** `SELECT`, `INSERT`, and `DELETE` policies verify `bucket_id = 'semiconai-engineering-files'`, strict 4-segment path depth (`array_length(storage.foldername(name), 1) = 3`), `(storage.foldername(name))[1] = auth.uid()::text`, valid UUID segments, and active ownership in `public.projects`. `UPDATE` policy is omitted (`upsert: false`) so files cannot silently overwrite other files.
- **Public URLs Disabled:** All previews and downloads authenticate via user JWTs (`supabase.storage.from(...).download(...)` or authenticated XHR).

---

## 3. Supported Initial File Categories & Validation

Defined in `apps/web/src/services/fileValidation.ts`:

| Category Slug | Label | Initial Extensions | Inline Preview Support |
| :--- | :--- | :--- | :--- |
| `firmware_source` | Firmware Source | `.c`, `.h`, `.cpp`, `.hpp`, `.ino` | Monaco Editor (read-only) |
| `firmware_build` | Firmware Build Artifacts | `.elf`, `.hex`, `.bin`, `.map` | `.map` text in Monaco; binaries metadata + download |
| `schematic` | Schematic Files | `.sch`, `.kicad_sch`, `.pdf` | `.sch`/`.kicad_sch` in Monaco; `.pdf` blob iframe |
| `pcb_design` | PCB Design Files | `.kicad_pcb`, `.brd` | Metadata + download (not yet parsed) |
| `hardware_image` | Hardware Reference Images | `.png`, `.jpg`, `.jpeg`, `.webp` | Authenticated image blob preview |
| `datasheet_doc` | Datasheets & Documentation | `.pdf`, `.txt`, `.md`, `.docx` | `.pdf` iframe, `.txt`/`.md` Monaco; `.docx` download |
| `config` | Configuration Files | `.json`, `.yaml`, `.yml`, `.ini` | Monaco Editor (with JSON syntax badge for `.json`) |

> **Scope Honesty:** This format list prepares artifact storage and inspection for Phases 04–08. Phase 03 validates format/signatures for safe storage and does not claim C/C++ parsing, KiCad netlist extraction, or visual PCB verification.

### Security & Validation Pipeline
- **Configurable Limit:** Default `20 MiB` (`DEFAULT_MAX_FILE_SIZE_BYTES`, adjustable via `VITE_MAX_FILE_SIZE_MB` up to `25 MiB` bucket cap so Supabase Free plan `50 MB` limit is respected cleanly).
- **Anti-Traversal & Sanitization:** Rejects `..`, `/` / `\` separators, and NUL bytes (`\0`); sanitizes storage object names via `sanitizeFilename()` and isolates every upload under a fresh UUID (`user_id/project_id/file_id/sanitized_filename`).
- **MIME & Magic-Byte Anti-Spoofing:** Rejects executable MIME types, Windows PE (`MZ`), Mach-O, ELF headers disguised with non-`.elf` extensions, spoofed PNG/JPEG/WebP/PDF headers, and NUL bytes inside text-only formats. Empty files (`0 B`) are rejected.
- **Duplicate Handling:** Supports **Versioned Copy** (`_v2`, `_v3`, preserving original files cleanly) or **Skip Duplicate Filename** using `(originalFilename, checksumSha256)` detection.
- **Failure Rollback & Deletion Ordering:**
  - During upload: uploads storage object via authenticated XHR (`xhr.upload.onprogress` genuine byte progress) before inserting PostgreSQL metadata; if DB insert fails, immediately executes compensating `storage.remove([storagePath])`.
  - During single file delete: removes storage object BEFORE deleting the DB row so storage failures keep the reference intact for safe retry.
  - During project delete (`projectService.deleteProject`): removes project storage objects BEFORE deleting the `public.projects` row so Storage RLS permits cleanup prior to cascading metadata deletion.

---

## 4. Workspace Routes & Components

- `apps/web/src/pages/EngineeringFilesPage.tsx` — Mounted at `/projects/:projectId/files`, `/projects/:projectId/upload` (`UploadPage.tsx`), and `/workspace/files`. Verifies project UUID and `projectService.getProjectById()` ownership before querying `listProjectFiles()`, preventing cross-project URL tampering.
- `apps/web/src/components/files/FileCategoryBadge.tsx` — Category and storage status badges (`STORED`, `UPLOADING`, `FAILED`).
- `apps/web/src/components/files/FilePreviewPane.tsx` — Monaco Editor preview, authenticated image blob viewer (`URL.revokeObjectURL` cleanup), PDF iframe preview + tab/download fallback, and honest unsupported-format metadata panel.
- `apps/web/src/components/files/DeleteFileModal.tsx` — Explicit deletion confirmation modal.

---

## 5. Setup Instructions

1. Populate root `.env` from `.env.example` with your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (and backend `GEMINI_API_KEY` without `VITE_` prefix).
2. In your Supabase SQL Editor, run in order:
   1. [`infra/supabase/migrations/0001_phase_02_projects.sql`](../infra/supabase/migrations/0001_phase_02_projects.sql)
   2. [`infra/supabase/migrations/0002_phase_03_engineering_files.sql`](../infra/supabase/migrations/0002_phase_03_engineering_files.sql)
3. Start the frontend workbench:
   ```bash
   npm --prefix apps/web install
   npm run dev
   ```

---

## 6. Verification & Known Limitations

- **TypeScript (`npm --prefix apps/web run typecheck`):** Passed (`tsc --noEmit`, exit `0`).
- **Vitest Suite (`npm --prefix apps/web test`):** `3` test files, `32/32` tests passed (`src/test/engineeringFiles.test.tsx`: 7 tests; `src/test/authAndProjects.test.tsx`: 13 tests; `src/test/App.test.tsx`: 12 tests). Covers categorization, anti-traversal/MIME/magic validation, duplicate handling, storage path builders, compensating rollback, mocked workspace UI workflows, preview rendering, download, delete confirmation, and cross-project URL blocking.
- **Production Build & Env Verification (`npm --prefix apps/web run build`):** `2769` modules built cleanly; `DIST_LEAKS=0` verified zero `GEMINI_API_KEY` leakage into `apps/web/dist` while confirming public `VITE_SUPABASE_URL` loaded from consolidated root `.env`.
- **Live HTTP Preview:** Verified `vite preview` serving `/auth/sign-in` and `/workspace/files` with HTTP `200`.
- **Live Hosted Supabase Migrations & Catalog Verification (configured SemiconAI hosted project):**
  - Applied [`0001_phase_02_projects.sql`](../infra/supabase/migrations/0001_phase_02_projects.sql) (`phase_02_projects`, version `20261129111932`) and [`0002_phase_03_engineering_files.sql`](../infra/supabase/migrations/0002_phase_03_engineering_files.sql) (`phase_03_engineering_files`, version `20261129112021`) in order on PostgreSQL 17.
  - Verified `public.projects` and `public.engineering_files` exist with `FORCE ROW LEVEL SECURITY` (`relrowsecurity = true`, `relforcerowsecurity = true`), explicit `REVOKE ALL FROM PUBLIC` / `GRANT SELECT, INSERT, UPDATE, DELETE TO authenticated`, `(SELECT auth.uid())` RLS policies, `SET search_path = ''` update triggers, and 8 PK/unique/filter indexes.
  - Verified private Storage bucket `semiconai-engineering-files` (`public = false`, `file_size_limit = 26214400`) and 3 `storage.objects` RLS policies (`SELECT`, `INSERT`, `DELETE`; `UPDATE` omitted to prevent silent overwrites).
  - Security & Performance Advisors (`get_advisors`): zero warnings or errors on any SemiconAI table, function, trigger, or RLS policy.
  - Live HTTP client checks (`@supabase/supabase-js` against hosted project URL): confirmed `public.projects` & `public.engineering_files` PostgREST endpoints respond (`200 OK`, `0` rows returned unauthenticated), unauthenticated `INSERT` into both tables fails with `401 / 42501`, unauthenticated Storage upload fails with `"new row violates row-level security policy"`, and public bucket fetch returns HTTP `400`.
- **Pending Live User E2E Limitation:** Because email confirmation (`mailer_autoconfirm = false`) is enabled on the hosted project and `0` user accounts exist yet (`auth.users` count `0`), live authenticated browser/HTTP upload → download → delete and live two-user cross-account penetration require signing up and confirming two email accounts first.
