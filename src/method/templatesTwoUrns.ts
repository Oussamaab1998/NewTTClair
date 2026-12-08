/**
 * Pack M (docs/content/M_PACK_PLAN.md sections 3 and 4): two urns drawn at
 * once, and balls that carry a colour and a number.
 *
 * - `count_two_urns` (`tpl.count_two_urns`): two balls from U₁ and two from
 *   U₂ (`urns: [{reds, others, k}, {reds, others, k}]`). Asks:
 *   - `total`: cards `first` (C(7,2)), `second` (C(6,2)), `product` (their
 *     product, a « Montrer que »);
 *   - `reds` with `count: j` (exactly j reds in all) and `same` (as many
 *     reds from U₁ as from U₂): cards `split` (a pick: the cases by the reds
 *     of U₁, only with two cases or more), `cases` (one line per case, the
 *     product across both urns, node `case_<r1>_<r2>`), `sum` (two cases or
 *     more). With one case the case is the result (node `fav`);
 *   - `at_least` (at least one red): cards `none` (no red from either urn),
 *     `result` (all the results minus none).
 * - `urn_two_attributes` (`tpl.urn_two_attributes`): `balls: [["R", 1], …]`
 *   drawn `k` at once (2 by default); A « même couleur », B « même numéro »
 *   (`events`, A and B by default). Cards `describe` (a pick: what A ∩ B
 *   is), `fav` (card(A ∩ B), a sum over the (colour, number) groups),
 *   `ratio` (p(A ∩ B)), and `union` (p(A ∪ B)) with `union: true`.
 *
 * Every value comes from src/engine/twoUrns.ts (the draws listed one by one
 * and counted again by `choose`); every written form must have its node's
 * value (checked here); a slip on the right value is a trap, never a credit.
 *
 * Domain code, like the counting and law templates.
 */
