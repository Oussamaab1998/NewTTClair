/**
 * The invisible guest (docs/BACKEND_PLAN.md §2, §6.12): on the first launch
 * the phone signs in anonymously to Supabase, in the background. The student
 * sees nothing and never waits for it.
 *
 * - Never throws, never blocks: every failure (offline, Supabase down,
 *   anonymous sign-ins switched off) is retried later, with a growing wait,
 *   and again each time the app comes back to the front.
 * - Keeps the same user id across launches: the session is kept on the phone
 *   (authStorage.ts) and refreshed by supabase-js.
 * - **Never makes a second guest while a session is kept.** When a kept
 *   session cannot be refreshed because the network is down, supabase-js
 *   keeps it; we only retry. A new anonymous sign-in happens only when the
 *   phone holds no session at all (first launch, or supabase-js dropped it
 *   because the server refused it for good).
 *
 * Built on the small part of supabase-js it uses (`GuestAuth`), so the tests
 * need no network.
 */

/** The part of a Supabase session the guest needs. */
export interface GuestSession {
  access_token: string;
  user: { id: string };
}

type AuthAnswer = {
  data: { session: GuestSession | null };
  error: unknown;
};

/** The part of supabase-js's `auth` the guest uses. */
export interface GuestAuth {
  getSession(): Promise<AuthAnswer>;
  signInAnonymously(): Promise<AuthAnswer>;
  onAuthStateChange(
    callback: (event: string, session: GuestSession | null) => void,
  ): { data: { subscription: { unsubscribe(): void } } };
  startAutoRefresh(): Promise<void>;
  stopAutoRefresh(): Promise<void>;
}

export interface GuestDeps {
  auth: GuestAuth;
  /** The id of the session kept on the phone, read at once. */
  storedUserId(): string | null;
  /** Is any session kept on the phone (even expired)? */
  hasStoredSession(): boolean;
  /** Runs `fn` after `ms`; returns a cancel. */
  schedule(fn: () => void, ms: number): () => void;
  /** Calls back with true when the app comes to the front, false when it leaves. */
  onForeground(callback: (active: boolean) => void): () => void;
  /** Called once each time a signed-in session is (re)confirmed; e.g. read the config. */
  onSignedIn?(userId: string): void;
  /** Debug log (never the token). */
  log?(message: string): void;
}

/** Waits between two failed attempts: 5 s, 15 s, 1 min, 5 min, then every 15 min. */
export const RETRY_MS: readonly number[] = [
  5_000, 15_000, 60_000, 300_000, 900_000,
];

export interface Guest {
  /** Starts the background sign-in (idempotent). */
  start(): void;
  /** This phone's Supabase user id, or null before the first sign-in succeeded. */
  currentUserId(): string | null;
  /**
   * A fresh access token for our server (an Edge Function's
   * `Authorization: Bearer …`), or null when offline / not signed in yet.
   * Refreshes the session when it is close to expiry; never throws.
   */
  accessToken(): Promise<string | null>;
  /** Called with the new id when it changes (null: signed out). Returns an unsubscribe. */
  onUserIdChange(listener: (id: string | null) => void): () => void;
  /** Stops timers and listeners (tests). */
  stop(): void;
}

export function createGuest(deps: GuestDeps): Guest {
  const log = deps.log ?? (() => {});
  let userId: string | null = safe(() => deps.storedUserId(), null);
  let started = false;
  let inflight: Promise<GuestSession | null> | null = null;
  let failures = 0;
  let cancelRetry: (() => void) | null = null;
  const listeners = new Set<(id: string | null) => void>();
  const cleanups: (() => void)[] = [];

  const setUserId = (id: string | null) => {
    if (id === userId) {
      return;
    }
    userId = id;
    for (const l of listeners) {
      try {
        l(id);
      } catch {
        // A listener's failure is its own.
      }
    }
  };

  const retryLater = () => {
    if (!started || cancelRetry) {
      return;
    }
    const wait = RETRY_MS[Math.min(failures, RETRY_MS.length - 1)] ?? 900_000;
    failures += 1;
    log(`guest: retry in ${Math.round(wait / 1000)} s`);
    cancelRetry = deps.schedule(() => {
      cancelRetry = null;
      ensure();
    }, wait);
  };

  const confirmed = (session: GuestSession): GuestSession => {
    failures = 0;
    if (cancelRetry) {
      cancelRetry();
      cancelRetry = null;
    }
    setUserId(session.user.id);
    try {
      deps.onSignedIn?.(session.user.id);
    } catch {
      // Its own failure.
    }
    return session;
  };

  const attempt = async (): Promise<GuestSession | null> => {
    try {
      const kept = await deps.auth.getSession();
      if (kept.data.session) {
        return confirmed(kept.data.session);
      }
      if (deps.hasStoredSession()) {
        // A kept session that could not be refreshed (offline): keep it, retry.
        log('guest: kept session not refreshed, retry later');
        retryLater();
        return null;
      }
      const made = await deps.auth.signInAnonymously();
      if (made.data.session) {
        log('guest: new anonymous user');
        return confirmed(made.data.session);
      }
      log(`guest: sign-in failed (${describe(made.error)})`);
    } catch (e) {
      log(`guest: sign-in failed (${describe(e)})`);
    }
    retryLater();
    return null;
  };

  /** One attempt at a time; callers share it. */
  const ensure = (): Promise<GuestSession | null> => {
    inflight ??= attempt().finally(() => {
      inflight = null;
    });
    return inflight;
  };

  return {
    start() {
      if (started) {
        return;
      }
      started = true;
      try {
        const sub = deps.auth.onAuthStateChange((event, session) => {
          if (session) {
            setUserId(session.user.id);
          } else if (event === 'SIGNED_OUT') {
            setUserId(null);
            // Dropped by supabase-js (refused for good): a new guest, later.
            if (!deps.hasStoredSession()) {
              retryLater();
            }
          }
        });
        cleanups.push(() => sub.data.subscription.unsubscribe());
      } catch {
        // No listener: ids still come from each attempt.
      }
      try {
        cleanups.push(
          deps.onForeground(active => {
            // supabase-js's advice for apps: refresh only in the front.
            (active
              ? deps.auth.startAutoRefresh()
              : deps.auth.stopAutoRefresh()
            ).catch(() => {});
            if (active && !userId) {
              ensure();
            }
          }),
        );
      } catch {
        // No app-state events (tests).
      }
      deps.auth.startAutoRefresh().catch(() => {});
      ensure();
    },
    currentUserId: () => userId,
    async accessToken() {
      try {
        const session = await ensure();
        return session?.access_token ?? null;
      } catch {
        return null;
      }
    },
    onUserIdChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    stop() {
      started = false;
      cancelRetry?.();
      cancelRetry = null;
      for (const c of cleanups.splice(0)) {
        try {
          c();
        } catch {
          // ignore
        }
      }
      deps.auth.stopAutoRefresh().catch(() => {});
    },
  };
}

function safe<T>(fn: () => T, fallback: T): T {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

/** A short reason for the debug log (never a token). */
function describe(e: unknown): string {
  if (e && typeof e === 'object') {
    const o = e as { name?: unknown; status?: unknown; code?: unknown };
    return [o.name, o.status, o.code]
      .filter(v => typeof v === 'string' || typeof v === 'number')
      .join(' ');
  }
  return e === null || e === undefined ? 'no session' : typeof e;
}
