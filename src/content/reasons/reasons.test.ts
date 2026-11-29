import { readFileSync } from 'fs';
import { join } from 'path';

import raw from './reasons.json';
import { reasonById, reasonLibrary, reasonsOf, searchReasons } from './index';
import { REASON_ID, ReasonLibrarySchema } from './schema';

describe('reason library (C22)', () => {
  it('parses', () => {
    const parsed = ReasonLibrarySchema.safeParse(raw);
    expect(parsed.success).toBe(true);
    expect(reasonLibrary().cards.length).toBeGreaterThan(200);
  });

  it('has unique, well-formed ids and counts equal to its uses', () => {
    const ids = reasonLibrary().cards.map(c => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of reasonLibrary().cards) {
      expect(c.id).toMatch(REASON_ID);
      expect(c.count).toBe(c.used.length);
    }
  });

  it('is the same file as the teacher copy in docs', () => {
    const docs = JSON.parse(
      readFileSync(
        join(__dirname, '../../../docs/bac/maths/C22_REASONS.json'),
        'utf8',
      ),
    );
    expect(raw).toEqual(docs);
  });

  it('finds cards by id, subject and search', () => {
    expect(reasonById('an.bijection')?.short).toBe('Théorème de la bijection');
    const analysis = reasonsOf('analysis');
    expect(analysis.every(c => c.subject === 'analysis')).toBe(true);
    expect(analysis[0]!.count).toBeGreaterThanOrEqual(analysis[1]!.count);
    expect(searchReasons('bijection').some(c => c.id === 'an.bijection')).toBe(true);
    expect(searchReasons('theoreme de la bijection', 'analysis')[0]?.id).toBe(
      'an.bijection',
    );
  });
});