import { evaluateExact, parseExpression } from '../engine/expression';
import { normalizeCounting } from '../engine/expression/counting';
import { EngineError, choose, frac, type Fraction } from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import {
  drawsWithReds,
  twoAttributeCounts,
  twoUrnCount,
  type TwoAttributeBall,
  type UrnDraw,
} from '../engine/twoUrns';
import type { Graph, GraphNode, RawMutation, Unit } from './graph';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const unique = (xs: readonly string[]): string[] => [...new Set(xs)];
const s = (v: Fraction): string => (v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`);

/** A line's exact value; C(n, k) read by the engine's `choose`. */
const valueOf = (expr: string): Fraction | null => {
  const c = normalizeCounting(expr);
  if (!c.ok) {
    return null;
  }
  const p = parseExpression(c.text, { variables: [], constants: [] });
  return p.ok ? evaluateExact(p.ast) : null;
};

/** C(n, k) as written; nothing for C(n, 0) = 1 (« on ne choisit aucune blanche »). */
const cw = (n: number, k: number): string | null => (k === 0 ? null : `C(${n},${k})`);

const line = (
  id: string,
  card: string,
  value: Fraction,
  forms: readonly string[],
  o: {
    result?: boolean;
    unit?: Unit;
    reduced?: boolean;
    label?: string;
    inputs?: string[];
    /** False: the value alone is a right line (a probability 4/21 after its count). */
    proof?: boolean;
  },
): GraphNode => ({
  id,
  planCard: card,
  role: o.result ? 'result' : 'part',
  unit: o.unit ?? 'groups',
  value,
  forms: unique(forms),
  // The count's reasoning (C(7,2) × C(6,2)) is his work: the number alone asks for it.
  bareOk: false,
  inputs: o.inputs ?? [],
  shape: { kind: 'product', of: [] },
  main: true,
  ...(o.proof !== false && { proof: true }),
  ...(o.reduced && { reduced: true }),
  ...(o.label !== undefined && { label: o.label }),
});

/** Keeps the roads off the node's value as slips (one per value), the others as traps. */
function graphOf(
  template: string,
  cards: readonly string[],
  nodes: GraphNode[],
  roads: readonly RawMutation[],
  extra: Partial<Graph> = {},
): Graph {
  for (const nd of nodes) {
    for (const f of nd.forms) {
      const v = valueOf(f);
      if (!v || !sameRat(v, nd.value)) {
        throw new EngineError(`${template}: form ${f} is not ${nd.id}`);
      }
    }
  }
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
    template,
    cards,
    mutate: nd => slips.filter(r => r.nodeId === nd.id),
    ...(traps.length > 0 && {
      traps: (nd: GraphNode) => traps.filter(r => r.nodeId === nd.id),
    }),
    ...extra,
  };
}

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

// ---------------------------------------------------------------------------
// count_two_urns

export const TWO_URNS_ASKS = ['total', 'reds', 'same', 'at_least'] as const;
type TwoUrnsAsk = (typeof TWO_URNS_ASKS)[number];
const TWO_URNS_CARDS: Record<TwoUrnsAsk, readonly string[]> = {
  total: ['first', 'second', 'product'],
  reds: ['split', 'cases', 'sum'],
  same: ['split', 'cases', 'sum'],
  at_least: ['none', 'result'],
};

function urnsOf(args: Args): [UrnDraw, UrnDraw] {
  const v = args.urns;
  if (!Array.isArray(v) || v.length !== 2) {
    throw new EngineError('count_two_urns: urns is two urns [{reds, others, k}, {reds, others, k}]');
  }
  const one = (u: unknown, i: number): UrnDraw => {
    const o = (u ?? {}) as Record<string, unknown>;
    const n = (key: string, min: number) => {
      const x = o[key];
      if (typeof x !== 'number' || !Number.isInteger(x) || x < min) {
        throw new EngineError(`count_two_urns: urns[${i}].${key} is a whole number ≥ ${min}`);
      }
      return x;
    };
    return { reds: n('reds', 0), others: n('others', 0), k: n('k', 1) };
  };
  return [one(v[0], 0), one(v[1], 1)];
}

/** The draws of one urn with r reds, as he writes them: C(4,1)*C(3,1), or one factor, or "1". */
function oneUrnForms(u: UrnDraw, r: number): string[] {
  const parts = [cw(u.reds, r), cw(u.others, u.k - r)].filter((x): x is string => x !== null);
  const n = drawsWithReds(u, r);
  return unique([parts.length === 0 ? '1' : parts.join('*'), String(n)]);
}

/** A case across both urns: the four factors, the two urn counts, the product. */
function caseForms(u1: UrnDraw, u2: UrnDraw, r1: number, r2: number): string[] {
  const a = oneUrnForms(u1, r1);
  const b = oneUrnForms(u2, r2);
  const br = (x: string) => (x.includes('*') ? `(${x})` : x);
  return unique([
    `${a[0]!}*${b[0]!}`,
    `${br(a[0]!)}*${br(b[0]!)}`,
    `${a.at(-1)!}*${b.at(-1)!}`,
  ]);
}

function buildTwoUrns(args: Args): Graph {
  const ask = args.ask as TwoUrnsAsk;
  if (!TWO_URNS_ASKS.includes(ask)) {
    throw new EngineError(`count_two_urns: ask is one of ${TWO_URNS_ASKS.join(', ')}`);
  }
  const [u1, u2] = urnsOf(args);
  const n1 = u1.reds + u1.others;
  const n2 = u2.reds + u2.others;
  const t1 = choose(n1, u1.k);
  const t2 = choose(n2, u2.k);
  const all = twoUrnCount(u1, u2, () => true).total;
  if (all !== t1 * t2) {
    throw new EngineError('count_two_urns: the listing and the product disagree');
  }
  const extra = { countingKeys: true as const, vars: { t: frac(all) } };
  const nodes: GraphNode[] = [];
  const roads: RawMutation[] = [];

  if (ask === 'total') {
    nodes.push(
      line('first', 'first', frac(t1), [`C(${n1},${u1.k})`], { label: 'U_1' }),
      line('second', 'second', frac(t2), [`C(${n2},${u2.k})`], { label: 'U_2' }),
      line(
        'total',
        'product',
        frac(all),
        [`C(${n1},${u1.k})*C(${n2},${u2.k})`, `${t1}*${t2}`],
        { result: true, label: '\\text{card}(\\Omega)', inputs: ['first', 'second'] },
      ),
    );
    roads.push(
      // The two urns' draws added, not multiplied.
      { id: 'adds_stages', nodeId: 'total', expr: `${t1}+${t2}` },
      // One urn of all the balls, all the balls drawn from it.
      { id: 'two_urns_merged', nodeId: 'total', expr: String(choose(n1 + n2, u1.k + u2.k)) },
    );
    return graphOf('count_two_urns', TWO_URNS_CARDS.total, nodes, roads, extra);
  }

  if (ask === 'at_least') {
    const none = drawsWithReds(u1, 0) * drawsWithReds(u2, 0);
    const listed = twoUrnCount(u1, u2, (a, b) => a + b >= 1).total;
    if (listed !== all - none) {
      throw new EngineError('count_two_urns: at least one red and all minus none disagree');
    }
    if (none === 0) {
      throw new EngineError('count_two_urns: every result has a red ball');
    }
    nodes.push(
      line('none', 'none', frac(none), caseForms(u1, u2, 0, 0), {}),
      line('result', 'result', frac(listed), [`${all}-${none}`, `${all}-(${caseForms(u1, u2, 0, 0)[0]!})`], {
        result: true,
        inputs: ['none'],
      }),
    );
    roads.push(
      { id: 'adds_stages', nodeId: 'none', expr: `${drawsWithReds(u1, 0)}+${drawsWithReds(u2, 0)}` },
      { id: 'adds_instead_of_subtracts', nodeId: 'result', expr: `${all}+${none}` },
    );
    return graphOf('count_two_urns', TWO_URNS_CARDS.at_least, nodes, roads, extra);
  }

  const j = ask === 'reds' ? args.count : undefined;
  if (ask === 'reds' && (typeof j !== 'number' || !Number.isInteger(j) || j < 0)) {
    throw new EngineError('count_two_urns: ask reds needs count, the reds drawn in all');
  }
  const keep = ask === 'reds' ? (a: number, b: number) => a + b === j : (a: number, b: number) => a === b;
  const { cases, total } = twoUrnCount(u1, u2, keep);
  if (cases.length === 0) {
    throw new EngineError('count_two_urns: no result has these reds');
  }
  const caseId = (r1: number, r2: number) => `case_${r1}_${r2}`;
  if (cases.length === 1) {
    const c = cases[0]!;
    nodes.push(line('fav', 'cases', frac(c.count), caseForms(u1, u2, c.r1, c.r2), { result: true }));
  } else {
    for (const c of cases) {
      nodes.push(line(caseId(c.r1, c.r2), 'cases', frac(c.count), caseForms(u1, u2, c.r1, c.r2), {}));
    }
    nodes.push(
      line('fav', 'sum', frac(total), [cases.map(c => String(c.count)).join('+')], {
        result: true,
        inputs: cases.map(c => caseId(c.r1, c.r2)),
      }),
    );
    // A case left out of the sum.
    for (const c of cases) {
      roads.push({
        id: 'missing_case',
        nodeId: 'fav',
        expr: cases.filter(x => x !== c).map(x => String(x.count)).join('+'),
      });
    }
  }
  for (const c of cases) {
    const id = cases.length === 1 ? 'fav' : caseId(c.r1, c.r2);
    const reds = [c.r1 > 0 ? choose(u1.reds, c.r1) : null, c.r2 > 0 ? choose(u2.reds, c.r2) : null].filter(
      (x): x is number => x !== null,
    );
    if (reds.length > 0) {
      // The reds chosen, the other balls of each urn forgotten (the slip
      // table reads numbers: C(4,1) × C(2,1) is written 4*2).
      roads.push({ id: 'two_urns_reds_only', nodeId: id, expr: reds.join('*') });
    }
    // The two urns' parts added, not multiplied.
    roads.push({
      id: 'adds_stages',
      nodeId: id,
      expr: `${drawsWithReds(u1, c.r1)}+${drawsWithReds(u2, c.r2)}`,
    });
  }
  const cards = cases.length === 1 ? ['cases'] : TWO_URNS_CARDS[ask];
  return graphOf('count_two_urns', cards, nodes, roads, extra);
}

// ---------------------------------------------------------------------------
// urn_two_attributes

export const TWO_ATTRIBUTES_CARDS = ['describe', 'fav', 'ratio', 'union'] as const;

function ballsOf(args: Args): TwoAttributeBall[] {
  const v = args.balls;
  if (
    !Array.isArray(v) ||
    !v.every(
      b =>
        Array.isArray(b) &&
        b.length === 2 &&
        typeof b[0] === 'string' &&
        typeof b[1] === 'number',
    )
  ) {
    throw new EngineError('urn_two_attributes: balls is [["R", 1], ["B", 2], …] (a colour letter and a number)');
  }
  return v as TwoAttributeBall[];
}

function eventNames(args: Args): [string, string] {
  const v = args.events ?? ['A', 'B'];
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    !v.every(x => typeof x === 'string' && /^[A-Z]$/.test(x)) ||
    v[0] === v[1]
  ) {
    throw new EngineError('urn_two_attributes: events are two capital letters (same colour, then same number)');
  }
  return [v[0] as string, v[1] as string];
}

function buildTwoAttributes(args: Args): Graph {
  if (args.ask !== undefined && args.ask !== 'and') {
    throw new EngineError('urn_two_attributes: ask is "and"');
  }
  const k = args.k ?? 2;
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 2) {
    throw new EngineError('urn_two_attributes: k is a whole number ≥ 2');
  }
  if (args.union !== undefined && typeof args.union !== 'boolean') {
    throw new EngineError('urn_two_attributes: union is true or false');
  }
  const [A, B] = eventNames(args);
  const c = twoAttributeCounts(ballsOf(args), k);
  if (c.both === 0 || c.both === c.total) {
    throw new EngineError('urn_two_attributes: A ∩ B never holds, or always holds');
  }
  const T = c.total;
  const big = (sizes: number[]) => sizes.filter(x => x >= k);
  const groupSizes = big(c.groups.map(g => g.size));
  const sumForms = (sizes: number[]) => [
    sizes.map(x => `C(${x},${k})`).join('+'),
    sizes.map(x => String(choose(x, k))).join('+'),
  ];
  const nodes: GraphNode[] = [
    line('fav', 'fav', frac(c.both), sumForms(groupSizes), {
      label: `\\text{card}(${A} \\cap ${B})`,
    }),
    line('ratio', 'ratio', frac(c.both, T), [`${c.both}/${T}`, s(frac(c.both, T))], {
      unit: 'ratio',
      reduced: true,
      result: args.union !== true,
      proof: false,
      label: `p(${A} \\cap ${B})`,
      inputs: ['fav'],
    }),
  ];
  const pA = `${c.sameColour}/${T}`;
  const pB = `${c.sameNumber}/${T}`;
  const pAB = `${c.both}/${T}`;
  const roads: RawMutation[] = [
    // Every pair of one colour counted: A for A ∩ B.
    { id: 'event_for_intersection', nodeId: 'fav', expr: sumForms(big(c.colours.map(x => x.size)))[1]! },
    { id: 'event_for_intersection', nodeId: 'fav', expr: sumForms(big(c.numbers.map(x => x.size)))[1]! },
    // p(A) × p(B), as if A and B were independent.
    { id: 'independence_assumed', nodeId: 'ratio', expr: `${pA}*${pB}` },
    { id: 'swap_numerator_denominator', nodeId: 'ratio', expr: `${T}/${c.both}` },
  ];
  if (args.union === true) {
    const u = frac(c.either, T);
    nodes.push(
      line('union', 'union', u, [`${pA}+${pB}-${pAB}`, `${c.sameColour + c.sameNumber}/${T}-${pAB}`, `${c.either}/${T}`], {
        unit: 'ratio',
        reduced: true,
        result: true,
        label: `p(${A} \\cup ${B})`,
        inputs: ['ratio'],
      }),
    );
    roads.push(
      // A ∩ B counted twice.
      { id: 'intersection_not_removed', nodeId: 'union', expr: `${pA}+${pB}` },
      { id: 'adds_instead_of_subtracts', nodeId: 'union', expr: `${pA}+${pB}+${pAB}` },
    );
  }
  return graphOf(
    'urn_two_attributes',
    args.union === true ? TWO_ATTRIBUTES_CARDS : TWO_ATTRIBUTES_CARDS.filter(x => x !== 'union'),
    nodes,
    roads,
    {
      countingKeys: true,
      vars: {
        t: frac(T),
        a: frac(c.sameColour),
        b: frac(c.sameNumber),
        m: frac(c.both),
      },
    },
  );
}

registerTemplate(
  template('count_two_urns', [...new Set(Object.values(TWO_URNS_CARDS).flat())], buildTwoUrns),
);
registerTemplate(template('urn_two_attributes', TWO_ATTRIBUTES_CARDS, buildTwoAttributes));
