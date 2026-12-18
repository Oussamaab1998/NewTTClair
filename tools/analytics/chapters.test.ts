/**
 * The chapter list sent with the lessons (docs/EVENTS_PLAN.md E4): each
 * class's chapters in order, with only the exercises a phone can play and
 * the questions that count (a chapter's `parts`).
 */
import { CURRICULUM } from '../../src/content/curriculum';
import { chaptersPayload } from './chapters';

describe('chaptersPayload', () => {
  const questions = new Map<string, string[]>([
    ['bac2022c-sc-ex2', ['1', '2', '3a', '3b']],
    ['1s-ang-1', ['1', '2']],
  ]);
  const p = chaptersPayload(questions);

  it('every chapter of every class, in order', () => {
    const all = CURRICULUM.tracks.reduce((n, t) => n + t.chapters.length, 0);
    expect(p.chapters).toHaveLength(all);
    const first = CURRICULUM.tracks[0]!;
    expect(
      p.chapters.filter(c => c.track === first.id).map(c => c.pos),
    ).toEqual(first.chapters.map((_, i) => i + 1));
  });

  it('only playable exercises, with the questions that count for the chapter', () => {
    const angles = p.chapters.find(c => c.chapter_id === '1s.angles')!;
    expect(angles.exercises).toEqual([{ id: '1s-ang-1', questions: ['1', '2'] }]);
    const proba = p.chapters.find(
      c => c.track === '4s-se' && c.chapter_id === '4s-se.probabilites-ensemble-fini',
    )!;
    expect(proba.exercises).toContainEqual({ id: 'bac2022c-sc-ex2', questions: ['1', '2'] });
    const va = p.chapters.find(
      c => c.track === '4s-se' && c.chapter_id === '4s-se.variables-aleatoires',
    )!;
    expect(va.exercises).toContainEqual({ id: 'bac2022c-sc-ex2', questions: ['3a', '3b'] });
  });

  it('each playable exercise with all its questions', () => {
    expect(p.exercises).toEqual([
      { id: '1s-ang-1', questions: ['1', '2'] },
      { id: 'bac2022c-sc-ex2', questions: ['1', '2', '3a', '3b'] },
    ]);
  });
});
