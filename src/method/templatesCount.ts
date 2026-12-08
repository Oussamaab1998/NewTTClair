/**
 * Counting line templates (docs/exercises/3S-SE-DENOMBREMENT-EX2.md, the
 * reading club): a count written as a product of stages, a choice of
 * members then a filling of the others, a block that slides, and « tout
 * moins le contraire » for named members. No probability: the count is the
 * result of the question.
 *
 * - `count_product`: stages multiplied, shrinking (a bureau, 10! seatings),
 *   repeated (3^10 votes) or a part chosen at once (C(10, 4) comités), with
 *   the constrained places first (« une présidente, un secrétaire » then the
 *   treasurer among the rest). Pack 0 (0.13): `atLeastOneOf: j` counts « au
 *   moins un » of j options (or members) by the contrary, all minus none
 *   (10^4 − 9^4, 2^8 − 1); `ratio: true` adds a card that divides the count
 *   by all the outcomes, a probability (24/504).
 * - `count_choose_then_fill`: … with `chosen2`, a second choice among the
 *   places left (the repeated letters of ANANAS: C(6, 3) × C(3, 2)).
 * - `count_choose_then_fill`: choose who takes one option, the others take
 *   one of the remaining options each (C(10, 4) × 2^6).
 * - `count_block`: a group sits side by side (5 × 6! × 4!).
 * - `count_complement_named`: all the comités minus those holding two named
 *   members (C(10, 4) − C(8, 2)).
 *
 * The numbers come from the arguments (the statement's own numbers) or from
 * the question's experiment (`ctx.experiment`: the pool is its urn, the
 * places its k, the groups its balls by value); every value is computed by
 * the engine (src/engine/combinatorics.ts, exact), read again from its
 * notation by the Worksheet's parser (the `countExpr` call of `call()`), and
 * listed by `enumerateOutcomes` when the experiment is small enough. Each
 * written form must evaluate to its node's value (checked here), and each
 * slip value is computed from its expression (mutations.ts), never typed.
 * Lines may hold powers (`3^10 = 59049`): `powers` is on.
 *
 * Domain code, like the urn, binomial, tree and law templates.
 */
import {
  arrangements,
  factorial,
  MAX_ENUMERATION,
  outcomeCountOf,
} from '../engine/combinatorics';
import { evaluateExact, parseExpression } from '../engine/expression';
import { parseCountingAnswer } from '../engine/expression/counting';
import {
  enumerateOutcomes,
  type Draw,
  type Outcome,
} from '../engine/probability';
import {
  choose,
  EngineError,
  frac,
  pow,
  type Fraction,
} from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import {
  chooseForms,
  type Graph,
  type GraphNode,
  type Order,
  type RawMutation,
} from './graph';
import { distinctSlips, rawFor } from './mutations';
import {
  registerTemplate,
  type Args,
  type GraphCtx,
  type Template,
} from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
export const unique = (xs: readonly string[]): string[] => [...new Set(xs)];

/** n (n−1) … (n−m+1) as he writes it ("10*9*8"); "1" for m = 0. */
export const down = (n: number, m: number): string =>
  m === 0 ? '1' : Array.from({ length: m }, (_, i) => String(n - i)).join('*');
/** n! written out ("4*3*2*1"); "1" for 0! and 1!. */
export const factForm = (n: number): string => (n <= 1 ? '1' : down(n, n));
/** b^e as he writes it, and the product when it is short. */
export const powForms = (b: number, e: number): string[] =>
  unique([
    `${b}^${e}`,
    ...(e >= 1 && e <= 12
      ? [Array.from({ length: e }, () => String(b)).join('*')]
      : []),
  ]);
/** b^e, exact (past the safe integers it throws, never rounds). */
export const powOf = (b: number, e: number): number => pow(frac(b), e)[0];
/** A form used as a factor: a sum or a difference keeps its brackets. */
const factor = (f: string): string => (/[+-]/.test(f) ? `(${f})` : f);
export const product = (...parts: string[]): string =>
  parts.map(factor).join('*');

export function optInt(args: Args, key: string, min = 0): number | undefined {
  const v = args[key];
  if (v === undefined) {
    return undefined;
  }
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min) {
    throw new EngineError(
      `template argument ${key} must be an integer >= ${min}`,
    );
  }
  return v;
}

export function needInt(
  args: Args,
  key: string,
  fallback: number | undefined,
  min = 0,
): number {
  const v = optInt(args, key, min) ?? fallback;
  if (v === undefined) {
    throw new EngineError(
      `template argument ${key} is needed (or a question experiment)`,
    );
  }
  if (v < min) {
    throw new EngineError(`${key} must be at least ${min}`);
  }
  return v;
}

/** Members of the pool carrying `value` (girls 1, boys 0): `groups` of the arguments, else the question's urn. */
function groupSize(args: Args, ctx: GraphCtx, value: number): number {
  const groups = args.groups;
  if (groups !== undefined) {
    const v =
      groups !== null && typeof groups === 'object' && !Array.isArray(groups)
        ? (groups as Record<string, unknown>)[String(value)]
        : undefined;
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0) {
      throw new EngineError(`groups has no size for the value ${value}`);
    }
    return v;
  }
  const urn = ctx.experiment?.urn;
  if (!urn) {
    throw new EngineError(
      `the size of the group ${value} needs groups or a question experiment`,
    );
  }
  return urn.filter(b => b.value === value).length;
}

/** The value read again from its notation by the Worksheet's parser (`countExpr`): two roads, one number. */
export function checkNotation(
  value: number,
  notation: string,
  what: string,
): void {
  const r = parseCountingAnswer(notation);
  if (!r.ok || !sameRat(r.value, frac(value))) {
    throw new EngineError(
      `${what}: the formula gives ${value}, ${notation} does not`,
    );
  }
}

