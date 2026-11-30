-- SemiconAI Phase 03 Fix: Disambiguate storage.objects.name inside Storage RLS policies
-- Root Cause:
--   In 0002_phase_03_engineering_files.sql, the EXISTS subquery on public.projects p
--   referenced unqualified `name`:
--     WHERE p.id = ((storage.foldername(name))[2])::uuid
--   Because public.projects also has a column named `name` (the project title),
--   PostgreSQL resolved `name` to `p.name` instead of `storage.objects.name`.
--   Project titles contain no `/` separators, so (storage.foldername(p.name))[2]
--   always evaluated to NULL and rejected every authenticated Storage upload,
--   download, and delete with HTTP 403 / row-level security violation.
--
-- Security Invariants Preserved:
--   - Bucket 'semiconai-engineering-files' stays strictly PRIVATE (public = false).
--   - All three storage.objects policies remain restricted TO authenticated.
--   - Ownership checks validate both top folder = auth.uid() AND second folder = project owned by auth.uid().

ALTER POLICY "storage_engineering_files_select_own"
  ON storage.objects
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

ALTER POLICY "storage_engineering_files_insert_own"
  ON storage.objects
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

ALTER POLICY "storage_engineering_files_delete_own"
  ON storage.objects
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
