/**
 * What «Mes erreurs» shows (mockups 5a to 5c), from the error log and the
 * exercises of the app. Pure.
 * - Each error: its French title and why, its status, where he made it last
 *   (the exercise, the question), his line (or the card he picked), and his
 *   own corrected line when he wrote one. Never the engine's right line: a
 *   step he has not solved keeps its answer (rule 6).
 * - The part of his line that is wrong, found against the right line (the
 *   step's own form, compared only), for «Revoir».
 * - For a step whose answer is a probability, the engine's proof when his
 *   result is above 1 or below 0.
 * - Grouped by the chapter of their exercise.
 */
import { exerciseName, type CatalogEntry } from '../app/exercises';
import { chaptersOfExercise } from '../content/curriculum';
import type { LoadedExercise } from '../content/loader';
import { appPaperQuestions } from '../content/paper';
import type { Rich } from '../content/schema';
import { fractionToPlain } from '../engine/format';
import { questionCtx, type QuestionCtx } from '../hybrid/conductor/conductor';
import { isLineNode, type GraphNode } from '../method/graph';
import { evalChain } from '../method/lineChain';
import {
  errorState,
  type ErrorLog,
  type ErrorStatus,
  type ErrorSeen,
} from './log';
import { lineParts, wrongPart, type LinePart } from './parts';

export interface ErrorView {
  id: string;
  title: string;
  why: string;
  status: ErrorStatus;
  /** When he made it last. */
  at: number;
  exerciseId: string;
  questionId: string;
  /** The exercise as he reads it («Arbre de probabilité»), its question label. */
  exerciseName: string;
  questionLabel: string;
  /** The chapter of its exercise (French title), to group the list. */
  group: string;
  his:
    | { kind: 'line'; raw: string; parts: LinePart[] | null }
    | { kind: 'pick'; text: Rich };
  /** His own right line on that step, written after (null: he has not). */
  fixed: string | null;
  /** The index of the wrong part of his line (null: no single part). */
  wrong: number | null;
  /** A probability above 1 or below 0: the engine says so. */
  outOfRange: 'above' | 'below' | null;
}

const ctxCache = new WeakMap<LoadedExercise, Map<string, QuestionCtx | null>>();

function ctxOf(entry: CatalogEntry, questionId: string): QuestionCtx | null {
  if (!entry.result.ok) {
    return null;
  }
  const loaded = entry.result.loaded;
  let byQuestion = ctxCache.get(loaded);
  if (!byQuestion) {
    byQuestion = new Map();
    ctxCache.set(loaded, byQuestion);
  }
  if (!byQuestion.has(questionId)) {
    let ctx: QuestionCtx | null = null;
    try {
      ctx = questionCtx(loaded, entry.raw as never, questionId);
    } catch {
      ctx = null;
    }
    byQuestion.set(questionId, ctx);
  }
  return byQuestion.get(questionId) ?? null;
}

/** «Exercice 2 : arbre de probabilité» → «Arbre de probabilité» (the catalog's). */
export { exerciseName };

/**
 * The step's answer is a probability: the exam writes it p(…), or it is a
 * favourable count over the total. Only then may the engine say «above 1» or
 * «negative»: a count of draws is above 1, an expectation can be negative.
 * A step with no such sign (a mean, a limit, a card) gets no box.
 */