/** Every accepted form evaluates exactly to its node's value. */
function checkForms(nodes: readonly GraphNode[], template: string): void {
  for (const n of nodes) {
    for (const f of n.forms) {
      const p = parseExpression(f, { variables: [], constants: [] });
      const v = p.ok ? evaluateExact(p.ast) : null;
      if (!v || !sameRat(v, n.value)) {
        throw new EngineError(`${template}: form ${f} is not ${n.id}`);
      }
    }
  }
}

/** The question's experiment is the one counted here, and small enough to list. */
function listable(
  ctx: GraphCtx,
  draw: Draw,
  pool: number,
  places: number,
): boolean {
  const ex = ctx.experiment;
  return (
    ex !== undefined &&
    ex.draw === draw &&
    ex.urn.length === pool &&
    ex.k === places &&
    outcomeCountOf(draw, pool, places) <= MAX_ENUMERATION
  );
}

/** The outcomes of the question's experiment, when `listable`. */
function listed(
  ctx: GraphCtx,
  draw: Draw,
  pool: number,
  places: number,
): Outcome[] | null {
  return listable(ctx, draw, pool, places)
    ? enumerateOutcomes([...ctx.experiment!.urn], draw, places)
    : null;
}

export const node = (
  n: Partial<GraphNode> &
    Pick<GraphNode, 'id' | 'planCard' | 'value' | 'forms'>,
): GraphNode => ({
  role: 'part',
  unit: 'count',
  bareOk: false,
  inputs: [],
  shape: { kind: 'product', of: [] },
  main: true,
  ...n,
});

export const support = (n: GraphNode): GraphNode => ({
  ...n,
  role: 'support',
  main: false,
});

/** The graph of a count question: no urn spec, lines may hold powers. */
export function countGraph(
  template: string,
  order: Order,
  nodes: GraphNode[],
  cards: readonly string[],
  slips: (nd: GraphNode, graph: Graph) => RawMutation[],
  vars: Record<string, Fraction>,
): Graph {
  checkForms(nodes, template);
  const graph: Graph = {
    spec: SPEC,
    order,
    nodes,
    template,
    cards,
    vars,
    powers: true,
    countingKeys: true,
  };
  return { ...graph, mutate: distinctSlips(nodes, nd => slips(nd, graph)) };
}

// ------------------------------------------------------------ count_product

export type ProductMode = 'arrangement' | 'subset' | 'repeat';
const DRAW_OF: Record<ProductMode, Draw> = {
  arrangement: 'ordered',
  subset: 'simultaneous',
  repeat: 'ordered_with_replacement',
};

interface FirstPlace {
  place: number;
  value: number;
}

/** « Au moins un » of j options by the contrary (Pack 0): all, none, all − none. */
interface AtLeastPlan {
  j: number;
  total: number;
  none: number;
  totalForms: string[];
  noneForms: string[];
  totalNotation: string;
  noneNotation: string;
  /** Exactly one of the j options (the slip « exactly » for « at least »). */
  exactlyOne: number;
}

interface ProductPlan {
  mode: ProductMode;
  /** Members (or options) each stage picks from. */
  pool: number;
  /** Stages (roles, chairs, voters). */
  places: number;
  /** Repeat mode: options not allowed at any stage (« L3 n'a aucune voix »). */
  excluded: number;
  first: FirstPlace[];
  /** The choices of each constrained place, in order (6, 4: a girl, then a boy). */
  sizes: number[];
  /** The free places once the constrained ones are filled. */
  rest: number;
  result: number;
  /** How the count is written with the counting keys (the `countExpr` of `call`). */
  notation: string;
  atLeast: AtLeastPlan | null;
  /** `ratio: true`: every outcome of the experiment, the denominator of the probability. */
  universe: { value: number; forms: string[]; notation: string } | null;
}

/** All the outcomes of a mode on `pool` options and `places` stages: value, forms, notation. */
function allOf(
  mode: ProductMode,
  pool: number,
  places: number,
): { value: number; forms: string[]; notation: string } {
  return mode === 'repeat'
    ? {
        value: powOf(pool, places),
        forms: powForms(pool, places),
        notation: `${pool}^${places}`,
      }
    : mode === 'subset'
    ? {
        value: choose(pool, places),
        forms: chooseForms(pool, places),
        notation: `C(${pool},${places})`,
      }
    : {
        value: arrangements(pool, places),
        forms: [down(pool, places)],
        notation: `A(${pool},${places})`,
      };
}

function atLeastPlan(
  args: Args,
  mode: ProductMode,
  pool: number,
  places: number,
  constrained: boolean,
): AtLeastPlan | null {
  const j = optInt(args, 'atLeastOneOf', 1);
  if (j === undefined) {
    return null;
  }
  if (constrained || (optInt(args, 'excluded') ?? 0) > 0) {
    throw new EngineError(
      'count_product: atLeastOneOf takes no constrained place and no excluded option',
    );
  }
  const left = pool - j;
  if (left < 1 || (mode !== 'repeat' && left < places)) {
    throw new EngineError(
      'count_product: atLeastOneOf leaves no outcome without those options (« au moins un » is certain)',
    );
  }
  const all = allOf(mode, pool, places);
  const no = allOf(mode, left, places);
  const none = no.value;
  // Second road: the outcomes with exactly i of the j options, i ≥ 1, added.
  let byCases = 0;
  let exactlyOne = 0;
  for (let i = 1; i <= Math.min(places, mode === 'repeat' ? places : j); i++) {
    const ways =
      mode === 'repeat'
        ? choose(places, i) * powOf(j, i) * powOf(left, places - i)
        : mode === 'subset'
        ? choose(j, i) * choose(left, places - i)
        : choose(j, i) * choose(left, places - i) * factorial(places);
    byCases += ways;
    if (i === 1) {
      exactlyOne = ways;
    }
  }
  if (byCases !== all.value - none) {
    throw new EngineError('count_product: all − none and the cases disagree');
  }
  return {
    j,
    total: all.value,
    none,
    totalForms: all.forms,
    noneForms: unique([...no.forms, ...(none === 1 ? ['1'] : [])]),
    totalNotation: all.notation,
    noneNotation: no.notation,
    exactlyOne,
  };
}

