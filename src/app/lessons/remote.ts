/**
 * Downloads a lesson package (docs/BACKEND_PLAN.md §6.10): the manifest
 * says which version is current and where it is; the package is fetched,
 * checked (`acceptLesson`) and kept (`LessonStore`). Plain `fetch`, no
 * library. Never throws: every failure is a reason the screen can show.
 */
import {
  ManifestSchema,
  type Manifest,
  type ManifestEntry,
} from '../../content/lessons/pack';
import { acceptLesson } from './accept';
import type { LessonStore } from './store';

export type FetchFailure = 'offline' | 'http' | 'invalid' | 'not_listed' | 'no_server';

export type DownloadResult =
  | { ok: true; version: string; bytes: number; fromNetwork: boolean }
  | { ok: false; reason: FetchFailure; detail?: string };

export interface RemoteOptions {
  /** `https://<project>.supabase.co/storage/v1/object/authenticated/lessons` (no trailing slash). */
  baseUrl: string;
  /**
   * The signed-in user's access token (the invisible guest's included), sent
   * as `Authorization: Bearer …`: the bucket is readable by signed-in users
   * only (§6.12 «Lessons for signed-in users only»). Null (no session: never
   * signed in, offline): no call is made, the reason is `offline`. Absent:
   * no token is sent (a `-devContentUrl` server).
   */
  token?: () => Promise<string | null>;
  /**
   * Restores the session after the server refused the token (expired,
   * ended on the server) and gives the new token, or null. One more try
   * follows with it.
   */
  refreshToken?: () => Promise<string | null>;
  /** The project's publishable key, sent as `apikey` with the token (public, not a secret). */
  apiKey?: string;
  /** Hosts allowed over https; `allowLocalHttp` adds http://localhost for debug builds. */
  allowedHosts: readonly string[];
  allowLocalHttp?: boolean;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: () => number;
}

const LOCAL = ['localhost', '127.0.0.1'];

/** The URL is allowed, or null (no call is made). */
export function checkContentUrl(
  url: string,
  o: Pick<RemoteOptions, 'allowedHosts' | 'allowLocalHttp'>,
): URL | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname;
  if (u.protocol === 'https:' && o.allowedHosts.includes(u.host)) {
    return u;
  }
  if (o.allowLocalHttp === true && u.protocol === 'http:' && LOCAL.includes(host)) {
    return u;
  }
  return null;
}

type Got =
  | { ok: true; json: unknown; bytes: number }
  | { ok: false; reason: FetchFailure; detail?: string };

/**
 * Storage answers a refused token with 400 (its body says 403), 401 or 403;
 * worth one more try with a restored session.
 */
const REFUSED = [400, 401, 403];

async function getOnce(url: string, o: RemoteOptions, token: string | null): Promise<Got> {
  const f = o.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), o.timeoutMs ?? 20000);
  const headers: Record<string, string> = {};
  if (token !== null) {
    headers.authorization = `Bearer ${token}`;
    if (o.apiKey) {
      headers.apikey = o.apiKey;
    }
  }
  try {
    const res = await f(url, { signal: controller.signal, cache: 'no-store', headers });
    if (!res.ok) {
      return { ok: false, reason: 'http', detail: String(res.status) };
    }
    const text = await res.text();
    try {
      return { ok: true, json: JSON.parse(text), bytes: text.length };
    } catch {
      return { ok: false, reason: 'invalid', detail: 'not JSON' };
    }
  } catch {
    return { ok: false, reason: 'offline' };
  } finally {
    clearTimeout(timer);
  }
}

/** A token from a source that may throw or give junk: a string, or null. */
async function tokenFrom(source: (() => Promise<string | null>) | undefined): Promise<string | null> {
  if (!source) {
    return null;
  }
  try {
    const t = await source();
    return typeof t === 'string' && t.length > 0 ? t : null;
  } catch {
    return null;
  }
}

async function getJson(url: string, o: RemoteOptions): Promise<Got> {
  if (!checkContentUrl(url, o)) {
    return { ok: false, reason: 'no_server' };
  }
  let token: string | null = null;
  if (o.token) {
    token = await tokenFrom(o.token);
    if (token === null) {
      // No session yet (first launch offline, Supabase unreachable): the
      // bucket would refuse the call, and the cause is the network.
      return { ok: false, reason: 'offline', detail: 'no_session' };
    }
  }
  const first = await getOnce(url, o, token);
  const refused =
    !first.ok && first.reason === 'http' && REFUSED.includes(Number(first.detail));
  if (!refused || token === null || !o.refreshToken) {
    return first;
  }
  const fresh = await tokenFrom(o.refreshToken);
  return fresh === null ? first : getOnce(url, o, fresh);
}

export async function fetchManifest(
  o: RemoteOptions,
): Promise<{ ok: true; manifest: Manifest } | { ok: false; reason: FetchFailure; detail?: string }> {
  // A private file is cached by the CDN per user for about 15 minutes: ask past it.
  const r = await getJson(`${o.baseUrl}/manifest.json?t=${(o.now ?? Date.now)()}`, o);
  if (!r.ok) {
    return r;
  }
  const m = ManifestSchema.safeParse(r.json);
  return m.success
    ? { ok: true, manifest: m.data }
    : { ok: false, reason: 'invalid', detail: 'manifest' };
}

/** Downloads, checks and keeps the package the manifest names. */
export async function downloadEntry(
  entry: ManifestEntry,
  store: LessonStore,
  o: RemoteOptions,
): Promise<DownloadResult> {
  const r = await getJson(`${o.baseUrl}/${entry.path}`, o);
  if (!r.ok) {
    return r;
  }
  const accepted = acceptLesson(r.json, entry.id);
  if (!accepted.ok) {
    return { ok: false, reason: 'invalid', detail: accepted.errors[0] ?? '' };
  }
  if (accepted.pack.version !== entry.version) {
    return { ok: false, reason: 'invalid', detail: 'version differs from the manifest' };
  }
  store.save(accepted.pack, r.bytes, (o.now ?? Date.now)());
  return { ok: true, version: entry.version, bytes: r.bytes, fromNetwork: true };
}

/**
 * The lesson of this exercise is on the phone, up to date when the network
 * allows: a kept package opens at once (`fresh` checks the manifest first);
 * a missing one is downloaded.
 */
export async function ensureLesson(
  exerciseId: string,
  store: LessonStore,
  o: RemoteOptions,
): Promise<DownloadResult> {
  const kept = store.versionOf(exerciseId);
  const m = await fetchManifest(o);
  if (!m.ok) {
    // Offline with a kept copy: the kept copy is good.
    return kept && store.get(exerciseId)
      ? { ok: true, version: kept, bytes: 0, fromNetwork: false }
      : m;
  }
  const entry = m.manifest.lessons.find(l => l.id === exerciseId);
  if (!entry) {
    return kept && store.get(exerciseId)
      ? { ok: true, version: kept, bytes: 0, fromNetwork: false }
      : { ok: false, reason: 'not_listed' };
  }
  if (kept === entry.version && store.get(exerciseId)) {
    return { ok: true, version: kept, bytes: 0, fromNetwork: false };
  }
  const d = await downloadEntry(entry, store, o);
  // A new version that fails keeps the old copy usable.
  if (!d.ok && kept && store.get(exerciseId)) {
    return { ok: true, version: kept, bytes: 0, fromNetwork: false };
  }
  return d;
}
