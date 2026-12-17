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
import { judgeAreaLine, type AreaCode } from './areaLine';
import { judgePlaceLine, type PlaceCode } from './placeLine';
import { judgeRelationLine } from './relationLine';
import { judgeSystemLine } from './systemLine';
import { judgeTrigLine } from './trigLine';
import { judgeComplexBoardLine } from './complexLine';
import { judgePolyLine } from './polyLine';
import { judgeTableLine } from './tableLine';
import { judgeGeoClaimLine, type GeoClaimCode } from './geoLine';
import { judgeVectorLine } from './vectorLine';
import type { TableCode } from '../engine/signTable';
import { judgeIntervalLine, type IntervalCode } from './intervalLine';
import { judgeCircleLine, type CircleCode } from './circleLine';
import {
  evalChain,
  mismatchLine,
  withoutOwnLabel,
  type ChainFailure,
} from './lineChain';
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
      /**
       * A placement that is off (pack C): what is off, and the object (`B`,
       * `(T)`); an area region that is off (pack D): what is off, and the
       * border or lines (empty: an open part).
       */
      place?: { code: PlaceCode | AreaCode | TableCode | GeoClaimCode | IntervalCode | CircleCode | 'vec_false'; label: string };
      /**
       * Pack G1: a claim true on some positions of a free figure only («pas
       * toujours vrai»): the position where it fails, for the canvas.
       */
      figureAt?: number;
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
  | { kind: 'relation_note'; node: GraphNode; code: 'rel_wide' | 'rel_mixed' | 'geo_other' }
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
  if (lineNode?.area) {
    return {
      readback: null,
      outcome: areaOutcome(lineNode, input.graph, input.credited, input.raw),
    };
  }
  if (lineNode?.geoClaim) {
    // Pack G1 (`tpl.geo_claims`): a claim about the figure.
    return {
      readback: null,
      outcome: geoClaimOutcome(lineNode, input.graph, input.credited, input.accepted ?? [], input.raw),
    };
  }
  if (lineNode?.vector) {
    // Pack V1 (`line.vector`): a chain of vectors on the figure.
    return {
      readback: null,
      outcome: vectorOutcome(lineNode, input.graph, input.credited, input.accepted ?? [], input.raw),
    };
  }
  if (lineNode?.interval) {
    // Pack B2-line (comp.IntervalBuilder): his drawing, end by end.
    return {
      readback: null,
      outcome: intervalOutcome(lineNode, input.graph, input.credited, input.raw),
    };
  }
  if (lineNode?.circle) {
    // Pack F2 (comp.TrigCircle): his points, modulo 2π.
    return {
      readback: null,
      outcome: circleOutcome(lineNode, input.graph, input.credited, input.raw),
    };
  }
  if (lineNode?.table) {
    // Pack B2 (comp.TableBuilder): his table, row by row.
    return {
      readback: null,
      outcome: tableOutcome(lineNode, input.graph, input.credited, input.raw),
    };
  }
  if (lineNode?.system || lineNode?.trig || lineNode?.poly || lineNode?.complex) {
    // Pack F (`line.angle`, `tpl.trig` equations) and pack B2 (`tpl.polynomial`):
    // the same outcomes, with their own judge.
    return {
      readback: null,
      outcome: systemOutcome(
        lineNode,
        input.graph,
        input.credited,
        input.accepted ?? [],
        input.raw,
      ),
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
  // `f(-1) = 1` on the step labelled f(-1): the name is the step's own.
  const line = evalChain(
    withoutOwnLabel(
      input.raw,
      input.graph.nodes
        .filter(n => n.planCard === input.card && n.main)
        .map(n => n.label),
    ),
    chainOpts(input.graph),
  );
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
  let repWork = false;
  let arithWork = false;
  for (const n of graph.nodes.filter(x => x.main && x.expr)) {
    const before = onTheWay.get(n.id) ?? [];
    const v = judgeExprLine(n.expr!, before, raw);
    if (v.kind === 'accepted' && v.final) {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'accepted') {
      onTheWay.set(n.id, [...before, raw]);
      repWork ||= n.expr!.geo?.rep !== undefined;
      arithWork ||= n.expr!.arith !== undefined;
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
  // A right row on the way of a whole-number step (pack K: one division of
  // Euclid's ladder before the last) counts, with no step settled, as it does
  // on the board.
  if (arithWork) {
    return { outcome: 'credit' };
  }
  // A right line on the way in a repère (pack V2: →AD = (x + 2 ; y − 1) for an
  // unknown D) counts, with no step settled, as it does on the board.
  if (repWork) {
    // «L = B» for a meeting point L is also right on the way to L: a claim
    // the question asks (pack G1) settles its own step first (2s-gan-1 5.b).
    const claim = graph.nodes.find(
      x => x.main && x.geoClaim && judgeGeoClaimLine(x.geoClaim, [], raw).kind === 'right',
    );
    return claim ? { outcome: 'credit', nodeId: claim.id } : { outcome: 'credit' };
  }
  // A step written with relations: the same, with the relation judge. With
  // two relation steps (f(a) ≤ f(b) before the vertex, f(a) ≥ f(b) after it,
  // pack B2.4) a line right for one is a slip for the other: a step it is
  // right for wins, and a step already settled only takes a line that settles
  // it again (so his next value line reaches its own step).
  let relationWork = false;
  let relationSlip: ReviewedLine | undefined;
  for (const n of graph.nodes.filter(x => x.main && x.relation)) {
    const before = onTheWay.get(n.id) ?? [];
    const v = judgeRelationLine(n.relation!, before, raw);
    if (credited.has(n.id)) {
      relationWork ||= v.kind === 'accepted' && v.final;
      continue;
    }
    if (v.kind === 'accepted' && v.final) {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'accepted') {
      onTheWay.set(n.id, [...before, raw]);
      relationWork = true;
    }
    if (v.kind === 'wrong' && v.slip && relationSlip === undefined) {
      relationSlip = {
        outcome: 'slip',
        id: v.slip,
        nodeId: n.id,
        strength: 'confirmed',
      };
    }
  }
  if (relationSlip && !relationWork) {
    return relationSlip;
  }
  // A right line on the way (f(x) + 49/8 = 2(x − 5/4)², pack B2.2) counts,
  // with no step settled, as it does on the board.
  if (relationWork) {
    return { outcome: 'credit' };
  }
  // A table (pack B2.2, comp.TableBuilder): his whole table settles its step.
  for (const n of graph.nodes.filter(x => x.main && x.table)) {
    const v = judgeTableLine(n.table!, raw);
    if (v.kind === 'right' && v.done) {
      return { outcome: 'credit', nodeId: n.id };
    }
  }
  // A system step (pack B2): the same, with the system judge.
  let systemWork = false;
  for (const n of graph.nodes.filter(x => x.main && (x.system || x.trig || x.poly || x.complex))) {
    const before = onTheWay.get(n.id) ?? [];
    const v = n.system
      ? judgeSystemLine(n.system, before, raw)
      : n.poly
      ? judgePolyLine(n.poly, before, raw)
      : n.complex
      ? judgeComplexBoardLine(n.complex, before, raw)
      : judgeTrigLine(n.trig!, before, raw);
    if (v.kind === 'accepted' && v.final) {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'accepted') {
      onTheWay.set(n.id, [...before, raw]);
      systemWork = true;
    }
    if (v.kind === 'wrong' && v.slip) {
      return { outcome: 'slip', id: v.slip, nodeId: n.id, strength: 'confirmed' };
    }
  }
  // A right line on the way (y = 2x − 1, an equation times a number) counts,
  // with no step settled: a system has no value node to match.
  if (systemWork) {
    return { outcome: 'credit' };
  }
  // Points placed on a grid or a plane (packs C and J): his whole placement settles its step.
  for (const n of graph.nodes.filter(x => x.main && x.place)) {
    if (judgePlaceLine(n.place!, raw).kind === 'right') {
      return { outcome: 'credit', nodeId: n.id };
    }
  }
  // A claim about a figure (pack G1): the claim the step asks settles it.
  for (const n of graph.nodes.filter(x => x.main && x.geoClaim)) {
    const v = judgeGeoClaimLine(n.geoClaim!, [], raw);
    if (v.kind === 'right') {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'false' && v.slip !== undefined) {
      return { outcome: 'slip', id: v.slip, nodeId: n.id, strength: 'confirmed' };
    }
  }
  // A vector chain on a figure (pack V1): a right line on the way counts, its final form settles the step.
  let vectorWork = false;
  let vectorSlip: ReviewedLine | null = null;
  for (const n of graph.nodes.filter(x => x.main && x.vector)) {
    const before = onTheWay.get(n.id) ?? [];
    const v = judgeVectorLine(n.vector!, before, raw);
    if (v.kind === 'accepted' && v.final) {
      return { outcome: 'credit', nodeId: n.id };
    }
    if (v.kind === 'accepted') {
      onTheWay.set(n.id, [...before, raw]);
      vectorWork = true;
    }
    if (v.kind === 'wrong' && v.slip !== undefined && !vectorSlip) {
      vectorSlip = { outcome: 'slip', id: v.slip, nodeId: n.id, strength: 'confirmed' };
    }
  }
  if (vectorWork) {
    return { outcome: 'credit' };
  }
  if (vectorSlip) {
    return vectorSlip;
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
  const line = evalChain(
    withoutOwnLabel(
      raw,
      graph.nodes.filter(n => n.main && !n.expr).map(n => n.label),
    ),
    chainOpts(graph),
  );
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

/** A claim about a figure (pack G1, `tpl.geo_claims`), as an outcome of the board. */
function geoClaimOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  accepted: readonly string[],
  raw: string,
): LineOutcome {
  const v = judgeGeoClaimLine(node.geoClaim!, accepted, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'unchanged':
      return { kind: 'repeat', node };
    case 'right':
      return creditOf(node, graph, credited);
    case 'other':
      // True on the figure, but not what the step asks: nothing counted.
      return { kind: 'relation_note', node, code: 'geo_other' };
    case 'sometimes':
      return { kind: 'expr_wrong', where: 'whole', place: { code: 'geo_sometimes', label: '' }, figureAt: v.failsAt };
    case 'false':
      return v.slip !== undefined
        ? {
            kind: 'mutation',
            id: v.slip as MutationId,
            nodeId: node.id,
            strength: 'confirmed',
            misconceptionId: `mut.${v.slip}`,
          }
        : { kind: 'expr_wrong', where: 'whole', place: { code: 'geo_false', label: '' } };
  }
}

/** A vector line (pack V1, `line.vector`), as an outcome of the board. */
function vectorOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  accepted: readonly string[],
  raw: string,
): LineOutcome {
  const v = judgeVectorLine(node.vector!, accepted, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'unchanged':
      return { kind: 'repeat', node };
    case 'skipped':
      return { kind: 'skipped', node, what: 'start' };
    case 'accepted':
      return v.final ? creditOf(node, graph, credited) : { kind: 'support', node, derivation: 'exact' };
    case 'mismatch':
      return { kind: 'mismatch', at: v.at, shown: mismatchLine(raw, v.at) };
    case 'sometimes':
      return { kind: 'expr_wrong', where: 'whole', place: { code: 'geo_sometimes', label: '' }, figureAt: v.failsAt };
    case 'wrong':
      return v.slip !== undefined
        ? {
            kind: 'mutation',
            id: v.slip as MutationId,
            nodeId: node.id,
            strength: 'confirmed',
            misconceptionId: `mut.${v.slip}`,
          }
        : { kind: 'expr_wrong', where: 'whole', place: { code: 'vec_false', label: '' } };
  }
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

/** An area region (pack D, comp.AreaUnderCurve), as an outcome of the board. */
function areaOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  raw: string,
): LineOutcome {
  const v = judgeAreaLine(node.area!, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'right':
      return creditOf(node, graph, credited);
    case 'wrong':
      return { kind: 'expr_wrong', where: 'whole', place: { code: v.code, label: v.label } };
  }
}

/** A table (pack B2, comp.TableBuilder), as an outcome of the board. */
function tableOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  raw: string,
): LineOutcome {
  const v = judgeTableLine(node.table!, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'right':
      return v.done
        ? creditOf(node, graph, credited)
        : { kind: 'support', node, derivation: 'exact' };
    case 'wrong':
      return { kind: 'expr_wrong', where: 'whole', place: { code: v.code, label: v.label } };
  }
}

/** A drawing on a graduated line (pack B2-line, comp.IntervalBuilder), as an outcome of the board. */
function intervalOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  raw: string,
): LineOutcome {
  const v = judgeIntervalLine(node.interval!, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'right':
      return creditOf(node, graph, credited);
    case 'wrong':
      return { kind: 'expr_wrong', where: 'whole', place: { code: v.code, label: v.label } };
  }
}

/** Points on the trigonometric circle (pack F2, comp.TrigCircle), as an outcome of the board. */
function circleOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  raw: string,
): LineOutcome {
  const v = judgeCircleLine(node.circle!, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'right':
      return creditOf(node, graph, credited);
    case 'wrong':
      return { kind: 'expr_wrong', where: 'whole', place: { code: v.code, label: v.label } };
  }
}

/** A line on a system step (pack B2, `line.system`), as an outcome of the board. */
function systemOutcome(
  node: GraphNode,
  graph: Graph,
  credited: ReadonlySet<string>,
  accepted: readonly string[],
  raw: string,
): LineOutcome {
  const v = node.system
    ? judgeSystemLine(node.system, accepted, raw)
    : node.poly
    ? judgePolyLine(node.poly, accepted, raw)
    : node.complex
    ? judgeComplexBoardLine(node.complex, accepted, raw)
    : judgeTrigLine(node.trig!, accepted, raw);
  switch (v.kind) {
    case 'unreadable':
      return { kind: 'unreadable', reason: 'syntax' };
    case 'unchanged':
      return { kind: 'repeat', node };
    case 'skipped':
      return { kind: 'skipped', node, what: 'start' };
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
          }
        : { kind: 'expr_wrong', where: 'whole' };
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
