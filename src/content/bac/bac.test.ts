/**
 * The Bac tab's papers (C4): they parse, add up to 20 points, name real
 * chapters, and link only to app exercises that exist (and to every bac
 * Maths exercise of the app).
 */
import katex from 'katex';

import { CATALOG } from '../../app/exercises';
import { chapterById } from '../curriculum';
import {
  BAC_PAPERS,
  bacChapters,
  paperById,
  papersByYear,
  papersOf,
} from '.';

describe('bac papers', () => {
  it('18 Maths sessions, newest first, each worth 20 points', () => {
    const maths = papersOf('mathematiques');
    expect(maths).toHaveLength(18);
    expect(maths[0]!.id).toBe('2026-principale');
    for (const p of maths) {
      const total = p.exercises.reduce((n, e) => n + e.points, 0);
      expect(`${p.id} ${total}`).toBe(`${p.id} 20`);
    }
  });

  it('every chapter is a curriculum chapter', () => {
    for (const p of BAC_PAPERS) {
      for (const e of p.exercises) {
        for (const c of [e.chapter, ...e.others]) {
          expect(`${p.id} ex${e.n} ${c} ${chapterById(c) !== null}`).toBe(
            `${p.id} ex${e.n} ${c} true`,
          );
        }
      }
    }
  });

  it('links to the app exercises of each paper, and only to those', () => {
    const linked = BAC_PAPERS.flatMap(p =>
      p.exercises.flatMap(e => (e.appId ? [e.appId] : [])),
    );
    for (const id of linked) {
      expect(CATALOG.some(e => e.id === id)).toBe(true);
    }
    const app = CATALOG.filter(
      e =>
        e.id.startsWith('bac') &&
        e.result.ok &&
        e.result.loaded.exercise.section === 'mathematiques',
    ).map(e => e.id);
    expect([...linked].sort()).toEqual([...app].sort());
  });

  it('every formula of the wording is drawn by KaTeX', () => {
    const bad: string[] = [];
    for (const p of BAC_PAPERS) {
      for (const e of p.exercises) {
        for (const line of [e.line, ...e.wording]) {
          for (const m of line.matchAll(/\$([^$]+)\$/g)) {
            try {
              katex.renderToString(m[1]!, { throwOnError: true, strict: 'error' });
            } catch {
              bad.push(`${p.id} ex${e.n}: ${m[1]}`);
            }
          }
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('by year and by chapter', () => {
    const maths = papersOf('mathematiques');
    const years = papersByYear(maths);
    expect(years[0]!.year).toBe(2026);
    expect(years[0]!.papers.map(p => p.session)).toEqual([
      'principale',
      'controle',
    ]);
    const chapters = bacChapters(maths);
    const count = chapters.reduce((n, c) => n + c.exercises.length, 0);
    expect(count).toBe(73);
    expect(chapters[0]!.exercises.length).toBeGreaterThanOrEqual(
      chapters.at(-1)!.exercises.length,
    );
    expect(paperById('2022-controle')?.exercises[1]?.appId).toBe('bac2022c-ex2');
  });
});
