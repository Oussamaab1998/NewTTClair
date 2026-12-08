/**
 * What the three kinds of method frame do with a student's act, as pure
 * functions the reducer calls (docs/METHOD_LESSON_PLAN.md and the addendum):
 * the plan (any order that respects what each card uses), the read tap (the
 * word that says whether order matters) and a line (evaluate, find the
 * readback, match by value and structure).
 */
import type { PlanCardRef } from '../content/schema';
import type { Fraction } from '../engine/rational';
import { readback, type Readback } from './factorForm';
import { exprLetters, exprSides, judgeExprLine } from './exprLine';
import {
  chainOpts,
  isLineNode,
  type Graph,
  type GraphNode,
  type PlanCardKey,
} from './graph';
import { judgeLimitLine, type LimitNoteCode } from './limitLine';
import { judgePlaceLine, type PlaceCode } from './placeLine';
import { judgeRelationLine } from './relationLine';
import { evalChain, mismatchLine, type ChainFailure } from './lineChain';
import {
  matchLine,
  type ExtraCandidate,
  type Match,
  type MutationId,
  type MutationTable,
  URN_CARDS,
} from './mutations';

export type PlanVerdict =
  | { ok: true }
  | { ok: false; reason: 'incomplete' }
  | { ok: false; reason: 'dependency'; card: string; needs: string[] };

export function checkPlan(
  cards: readonly Pick<PlanCardRef, 'id' | 'needs'>[],
  order: readonly string[],
): PlanVerdict {
  const known = new Set(cards.map(c => c.id));
  if (
    order.length !== cards.length ||
    new Set(order).size !== order.length ||
    !order.every(id => known.has(id))
  ) {
    return { ok: false, reason: 'incomplete' };
  }
  const byId = new Map(cards.map(c => [c.id, c]));
  for (let i = 0; i < order.length; i++) {
    const card = byId.get(order[i]!)!;
    const before = new Set(order.slice(0, i));
    const missing = card.needs.filter(id => !before.has(id));
    if (missing.length > 0) {
      return { ok: false, reason: 'dependency', card: card.id, needs: missing };
    }
  }
  return { ok: true };
}

/** The facts a tap establishes (authored, e.g. `{ order: 'unordered' }`). */
export type ReadEffect = Readonly<Record<string, unknown>>;
const tidy = (s: string): string =>
  s
    .trim()
    .replace(/[.,;:!?]+$/u, '')
    .toLowerCase();

export function checkRead(
  targets: readonly { token: string; effect: ReadEffect }[],
  token: string,
): { ok: true; effect: ReadEffect } | { ok: false } {
  const t = tidy(token);
  const hit = targets.find(x => tidy(x.token) === t);
  return hit ? { ok: true, effect: hit.effect } : { ok: false };
}

export type LineOutcome =
  | { kind: 'unreadable'; reason: ChainFailure }
  | { kind: 'unfinished' }
  | { kind: 'mismatch'; at: number; shown: string }
  | Exclude<
      Match,
      | { kind: 'unfinished' }
      | { kind: 'mismatch' }
      | { kind: 'mutation' }
      | { kind: 'value_only' }
    >
  | {
      kind: 'mutation';
      id: MutationId;
      nodeId: string;
      strength: 'confirmed' | 'asked';
      misconceptionId: string;
      /**
       * A relation false somewhere: where (an engine value, `x=2`), shown as
       * its own math line with «جرّب بالعدد هذا».
       */
      at?: string;
    }
  | { kind: 'value_only'; misconceptionId: string }
  /**
   * A line with a letter that is not equal to his line before it (or to the
   * question's quantity), with no known slip: where it differs, when one
   * part of a fraction does (src/method/exprLine.ts).
   */
  | {
      kind: 'expr_wrong';
      where?: 'numerator' | 'denominator' | 'both' | 'whole';
      parentheses?: 'numerator' | 'denominator';
      /** A placement that is off (pack C): what is off, and the object (`B`, `(T)`). */
      place?: { code: PlaceCode; label: string };
    }
  /**
   * A goal he knew before writing, reached with no calculation shown
   * (src/method/exprLine.ts `skipped`): right, not credited, not a mistake.
   */
  | { kind: 'skipped'; node: GraphNode; what: 'start' | 'simplify' }
  /**
   * A relation line that is neither right nor a mistake
   * (src/method/relationLine.ts): an encadrement wider than asked, or < and
   * > mixed in one statement. Nothing is credited or counted.
   */
  | { kind: 'relation_note'; node: GraphNode; code: 'rel_wide' | 'rel_mixed' }
  /** A relation between numbers that is false (a sign read wrong, bounds reversed): wrong, no slip named. */
  | { kind: 'relation_wrong'; node: GraphNode }
  /**
   * A right limit line on the way that names a forme indéterminée
   * (src/method/limitLine.ts): a step on the way, and `form` as he wrote it
   * («forme indéterminée» and the form, on their own lines).
   */
  | { kind: 'limit_form'; node: GraphNode; form: string }
  /**
   * A limit line that is neither right nor a mistake: a lim body that is
   * another function with the same limit, a value given to a form, ∞ with no
   * sign. Nothing is credited or counted.
   */
  | { kind: 'limit_note'; node: GraphNode; code: `lim_${LimitNoteCode}` };

