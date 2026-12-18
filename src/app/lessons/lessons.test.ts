/**
 * Downloaded lessons (docs/BACKEND_PLAN.md §6.10): the phone keeps only a
 * checked package, the lookups read it first, and every failure of the
 * download leaves the app usable.
 */
import { createHash } from 'node:crypto';

import { bundledNotes, notesFor } from '../../ai/packs/notes';
import { HELP_SOURCES, helpFor } from '../../content/help/help';
import { setLessonSource } from '../../content/lessons/downloaded';
import {
  LESSON_PACK_FORMAT,
  type LessonPack,
  type Manifest,
} from '../../content/lessons/pack';
import { tripFileFor } from '../../hybrid/tour/tour';
import { memoryStore, type KeyValueStore } from '../../storage/kv';
import { isPaperFile } from '../../content/paperOnly';
import {
  CATALOG,
  entry as catalogEntry,
  lessonInApp,
  paperOfEntry,
} from '../exercises';
import { acceptLesson } from './accept';
import { checkContentUrl, ensureLesson, type RemoteOptions } from './remote';
import { createLessonStore } from './store';

const ID = 'bac2026c-ex2';
const exercise = require('../../content/exercises/bac2026c-ex2.json') as {
  contentVersion: string;
  title?: unknown;
};
const misconceptions =
  require('../../content/exercises/bac2026c-ex2.misconceptions.json') as unknown;
const trips = require('../../content/trips.bac2026c-ex2.json') as unknown;

function packWith(over: Partial<Omit<LessonPack, 'version'>> = {}): LessonPack {
  const body = {
    format: LESSON_PACK_FORMAT,
    id: ID,
    contentVersion: exercise.contentVersion,
    exercise,
    misconceptions,
    help: HELP_SOURCES[ID] ?? null,
    trips,
    notes: (bundledNotes(ID) as LessonPack['notes'] | undefined) ?? null,
    ...over,
  } as const;
  const version = createHash('sha256')
    .update(JSON.stringify(body))
    .digest('hex')
    .slice(0, 16);
  return { ...body, version };
}

const BASE = 'https://demo.supabase.co/storage/v1/object/authenticated/lessons';

function stores() {
  const instances = new Map<string, KeyValueStore>();
  const content = memoryStore();
  const open = (id: string) => {
    let s = instances.get(id);
    if (!s) {
      s = memoryStore();
      instances.set(id, s);
    }
    return s;
  };
  return { content, open, instances, store: createLessonStore(content, open) };
}

/**
 * A fake server: path → JSON (or a status), the paths it was asked for and
 * the headers sent. `refuse`: tokens it answers as Storage answers a refused
 * token (HTTP 400, its body says 403).
 */
function server(
  files: Record<string, unknown>,
  down = false,
  refuse: readonly string[] = [],
) {
  const asked: string[] = [];
  const headers: Record<string, string>[] = [];
  const fetchImpl = (async (url: string, init?: { headers?: Record<string, string> }) => {
    asked.push(url.replace(BASE, ''));
    headers.push({ ...(init?.headers ?? {}) });
    if (down) {
      throw new TypeError('Network request failed');
    }
    const auth = init?.headers?.authorization ?? '';
    if (refuse.some(t => auth === `Bearer ${t}`)) {
      return {
        ok: false,
        status: 400,
        text: async () =>
          '{"statusCode":"403","error":"Unauthorized","message":"exp claim timestamp check failed"}',
      };
    }
    const body = files[url.replace(`${BASE}/`, '').split('?')[0]!];
    if (body === undefined) {
      return { ok: false, status: 404, text: async () => '' };
    }
    return { ok: true, status: 200, text: async () => JSON.stringify(body) };
  }) as unknown as typeof fetch;
  return { fetchImpl, asked, headers };
}

const options = (fetchImpl: typeof fetch): RemoteOptions => ({
  baseUrl: BASE,
  allowedHosts: ['demo.supabase.co'],
  fetchImpl,
  now: () => 1_760_000_000_000,
});

function manifestOf(...packs: LessonPack[]): Manifest {
  return {
    format: LESSON_PACK_FORMAT,
    createdAt: '2026-12-17T10:00:00.000Z',
    lessons: packs.map(p => ({
      id: p.id,
      version: p.version,
      contentVersion: p.contentVersion,
      path: `lessons/${p.id}/${p.version}.json`,
      bytes: 1000,
    })),
  };
}

afterEach(() => setLessonSource(() => null));

