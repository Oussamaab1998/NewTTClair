/**
 * The law of X when its probabilities come from earlier questions, not from
 * one urn (D127, N2; docs/exercises/BAC2023C-EX2.md 3b and 3c): X takes the
 * `values` [0, 20, 40]; the probability of some of them is an earlier
 * answer (`known`: p(X = 0) from 3a, p(X = 40) = p(B) from 1b), and the one
 * value left is found by 1 minus the others.
 *
 * One template, `law_given`, three asks:
 * - `law`: cards `values` (a pick: the values X takes), `reuse` (the known
 *   probabilities, written again as they are), `others` (the last one, by 1
 *   minus the known ones), `check` (the sum of the law is 1);
 * - `mean`: cards `formula` (a pick: E(X) = Σ xᵢ p(X = xᵢ)), `products`
 *   (each xᵢ p(X = xᵢ) that is not 0), `mean` (their sum, reduced);
 * - `var` (Pack 0, 0.11): cards `formula` (a pick: V(X) = E(X²) − E(X)²),
 *   `square` (E(X²) = Σ xᵢ² p(X = xᵢ), reduced), `var` (V(X), reduced;
 *   E(X) is the earlier answer). The nodes and slips are those of
 *   `num_moments`; σ is not asked (num_moments has no σ either).
 *
 * `known` is a list of `{value, p}` (the earlier answer as a fraction) or
 * `{value, input}` (the name of a cross-question input of the method step,
 * read from the graph context); with both, they must agree. Exactly one
 * value is left unknown. E(X) comes from the engine's `expectation`; the
 * slips are those of `num_law` and `num_moments`. A wrong road that lands on
 * the right value of its card is a trap, never a credit.
 *
 * Domain code, like the other law templates.
 */
