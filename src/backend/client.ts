/**
 * The Supabase client as React Native needs it (docs/BACKEND_PLAN.md §6.12):
 * a full `URL` (supabase-js builds its requests with `URL` and
 * `URLSearchParams`), the session kept in MMKV, one process lock, and no
 * session read from a URL (no web redirects in the app).
 *
 * Loaded only by ./index.ts, on first use.
 */
import 'react-native-url-polyfill/auto';
import {
  createClient,
  processLock,
  type SupabaseClient,
} from '@supabase/supabase-js';

import type { KeyValueStore } from '../storage/kv';
import { AUTH_STORAGE_KEY, authStorage } from './authStorage';

export function makeSupabaseClient(
  url: string,
  publishableKey: string,
  store: KeyValueStore,
): SupabaseClient {
  return createClient(url, publishableKey, {
    auth: {
      storage: authStorage(store),
      storageKey: AUTH_STORAGE_KEY,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      lock: processLock,
    },
  });
}
