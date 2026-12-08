/**
 * Numbered-ball templates (docs/exercises/EX2_PROBABILITY.md): balls carry
 * numbers (`balls: [-1, 0, 0, 1, 2]`), `k` are drawn at once, and the events
 * and the random variable are read on the numbers. Four question shapes over
 * one vocabulary of nodes, so a result found in one question is reused in the
 * next (the total, P(B) = P(X = 0)):
 * - `num_same`: the k balls carry the same number (count, then divide); with
 *   `when` (an EventSpec, Pack 0) any event of the draw, counted by the
 *   engine (« deux à deux différents »: one ball of each number), its
 *   readings in `reads` (`["4*3*2"]`, each checked to be the count);
 * - `num_at_least`: at least one ball carries `value`, through the opposite
 *   event (no ball carries it);
 * - `num_law`: the law of X (`valueFn`, the product by default): its values
 *   (a pick), the value whose event is an earlier result (`reuseValue`), the
 *   other values, and the check that the probabilities add up to 1;
 * - `num_moments`: E(X), E(X²) and V(X).
 * Pack M (`tpl.law_general`): `num_law` takes `gain: {per, stake}` (X =
 * per × value − stake, a game with a stake) and `ask: "values"` (the values
 * of X as lines, « Montrer que X prend les valeurs −3, 2 et 7 »).
 *
 * Every value comes from the engine (`enumerateOutcomes`, `law`, the moments
 * of src/engine/probability.ts); a form is accepted only when it evaluates
 * exactly to its node's value (mutations.ts checks it). Several cards hold
 * more than one main node (the other values of the law): the card closes when
 * all of them are credited (mutations.ts `creditOf`).
 *
 * Wrong roads come from the real sessions of this exercise
 * (docs/samples/ex2_session_1_expected_planner.md): dividing by the balls
 * instead of the draws, taking the two balls 0 as one, ordered draws,
 * forgetting the draw with two 0, the opposite event's probability given as
 * the answer. A road that lands on the RIGHT value with these numbers
 * (5 × 2 = 10 draws, 3 balls without 0 = C(3,2) draws) is a trap, not a
 * credit (`traps`).
 *
 * Domain code, like the urn, binomial and tree templates.
 */
import { smallestNAtLeastOnce } from '../engine/atLeastOnce';
import { runEngineCall, type Experiment } from '../engine/calls';
import { evaluateExact, parseExpression } from '../engine/expression';
import { normalizeCounting } from '../engine/expression/counting';
import {
  EventSpecSchema,
  type EventSpec,
  enumerateOutcomes,
  expectation,
  law,
  secondMoment,
  variance,
  type Ball,
  type LawRow,
  type ValueFn,
} from '../engine/probability';
import {
  add,
  choose,
  div,
  EngineError,
  frac,
  mul,
  pow,
  sub,
  type Fraction,
} from '../engine/rational';
import { ratToDecimal, sameRat } from '../engine/rationalFormat';
import type { ExprSpec } from './exprLine';
import { chooseForms, type Graph, type GraphNode, type RawMutation } from './graph';
import type { IntLetter } from './intLetters';
import { lineLatex } from './lineChain';
import { IFF } from './lineSides';
import { relationContent, type EquivSpec } from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const ONE: Fraction = [1, 1];

