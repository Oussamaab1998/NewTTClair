import { memoryStore } from '../storage/kv';
import {
  AUTH_STORAGE_KEY,
  authStorage,
  hasStoredSession,
  storedUserId,
} from './authStorage';
import {
  createGuest,
  RETRY_MS,
  type GuestAuth,
  type GuestDeps,
  type GuestSession,
} from './guest';
import { cachedRemoteConfig, readRemoteConfig } from './remoteConfig';

const session = (id: string, token = `tok-${id}`): GuestSession => ({
  access_token: token,
  user: { id },
});

/** A fake supabase-js auth that keeps its session in `store`, as the real one does. */
function fakeAuth(
  store: ReturnType<typeof memoryStore>,
  opts: { online: () => boolean; anonymousOn?: () => boolean },
) {
  let next = 1;
  const calls = { getSession: 0, signInAnonymously: 0 };
  let listener: ((e: string, s: GuestSession | null) => void) | null = null;
  const read = (): GuestSession | null => {
    const raw = store.getString(AUTH_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as GuestSession) : null;
  };
  const auth: GuestAuth = {
    async getSession() {
      calls.getSession += 1;
      const kept = read();
      // An expired session cannot be refreshed offline: kept, but not given.
      if (kept && kept.access_token.endsWith('-expired') && !opts.online()) {
        return {
          data: { session: null },
          error: { name: 'AuthRetryableFetchError' },
        };
      }
      return { data: { session: kept }, error: null };
    },
    async signInAnonymously() {
      calls.signInAnonymously += 1;
      if (!opts.online()) {
        throw new TypeError('Network request failed');
      }
      if (opts.anonymousOn && !opts.anonymousOn()) {
        return {
          data: { session: null },
          error: { name: 'AuthApiError', status: 422 },
        };
      }
      const s = session(`user-${next++}`);
      store.set(AUTH_STORAGE_KEY, JSON.stringify(s));
      listener?.('SIGNED_IN', s);
      return { data: { session: s }, error: null };
    },
    onAuthStateChange(cb) {
      listener = cb;
      return {
        data: { subscription: { unsubscribe: () => (listener = null) } },
      };
    },
    startAutoRefresh: async () => {},
    stopAutoRefresh: async () => {},
  };
  return {
    auth,
    calls,
    emit: (e: string, s: GuestSession | null) => listener?.(e, s),
  };
}

/** Manual timers and app-state, so tests decide when a retry runs. */
function harness(opts: { online: () => boolean; anonymousOn?: () => boolean }) {
  const store = memoryStore();
  const fake = fakeAuth(store, opts);
  const timers: { fn: () => void; ms: number }[] = [];
  let foreground: ((active: boolean) => void) | null = null;
  const signedIn: string[] = [];
  const deps: GuestDeps = {
    auth: fake.auth,
    storedUserId: () => storedUserId(store),
    hasStoredSession: () => hasStoredSession(store),
    schedule: (fn, ms) => {
      const t = { fn, ms };
      timers.push(t);
      return () => {
        const i = timers.indexOf(t);
        if (i >= 0) {
          timers.splice(i, 1);
        }
      };
    },
    onForeground: cb => {
      foreground = cb;
      return () => (foreground = null);
    },
    onSignedIn: id => signedIn.push(id),
  };
  const runTimer = async () => {
    const t = timers.shift();
    t?.fn();
    await flush();
    return t?.ms;
  };
  return {
    store,
    fake,
    timers,
    deps,
    signedIn,
    runTimer,
    toForeground: async () => {
      foreground?.(true);
      await flush();
    },
  };
}

const flush = async () => {
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
};

