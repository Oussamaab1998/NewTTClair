/**
 * The owner's Supabase project (docs/BACKEND_PLAN.md §1, §6.12). Region
 * eu-west-1 (Ireland), free plan.
 *
 * Both values are public: the URL names the project, and the publishable
 * key only lets a phone talk to the project under its row-level security
 * rules (it is meant to ship in apps). The project's secret key and the AI
 * key never go in the app (CLAUDE.md rule 3).
 */
export const SUPABASE_URL = 'https://erxzwnepinaynqsugwpw.supabase.co';

/** The project's publishable key (`sb_publishable_…`), not the legacy anon JWT. */
export const SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_YZsjOBZYSjTOHMUVb3sn-w_kw2xoiqu';
