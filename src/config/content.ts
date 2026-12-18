/**
 * Where lesson packages are downloaded from (docs/BACKEND_PLAN.md §6.10,
 * §6.12 «Lessons for signed-in users only»): the Supabase project's Storage,
 * bucket `lessons`, read through the `authenticated` address with the
 * signed-in user's token (the invisible guest's included). The bucket is
 * readable by signed-in users only; the project URL is not a secret, and no
 * key but the public publishable one is in the app (CLAUDE.md rule 3).
 *
 * The owner's free project (2026-12-17). Release builds carry only the
 * paper of every exercise and download its lesson (§6.11, §6.12 «Every class»).
 */
export const CONTENT_BUCKET = 'lessons';

export const CONTENT_BASE_URL =
  'https://erxzwnepinaynqsugwpw.supabase.co/storage/v1/object/authenticated/lessons';

/** The only hosts a package may come from (https only). Add the project's host with its URL. */
export const CONTENT_ALLOWED_HOSTS: readonly string[] = [
  'erxzwnepinaynqsugwpw.supabase.co',
];
