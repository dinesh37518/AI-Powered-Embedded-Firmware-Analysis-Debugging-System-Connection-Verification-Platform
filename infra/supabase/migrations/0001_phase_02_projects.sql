-- SemiconAI Phase 02: Authenticated Project Workspace Schema & Row Level Security
-- Target: Supabase PostgreSQL 15+
-- Security invariant:
--   1. owner_id strictly maps to auth.users(id).
--   2. No custom password or credential tables exist.
--   3. FORCE ROW LEVEL SECURITY ensures every query is isolated to (SELECT auth.uid()) = owner_id.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'project_status') THEN
    CREATE TYPE public.project_status AS ENUM (
      'DRAFT_SETUP',
      'READY_FOR_REVIEW',
      'NEEDS_CLARIFICATION',
      'ISSUES_DETECTED',
      'ARCHIVED'
    );
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.projects (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id       UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name           TEXT NOT NULL CHECK (char_length(trim(name)) >= 3 AND char_length(name) <= 120),
  description    TEXT NOT NULL CHECK (char_length(trim(description)) >= 10 AND char_length(description) <= 2000),
  mcu_id         TEXT NOT NULL CHECK (mcu_id IN (
    'stm32f401re',
    'stm32f103c8',
    'stm32f407vg',
    'esp32-wroom-32',
    'rp2040',
    'atmega328p'
  )),
  board_name     TEXT NOT NULL DEFAULT 'Custom Prototype Carrier v1.0',
  nominal_rail_v TEXT NOT NULL DEFAULT '3.3V' CHECK (nominal_rail_v IN ('3.3V', '5V', 'Mixed (3.3V/5V)')),
  framework      TEXT NOT NULL DEFAULT 'STM32 HAL / Cube',
  project_domain TEXT NOT NULL DEFAULT 'Embedded Firmware ↔ Hardware',
  status         public.project_status NOT NULL DEFAULT 'DRAFT_SETUP',
  workflow_step  INTEGER NOT NULL DEFAULT 1 CHECK (workflow_step BETWEEN 1 AND 6),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  archived_at    TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_projects_owner_updated
  ON public.projects (owner_id, updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_projects_owner_archived
  ON public.projects (owner_id, archived_at);

-- Keep updated_at fresh and prevent ownership tampering across updates
CREATE OR REPLACE FUNCTION public.handle_projects_before_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
    RAISE EXCEPTION 'Project ownership cannot be reassigned.';
  END IF;
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_projects_before_update'
      AND tgrelid = 'public.projects'::regclass
  ) THEN
    CREATE TRIGGER trg_projects_before_update
      BEFORE UPDATE ON public.projects
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_projects_before_update();
  END IF;
END $$;

-- Strict Row Level Security (RLS)
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.projects FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.projects TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_select_own') THEN
    CREATE POLICY "projects_select_own"
      ON public.projects
      FOR SELECT
      TO authenticated
      USING ((SELECT auth.uid()) = owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_insert_own') THEN
    CREATE POLICY "projects_insert_own"
      ON public.projects
      FOR INSERT
      TO authenticated
      WITH CHECK ((SELECT auth.uid()) = owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_update_own') THEN
    CREATE POLICY "projects_update_own"
      ON public.projects
      FOR UPDATE
      TO authenticated
      USING ((SELECT auth.uid()) = owner_id)
      WITH CHECK ((SELECT auth.uid()) = owner_id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_delete_own') THEN
    CREATE POLICY "projects_delete_own"
      ON public.projects
      FOR DELETE
      TO authenticated
      USING ((SELECT auth.uid()) = owner_id);
  END IF;
END $$;