function productPlan(args: Args, ctx: GraphCtx): ProductPlan {
  const m = args.mode;
  if (
    m !== undefined &&
    m !== 'arrangement' &&
    m !== 'subset' &&
    m !== 'repeat'
  ) {
    throw new EngineError('mode must be arrangement, subset or repeat');
  }
  const draw = ctx.experiment?.draw;
  const mode: ProductMode =
    (m as ProductMode | undefined) ??
    (draw === 'simultaneous'
      ? 'subset'
      : draw === 'ordered_with_replacement'
      ? 'repeat'
      : 'arrangement');
  const pool = needInt(args, 'pool', ctx.experiment?.urn.length, 1);
  const places = needInt(args, 'places', ctx.experiment?.k, 1);
  const excluded = optInt(args, 'excluded') ?? 0;
  if (excluded > 0 && mode !== 'repeat') {
    throw new EngineError('excluded options need the repeat mode');
  }
  if (mode === 'repeat' && pool - excluded < 1) {
    throw new EngineError('no option is left at each stage');
  }
  if (mode !== 'repeat' && places > pool) {
    throw new EngineError('more places than members');
  }
  const raw = args.first;
  if (raw !== undefined && !Array.isArray(raw)) {
    throw new EngineError('first is a list of { place, value }');
  }
  const first: FirstPlace[] = (raw ?? []).map(x => {
    const o = (x ?? {}) as Record<string, unknown>;
    const place = o.place;
    const value = o.value;
    if (
      typeof place !== 'number' ||
      !Number.isInteger(place) ||
      place < 1 ||
      place > places ||
      typeof value !== 'number' ||
      !Number.isInteger(value)
    ) {
      throw new EngineError(
        'each first place needs a place 1..places and a value',
      );
    }
    return { place, value };
  });
  if (first.length > 0 && mode !== 'arrangement') {
    throw new EngineError('constrained places need an arrangement');
  }
  if (new Set(first.map(f => f.place)).size !== first.length) {
    throw new EngineError('a place is constrained twice');
  }
  const sizes = first.map((f, i) => {
    const used = first.slice(0, i).filter(g => g.value === f.value).length;
    const size = groupSize(args, ctx, f.value) - used;
    if (size < 1) {
      throw new EngineError(`no member of the group ${f.value} is left`);
    }
    return size;
  });
  const rest = places - first.length;
  const opts = pool - excluded;
  const atLeast = atLeastPlan(args, mode, pool, places, first.length > 0);
  const result = atLeast
    ? atLeast.total - atLeast.none
    : mode === 'repeat'
    ? powOf(opts, places)
    : mode === 'subset'
    ? choose(pool, places)
    : sizes.reduce((p, s) => p * s, 1) *
      arrangements(pool - first.length, rest);
  const notation = atLeast
    ? `${atLeast.totalNotation}-${atLeast.noneNotation}`
    : mode === 'repeat'
    ? `${opts}^${places}`
    : mode === 'subset'
    ? `C(${pool},${places})`
    : first.length === 0
    ? `A(${pool},${places})`
    : rest === 0
    ? sizes.join('*')
    : `${sizes.join('*')}*A(${pool - first.length},${rest})`;
  checkNotation(result, notation, 'count_product');
  const r = args.ratio;
  if (r !== undefined && typeof r !== 'boolean') {
    throw new EngineError('count_product: ratio is true or false');
  }
  // Every outcome, the excluded options included (they are outcomes, not allowed here).
  const universe = r === true ? allOf(mode, pool, places) : null;
  if (universe) {
    checkNotation(universe.value, universe.notation, 'count_product');
    if (result >= universe.value) {
      throw new EngineError(
        'count_product: ratio needs a count smaller than all the outcomes (a constrained place, an excluded option or atLeastOneOf)',
      );
    }
  }
  return {
    mode,
    pool,
    places,
    excluded,
    first,
    sizes,
    rest,
    result,
    notation,
    atLeast,
    universe,
  };
}

/** The bureaux (or seatings) of the question's experiment that keep every constrained place, listed. */
function verifyProduct(p: ProductPlan, ctx: GraphCtx): void {
  const all = listed(ctx, DRAW_OF[p.mode], p.pool, p.places);
  if (!all) {
    return;
  }
  if (p.atLeast) {
    // Which options are « the j » is the statement's: the two roads of atLeastPlan check it.
    return;
  }
  const kept = all.filter(o =>
    p.first.every(f => o.balls[f.place - 1]?.value === f.value),
  ).length;
  if (kept !== p.result) {
    throw new EngineError(
      `count_product: formula ${p.result}, listing ${kept}`,
    );
  }
}

const PRODUCT_CARDS = ['kind', 'stages', 'product'] as const;
const CONSTRAINED_CARDS = ['kind', 'first', 'rest', 'product'] as const;
const AT_LEAST_CARDS = ['kind', 'none', 'subtract'] as const;

/**
 * Stages multiplied. Cards: `kind` (what an outcome is, does order count: a
 * pick), `stages` (the stages, on the board: a pick or a picture), then
 * `product` (the line: `A(10,3) = 10 × 9 × 8 = 720`). With constrained
 * places: `kind`, `first` (`6 × 4 = 24`), `rest` (`8`, `8! = 40320`) and
 * `product` (`6 × 4 × 8 = 192`). With `atLeastOneOf`: `kind`, `none` (`9^4 =
 * 6561`), `subtract` (`10^4 − 9^4 = 3439`; all the outcomes written on the
 * way are a step). With `ratio`: a last card `ratio` (`24/504 = 1/21`).
 */