function isProbability(n: GraphNode): boolean {
  if (isLineNode(n)) {
    return false;
  }
  if (n.label !== undefined) {
    return /^[pP](\(|$)/.test(n.label.trim());
  }
  return n.unit === 'ratio' && n.shape.kind === 'ratio';
}

/** The step's right line, for comparing only: the node's own form and its value. */
function rightLine(
  ctx: QuestionCtx | null,
  node: string | null,
): string | null {
  const n = node
    ? ctx?.pack.main?.graph.nodes.find(x => x.id === node)
    : undefined;
  const form = n?.forms[0];
  return n && form !== undefined ? `${form}=${fractionToPlain(n.value)}` : null;
}

function resultOf(parts: readonly LinePart[] | null) {
  const last = parts?.at(-1);
  if (!parts?.some(p => p.kind === 'eq') || last?.kind !== 'value') {
    return null;
  }
  const r = evalChain(last.raw);
  return r.kind === 'bare' ? r.value : null;
}

function viewOf(
  id: string,
  seen: ErrorSeen,
  status: ErrorStatus,
  catalog: readonly CatalogEntry[],
): ErrorView | null {
  const entry = catalog.find(e => e.id === seen.exerciseId);
  if (!entry?.result.ok) {
    return null;
  }
  const loaded = entry.result.loaded;
  const m = loaded.misconceptions.get(id);
  if (!m?.title || !m.why) {
    return null;
  }
  const ctx = ctxOf(entry, seen.questionId);
  const name = exerciseName(loaded.exercise.title.fr);
  const label =
    appPaperQuestions(loaded.exercise).find(q => q.id === seen.questionId)
      ?.label ?? seen.questionId;
  let his: ErrorView['his'];
  let wrong: number | null = null;
  let outOfRange: ErrorView['outOfRange'] = null;
  if (seen.kind === 'pick') {
    const frame = seen.frameId
      ? ctx?.frames.get(seen.frameId)?.frame
      : undefined;
    const card =
      frame && 'cards' in frame
        ? (frame.cards as readonly { id: string; text: Rich }[]).find(
            c => c.id === seen.line,
          )
        : undefined;
    if (!card) {
      return null;
    }
    his = { kind: 'pick', text: card.text };
  } else {
    const parts = lineParts(seen.line);
    his = { kind: 'line', raw: seen.line, parts };
    const right = seen.fixed ?? rightLine(ctx, seen.node);
    const rightParts = right ? lineParts(right) : null;
    wrong = parts && rightParts ? wrongPart(parts, rightParts) : null;
    const node = seen.node
      ? ctx?.pack.main?.graph.nodes.find(x => x.id === seen.node)
      : undefined;
    const v = node && isProbability(node) ? resultOf(parts) : null;
    outOfRange =
      v === null ? null : v[0] > v[1] ? 'above' : v[0] < 0 ? 'below' : null;
  }
  return {
    id,
    title: m.title,
    why: m.why,
    status,
    at: seen.at,
    exerciseId: seen.exerciseId,
    questionId: seen.questionId,
    exerciseName: name,
    questionLabel: label,
    group: chaptersOfExercise(seen.exerciseId)[0]?.title.fr ?? name,
    his,
    fixed: seen.fixed,
    wrong,
    outOfRange,
  };
}

/** One error, as the screens show it (null: unknown, or not worded). */
export function errorView(
  log: ErrorLog,
  id: string,
  catalog: readonly CatalogEntry[],
): ErrorView | null {
  const entry = log.entries[id];
  const seen = entry?.seen.at(-1);
  return entry && seen
    ? viewOf(id, seen, errorState(entry).status, catalog)
    : null;
}

const STATUS_ORDER: readonly ErrorStatus[] = [
  'nouvelle',
  'en_cours',
  'reussie',
];

/** Every error he has, the new ones first, then in training, then done; the latest first within each. */
export function errorViews(
  log: ErrorLog,
  catalog: readonly CatalogEntry[],
): ErrorView[] {
  return Object.keys(log.entries)
    .flatMap(id => {
      const v = errorView(log, id, catalog);
      return v ? [v] : [];
    })
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
        b.at - a.at,
    );
}

export type ErrorFilter = 'all' | ErrorStatus;
export const ERROR_FILTERS: readonly ErrorFilter[] = [
  'all',
  'nouvelle',
  'en_cours',
  'reussie',
];

/** The errors of a filter, grouped by chapter (groups in the order of their first error). */
export function errorGroups(
  views: readonly ErrorView[],
  filter: ErrorFilter,
): { group: string; items: ErrorView[] }[] {
  const out: { group: string; items: ErrorView[] }[] = [];
  for (const v of views) {
    if (filter !== 'all' && v.status !== filter) {
      continue;
    }
    const g = out.find(x => x.group === v.group);
    if (g) {
      g.items.push(v);
    } else {
      out.push({ group: v.group, items: [v] });
    }
  }
  return out;
}
