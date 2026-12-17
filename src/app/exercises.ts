/**
 * The exercises the app offers. The picker and the lesson read titles and
 * parts from here, never from a list in code.
 *
 * An exercise is loaded (and checked) the first time its `result` or `raw`
 * is read, not at launch: checking all of them held the first screen back
 * (docs/PERFORMANCE.md). The screens that list every exercise read its
 * `summary` (catalogSummary.ts) and leave it unloaded.
 */
import { downloadedLesson } from '../content/lessons/downloaded';
import {
  isPaperFile,
  paperOf,
  readPaperFile,
  type PaperExercise,
} from '../content/paperOnly';
import { loadExercise, type LoadResult } from '../content/loader';
import { checkWalkthroughs } from '../lesson/walkthroughCheck';
import { appPaperQuestions } from '../content/paper';
import type { Rich } from '../content/schema';
import { partKey } from '../state/doneParts';
import { summarize, type CatalogSummary } from './catalogSummary';
import catalogIndex from './catalogIndex.generated.json';

export interface CatalogEntry {
  /** Known without loading, so a card exists even when loading fails. */
  readonly id: string;
  readonly result: LoadResult;
  /** The JSON as authored (the AI tutor's pack reads the method steps from it). */
  readonly raw?: unknown;
  /** From catalogIndex.generated.json (the app's own exercises only). */
  readonly summary?: CatalogSummary;
  /**
   * Set when the app carries only the exercise's paper, not its lesson
   * (release builds, docs/BACKEND_PLAN.md §6.11): the paper, or null when
   * that file does not read.
   */
  readonly paperOnly?: PaperExercise | null;
}

/** Loads, then checks what needs the lesson content (walk-throughs, B4): any error fails the load. */
export function loadChecked(
  raw: unknown,
  misconceptions: unknown,
): LoadResult {
  const r = loadExercise(raw, misconceptions);
  if (!r.ok) {
    return r;
  }
  const errors = checkWalkthroughs(r.loaded);
  return errors.length > 0 ? { ok: false, errors } : r;
}

const INDEX = catalogIndex as unknown as Readonly<
  Record<string, CatalogSummary | undefined>
>;

/**
 * An exercise loaded when first read. `load` and `loadMisconceptions` are
 * `require` calls in a function, so Metro runs the JSON module only then.
 */
export function entry(
  id: string,
  load: () => unknown,
  loadMisconceptions: () => unknown,
  index: Readonly<Record<string, CatalogSummary | undefined>> = INDEX,
): CatalogEntry {
  let result: LoadResult | undefined;
  // The downloaded package this result was loaded from ('' = the app's files).
  let resultFrom = '';
  const e: CatalogEntry = {
    id,
    get result() {
      // A downloaded package comes first (docs/BACKEND_PLAN.md §6.10).
      const pack = downloadedLesson(id);
      const from = pack?.version ?? '';
      if (result === undefined || from !== resultFrom) {
        const raw = pack ? null : load();
        result = pack
          ? loadChecked(pack.exercise, pack.misconceptions)
          : isPaperFile(raw)
          ? { ok: false, errors: [`${id}: lesson not downloaded`] }
          : loadChecked(raw, loadMisconceptions());
        resultFrom = from;
      }
      return result;
    },
    get raw() {
      return downloadedLesson(id)?.exercise ?? load();
    },
  };
  // Not enumerable: a copy with another `result` ({ ...e, result }) is
  // summarised from that result, not from this exercise's file.
  const summary = index[id];
  if (summary) {
    Object.defineProperty(e, 'summary', { value: summary, enumerable: false });
  }
  // Read when first asked: undefined while the app has the lesson.
  let paper: PaperExercise | null | undefined;
  let paperRead = false;
  Object.defineProperty(e, 'paperOnly', {
    enumerable: false,
    get() {
      if (!paperRead) {
        const raw = load();
        paper = isPaperFile(raw) ? readPaperFile(raw) : undefined;
        paperRead = true;
      }
      return paper;
    },
  });
  return e;
}

/** What the lists need from an exercise: its index line, else from its loaded content. */
export const summaryOf = (e: CatalogEntry): CatalogSummary =>
  e.summary ?? summarize(e.result);

/** Is the exercise's lesson in the app (not only its paper)? */
export const lessonInApp = (e: CatalogEntry): boolean =>
  e.paperOnly === undefined;

/**
 * What a card and the exam paper screen show (docs/BACKEND_PLAN.md §6.11):
 * a downloaded lesson's paper, else the app's paper file, else the paper
 * of the lesson in the app. Null when none reads (no card, never a crash).
 */
export function paperOfEntry(e: CatalogEntry): PaperExercise | null {
  if (!downloadedLesson(e.id) && e.paperOnly !== undefined) {
    return e.paperOnly;
  }
  return e.result.ok ? paperOf(e.result.loaded.exercise) : null;
}

