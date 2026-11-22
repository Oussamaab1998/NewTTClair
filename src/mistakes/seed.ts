/**
 * Debug builds only (`-devErrors seed|open`, src/app/dev/launch.ts): errors
 * on the 4 exercises, so «Mes erreurs» can be tried without playing the
 * questions first. Replaces the error log.
 * - The tree exercise: the errors of mockups 5a to 5c.
 * - The other three: errors the board really names there (the line he
 *   writes, the card he picks), found by playing them on the conductor.
 * Three chapters, the three statuses, lines and cards, a corrected line, a
 * probability above 1 (with the engine's box) and a count above 1 (without).
 * Every one renders: seed.test.ts.
 */
import type { KeyValueStore } from '../storage/kv';
import {
  emptyErrors,
  noteError,
  noteFix,
  notePractice,
  saveErrors,
  type ErrorLog,
  type ErrorNote,
} from './log';

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

const TREE = 'bac2022p-sc-ex2';
const URN = 'bac2022c-ex2';
const URN_SC = 'bac2022c-sc-ex2';
const FUNC = 'bac2022c-ex4';

const RIGHT = ['right', 'right', 'right'] as const;

export function seedLog(now: number): ErrorLog {
  const note = (over: Partial<ErrorNote>): ErrorNote => ({
    id: 'mut.adds_along_path',
    at: now - DAY,
    exerciseId: TREE,
    questionId: 't1',
    frameId: 'mt1.c_path',
    node: 'a_and_f',
    kind: 'line',
    line: '(2/3)+(1/4)=11/12',
    ...over,
  });
  /** Trained once: «En cours». */
  const trainedOnce = (log: ErrorLog, id: string, daysAgo: number) =>
    notePractice(log, id, { at: now - daysAgo * DAY, answers: [...RIGHT] });
  /** Right on two different days: «Réussie». */
  const trainedTwice = (log: ErrorLog, id: string, daysAgo: [number, number]) =>
    trainedOnce(trainedOnce(log, id, daysAgo[0]), id, daysAgo[1]);

  // ── The tree (mockups 5a to 5c) ──
  // A line, then his corrected line: «Nouvelle».
  let log = noteError(emptyErrors(), note({}));
  log = noteFix(log, {
    exerciseId: TREE,
    questionId: 't1',
    node: 'a_and_f',
    line: '(2/3)*(1/4)=1/6',
  });
  // Trained once, not yet on a second day: «En cours».
  log = noteError(
    log,
    note({
      id: 'mut.divides_by_total',
      at: now - 2 * DAY,
      questionId: 't2',
      frameId: null,
      node: 'f_given_na',
      line: '(1/4)/(5/12)=3/5',
    }),
  );
  log = trainedOnce(log, 'mut.divides_by_total', 1);
  // A card he picked; right on two days since: «Réussie».
  log = noteError(
    log,
    note({
      id: 'mut.multiplies_paths',
      at: now - 5 * DAY,
      frameId: 'mt1.c_split',
      node: null,
      kind: 'pick',
      line: 'k_product',
    }),
  );
  log = trainedTwice(log, 'mut.multiplies_paths', [4, 2]);
  // A probability above 1: the engine says why it cannot be.
  log = noteError(
    log,
    note({
      id: 'mut.inverts_instead_of_complement',
      at: now - 3 * DAY,
      questionId: 't2',
      frameId: 'mt2.c_other',
      node: 'not_a',
      line: '1/(2/3)=3/2',
    }),
  );

  // ── The urn, 4 balls (Probabilités) ──
  // A count of draws: above 1, and no «probability» box (it is not one).
  log = noteError(
    log,
    note({
      id: 'mut.merges_identical_balls',
      at: now - 2 * HOUR,
      exerciseId: URN,
      questionId: '1a',
      frameId: 'm1a.c_total',
      node: 'total',
      line: '4*3/(2*1)=6',
    }),
  );
  // A card: the values of X. «En cours».
  log = noteError(
    log,
    note({
      id: 'lists_ball_values_not_products',
      at: now - 3 * DAY,
      exerciseId: URN,
      questionId: '2a',
      frameId: 'm2a.c_values',
      node: null,
      kind: 'pick',
      line: 'k_balls',
    }),
  );
  log = trainedOnce(log, 'lists_ball_values_not_products', 2);
  // The expectation without its minus signs, then his corrected line.
  log = noteError(
    log,
    note({
      id: 'mut.mean_drops_signs',
      at: now - 4 * HOUR,
      exerciseId: URN,
      questionId: '2b',
      frameId: 'm2b.c_mean',
      node: 'mean',
      line: '2*1/10+1*1/10+0*7/10+2*1/10=1/2',
    }),
  );
  log = noteFix(log, {
    exerciseId: URN,
    questionId: '2b',
    node: 'mean',
    line: '(-2)*1/10+(-1)*1/10+0*7/10+2*1/10=-1/10',
  });

  // ── The urn, 10 balls (Probabilités sur un ensemble fini) ──
  log = noteError(
    log,
    note({
      id: 'mut.divide_by_k_not_k_factorial',
      at: now - 6 * HOUR,
      exerciseId: URN_SC,
      questionId: '1',
      frameId: 'm1.c_total',
      node: 'total',
      line: '10*9*8/3=240',
    }),
  );
  log = noteError(
    log,
    note({
      id: 'at_least_one_instead_of_exactly',
      at: now - 8 * DAY,
      exerciseId: URN_SC,
      questionId: '3a',
      frameId: 'm3a.c_type',
      node: null,
      kind: 'pick',
      line: 't_least',
    }),
  );
  log = trainedTwice(log, 'at_least_one_instead_of_exactly', [6, 3]);

  // ── The function (Fonction exponentielle) ──
  log = noteError(
    log,
    note({
      id: 'parity_odd_even_confusion',
      at: now - 30 * 60 * 1000,
      exerciseId: FUNC,
      questionId: 'A4',
      frameId: 'mA4.c_sym',
      node: null,
      kind: 'pick',
      line: 'k_origin',
    }),
  );
  log = noteError(
    log,
    note({
      id: 'sign_arrow_mismatch',
      at: now - 2 * DAY,
      exerciseId: FUNC,
      questionId: 'A3b',
      frameId: 'mA3b.c_sign',
      node: null,
      kind: 'pick',
      line: 'k_reverse',
    }),
  );
  log = trainedOnce(log, 'sign_arrow_mismatch', 1);
  return log;
}

export function seedErrors(store: KeyValueStore, now: number): void {
  saveErrors(store, seedLog(now));
}