describe('the invisible guest', () => {
  it('signs in anonymously on the first launch, in the background', async () => {
    const h = harness({ online: () => true });
    const guest = createGuest(h.deps);
    expect(guest.currentUserId()).toBeNull();
    guest.start(); // returns at once
    await flush();
    expect(guest.currentUserId()).toBe('user-1');
    expect(h.fake.calls.signInAnonymously).toBe(1);
    expect(h.signedIn).toEqual(['user-1']);
    expect(h.timers).toHaveLength(0);
    guest.stop();
  });

  it('keeps the same id on the next launch, known before any network call', async () => {
    const h = harness({ online: () => true });
    const first = createGuest(h.deps);
    first.start();
    await flush();
    first.stop();

    const second = createGuest(h.deps); // same phone store
    expect(second.currentUserId()).toBe('user-1'); // synchronous, from the store
    second.start();
    await flush();
    expect(second.currentUserId()).toBe('user-1');
    expect(h.fake.calls.signInAnonymously).toBe(1); // no second guest
    second.stop();
  });

  it('offline on the first launch: no throw, no id, retries later with a growing wait', async () => {
    let online = false;
    const h = harness({ online: () => online });
    const guest = createGuest(h.deps);
    expect(() => guest.start()).not.toThrow();
    await flush();
    expect(guest.currentUserId()).toBeNull();
    expect(h.timers.map(t => t.ms)).toEqual([RETRY_MS[0]]);
    expect(await h.runTimer()).toBe(RETRY_MS[0]);
    expect(h.timers.map(t => t.ms)).toEqual([RETRY_MS[1]]);
    online = true;
    await h.runTimer();
    expect(guest.currentUserId()).toBe('user-1');
    expect(h.timers).toHaveLength(0);
    guest.stop();
  });

  it('the wait never goes past the last step', async () => {
    const h = harness({ online: () => false });
    const guest = createGuest(h.deps);
    guest.start();
    await flush();
    const waits: (number | undefined)[] = [];
    for (let i = 0; i < RETRY_MS.length + 2; i++) {
      waits.push(await h.runTimer());
    }
    expect(waits.slice(-3)).toEqual([900_000, 900_000, 900_000]);
    expect(h.timers).toHaveLength(1); // only one retry pending at a time
    guest.stop();
    expect(h.timers).toHaveLength(0);
  });

  it('coming back to the front tries again at once', async () => {
    let online = false;
    const h = harness({ online: () => online });
    const guest = createGuest(h.deps);
    guest.start();
    await flush();
    online = true;
    await h.toForeground();
    expect(guest.currentUserId()).toBe('user-1');
    expect(h.timers).toHaveLength(0); // the pending retry was dropped
    guest.stop();
  });

  it('anonymous sign-ins switched off on the server: no throw, retried later', async () => {
    let on = false;
    const h = harness({ online: () => true, anonymousOn: () => on });
    const guest = createGuest(h.deps);
    guest.start();
    await flush();
    expect(guest.currentUserId()).toBeNull();
    on = true;
    await h.runTimer();
    expect(guest.currentUserId()).toBe('user-1');
    guest.stop();
  });

  it('never makes a second guest while a kept session cannot be refreshed offline', async () => {
    let online = false;
    const h = harness({ online: () => online });
    h.store.set(
      AUTH_STORAGE_KEY,
      JSON.stringify(session('kept', 'tok-expired')),
    );
    const guest = createGuest(h.deps);
    expect(guest.currentUserId()).toBe('kept');
    guest.start();
    await flush();
    expect(await guest.accessToken()).toBeNull();
    expect(h.fake.calls.signInAnonymously).toBe(0);
    expect(guest.currentUserId()).toBe('kept');
    // Back online: the kept session is refreshed (here: given as it is).
    online = true;
    h.store.set(AUTH_STORAGE_KEY, JSON.stringify(session('kept', 'tok-fresh')));
    await h.runTimer();
    expect(await guest.accessToken()).toBe('tok-fresh');
    expect(h.fake.calls.signInAnonymously).toBe(0);
    guest.stop();
  });

  it('accessToken: the session token, signing in first when needed; null offline', async () => {
    let online = false;
    const h = harness({ online: () => online });
    const guest = createGuest(h.deps);
    expect(await guest.accessToken()).toBeNull(); // before start, offline
    online = true;
    expect(await guest.accessToken()).toBe('tok-user-1'); // signs in on demand
    expect(await guest.accessToken()).toBe('tok-user-1'); // same guest
    // One failed try offline, one made the guest; none after.
    expect(h.fake.calls.signInAnonymously).toBe(2);
  });

  it('two callers at once share one attempt', async () => {
    const h = harness({ online: () => true });
    const guest = createGuest(h.deps);
    const [a, b] = await Promise.all([
      guest.accessToken(),
      guest.accessToken(),
    ]);
    expect(a).toBe('tok-user-1');
    expect(b).toBe('tok-user-1');
    expect(h.fake.calls.signInAnonymously).toBe(1);
  });

  it('tells listeners when the id changes; a session dropped for good makes a new guest later', async () => {
    const h = harness({ online: () => true });
    const guest = createGuest(h.deps);
    const seen: (string | null)[] = [];
    guest.onUserIdChange(id => seen.push(id));
    guest.start();
    await flush();
    // supabase-js drops a session the server refused for good, then says so.
    h.store.remove(AUTH_STORAGE_KEY);
    h.fake.emit('SIGNED_OUT', null);
    expect(guest.currentUserId()).toBeNull();
    await h.runTimer();
    expect(guest.currentUserId()).toBe('user-2');
    expect(seen).toEqual(['user-1', null, 'user-2']);
    guest.stop();
  });

  it('a failing auth library never throws out of the guest', async () => {
    const h = harness({ online: () => true });
    const broken: GuestAuth = {
      ...h.fake.auth,
      getSession: () => Promise.reject(new Error('boom')),
      onAuthStateChange: () => {
        throw new Error('boom');
      },
      startAutoRefresh: () => Promise.reject(new Error('boom')),
    };
    const guest = createGuest({
      ...h.deps,
      auth: broken,
      storedUserId: () => {
        throw new Error('boom');
      },
    });
    expect(() => guest.start()).not.toThrow();
    await flush();
    expect(guest.currentUserId()).toBeNull();
    expect(await guest.accessToken()).toBeNull();
    guest.stop();
  });
});