describe('acceptLesson', () => {
  it('keeps a package built from the app’s own files', () => {
    const r = acceptLesson(JSON.parse(JSON.stringify(packWith())), ID);
    expect(r.ok).toBe(true);
  });

  it('refuses another exercise’s package, a broken exercise and bad help', () => {
    expect(acceptLesson(packWith(), 'bac2026c-ex4').ok).toBe(false);
    expect(
      acceptLesson(packWith({ exercise: { ...exercise, parts: 'x' } }), ID).ok,
    ).toBe(false);
    expect(acceptLesson(packWith({ help: { exerciseId: ID } }), ID).ok).toBe(
      false,
    );
    expect(
      acceptLesson(packWith({ contentVersion: 'other' }), ID),
    ).toMatchObject({ ok: false });
    expect(acceptLesson({ format: 2 }, ID).ok).toBe(false);
  });
});

describe('the lesson store', () => {
  it('keeps a package and shows it only after publish', () => {
    const { store } = stores();
    const p = packWith();
    expect(store.get(ID)).toBeNull();
    store.save(p, 10, 1);
    expect(store.versionOf(ID)).toBe(p.version);
    expect(store.get(ID)).toBeNull(); // not under an open lesson
    store.publish();
    expect(store.get(ID)?.version).toBe(p.version);
  });

  it('reads the index once and never opens instances for other exercises', () => {
    const s = stores();
    s.store.save(packWith(), 10, 1);
    const again = createLessonStore(s.content, s.open);
    expect(again.get('bac2026c-ex4')).toBeNull();
    expect([...s.instances.keys()]).toEqual([`tteclair-lesson-${ID}`]);
    expect(again.get(ID)?.id).toBe(ID);
  });

  it('shrinks the lesson file after saving and removing (MMKV keeps room for 8 more)', () => {
    let trims = 0;
    const kv = memoryStore();
    const store = createLessonStore(memoryStore(), () => ({
      ...kv,
      trim: () => {
        trims++;
      },
    }));
    store.save(packWith(), 10, 1);
    expect(trims).toBe(1);
    store.remove(ID);
    expect(trims).toBe(2);
  });

  it('treats damaged data as no package', () => {
    const s = stores();
    s.store.save(packWith(), 10, 1);
    s.open(`tteclair-lesson-${ID}`).set('pack', '{oops');
    expect(createLessonStore(s.content, s.open).get(ID)).toBeNull();
    s.content.set('lessons.index.v1', 'not json');
    expect(createLessonStore(s.content, s.open).ids()).toEqual([]);
  });
});

describe('the download', () => {
  it('only calls allowed https hosts (http only on localhost in debug)', () => {
    const o = { allowedHosts: ['demo.supabase.co'] };
    expect(checkContentUrl(`${BASE}/manifest.json`, o)).not.toBeNull();
    expect(checkContentUrl('http://demo.supabase.co/x', o)).toBeNull();
    expect(checkContentUrl('https://evil.example/x', o)).toBeNull();
    expect(checkContentUrl('http://localhost:8765/x', o)).toBeNull();
    expect(
      checkContentUrl('http://localhost:8765/x', {
        ...o,
        allowLocalHttp: true,
      }),
    ).not.toBeNull();
  });

  it('downloads, checks and keeps the version the manifest names', async () => {
    const { store } = stores();
    const p = packWith();
    const srv = server({
      'manifest.json': manifestOf(p),
      [`lessons/${ID}/${p.version}.json`]: p,
    });
    const r = await ensureLesson(ID, store, options(srv.fetchImpl));
    expect(r).toMatchObject({
      ok: true,
      version: p.version,
      fromNetwork: true,
    });
    store.publish();
    expect(store.get(ID)?.version).toBe(p.version);
    // Up to date: only the manifest is asked again.
    const again = await ensureLesson(ID, store, options(srv.fetchImpl));
    expect(again).toMatchObject({ ok: true, fromNetwork: false });
    expect(srv.asked.filter(a => a.includes('/lessons/'))).toHaveLength(1);
  });

  it('opens the kept copy offline, and says offline when there is none', async () => {
    const { store } = stores();
    const p = packWith();
    const down = server({}, true);
    expect(await ensureLesson(ID, store, options(down.fetchImpl))).toEqual({
      ok: false,
      reason: 'offline',
    });
    store.save(p, 10, 1);
    expect(
      await ensureLesson(ID, store, options(down.fetchImpl)),
    ).toMatchObject({
      ok: true,
      fromNetwork: false,
    });
  });

  it('never keeps a package that fails the check, and keeps the old one', async () => {
    const { store } = stores();
    const good = packWith();
    store.save(good, 10, 1);
    store.publish();
    const bad = { ...packWith({ contentVersion: 'v-new' }) };
    const srv = server({
      'manifest.json': manifestOf(bad),
      [`lessons/${ID}/${bad.version}.json`]: bad,
    });
    const r = await ensureLesson(ID, store, options(srv.fetchImpl));
    expect(r).toMatchObject({ ok: true, version: good.version });
    expect(store.versionOf(ID)).toBe(good.version);
  });

  it('says not listed for an exercise the manifest does not have', async () => {
    const { store } = stores();
    const srv = server({ 'manifest.json': manifestOf() });
    expect(await ensureLesson(ID, store, options(srv.fetchImpl))).toEqual({
      ok: false,
      reason: 'not_listed',
    });
  });

  it('makes no call at all without a content address', async () => {
    const { store } = stores();
    const srv = server({});
    const r = await ensureLesson(ID, store, {
      ...options(srv.fetchImpl),
      baseUrl: '',
    });
    expect(r).toMatchObject({ ok: false, reason: 'no_server' });
    expect(srv.asked).toEqual([]);
  });
});