/** A value as written alone. */
const s = (v: Fraction): string =>
  v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`;
/** A whole number as an operand: a negative one keeps its brackets. */
const w = (x: number): string => (x < 0 ? `(${x})` : String(x));
const unique = (xs: string[]): string[] => [...new Set(xs)];
const down = (n: number, m: number): string =>
  Array.from({ length: m }, (_, i) => String(n - i)).join('*');
const fallingValue = (n: number, m: number): number => {
  let p = 1;
  for (let i = 0; i < m; i++) {
    p *= n - i;
  }
  return p;
};
/** `C(n,k)` as a student writes it; `1` and `n` alone when k is 0 or 1. */
const chooseWritten = (n: number, k: number): string[] =>
  k === 0 ? ['1'] : k === 1 ? [String(n)] : chooseForms(n, k);

/** A node id for a value of X: `p_m2` for -2, `p_0`, `p_2`. */
export const valueNodeId = (x: number): string =>
  x < 0 ? `p_m${-x}` : `p_${x}`;

interface Data {
  values: number[];
  k: number;
  n: number;
  total: number;
  balls: Ball[];
}

function dataOf(args: Args): Data {
  const raw = args.balls;
  if (
    !Array.isArray(raw) ||
    raw.length < 2 ||
    !raw.every(x => typeof x === 'number' && Number.isInteger(x))
  ) {
    throw new EngineError(
      'a numbered-ball template needs balls: an array of whole numbers',
    );
  }
  const values = raw as number[];
  const k = args.k === undefined ? 2 : args.k;
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 1) {
    throw new EngineError('k must be a whole number of balls drawn');
  }
  if (k > values.length) {
    throw new EngineError('cannot draw more balls than the urn holds');
  }
  const balls: Ball[] = values.map((value, i) => ({
    id: String.fromCharCode(97 + i),
    value,
  }));
  return {
    values,
    k,
    n: values.length,
    total: choose(values.length, k),
    balls,
  };
}

/** How many balls carry each number, in increasing order of the number. */
function multiplicities(values: readonly number[]): Map<number, number> {
  const m = new Map<number, number>();
  for (const v of [...values].sort((a, b) => a - b)) {
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return m;
}

/**
 * The names of the event and of the universe on the notes (« p(G_3) »,
 * « card(E) »): `event` and `universe` of `num_same`, A and Ω by default.
 */
const LABEL_NAME = /^(\\Omega|\\overline\{[A-Z]\}|[A-Z])(_\{?\d{1,2}\}?)?$/;
function labelName(
  args: Args,
  key: 'event' | 'universe',
  fallback: string,
): string {
  const v = args[key];
  if (v === undefined) {
    return fallback;
  }
  if (typeof v !== 'string' || !LABEL_NAME.test(v)) {
    throw new EngineError(
      `${key} is a name in LaTeX (G_3, E, \\Omega, \\overline{A})`,
    );
  }
  return v;
}

/** The three nodes of the total card: ordered draws, orderings of one draw, all draws. */
function totalNodes(
  d: Data,
  bareTotal: boolean,
  universe = '\\Omega',
): GraphNode[] {
  const ord = fallingValue(d.n, d.k);
  const perDraw = fallingValue(d.k, d.k);
  return [
    {
      id: 'ord',
      planCard: 'total',
      role: 'support',
      unit: 'ordered',
      value: frac(ord),
      forms: [down(d.n, d.k)],
      bareOk: false,
      inputs: [],
      shape: { kind: 'falling', n: d.n, k: d.k },
      main: false,
    },
    {
      id: 'orderings',
      planCard: 'total',
      role: 'support',
      unit: 'ordered',
      value: frac(perDraw),
      forms: unique([down(d.k, d.k), down(d.k, d.k).replace(/\*1$/, '')]),
      bareOk: false,
      inputs: [],
      shape: { kind: 'factorial', k: d.k },
      main: false,
    },
    {
      id: 'total',
      planCard: 'total',
      role: 'total',
      unit: 'groups',
      value: frac(d.total),
      forms: chooseWritten(d.n, d.k),
      bareOk: bareTotal,
      inputs: ['ord', 'orderings'],
      shape: { kind: 'choose', n: d.n, k: d.k },
      main: true,
      ...(!bareTotal && { proof: true }),
      label: `\\text{card}(${universe})`,
    },
  ];
}

/** Wrong roads to the total (the same in every question of this urn). */
function totalRoads(d: Data): RawMutation[] {
  const distinct = multiplicities(d.values).size;
  return [
    { id: 'drop_division', nodeId: 'total', expr: down(d.n, d.k) },
    ...(distinct !== d.n && distinct >= d.k
      ? [
          {
            id: 'merges_identical_balls',
            nodeId: 'total',
            expr: chooseWritten(distinct, d.k)[0]!,
          },
        ]
      : []),
    { id: 'n_times_k', nodeId: 'total', expr: `${d.n}*${d.k}` },
  ];
}

/** Keeps the roads whose value differs from their node's as slips, the others as traps. */
function split(
  nodes: readonly GraphNode[],
  roads: readonly RawMutation[],
  valueOf: (expr: string) => Fraction | null,
): { slips: RawMutation[]; traps: RawMutation[] } {
  const slips: RawMutation[] = [];
  const traps: RawMutation[] = [];
  for (const r of roads) {
    const node = nodes.find(x => x.id === r.nodeId);
    const v = valueOf(r.expr);
    if (!node || v === null) {
      continue;
    }
    (sameRat(v, node.value) ? traps : slips).push(r);
  }
  return { slips, traps };
}

const valueOfExpr = (expr: string): Fraction | null => {
  const p = parseExpression(expr, { variables: [], constants: [] });
  return p.ok ? evaluateExact(p.ast) : null;
};

function graphOf(
  id: string,
  cards: readonly string[],
  nodes: GraphNode[],
  roads: readonly RawMutation[],
): Graph {
  const { slips, traps } = split(nodes, roads, valueOfExpr);
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: id,
    cards,
    mutate: (nd: GraphNode) => slips.filter(r => r.nodeId === nd.id),
    ...(traps.length > 0 && {
      traps: (nd: GraphNode) => traps.filter(r => r.nodeId === nd.id),
    }),
  };
}

// ---------------------------------------------------------------------------
// num_same: the k balls drawn carry the same number.

/**
 * p(E) for an event given as an EventSpec (`when`, Pack 0): the same three
 * cards, the count read by the engine on the draws (and again as p(E)),
 * the content's readings (`reads`) each checked to be that count.
 */
function buildSameEvent(args: Args): Graph {
  const d = dataOf(args);
  const r = EventSpecSchema.safeParse(args.when);
  if (!r.success) {
    throw new EngineError('num_same: when must be an event (an EventSpec)');
  }
  const when = r.data;
  const valueFn = valueFnOf(args);
  const fav = engineValue('num_same', 'count', { event: when, valueFn }, d)[0];
  if (fav === 0 || fav === d.total) {
    throw new EngineError('num_same: the event never holds, or always holds');
  }
  const result = frac(fav, d.total);
  const p = engineValue('num_same', 'probability', { event: when, valueFn }, d);
  if (!sameRat(p, result)) {
    throw new EngineError('num_same: the count and the probability disagree');
  }
  const rawReads = args.reads ?? [];
  if (!Array.isArray(rawReads) || !rawReads.every(x => typeof x === 'string')) {
    throw new EngineError('num_same: reads is a list of lines');
  }
  const reads = (rawReads as string[]).flatMap(line => {
    const c = normalizeCounting(line);
    const text = c.ok ? c.text : line;
    const v = valueOfExpr(text);
    if (!v || !sameRat(v, frac(fav))) {
      throw new EngineError(`num_same: the reading ${line} is not the count ${fav}`);
    }
    return unique([line, text]).filter(x => valueOfExpr(x) !== null);
  });
  const event = labelName(args, 'event', 'A');
  const nodes: GraphNode[] = [
    ...totalNodes(
      d,
      args.reuseTotal === true,
      labelName(args, 'universe', '\\Omega'),
    ),
    {
      id: 'fav',
      planCard: 'fav',
      role: 'part',
      unit: 'groups',
      value: frac(fav),
      forms: unique([String(fav), ...reads]),
      bareOk: true,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      label: `\\text{card}(${event})`,
    },
    {
      id: 'result',
      planCard: 'ratio',
      role: 'result',
      unit: 'ratio',
      value: result,
      forms: unique([
        `${fav}/${d.total}`,
        s(result),
        ...reads.map(x => `(${x})/${d.total}`),
      ]),
      bareOk: false,
      inputs: ['total', 'fav'],
      shape: { kind: 'ratio', num: 'fav', den: 'total' },
      main: true,
      reduced: true,
      label: `p(${event})`,
    },
  ];
  const roads: RawMutation[] = [
    ...totalRoads(d),
    { id: 'swap_numerator_denominator', nodeId: 'result', expr: `${d.total}/${fav}` },
    {
      id: 'ordered_instead_of_groups',
      nodeId: 'result',
      expr: `${fav}/${fallingValue(d.n, d.k)}`,
    },
  ];
  return graphOf('num_same', ['total', 'fav', 'ratio'], nodes, roads);
}

function buildSame(args: Args): Graph {
  if (args.when !== undefined) {
    return buildSameEvent(args);
  }
  const d = dataOf(args);
  const groups = [...multiplicities(d.values).entries()].filter(
    ([, m]) => m >= d.k,
  );
  if (groups.length === 0) {
    throw new EngineError('num_same: no number is carried by k balls');
  }
  const fav = groups.reduce((a, [, m]) => a + choose(m, d.k), 0);
  const favForms = unique([
    String(fav),
    groups.map(([, m]) => chooseWritten(m, d.k)[0]!).join('+'),
    groups.map(([, m]) => String(choose(m, d.k))).join('+'),
  ]);
  const result = frac(fav, d.total);
  const ballsSharing = groups.reduce((a, [, m]) => a + m, 0);
  const distinct = multiplicities(d.values).size;
  const event = labelName(args, 'event', 'A');
  const nodes: GraphNode[] = [
    ...totalNodes(
      d,
      args.reuseTotal === true,
      labelName(args, 'universe', '\\Omega'),
    ),
    {
      id: 'fav',
      planCard: 'fav',
      role: 'part',
      unit: 'groups',
      value: frac(fav),
      forms: favForms,
      // One draw, listed: "{0 ; 0}" is the whole reasoning.
      bareOk: true,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      label: `\\text{card}(${event})`,
    },
    {
      id: 'result',
      planCard: 'ratio',
      role: 'result',
      unit: 'ratio',
      value: result,
      forms: unique([`${fav}/${d.total}`, s(result)]),
      bareOk: false,
      inputs: ['total', 'fav'],
      shape: { kind: 'ratio', num: 'fav', den: 'total' },
      main: true,
      reduced: true,
      label: `p(${event})`,
    },
  ];
  const roads: RawMutation[] = [
    ...totalRoads(d),
    // The balls that carry the shared number, not the draws they make.
    ...(ballsSharing !== fav
      ? [{ id: 'counts_balls_not_draws', nodeId: 'fav', expr: String(ballsSharing) }]
      : []),
    // Each number with itself, as if a ball could be drawn twice.
    ...(distinct !== fav
      ? [{ id: 'ball_drawn_twice', nodeId: 'fav', expr: String(distinct) }]
      : []),
    { id: 'swap_numerator_denominator', nodeId: 'result', expr: `${d.total}/${fav}` },
    {
      id: 'counts_balls_not_pairs',
      nodeId: 'result',
      expr: `${ballsSharing}/${d.n}`,
    },
    {
      id: 'ordered_instead_of_groups',
      nodeId: 'result',
      expr: `${fav}/${fallingValue(d.n, d.k)}`,
    },
  ];
  return graphOf('num_same', ['total', 'fav', 'ratio'], nodes, roads);
}

// ---------------------------------------------------------------------------
// num_at_least: at least one ball carries `value`, through the opposite event.

function intArg(args: Args, key: string): number {
  const v = args[key];
  if (typeof v !== 'number' || !Number.isInteger(v)) {
    throw new EngineError(`template argument ${key} must be a whole number`);
  }
  return v;
}

function buildAtLeast(args: Args): Graph {
  const d = dataOf(args);
  const value = intArg(args, 'value');
  const m = d.values.filter(x => x === value).length;
  const others = d.n - m;
  if (m === 0 || others < d.k) {
    throw new EngineError(
      'num_at_least: the number must be on a ball, and enough balls must be left without it',
    );
  }
  const none = choose(others, d.k);
  const pNone = frac(none, d.total);
  const fav = d.total - none;
  const result = sub(ONE, pNone);
  const label = `p(\\overline{B})`;
  const noneForms = chooseWritten(others, d.k);
  // Drawn two at a time: one ball with the number and one without, or two with it.
  const direct =
    d.k === 2
      ? unique([
          `${m}*${others}+${choose(m, 2)}`,
          `${m * others}+${choose(m, 2)}`,
        ])
      : [];
  const nodes: GraphNode[] = [
    ...totalNodes(d, args.reuseTotal === true),
    {
      id: 'none',
      planCard: 'none',
      role: 'part',
      unit: 'groups',
      value: frac(none),
      forms: noneForms,
      bareOk: false,
      inputs: [],
      shape: { kind: 'choose', n: others, k: d.k },
      main: false,
      proof: true,
      label: '\\text{card}(\\overline{B})',
    },
    {
      id: 'p_none',
      planCard: 'none',
      role: 'part',
      unit: 'ratio',
      value: pNone,
      forms: unique([
        `${none}/${d.total}`,
        s(pNone),
        ...noneForms.map(f => `(${f})/${d.total}`),
      ]),
      bareOk: false,
      inputs: ['none', 'total'],
      shape: { kind: 'ratio', num: 'none', den: 'total' },
      main: true,
      reduced: true,
      label,
    },
    {
      id: 'fav',
      planCard: 'result',
      role: 'support',
      unit: 'groups',
      value: frac(fav),
      forms: unique([`${d.total}-${none}`, ...direct]),
      bareOk: false,
      inputs: ['total', 'none'],
      shape: { kind: 'difference', of: ['total', 'none'] },
      main: false,
      label: '\\text{card}(B)',
    },
    {
      id: 'result',
      planCard: 'result',
      role: 'result',
      unit: 'ratio',
      value: result,
      forms: unique([
        `1-${s(pNone)}`,
        `1-${none}/${d.total}`,
        `(${d.total}-${none})/${d.total}`,
        `${fav}/${d.total}`,
        ...direct.map(f => `(${f})/${d.total}`),
      ]),
      bareOk: false,
      inputs: ['p_none'],
      shape: { kind: 'difference', of: ['total', 'p_none'] },
      main: true,
      // « Montrer que » prints the result: the calculation is what he shows.
      proof: true,
      reduced: true,
      label: 'p(B)',
    },
  ];
  const roads: RawMutation[] = [
    ...totalRoads(d),
    // The balls without the number, not the draws they make (equal when k = 2 and 3 balls).
    { id: 'counts_balls_not_draws', nodeId: 'none', expr: String(others) },
    { id: 'drop_division', nodeId: 'none', expr: down(others, d.k) },
    // The real session: the balls over the balls.
    { id: 'counts_balls_not_pairs', nodeId: 'p_none', expr: `${others}/${d.n}` },
    {
      id: 'ordered_instead_of_groups',
      nodeId: 'p_none',
      expr: `${fallingValue(others, d.k)}/${d.total}`,
    },
    // The opposite event's probability given as the answer.
    { id: 'forgot_one_minus', nodeId: 'result', expr: `${none}/${d.total}` },
    { id: 'counts_balls_not_pairs', nodeId: 'result', expr: `1-${others}/${d.n}` },
    ...(d.k === 2 && m >= 2
      ? [
          // Counted directly, the draw with two balls carrying the number is forgotten.
          {
            id: 'misses_double_draw',
            nodeId: 'result',
            expr: `${m}*${others}/${d.total}`,
          },
          // "Not B" taken as "exactly one ball carries it".
          {
            id: 'complement_partial_event',
            nodeId: 'result',
            expr: `1-${m}*${others}/${d.total}`,
          },
        ]
      : []),
    { id: 'swap_numerator_denominator', nodeId: 'result', expr: `${d.total}/${fav}` },
  ];
  return graphOf(
    'num_at_least',
    ['total', 'none', 'result'],
    nodes,
    roads,
  );
}

// ---------------------------------------------------------------------------
// num_law: the law of X.

function valueFnOf(args: Args): ValueFn {
  const f = args.valueFn ?? 'product';
  if (f !== 'product' && f !== 'sum' && f !== 'max' && f !== 'min') {
    throw new EngineError('valueFn must be product, sum, max or min');
  }
  return f;
}

function lawOf(d: Data, fn: ValueFn, gain: Gain | null = null): LawRow[] {
  const rows = law(fn, enumerateOutcomes(d.balls, 'simultaneous', d.k));
  return gain === null
    ? rows
    : rows
        .map(r => ({ ...r, value: gain.per * r.value - gain.stake }))
        .sort((a, b) => a.value - b.value);
}

/**
 * Pack M (`tpl.law_general`): X is a gain, `per` for each unit of the value
 * read on the draw (a red ball counted with `valueFn: "sum"` on balls 0 and
 * 1) minus the `stake` paid: X = per × value − stake. Absent: X is the value.
 */
interface Gain {
  per: number;
  stake: number;
}
function gainOf(args: Args): Gain | null {
  const g = args.gain;
  if (g === undefined) {
    return null;
  }
  const o = (g ?? {}) as Record<string, unknown>;
  const per = o.per;
  const stake = o.stake ?? 0;
  if (
    typeof per !== 'number' ||
    !Number.isInteger(per) ||
    per === 0 ||
    typeof stake !== 'number' ||
    !Number.isInteger(stake)
  ) {
    throw new EngineError('num_law: gain is { per: a whole number ≠ 0, stake?: a whole number }');
  }
  return { per, stake };
}

/** The values of X as a student lists them, in increasing order. */
export function lawValues(args: Args): number[] {
  const d = dataOf(args);
  return lawOf(d, valueFnOf(args), gainOf(args)).map(r => r.value);
}

/**
 * `ask: "values"` with a gain (« Montrer que les valeurs prises par X sont
 * −3, 2 et 7 »): one line per value read on the draw, per × value − stake.
 */
function buildGainValues(args: Args, gain: Gain): Graph {
  const d = dataOf(args);
  const base = lawOf(d, valueFnOf(args));
  const nodes: GraphNode[] = [];
  const roads: RawMutation[] = [];
  for (const r of base) {
    const x = gain.per * r.value - gain.stake;
    const id = `v${valueNodeId(x).slice(1)}`;
    const times = [`${w(gain.per)}*${w(r.value)}`, `${w(r.value)}*${w(gain.per)}`];
    nodes.push({
      id,
      planCard: 'values',
      role: 'part',
      unit: 'count',
      value: frac(x),
      forms: unique([
        ...times.map(t => `${t}-${w(gain.stake)}`),
        `${w(gain.per * r.value)}-${w(gain.stake)}`,
      ]),
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      proof: true,
      label: `X`,
    });
    roads.push(
      { id: 'stake_forgotten', nodeId: id, expr: times[0]! },
      { id: 'stake_added', nodeId: id, expr: `${times[0]!}+${w(gain.stake)}` },
    );
  }
  return graphOf('num_law', ['values'], nodes, roads);
}

function buildLaw(args: Args): Graph {
  const gain = gainOf(args);
  if (args.ask !== undefined && args.ask !== 'values') {
    throw new EngineError('num_law: ask is "values" (with a gain) or absent (the law)');
  }
  if (args.ask === 'values') {
    if (!gain) {
      throw new EngineError('num_law: ask "values" needs a gain (the values are then lines)');
    }
    return buildGainValues(args, gain);
  }
  const d = dataOf(args);
  const rows = lawOf(d, valueFnOf(args), gain);
  const reuse = args.reuseValue === undefined ? null : intArg(args, 'reuseValue');
  if (reuse !== null && !rows.some(r => r.value === reuse)) {
    throw new EngineError(`num_law: X never takes the value ${reuse}`);
  }
  if (rows.length < 2) {
    throw new EngineError('num_law: X takes one value only');
  }
  const pForms = (r: LawRow): string[] =>
    unique([`${r.outcomes.length}/${d.total}`, s(r.p)]);
  const nodes: GraphNode[] = rows.map(r => ({
    id: valueNodeId(r.value),
    planCard: r.value === reuse ? 'reuse' : 'others',
    role: 'part',
    unit: 'ratio',
    value: r.p,
    forms: pForms(r),
    // The value found in an earlier question (P(X = 0) = P(B)) is reused as it is.
    bareOk: r.value === reuse,
    inputs: [],
    shape: { kind: 'ratio', num: 'fav', den: 'total' },
    main: true,
    reduced: true,
    label: `p(X = ${r.value})`,
  }));
  const sorted = rows.map(r => s(r.p));
  const byWeight = [...rows]
    .sort((a, b) => b.outcomes.length - a.outcomes.length)
    .map(r => s(r.p));
  nodes.push({
    id: 'sum',
    planCard: 'check',
    role: 'result',
    unit: 'ratio',
    value: ONE,
    forms: unique([sorted.join('+'), byWeight.join('+')]),
    bareOk: false,
    inputs: nodes.map(n => n.id),
    shape: { kind: 'product', of: [] },
    main: true,
    proof: true,
    label: '\\sum p_i',
  });
  const roads: RawMutation[] = [];
  for (const r of rows) {
    const id = valueNodeId(r.value);
    const c = r.outcomes.length;
    roads.push(
      { id: 'counts_balls_not_pairs', nodeId: id, expr: `${c}/${d.n}` },
      { id: 'ordered_instead_of_groups', nodeId: id, expr: `${c}/${fallingValue(d.n, d.k)}` },
      { id: 'swap_numerator_denominator', nodeId: id, expr: `${d.total}/${c}` },
    );
  }
  if (reuse !== null) {
    const row = rows.find(r => r.value === reuse)!;
    const c = row.outcomes.length;
    const id = valueNodeId(reuse);
    roads.push(
      // The opposite event's probability (no ball 0) for {X = 0}.
      {
        id: 'confuses_event_and_complement',
        nodeId: id,
        expr: `${d.total - c}/${d.total}`,
      },
    );
  }
  // A value left out of the sum.
  for (const r of rows) {
    const rest = rows.filter(x => x !== r).map(x => s(x.p));
    if (rest.length >= 2) {
      roads.push({ id: 'law_sum_not_one', nodeId: 'sum', expr: rest.join('+') });
    }
  }
  return graphOf('num_law', ['values', 'reuse', 'others', 'check'], nodes, roads);
}

// ---------------------------------------------------------------------------
// num_moments: E(X), E(X²), V(X).

function buildMoments(args: Args): Graph {
  const d = dataOf(args);
  const rows = lawOf(d, valueFnOf(args));
  const e = expectation(rows).fraction;
  const e2 = secondMoment(rows).fraction;
  const v = variance(rows).fraction;
  const weighted = (f: (x: number) => number) =>
    rows.map(r => `${w(f(r.value))}*${s(r.p)}`).join('+');
  const weightedNoZero = (f: (x: number) => number) =>
    rows
      .filter(r => f(r.value) !== 0)
      .map(r => `${w(f(r.value))}*${s(r.p)}`)
      .join('+');
  const sq = (x: number) => x * x;
  const ms = (x: Fraction): string => (x[0] < 0 ? `(${s(x)})` : s(x));
  const nodes: GraphNode[] = [
    {
      id: 'mean',
      planCard: 'mean',
      role: 'part',
      unit: 'ratio',
      value: e,
      forms: unique([weighted(x => x), weightedNoZero(x => x)]),
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      proof: true,
      reduced: true,
      label: 'E(X)',
    },
    {
      id: 'square',
      planCard: 'square',
      role: 'part',
      unit: 'ratio',
      value: e2,
      forms: unique([weighted(sq), weightedNoZero(sq)]),
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      proof: true,
      reduced: true,
      label: 'E(X^2)',
    },
    {
      id: 'var',
      planCard: 'var',
      role: 'result',
      unit: 'ratio',
      value: v,
      forms: unique([
        `${s(e2)}-${ms(e)}*${ms(e)}`,
        `${s(e2)}-${s(frac(e[0] * e[0], e[1] * e[1]))}`,
      ]),
      bareOk: false,
      inputs: ['mean', 'square'],
      shape: { kind: 'difference', of: ['square', 'mean'] },
      main: true,
      proof: true,
      reduced: true,
      label: 'V(X)',
    },
  ];
  const distinct = rows.map(r => r.value);
  const eSquared = frac(e[0] * e[0], e[1] * e[1]);
  const roads: RawMutation[] = [
    // The values averaged as if they were equally likely.
    {
      id: 'mean_of_values_unweighted',
      nodeId: 'mean',
      expr: `(${distinct.map(w).join('+')})/${distinct.length}`,
    },
    // The signs dropped: every value counted as positive.
    {
      id: 'mean_drops_signs',
      nodeId: 'mean',
      expr: rows.map(r => `${Math.abs(r.value)}*${s(r.p)}`).join('+'),
    },
    // The square of the mean for the mean of the squares.
    { id: 'square_of_mean', nodeId: 'square', expr: `${ms(e)}*${ms(e)}` },
    // A negative value squared keeps its sign.
    {
      id: 'square_keeps_sign',
      nodeId: 'square',
      expr: rows
        .map(r => `${w(r.value < 0 ? -(r.value * r.value) : r.value * r.value)}*${s(r.p)}`)
        .join('+'),
    },
    // E(X) subtracted instead of E(X)².
    { id: 'variance_forgets_square', nodeId: 'var', expr: `${s(e2)}-${ms(e)}` },
    // The square of a negative mean added.
    { id: 'variance_adds_square', nodeId: 'var', expr: `${s(e2)}+${s(eSquared)}` },
    // The two terms the other way round.
    { id: 'variance_reversed', nodeId: 'var', expr: `${s(eSquared)}-${s(e2)}` },
  ];
  return graphOf('num_moments', ['mean', 'square', 'var'], nodes, roads);
}

// ---------------------------------------------------------------------------
// num_repeat_law / num_repeat_mean: the trial repeated n times with the balls
// put back (question 3). Y counts the successes, so it is binomial B(n, p);
// n stays a letter: his lines are formulas in n (src/method/exprLine.ts).

function fractionArg(args: Args, key: string): Fraction {
  const a = args[key];
  if (
    !Array.isArray(a) ||
    a.length !== 2 ||
    !a.every(x => typeof x === 'number' && Number.isInteger(x)) ||
    (a[1] as number) <= 0
  ) {
    throw new EngineError(`template argument ${key} must be [num, den]`);
  }
  return frac(a[0] as number, a[1] as number);
}

const fx = (v: Fraction): string => `(${s(v)})`;

/** The empty value of a step written with a letter (never read: `expr` is). */
const NO_VALUE: Fraction = [0, 1];

function exprNode(
  id: string,
  card: string,
  role: GraphNode['role'],
  expr: GraphNode['expr'],
  label: string,
): GraphNode {
  return {
    id,
    planCard: card,
    role,
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label,
    ...(expr && { expr }),
  };
}

/** C(n,k) p^k q^(n−k) written in n, for k = 0, 1, 2. */
function termInN(k: number, p: Fraction, q: Fraction): string {
  const pk = k === 0 ? '' : k === 1 ? `${fx(p)}*` : `${fx(p)}^${k}*`;
  const qPow = k === 0 ? 'n' : `(n-${k})`;
  const count = k === 0 ? '' : k === 1 ? 'n*' : `n*(n-1)/2*`;
  return `${count}${pk}${fx(q)}^${qPow}`;
}

function buildRepeatLaw(args: Args): Graph {
  if (args.k === 'at_least_one') {
    return buildRepeatAtLeastOne(args);
  }
  if (args.k === 'any') {
    return buildRepeatLawAny(args);
  }
  const p = fractionArg(args, 'p');
  const q = sub(ONE, p);
  const k = args.k === undefined ? 1 : intArg(args, 'k');
  if (k < 0 || k > 2) {
    throw new EngineError('num_repeat_law: k is 0, 1 or 2');
  }
  const ref = termInN(k, p, q);
  const knownWrong = [
    // The count of sequences forgotten: one sequence only.
    ...(k > 0
      ? [{ expr: termInN(k, p, q).replace(/^n\*(\(n-1\)\/2\*)?/, ''), id: 'forgets_count' }]
      : []),
    // The failures raised to n instead of n − k.
    ...(k > 0
      ? [{ expr: ref.replace(`^(n-${k})`, '^n'), id: 'failures_power_n' }]
      : []),
    // Success and failure exchanged.
    { expr: termInN(k, q, p), id: 'swaps_success_failure' },
  ];
  const nodes: GraphNode[] = [
    {
      id: 'p_trial',
      planCard: 'p',
      role: 'part',
      unit: 'ratio',
      value: p,
      forms: [s(p)],
      // The probability of one trial is a result found before (p(B)).
      bareOk: true,
      inputs: [],
      shape: { kind: 'ratio', num: 'fav', den: 'total' },
      main: true,
      label: 'p',
    },
    exprNode(
      'law_k',
      'law',
      'result',
      { variable: 'n', ref, goals: [], knownWrong },
      `P(Y = ${k})`,
    ),
  ];
  const roads: RawMutation[] = [
    { id: 'p_of_complement', nodeId: 'p_trial', expr: s(q) },
  ];
  return graphOf('num_repeat_law', ['type', 'p', 'law'], nodes, roads);
}

function buildRepeatMean(args: Args): Graph {
  const p = fractionArg(args, 'p');
  const q = sub(ONE, p);
  if (args.ask === 'mean') {
    // D126: « l'espérance de X en fonction de n », asked alone (2026 C Ex2 2b):
    // cards `type` (a pick: binomial), `p` (one trial's success), `mean` (n p).
    return graphOf(
      'num_repeat_mean',
      ['type', 'p', 'mean'],
      [
        pTrialNode(p),
        exprNode(
          'mean_n',
          'mean',
          'result',
          {
            variable: 'n',
            ref: `n*${fx(p)}`,
            goals: [],
            knownWrong: [
              { expr: `n*${fx(p)}*${fx(q)}`, id: 'variance_for_mean' },
              { expr: `n*${fx(q)}`, id: 'swaps_success_failure' },
              { expr: s(p), id: 'mean_of_one_trial_for_n' },
            ],
          },
          'E(X)',
        ),
      ],
      [pOfComplement(q)],
    );
  }
  if (args.ask !== undefined) {
    throw new EngineError('num_repeat_mean: ask is "mean" or absent');
  }
  const target = fractionArg(args, 'target');
  const bound = frac(target[0] * p[1], target[1] * p[0]);
  const nMin = args.nMin === undefined ? 1 : intArg(args, 'nMin');
  const smallest = Math.max(nMin, Math.ceil(bound[0] / bound[1]));
  const nodes: GraphNode[] = [
    exprNode(
      'mean_n',
      'mean',
      'part',
      {
        variable: 'n',
        ref: `n*${fx(p)}`,
        goals: [],
        knownWrong: [
          { expr: `n*${fx(p)}*${fx(q)}`, id: 'variance_for_mean' },
          { expr: `n*${fx(q)}`, id: 'swaps_success_failure' },
        ],
      },
      'E(Y)',
    ),
    {
      id: 'bound',
      planCard: 'bound',
      role: 'part',
      unit: 'ratio',
      value: bound,
      forms: unique([
        `${s(target)}/${fx(p)}`,
        `${s(target)}*${p[1]}/${p[0]}`,
        s(bound),
      ]),
      bareOk: false,
      inputs: ['mean_n'],
      shape: { kind: 'ratio', num: 'target', den: 'p' },
      main: true,
      proof: true,
      label: 'n \\ge',
    },
    {
      id: 'smallest',
      planCard: 'smallest',
      role: 'result',
      unit: 'count',
      value: frac(smallest),
      forms: [String(smallest)],
      // The first whole number past the bound: the bound is his line before.
      bareOk: true,
      inputs: ['bound'],
      shape: { kind: 'product', of: [] },
      main: true,
      label: 'n',
    },
  ];
  const roads: RawMutation[] = [
    // Multiplied by p instead of divided.
    { id: 'solve_multiplies', nodeId: 'bound', expr: `${s(target)}*${fx(p)}` },
    // The whole number below the bound.
    ...(Math.floor(bound[0] / bound[1]) !== smallest &&
    Math.floor(bound[0] / bound[1]) >= 1
      ? [
          {
            id: 'rounds_down',
            nodeId: 'smallest',
            expr: String(Math.floor(bound[0] / bound[1])),
          },
        ]
      : []),
  ];
  return graphOf(
    'num_repeat_mean',
    ['mean', 'bound', 'smallest'],
    nodes,
    roads,
  );
}

// ---------------------------------------------------------------------------
// D126, the probability pieces of bac wave 1 (docs/bac/maths/CAPABILITIES_PLAN.md,
// « Probability pieces (D126) »).

/** A probability strictly between 0 and 1 (a trial that can succeed and fail). */
function properFraction(args: Args, key: string, what: string): Fraction {
  const v = fractionArg(args, key);
  if (!(v[0] > 0 && v[0] < v[1])) {
    throw new EngineError(`${what}: ${key} must be strictly between 0 and 1`);
  }
  return v;
}

/** A label as the exam writes it (LaTeX), or the fallback. */
function labelArg(args: Args, key: string, fallback: string): string {
  const v = args[key];
  if (v === undefined) {
    return fallback;
  }
  if (typeof v !== 'string' || v.trim() === '' || v.length > 60) {
    throw new EngineError(`${key} is a short LaTeX label`);
  }
  return v;
}

/** A value as it may be written: the fraction, and its decimal when it has one (`1/100`, `0,01`). */
const writingsOf = (v: Fraction): string[] =>
  unique([s(v), ...(v[1] !== 1 ? [ratToDecimal(v)] : [])].filter(
    (x): x is string => x !== null,
  ));

// num_law_event: an event of X read on its law (2025 C Ex1 2c, P(X ≤ E(X))):
// where the bound sits among the values of X (a pick, card `compare`: E(X) =
// −0,4 placed on the line), which values are in the event (a pick, card
// `values`), then the sum of their probabilities (card `sum`). `values` are
// the values of X in the event.

function intList(args: Args, key: string): number[] {
  const v = args[key];
  if (
    !Array.isArray(v) ||
    v.length === 0 ||
    !v.every(x => typeof x === 'number' && Number.isInteger(x))
  ) {
    throw new EngineError(`${key} must be a list of whole numbers`);
  }
  if (new Set(v).size !== v.length) {
    throw new EngineError(`${key} lists a value twice`);
  }
  return [...(v as number[])].sort((a, b) => a - b);
}

const experimentOf = (d: Data): Experiment => ({
  urn: d.balls,
  draw: 'simultaneous',
  k: d.k,
});

function engineValue(
  what: string,
  fn: string,
  callArgs: unknown,
  d: Data,
): Fraction {
  const r = runEngineCall({ fn, args: callArgs }, { experiment: experimentOf(d) });
  if (!r.ok) {
    throw new EngineError(`${what}: ${r.error}`);
  }
  return r.value;
}

function buildLawEvent(args: Args): Graph {
  const d = dataOf(args);
  const fn = valueFnOf(args);
  const rows = lawOf(d, fn);
  const values = intList(args, 'values');
  for (const v of values) {
    if (!rows.some(r => r.value === v)) {
      throw new EngineError(`num_law_event: X never takes the value ${v}`);
    }
  }
  if (values.length === rows.length) {
    throw new EngineError('num_law_event: the event holds every value of X');
  }
  const inside = rows.filter(r => values.includes(r.value));
  const outside = rows.filter(r => !values.includes(r.value));
  const sumOf = (rs: readonly LawRow[]): Fraction =>
    rs.reduce<Fraction>((a, r) => add(a, r.p), [0, 1]);
  const value = sumOf(inside);
  const eq = (v: number): EventSpec => ({ id: 'value_eq', args: { value: v } });
  const event: EventSpec =
    values.length === 1
      ? eq(values[0]!)
      : { id: 'or', args: { events: values.map(eq) } };
  // Two roads, one number: the law's rows, and the draws counted again.
  const counted = engineValue(
    'num_law_event',
    'probability',
    { event, valueFn: fn },
    d,
  );
  if (!sameRat(counted, value)) {
    throw new EngineError('num_law_event: the law and the draws disagree');
  }
  const written = (rs: readonly LawRow[]) => rs.map(r => s(r.p)).join('+');
  const nodes: GraphNode[] = [
    {
      id: 'event',
      planCard: 'sum',
      role: 'result',
      unit: 'ratio',
      value,
      forms: unique([
        written(inside),
        inside.map(r => `${r.outcomes.length}/${d.total}`).join('+'),
        `(${inside.map(r => r.outcomes.length).join('+')})/${d.total}`,
        `1-(${written(outside)})`,
      ]),
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      proof: true,
      reduced: true,
      label: labelArg(args, 'label', 'p(X \\in A)'),
    },
  ];
  const roads: RawMutation[] = [];
  // A value next to the event taken in (« 0 ≤ −0,4 », −0,4 rounded to 0).
  const lo = inside[0]!.value;
  const hi = inside[inside.length - 1]!.value;
  const below = [...outside].reverse().find(r => r.value < lo);
  const above = outside.find(r => r.value > hi);
  for (const r of [above, below]) {
    if (r) {
      const more = [...inside, r].sort((a, b) => a.value - b.value);
      roads.push({
        id: 'law_event_extra_value',
        nodeId: 'event',
        expr: written(more),
      });
    }
  }
  // A value of the event left out.
  if (inside.length >= 2) {
    for (const r of inside) {
      roads.push({
        id: 'law_event_missing_value',
        nodeId: 'event',
        expr: written(inside.filter(x => x !== r)),
      });
    }
  }
  // The other values: the opposite event.
  roads.push({
    id: 'confuses_event_and_complement',
    nodeId: 'event',
    expr: written(outside),
  });
  return graphOf('num_law_event', ['compare', 'values', 'sum'], nodes, roads);
}

// num_conditional: P(A/B) = P(A ∩ B)/P(B) on the numbered-ball urn (2025 C
// Ex1 3, P((X = 0)/M)): cards `inter` (P(A ∩ B), read on the draws), `given`
// (P(B), an earlier result read again with `reuseGiven`), `quotient`.

function eventArg(args: Args, key: string): EventSpec {
  const r = EventSpecSchema.safeParse(args[key]);
  if (!r.success) {
    throw new EngineError(`num_conditional: ${key} must be an event`);
  }
  return r.data;
}

function buildConditional(args: Args): Graph {
  const d = dataOf(args);
  const fn = valueFnOf(args);
  const event = eventArg(args, 'event');
  const given = eventArg(args, 'given');
  const both: EventSpec = { id: 'and', args: { events: [event, given] } };
  const cnt = (e: EventSpec) =>
    engineValue('num_conditional', 'count', { event: e, valueFn: fn }, d)[0];
  const total = engineValue('num_conditional', 'outcomeCount', {}, d)[0];
  const cBoth = cnt(both);
  const cGiven = cnt(given);
  const cEvent = cnt(event);
  if (cBoth === 0 || cGiven === cBoth) {
    throw new EngineError(
      'num_conditional: the events must meet, and the given one must hold elsewhere too',
    );
  }
  const pBoth = frac(cBoth, total);
  const pGiven = frac(cGiven, total);
  const pEvent = frac(cEvent, total);
  const result = engineValue(
    'num_conditional',
    'probability',
    { event, valueFn: fn, given },
    d,
  );
  if (!sameRat(result, div(pBoth, pGiven))) {
    throw new EngineError('num_conditional: the formula and the draws disagree');
  }
  const A = labelArg(args, 'eventName', 'A');
  const B = labelArg(args, 'givenName', 'B');
  const reuse = args.reuseGiven === true;
  const nodes: GraphNode[] = [
    {
      id: 'inter',
      planCard: 'inter',
      role: 'part',
      unit: 'ratio',
      value: pBoth,
      forms: unique([`${cBoth}/${total}`, s(pBoth)]),
      // The draws of A ∩ B, listed: the count over the total is the reasoning.
      bareOk: true,
      inputs: [],
      shape: { kind: 'ratio', num: 'fav', den: 'total' },
      main: true,
      label: `p(${A} \\cap ${B})`,
    },
    {
      id: 'given',
      planCard: 'given',
      role: 'part',
      unit: 'ratio',
      value: pGiven,
      forms: unique([`${cGiven}/${total}`, s(pGiven)]),
      bareOk: reuse,
      inputs: [],
      shape: { kind: 'ratio', num: 'fav', den: 'total' },
      main: true,
      label: `p(${B})`,
    },
    {
      id: 'quotient',
      planCard: 'quotient',
      role: 'result',
      unit: 'ratio',
      value: result,
      forms: unique([
        `${fx(pBoth)}/${fx(pGiven)}`,
        `(${cBoth}/${total})/(${cGiven}/${total})`,
        `${cBoth}/${cGiven}`,
        s(result),
      ]),
      bareOk: false,
      inputs: ['inter', 'given'],
      shape: { kind: 'ratio', num: 'inter', den: 'given' },
      main: true,
      proof: true,
      reduced: true,
      label: `p(${A}/${B})`,
    },
  ];
  const roads: RawMutation[] = [
    // P(A) for P(A ∩ B): the event without the condition.
    { id: 'event_for_intersection', nodeId: 'inter', expr: `${cEvent}/${total}` },
    { id: 'multiplies_instead_of_divides', nodeId: 'quotient', expr: `${fx(pBoth)}*${fx(pGiven)}` },
    { id: 'event_for_intersection', nodeId: 'quotient', expr: `${fx(pEvent)}/${fx(pGiven)}` },
    { id: 'quotient_upside_down', nodeId: 'quotient', expr: `${fx(pGiven)}/${fx(pBoth)}` },
    // P(B/A): divided by the wrong event.
    { id: 'reverses_condition', nodeId: 'quotient', expr: `${fx(pBoth)}/${fx(pEvent)}` },
    { id: 'intersection_for_conditional', nodeId: 'quotient', expr: s(pBoth) },
  ];
  return graphOf('num_conditional', ['inter', 'given', 'quotient'], nodes, roads);
}

// num_repeat_law, k: "at_least_one" (2025 C Ex1 4a, p_n = 1 − (4/5)ⁿ):
// cards `p` (one trial, an earlier result), `opposite` (a pick: « au moins
// une fois » is the opposite of « jamais »), `none` (qⁿ, a line in n),
// `result` (1 − qⁿ, a line in n).

/** Card `p`: the success probability of one trial, read on an earlier result (the failure's is the slip). */
function pTrialNode(p: Fraction): GraphNode {
  return {
    id: 'p_trial',
    planCard: 'p',
    role: 'part',
    unit: 'ratio',
    value: p,
    forms: [s(p)],
    bareOk: true,
    inputs: [],
    shape: { kind: 'ratio', num: 'fav', den: 'total' },
    main: true,
    label: 'p',
  };
}
const pOfComplement = (q: Fraction): RawMutation => ({
  id: 'p_of_complement',
  nodeId: 'p_trial',
  expr: s(q),
});

function buildRepeatAtLeastOne(args: Args): Graph {
  const p = properFraction(args, 'p', 'num_repeat_law');
  const q = sub(ONE, p);
  const label = labelArg(args, 'label', 'p_n');
  const nodes: GraphNode[] = [
    pTrialNode(p),
    exprNode(
      'none_n',
      'none',
      'part',
      {
        variable: 'n',
        ref: `${fx(q)}^n`,
        goals: [],
        knownWrong: [
          { expr: `${fx(p)}^n`, id: 'swaps_success_failure' },
          { expr: `n*${fx(q)}`, id: 'adds_instead_of_multiplies' },
        ],
      },
      `1-${label}`,
    ),
    exprNode(
      'at_least_n',
      'result',
      'result',
      {
        variable: 'n',
        ref: `1-${fx(q)}^n`,
        goals: [],
        knownWrong: [
          { expr: `${fx(q)}^n`, id: 'forgot_one_minus' },
          { expr: `1-${fx(p)}^n`, id: 'complement_of_all' },
          { expr: `${fx(p)}^n`, id: 'all_instead_of_at_least' },
          { expr: `n*${fx(p)}`, id: 'adds_instead_of_multiplies' },
          { expr: `n*${fx(p)}*${fx(q)}^(n-1)`, id: 'exactly_instead_of_at_least' },
        ],
      },
      label,
    ),
  ];
  return graphOf(
    'num_repeat_law',
    ['p', 'opposite', 'none', 'result'],
    nodes,
    [pOfComplement(q)],
  );
}

// num_repeat_law, k: "any" (2026 C Ex2 2a, « la loi de X en fonction de
// n »): P(X = k) = C(n,k) p^k q^(n−k), a line in two whole-number letters,
// checked for 1 ≤ n ≤ 8 (from nMin) and 0 ≤ k ≤ n. Cards `type`, `p`, `law`.

function buildRepeatLawAny(args: Args): Graph {
  const p = properFraction(args, 'p', 'num_repeat_law');
  const q = sub(ONE, p);
  const nMin = args.nMin === undefined ? 1 : intArg(args, 'nMin');
  const letters: IntLetter[] = [
    { name: 'n', min: nMin },
    { name: 'k', min: 0, max: 'n' },
  ];
  // The law sums to 1 for each n of the grid (an engine check of the formula).
  for (let n = nMin; n <= nMin + 7; n++) {
    let total: Fraction = [0, 1];
    for (let k = 0; k <= n; k++) {
      total = add(total, mul(frac(choose(n, k)), mul(pow(p, k), pow(q, n - k))));
    }
    if (!sameRat(total, ONE)) {
      throw new EngineError('num_repeat_law: the law does not sum to 1');
    }
  }
  const P = fx(p);
  const Q = fx(q);
  return graphOf(
    'num_repeat_law',
    ['type', 'p', 'law'],
    [
      pTrialNode(p),
      exprNode(
        'law_any',
        'law',
        'result',
        {
          variable: 'n',
          letters,
          ref: `C(n,k)*${P}^k*${Q}^(n-k)`,
          goals: [],
          knownWrong: [
            { expr: `${P}^k*${Q}^(n-k)`, id: 'forgets_count' },
            { expr: `C(n,k)*${P}^k*${Q}^n`, id: 'failures_power_n' },
            { expr: `C(n,k)*${Q}^k*${P}^(n-k)`, id: 'swaps_success_failure' },
            { expr: `n*${P}^k*${Q}^(n-k)`, id: 'law_n_for_count' },
          ],
        },
        labelArg(args, 'label', 'P(X = k)'),
      ),
    ],
    [pOfComplement(q)],
  );
}

// num_repeat_rank: the rank of the first success (2026 C Ex2 3b): Y = k
// when the first k − 1 trials fail and the k-th succeeds, P(Y = k) =
// q^(k−1) p, a line in k (1 ≤ k ≤ 11). `goal`: the form the paper prints
// (« Montrer que P(Y = k) = 8 (1/9)^k »), then reached only after the
// calculation. Cards `meaning` (a pick), `p` (one trial's success), `rank`.

function buildRepeatRank(args: Args): Graph {
  const p = properFraction(args, 'p', 'num_repeat_rank');
  const q = sub(ONE, p);
  const letters: IntLetter[] = [{ name: 'k', min: 1 }];
  const goal = args.goal;
  if (goal !== undefined && (typeof goal !== 'string' || goal.trim() === '')) {
    throw new EngineError('num_repeat_rank: goal is the printed form, in k');
  }
  const P = fx(p);
  const Q = fx(q);
  const spec: ExprSpec = {
    variable: 'n',
    letters,
    ref: `${Q}^(k-1)*${P}`,
    goals: goal === undefined ? [] : [goal],
    ...(goal !== undefined && { given: true }),
    knownWrong: [
      { expr: `${Q}^k*${P}`, id: 'rank_k_failures' },
      { expr: `${P}^(k-1)*${Q}`, id: 'swaps_success_failure' },
      { expr: `${Q}^(k-1)`, id: 'rank_forgets_success' },
    ],
  };
  return graphOf(
    'num_repeat_rank',
    ['meaning', 'p', 'rank'],
    [
      pTrialNode(p),
      exprNode('rank_k', 'rank', 'result', spec, labelArg(args, 'label', 'P(Y = k)')),
    ],
    [pOfComplement(q)],
  );
}

// num_repeat_smallest: the smallest n with 1 − qⁿ ≥ c, solved with ln (2025
// C Ex1 4b). Cards `inequation` (⇔ lines to qⁿ ≤ 1 − c), `flip` (a pick:
// ln q < 0, so dividing by it turns the inequality), `solve` (⇔ lines with
// ln until n stands alone), `smallest` (the whole number, an engine value).
// The ⇔ lines are judged on whole numbers n (`EquivSpec.letters`), so
// n ≥ 20,6 is a right line on the way, and n ≤ … is the sign not turned.

const IFF_LINKS = [IFF] as const;

function equivNode(id: string, card: string, spec: EquivSpec): GraphNode {
  for (const g of spec.goals) {
    const v = relationContent.intLinks(
      [relationContent.chainOf(spec.start, spec), relationContent.chainOf(g, spec)],
      IFF_LINKS,
      spec.letters!,
    );
    if (v) {
      throw new EngineError(
        `num_repeat_smallest: ${g} does not have the whole solutions of ${spec.start}`,
      );
    }
  }
  return {
    id,
    planCard: card,
    role: 'part',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: lineLatex(spec.start),
    nameKey: 'relationNode.equiv',
    relation: spec,
  };
}

function buildRepeatSmallest(args: Args): Graph {
  const p = properFraction(args, 'p', 'num_repeat_smallest');
  const c = properFraction(args, 'target', 'num_repeat_smallest');
  const nMin = args.nMin === undefined ? 1 : intArg(args, 'nMin');
  const q = sub(ONE, p);
  const rest = sub(ONE, c);
  const answer = smallestNAtLeastOnce(p, c, nMin);
  if (answer > 150) {
    throw new EngineError(
      `num_repeat_smallest: n = ${answer} is too large to check on whole numbers (at most 150)`,
    );
  }
  const letters: IntLetter[] = [
    { name: 'n', min: nMin, max: Math.max(2 * answer + 10, nMin + 20) },
  ];
  const on = { from: nMin, to: Infinity, fromOpen: false, toOpen: true };
  const qs = writingsOf(q);
  const ds = writingsOf(rest);
  const start = `1-(${qs[0]})^n>=${s(c)}`;
  const inequation: EquivSpec = {
    kind: 'equiv',
    start,
    goals: qs.flatMap(x => ds.map(y => `(${x})^n<=${y}`)),
    on,
    letters,
  };
  const solveStart = `(${qs[0]})^n<=${ds[0]}`;
  const solve: EquivSpec = {
    kind: 'equiv',
    start: solveStart,
    goals: qs.flatMap(x => ds.map(y => `n>=ln(${y})/ln(${x})`)),
    on,
    letters,
    isolated: 'n',
  };
  const nodes: GraphNode[] = [
    equivNode('inequation', 'inequation', inequation),
    equivNode('solve', 'solve', solve),
    {
      id: 'smallest',
      planCard: 'smallest',
      role: 'result',
      unit: 'count',
      value: frac(answer),
      forms: [String(answer)],
      // The first whole number past the bound: the bound is his line before.
      bareOk: true,
      inputs: ['solve'],
      shape: { kind: 'product', of: [] },
      main: true,
      label: 'n',
    },
  ];
  const roads: RawMutation[] =
    answer - 1 >= nMin
      ? [{ id: 'smallest_n_rounds_down', nodeId: 'smallest', expr: String(answer - 1) }]
      : [];
  return {
    ...graphOf(
      'num_repeat_smallest',
      ['inequation', 'flip', 'solve', 'smallest'],
      nodes,
      roads,
    ),
    vars: { n: frac(answer), p, q, c },
  };
}

// ---------------------------------------------------------------------------

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template = (
  id: string,
  cardKeys: readonly string[],
  build: (args: Args) => Graph,
): Template => ({
  id,
  cardKeys,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = build(args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const LAW_TEMPLATE_IDS = [
  'num_same',
  'num_at_least',
  'num_law',
  'num_moments',
  'num_repeat_law',
  'num_repeat_mean',
  'num_law_event',
  'num_conditional',
  'num_repeat_rank',
  'num_repeat_smallest',
] as const;

registerTemplate(template('num_same', ['total', 'fav', 'ratio'], buildSame));
registerTemplate(
  template('num_at_least', ['total', 'none', 'result'], buildAtLeast),
);
registerTemplate(
  template('num_law', ['values', 'reuse', 'others', 'check'], buildLaw),
);
registerTemplate(template('num_moments', ['mean', 'square', 'var'], buildMoments));
registerTemplate(
  template(
    'num_repeat_law',
    ['type', 'p', 'law', 'opposite', 'none', 'result'],
    buildRepeatLaw,
  ),
);
registerTemplate(
  template(
    'num_repeat_mean',
    ['type', 'p', 'mean', 'bound', 'smallest'],
    buildRepeatMean,
  ),
);
registerTemplate(
  template('num_law_event', ['compare', 'values', 'sum'], buildLawEvent),
);
registerTemplate(
  template('num_conditional', ['inter', 'given', 'quotient'], buildConditional),
);
registerTemplate(
  template('num_repeat_rank', ['meaning', 'p', 'rank'], buildRepeatRank),
);
registerTemplate(
  template(
    'num_repeat_smallest',
    ['inequation', 'flip', 'solve', 'smallest'],
    buildRepeatSmallest,
  ),
);
