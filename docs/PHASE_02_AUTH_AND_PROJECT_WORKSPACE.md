# SemiconAI — Phase 02: Authentication & Project Workspace

> **Product:** SemiconAI — AI-Powered Embedded Firmware Analysis, Debugging & System Connection Verification Platform  
> **Positioning:** Evidence-Driven Firmware ↔ Hardware Verification Platform  
> **Phase Status:** Implemented & Automated Checks Verified (Pending Live Supabase Runtime Setup & Phase 03 Approval)

---

## 1. Phase 02 Scope & Design Continuity

Phase 02 implements real authentication and per-user Supabase PostgreSQL project workspace persistence on top of the approved Phase 01 dark obsidian / midnight navy EDA UI foundation (`#080E1B`, `#101D32`, `#1769E0`, `#00D5FF`).

All 15 engineering screens and Settings from Phase 01 are preserved without redesign or backend simulation creep. Real authenticated user identity and `public.projects` database records are now isolated per account and clearly separated from Phase 01 illustrative verification artifacts (findings, evidence graph nodes, schematics, visual photos, clarifications, and candidate patches), which remain demonstration workbench previews until Phases 03–14.

---

## 2. Authentication Architecture

### Core Modules
- `apps/web/src/lib/supabaseClient.ts` — Lazy singleton initialization via `@supabase/supabase-js` resolving `VITE_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` / `VITE_SUPABASE_ANON_KEY` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`, exposing `resolveSupabaseConfig()`, `isSupabaseConfigured()`, and `getSupabaseClient()` while rejecting unconfigured placeholder values.
- `apps/web/src/auth/authErrors.ts` — `AppServiceError`, `mapAuthError()`, `mapDatabaseError()`, and `devLogError()`. Maps Supabase auth/PostgreSQL errors into user-facing messages and prevents raw database internals or sensitive tokens from reaching UI alerts.
- `apps/web/src/auth/authService.ts` — Input validators (`validateEmail`, `validatePasswordForSignIn`, `validatePasswordStrength`, `validateConfirmPassword`) and Supabase Auth wrappers (`getSession`, `onAuthStateChange`, `signIn`, `signUp`, `signOut`, `requestPasswordReset`, `updatePassword`).
- `apps/web/src/auth/AuthProvider.tsx` & `apps/web/src/auth/useAuth.ts` — React Context provider maintaining `user`, `session`, `loading`, `isConfigured`, `recoveryMode`, `sessionExpired`, `sessionRestoreError`, and `authError` across reloads via `getSession()` and `onAuthStateChange()`.
- `apps/web/src/auth/ProtectedRoute.tsx` — Route guards:
  - `ProtectedRoute` renders a session restoration screen during hydration, shows `Session Verification Unavailable` with retry on session restore errors, and redirects unauthenticated requests to `/auth/sign-in` while preserving `location.state.from`.
  - `PublicOnlyRoute` keeps `/auth/*` routes accessible when signed out (except `/auth/reset-password`, which stays reachable during `PASSWORD_RECOVERY`) and returns authenticated users to their intended destination or `/` without redirect loops.

### Authentication UI Screens
- `/auth/sign-in` (`SignInPage.tsx`) — Email/password authentication inside the split SemiconAI `AuthLayout` with configuration status notice when `.env.local` is unset.
- `/auth/sign-up` (`SignUpPage.tsx`) — Account registration enforcing 8+ character mixed-case numeric password rules, confirm-password matching, duplicate/email-verification detection, and confirmation feedback.
- `/auth/forgot-password` (`ForgotPasswordPage.tsx`) — Password recovery email request via `requestPasswordReset()`.
- `/auth/reset-password` (`ResetPasswordPage.tsx`) — Guarded password update screen activated by Supabase `PASSWORD_RECOVERY` session events.
- `TopNav.tsx` — Displays the authenticated user email/identity, `Account & Session Profile` modal, and live `Sign Out` menu action clearing session state and returning to `/auth/sign-in`.

---

## 3. Database Schema & Row Level Security (`public.projects`)

Schema migration file: [`infra/supabase/migrations/0001_phase_02_projects.sql`](../infra/supabase/migrations/0001_phase_02_projects.sql)

### Table & Constraints
- Enum `public.project_status`: `'DRAFT_SETUP'`, `'READY_FOR_REVIEW'`, `'NEEDS_CLARIFICATION'`, `'ISSUES_DETECTED'`, `'ARCHIVED'`.
- Table `public.projects`:
  - `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
  - `owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`
  - `name TEXT` (`trim(name)` length 3..120)
  - `description TEXT` (`trim(description)` length 10..2000)
  - `mcu_id TEXT` restricted by `CHECK` constraint to the 6 supported Phase 00/01 target MCUs: `'stm32f401re'`, `'stm32f103c8'`, `'stm32f407vg'`, `'esp32-wroom-32'`, `'rp2040'`, `'atmega328p'`
  - `board_name TEXT`, `nominal_rail_v` (`'3.3V'`, `'5V'`, `'Mixed (3.3V/5V)'`), `framework`, `project_domain`, `status`, `workflow_step` (`1..6`), `created_at`, `updated_at`, `archived_at`
- Trigger `trg_projects_before_update` (`public.handle_projects_before_update()`) rejects `owner_id` reassignment attempts and maintains `updated_at`.
- Indexes: `idx_projects_owner_updated` and `idx_projects_owner_archived`.

### Isolation Policies
- `ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;`
- `ALTER TABLE public.projects FORCE ROW LEVEL SECURITY;`
- Policies restrict `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to role `authenticated` where `auth.uid() = owner_id`. No custom credential or password tables are created.

---

## 4. Authenticated Project Workspace Lifecycle

- `apps/web/src/services/projectService.ts` — Validates UUID format (`isValidUuid`) and creation inputs (`validateCreateProjectInput`), maps database rows (`mapRowToProject`), and executes `listProjects`, `getProjectById`, `createProject`, `renameProject`, `archiveProject`, `restoreProject`, and `deleteProject`.
- `apps/web/src/state/SemiconStore.tsx` — Loads and clears user projects in response to auth session changes, exposes `projectsLoading`, `projectsError`, and `refreshProjects`, and falls back safely to `null` `activeProject` when a user has zero projects.
- **Workspace UI:**
  - `ProjectsPage.tsx` — Active / Archived / All lifecycle tabs, search, status filter, grid/list toggle, empty state for new engineers, error retry state, and inline actions.
  - `CreateProjectPage.tsx` — 5-step wizard creating a persisted Supabase project under the authenticated user's `owner_id`.
  - `ProjectOverviewPage.tsx` — Fetches/verifies the requested project UUID via `getProjectById`, surfaces accessible permission/missing-ID error states cleanly, and launches workflow stages or lifecycle modals.
  - `ProjectActionsModals.tsx` — `ProjectActionsMenu`, `RenameProjectModal`, `ArchiveProjectModal`, and `DeleteProjectModal` (requires explicit typed project name confirmation before permanent deletion).

---

## 5. Local Setup & Live Supabase Activation

1. Copy `.env.example` to `.env.local` at the repository root (`apps/web/vite.config.ts` sets `envDir` to the repository root and `envPrefix: ['VITE_', 'NEXT_PUBLIC_']`):
   ```dotenv
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key-placeholder
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_APP_MODE=phase-02-auth-workspace
   ```
2. Open the Supabase SQL Editor for your project and apply [`infra/supabase/migrations/0001_phase_02_projects.sql`](../infra/supabase/migrations/0001_phase_02_projects.sql).
3. In Supabase Authentication settings, ensure Email provider is enabled and Site URL / Redirect URLs include your local dev origin (e.g. `http://localhost:5173/auth/reset-password`).
4. Install and start the frontend:
   ```bash
   npm --prefix apps/web install
   npm run dev
   ```

---

## 6. Verification Record & Known Boundaries

- **TypeScript (`npm --prefix apps/web run typecheck`):** Passed (`tsc --noEmit`, exit 0).
- **Automated Tests (`npm --prefix apps/web test`):** 2 test files, 25/25 tests passed (`src/test/authAndProjects.test.tsx`: 13 tests; `src/test/App.test.tsx`: 12 tests). Tests verify form validation, route guards, mocked auth flows (Sign In, Sign Up, Forgot/Reset Password, Sign Out, session restore failure), empty/error workspace states, UUID/input/RLS error handling, rename/archive/restore/typed-delete lifecycle, and all 15 authenticated workspace routes + Settings.
- **Production Build (`npm --prefix apps/web run build`):** Passed (`tsc -b && vite build`, 2764 modules transformed, `dist/index.html` generated).
- **Local HTTP Preview Check (`vite preview` on `127.0.0.1:4177/auth/sign-in`):** Returned `HTTP_STATUS=200` serving the built SemiconAI shell (`TITLE_MATCH=True`, `ROOT_DIV=True`).
- **Frontend Secret Scan:** Zero occurrences of `service_role`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET`, `GEMINI_API_KEY`, private keys, or database connection strings inside `apps/web/src` and `infra/`.
- **Known Runtime Limitations:** Live multi-user Supabase cloud integration (real signup email delivery, live JWT refresh, and two-user cross-account PostgreSQL RLS penetration against a hosted Supabase instance) could not be executed in this local environment because `.env.local` Supabase credentials are not configured in the repository. Interactive Chrome DevTools inspection was also unavailable because host Chrome remote debugging is not enabled.
