import { CURRICULUM, chapterById } from '../content/curriculum';
import derivees from '../content/formulas/derivees.json';
import raw from '../content/formulas/list.json';
import {
  FORMULA_LIST,
  FormulaListSchema,
  LIST_KINDS,
  itemsOfChapter,
  itemsOfTrack,
  themeOf,
} from './list';
import { RULE_KINDS } from './schema';

const { items } = FORMULA_LIST;
/** The tracks of this pass (owner default): 3ème and Bac, four sections each. */
const IN_SCOPE = [
  '4s-m',
  '4s-se',
  '4s-st',
  '4s-si',
  '3s-m',
  '3s-se',
  '3s-st',
  '3s-si',
];
const trackOfChapter = new Map(
  CURRICULUM.tracks.flatMap(t => t.chapters.map(c => [c.id, t] as const)),
);
const trackIdsOf = (chapters: readonly string[]) =>
  chapters.map(c => trackOfChapter.get(c)?.id);

describe('the names-only list (FORMULAS_FEED_PLAN.md, F2)', () => {
  it('parses, unreviewed until a teacher checks it', () => {
    expect(FormulaListSchema.safeParse(raw).success).toBe(true);
    expect(FORMULA_LIST.reviewed).toBe(false);
    expect([...LIST_KINDS]).toEqual([...RULE_KINDS]);
  });

  it('uses each id once, with a declared theme prefix, and every theme', () => {
    const ids = items.map(i => i.id);
    expect(ids.filter((id, n) => ids.indexOf(id) !== n)).toEqual([]);
    const declared = Object.keys(FORMULA_LIST.themes);
    expect(ids.filter(id => !declared.includes(themeOf(id)))).toEqual([]);
    expect(declared.filter(t => !ids.some(id => themeOf(id) === t))).toEqual(
      [],
    );
  });

  it('names chapters of the curriculum map, at most one per track', () => {
    for (const item of items) {
      expect([item.id, item.chapters.filter(c => !chapterById(c))]).toEqual([
        item.id,
        [],
      ]);
      const tracks = trackIdsOf(item.chapters);
      expect([item.id, new Set(tracks).size]).toEqual([item.id, tracks.length]);
      // A rule may list chapters of two years: sections that first meet it
      // later see it as their own year's rule, the others as a reminder.
    }
  });

  it('keeps the 12 Dérivées rules with their chapters, as derivatives', () => {
    for (const rule of derivees.rules) {
      const item = items.find(i => i.id === rule.id);
      expect(
        item && { id: item.id, kind: item.kind, chapters: item.chapters },
      ).toEqual({
        id: rule.id,
        kind: 'derivative',
        chapters: rule.chapters,
      });
    }
  });

  it('writes names in short French: no Arabic, no question, no full stop', () => {
    const arabic =
      /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff]/;
    const controls =
      /[\u00a0\u2007\u2009\u200e\u200f\u202a-\u202f\u2066-\u2069]/;
    const bad = items.filter(
      i =>
        arabic.test(i.name) ||
        i.name.includes('?') ||
        i.name.endsWith('.') ||
        i.name !== i.name.trim() ||
        i.name.includes("'") ||
        controls.test(i.name) ||
        controls.test(i.doubt ?? ''),
    );
    expect(bad.map(i => i.id)).toEqual([]);
  });

  it('has items in every track of this pass', () => {
    for (const id of IN_SCOPE) {
      expect([id, itemsOfTrack(id).length > 0]).toEqual([id, true]);
    }
  });

  it('is ordered by track (Bac first) and textbook chapter', () => {
    const rank = (chapterId: string): number => {
      const track = trackOfChapter.get(chapterId)!;
      const at = track.chapters.findIndex(c => c.id === chapterId);
      return IN_SCOPE.indexOf(track.id) * 100 + at;
    };
    const keys = items.map(i => Math.min(...i.chapters.map(rank)));
    expect(keys).toEqual([...keys].sort((a, b) => a - b));
  });
});

describe('list helpers', () => {
  it('gives the items of a chapter', () => {
    const ids = itemsOfChapter('4s-m.fonction-logarithme').map(i => i.id);
    expect(ids).toContain('ln.produit');
    expect(ids).toContain('deriv.ln_u');
    expect(itemsOfChapter('nope')).toEqual([]);
  });

  it('gives the items of a track, chapter by chapter, each once', () => {
    const track = CURRICULUM.tracks.find(t => t.id === '3s-se')!;
    const got = itemsOfTrack(track);
    const expected = items.filter(i =>
      trackIdsOf(i.chapters).includes('3s-se'),
    );
    expect(got.map(i => i.id).sort()).toEqual(expected.map(i => i.id).sort());
    expect(itemsOfTrack('3s-se')).toEqual(got);
    const firstChapter = (i: (typeof got)[number]) =>
      track.chapters.findIndex(c => i.chapters.includes(c.id));
    const order = got.map(firstChapter);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(itemsOfTrack('nope')).toEqual([]);
  });
});