export interface LineEvaluation {
  readback: Readback | null;
  outcome: LineOutcome;
}

export function evaluateLine(input: {
  raw: string;
  graph: Graph;
  table: MutationTable;
  card: PlanCardKey;
  credited: ReadonlySet<string>;
  extra?: readonly ExtraCandidate[];
  /** Nodes whose calculation is on an earlier line (see MatchInput.worked). */
  worked?: ReadonlySet<string>;
  /** His accepted lines on this card, oldest first (a step written with a letter). */
  accepted?: readonly string[];
  /**
   * His accepted lines on the steps whose work counts for this one, oldest
   * first (a limit's value after its rewriting: `LimitSpec.workFrom`).
   */
  earlier?: readonly string[];
}): LineEvaluation {
  const lineNode = input.graph.nodes.find(
    n => n.planCard === input.card && n.main && isLineNode(n),
  );
  if (lineNode?.expr) {
    return {
      readback: null,
      outcome: exprOutcome(
        lineNode,
        input.graph,
        input.credited,
        input.accepted ?? [],
        input.raw,
      ),
    };
  }
  if (lineNode?.relation) {
    return {
      readback: null,
      outcome: relationOutcome(
        lineNode,
        input.graph,
        input.credited,
        input.accepted ?? [],
        input.raw,
      ),
    };
  }
  if (lineNode?.place) {
    return {
      readback: null,
      outcome: placeOutcome(lineNode, input.graph, input.credited, input.raw),
    };
  }
  if (lineNode?.limit) {
    return {
      readback: null,
      outcome: limitOutcome(
        lineNode,
        input.graph,
        input.credited,
        input.accepted ?? [],
        input.raw,
        input.earlier ?? [],
      ),
    };
  }
  const line = evalChain(input.raw, chainOpts(input.graph));
  if (line.kind === 'unreadable') {
    return {
      readback: null,
      outcome: { kind: 'unreadable', reason: line.reason },
    };
  }
  const rb = readback(input.raw);
  const m = matchLine({
    graph: input.graph,
    table: input.table,
    card: input.card,
    credited: input.credited,
    line,
    ...(input.extra && { extra: input.extra }),
    ...(input.worked && { worked: input.worked }),
  });
  switch (m.kind) {
    case 'unfinished':
      return { readback: rb, outcome: { kind: 'unfinished' } };
    case 'mismatch':
      return {
        readback: rb,
        outcome: {
          kind: 'mismatch',
          at: m.at,
          shown: mismatchLine(input.raw, m.at),
        },
      };
    case 'mutation':
      return {
        readback: rb,
        outcome: {
          kind: 'mutation',
          id: m.candidate.id,
          nodeId: m.candidate.nodeId,
          strength: m.strength,
          misconceptionId: `mut.${m.candidate.id}`,
        },
      };
    case 'value_only':
      return {
        readback: rb,
        outcome: {
          kind: 'value_only',
          misconceptionId: m.extra.misconceptionId,
        },
      };
    default:
      return { readback: rb, outcome: m };
  }
}

export interface ReviewedLine {
  /** `wrong_value`: set by `reviewSimilar` on his last line only (see there). */
  outcome: 'credit' | 'slip' | 'wrong_value' | 'other';
  nodeId?: string;
  /** The mutation id of a slip. */
  id?: string;
  /** A slip: `confirmed` when his calculation is the slip's own road, `asked` when only the value is («Mes erreurs» counts confirmed ones). */
  strength?: 'confirmed' | 'asked';
  /** Other nodes the same line settles (a limit's rewriting and its value, in one line). */
  also?: string[];
}

/**
 * A line of a similar question, looked at after he submits: credited for the
 * node it settles, labelled by the slip it matches, or neither. Every plan
 * card is tried (he may have written the steps in any order).
 */
