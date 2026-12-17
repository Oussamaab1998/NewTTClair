import fs from 'node:fs';
import path from 'node:path';

import { CATALOG } from '../app/exercises';
import {
  paperFiles,
  PAPERS_DIR,
  stalePapers,
} from '../../tools/content/papers';
import { isPaperFile, paperOf, readPaperFile } from './paperOnly';

const RELEASE = path.join(PAPERS_DIR, 'release.json');
const swaps = (): Record<string, string> =>
  (
    JSON.parse(fs.readFileSync(RELEASE, 'utf8')) as {
      swaps: Record<string, string>;
    }
  ).swaps;

describe('paper files (docs/BACKEND_PLAN.md §6.11)', () => {
  it('are up to date with the exercises (else: npm run content:papers)', () => {
    expect(stalePapers().map(p => path.relative(PAPERS_DIR, p))).toEqual([]);
  });

  it('each reads as the paper of its loaded exercise', () => {
    const ids = [...paperFiles().keys()]
      .map(p => path.basename(p, '.json'))
      .filter(id => !['empty-list', 'none', 'release'].includes(id));
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      const raw: unknown = JSON.parse(
        fs.readFileSync(path.join(PAPERS_DIR, `${id}.json`), 'utf8'),
      );
      expect(isPaperFile(raw)).toBe(true);
      const paper = readPaperFile(raw);
      const entry = CATALOG.find(e => e.id === id);
      expect(entry?.result.ok).toBe(true);
      if (entry?.result.ok) {
        expect(paper).toEqual(paperOf(entry.result.loaded.exercise));
      }
    }
  });

  it('swaps only files that exist, for files that exist', () => {
    const root = path.join(PAPERS_DIR, '..', '..', '..');
    for (const [from, to] of Object.entries(swaps())) {
      expect([from, fs.existsSync(path.join(root, from))]).toEqual([
        from,
        true,
      ]);
      expect([to, fs.existsSync(path.join(root, to))]).toEqual([to, true]);
    }
  });

  it('a lesson file is not a paper; a broken paper reads as null', () => {
    expect(isPaperFile({ id: 'x', parts: [] })).toBe(false);
    expect(isPaperFile(null)).toBe(false);
    expect(readPaperFile({ paperOnly: 1, id: 'x' })).toBeNull();
    expect(readPaperFile({ paperOnly: 2 })).toBeNull();
  });
});