const countProduct: Template = {
  id: 'count_product',
  cardKeys: ['kind', 'stages', 'first', 'rest', 'product', 'none', 'subtract', 'ratio'],
  build(args, ctx) {
    const p = productPlan(args, ctx);
    verifyProduct(p, ctx);
    const { mode, pool, places, sizes, rest } = p;
    const m = sizes.length;
    const opts = pool - p.excluded;
    const nodes: GraphNode[] = [];
    const al = p.atLeast;
    if (al) {
      const unit = mode === 'subset' ? 'groups' : 'ordered';
      const tWritten = unique([al.totalForms[0]!, String(al.total)]);
      const nWritten = unique([al.noneForms[0]!, String(al.none)]);
      nodes.push(
        node({
          id: 'none',
          planCard: 'none',
          unit,
          value: frac(al.none),
          forms: al.noneForms,
          // « Une seule grille »: one outcome is its own reasoning.
          bareOk: al.none === 1 || places === 1,
        }),
        // All the outcomes (an earlier question), written on the way.
        support(
          node({
            id: 'total',
            planCard: 'subtract',
            role: 'total',
            unit,
            value: frac(al.total),
            forms: al.totalForms,
            bareOk: true,
          }),
        ),
        node({
          id: 'result',
          planCard: 'subtract',
          role: 'result',
          unit,
          value: frac(p.result),
          forms: unique(
            tWritten.flatMap(t => nWritten.map(n => `${factor(t)}-${factor(n)}`)),
          ),
          inputs: ['total', 'none'],
          shape: { kind: 'difference', of: ['total', 'none'] },
        }),
      );
    } else if (mode === 'subset') {
      // No ordered count beside it: written for a comité, 10 × 9 × 8 × 7 is
      // the slip (« des rôles là où il n'y en a pas »), not a step.
      nodes.push(
        node({
          id: 'result',
          planCard: 'product',
          role: 'result',
          unit: 'groups',
          value: frac(p.result),
          forms: chooseForms(pool, places),
          bareOk: places === 1,
          shape: { kind: 'choose', n: pool, k: places },
        }),
      );
    } else if (mode === 'repeat') {
      nodes.push(
        node({
          id: 'result',
          planCard: 'product',
          role: 'result',
          unit: 'ordered',
          value: frac(p.result),
          forms: powForms(opts, places),
          bareOk: places === 1,
        }),
      );
    } else if (m === 0) {
      nodes.push(
        node({
          id: 'result',
          planCard: 'product',
          role: 'result',
          unit: 'ordered',
          value: frac(p.result),
          forms: [down(pool, places)],
          bareOk: places === 1,
          shape: { kind: 'falling', n: pool, k: places },
        }),
      );
    } else {
      const firstValue = sizes.reduce((a, s) => a * s, 1);
      const restValue = arrangements(pool - m, rest);
      const firstForms = m >= 2 ? [sizes.join('*')] : [String(sizes[0])];
      const restForms =
        rest === 1
          ? [String(pool - m), `${pool}-${m}`]
          : [down(pool - m, rest)];
      nodes.push(
        node({
          id: 'first',
          planCard: 'first',
          unit: 'ordered',
          value: frac(firstValue),
          forms: firstForms,
          bareOk: m === 1,
        }),
      );
      if (rest >= 1) {
        nodes.push(
          node({
            id: 'rest',
            planCard: 'rest',
            unit: 'ordered',
            value: frac(restValue),
            forms: restForms,
            bareOk: rest === 1,
            shape: { kind: 'falling', n: pool - m, k: rest },
          }),
        );
      }
      const lefts = unique([...firstForms, String(firstValue)]);
      const rights = rest >= 1 ? unique([...restForms, String(restValue)]) : [];
      nodes.push(
        node({
          id: 'result',
          planCard: 'product',
          role: 'result',
          unit: 'ordered',
          value: frac(p.result),
          forms: unique(
            rest >= 1
              ? lefts.flatMap(l => rights.map(r => product(l, r)))
              : firstForms,
          ),
          inputs: rest >= 1 ? ['first', 'rest'] : ['first'],
          shape: {
            kind: 'product',
            of: rest >= 1 ? ['first', 'rest'] : ['first'],
          },
        }),
      );
    }
    const u = p.universe;
    if (u) {
      const value = frac(p.result, u.value);
      const reduced = value[1] === 1 ? String(value[0]) : `${value[0]}/${value[1]}`;
      if (!al) {
        nodes.push(
          support(
            node({
              id: 'total',
              planCard: 'ratio',
              role: 'total',
              unit: mode === 'subset' ? 'groups' : 'ordered',
              value: frac(u.value),
              forms: u.forms,
              bareOk: true,
            }),
          ),
        );
      }
      nodes.push(
        node({
          id: 'ratio',
          planCard: 'ratio',
          role: 'result',
          unit: 'ratio',
          value,
          forms: unique([
            `${p.result}/${u.value}`,
            reduced,
            `${p.result}/(${u.forms[0]!})`,
            ...(al ? [`1-${al.none}/${u.value}`] : []),
          ]),
          inputs: ['result', 'total'],
          shape: { kind: 'ratio', num: 'result', den: 'total' },
          reduced: true,
        }),
      );
      // The count is a step now: the probability is the question's result.
      const count = nodes.find(n => n.id === 'result')!;
      count.role = 'part';
    }
    const cards = [
      ...(al
        ? AT_LEAST_CARDS
        : m === 0
        ? PRODUCT_CARDS
        : rest >= 1
        ? CONSTRAINED_CARDS
        : CONSTRAINED_CARDS.filter(c => c !== 'rest')),
      ...(u ? ['ratio'] : []),
    ];
    const cs = sizes.join('*');
    const slips = (nd: GraphNode, graph: Graph): RawMutation[] => {
      const add = (id: string, expr: string): RawMutation => ({
        id,
        nodeId: nd.id,
        expr,
      });
      if (nd.id === 'ratio' && u) {
        const ordered = arrangements(pool, places);
        const groups = choose(pool, places);
        return [
          add('swap_numerator_denominator', `${u.value}/${p.result}`),
          // An ordered count over the groups, or the other way round.
          ...(mode === 'arrangement' && groups !== u.value
            ? [add('ordered_instead_of_groups', `${p.result}/${groups}`)]
            : mode === 'subset' && ordered !== u.value
            ? [add('ordered_instead_of_groups', `${p.result}/${ordered}`)]
            : []),
          ...(al ? [add('forgot_one_minus', `${al.none}/${u.value}`)] : []),
        ];
      }
      if (al) {
        if (nd.id === 'none') {
          return mode === 'repeat' && opts - al.j !== places
            ? [add('base_exponent_swapped', `${places}^${opts - al.j}`)]
            : [];
        }
        return nd.id === 'result'
          ? [
              // The contrary's count given as the count asked.
              add('forgot_to_subtract', String(al.none)),
              // « exactly one » for « at least one ».
              add('exactly_instead_of_at_least', String(al.exactlyOne)),
            ]
          : [];
      }
      if (mode === 'subset') {
        // C(10, 4) as the urn's total: 10 × 9 × 8 × 7 not divided (« des rôles là où il n'y en a pas »), ...
        // and, after them, the draws counted with replacement: 10^4.
        return nd.id === 'result'
          ? [
              ...rawFor(graph, nd),
              ...(places >= 2
                ? powForms(pool, places).map(e => add('repeats_allowed', e))
                : []),
            ]
          : [];
      }
      if (mode === 'repeat') {
        return nd.id !== 'result'
          ? []
          : [
              // « livres et membres échangés »: 10^3 for 3^10.
              add('base_exponent_swapped', `${places}^${opts}`),
              // 3 × 10: the choices added, stage after stage.
              add('adds_stages', `${opts}*${places}`),
              ...(places <= 12
                ? [
                    add(
                      'adds_stages',
                      Array.from({ length: places }, () => String(opts)).join(
                        '+',
                      ),
                    ),
                  ]
                : []),
              ...(p.excluded > 0
                ? powForms(pool, places).map(e => add('exclusion_ignored', e))
                : []),
            ];
      }
      if (m === 0) {
        return nd.id !== 'result'
          ? []
          : [
              // A member could hold two roles: 10^3.
              ...powForms(pool, places).map(e => add('repeats_allowed', e)),
              // The order ignored: C(10, 3).
              ...(places >= 2 && places < pool
                ? unique([
                    ...chooseForms(pool, places),
                    String(choose(pool, places)),
                  ]).map(e => add('order_ignored', e))
                : []),
            ];
      }
      if (nd.id === 'first') {
        return m >= 2 ? [add('add_instead_of_multiply', sizes.join('+'))] : [];
      }
      if (nd.id === 'rest') {
        return [
          // The rest chosen among all the members (the constrained ones counted again).
          add('rest_among_all', down(pool, rest)),
          ...(rest >= 2
            ? [add('rest_one_short', down(pool - m - 1, rest - 1))]
            : []),
        ];
      }
      if (nd.id === 'result') {
        return [
          add('rest_forgotten', cs),
          ...(rest >= 1
            ? [
                add('rest_among_all', `${cs}*${down(pool, rest)}`),
                add('rest_one_short', `${cs}*${down(pool - m - 1, rest - 1)}`),
              ]
            : []),
          add('places_counted_again', `${cs}*${down(pool, places)}`),
          add(
            'add_instead_of_multiply',
            [
              ...sizes,
              ...(rest >= 1 ? [arrangements(pool - m, rest)] : []),
            ].join('+'),
          ),
        ];
      }
      return [];
    };
    const graph = countGraph(
      'count_product',
      mode === 'subset' ? 'unordered' : 'ordered',
      nodes,
      cards,
      slips,
      { b: frac(p.result), n: frac(pool), k: frac(places) },
    );
    // C(5, 2) = 10 = 5 × 2: written n × k, the right number is reached by
    // the wrong road (a trap, never a credit), as `num_same` does.
    return mode === 'subset' && places >= 2 && pool * places === p.result
      ? {
          ...graph,
          traps: (nd: GraphNode): RawMutation[] =>
            nd.id === 'result'
              ? [
                  {
                    id: 'n_times_k',
                    nodeId: 'result',
                    expr: `${pool}*${places}`,
                  },
                ]
              : [],
        }
      : graph;
  },
  call(cardKey, args, ctx) {
    const p = productPlan(args, ctx);
    const m = p.sizes.length;
    if (p.atLeast) {
      return cardKey === 'none'
        ? { fn: 'countExpr', args: { expr: p.atLeast.noneNotation } }
        : cardKey === 'subtract'
        ? { fn: 'countExpr', args: { expr: p.notation } }
        : null;
    }
    if (cardKey === 'product') {
      // The question's own experiment counts it (its procedure rows apply), when it is that count.
      const own = m === 0 && listable(ctx, DRAW_OF[p.mode], p.pool, p.places);
      return own
        ? { fn: 'outcomeCount', args: {} }
        : { fn: 'countExpr', args: { expr: p.notation } };
    }
    if (cardKey === 'first' && m > 0) {
      return { fn: 'countExpr', args: { expr: p.sizes.join('*') } };
    }
    if (cardKey === 'rest' && m > 0 && p.rest >= 1) {
      return { fn: 'countExpr', args: { expr: `A(${p.pool - m},${p.rest})` } };
    }
    return null;
  },
};