/** In exam order. */
export const CATALOG: readonly CatalogEntry[] = [
  entry(
    'bac2022c-ex2',
    () => require('../content/exercises/bac2022c-ex2.json'),
    () => require('../content/exercises/bac2022c-ex2.misconceptions.json'),
  ),
  // Same session, Sciences expérimentales paper: also «Exercice 2» (section tag tells them apart).
  entry(
    'bac2022c-sc-ex2',
    () => require('../content/exercises/bac2022c-sc-ex2.json'),
    () => require('../content/exercises/bac2022c-sc-ex2.misconceptions.json'),
  ),
  entry(
    'bac2022c-ex4',
    () => require('../content/exercises/bac2022c-ex4.json'),
    () => require('../content/exercises/bac2022c-ex4.misconceptions.json'),
  ),
  // Session principale, Sciences expérimentales: the probability tree.
  entry(
    'bac2022p-sc-ex2',
    () => require('../content/exercises/bac2022p-sc-ex2.json'),
    () => require('../content/exercises/bac2022p-sc-ex2.misconceptions.json'),
  ),
  entry(
    '3s-se-denombrement-ex2',
    () => require('../content/exercises/3s-se-denombrement-ex2.json'),
    () =>
      require('../content/exercises/3s-se-denombrement-ex2.misconceptions.json'),
  ),
  entry(
    '3s-se-denombrement-ex1',
    () => require('../content/exercises/3s-se-denombrement-ex1.json'),
    () =>
      require('../content/exercises/3s-se-denombrement-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-probabilites-ex2',
    () => require('../content/exercises/3s-se-probabilites-ex2.json'),
    () =>
      require('../content/exercises/3s-se-probabilites-ex2.misconceptions.json'),
  ),
  entry(
    '4s-m-exp-ex1',
    () => require('../content/exercises/4s-m-exp-ex1.json'),
    () => require('../content/exercises/4s-m-exp-ex1.misconceptions.json'),
  ),
  entry(
    '4s-m-ln-ex1',
    () => require('../content/exercises/4s-m-ln-ex1.json'),
    () => require('../content/exercises/4s-m-ln-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-probabilites-ex1',
    () => require('../content/exercises/3s-se-probabilites-ex1.json'),
    () =>
      require('../content/exercises/3s-se-probabilites-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-generalites-ex1',
    () => require('../content/exercises/3s-se-generalites-ex1.json'),
    () =>
      require('../content/exercises/3s-se-generalites-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-continuite-ex1',
    () => require('../content/exercises/3s-se-continuite-ex1.json'),
    () =>
      require('../content/exercises/3s-se-continuite-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-limites-continuite-ex1',
    () => require('../content/exercises/3s-se-limites-continuite-ex1.json'),
    () =>
      require('../content/exercises/3s-se-limites-continuite-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-asymptotes-ex1',
    () => require('../content/exercises/3s-se-asymptotes-ex1.json'),
    () =>
      require('../content/exercises/3s-se-asymptotes-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-asymptotes-ex2',
    () => require('../content/exercises/3s-se-asymptotes-ex2.json'),
    () =>
      require('../content/exercises/3s-se-asymptotes-ex2.misconceptions.json'),
  ),
  entry(
    '3s-se-nombre-derive-ex1',
    () => require('../content/exercises/3s-se-nombre-derive-ex1.json'),
    () =>
      require('../content/exercises/3s-se-nombre-derive-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-nombre-derive-ex2',
    () => require('../content/exercises/3s-se-nombre-derive-ex2.json'),
    () =>
      require('../content/exercises/3s-se-nombre-derive-ex2.misconceptions.json'),
  ),
  entry(
    '3s-se-fonction-derivee-ex1',
    () => require('../content/exercises/3s-se-fonction-derivee-ex1.json'),
    () =>
      require('../content/exercises/3s-se-fonction-derivee-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-etude-fonctions-ex1',
    () => require('../content/exercises/3s-se-etude-fonctions-ex1.json'),
    () =>
      require('../content/exercises/3s-se-etude-fonctions-ex1.misconceptions.json'),
  ),
  entry(
    '3s-se-fonctions-trigo-ex1',
    () => require('../content/exercises/3s-se-fonctions-trigo-ex1.json'),
    () =>
      require('../content/exercises/3s-se-fonctions-trigo-ex1.misconceptions.json'),
  ),
  entry(
    'bac2026p-ex4',
    () => require('../content/exercises/bac2026p-ex4.json'),
    () => require('../content/exercises/bac2026p-ex4.misconceptions.json'),
  ),
  entry(
    'bac2025p-ex4',
    () => require('../content/exercises/bac2025p-ex4.json'),
    () => require('../content/exercises/bac2025p-ex4.misconceptions.json'),
  ),
  entry(
    'bac2026c-ex4',
    () => require('../content/exercises/bac2026c-ex4.json'),
    () => require('../content/exercises/bac2026c-ex4.misconceptions.json'),
  ),
  entry(
    'bac2025c-ex2',
    () => require('../content/exercises/bac2025c-ex2.json'),
    () => require('../content/exercises/bac2025c-ex2.misconceptions.json'),
  ),
  entry(
    'bac2024c-ex3',
    () => require('../content/exercises/bac2024c-ex3.json'),
    () => require('../content/exercises/bac2024c-ex3.misconceptions.json'),
  ),
  entry(
    'bac2025c-ex1',
    () => require('../content/exercises/bac2025c-ex1.json'),
    () => require('../content/exercises/bac2025c-ex1.misconceptions.json'),
  ),
  entry(
    'bac2026c-ex2',
    () => require('../content/exercises/bac2026c-ex2.json'),
    () => require('../content/exercises/bac2026c-ex2.misconceptions.json'),
  ),
  entry(
    'bac2024c-ex4',
    () => require('../content/exercises/bac2024c-ex4.json'),
    () => require('../content/exercises/bac2024c-ex4.misconceptions.json'),
  ),
  entry(
    'bac2024p-ex3',
    () => require('../content/exercises/bac2024p-ex3.json'),
    () => require('../content/exercises/bac2024p-ex3.misconceptions.json'),
  ),
  entry(
    'bac2023c-ex3',
    () => require('../content/exercises/bac2023c-ex3.json'),
    () => require('../content/exercises/bac2023c-ex3.misconceptions.json'),
  ),
  entry(
    'bac2023p-ex4',
    () => require('../content/exercises/bac2023p-ex4.json'),
    () => require('../content/exercises/bac2023p-ex4.misconceptions.json'),
  ),
  entry(
    'bac2023c-ex2',
    () => require('../content/exercises/bac2023c-ex2.json'),
    () => require('../content/exercises/bac2023c-ex2.misconceptions.json'),
  ),
  entry(
    'bac2022p-ex4',
    () => require('../content/exercises/bac2022p-ex4.json'),
    () => require('../content/exercises/bac2022p-ex4.misconceptions.json'),
  ),
  entry(
    '4s-ln-ex2',
    () => require('../content/exercises/4s-ln-ex2.json'),
    () => require('../content/exercises/4s-ln-ex2.misconceptions.json'),
  ),
  entry(
    '3s-derivee-ex3',
    () => require('../content/exercises/3s-derivee-ex3.json'),
    () => require('../content/exercises/3s-derivee-ex3.misconceptions.json'),
  ),
  entry(
    '3s-probabilites-ex3',
    () => require('../content/exercises/3s-probabilites-ex3.json'),
    () =>
      require('../content/exercises/3s-probabilites-ex3.misconceptions.json'),
  ),
  entry(
    '3s-asymptotes-ex5',
    () => require('../content/exercises/3s-asymptotes-ex5.json'),
    () => require('../content/exercises/3s-asymptotes-ex5.misconceptions.json'),
  ),
  entry(
    '3s-asymptotes-ex4',
    () => require('../content/exercises/3s-asymptotes-ex4.json'),
    () => require('../content/exercises/3s-asymptotes-ex4.misconceptions.json'),
  ),
  entry(
    '3s-continuite-ex2',
    () => require('../content/exercises/3s-continuite-ex2.json'),
    () => require('../content/exercises/3s-continuite-ex2.misconceptions.json'),
  ),
  entry(
    '3s-m-asymptotes-ex6',
    () => require('../content/exercises/3s-m-asymptotes-ex6.json'),
    () =>
      require('../content/exercises/3s-m-asymptotes-ex6.misconceptions.json'),
  ),
  entry(
    '3s-stsi-continuite-ex4',
    () => require('../content/exercises/3s-stsi-continuite-ex4.json'),
    () =>
      require('../content/exercises/3s-stsi-continuite-ex4.misconceptions.json'),
  ),
  entry(
    '3s-limites-ex3',
    () => require('../content/exercises/3s-limites-ex3.json'),
    () => require('../content/exercises/3s-limites-ex3.misconceptions.json'),
  ),
  entry(
    '3s-limites-ex4',
    () => require('../content/exercises/3s-limites-ex4.json'),
    () => require('../content/exercises/3s-limites-ex4.misconceptions.json'),
  ),
  entry(
    '3s-generalites-ex4',
    () => require('../content/exercises/3s-generalites-ex4.json'),
    () =>
      require('../content/exercises/3s-generalites-ex4.misconceptions.json'),
  ),
  entry(
    '3s-denombrement-ex3',
    () => require('../content/exercises/3s-denombrement-ex3.json'),
    () =>
      require('../content/exercises/3s-denombrement-ex3.misconceptions.json'),
  ),
  entry(
    '3s-si-derivabilite-ex6',
    () => require('../content/exercises/3s-si-derivabilite-ex6.json'),
    () =>
      require('../content/exercises/3s-si-derivabilite-ex6.misconceptions.json'),
  ),
  entry(
    '1s-equations-ex2',
    () => require('../content/exercises/1s-equations-ex2.json'),
    () => require('../content/exercises/1s-equations-ex2.misconceptions.json'),
  ),
  entry(
    'bac2023c-st-ex3',
    () => require('../content/exercises/bac2023c-st-ex3.json'),
    () => require('../content/exercises/bac2023c-st-ex3.misconceptions.json'),
  ),
  entry(
    '3s-derivee-ex2',
    () => require('../content/exercises/3s-derivee-ex2.json'),
    () => require('../content/exercises/3s-derivee-ex2.misconceptions.json'),
  ),
  entry(
    '3s-nombre-derive-ex4',
    () => require('../content/exercises/3s-nombre-derive-ex4.json'),
    () =>
      require('../content/exercises/3s-nombre-derive-ex4.misconceptions.json'),
  ),
  entry(
    '3s-stsi-derivee-ex1',
    () => require('../content/exercises/3s-stsi-derivee-ex1.json'),
    () =>
      require('../content/exercises/3s-stsi-derivee-ex1.misconceptions.json'),
  ),
  entry(
    '4s-derivabilite-ex2',
    () => require('../content/exercises/4s-derivabilite-ex2.json'),
    () =>
      require('../content/exercises/4s-derivabilite-ex2.misconceptions.json'),
  ),
  entry(
    '3s-etude-ex4',
    () => require('../content/exercises/3s-etude-ex4.json'),
    () => require('../content/exercises/3s-etude-ex4.misconceptions.json'),
  ),
  entry(
    '3s-nombre-derive-ex5',
    () => require('../content/exercises/3s-nombre-derive-ex5.json'),
    () =>
      require('../content/exercises/3s-nombre-derive-ex5.misconceptions.json'),
  ),
  entry(
    '4s-exp-ex2',
    () => require('../content/exercises/4s-exp-ex2.json'),
    () => require('../content/exercises/4s-exp-ex2.misconceptions.json'),
  ),
  entry(
    '4s-primitives-ex1',
    () => require('../content/exercises/4s-primitives-ex1.json'),
    () => require('../content/exercises/4s-primitives-ex1.misconceptions.json'),
  ),
  entry(
    '4s-suites-ex1',
    () => require('../content/exercises/4s-suites-ex1.json'),
    () => require('../content/exercises/4s-suites-ex1.misconceptions.json'),
  ),
  entry(
    '4s-probabilites-ex2',
    () => require('../content/exercises/4s-probabilites-ex2.json'),
    () =>
      require('../content/exercises/4s-probabilites-ex2.misconceptions.json'),
  ),
  entry(
    '4s-variables-ex1',
    () => require('../content/exercises/4s-variables-ex1.json'),
    () => require('../content/exercises/4s-variables-ex1.misconceptions.json'),
  ),
  entry(
    '3s-denombrement-ex4',
    () => require('../content/exercises/3s-denombrement-ex4.json'),
    () =>
      require('../content/exercises/3s-denombrement-ex4.misconceptions.json'),
  ),
  entry(
    '4s-suites-ex2',
    () => require('../content/exercises/4s-suites-ex2.json'),
    () => require('../content/exercises/4s-suites-ex2.misconceptions.json'),
  ),
  entry(
    '3s-limites-suites-ex3',
    () => require('../content/exercises/3s-limites-suites-ex3.json'),
    () =>
      require('../content/exercises/3s-limites-suites-ex3.misconceptions.json'),
  ),
  entry(
    '3s-asymptotes-ex3',
    () => require('../content/exercises/3s-asymptotes-ex3.json'),
    () => require('../content/exercises/3s-asymptotes-ex3.misconceptions.json'),
  ),
  entry(
    '3s-generalites-ex3',
    () => require('../content/exercises/3s-generalites-ex3.json'),
    () =>
      require('../content/exercises/3s-generalites-ex3.misconceptions.json'),
  ),
  entry(
    '4s-derivabilite-ex1',
    () => require('../content/exercises/4s-derivabilite-ex1.json'),
    () =>
      require('../content/exercises/4s-derivabilite-ex1.misconceptions.json'),
  ),
  entry(
    '4s-ln-ex3',
    () => require('../content/exercises/4s-ln-ex3.json'),
    () => require('../content/exercises/4s-ln-ex3.misconceptions.json'),
  ),
  entry(
    '4s-variables-ex2',
    () => require('../content/exercises/4s-variables-ex2.json'),
    () => require('../content/exercises/4s-variables-ex2.misconceptions.json'),
  ),
  entry(
    '3s-probabilites-ex4',
    () => require('../content/exercises/3s-probabilites-ex4.json'),
    () =>
      require('../content/exercises/3s-probabilites-ex4.misconceptions.json'),
  ),
  entry(
    'bac2026c-st-ex3',
    () => require('../content/exercises/bac2026c-st-ex3.json'),
    () => require('../content/exercises/bac2026c-st-ex3.misconceptions.json'),
  ),
  entry(
    'bac2022c-st-ex3',
    () => require('../content/exercises/bac2022c-st-ex3.json'),
    () => require('../content/exercises/bac2022c-st-ex3.misconceptions.json'),
  ),
  entry(
    '3s-nombre-derive-ex3',
    () => require('../content/exercises/3s-nombre-derive-ex3.json'),
    () =>
      require('../content/exercises/3s-nombre-derive-ex3.misconceptions.json'),
  ),
  entry(
    '3s-etude-ex3',
    () => require('../content/exercises/3s-etude-ex3.json'),
    () => require('../content/exercises/3s-etude-ex3.misconceptions.json'),
  ),
  entry(
    '4s-limites-ex1',
    () => require('../content/exercises/4s-limites-ex1.json'),
    () => require('../content/exercises/4s-limites-ex1.misconceptions.json'),
  ),
  entry(
    '4s-limites-ex2',
    () => require('../content/exercises/4s-limites-ex2.json'),
    () => require('../content/exercises/4s-limites-ex2.misconceptions.json'),
  ),
  entry(
    '3s-derivee-ex4',
    () => require('../content/exercises/3s-derivee-ex4.json'),
    () => require('../content/exercises/3s-derivee-ex4.misconceptions.json'),
  ),
  entry(
    '3s-stsi-etude-ex4',
    () => require('../content/exercises/3s-stsi-etude-ex4.json'),
    () => require('../content/exercises/3s-stsi-etude-ex4.misconceptions.json'),
  ),
  entry(
    '4s-derivabilite-ex3',
    () => require('../content/exercises/4s-derivabilite-ex3.json'),
    () =>
      require('../content/exercises/4s-derivabilite-ex3.misconceptions.json'),
  ),
  entry(
    '4s-exp-ex3',
    () => require('../content/exercises/4s-exp-ex3.json'),
    () => require('../content/exercises/4s-exp-ex3.misconceptions.json'),
  ),
  entry(
    'bac2025p-si-ex4',
    () => require('../content/exercises/bac2025p-si-ex4.json'),
    () => require('../content/exercises/bac2025p-si-ex4.misconceptions.json'),
  ),
  entry(
    '4s-reciproques-ex2',
    () => require('../content/exercises/4s-reciproques-ex2.json'),
    () =>
      require('../content/exercises/4s-reciproques-ex2.misconceptions.json'),
  ),
  entry(
    '4sab-int-5',
    () => require('../content/exercises/4sab-int-5.json'),
    () => require('../content/exercises/4sab-int-5.misconceptions.json'),
  ),
  entry(
    '1s-num2-3',
    () => require('../content/exercises/1s-num2-3.json'),
    () => require('../content/exercises/1s-num2-3.misconceptions.json'),
  ),
  entry(
    '4s-diffeq-ex3',
    () => require('../content/exercises/4s-diffeq-ex3.json'),
    () => require('../content/exercises/4s-diffeq-ex3.misconceptions.json'),
  ),
  entry(
    'bac2022p-sc-ex4',
    () => require('../content/exercises/bac2022p-sc-ex4.json'),
    () => require('../content/exercises/bac2022p-sc-ex4.misconceptions.json'),
  ),
  entry(
    '4s-diffeq-ex1',
    () => require('../content/exercises/4s-diffeq-ex1.json'),
    () => require('../content/exercises/4s-diffeq-ex1.misconceptions.json'),
  ),
  entry(
    '4s-reciproques-ex1',
    () => require('../content/exercises/4s-reciproques-ex1.json'),
    () =>
      require('../content/exercises/4s-reciproques-ex1.misconceptions.json'),
  ),
  entry(
    '4s-probabilites-ex1',
    () => require('../content/exercises/4s-probabilites-ex1.json'),
    () =>
      require('../content/exercises/4s-probabilites-ex1.misconceptions.json'),
  ),
  entry(
    '4s-etude-ex2',
    () => require('../content/exercises/4s-etude-ex2.json'),
    () => require('../content/exercises/4s-etude-ex2.misconceptions.json'),
  ),
  entry(
    '1s-sys-1',
    () => require('../content/exercises/1s-sys-1.json'),
    () => require('../content/exercises/1s-sys-1.misconceptions.json'),
  ),
  entry(
    'bac2023p-st-ex4',
    () => require('../content/exercises/bac2023p-st-ex4.json'),
    () => require('../content/exercises/bac2023p-st-ex4.misconceptions.json'),
  ),
  entry(
    'bac2022c-sc-ex4',
    () => require('../content/exercises/bac2022c-sc-ex4.json'),
    () => require('../content/exercises/bac2022c-sc-ex4.misconceptions.json'),
  ),
  entry(
    'bac2023p-si-ex4',
    () => require('../content/exercises/bac2023p-si-ex4.json'),
    () => require('../content/exercises/bac2023p-si-ex4.misconceptions.json'),
  ),
  entry(
    '3s-stsi-fonctions-ex3',
    () => require('../content/exercises/3s-stsi-fonctions-ex3.json'),
    () =>
      require('../content/exercises/3s-stsi-fonctions-ex3.misconceptions.json'),
  ),
  entry(
    'bac2026c-si-ex4',
    () => require('../content/exercises/bac2026c-si-ex4.json'),
    () => require('../content/exercises/bac2026c-si-ex4.misconceptions.json'),
  ),
  entry(
    '1s-thales-2',
    () => require('../content/exercises/1s-thales-2.json'),
    () => require('../content/exercises/1s-thales-2.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch02-1',
    () => require('../content/exercises/2s-t1-ch02-1.json'),
    () => require('../content/exercises/2s-t1-ch02-1.misconceptions.json'),
  ),
  entry(
    '1s-aff-1',
    () => require('../content/exercises/1s-aff-1.json'),
    () => require('../content/exercises/1s-aff-1.misconceptions.json'),
  ),
  entry(
    '1s-ang-3',
    () => require('../content/exercises/1s-ang-3.json'),
    () => require('../content/exercises/1s-ang-3.misconceptions.json'),
  ),
  entry(
    '1s-num2-1',
    () => require('../content/exercises/1s-num2-1.json'),
    () => require('../content/exercises/1s-num2-1.misconceptions.json'),
  ),
  entry(
    '1s-sys-3',
    () => require('../content/exercises/1s-sys-3.json'),
    () => require('../content/exercises/1s-sys-3.misconceptions.json'),
  ),
  entry(
    '2s-fref-1',
    () => require('../content/exercises/2s-fref-1.json'),
    () => require('../content/exercises/2s-fref-1.misconceptions.json'),
  ),
  entry(
    '1s-num2-2',
    () => require('../content/exercises/1s-num2-2.json'),
    () => require('../content/exercises/1s-num2-2.misconceptions.json'),
  ),
  entry(
    '1s-alg-2',
    () => require('../content/exercises/1s-alg-2.json'),
    () => require('../content/exercises/1s-alg-2.misconceptions.json'),
  ),
  entry(
    '1s-alg-3',
    () => require('../content/exercises/1s-alg-3.json'),
    () => require('../content/exercises/1s-alg-3.misconceptions.json'),
  ),
  entry(
    '1s-lin-2',
    () => require('../content/exercises/1s-lin-2.json'),
    () => require('../content/exercises/1s-lin-2.misconceptions.json'),
  ),
  entry(
    '1s-lin-1',
    () => require('../content/exercises/1s-lin-1.json'),
    () => require('../content/exercises/1s-lin-1.misconceptions.json'),
  ),
  entry(
    '4s-ct-cpx-1',
    () => require('../content/exercises/4s-ct-cpx-1.json'),
    () => require('../content/exercises/4s-ct-cpx-1.misconceptions.json'),
  ),
  entry(
    '1s-aff-2',
    () => require('../content/exercises/1s-aff-2.json'),
    () => require('../content/exercises/1s-aff-2.misconceptions.json'),
  ),
  entry(
    '1s-eq-3',
    () => require('../content/exercises/1s-eq-3.json'),
    () => require('../content/exercises/1s-eq-3.misconceptions.json'),
  ),
  entry(
    '1s-thales-3',
    () => require('../content/exercises/1s-thales-3.json'),
    () => require('../content/exercises/1s-thales-3.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch01-1',
    () => require('../content/exercises/2s-t1-ch01-1.json'),
    () => require('../content/exercises/2s-t1-ch01-1.misconceptions.json'),
  ),
  entry(
    '2s-gen-1',
    () => require('../content/exercises/2s-gen-1.json'),
    () => require('../content/exercises/2s-gen-1.misconceptions.json'),
  ),
  entry(
    '2s-fref-2',
    () => require('../content/exercises/2s-fref-2.json'),
    () => require('../content/exercises/2s-fref-2.misconceptions.json'),
  ),
  entry(
    '3s-gp-tr-6',
    () => require('../content/exercises/3s-gp-tr-6.json'),
    () => require('../content/exercises/3s-gp-tr-6.misconceptions.json'),
  ),
  entry(
    '2s-fref-3',
    () => require('../content/exercises/2s-fref-3.json'),
    () => require('../content/exercises/2s-fref-3.misconceptions.json'),
  ),
  entry(
    '4s-primitives-ex2',
    () => require('../content/exercises/4s-primitives-ex2.json'),
    () => require('../content/exercises/4s-primitives-ex2.misconceptions.json'),
  ),
  entry(
    '3s-etude-ex2',
    () => require('../content/exercises/3s-etude-ex2.json'),
    () => require('../content/exercises/3s-etude-ex2.misconceptions.json'),
  ),
  entry(
    '3s-fonctions-trigo-ex3',
    () => require('../content/exercises/3s-fonctions-trigo-ex3.json'),
    () =>
      require('../content/exercises/3s-fonctions-trigo-ex3.misconceptions.json'),
  ),
  entry(
    '3s-fonctions-trigo-ex2',
    () => require('../content/exercises/3s-fonctions-trigo-ex2.json'),
    () =>
      require('../content/exercises/3s-fonctions-trigo-ex2.misconceptions.json'),
  ),
  entry(
    '3s-gp-tr-3',
    () => require('../content/exercises/3s-gp-tr-3.json'),
    () => require('../content/exercises/3s-gp-tr-3.misconceptions.json'),
  ),
  entry(
    '3s-gp-tr-7',
    () => require('../content/exercises/3s-gp-tr-7.json'),
    () => require('../content/exercises/3s-gp-tr-7.misconceptions.json'),
  ),
  entry(
    '3s-fonctions-trigo-ex4',
    () => require('../content/exercises/3s-fonctions-trigo-ex4.json'),
    () =>
      require('../content/exercises/3s-fonctions-trigo-ex4.misconceptions.json'),
  ),
  entry(
    '1s-somvec-1',
    () => require('../content/exercises/1s-somvec-1.json'),
    () => require('../content/exercises/1s-somvec-1.misconceptions.json'),
  ),
  entry(
    '3s-gp-ps-3',
    () => require('../content/exercises/3s-gp-ps-3.json'),
    () => require('../content/exercises/3s-gp-ps-3.misconceptions.json'),
  ),
  entry(
    '1s-repere-3',
    () => require('../content/exercises/1s-repere-3.json'),
    () => require('../content/exercises/1s-repere-3.misconceptions.json'),
  ),
  entry(
    '3s-gp-ps-1',
    () => require('../content/exercises/3s-gp-ps-1.json'),
    () => require('../content/exercises/3s-gp-ps-1.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch05-1',
    () => require('../content/exercises/2s-t1-ch05-1.json'),
    () => require('../content/exercises/2s-t1-ch05-1.misconceptions.json'),
  ),
  entry(
    '2s-gan-1',
    () => require('../content/exercises/2s-gan-1.json'),
    () => require('../content/exercises/2s-gan-1.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch01-2',
    () => require('../content/exercises/2s-t1-ch01-2.json'),
    () => require('../content/exercises/2s-t1-ch01-2.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch02-2',
    () => require('../content/exercises/2s-t1-ch02-2.json'),
    () => require('../content/exercises/2s-t1-ch02-2.misconceptions.json'),
  ),
  entry(
    '3s-complexes-ex2',
    () => require('../content/exercises/3s-complexes-ex2.json'),
    () => require('../content/exercises/3s-complexes-ex2.misconceptions.json'),
  ),
  entry(
    '3s-complexes-ex3',
    () => require('../content/exercises/3s-complexes-ex3.json'),
    () => require('../content/exercises/3s-complexes-ex3.misconceptions.json'),
  ),
  entry(
    '3s-si-systemes-ex3',
    () => require('../content/exercises/3s-si-systemes-ex3.json'),
    () =>
      require('../content/exercises/3s-si-systemes-ex3.misconceptions.json'),
  ),
  entry(
    '3s-suites-reservoir',
    () => require('../content/exercises/3s-suites-reservoir.json'),
    () =>
      require('../content/exercises/3s-suites-reservoir.misconceptions.json'),
  ),
  entry(
    '4s-etude-ex1',
    () => require('../content/exercises/4s-etude-ex1.json'),
    () => require('../content/exercises/4s-etude-ex1.misconceptions.json'),
  ),
  entry(
    '4s-ct-cpx-2',
    () => require('../content/exercises/4s-ct-cpx-2.json'),
    () => require('../content/exercises/4s-ct-cpx-2.misconceptions.json'),
  ),
  entry(
    '4s-ct-cpx-3',
    () => require('../content/exercises/4s-ct-cpx-3.json'),
    () => require('../content/exercises/4s-ct-cpx-3.misconceptions.json'),
  ),
  entry(
    '4s-ct-cpx-4',
    () => require('../content/exercises/4s-ct-cpx-4.json'),
    () => require('../content/exercises/4s-ct-cpx-4.misconceptions.json'),
  ),
  entry(
    '2s-gen-2',
    () => require('../content/exercises/2s-gen-2.json'),
    () => require('../content/exercises/2s-gen-2.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch05-3',
    () => require('../content/exercises/2s-t1-ch05-3.json'),
    () => require('../content/exercises/2s-t1-ch05-3.misconceptions.json'),
  ),
  entry(
    '2s-gan-4',
    () => require('../content/exercises/2s-gan-4.json'),
    () => require('../content/exercises/2s-gan-4.misconceptions.json'),
  ),
  entry(
    '1s-somvec-2',
    () => require('../content/exercises/1s-somvec-2.json'),
    () => require('../content/exercises/1s-somvec-2.misconceptions.json'),
  ),
  entry(
    '1s-ang-1',
    () => require('../content/exercises/1s-ang-1.json'),
    () => require('../content/exercises/1s-ang-1.misconceptions.json'),
  ),
  entry(
    '1s-repere-1',
    () => require('../content/exercises/1s-repere-1.json'),
    () => require('../content/exercises/1s-repere-1.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch03-2',
    () => require('../content/exercises/2s-t1-ch03-2.json'),
    () => require('../content/exercises/2s-t1-ch03-2.misconceptions.json'),
  ),
  entry(
    '1s-transl-2',
    () => require('../content/exercises/1s-transl-2.json'),
    () => require('../content/exercises/1s-transl-2.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch03-1',
    () => require('../content/exercises/2s-t1-ch03-1.json'),
    () => require('../content/exercises/2s-t1-ch03-1.misconceptions.json'),
  ),
  entry(
    '1s-transl-3',
    () => require('../content/exercises/1s-transl-3.json'),
    () => require('../content/exercises/1s-transl-3.misconceptions.json'),
  ),
  entry(
    '2s-t1-ch07-3',
    () => require('../content/exercises/2s-t1-ch07-3.json'),
    () => require('../content/exercises/2s-t1-ch07-3.misconceptions.json'),
  ),
  entry(
    '3s-esp-vec-1',
    () => require('../content/exercises/3s-esp-vec-1.json'),
    () => require('../content/exercises/3s-esp-vec-1.misconceptions.json'),
  ),
  entry(
    '4s-ps-stat-1',
    () => require('../content/exercises/4s-ps-stat-1.json'),
    () => require('../content/exercises/4s-ps-stat-1.misconceptions.json'),
  ),
  entry(
    '2s-suar-2',
    () => require('../content/exercises/2s-suar-2.json'),
    () => require('../content/exercises/2s-suar-2.misconceptions.json'),
  ),
  entry(
    '3s-discret-ari-1',
    () => require('../content/exercises/3s-discret-ari-1.json'),
    () => require('../content/exercises/3s-discret-ari-1.misconceptions.json'),
  ),
  entry(
    '1s-trigo-1',
    () => require('../content/exercises/1s-trigo-1.json'),
    () => require('../content/exercises/1s-trigo-1.misconceptions.json'),
  ),
  entry(
    '2s-par-1',
    () => require('../content/exercises/2s-par-1.json'),
    () => require('../content/exercises/2s-par-1.misconceptions.json'),
  ),
  // new-exercise: entries (npm run new-exercise -- <id> --register writes above)
];

export interface Opened {
  exerciseId: string;
  partId: string;
}

/**
 * The exercise holding this part. `partId` alone finds the first exercise
 * with it; `exerciseId/partId` names the exercise (two papers can both have
 * a question «1»).
 */
export function findPart(
  ref: string,
  catalog: readonly CatalogEntry[] = CATALOG,
): Opened | null {
  const slash = ref.lastIndexOf('/');
  const exerciseId = slash < 0 ? null : ref.slice(0, slash);
  const partId = ref.slice(slash + 1);
  for (const e of catalog) {
    if (exerciseId !== null && e.id !== exerciseId) {
      continue;
    }
    const s = summaryOf(e);
    if (s.ok && s.parts.includes(partId)) {
      return { exerciseId: e.id, partId };
    }
  }
  return null;
}

/** Every part of every exercise that loads, in order (dev part switch). */
export const allParts = (
  catalog: readonly CatalogEntry[] = CATALOG,
): Opened[] =>
  catalog.flatMap(e => {
    const s = summaryOf(e);
    return s.ok ? s.parts.map(partId => ({ exerciseId: e.id, partId })) : [];
  });

/** The paper's own label of each part that has one, by part id (ids are unique across exercises). */
let paperLabels: ReadonlyMap<string, string> | null = null;
const paperLabel = (id: string): string | undefined => {
  paperLabels ??= new Map(
    CATALOG.flatMap(e => {
      const s = summaryOf(e);
      return s.ok ? Object.entries(s.paperLabels) : [];
    }),
  );
  return paperLabels.get(id);
};

/**
 * The exercise's name as every screen shows it, in French (owner, 2026-11-19:
 * no Arabic names for exercises): «Exercice 2 : arbre de probabilité» →
 * «Arbre de probabilité» («Exercice n» is shown beside it).
 */
export function exerciseName(titleFr: string): string {
  const name = titleFr.replace(/^Exercice\s+\d+\s*:\s*/u, '').trim();
  return name.charAt(0).toUpperCase() + name.slice(1);
}

/** A part id written as the exam numbers its questions: "1", "1b", "A1". */
const EXAM_NUMBERED = /^[A-Z]?\d+[a-z]?$/;

/**
 * "1b" -> "1.b", "A1" -> "A.1"; a question without a sub-letter stays "1".
 * An id that is not the exam's numbering (two papers both have a question
 * «1», so a later exercise's parts are named "t1"...) shows the paper's label.
 */
export const partLabel = (id: string) =>
  (!EXAM_NUMBERED.test(id) ? paperLabel(id) : undefined) ??
  (id.length < 2 ? id : `${id.slice(0, -1)}.${id.slice(-1)}`);

/** A part chip on a picker card (DESIGN.md §4.1). */
export type ChipState = 'done' | 'current' | 'available' | 'soon';
export interface PickerChip {
  id: string;
  state: ChipState;
}

/**
 * The paper's questions (or the authored parts when there is no paper list):
 * done, the current one (first authored part not done), other available
 * parts, and the ones not built yet.
 */
export function pickerChips(
  exercise: PaperExercise,
  done: ReadonlySet<string>,
): PickerChip[] {
  // The parts the app teaches (ex4's Parts B / C are on the paper screen only).
  const ids = exercise.paper
    ? appPaperQuestions(exercise).map(q => ({
        id: q.id,
        soon: q.status === 'soon',
      }))
    : exercise.parts.map(p => ({ id: p.id, soon: false }));
  const isDone = (id: string) => done.has(partKey(exercise.id, id));
  const current = ids.find(q => !q.soon && !isDone(q.id))?.id;
  return ids.map(({ id, soon }) => ({
    id,
    state: soon
      ? 'soon'
      : isDone(id)
      ? 'done'
      : id === current
      ? 'current'
      : 'available',
  }));
}

/**
 * The card's primary action: «كمّل من X» opens the first part not done; with
 * nothing done yet, or everything done, «نبداو» opens the first part.
 */
export function resumeTarget(
  exercise: PaperExercise,
  done: ReadonlySet<string>,
): { partId: string; resume: boolean } {
  const parts = exercise.parts.map(p => p.id);
  const isDone = (id: string) => done.has(partKey(exercise.id, id));
  const next = parts.find(id => !isDone(id));
  const anyDone = parts.some(isDone);
  return next !== undefined && anyDone
    ? { partId: next, resume: true }
    : { partId: parts[0]!, resume: false };
}

/** The statement's key line on a card: its formula, else its first two sentences. */
export function statementLead(
  statement: Rich,
): { math: string } | { fr: string } {
  if (statement.math !== undefined) {
    return { math: statement.math };
  }
  const sentences = (statement.fr ?? '').split(/(?<=\.)\s+/);
  return { fr: sentences.slice(0, 2).join(' ') };
}
