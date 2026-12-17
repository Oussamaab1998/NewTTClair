/**
 * Where the phone keeps its Supabase session: its own MMKV instance
 * (`tteclair-auth`), through the small storage interface supabase-js asks
 * for (docs/BACKEND_PLAN.md §6.12).
 *
 * Plain text, as every MMKV instance of the app. The session is a guest's
 * refresh token; whether it moves to the Keychain / Keystore with the phone
 * key is still open (§2, "Where the session token lives").
 */
import type { KeyValueStore } from '../storage/kv';

/** The key the session is saved under (fixed, so it never depends on the project's URL). */
export const AUTH_STORAGE_KEY = 'mathclair.auth.v1';

/** The shape supabase-js's `auth.storage` option takes (synchronous is allowed). */
export interface AuthStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function authStorage(store: KeyValueStore): AuthStorage {
  return {
    getItem: key => store.getString(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    removeItem: key => store.remove(key),
  };
}

/**
 * The user id of the session kept on the phone, read at once (no network,
 * no promise), so the first screen already knows it. Null when there is no
 * session or it cannot be read.
 */
export function storedUserId(store: KeyValueStore): string | null {
  const raw = store.getString(AUTH_STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'user' in parsed) {
      const user = (parsed as { user: unknown }).user;
      if (user && typeof user === 'object' && 'id' in user) {
        const id = (user as { id: unknown }).id;
        return typeof id === 'string' && id.length > 0 ? id : null;
      }
    }
  } catch {
    // A damaged record: supabase-js drops it at its next read.
  }
  return null;
}

/** Is a session kept on the phone (even an expired one)? */
export const hasStoredSession = (store: KeyValueStore): boolean =>
  !!store.getString(AUTH_STORAGE_KEY);
