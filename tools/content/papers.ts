/**
 * `npm run content:papers [-- --check]` (docs/BACKEND_PLAN.md §6.11): the
 * paper file of each exercise whose lesson is downloaded (the pilot's track),
 * and the list Metro reads to leave their lessons out of release builds:
 *
 *   src/content/papers/<id>.json   what the cards and the exam paper show
 *   src/content/papers/release.json  file in the app → what release bundles put there
 *
 * Release bundles get the paper instead of the exercise, an empty list
 * instead of its misconceptions, and `null` instead of its help and maps
 * (tools/metro/lessonResolver.js). Debug builds, Jest and the tools still
 * read every file. `--check` exits 1 when a file is out of date
 * (paperOnly.test.ts runs the same check).
 */
import fs from 'node:fs';
import path from 'node:path';

import { CATALOG } from '../../src/app/exercises';
import { HELP_SOURCES } from '../../src/content/help/help';
import { paperFileOf } from '../../src/content/paperOnly';
import { filesOf, rel, ROOT, tripsFileFor } from '../exercise/files';
import { pilotIds } from './pilot';

export const PAPERS_DIR = path.join(ROOT, 'src', 'content', 'papers');
const EMPTY_LIST = path.join(PAPERS_DIR, 'empty-list.json');
const NONE = path.join(PAPERS_DIR, 'none.json');
const RELEASE = path.join(PAPERS_DIR, 'release.json');

const posix = (p: string): string => rel(p).split(path.sep).join('/');
const text = (v: unknown): string => `${JSON.stringify(v)}\n`;

/** Every file of the folder as it should be: path → text. */
export function paperFiles(): Map<string, string> {
  const files = new Map<string, string>();
  const swaps: Record<string, string> = {};
  for (const id of pilotIds()) {
    const f = filesOf(id);
    const paper = path.join(PAPERS_DIR, `${id}.json`);
    const loaded = CATALOG.find(e => e.id === id)?.result;
    if (!loaded?.ok) {
      throw new Error(`${id}: does not load (npm run check:exercise -- ${id})`);
    }
    files.set(paper, text(paperFileOf(loaded.loaded.exercise)));
    swaps[posix(f.exercise)] = posix(paper);
    if (fs.existsSync(f.misconceptions)) {
      swaps[posix(f.misconceptions)] = posix(EMPTY_LIST);
    }
    if (HELP_SOURCES[id] !== undefined && fs.existsSync(f.help)) {
      swaps[posix(f.help)] = posix(NONE);
    }
    const trips = tripsFileFor(id);
    if (trips) {
      swaps[posix(trips)] = posix(NONE);
    }
  }
  files.set(EMPTY_LIST, text([]));
  files.set(NONE, text(null));
  files.set(
    RELEASE,
    `${JSON.stringify(
      {
        note: 'Written by npm run content:papers. Release bundles put each right-hand file where the left-hand one was (tools/metro/lessonResolver.js).',
        swaps,
      },
      null,
      1,
    )}\n`,
  );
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

export function writePapers(): string[] {
  const want = paperFiles();
  const stale = stalePapers(want);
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
    const changed = writePapers();
    console.log(
      changed.length === 0
        ? 'The paper files are up to date.'
        : `${changed.length} file(s) written or removed in ${rel(PAPERS_DIR)}.`,
    );
  }
}
