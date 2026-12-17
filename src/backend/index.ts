/**
 * The app's Supabase backend (docs/BACKEND_PLAN.md §6.12): one client, the
 * invisible guest, the `config` table. Other parts of the app use only this
 * file:
 *
 *   startBackend()      once at launch (App.tsx); never throws, never waits
 *   currentUserId()     this phone's Supabase user id, or null (sync)
 *   accessToken()       a fresh access token for an Edge Function, or null
 *   onUserIdChange(fn)  told when the id changes (null: signed out)
 *   supabaseClient()    the client itself (accounts: rpc, Storage), or null
 *   remoteConfig()      the `config` table's last good copy
 *   storedAuthUser()    the kept session's user (id, e-mail, guest or not), sync
 *
 * Debug builds: `-devBackend off` (no client at all) and
 * `-devBackend unreachable` (a client whose server never answers: the
 * offline path).
 */
import { AppState } from 'react-native';
import type { SupabaseClient } from '@supabase/supabase-js';

import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../config/supabase';
import { appStore } from '../storage/appStore';
import type { KeyValueStore } from '../storage/kv';
import type * as DevOnly from '../app/dev';
import {
  AUTH_STORAGE_KEY,
  hasStoredSession,
  storedUserId,
} from './authStorage';
import { createGuest, type Guest, type GuestAuth } from './guest';
import {
  cachedRemoteConfig,
  readRemoteConfig,
  type RemoteConfig,
} from './remoteConfig';

/** Debug builds only; Metro drops this require in release (`__DEV__` false). */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../app/dev') as typeof DevOnly)
  : null;

/** The MMKV instance of the session and the config copy. */
const STORE_ID = 'tteclair-auth';
/** Nothing answers on this port: `-devBackend unreachable`. */
const UNREACHABLE_URL = 'http://127.0.0.1:9';

let store: KeyValueStore | null = null;
let client: SupabaseClient | null = null;
let guest: Guest | null = null;
let configRead = false;

const log = (message: string) => {
  if (__DEV__) {
    console.log(`[backend] ${message}`);
  }
};

function backendStore(): KeyValueStore {
  store ??= appStore(STORE_ID);
  return store;
}

/** The client, made on first use (null with `-devBackend off` or if it cannot be made). */
export function supabaseClient(): SupabaseClient | null {
  if (client) {
    return client;
  }
  const dev = devOnly?.devBackendAtLaunch() ?? null;
  if (dev === 'off') {
    return null;
  }
  try {
    // Loaded here, not at the top: modules that only need the types (and
    // Jest) never load supabase-js or the URL polyfill.
    const { makeSupabaseClient } =
      require('./client') as typeof import('./client');
    client = makeSupabaseClient(
      dev === 'unreachable' ? UNREACHABLE_URL : SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY,
      backendStore(),
    );
  } catch (e) {
    log(`no client (${String(e)})`);
    client = null;
  }
  return client;
}

function theGuest(): Guest | null {
  if (guest) {
    return guest;
  }
  const c = supabaseClient();
  if (!c) {
    return null;
  }
  const s = backendStore();
  guest = createGuest({
    // supabase-js's auth, seen through the part the guest uses.
    auth: c.auth as unknown as GuestAuth,
    storedUserId: () => storedUserId(s),
    hasStoredSession: () => hasStoredSession(s),
    schedule: (fn, ms) => {
      const t = setTimeout(fn, ms);
      return () => clearTimeout(t);
    },
    onForeground: callback => {
      const sub = AppState.addEventListener('change', state =>
        callback(state === 'active'),
      );
      return () => sub.remove();
    },
    onSignedIn: id => {
      log(`signed in as ${id}`);
      if (!configRead) {
        configRead = true;
        readRemoteConfig(c, s).then(config => {
          if (!config) {
            configRead = false; // read again at the next sign-in
          }
          log(
            config
              ? `config read (${Object.keys(config).length} keys)`
              : 'config not read',
          );
        });
      }
    },
    log,
  });
  return guest;
}

/** Once at launch: the guest sign-in in the background. Never throws, never waits. */
export function startBackend(): void {
  try {
    theGuest()?.start();
  } catch (e) {
    log(`not started (${String(e)})`);
  }
}

/** This phone's Supabase user id (a guest's or an account's), or null before the first sign-in. */
export function currentUserId(): string | null {
  try {
    return theGuest()?.currentUserId() ?? null;
  } catch {
    return null;
  }
}

/**
 * A fresh access token for our Edge Functions (`Authorization: Bearer …`),
 * or null (offline, not signed in yet, `-devBackend off`). Signs in or
 * refreshes when needed; never throws.
 */
export async function accessToken(): Promise<string | null> {
  try {
    return (await theGuest()?.accessToken()) ?? null;
  } catch {
    return null;
  }
}

/** Told when the user id changes (null: signed out). Returns an unsubscribe. */
export function onUserIdChange(
  listener: (id: string | null) => void,
): () => void {
  try {
    return theGuest()?.onUserIdChange(listener) ?? (() => {});
  } catch {
    return () => {};
  }
}

/** The `config` table's last good copy (empty before the first read). */
export function remoteConfig(): RemoteConfig {
  try {
    return cachedRemoteConfig(backendStore());
  } catch {
    return {};
  }
}

/**
 * The user of the session kept on the phone, read at once (no network): its
 * id, its login e-mail and whether it is a guest. Null without a session.
 * For the account service (src/account/supabaseBackend.ts).
 */
export function storedAuthUser(): {
  id: string;
  email: string | null;
  is_anonymous: boolean;
} | null {
  try {
    const raw = backendStore().getString(AUTH_STORAGE_KEY);
    const user = raw ? (JSON.parse(raw) as { user?: unknown }).user : null;
    if (!user || typeof user !== 'object') {
      return null;
    }
    const u = user as { id?: unknown; email?: unknown; is_anonymous?: unknown };
    return typeof u.id === 'string'
      ? {
          id: u.id,
          email: typeof u.email === 'string' && u.email ? u.email : null,
          is_anonymous: u.is_anonymous === true,
        }
      : null;
  } catch {
    return null;
  }
}
