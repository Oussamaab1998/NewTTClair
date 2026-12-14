/** Pack F's slip words keep the rules of «Mes erreurs» (src/mistakes/words.ts). */
import lib from '../content/methodMutations.trig.misconceptions.json';
import { wordIssues } from '../mistakes/words';
import { TRIG_SLIPS } from './trigLine';

test('every trig slip is worded, and keeps the rules', () => {
  const ids = lib.map(m => m.id);
  expect(ids.sort()).toEqual(TRIG_SLIPS.map(s => `mut.${s}`).sort());
  expect(lib.flatMap(m => wordIssues(m as never))).toEqual([]);
  expect(lib.every(m => m.trust.reviewed === false)).toBe(true);
});