describe('lessons for signed-in users only (§6.12)', () => {
  const files = (p: LessonPack) => ({
    'manifest.json': manifestOf(p),
    [`lessons/${ID}/${p.version}.json`]: p,
  });
  const signedIn = (
    fetchImpl: typeof fetch,
    over: Partial<RemoteOptions> = {},
  ): RemoteOptions => ({
    ...options(fetchImpl),
    token: async () => 'tok-1',
    apiKey: 'sb_publishable_demo',
    ...over,
  });

  it('sends the token and the publishable key on every request, the manifest past the CDN', async () => {
    const { store } = stores();
    const p = packWith();
    const srv = server(files(p));
    const r = await ensureLesson(ID, store, signedIn(srv.fetchImpl));
    expect(r).toMatchObject({ ok: true, fromNetwork: true });
    expect(srv.asked).toEqual([
      '/manifest.json?t=1760000000000',
      `/lessons/${ID}/${p.version}.json`,
    ]);
    for (const h of srv.headers) {
      expect(h).toEqual({ authorization: 'Bearer tok-1', apikey: 'sb_publishable_demo' });
    }
  });

  it('makes no call without a session, and opens a kept copy instead', async () => {
    const { store } = stores();
    const p = packWith();
    const srv = server(files(p));
    const noSession = signedIn(srv.fetchImpl, { token: async () => null });
    expect(await ensureLesson(ID, store, noSession)).toEqual({
      ok: false,
      reason: 'offline',
      detail: 'no_session',
    });
    expect(srv.asked).toEqual([]);
    store.save(p, 10, 1);
    expect(await ensureLesson(ID, store, noSession)).toMatchObject({
      ok: true,
      fromNetwork: false,
    });
    // A token source that throws is no session, never a crash.
    const throwing = signedIn(srv.fetchImpl, {
      token: async () => {
        throw new Error('broken');
      },
    });
    expect(await ensureLesson(ID, stores().store, throwing)).toMatchObject({
      ok: false,
      reason: 'offline',
    });
  });

  it('restores the session once when the token is refused, then downloads', async () => {
    const { store } = stores();
    const p = packWith();
    const srv = server(files(p), false, ['old']);
    let restored = 0;
    const r = await ensureLesson(
      ID,
      store,
      signedIn(srv.fetchImpl, {
        token: async () => (restored > 0 ? 'new' : 'old'),
        refreshToken: async () => {
          restored += 1;
          return 'new';
        },
      }),
    );
    expect(r).toMatchObject({ ok: true, version: p.version, fromNetwork: true });
    expect(restored).toBe(1);
    expect(srv.headers.map(h => h.authorization)).toEqual([
      'Bearer old',
      'Bearer new',
      'Bearer new',
    ]);
  });

  it('tries only once more when the restored token is refused too, and never crashes', async () => {
    const { store } = stores();
    const srv = server(files(packWith()), false, ['old', 'still-bad']);
    let restored = 0;
    const r = await ensureLesson(
      ID,
      store,
      signedIn(srv.fetchImpl, {
        token: async () => 'old',
        refreshToken: async () => {
          restored += 1;
          return 'still-bad';
        },
      }),
    );
    expect(r).toEqual({ ok: false, reason: 'http', detail: '400' });
    expect(restored).toBe(1);
    expect(srv.asked).toHaveLength(2);
  });

  it('gives the first refusal when the session cannot be restored (offline)', async () => {
    const { store } = stores();
    const srv = server(files(packWith()), false, ['old']);
    const r = await ensureLesson(
      ID,
      store,
      signedIn(srv.fetchImpl, {
        token: async () => 'old',
        refreshToken: async () => {
          throw new Error('offline');
        },
      }),
    );
    expect(r).toEqual({ ok: false, reason: 'http', detail: '400' });
    expect(srv.asked).toHaveLength(1);
  });

  it('does not restore the session for a missing file', async () => {
    const { store } = stores();
    const srv = server({});
    let restored = 0;
    const r = await ensureLesson(
      ID,
      store,
      signedIn(srv.fetchImpl, {
        refreshToken: async () => {
          restored += 1;
          return 'new';
        },
      }),
    );
    expect(r).toEqual({ ok: false, reason: 'http', detail: '404' });
    expect(restored).toBe(0);
  });

  it('sends no token to a server with no token source (-devContentUrl)', async () => {
    const { store } = stores();
    const srv = server(files(packWith()));
    await ensureLesson(ID, store, { ...options(srv.fetchImpl), apiKey: 'sb_publishable_demo' });
    expect(srv.headers.every(h => Object.keys(h).length === 0)).toBe(true);
  });

  it("the app's options read the bucket with the user's token, and no session is no crash", async () => {
    const { contentOptions } = require('./appLessons') as typeof import('./appLessons');
    const o = contentOptions();
    expect(o.baseUrl).toMatch(/\/storage\/v1\/object\/authenticated\/lessons$/);
    expect(o.apiKey).toMatch(/^sb_publishable_/);
    // Jest has no Supabase client (jest.setup.ts): no token, no throw.
    await expect(o.token?.()).resolves.toBeNull();
    await expect(o.refreshToken?.()).resolves.toBeNull();
  });
});

