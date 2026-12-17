/**
 * `npm run check:release-content` (docs/BACKEND_PLAN.md §6.11): run before
 * every release build (`npm run apk` runs it). Release builds carry only the
 * paper of every exercise (§6.12 «Every class»), so every lesson must be on Supabase, and
 * the same as the repo's:
 *
 *   1. the paper files are up to date (else: npm run content:papers);
 *   2. the bucket's manifest lists every exercise with the version the
 *      repo builds today (else: npm run content:pack, then content:upload
 *      build/content to the bucket).
 *
 * It only reads the public manifest (no key, nothing sent). Exit 1 on a
 * difference, so a release never ships a paper whose lesson is missing or older.
 */
import { CONTENT_BASE_URL } from '../../src/config/content';
import { ManifestSchema } from '../../src/content/lessons/pack';
import { rel } from '../exercise/files';
import { packOf } from './pack';
import { lessonIds, stalePapers } from './papers';

async function main(): Promise<number> {
  const stale = stalePapers();
  if (stale.length > 0) {
    console.error(
      `✗ paper files out of date: ${stale
        .map(rel)
        .join(
          ', ',
        )}\n  Run npm run content:papers and commit src/content/papers.`,
    );
    return 1;
  }
  console.log('✓ paper files up to date');

  const url = `${CONTENT_BASE_URL}/manifest.json`;
  // Supabase's CDN keeps the manifest about a minute after an upload: ask past it.
  const fresh = `${url}?t=${Date.now()}`;
  let remote: Map<string, string>;
  try {
    const res = await fetch(fresh, { cache: 'no-store' });
    if (!res.ok) {
      console.error(`✗ ${url}: HTTP ${res.status}`);
      return 1;
    }
    const m = ManifestSchema.safeParse(await res.json());
    if (!m.success) {
      console.error(`✗ ${url}: not a manifest the app reads`);
      return 1;
    }
    remote = new Map(m.data.lessons.map(l => [l.id, l.version]));
  } catch (e) {
    console.error(`✗ ${url}: ${(e as Error).message} (offline?)`);
    return 1;
  }

  const problems: string[] = [];
  const ids = lessonIds();
  for (const id of ids) {
    const local = packOf(id).version;
    const there = remote.get(id);
    if (there === undefined) {
      problems.push(`${id}: not on Supabase`);
    } else if (there !== local) {
      problems.push(`${id}: Supabase has ${there}, the repo builds ${local}`);
    }
  }
  if (problems.length > 0) {
    console.error(
      `✗ ${problems.length} lesson(s) differ on Supabase:\n  ${problems.join(
        '\n  ',
      )}\n` +
        '  Run npm run content:pack, then npm run content:upload.',
    );
    return 1;
  }
  console.log(`✓ Supabase has the repo's ${ids.length} lessons`);
  return 0;
}

main().then(
  code => process.exit(code),
  e => {
    console.error(e);
    process.exit(1);
  },
);
