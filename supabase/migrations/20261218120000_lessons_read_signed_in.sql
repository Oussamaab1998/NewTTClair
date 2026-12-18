-- Lessons for signed-in users only (docs/BACKEND_PLAN.md §6.12 «Lessons for
-- signed-in users only», 2026-12-18).
--
-- Step 1 of 2: any signed-in user (an invisible anonymous guest included:
-- Supabase gives guests the `authenticated` role) may read the objects of
-- the bucket `lessons`. Nobody without a session (`anon`), and no write from
-- the app (uploads use the secret key, which skips row-level security).
--
-- Harmless while the bucket is still public: it only adds a right that
-- everyone already had. Step 2 (20261218120100_lessons_bucket_private.sql)
-- makes the bucket private, so this rule becomes the only way in.
create policy "lessons: signed-in users read"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'lessons');
