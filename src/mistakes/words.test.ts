/**
 * The words of «Mes erreurs» (docs/MISTAKES_PLAN.md, stage 2), on every
 * exercise of the app: the rules of words.ts (every error it can name has
 * its French title and why, in simple French, titles apart), and the same
 * rules on every error of the libraries that has words. The French is the
 * owner's to read (reviewed: false).
 */
import { CATALOG } from '../app/exercises';
import { namedErrors } from './named';
import { exerciseWordIssues, wordIssues } from './words';

const IDS = CATALOG.map(e => e.id);

const loadedOf = (id: string) => {
  const e = CATALOG.find(x => x.id === id)!;
  if (!e.result.ok) {
    throw new Error(`${id} does not load`);
  }
  return { loaded: e.result.loaded, raw: e.raw };
};

test.each(IDS)(
  '%s: every error it can name is worded, simply, titles apart',
  id => {
    const { loaded, raw } = loadedOf(id);
    expect(namedErrors(loaded, raw).length).toBeGreaterThan(0);
    expect(exerciseWordIssues(loaded, raw)).toEqual([]);
  },
);

test('every worded error of the libraries keeps the rules', () => {
  const seen = new Map<string, string[]>();
  for (const id of IDS) {
    for (const m of loadedOf(id).loaded.misconceptions.values()) {
      if (!seen.has(m.id)) {
        seen.set(m.id, wordIssues(m));
      }
    }
  }
  expect([...seen.values()].flat()).toEqual([]);
});

test('the rules catch what they are for', () => {
  const m = (title: string, why: string) =>
    ({ id: 'x', title, why }) as Parameters<typeof wordIssues>[0];
  expect(wordIssues(m('Une partie du total', 'Ok.'))).toEqual([
    'x title: banned_word',
  ]);
  expect(wordIssues(m('Additionner', 'On fait 3 fois.'))).toEqual([
    'x why: a number other than 1',
  ]);
  expect(wordIssues(m('Additionner ?', 'Sans point'))).toEqual([
    'x title: a question',
    'x why: does not end with a full stop',
  ]);
  expect(wordIssues(m('Faire 1 moins', 'On fait 1 moins p.'))).toEqual([]);
});
