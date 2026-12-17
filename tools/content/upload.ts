/**
 * `npm run content:upload [-- --dry-run] [-- --allow-removal]`
 * (docs/BACKEND_PLAN.md §6.12 «Every class»): sends build/content (written by
 * `npm run content:pack`) to the public bucket `lessons` of the Supabase
 * project in src/config/content.ts. The lesson files first, `manifest.json`
 * last, so a phone never reads a manifest whose file is missing.
 *
 * Only what changed is sent: a lesson's path holds its version (a hash of its
 * content), so a lesson the bucket's manifest already lists at that version
 * is already there.
 *
 * The key: the project's secret key (Settings > API Keys: a `sb_secret_…`
 * key, or the legacy `service_role` key), on one line of `.env.supabase.local`
 * at the repo's root, a file git ignores and the owner writes himself:
 *
 *   SUPABASE_SECRET_KEY=sb_secret_…
 *
 * The script never prints, logs or sends the key anywhere but the project's
 * own Storage address. `--dry-run` reads no key and sends nothing.
 *
 * It refuses a manifest that would drop lessons the bucket lists (a partial
 * `content:pack -- <id>`), unless `--allow-removal`. Old lesson files are
 * never deleted (a phone may still be reading one).
 */
import fs from 'node:fs';
import path from 'node:path';

import { CONTENT_BASE_URL } from '../../src/config/content';
import {
  LessonPackSchema,
  ManifestSchema,
  type Manifest,
} from '../../src/content/lessons/pack';
import { rel, ROOT } from '../exercise/files';
import { OUT, versionOf } from './pack';