describe('the session store', () => {
  it('keeps what supabase-js gives it, and reads the user id at once', () => {
    const store = memoryStore();
    const s = authStorage(store);
    expect(s.getItem(AUTH_STORAGE_KEY)).toBeNull();
    expect(hasStoredSession(store)).toBe(false);
    s.setItem(AUTH_STORAGE_KEY, JSON.stringify(session('abc')));
    expect(storedUserId(store)).toBe('abc');
    expect(hasStoredSession(store)).toBe(true);
    s.removeItem(AUTH_STORAGE_KEY);
    expect(storedUserId(store)).toBeNull();
  });

  it('a damaged record gives no id, without throwing', () => {
    const store = memoryStore();
    store.set(AUTH_STORAGE_KEY, '{not json');
    expect(storedUserId(store)).toBeNull();
    store.set(AUTH_STORAGE_KEY, JSON.stringify({ user: { id: 7 } }));
    expect(storedUserId(store)).toBeNull();
  });
});

describe('the config table', () => {
  const reader = (
    answer: () => Promise<{
      data: { key: unknown; value: unknown }[] | null;
      error: unknown;
    }>,
  ) => ({
    from: () => ({ select: answer }),
  });

  it('keeps the rows read as one object', async () => {
    const store = memoryStore();
    const config = await readRemoteConfig(
      reader(async () => ({
        data: [
          { key: 'min_app_version', value: '0.0.0' },
          { key: 'flag', value: { on: true } },
          { key: 3, value: 'ignored' },
        ],
        error: null,
      })),
      store,
    );
    expect(config).toEqual({ min_app_version: '0.0.0', flag: { on: true } });
    expect(cachedRemoteConfig(store)).toEqual(config);
  });

  it('a failed read keeps the last good copy and never throws', async () => {
    const store = memoryStore();
    await readRemoteConfig(
      reader(async () => ({ data: [{ key: 'a', value: 1 }], error: null })),
      store,
    );
    expect(
      await readRemoteConfig(
        reader(async () => ({ data: null, error: { code: '42501' } })),
        store,
      ),
    ).toBeNull();
    expect(
      await readRemoteConfig(
        reader(() => Promise.reject(new TypeError('Network request failed'))),
        store,
      ),
    ).toBeNull();
    expect(cachedRemoteConfig(store)).toEqual({ a: 1 });
  });

  it('nothing read yet: an empty config', () => {
    expect(cachedRemoteConfig(memoryStore())).toEqual({});
  });
});
