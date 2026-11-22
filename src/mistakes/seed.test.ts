/** The debug seed of «Mes erreurs» (`-devErrors seed`): every error shows. */
import { CATALOG } from '../app/exercises';
import { memoryStore } from '../storage/kv';
import { loadErrors } from './log';
import { seedErrors, seedLog } from './seed';
import { errorGroups, errorViews } from './view';

const NOW = Date.UTC(2026, 10, 22, 12);

describe('the «Mes erreurs» seed', () => {
  const log = seedLog(NOW);
  const views = errorViews(log, CATALOG);

  it('every seeded error is shown (known exercise, step, card and words)', () => {
    expect(views.map(v => v.id).sort()).toEqual(Object.keys(log.entries).sort());
    expect(views).toHaveLength(11);
  });

  it('the 4 exercises, 3 chapters, the 3 statuses, lines and cards', () => {
    expect(new Set(views.map(v => v.exerciseId)).size).toBe(4);
    expect(errorGroups(views, 'all')).toHaveLength(3);
    for (const s of ['nouvelle', 'en_cours', 'reussie'] as const) {
      expect(views.some(v => v.status === s)).toBe(true);
    }
    expect(views.some(v => v.his.kind === 'pick')).toBe(true);
    expect(views.filter(v => v.fixed !== null)).toHaveLength(2);
  });

  it('the box «above 1» only on a probability', () => {
    const by = (id: string) => views.find(v => v.id === id)!;
    expect(by('mut.inverts_instead_of_complement').outOfRange).toBe('above');
    expect(by('mut.merges_identical_balls').outOfRange).toBeNull();
    expect(by('mut.divide_by_k_not_k_factorial').outOfRange).toBeNull();
  });

  it('replaces the log on the phone', () => {
    const store = memoryStore();
    seedErrors(store, NOW);
    expect(loadErrors(store)).toEqual(log);
  });
});
