import { memoryStore } from '../../../storage/kv';
import { partKey } from '../../../state/doneParts';
import { CURRICULUM } from '../../../content/curriculum';
import { CATALOG } from '../../exercises';
import { chapterList, chapterRow, startFilter } from './chapters';
import { emptyTrackForTest } from './emptyClass.testHelper';
import {
  STUDENT_CLASS_KEY,
  loadStudentClass,
  saveStudentClass,
} from './studentClass';

const done = (...keys: [string, string][]) =>
  new Set(keys.map(([e, q]) => partKey(e, q)));

describe('chapter list', () => {
  it('Bac Sc. exp.: the chapters with exercises, the programme by domain in book order', () => {
    const list = chapterList(
      { year: '4s', section: 'sciences-experimentales' },
      new Set(),
    )!;
    expect(list.track.id).toBe('4s-se');
    // Every chapter of the track that has an exercise (D128 adds shared
    // ones batch after batch), the bac papers' chapters among them.
    const withExercises = list.track.chapters
      .filter(c => c.exercises.length > 0)
      .map(c => c.id);
    expect([...list.available.map(r => r.chapter.id)].sort()).toEqual(
      [...withExercises].sort(),
    );
    expect(list.available.map(r => r.chapter.id)).toEqual(
      expect.arrayContaining([
        '4s-se.fonction-logarithme',
        '4s-se.probabilites-ensemble-fini',
        '4s-se.variables-aleatoires',
      ]),
    );
    expect(list.groups.map(g => [g.domain, g.rows.length])).toEqual([
      ['analysis', 9],
      ['sequences', 1],
      ['complex', 2],
      ['space', 2],
      ['probability', 2],
      ['statistics', 1],
    ]);
  });

  it('a chapter covers only its parts of an exercise, and counts them', () => {
    const list = chapterList(
      { year: '4s', section: 'sciences-experimentales' },
      done(['bac2022c-sc-ex2', '1'], ['bac2022c-sc-ex2', '3a']),
    )!;
    const row = (id: string) => list.available.find(r => r.chapter.id === id);
    const finite = row('4s-se.probabilites-ensemble-fini');
    const variables = row('4s-se.variables-aleatoires');
    // Other exercises join this chapter as content grows (D128): check the
    // two bac papers this test is about, and count the total from the rows.
    const BAC = ['bac2022c-sc-ex2', 'bac2022p-sc-ex2'];
    expect(
      finite!.exercises
        .filter(x => BAC.includes(x.entry.id))
        .map(x => [x.entry.id, x.parts, x.partial, x.state, x.next]),
    ).toEqual([
      ['bac2022c-sc-ex2', ['1', '2'], true, 'started', '2'],
      ['bac2022p-sc-ex2', ['t1', 't2', 't3', 't4'], false, 'new', 't1'],
    ]);
    expect([finite!.doneParts, finite!.totalParts]).toEqual([
      1,
      finite!.exercises.reduce((n, x) => n + x.parts.length, 0),
    ]);
    expect(
      variables!.exercises
        .filter(x => x.entry.id === 'bac2022c-sc-ex2')
        .map(x => [x.parts, x.done, x.state, x.next]),
    ).toEqual([[['3a', '3b'], ['3a'], 'started', '3b']]);
  });

  it('all parts done: read again from the first', () => {
    const row = chapterRow(
      '4s-se.variables-aleatoires',
      done(['bac2022c-sc-ex2', '3a'], ['bac2022c-sc-ex2', '3b']),
    )!;
    expect(
      row.exercises
        .filter(x => x.entry.id === 'bac2022c-sc-ex2')
        .map(x => [x.state, x.next]),
    ).toEqual([['done', '3a']]);
  });

  it('classes without exercises yet: the programme only', () => {
    // Every class has exercises now (D128): 2ème is emptied for this test only.
    const restore = emptyTrackForTest('2s-sc');
    try {
      const empty = CURRICULUM.tracks.filter(t =>
        t.chapters.every(c => c.exercises.length === 0),
      );
      expect(empty.map(t => t.id)).toEqual(['2s-sc']);
      for (const t of empty) {
        for (const section of t.sections.length ? t.sections : [null]) {
          const list = chapterList({ year: t.year, section }, new Set())!;
          expect([list.track.id, list.available]).toEqual([list.track.id, []]);
          expect(list.groups.length).toBeGreaterThan(3);
        }
      }
    } finally {
      restore();
    }
  });

  it('never offers an exercise that does not load', () => {
    // Every exercise of the probabilités chapter fails to load (it has
    // several since the bac Maths wave 1, 2026-12-04).
    const proba = chapterList(
      { year: '4s', section: 'mathematiques' },
      new Set(),
    )!.track.chapters.find(c => c.id === '4s-m.probabilites')!;
    const probaIds = new Set(proba.exercises.map(x => x.id));
    expect(probaIds.size).toBeGreaterThan(1);
    const broken = CATALOG.map(e =>
      probaIds.has(e.id)
        ? { ...e, result: { ok: false as const, errors: ['broken'] } }
        : e,
    );
    const list = chapterList(
      { year: '4s', section: 'mathematiques' },
      new Set(),
      broken,
    )!;
    // The chapters whose exercises load, in programme order: never the
    // probabilités chapter, whose exercises are all broken.
    const loading = new Set(broken.filter(e => e.result.ok).map(e => e.id));
    expect(list.available.map(r => r.chapter.id)).toEqual(
      list.track.chapters
        .filter(c => c.exercises.some(x => loading.has(x.id)))
        .map(c => c.id),
    );
    expect(list.available.map(r => r.chapter.id)).not.toContain(
      '4s-m.probabilites',
    );
    expect(list.available.map(r => r.chapter.id)).toContain(
      '4s-m.fonction-exponentielle',
    );
  });

  it('a pair that is not a class has no list; an unknown chapter has no row', () => {
    expect(
      chapterList({ year: '1s', section: 'mathematiques' }, new Set()),
    ).toBeNull();
    expect(chapterList({ year: '4s', section: null }, new Set())).toBeNull();
    expect(chapterRow('4s-m.nope', new Set())).toBeNull();
  });

  it('starts on the home card domain when the list has it', () => {
    const bac = chapterList(
      { year: '4s', section: 'mathematiques' },
      new Set(),
    )!;
    const first = chapterList({ year: '1s', section: null }, new Set())!;
    expect(startFilter(bac, 'probability')).toBe('probability');
    expect(startFilter(first, 'probability')).toBe('all');
    expect(startFilter(bac, undefined)).toBe('all');
  });
});

describe('student class store', () => {
  it('saves and loads the class', () => {
    const kv = memoryStore();
    expect(loadStudentClass(kv)).toBeNull();
    saveStudentClass(kv, { year: '3s', section: 'sciences-techniques' });
    expect(loadStudentClass(kv)).toEqual({
      year: '3s',
      section: 'sciences-techniques',
    });
    saveStudentClass(kv, { year: '1s', section: null });
    expect(loadStudentClass(kv)).toEqual({ year: '1s', section: null });
  });

  it('treats damaged or impossible records as never picked', () => {
    const kv = memoryStore();
    for (const raw of [
      '{',
      '{"year":"5s","section":null}',
      '{"year":"4s","section":"lettres"}',
      '{"year":"1s","section":"mathematiques"}',
      '{"year":"4s","section":null}',
    ]) {
      kv.set(STUDENT_CLASS_KEY, raw);
      expect([raw, loadStudentClass(kv)]).toEqual([raw, null]);
    }
  });
});