// --------------------------------------------------- count_choose_then_fill

interface FillPlan {
  places: number;
  chosen: number;
  /** A second choice among the places left (0: none); Pack 0. */
  chosen2: number;
  fill: number;
  rest: number;
  chooseValue: number;
  choose2Value: number;
  fillValue: number;
  result: number;
  notation: string;
}

function fillPlan(args: Args, ctx: GraphCtx): FillPlan {
  const places = needInt(args, 'places', ctx.experiment?.k, 2);
  const chosen = needInt(args, 'chosen', undefined, 1);
  if (chosen >= places) {
    throw new EngineError('chosen must leave someone to fill');
  }
  // The others take one of the remaining options (the urn of the vote holds the books).
  const fill = needInt(
    args,
    'fill',
    ctx.experiment ? ctx.experiment.urn.length - 1 : undefined,
    1,
  );
  const chosen2 = optInt(args, 'chosen2', 1) ?? 0;
  if (chosen + chosen2 >= places) {
    throw new EngineError('chosen and chosen2 must leave someone to fill');
  }
  const rest = places - chosen - chosen2;
  const chooseValue = choose(places, chosen);
  const choose2Value = chosen2 > 0 ? choose(places - chosen, chosen2) : 1;
  const fillValue = powOf(fill, rest);
  const result = chooseValue * choose2Value * fillValue;
  const notation =
    chosen2 > 0
      ? `C(${places},${chosen})*C(${places - chosen},${chosen2})*${fill}^${rest}`
      : `C(${places},${chosen})*${fill}^${rest}`;
  checkNotation(result, notation, 'count_choose_then_fill');
  if (chosen2 > 0) {
    // Second road: the places of the first option and of the second, as one
    // ordered list of the multiset (6! / (3! 2! 1!) for ANANAS), the others filled.
    const multinomial =
      factorial(places) /
      (factorial(chosen) * factorial(chosen2) * factorial(rest));
    if (multinomial * fillValue !== result) {
      throw new EngineError('count_choose_then_fill: the two roads disagree');
    }
  }
  return {
    places,
    chosen,
    chosen2,
    fill,
    rest,
    chooseValue,
    choose2Value,
    fillValue,
    result,
    notation,
  };
}

