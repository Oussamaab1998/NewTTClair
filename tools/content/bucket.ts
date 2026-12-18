/**
 * The content tools' access to the bucket `lessons` (docs/BACKEND_PLAN.md
 * §6.12 «Lessons for signed-in users only»). The bucket is readable by
 * signed-in users only, so the tools read it with the project's secret key,
 * as `content:upload` writes it:
 *
 *   .env.supabase.local, at the repo's root (git ignores it), one line:
 *   SUPABASE_SECRET_KEY=sb_secret_…   (or the legacy SUPABASE_SERVICE_ROLE_KEY)
 *
 * The key is never printed, logged or sent anywhere but the project's own
 * Storage address. Nobody reads that file but these functions.
 */
import fs from 'node:fs';
import path from 'node:path';

import { CONTENT_BASE_URL, CONTENT_BUCKET } from '../../src/config/content';
import { ManifestSchema, type Manifest } from '../../src/content/lessons/pack';
import { rel, ROOT } from '../exercise/files';

export const KEY_FILE = path.join(ROOT, '.env.supabase.local');
const KEY_NAMES = ['SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];

/** https://<ref>.supabase.co, from the address the app reads. */
export const PROJECT_URL = new URL(CONTENT_BASE_URL).origin;

/** Every object of the bucket, read past row-level security with the key. */
const READ_PREFIX = `${PROJECT_URL}/storage/v1/object/authenticated/${CONTENT_BUCKET}`;
if (!CONTENT_BASE_URL.startsWith(READ_PREFIX)) {
  throw new Error(`CONTENT_BASE_URL is not the bucket «${CONTENT_BUCKET}»`);
}

/** The key, read from the file; null (with the reason printed) when absent. Never printed. */
export function readSecretKey(): string | null {
  if (!fs.existsSync(KEY_FILE)) {
    console.error(
      `✗ No ${rel(KEY_FILE)}. Create it yourself (git ignores it), with one line:\n` +
        '    SUPABASE_SECRET_KEY=<the secret key from Supabase: Settings > API Keys>\n' +
        '  Never paste the key in a chat or a commit.',
    );
    return null;
  }
  for (const line of fs.readFileSync(KEY_FILE, 'utf8').split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && KEY_NAMES.includes(m[1]!)) {
      const value = m[2]!.replace(/^(['"])(.*)\1$/, '$2');
      if (value.length > 20) {
        return value;
      }
    }
  }
  console.error(
    `✗ ${rel(KEY_FILE)} has no ${KEY_NAMES.join(' or ')}=… line (or it is empty).`,
  );
  return null;
}

export const keyHeaders = (key: string): Record<string, string> => ({
  apikey: key,
  authorization: `Bearer ${key}`,
});

/**
 * The bucket's manifest, or null when there is none yet. Read past the CDN
 * (`?t=`: it keeps a private file about 15 minutes per key, the public one
 * about a minute). Throws on any other failure.
 */
export async function bucketManifest(key: string): Promise<Manifest | null> {
  const res = await fetch(`${READ_PREFIX}/manifest.json?t=${Date.now()}`, {
    cache: 'no-store',
    headers: keyHeaders(key),
  });
  if (res.status === 404) {
    return null;
  }
  if (res.status === 400) {
    // Storage says «not found» with a 400 and the real code in its body.
    const body = (await res.json().catch(() => null)) as {
      statusCode?: unknown;
      error?: unknown;
    } | null;
    if (body?.statusCode === '404' || body?.error === 'not_found') {
      return null;
    }
    throw new Error(
      `the bucket's manifest: HTTP 400 ${String(body?.error ?? '')} (is the key in ${rel(
        KEY_FILE,
      )} the project's secret key?)`,
    );
  }
  if (!res.ok) {
    throw new Error(`the bucket's manifest: HTTP ${res.status}`);
  }
  const m = ManifestSchema.safeParse(await res.json());
  if (!m.success) {
    throw new Error("the bucket's manifest is not one the app reads");
  }
  return m.data;
}