export function reviewLine(
  graph: Graph,
  table: MutationTable,
  raw: string,
  credited: ReadonlySet<string>,
  /**
   * His right lines on the way of each step written with a letter, by node,
   * oldest first: the caller keeps it across his lines and this adds to it.
   */
  onTheWay: Map<string, string[]> = new Map(),
): ReviewedLine {
  // A similar question written with a letter: a line in the goal's form
  // settles its step (a goal he knew, after its calculation), a known wrong
  // line is its slip.
  for (const n of graph.nodes.filter(x => x.main && x.expr)) {
    const before = onTheWay.get(n.id) ?? [];
    const v = judgeExprLine(n.expr!, before, raw);
    if (v.kind === 'accepted' && v.final) {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'accepted') {
      onTheWay.set(n.id, [...before, raw]);
    }
    if (v.kind === 'wrong' && v.slip) {
      return {
        outcome: 'slip',
        id: v.slip,
        nodeId: n.id,
        strength: 'confirmed',
      };
    }
  }
  // A step written with relations: the same, with the relation judge.
  for (const n of graph.nodes.filter(x => x.main && x.relation)) {
    const before = onTheWay.get(n.id) ?? [];
    const v = judgeRelationLine(n.relation!, before, raw);
    if (v.kind === 'accepted' && v.final) {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'accepted') {
      onTheWay.set(n.id, [...before, raw]);
    }
    if (v.kind === 'wrong' && v.slip) {
      return {
        outcome: 'slip',
        id: v.slip,
        nodeId: n.id,
        strength: 'confirmed',
      };
    }
  }
  // A limit step: its rewriting and its value may end on one line.
  const limitNodes = graph.nodes.filter(x => x.main && x.limit);
  if (limitNodes.length > 0) {
    const finals: string[] = [];
    let limitSlip: ReviewedLine | null = null;
    for (const n of limitNodes) {
      const before = onTheWay.get(n.id) ?? [];
      const earlier = (n.limit!.workFrom ?? []).flatMap(
        id => onTheWay.get(id) ?? [],
      );
      const v = judgeLimitLine(n.limit!, before, raw, earlier);
      if (v.kind === 'accepted') {
        // Every right line is work for the steps after it (the rewriting before the value).
        onTheWay.set(n.id, [...before, raw]);
        if (v.final && !credited.has(n.id)) {
          finals.push(n.id);
        }
      }
      if (v.kind === 'wrong' && v.slip && !limitSlip) {
        limitSlip = {
          outcome: 'slip',
          id: v.slip,
          nodeId: n.id,
          strength: 'confirmed',
        };
      }
    }
    const last = finals.at(-1);
    if (last !== undefined) {
      return {
        outcome: 'credit',
        nodeId: last,
        ...(finals.length > 1 && { also: finals.slice(0, -1) }),
      };
    }
    if (limitSlip) {
      return limitSlip;
    }
  }
  const line = evalChain(raw, chainOpts(graph));
  if (line.kind === 'unreadable') {
    return { outcome: 'other' };
  }
  let slip: ReviewedLine | null = null;
  for (const card of graph.cards ?? URN_CARDS) {
    const m = matchLine({ graph, table, card, credited, line });
    // Without help he is not asked for the road: the value alone counts here.
    if (
      m.kind === 'credit' ||
      m.kind === 'support' ||
      m.kind === 'unexplained'
    ) {
      return { outcome: 'credit', nodeId: m.node.id };
    }
    if (m.kind === 'mutation' && !slip) {
      slip = {
        outcome: 'slip',
        id: m.candidate.id,
        nodeId: m.candidate.nodeId,
        strength: m.strength,
      };
    }
  }
  return slip ?? { outcome: 'other' };
}

/** A line on a step written with a letter, as an outcome of the board. */
function exprOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  accepted: readonly string[],
  raw: string,
): LineOutcome {
  const v = judgeExprLine(node.expr!, accepted, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'undetermined':
      return { kind: 'unreadable', reason: 'not_a_number' };
    case 'unchanged':
      return { kind: 'repeat', node };
    case 'skipped':
      return { kind: 'skipped', node, what: v.what };
    case 'mismatch': {
      const sides = exprSides(raw, exprLetters(node.expr!));
      const shown = sides
        .map((x, i) => (i === 0 ? x : `${i - 1 === v.at ? ' ≠ ' : ' = '}${x}`))
        .join('');
      return { kind: 'mismatch', at: v.at, shown };
    }
    case 'accepted':
      if (!v.final) {
        return { kind: 'support', node, derivation: 'exact' };
      }
      return credited.has(node.id)
        ? { kind: 'repeat', node }
        : {
            kind: 'credit',
            node,
            derivation: 'exact',
            unsimplified: false,
            completes: graph.nodes.every(
              x =>
                x.id === node.id ||
                !x.main ||
                x.planCard !== node.planCard ||
                credited.has(x.id),
            ),
          };
    case 'wrong':
      return v.slip
        ? {
            kind: 'mutation',
            id: v.slip as MutationId,
            nodeId: node.id,
            strength: 'confirmed',
            misconceptionId: `mut.${v.slip}`,
          }
        : {
            kind: 'expr_wrong',
            ...(v.where && { where: v.where }),
            ...(v.parentheses && { parentheses: v.parentheses }),
          };
  }
}

