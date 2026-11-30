-- SemiconAI Phase 03: Engineering File Management & Secure Supabase Storage
-- Target: Supabase PostgreSQL 15+ & Supabase Storage
-- Prerequisites: Run infra/supabase/migrations/0001_phase_02_projects.sql first.
-- Security invariants:
--   1. Storage bucket 'semiconai-engineering-files' is strictly PRIVATE (public = false).
--   2. Storage paths follow: user_id/project_id/file_id/sanitized_filename
--   3. Both database metadata and storage objects enforce auth.uid() ownership AND project ownership.
--   4. Ownership and storage_path columns cannot be reassigned after insert.

CREATE TABLE IF NOT EXISTS public.engineering_files (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id        UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  owner_id          UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  original_filename TEXT NOT NULL CHECK (
    char_length(trim(original_filename)) BETWEEN 1 AND 255
    AND original_filename !~ '(\.\.|[/\\])'
  ),
  storage_path      TEXT NOT NULL UNIQUE CHECK (
    storage_path ~ '^[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}/[0-9a-fA-F-]{36}/[^/\\]+$'
  ),
  file_extension    TEXT NOT NULL CHECK (char_length(file_extension) BETWEEN 2 AND 24),
  mime_type         TEXT NOT NULL,
  file_size_bytes   BIGINT NOT NULL CHECK (file_size_bytes > 0 AND file_size_bytes <= 26214400),
  category          TEXT NOT NULL CHECK (category IN (
    'firmware_source',
    'firmware_build',
    'schematic',
    'pcb_design',
    'hardware_image',
    'datasheet_doc',
    'config'
  )),
  checksum_sha256   TEXT NOT NULL CHECK (checksum_sha256 ~* '^[0-9a-f]{64}$'),
  upload_status     TEXT NOT NULL DEFAULT 'UPLOADED' CHECK (upload_status IN ('UPLOADING', 'UPLOADED', 'FAILED')),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_engineering_files_project_created
  ON public.engineering_files (project_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_engineering_files_owner_project
  ON public.engineering_files (owner_id, project_id);

CREATE INDEX IF NOT EXISTS idx_engineering_files_project_checksum
  ON public.engineering_files (project_id, checksum_sha256);

-- Maintain updated_at and block immutable column tampering across updates
CREATE OR REPLACE FUNCTION public.handle_engineering_files_before_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'File ID cannot be modified.';
  END IF;
  IF NEW.owner_id IS DISTINCT FROM OLD.owner_id THEN
    RAISE EXCEPTION 'File ownership cannot be reassigned.';
  END IF;
  IF NEW.project_id IS DISTINCT FROM OLD.project_id THEN
    RAISE EXCEPTION 'File project association cannot be reassigned.';
  END IF;
  IF NEW.storage_path IS DISTINCT FROM OLD.storage_path THEN
    RAISE EXCEPTION 'File storage_path is immutable.';
  END IF;
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'trg_engineering_files_before_update'
      AND tgrelid = 'public.engineering_files'::regclass
  ) THEN
    CREATE TRIGGER trg_engineering_files_before_update
      BEFORE UPDATE ON public.engineering_files
      FOR EACH ROW
      EXECUTE FUNCTION public.handle_engineering_files_before_update();
  END IF;
END $$;

-- Strict Row Level Security on public.engineering_files
ALTER TABLE public.engineering_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.engineering_files FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.engineering_files FROM PUBLIC;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.engineering_files TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'engineering_files' AND policyname = 'engineering_files_select_own') THEN
    CREATE POLICY "engineering_files_select_own"
      ON public.engineering_files
      FOR SELECT
      TO authenticated
      USING (
        (SELECT auth.uid()) = owner_id
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = project_id
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'engineering_files' AND policyname = 'engineering_files_insert_own') THEN
    CREATE POLICY "engineering_files_insert_own"
      ON public.engineering_files
      FOR INSERT
      TO authenticated
      WITH CHECK (
        (SELECT auth.uid()) = owner_id
        AND storage_path LIKE ((SELECT auth.uid())::text || '/' || project_id::text || '/' || id::text || '/%')
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = project_id
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'engineering_files' AND policyname = 'engineering_files_update_own') THEN
    CREATE POLICY "engineering_files_update_own"
      ON public.engineering_files
      FOR UPDATE
      TO authenticated
      USING (
        (SELECT auth.uid()) = owner_id
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = project_id
            AND p.owner_id = (SELECT auth.uid())
        )
      )
      WITH CHECK (
        (SELECT auth.uid()) = owner_id
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = project_id
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'engineering_files' AND policyname = 'engineering_files_delete_own') THEN
    CREATE POLICY "engineering_files_delete_own"
      ON public.engineering_files
      FOR DELETE
      TO authenticated
      USING (
        (SELECT auth.uid()) = owner_id
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = project_id
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;
END $$;

-- Private Supabase Storage bucket for SemiconAI engineering files
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('semiconai-engineering-files', 'semiconai-engineering-files', false, 26214400)
ON CONFLICT (id) DO UPDATE
  SET public = false,
      file_size_limit = EXCLUDED.file_size_limit;

-- Storage Object RLS: isolate reads, uploads, and deletes strictly to owning user & owned project
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'storage_engineering_files_select_own') THEN
    CREATE POLICY "storage_engineering_files_select_own"
      ON storage.objects
      FOR SELECT
      TO authenticated
      USING (
        bucket_id = 'semiconai-engineering-files'
        AND array_length(storage.foldername(storage.objects.name), 1) = 3
        AND (storage.foldername(storage.objects.name))[1] = (SELECT auth.uid())::text
        AND (storage.foldername(storage.objects.name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND (storage.foldername(storage.objects.name))[3] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = ((storage.foldername(storage.objects.name))[2])::uuid
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'storage_engineering_files_insert_own') THEN
    CREATE POLICY "storage_engineering_files_insert_own"
      ON storage.objects
      FOR INSERT
      TO authenticated
      WITH CHECK (
        bucket_id = 'semiconai-engineering-files'
        AND array_length(storage.foldername(storage.objects.name), 1) = 3
        AND (storage.foldername(storage.objects.name))[1] = (SELECT auth.uid())::text
        AND (storage.foldername(storage.objects.name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND (storage.foldername(storage.objects.name))[3] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = ((storage.foldername(storage.objects.name))[2])::uuid
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'storage_engineering_files_delete_own') THEN
    CREATE POLICY "storage_engineering_files_delete_own"
      ON storage.objects
      FOR DELETE
      TO authenticated
      USING (
        bucket_id = 'semiconai-engineering-files'
        AND array_length(storage.foldername(storage.objects.name), 1) = 3
        AND (storage.foldername(storage.objects.name))[1] = (SELECT auth.uid())::text
        AND (storage.foldername(storage.objects.name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND (storage.foldername(storage.objects.name))[3] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND EXISTS (
          SELECT 1
          FROM public.projects p
          WHERE p.id = ((storage.foldername(storage.objects.name))[2])::uuid
            AND p.owner_id = (SELECT auth.uid())
        )
      );
  END IF;
END $$;
