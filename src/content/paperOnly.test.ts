import fs from 'node:fs';
import path from 'node:path';

import { CATALOG } from '../app/exercises';
import { PAPERS_DIR, stalePapers } from '../../tools/content/papers';
import { isPaperFile, paperOf, readPaperFile } from './paperOnly';

describe('paper files (docs/BACKEND_PLAN.md §6.11, §6.12 «Every class»)', () => {
  it('are up to date with the exercises (else: npm run content:papers)', () => {
    expect(stalePapers().map(p => path.relative(PAPERS_DIR, p))).toEqual([]);
  });

  it('each reads as the paper of its loaded exercise', () => {
    const ids = fs
      .readdirSync(PAPERS_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => path.basename(f, '.json'))
      .filter(id => !['empty-list', 'none'].includes(id));
    // Every exercise of the catalogue has its paper (release bundles need it).
    expect(CATALOG.map(e => e.id).filter(id => !ids.includes(id))).toEqual([]);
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

  it('a lesson file is not a paper; a broken paper reads as null', () => {
    expect(isPaperFile({ id: 'x', parts: [] })).toBe(false);
    expect(isPaperFile(null)).toBe(false);
    expect(readPaperFile({ paperOnly: 1, id: 'x' })).toBeNull();
    expect(readPaperFile({ paperOnly: 2 })).toBeNull();
  });
});