/** A counterexample x as the board shows it: exact when it is a rational, else a short decimal. */
export function shownX(x: number, exact?: Fraction | null): string {
  if (exact) {
    return exact[1] === 1 ? String(exact[0]) : `${exact[0]}/${exact[1]}`;
  }
  const a = Math.abs(x);
  if (a !== 0 && (a < 1e-3 || a >= 1e6)) {
    const e = Math.floor(Math.log10(a));
    const m = Number((x / 10 ** e).toPrecision(3));
    return `${String(m).replace('.', ',')}*10^(${e})`;
  }
  return String(Number(x.toPrecision(4))).replace('.', ',');
}

/** The credit of a line node, as `exprOutcome` gives it. */
function creditOf(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
): LineOutcome {
  return credited.has(node.id)
    ? { kind: 'repeat', node }
    : {
        kind: 'credit',
        node,
        derivation: 'exact',
        unsimplified: false,
        completes: graph.nodes.every(
          x =>
            x.id === node.id ||
            !x.main ||
            x.planCard !== node.planCard ||
            credited.has(x.id),
        ),
      };
}

/** A line on a limit step, as an outcome of the board. */
function limitOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  accepted: readonly string[],
  raw: string,
  earlier: readonly string[],
): LineOutcome {
  const v = judgeLimitLine(node.limit!, accepted, raw, earlier);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'undetermined':
      return { kind: 'unreadable', reason: 'not_a_number' };
    case 'unchanged':
      return { kind: 'repeat', node };
    case 'skipped':
      // The value with no work: a copy of the statement when it prints it,
      // else the value alone where a forme indéterminée needs the work.
      return node.limit!.given === true
        ? { kind: 'skipped', node, what: 'start' }
        : { kind: 'unexplained', node };
    case 'note':
      return { kind: 'limit_note', node, code: `lim_${v.code}` };
    case 'mismatch':
      return { kind: 'mismatch', at: v.at, shown: v.shown };
    case 'accepted':
      return v.final
        ? creditOf(node, graph, credited)
        : v.form !== undefined
        ? { kind: 'limit_form', node, form: v.form }
        : { kind: 'support', node, derivation: 'exact' };
    case 'wrong':
      return v.slip
        ? {
            kind: 'mutation',
            id: v.slip as MutationId,
            nodeId: node.id,
            strength: 'confirmed',
            misconceptionId: `mut.${v.slip}`,
          }
        : { kind: 'expr_wrong', where: 'whole' };
  }
}

/** A placement on the grid (pack C), as an outcome of the board. */
function placeOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  raw: string,
): LineOutcome {
  const v = judgePlaceLine(node.place!, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'right':
      return creditOf(node, graph, credited);
    case 'wrong':
      return { kind: 'expr_wrong', where: 'whole', place: { code: v.code, label: v.label } };
  }
}

/** A line on a step written with relations, as an outcome of the board. */
function relationOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  accepted: readonly string[],
  raw: string,
): LineOutcome {
  const v = judgeRelationLine(node.relation!, accepted, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'undetermined':
      return { kind: 'unreadable', reason: 'not_a_number' };
    case 'unchanged':
      return { kind: 'repeat', node };
    case 'skipped':
      return v.what === 'start'
        ? { kind: 'skipped', node, what: 'start' }
        : {
            kind: 'relation_note',
            node,
            code: v.what === 'wide' ? 'rel_wide' : 'rel_mixed',
          };
    case 'mismatch':
      return { kind: 'mismatch', at: v.at, shown: v.shown };
    case 'false':
      return { kind: 'relation_wrong', node };
    case 'accepted':
      return v.final
        ? creditOf(node, graph, credited)
        : { kind: 'support', node, derivation: 'exact' };
    case 'wrong':
      return v.slip
        ? {
            kind: 'mutation',
            id: v.slip as MutationId,
            nodeId: node.id,
            strength: 'confirmed',
            misconceptionId: `mut.${v.slip}`,
            ...(v.x !== undefined && { at: `x=${shownX(v.x, v.exact)}` }),
          }
        : { kind: 'expr_wrong', where: 'whole' };
  }
}