/**
 * Choose who takes one option, the others take one of the remaining options
 * each. Cards: `choose` (`C(10,4) = 210`), `fill` (`2^6 = 64`, or « une seule
 * façon »), `product` (`C(10,4) × 2^6 = 210 × 64 = 13440`). With `chosen2`
 * (Pack 0, ANANAS): `choose2` after `choose`, the places of the second
 * option among those left (`C(3,2) = 3`), and `product` (`20 × 3 × 1 = 60`).
 */
const FILL_CARDS = ['choose', 'fill', 'product'] as const;
const FILL2_CARDS = ['choose', 'choose2', 'fill', 'product'] as const;
const countChooseThenFill: Template = {
  id: 'count_choose_then_fill',
  cardKeys: FILL2_CARDS,
  build(args, ctx) {
    const p = fillPlan(args, ctx);
    const { places, chosen, chosen2, fill, rest } = p;
    const left = places - chosen;
    const cForms = chooseForms(places, chosen);
    const c2Forms = chosen2 > 0 ? chooseForms(left, chosen2) : [];
    const fForms = fill === 1 ? ['1', `1^${rest}`] : powForms(fill, rest);
    const firsts =
      chosen2 > 0
        ? [...cForms, String(p.chooseValue)].flatMap(c =>
            [...c2Forms, String(p.choose2Value)].map(c2 => product(c, c2)),
          )
        : [...cForms, String(p.chooseValue)];
    const nodes: GraphNode[] = [
      node({
        id: 'choose',
        planCard: 'choose',
        unit: 'groups',
        value: frac(p.chooseValue),
        forms: cForms,
        bareOk: chosen === 1,
        shape: { kind: 'choose', n: places, k: chosen },
      }),
      ...(chosen2 > 0
        ? [
            node({
              id: 'choose2',
              planCard: 'choose2',
              unit: 'groups',
              value: frac(p.choose2Value),
              forms: c2Forms,
              bareOk: chosen2 === 1,
              shape: { kind: 'choose', n: left, k: chosen2 },
            }),
          ]
        : []),
      node({
        id: 'fill',
        planCard: 'fill',
        value: frac(p.fillValue),
        forms: fForms,
        bareOk: fill === 1 || rest === 1,
      }),
      node({
        id: 'result',
        planCard: 'product',
        role: 'result',
        unit: 'ordered',
        value: frac(p.result),
        forms: unique([
          ...firsts.flatMap(c =>
            [...fForms, String(p.fillValue)].map(f => product(c, f)),
          ),
          // One way for the others: the choice alone is the count.
          ...(fill === 1 ? firsts : []),
        ]),
        inputs: chosen2 > 0 ? ['choose', 'choose2', 'fill'] : ['choose', 'fill'],
        shape: {
          kind: 'product',
          of: chosen2 > 0 ? ['choose', 'choose2', 'fill'] : ['choose', 'fill'],
        },
      }),
    ];
    const slips = (nd: GraphNode, graph: Graph): RawMutation[] => {
      const add = (id: string, expr: string): RawMutation => ({
        id,
        nodeId: nd.id,
        expr,
      });
      if (nd.id === 'choose') {
        // The order of the 4 counted: 10 × 9 × 8 × 7.
        return rawFor(graph, nd);
      }
      if (nd.id === 'choose2') {
        return [
          ...rawFor(graph, nd),
          // The second option's places chosen among all the places, the first ones counted again.
          add('rest_among_all', chooseForms(places, chosen2)[0]!),
        ];
      }
      if (nd.id === 'result' && chosen2 > 0) {
        return [
          // Every letter told apart: 6!, the orders inside each choice counted.
          add(
            'ordered_instead_of_groups',
            product(down(places, chosen), down(left, chosen2)),
          ),
          // The second choice forgotten.
          add('fill_forgotten', String(p.chooseValue)),
          add('rest_among_all', `${p.chooseValue}*${choose(places, chosen2)}`),
          add('add_instead_of_multiply', `${p.chooseValue}+${p.choose2Value}`),
        ];
      }
      if (nd.id === 'fill') {
        return [
          add('base_exponent_swapped', `${rest}^${fill}`),
          add('adds_stages', `${fill}*${rest}`),
        ];
      }
      if (nd.id === 'result') {
        return [
          add(
            'ordered_instead_of_groups',
            `${down(places, chosen)}*${fForms[0]}`,
          ),
          // 3c's answer: the others' choice forgotten.
          add('fill_forgotten', cForms[0]!),
          add('fill_forgotten', String(p.chooseValue)),
          // One choice of 2 for all the others together.
          add('fill_once', `${p.chooseValue}*${fill}`),
          add('add_instead_of_multiply', `${p.chooseValue}+${p.fillValue}`),
        ];
      }
      return [];
    };
    return countGraph(
      'count_choose_then_fill',
      'unordered',
      nodes,
      chosen2 > 0 ? FILL2_CARDS : FILL_CARDS,
      slips,
      {
        b: frac(p.result),
      },
    );
  },
  call(cardKey, args, ctx) {
    const p = fillPlan(args, ctx);
    return cardKey === 'choose'
      ? { fn: 'choose', args: { n: p.places, k: p.chosen } }
      : cardKey === 'choose2' && p.chosen2 > 0
      ? { fn: 'choose', args: { n: p.places - p.chosen, k: p.chosen2 } }
      : cardKey === 'fill'
      ? { fn: 'countExpr', args: { expr: `${p.fill}^${p.rest}` } }
      : cardKey === 'product'
      ? { fn: 'countExpr', args: { expr: p.notation } }
      : null;
  },
};

