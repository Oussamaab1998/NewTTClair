/**
 * Where lesson packages are downloaded from (docs/BACKEND_PLAN.md §6.10):
 * the Supabase project's Storage, public bucket `lessons` for the pilot.
 * The project URL is not a secret (it names the project); no key is needed
 * to read a public bucket, and no key is ever in the app (CLAUDE.md rule 3).
 *
 * The owner's free project (2026-12-17). Release builds ask for a download
 * only for lessons that are not in the app (none yet: the pilot runs with
 * `-devContent remote` in debug builds).
 */
export const CONTENT_BASE_URL =
  'https://erxzwnepinaynqsugwpw.supabase.co/storage/v1/object/public/lessons';

/** The only hosts a package may come from (https only). Add the project's host with its URL. */
export const CONTENT_ALLOWED_HOSTS: readonly string[] = [
  'erxzwnepinaynqsugwpw.supabase.co',
];

/** The pilot (owner, 2026-12-17): the Bac Mathématiques track only. */
export const PILOT_TRACK = '4s-m';
