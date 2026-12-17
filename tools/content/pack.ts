/**
 * `npm run content:pack [-- <id>…]` (docs/BACKEND_PLAN.md §6.10): one lesson
 * package per exercise (exercise, misconceptions, help, maps, tutor notes)
 * and the manifest, in build/content/ (ignored by git). Each package passes
 * the same check the phone runs before keeping it (acceptLesson), so a
 * package that would be refused is never written.
 *
 * With no id: the pilot's exercises (the Bac Mathématiques track). It also
 * brings the app's paper files up to date (`npm run content:papers`).
 * `--serve`: then serves build/content on http://localhost:8765 for the
 * simulator (`-devContent remote -devContentUrl http://localhost:8765`).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

import { TUTOR_NOTES } from '../../src/ai/packs/notes';
import { acceptLesson } from '../../src/app/lessons/accept';
import { HELP_SOURCES } from '../../src/content/help/help';
import {
  LESSON_PACK_FORMAT,
  type LessonPack,
  type Manifest,
} from '../../src/content/lessons/pack';
import { filesOf, readJson, rel, ROOT, tripsFileFor } from '../exercise/files';
import { writePapers } from './papers';
import { pilotIds } from './pilot';

export const OUT = path.join(ROOT, 'build', 'content');


/** The package's version: the first 16 hex of the SHA-256 of its content. */
export function versionOf(body: Omit<LessonPack, 'version'>): string {
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(body))
    .digest('hex')
    .slice(0, 16);
}

export function packOf(id: string): LessonPack {
  const f = filesOf(id);
  const exercise = readJson(f.exercise) as { contentVersion?: unknown };
  const misconceptions = fs.existsSync(f.misconceptions)
    ? readJson(f.misconceptions)
    : [];
  const trips = tripsFileFor(id);
  const body: Omit<LessonPack, 'version'> = {
    format: LESSON_PACK_FORMAT,
    id,
    contentVersion: String(exercise.contentVersion ?? ''),
    exercise,
    misconceptions,
    help: HELP_SOURCES[id] ?? null,
    trips: trips ? readJson(trips) : null,
    notes: (TUTOR_NOTES[id] as LessonPack['notes'] | undefined) ?? null,
  };
  return { ...body, version: versionOf(body) };
}

function main(argv: string[]): number {
  const serve = argv.includes('--serve');
  const asked = argv.filter(a => !a.startsWith('--'));
  const ids = asked.length > 0 ? asked : pilotIds();
  const manifest: Manifest = {
    format: LESSON_PACK_FORMAT,
    createdAt: new Date().toISOString(),
    lessons: [],
  };
  let failed = 0;
  let total = 0;
  for (const id of ids) {
    let pack: LessonPack;
    try {
      pack = packOf(id);
    } catch (e) {
      console.error(`✗ ${id}: ${(e as Error).message}`);
      failed++;
      continue;
    }
    const json = JSON.stringify(pack);
    const check = acceptLesson(JSON.parse(json), id);
    if (!check.ok) {
      console.error(`✗ ${id}: ${check.errors.join(' | ')}`);
      failed++;
      continue;
    }
    const p = `lessons/${id}/${pack.version}.json`;
    fs.mkdirSync(path.join(OUT, 'lessons', id), { recursive: true });
    fs.writeFileSync(path.join(OUT, p), json);
    manifest.lessons.push({
      id,
      version: pack.version,
      contentVersion: pack.contentVersion,
      path: p,
      bytes: Buffer.byteLength(json),
    });
    total += Buffer.byteLength(json);
    console.log(
      `✓ ${id}  ${(json.length / 1024).toFixed(0)} KB  help:${pack.help ? 'yes' : 'no'} maps:${pack.trips ? 'yes' : 'no'} notes:${pack.notes ? 'yes' : 'no'}`,
    );
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(
    path.join(OUT, 'manifest.json'),
    JSON.stringify(manifest, null, 1),
  );
  // The app's paper files follow the same exercises (§6.11).
  const papers = writePapers();
  if (papers.length > 0) {
    console.log(`${papers.length} paper file(s) updated: commit src/content/papers.`);
  }
  console.log(
    `\n${manifest.lessons.length} packages, ${(total / 1024 / 1024).toFixed(1)} MB, ${failed} refused → ${rel(OUT)}`,
  );
  if (serve) {
    serveOut(8765);
  }
  return failed > 0 ? 1 : 0;
}

/** A plain static server for the simulator (debug builds allow http://localhost). */
function serveOut(port: number): void {
  http
    .createServer((req, res) => {
      const url = decodeURIComponent((req.url ?? '/').split('?')[0] ?? '/');
      const file = path.normalize(path.join(OUT, url));
      if (!file.startsWith(OUT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404).end();
        console.log(`404 ${url}`);
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      fs.createReadStream(file).pipe(res);
      console.log(`200 ${url}`);
    })
    .listen(port, '127.0.0.1', () =>
      console.log(`serving ${rel(OUT)} on http://localhost:${port}`),
    );
}

if (require.main === module) {
  const code = main(process.argv.slice(2));
  if (!process.argv.includes('--serve')) {
    process.exit(code);
  }
}