// --------------------------------------------------------------- count_block

interface BlockPlan {
  pool: number;
  block: number;
  rest: number;
  positions: number;
  result: number;
}

function blockPlan(args: Args, ctx: GraphCtx): BlockPlan {
  const pool = needInt(args, 'pool', ctx.experiment?.urn.length, 3);
  const places = needInt(args, 'places', ctx.experiment?.k ?? pool, 1);
  if (places !== pool) {
    throw new EngineError('count_block seats every member: places = pool');
  }
  const block =
    optInt(args, 'block', 2) ??
    groupSize(args, ctx, optInt(args, 'value') ?? 1);
  if (block < 2 || block >= pool) {
    throw new EngineError('the block holds 2 or more members, not all of them');
  }
  const rest = pool - block;
  const positions = rest + 1;
  const result = positions * factorial(block) * factorial(rest);
  checkNotation(result, `${positions}*${block}!*${rest}!`, 'count_block');
  // The other road: the block is one seat among rest + 1 units, (rest + 1)! × block!.
  checkNotation(result, `${positions}!*${block}!`, 'count_block');
  return { pool, block, rest, positions, result };
}

/**
 * A group side by side. Cards: `kind` (the block: a pick), `positions`
 * (where the block starts: `10 − 6 + 1 = 5`), `inside` (`6! × 4! = 17280`:
 * the block's own order and the others), `product` (`5 × 6! × 4! = 86400`).
 */
const BLOCK_CARDS = ['kind', 'positions', 'inside', 'product'] as const;
const countBlock: Template = {
  id: 'count_block',
  cardKeys: BLOCK_CARDS,
  build(args, ctx) {
    const p = blockPlan(args, ctx);
    const { pool, block, rest, positions } = p;
    const fb = factorial(block);
    const fr = factorial(rest);
    const nodes: GraphNode[] = [
      node({
        id: 'positions',
        planCard: 'positions',
        value: frac(positions),
        forms: [`${pool}-${block}+1`],
        bareOk: true,
      }),
      support(
        node({
          id: 'block_orders',
          planCard: 'inside',
          value: frac(fb),
          forms: [factForm(block)],
          shape: { kind: 'factorial', k: block },
        }),
      ),
      ...(rest >= 2
        ? [
            support(
              node({
                id: 'others',
                planCard: 'inside',
                value: frac(fr),
                forms: [factForm(rest)],
                shape: { kind: 'factorial', k: rest },
              }),
            ),
          ]
        : []),
      node({
        id: 'inside',
        planCard: 'inside',
        unit: 'ordered',
        value: frac(fb * fr),
        forms: unique([
          product(factForm(block), factForm(rest)),
          `${fb}*${fr}`,
        ]),
        inputs: rest >= 2 ? ['block_orders', 'others'] : ['block_orders'],
      }),
      node({
        id: 'result',
        planCard: 'product',
        role: 'result',
        unit: 'ordered',
        value: frac(p.result),
        forms: unique([
          product(String(positions), factForm(block), factForm(rest)),
          `${positions}*${fb}*${fr}`,
          `${positions}*${fb * fr}`,
          // The block as one seat: (rest + 1)! × block!.
          product(factForm(positions), factForm(block)),
          `${factorial(positions)}*${fb}`,
        ]),
        inputs: ['positions', 'inside'],
        shape: { kind: 'product', of: ['positions', 'inside'] },
      }),
    ];
    const slips = (nd: GraphNode): RawMutation[] => {
      const add = (id: string, expr: string): RawMutation => ({
        id,
        nodeId: nd.id,
        expr,
      });
      if (nd.id === 'positions') {
        return [add('positions_off_by_one', `${pool}-${block}`)];
      }
      if (nd.id === 'inside') {
        return [add('add_instead_of_multiply', `${fb}+${fr}`)];
      }
      if (nd.id === 'result') {
        return [
          add(
            'block_positions_forgotten',
            product(factForm(block), factForm(rest)),
          ),
          add('block_positions_forgotten', `${fb}*${fr}`),
          add('others_forgotten', product(String(positions), factForm(block))),
          add('others_forgotten', `${positions}*${fb}`),
          add('positions_off_by_one', `${rest}*${fb}*${fr}`),
        ];
      }
      return [];
    };
    return countGraph('count_block', 'ordered', nodes, BLOCK_CARDS, slips, {
      b: frac(p.result),
    });
  },
  call(cardKey, args, ctx) {
    const p = blockPlan(args, ctx);
    return cardKey === 'positions'
      ? { fn: 'countExpr', args: { expr: `${p.pool}-${p.block}+1` } }
      : cardKey === 'inside'
      ? { fn: 'countExpr', args: { expr: `${p.block}!*${p.rest}!` } }
      : cardKey === 'product'
      ? {
          fn: 'countExpr',
          args: { expr: `${p.positions}*${p.block}!*${p.rest}!` },
        }
      : null;
  },
};

// --------------------------------------------------- count_complement_named

interface NamedPlan {
  pool: number;
  places: number;
  named: number;
  both: number;
  total: number;
  result: number;
  /** The comités holding i of the named members, i = 0 … named − 1 (the check by cases). */
  cases: { i: number; ways: number; others: number }[];
}

