/**
 * The tutor notes files (docs/BACKEND_PLAN.md §6.12 «Every class»): every file is in the
 * list the app reads, reads with the schema the phone checks a downloaded
 * package with, and belongs to an exercise of the catalogue.
 */
import fs from 'node:fs';
import path from 'node:path';

import { bundledNotes } from '../../ai/packs/notes';
import { CATALOG } from '../../app/exercises';
import { NotesFileSchema } from '../lessons/pack';
import { NOTES_FILES } from '.';

const DIR = __dirname;
const onDisk = fs
  .readdirSync(DIR)
  .filter(f => f.endsWith('.json'))
  .map(f => f.replace(/\.json$/, ''))
  .sort();

describe('tutor notes files', () => {
  it('lists every file, and only files that exist', () => {
    expect(Object.keys(NOTES_FILES).sort()).toEqual(onDisk);
  });

  it('every file reads with the notes schema', () => {
    const bad = onDisk.flatMap(id => {
      const r = NotesFileSchema.safeParse(
        JSON.parse(fs.readFileSync(path.join(DIR, `${id}.json`), 'utf8')),
      );
      return r.success ? [] : [`${id}: ${r.error.message.slice(0, 200)}`];
    });
    expect(bad).toEqual([]);
  });

  it('belongs to an exercise of the catalogue', () => {
    const ids = new Set(CATALOG.map(e => e.id));
    expect(onDisk.filter(id => !ids.has(id))).toEqual([]);
  });

  it('is read through bundledNotes', () => {
    const one = onDisk[0]!;
    const file = NOTES_FILES[one]!() as { questions: unknown };
    expect(bundledNotes(one)).toBe(file.questions);
    expect(bundledNotes('no-such-exercise')).toBeUndefined();
  });
});
