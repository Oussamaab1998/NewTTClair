/**
 * `npm run content:papers [-- --check] [-- <id>…]` (docs/BACKEND_PLAN.md
 * §6.11, §6.12 «Every class»): the paper file of every exercise of the catalogue. Every
 * lesson is downloaded, so release bundles carry only these:
 *
 *   src/content/papers/<id>.json   what the cards and the exam paper show
 *
 * Release bundles put the paper in place of the exercise, an empty list in
 * place of its misconceptions, and `null` in place of its help, maps and
 * tutor notes (tools/metro/lessonResolver.js, a rule on the folders). Debug
 * builds, Jest and the tools still read every file. `--check` exits 1 when
 * a file is out of date (paperOnly.test.ts runs the same check). With ids,
 * only those exercises' papers are written (`check:exercise` does this for
 * its own exercise).
 */
import fs from 'node:fs';
import path from 'node:path';

import { CATALOG } from '../../src/app/exercises';
import { paperFileOf } from '../../src/content/paperOnly';
import { rel, ROOT } from '../exercise/files';

export const PAPERS_DIR = path.join(ROOT, 'src', 'content', 'papers');
const EMPTY_LIST = path.join(PAPERS_DIR, 'empty-list.json');
const NONE = path.join(PAPERS_DIR, 'none.json');

const text = (v: unknown): string => `${JSON.stringify(v)}\n`;

/** Every exercise whose lesson is downloaded: the whole catalogue. */
export const lessonIds = (): string[] => CATALOG.map(e => e.id);

/** The paper file of one exercise as it should be. */
export function paperFileText(id: string): string {
  const loaded = CATALOG.find(e => e.id === id)?.result;
  if (!loaded?.ok) {
    throw new Error(`${id}: does not load (npm run check:exercise -- ${id})`);
  }
  return text(paperFileOf(loaded.loaded.exercise));
}

/** Every file of the folder as it should be: path → text. */
export function paperFiles(ids: readonly string[] = lessonIds()): Map<string, string> {
  const files = new Map<string, string>();
  for (const id of ids) {
    files.set(path.join(PAPERS_DIR, `${id}.json`), paperFileText(id));
  }
  files.set(EMPTY_LIST, text([]));
  files.set(NONE, text(null));
  return files;
}

/** The files that differ from the folder (missing, changed, or no longer wanted). */
export function stalePapers(want = paperFiles()): string[] {
  const stale = [...want]
    .filter(([p, t]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== t)
    .map(([p]) => p);
  const extra = fs.existsSync(PAPERS_DIR)
    ? fs
        .readdirSync(PAPERS_DIR)
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(PAPERS_DIR, f))
        .filter(p => !want.has(p))
    : [];
  return [...stale, ...extra];
}

/** Writes the stale files; with ids, only those exercises' papers (nothing removed). */
export function writePapers(ids?: readonly string[]): string[] {
  const want = paperFiles(ids);
  const stale =
    ids === undefined
      ? stalePapers(want)
      : [...want]
          .filter(([p, t]) => !fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== t)
          .map(([p]) => p);
  fs.mkdirSync(PAPERS_DIR, { recursive: true });
  for (const p of stale) {
    const t = want.get(p);
    if (t === undefined) {
      fs.rmSync(p);
    } else {
      fs.writeFileSync(p, t);
    }
  }
  return stale;
}

if (require.main === module) {
  if (process.argv.includes('--check')) {
    const stale = stalePapers();
    if (stale.length > 0) {
      console.error(
        `Out of date: ${stale
          .map(rel)
          .join(', ')}\nRun npm run content:papers.`,
      );
      process.exit(1);
    }
    console.log('The paper files are up to date.');
  } else {
    const ids = process.argv.slice(2).filter(a => !a.startsWith('--'));
    const changed = writePapers(ids.length > 0 ? ids : undefined);
    console.log(
      changed.length === 0
        ? 'The paper files are up to date.'
        : `${changed.length} file(s) written or removed in ${rel(PAPERS_DIR)}.`,
    );
  }
}