import { expectation, secondMoment, variance } from '../engine/probability';
import { evaluateExact, parseExpression } from '../engine/expression';
import {
  EngineError,
  add,
  frac,
  mul,
  sub,
  type Fraction,
} from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import type { Graph, GraphNode, RawMutation } from './graph';
import { valueNodeId } from './templatesLaw';
import { registerTemplate, type Args, type GraphCtx, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const ONE: Fraction = [1, 1];

export const LAW_GIVEN_ASKS = ['law', 'mean', 'var'] as const;
export type LawGivenAsk = (typeof LAW_GIVEN_ASKS)[number];
const CARDS: Record<LawGivenAsk, readonly string[]> = {
  law: ['values', 'reuse', 'others', 'check'],
  mean: ['formula', 'products', 'mean'],
  var: ['formula', 'square', 'var'],
};

const s = (v: Fraction): string =>
  v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`;
/** A whole number as an operand: a negative one keeps its brackets. */
const w = (x: number): string => (x < 0 ? `(${x})` : String(x));
/** A value as an operand: a fraction or a negative number keeps its brackets. */
const o = (v: Fraction): string => (v[1] === 1 && v[0] >= 0 ? s(v) : `(${s(v)})`);
const unique = (xs: readonly string[]): string[] => [...new Set(xs)];
const valueOf = (expr: string): Fraction | null => {
  const p = parseExpression(expr, { variables: [], constants: [] });
  return p.ok ? evaluateExact(p.ast) : null;
};
/** A node id for a product x·p(X = x): `xp_m2`, `xp_20`. */
const productId = (x: number): string => `x${valueNodeId(x)}`;

interface Row {
  value: number;
  p: Fraction;
  known: boolean;
}

function fractionOf(v: unknown, what: string): Fraction {
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    !v.every(x => typeof x === 'number' && Number.isInteger(x)) ||
    (v[1] as number) <= 0
  ) {
    throw new EngineError(`law_given: ${what} is a fraction [n, d]`);
  }
  return frac(v[0] as number, v[1] as number);
}

const inOpenUnit = (p: Fraction): boolean => p[0] > 0 && p[0] < p[1];

function lawOf(args: Args, ctx: GraphCtx): Row[] {
  const raw = args.values;
  if (
    !Array.isArray(raw) ||
    raw.length < 2 ||
    !raw.every(x => typeof x === 'number' && Number.isInteger(x)) ||
    new Set(raw).size !== raw.length
  ) {
    throw new EngineError('law_given: values are at least two distinct whole numbers');
  }
  const values = [...(raw as number[])].sort((a, b) => a - b);
  const known = args.known;
  if (!Array.isArray(known) || known.length === 0) {
    throw new EngineError('law_given: known lists the values found earlier');
  }
  const given = new Map<number, Fraction>();
  for (const k of known as unknown[]) {
    const e = (k ?? {}) as { value?: unknown; p?: unknown; input?: unknown };
    if (typeof e.value !== 'number' || !values.includes(e.value)) {
      throw new EngineError('law_given: each known value is one of the values');
    }
    if (given.has(e.value)) {
      throw new EngineError(`law_given: the value ${e.value} is known twice`);
    }
    const fromArgs = e.p === undefined ? null : fractionOf(e.p, `known ${e.value}`);
    if (e.input !== undefined && typeof e.input !== 'string') {
      throw new EngineError('law_given: input names a cross-question input');
    }
    const fromCtx =
      typeof e.input === 'string' ? ctx.inputs[e.input] ?? null : null;
    if (fromArgs && fromCtx && !sameRat(fromArgs, fromCtx)) {
      throw new EngineError(
        `law_given: the value ${e.value} is ${s(fromArgs)} here and ${s(fromCtx)} in ${e.input as string}`,
      );
    }
    const p = fromArgs ?? fromCtx;
    if (!p) {
      throw new EngineError(`law_given: the value ${e.value} needs p or an input`);
    }
    if (!inOpenUnit(p)) {
      throw new EngineError(`law_given: p(X = ${e.value}) is strictly between 0 and 1`);
    }
    given.set(e.value, p);
  }
  const left = values.filter(v => !given.has(v));
  if (left.length !== 1) {
    throw new EngineError('law_given: exactly one value is found by 1 minus the others');
  }
  const last = sub(
    ONE,
    [...given.values()].reduce<Fraction>((a, p) => add(a, p), [0, 1]),
  );
  if (!inOpenUnit(last)) {
    throw new EngineError('law_given: the known probabilities leave nothing for the last value');
  }
  return values.map(v => ({
    value: v,
    p: given.get(v) ?? last,
    known: given.has(v),
  }));
}

const part = (
  id: string,
  card: string,
  value: Fraction,
  forms: readonly string[],
  o2: { bare?: boolean; result?: boolean; reduced?: boolean; label?: string; inputs?: string[] },
): GraphNode => ({
  id,
  planCard: card,
  role: o2.result ? 'result' : 'part',
  unit: 'ratio',
  value,
  forms: unique(forms),
  bareOk: o2.bare === true,
  inputs: o2.inputs ?? [],
  shape: { kind: 'product', of: [] },
  main: true,
  ...(o2.bare !== true && { proof: true }),
  ...(o2.reduced && { reduced: true }),
  ...(o2.label !== undefined && { label: o2.label }),
});

function buildLaw(rows: readonly Row[], X: string): [GraphNode[], RawMutation[]] {
  const known = rows.filter(r => r.known);
  const last = rows.find(r => !r.known)!;
  const ps = (rs: readonly Row[]) => rs.map(r => s(r.p));
  const nodes: GraphNode[] = [
    // The earlier answers, written again as they are.
    ...known.map(r =>
      part(valueNodeId(r.value), 'reuse', r.p, [s(r.p)], {
        bare: true,
        label: `p(${X} = ${r.value})`,
      }),
    ),
    part(
      valueNodeId(last.value),
      'others',
      last.p,
      [
        `1-${ps(known).map(x => `(${x})`).join('-')}`,
        `1-${ps(known).join('-')}`,
        `1-(${ps(known).join('+')})`,
      ],
      { reduced: true, label: `p(${X} = ${last.value})` },
    ),
    part('sum', 'check', ONE, [ps(rows).join('+')], {
      result: true,
      label: '\\sum p_i',
      inputs: rows.map(r => valueNodeId(r.value)),
    }),
  ];
  const roads: RawMutation[] = [];
  for (const r of known) {
    // The opposite event's probability for the event.
    roads.push({
      id: 'confuses_event_and_complement',
      nodeId: valueNodeId(r.value),
      expr: `1-${o(r.p)}`,
    });
  }
  const lastId = valueNodeId(last.value);
  // The known ones added, not taken away from 1.
  roads.push({ id: 'confuses_event_and_complement', nodeId: lastId, expr: ps(known).join('+') });
  // 1 minus only some of the known values: one left out.
  if (known.length >= 2) {
    for (const r of known) {
      roads.push({ id: 'law_sum_not_one', nodeId: lastId, expr: `1-${o(r.p)}` });
    }
  }
  // A value left out of the sum.
  for (const r of rows) {
    const rest = ps(rows.filter(x => x !== r));
    if (rest.length >= 2) {
      roads.push({ id: 'law_sum_not_one', nodeId: 'sum', expr: rest.join('+') });
    }
  }
  return [nodes, roads];
}

function buildMean(rows: readonly Row[], X: string): [GraphNode[], RawMutation[]] {
  const e = expectation(rows).fraction;
  const counted = rows.reduce<Fraction>((a, r) => add(a, mul(frac(r.value), r.p)), [0, 1]);
  if (!sameRat(e, counted)) {
    throw new EngineError('law_given: the mean and the products disagree');
  }
  const nonZero = rows.filter(r => r.value !== 0);
  const weighted = (rs: readonly Row[]) => rs.map(r => `${w(r.value)}*${o(r.p)}`).join('+');
  const nodes: GraphNode[] = [
    ...nonZero.map(r =>
      part(
        productId(r.value),
        'products',
        mul(frac(r.value), r.p),
        [`${w(r.value)}*${o(r.p)}`, `${o(r.p)}*${w(r.value)}`],
        { label: `${w(r.value)} \\times p(${X} = ${r.value})` },
      ),
    ),
    part(
      'mean',
      'mean',
      e,
      [
        weighted(rows),
        weighted(nonZero),
        nonZero.map(r => s(mul(frac(r.value), r.p))).join('+'),
      ],
      { result: true, reduced: true, label: `E(${X})`, inputs: nonZero.map(r => productId(r.value)) },
    ),
  ];
  const distinct = rows.map(r => r.value);
  const roads: RawMutation[] = [
    // The values averaged as if they were equally likely.
    {
      id: 'mean_of_values_unweighted',
      nodeId: 'mean',
      expr: `(${distinct.map(w).join('+')})/${distinct.length}`,
    },
    // The values added without their probabilities.
    { id: 'mean_of_values_unweighted', nodeId: 'mean', expr: distinct.map(w).join('+') },
  ];
  if (rows.some(r => r.value < 0)) {
    roads.push({
      id: 'mean_drops_signs',
      nodeId: 'mean',
      expr: rows.map(r => `${Math.abs(r.value)}*${o(r.p)}`).join('+'),
    });
  }
  return [nodes, roads];
}

function buildVar(rows: readonly Row[], X: string): [GraphNode[], RawMutation[]] {
  const e = expectation(rows).fraction;
  const e2 = secondMoment(rows).fraction;
  const v = variance(rows).fraction;
  const eSquared = mul(e, e);
  if (!sameRat(v, sub(e2, eSquared))) {
    throw new EngineError('law_given: the variance and E(X²) − E(X)² disagree');
  }
  const squares = (rs: readonly Row[], f: (x: number) => string) =>
    rs.map(r => `${f(r.value)}*${o(r.p)}`).join('+');
  const nonZero = rows.filter(r => r.value !== 0);
  const nodes: GraphNode[] = [
    part(
      'square',
      'square',
      e2,
      [
        squares(rows, x => w(x * x)),
        squares(nonZero, x => w(x * x)),
        squares(rows, x => `${w(x)}^2`),
        squares(nonZero, x => `${w(x)}^2`),
      ],
      { reduced: true, label: `E(${X}^2)` },
    ),
    part(
      'var',
      'var',
      v,
      [
        `${o(e2)}-${o(e)}*${o(e)}`,
        `${o(e2)}-${o(e)}^2`,
        `${o(e2)}-${o(eSquared)}`,
      ],
      { result: true, reduced: true, label: `V(${X})`, inputs: ['square'] },
    ),
  ];
  const roads: RawMutation[] = [
    // The square of the mean for the mean of the squares.
    { id: 'square_of_mean', nodeId: 'square', expr: `${o(e)}*${o(e)}` },
    // E(X) subtracted instead of E(X)².
    { id: 'variance_forgets_square', nodeId: 'var', expr: `${o(e2)}-${o(e)}` },
    // E(X)² added.
    { id: 'variance_adds_square', nodeId: 'var', expr: `${o(e2)}+${o(eSquared)}` },
    // The two terms the other way round.
    { id: 'variance_reversed', nodeId: 'var', expr: `${o(eSquared)}-${o(e2)}` },
  ];
  if (rows.some(r => r.value < 0)) {
    // A negative value squared keeps its sign.
    roads.push({
      id: 'square_keeps_sign',
      nodeId: 'square',
      expr: squares(rows, x => w(x < 0 ? -(x * x) : x * x)),
    });
  }
  return [nodes, roads];
}

function build(args: Args, ctx: GraphCtx): Graph {
  const ask = args.ask;
  if (!LAW_GIVEN_ASKS.includes(ask as LawGivenAsk)) {
    throw new EngineError(`law_given: ask is one of ${LAW_GIVEN_ASKS.join(', ')}`);
  }
  const X = args.variable ?? 'X';
  if (typeof X !== 'string' || !/^[A-Z]$/.test(X)) {
    throw new EngineError('law_given: variable is one capital letter');
  }
  const rows = lawOf(args, ctx);
  const [nodes, roads] =
    ask === 'law'
      ? buildLaw(rows, X)
      : ask === 'mean'
      ? buildMean(rows, X)
      : buildVar(rows, X);
  // Every form is its node's value (two roads, one number).
  for (const nd of nodes) {
    for (const f of nd.forms) {
      const v = valueOf(f);
      if (!v || !sameRat(v, nd.value)) {
        throw new EngineError(`law_given: form ${f} is not ${nd.id}`);
      }
    }
  }
  // One slip per value on a node; a road on the right value is a trap.
  const slips: RawMutation[] = [];
  const traps: RawMutation[] = [];
  for (const nd of nodes) {
    const kept: Fraction[] = [];
    for (const r of roads.filter(x => x.nodeId === nd.id)) {
      const v = valueOf(r.expr);
      if (!v) {
        continue;
      }
      if (sameRat(v, nd.value)) {
        traps.push(r);
      } else if (!kept.some(k => sameRat(k, v))) {
        kept.push(v);
        slips.push(r);
      }
    }
  }
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'law_given',
    cards: CARDS[ask as LawGivenAsk],
    // E(X²) and E(X)² are squares: the board reads `(-3)^2` on this ask.
    ...(ask === 'var' && { powers: true }),
    mutate: nd => slips.filter(r => r.nodeId === nd.id),
    ...(traps.length > 0 && {
      traps: (nd: GraphNode) => traps.filter(r => r.nodeId === nd.id),
    }),
  };
}

const CACHE = new Map<string, Graph>();

const lawGiven: Template = {
  id: 'law_given',
  cardKeys: [...new Set(Object.values(CARDS).flat())],
  build(args, ctx) {
    const key = JSON.stringify([args, ctx.inputs]);
    let g = CACHE.get(key);
    if (!g) {
      g = build(args, ctx);
      CACHE.set(key, g);
    }
    return g;
  },
};

registerTemplate(lawGiven);