const KEY_FILE = path.join(ROOT, '.env.supabase.local');
const KEY_NAMES = ['SUPABASE_SECRET_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];
const BUCKET = 'lessons';
/** Lesson files never change at a path (the path holds the version). */
const LESSON_CACHE = 'max-age=31536000';
/** The manifest changes at each upload: phones see it within a minute. */
const MANIFEST_CACHE = 'max-age=60';
const PARALLEL = 6;

/** https://<ref>.supabase.co, from the public bucket address the app reads. */
const PROJECT_URL = new URL(CONTENT_BASE_URL).origin;
const PUBLIC_PREFIX = `/storage/v1/object/public/${BUCKET}`;
if (!new URL(CONTENT_BASE_URL).pathname.startsWith(PUBLIC_PREFIX)) {
  throw new Error(`CONTENT_BASE_URL is not the public bucket «${BUCKET}»`);
}

/** The key, read from the file; null (with the reason printed) when absent. Never printed. */
function readKey(): string | null {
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

/** The bucket's manifest, or an empty one when there is none yet. */
async function remoteManifest(): Promise<Manifest | null> {
  // Past Supabase's CDN cache (it keeps the manifest about a minute after an upload).
  const res = await fetch(`${CONTENT_BASE_URL}/manifest.json?t=${Date.now()}`, {
    cache: 'no-store',
  });
  if (res.status === 400 || res.status === 404) {
    return null;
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

/** The local manifest, after checking every file it names is there and is what it says. */
function localManifest(): Manifest {
  const file = path.join(OUT, 'manifest.json');
  if (!fs.existsSync(file)) {
    throw new Error(`no ${rel(file)}: run npm run content:pack first`);
  }
  const m = ManifestSchema.parse(JSON.parse(fs.readFileSync(file, 'utf8')));
  for (const l of m.lessons) {
    const p = path.join(OUT, l.path);
    if (!fs.existsSync(p)) {
      throw new Error(`${rel(p)} is missing: run npm run content:pack again`);
    }
    const text = fs.readFileSync(p, 'utf8');
    const raw = JSON.parse(text) as Record<string, unknown>;
    const pack = LessonPackSchema.parse(raw);
    // The hash is of the file as written (zod's output reorders keys).
    const { version, ...body } = raw;
    if (
      pack.id !== l.id ||
      version !== l.version ||
      versionOf(body as Parameters<typeof versionOf>[0]) !== version ||
      Buffer.byteLength(text) !== l.bytes
    ) {
      throw new Error(
        `${rel(p)} does not match the manifest: run npm run content:pack again`,
      );
    }
  }
  return m;
}

async function put(
  key: string,
  objectPath: string,
  body: Buffer,
  cacheControl: string,
): Promise<void> {
  const url = `${PROJECT_URL}/storage/v1/object/${BUCKET}/${objectPath
    .split('/')
    .map(encodeURIComponent)
    .join('/')}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      'cache-control': cacheControl,
      'x-upsert': 'true',
    },
    body: new Uint8Array(body),
  });
  if (!res.ok) {
    // Storage's error body names the problem, never the key.
    const why = (await res.text().catch(() => '')).slice(0, 300);
    throw new Error(`${objectPath}: HTTP ${res.status} ${why}`);
  }
}

async function main(argv: string[]): Promise<number> {
  const dryRun = argv.includes('--dry-run');
  const allowRemoval = argv.includes('--allow-removal');

  const local = localManifest();
  const remote = await remoteManifest();
  const there = new Map((remote?.lessons ?? []).map(l => [l.id, l.version]));
  const here = new Set(local.lessons.map(l => l.id));

  const dropped = [...there.keys()].filter(id => !here.has(id));
  if (dropped.length > 0 && !allowRemoval) {
    console.error(
      `✗ The bucket lists ${dropped.length} lesson(s) this manifest does not: ${dropped.join(
        ', ',
      )}.\n  Phones would stop seeing them. Run npm run content:pack (with no id) and try again,\n  or add -- --allow-removal if they must really go.`,
    );
    return 1;
  }

  const toSend = local.lessons.filter(l => there.get(l.id) !== l.version);
  const bytes = toSend.reduce((n, l) => n + l.bytes, 0);
  console.log(
    `${local.lessons.length} lessons in ${rel(OUT)}; the bucket has ${
      there.size
    }.\n${toSend.length} to send (${(bytes / 1024 / 1024).toFixed(1)} MB), ${
      local.lessons.length - toSend.length
    } already there${dropped.length > 0 ? `, ${dropped.length} dropped from the manifest` : ''}.`,
  );
  if (dryRun) {
    for (const l of toSend) {
      console.log(`  would send ${l.path}${there.has(l.id) ? ' (new version)' : ' (new)'}`);
    }
    console.log('Dry run: nothing sent.');
    return 0;
  }

  const key = readKey();
  if (key === null) {
    return 1;
  }

  let next = 0;
  let sent = 0;
  const failed: string[] = [];
  const worker = async () => {
    while (next < toSend.length) {
      const l = toSend[next++]!;
      try {
        await put(key, l.path, fs.readFileSync(path.join(OUT, l.path)), LESSON_CACHE);
        sent++;
        console.log(`✓ ${l.path}`);
      } catch (e) {
        failed.push((e as Error).message);
        console.error(`✗ ${(e as Error).message}`);
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  if (failed.length > 0) {
    console.error(
      `\n✗ ${failed.length} lesson(s) not sent; the manifest was NOT sent, so phones see no change. Run it again.`,
    );
    return 1;
  }

  // Last: the manifest (only once every file it names is in the bucket).
  if (sent > 0 || dropped.length > 0 || remote === null) {
    await put(
      key,
      'manifest.json',
      fs.readFileSync(path.join(OUT, 'manifest.json')),
      MANIFEST_CACHE,
    );
    console.log('✓ manifest.json');
  }
  console.log(
    `\nDone: ${sent} lesson(s) sent${
      sent > 0 || dropped.length > 0 ? ', then the manifest' : ', the manifest was already right'
    }. Check: npm run check:release-content`,
  );
  if (sent > 0 || dropped.length > 0 || remote === null) {
    console.log(
      "Phones may keep seeing the old list for about a minute (Supabase's cache).",
    );
  }
  return 0;
}

main(process.argv.slice(2)).then(
  code => process.exit(code),
  e => {
    console.error(`✗ ${(e as Error).message}`);
    process.exit(1);
  },
);
