/**
 * The account service's view of the app's one Supabase client
 * (src/backend). Thin on purpose: all rules are in supabaseService.ts (tested
 * on fakes) and in the Postgres functions. Null when there is no client
 * (`-devBackend off`, or it could not be made).
 */
import { accessToken, storedAuthUser, supabaseClient } from '../backend';
import type { AccountBackend } from './supabaseService';

export function appAccountBackend(): AccountBackend | null {
  const client = supabaseClient();
  if (!client) {
    return null;
  }
  // supabase-js's auth, seen through the part the service uses.
  const auth = client.auth as unknown as AccountBackend['auth'];
  return {
    ensureSession: async () => (await accessToken()) !== null,
    storedSession: () => {
      const user = storedAuthUser();
      return user ? { user } : null;
    },
    auth,
    rpc: async (fn, args) => {
      const r = await client.rpc(fn, args);
      return { data: r.data as unknown, error: r.error };
    },
    configValue: async key => {
      const r = await client
        .from('config')
        .select('value')
        .eq('key', key)
        .maybeSingle();
      return {
        data: (r.data as { value?: unknown } | null)?.value,
        error: r.error,
      };
    },
    upsertProfile: async row => {
      const r = await client
        .from('profiles')
        .upsert(
          { ...row, updated_at: new Date().toISOString() },
          { onConflict: 'user_id' },
        );
      return { error: r.error };
    },
  };
}