describe('the lookups read a downloaded package first', () => {
  it('catalogue, help, maps and notes', () => {
    const entry = CATALOG.find(e => e.id === ID);
    const bundled = entry?.result;
    expect(bundled?.ok).toBe(true);
    const help = HELP_SOURCES[ID] as { exerciseId: string } & Record<
      string,
      unknown
    >;
    const p = packWith({
      exercise: {
        ...exercise,
        contentVersion: `${exercise.contentVersion}-dl`,
      },
      contentVersion: `${exercise.contentVersion}-dl`,
      help,
      notes: {},
    });
    expect(acceptLesson(p, ID).ok).toBe(true);
    setLessonSource(id => (id === ID ? p : null));
    const r = entry?.result;
    expect(r?.ok && r.loaded.exercise.contentVersion).toBe(
      `${exercise.contentVersion}-dl`,
    );
    expect(helpFor(ID)?.exerciseId).toBe(ID);
    expect(tripFileFor(ID)?.exerciseId).toBe(ID);
    expect(notesFor(ID)).toEqual({});
    // Back to the app's own files.
    setLessonSource(() => null);
    const back = entry?.result;
    expect(back?.ok && back.loaded.exercise.contentVersion).toBe(
      exercise.contentVersion,
    );
    expect(notesFor(ID)).toBe(bundledNotes(ID));
  });
});

describe('a release build carries only the paper (§6.11)', () => {
  const paperFile =
    require('../../content/papers/bac2026c-ex2.json') as unknown;
  const paperOnly = () =>
    catalogEntry(
      ID,
      () => paperFile,
      () => {
        throw new Error('a paper-only build has no misconceptions to read');
      },
    );

  it('the card and the paper screen read the paper; the lesson needs the download', () => {
    expect(isPaperFile(paperFile)).toBe(true);
    const e = paperOnly();
    expect(lessonInApp(e)).toBe(false);
    expect(e.result.ok).toBe(false);
    const paper = paperOfEntry(e);
    expect(paper?.id).toBe(ID);
    expect(paper?.paper?.parts.length).toBeGreaterThan(0);
    // The app's own entry has the lesson, and the same paper.
    const own = CATALOG.find(x => x.id === ID);
    expect(own && lessonInApp(own)).toBe(true);
    expect(own && paperOfEntry(own)).toEqual(paper);
  });

  it('once downloaded, the lesson comes from the package', () => {
    const e = paperOnly();
    const p = packWith();
    setLessonSource(id => (id === ID ? p : null));
    expect(e.result.ok).toBe(true);
    expect(paperOfEntry(e)?.id).toBe(ID);
    setLessonSource(() => null);
    expect(e.result.ok).toBe(false);
  });

  it('a broken paper file shows no card, and never throws', () => {
    const e = catalogEntry(
      ID,
      () => ({ paperOnly: 1 }),
      () => [],
    );
    expect(lessonInApp(e)).toBe(false);
    expect(paperOfEntry(e)).toBeNull();
  });
});