function namedPlan(args: Args, ctx: GraphCtx): NamedPlan {
  const pool = needInt(args, 'pool', ctx.experiment?.urn.length, 2);
  const places = needInt(args, 'places', ctx.experiment?.k, 2);
  const raw = args.named;
  let named: number;
  if (Array.isArray(raw)) {
    const ids = raw.filter((x): x is string => typeof x === 'string');
    if (ids.length !== raw.length || new Set(ids).size !== ids.length) {
      throw new EngineError('named is a list of distinct ball ids');
    }
    const urn = ctx.experiment?.urn;
    if (urn && ids.some(id => !urn.some(b => b.id === id))) {
      throw new EngineError('a named member is not in the question experiment');
    }
    named = ids.length;
  } else {
    named = needInt(args, 'named', undefined, 2);
  }
  if (named < 2 || named > places || places > pool) {
    throw new EngineError(
      'two or more named members, all fitting in one group',
    );
  }
  const both = choose(pool - named, places - named);
  const total = choose(pool, places);
  const result = total - both;
  const cases = Array.from({ length: named }, (_, i) => ({
    i,
    ways: choose(named, i),
    others: choose(pool - named, places - i),
  }));
  if (cases.reduce((s, c) => s + c.ways * c.others, 0) !== result) {
    throw new EngineError(
      'count_complement_named: cases and complement disagree',
    );
  }
  checkNotation(
    result,
    `C(${pool},${places})-C(${pool - named},${places - named})`,
    'count_complement_named',
  );
  // Listed when the question's experiment is the comités: those holding every named member.
  const all = listed(ctx, 'simultaneous', pool, places);
  if (all && Array.isArray(raw)) {
    const ids = raw as string[];
    const holding = all.filter(o =>
      ids.every(id => o.ballIds.includes(id)),
    ).length;
    if (holding !== both || all.length !== total) {
      throw new EngineError(
        `count_complement_named: formula ${both}, listing ${holding}`,
      );
    }
  }
  return { pool, places, named, both, total, result, cases };
}

/**
 * All the groups minus those holding the named members together. Cards:
 * `kind` (the opposite: « Rim ET Omar dans le comité », a pick), `both`
 * (`C(8,2) = 28`), `subtract` (`210 − 28 = 182`; the check by cases
 * `70 + 56 + 56` is accepted too).
 */
const NAMED_CARDS = ['kind', 'both', 'subtract'] as const;
const countComplementNamed: Template = {
  id: 'count_complement_named',
  cardKeys: NAMED_CARDS,
  build(args, ctx) {
    const p = namedPlan(args, ctx);
    const { pool, places, named } = p;
    const bForms = chooseForms(pool - named, places - named);
    const tForms = chooseForms(pool, places);
    const caseValues = p.cases.map(c => c.ways * c.others);
    const caseProducts = p.cases.map(c =>
      c.ways === 1 ? String(c.others) : `${c.ways}*${c.others}`,
    );
    const caseRepeats = p.cases.flatMap(c =>
      c.ways <= 3
        ? Array.from({ length: c.ways }, () => String(c.others))
        : [String(c.ways * c.others)],
    );
    const nodes: GraphNode[] = [
      node({
        id: 'both',
        planCard: 'both',
        unit: 'groups',
        value: frac(p.both),
        forms: bForms,
        bareOk: places - named <= 1,
        shape: { kind: 'choose', n: pool - named, k: places - named },
      }),
      support(
        node({
          id: 'total',
          planCard: 'subtract',
          role: 'total',
          unit: 'groups',
          value: frac(p.total),
          forms: tForms,
          bareOk: true,
          shape: { kind: 'choose', n: pool, k: places },
        }),
      ),
      node({
        id: 'result',
        planCard: 'subtract',
        role: 'result',
        unit: 'groups',
        value: frac(p.result),
        forms: unique([
          `${p.total}-${p.both}`,
          `(${tForms[0]})-(${bForms[0]})`,
          `(${tForms[0]})-${p.both}`,
          `${p.total}-(${bForms[0]})`,
          // The check by cases: none of the named members, one of them, ...
          caseValues.join('+'),
          caseProducts.join('+'),
          caseRepeats.join('+'),
        ]),
        inputs: ['total', 'both'],
        shape: { kind: 'difference', of: ['total', 'both'] },
      }),
    ];
    const slips = (nd: GraphNode): RawMutation[] => {
      const add = (id: string, expr: string): RawMutation => ({
        id,
        nodeId: nd.id,
        expr,
      });
      if (nd.id === 'both') {
        // The named members not taken out: their places chosen among all.
        return [
          add('named_not_removed', chooseForms(pool, places - named)[0]!),
        ];
      }
      if (nd.id === 'result') {
        return [
          add('forgot_to_subtract', String(p.both)),
          // « au moins un des deux » instead of « les deux »: none of them removed.
          add('neither_for_both', `${p.total}-${choose(pool - named, places)}`),
          // By cases, one case left out.
          ...(p.cases.length >= 2
            ? [
                add(
                  'missing_case',
                  p.cases.map(c => String(c.others)).join('+'),
                ),
              ]
            : []),
        ];
      }
      return [];
    };
    return countGraph(
      'count_complement_named',
      'unordered',
      nodes,
      NAMED_CARDS,
      slips,
      { t: frac(p.total), b: frac(p.result) },
    );
  },
  call(cardKey, args, ctx) {
    const p = namedPlan(args, ctx);
    return cardKey === 'both'
      ? { fn: 'choose', args: { n: p.pool - p.named, k: p.places - p.named } }
      : cardKey === 'subtract'
      ? {
          fn: 'countExpr',
          args: {
            expr: `C(${p.pool},${p.places})-C(${p.pool - p.named},${
              p.places - p.named
            })`,
          },
        }
      : null;
  },
};

registerTemplate(countProduct);
registerTemplate(countChooseThenFill);
registerTemplate(countBlock);
registerTemplate(countComplementNamed);
