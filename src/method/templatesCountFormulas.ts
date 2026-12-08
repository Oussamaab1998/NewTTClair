/**
 * Counting templates of docs/exercises/3S-SE-DENOMBREMENT-EX1.md (the
 * formulas of the chapter): sets of multiples (inclusion–exclusion, the
 * complement), n!, A(n, p) and C(n, p) computed and checked, a factorial
 * quotient simplified in n, C(n, 2) = 45 by the table, Pascal's rule and
 * the symmetry C(n, p) = C(n, n − p), the binomial formula (a power
 * expanded in x, one coefficient, Σ bᵏ C(n, k) = (1 + b)ⁿ) and the parts
 * of a set. No probability: the counts are the results.
 *
 * - `set_union`: card(A), card(B), card(A ∩ B) (`ask: "cards"`), card(A ∪ B)
 *   (`"union"`), neither (`"neither"`) for A, B the multiples of d1, d2 in
 *   {1, …, n}.
 * - `count_formula`: n!, A(n, p), C(n, p) and the check p!·C(n, p) = A(n, p).
 * - `count_simplify`: (n + s)!/n! written down to a formula without « ! »
 *   (lines in n).
 * - `choose_solve`: C(n, k) = value: the formula in n, the table (a pick),
 *   the check of the n found.
 * - `pascal_step`: C(n − 1, p − 1), C(n − 1, p), then C(n, p) by Pascal.
 * - `choose_symmetry`: C(n, p) = C(n, n − p), without calculation.
 * - `binomial_expand`: (a·x + b)ⁿ expanded (lines in x).
 * - `binomial_coefficient`: the coefficient of xᵏ in (a·x + b)ⁿ, signed.
 * - `binomial_identity`: Σ bᵏ C(n, k) = (1 + b)ⁿ: the proof by cards
 *   (`ask: "proof"`, no line) or its value for one n (`"value"`); with
 *   `kind: "vandermonde"` (Pack 0), Σ C(n, k)² = C(2n, n) by double
 *   counting, the same two asks.
 * - `parts_count`: the parts of a set of n elements (`ask: "all"`), with
 *   exactly / fewer than / at least `size` elements (`"size"`).
 *
 * Every value is computed by the engine (src/engine/combinatorics.ts,
 * src/engine/intSets.ts, exact), read again from its notation by the
 * Worksheet's parser (the `countExpr` of `call()`), and every accepted form
 * evaluates to its node's value (checked when the graph is built). Each slip
 * is an expression whose value the engine computes (mutations.ts), and the
 * coincidence guard of `distinctSlips` drops a slip equal to a right value
 * of its own card. Lines with a letter (n, x) are `expr` nodes judged by
 * src/method/exprLine.ts.
 *
 * Domain code, like the urn, binomial, tree, law and counting templates.
 */
import {
  arrangements,
  chooseInverse,
  factorial,
} from '../engine/combinatorics';
import { intSetCount, multipleOf, type IntSetSpec } from '../engine/intSets';
import { choose, EngineError, frac, gcd } from '../engine/rational';
import { equalsRef, type ExprSpec } from './exprLine';
import {
  chooseForms,
  type Graph,
  type GraphNode,
  type RawMutation,
} from './graph';
import { rawFor } from './mutations';
import { registerTemplate, type Args, type Template } from './templates';
import {
  checkNotation,
  countGraph,
  down,
  factForm,
  needInt,
  node,
  optInt,
  powForms,
  powOf,
  support,
  unique,
} from './templatesCount';

/** The empty value of a step written with a letter (never read: `expr` is). */
const NO_VALUE = frac(0);

type Add = (id: string, expr: string) => RawMutation;
const adder =
  (nd: GraphNode): Add =>
  (id, expr) => ({ id, nodeId: nd.id, expr });

function askOf<T extends string>(args: Args, allowed: readonly T[]): T {
  const a = args.ask ?? allowed[0];
  if (typeof a !== 'string' || !(allowed as readonly string[]).includes(a)) {
    throw new EngineError(`ask must be one of ${allowed.join(', ')}`);
  }
  return a as T;
}

/** A step written with a letter: no value, judged by its spec. */
const exprNode = (
  id: string,
  planCard: string,
  expr: ExprSpec,
  label: string,
): GraphNode => ({
  ...node({ id, planCard, value: NO_VALUE, forms: [] }),
  role: 'result',
  label,
  expr,
});

/** The spec's known wrong lines, without the ones equal to the right line on these numbers (a coincidence). */
function guarded(spec: ExprSpec): ExprSpec {
  const seen = new Set<string>();
  return {
    ...spec,
    knownWrong: spec.knownWrong.filter(w => {
      if (seen.has(w.expr) || equalsRef(spec, w.expr)) {
        return false;
      }
      seen.add(w.expr);
      return true;
    }),
  };
}

/** C(n, k) as he writes it; C(n, 0) is 1. */
const chooseWritten = (n: number, k: number): string[] =>
  k === 0 ? ['1'] : chooseForms(n, k);

/** b written as a factor: (−1) keeps its brackets. */
const lit = (v: number): string => (v < 0 ? `(${v})` : String(v));
/** b^e written as he does: (−1)^3. */
const pw = (b: number, e: number): string =>
  b < 0 ? `(${b})^${e}` : `${b}^${e}`;
/** Every product of one writing of each factor ("20*2^3*(-1)^3", "20*8*(-1)"). */
const combos = (factors: readonly (readonly string[])[]): string[] =>
  factors
    .filter(f => f.length > 0)
    .reduce<string[]>(
      (acc, f) => acc.flatMap(a => f.map(x => (a === '' ? x : `${a}*${x}`))),
      [''],
    )
    .filter(x => x !== '');

// ---------------------------------------------------------------- set_union

const SET_ASKS = ['cards', 'union', 'neither'] as const;
type SetAsk = (typeof SET_ASKS)[number];

interface SetPlan {
  ask: SetAsk;
  n: number;
  d1: number;
  d2: number;
  lcm: number;
  sets: Record<'a' | 'b' | 'both' | 'union' | 'neither', IntSetSpec>;
  a: number;
  b: number;
  both: number;
  union: number;
  neither: number;
}

function setPlan(args: Args): SetPlan {
  const ask = askOf(args, SET_ASKS);
  const n = needInt(args, 'n', undefined, 1);
  const d1 = needInt(args, 'd1', undefined, 2);
  const d2 = needInt(args, 'd2', undefined, 2);
  if (d1 === d2) {
    throw new EngineError('set_union needs two different numbers d1, d2');
  }
  const A = multipleOf(d1);
  const B = multipleOf(d2);
  const union: IntSetSpec = { id: 'or', args: { sets: [A, B] } };
  const sets = {
    a: A,
    b: B,
    both: { id: 'and', args: { sets: [A, B] } } as IntSetSpec,
    union,
    neither: { id: 'not', args: { set: union } } as IntSetSpec,
  };
  // Listed by the engine (every number of E tested), then checked against
  // the formulas the lesson teaches: two roads, one number.
  const c = {
    a: intSetCount(n, sets.a),
    b: intSetCount(n, sets.b),
    both: intSetCount(n, sets.both),
    union: intSetCount(n, sets.union),
    neither: intSetCount(n, sets.neither),
  };
  const lcm = (d1 * d2) / gcd(d1, d2);
  if (
    c.a !== Math.floor(n / d1) ||
    c.b !== Math.floor(n / d2) ||
    c.both !== Math.floor(n / lcm) ||
    c.union !== c.a + c.b - c.both ||
    c.neither !== n - c.union
  ) {
    throw new EngineError('set_union: listing and formulas disagree');
  }
  return { ask, n, d1, d2, lcm, sets, ...c };
}

/**
 * Multiples of d1 and d2 in E = {1, …, n}. Cards: `mult_a`, `mult_b`,
 * `mult_both` (lines, `60 ÷ 4 = 15`) for « cards »; `formula`, `twice`
 * (picks) and `union` (line, `15 + 10 − 5 = 20`) for « union »; `opposite`
 * (pick), `union` (line, the value of 1b) and `neither` (line, `60 − 20 =
 * 40`) for « neither ».
 */
const setUnion: Template = {
  id: 'set_union',
  cardKeys: [
    'mult_a',
    'mult_b',
    'mult_both',
    'formula',
    'twice',
    'union',
    'opposite',
    'neither',
  ],
  build(args) {
    const p = setPlan(args);
    const { n, d1, d2, lcm } = p;
    // The quotient form only where d divides n (else the count is read, bare).
    const quotient = (d: number): string[] =>
      n % d === 0 ? [`${n}/${d}`] : [];
    const multiples = (id: string, d: number, value: number): GraphNode =>
      node({
        id,
        planCard: id,
        value: frac(value),
        forms: quotient(d),
        bareOk: true,
      });
    const unionForms = unique([
      `${p.a}+${p.b}-${p.both}`,
      ...(n % d1 === 0 && n % d2 === 0 && n % lcm === 0
        ? [`${n}/${d1}+${n}/${d2}-${n}/${lcm}`]
        : []),
    ]);
    const unionNode = (bareOk: boolean): GraphNode =>
      node({
        id: 'union',
        planCard: 'union',
        role: 'result',
        value: frac(p.union),
        forms: unionForms,
        bareOk,
        inputs: ['mult_a', 'mult_b', 'mult_both'],
      });
    let nodes: GraphNode[];
    let cards: readonly string[];
    if (p.ask === 'cards') {
      nodes = [
        multiples('mult_a', d1, p.a),
        multiples('mult_b', d2, p.b),
        multiples('mult_both', lcm, p.both),
      ];
      cards = ['mult_a', 'mult_b', 'mult_both'];
    } else if (p.ask === 'union') {
      // His counts of 1a written again on the way: steps, not the answer.
      nodes = [
        support({ ...multiples('mult_a', d1, p.a), planCard: 'union' }),
        support({ ...multiples('mult_b', d2, p.b), planCard: 'union' }),
        support({ ...multiples('mult_both', lcm, p.both), planCard: 'union' }),
        unionNode(false),
      ];
      cards = ['formula', 'twice', 'union'];
    } else {
      nodes = [
        // The value of 1b, recalled: the bare value is enough.
        unionNode(true),
        node({
          id: 'neither',
          planCard: 'neither',
          role: 'result',
          value: frac(p.neither),
          forms: unique([
            `${n}-${p.union}`,
            `${n}-(${p.a}+${p.b}-${p.both})`,
            `${n}-${p.a}-${p.b}+${p.both}`,
          ]),
          inputs: ['union'],
        }),
      ];
      cards = ['opposite', 'union', 'neither'];
    }
    const slips = (nd: GraphNode): RawMutation[] => {
      const add = adder(nd);
      if (nd.id === 'mult_both' && nd.main) {
        // « multiple of 4 and of 6 » read as « multiple of 4 × 6 = 24 »
        // (dropped by the guard when d1 and d2 share no factor: then it is right).
        return [
          add('lcm_as_product', `${n}/(${d1}*${d2})`),
          add('lcm_as_product', `${n}/${d1 * d2}`),
          add('lcm_as_product', String(Math.floor(n / (d1 * d2)))),
        ];
      }
      if (nd.id === 'union') {
        // The multiples of the lcm counted twice: 15 + 10.
        return [
          add('intersection_not_removed', `${p.a}+${p.b}`),
          ...(n % d1 === 0 && n % d2 === 0
            ? [add('intersection_not_removed', `${n}/${d1}+${n}/${d2}`)]
            : []),
        ];
      }
      if (nd.id === 'neither') {
        return [
          // The multiples of the lcm removed twice: 60 − 15 − 10.
          add('common_removed_twice', `${n}-${p.a}-${p.b}`),
          add('common_removed_twice', `${n}-(${p.a}+${p.b})`),
          // The union itself, not its complement in E.
          add('forgot_to_subtract', String(p.union)),
        ];
      }
      return [];
    };
    const asked =
      p.ask === 'cards' ? p.both : p.ask === 'union' ? p.union : p.neither;
    return countGraph('set_union', 'unordered', nodes, cards, slips, {
      t: frac(n),
      u: frac(p.a),
      v: frac(p.b),
      w: frac(p.both),
      b: frac(asked),
    });
  },
  call(cardKey, args) {
    const p = setPlan(args);
    const set =
      cardKey === 'mult_a'
        ? p.sets.a
        : cardKey === 'mult_b'
        ? p.sets.b
        : cardKey === 'mult_both'
        ? p.sets.both
        : cardKey === 'union'
        ? p.sets.union
        : cardKey === 'neither'
        ? p.sets.neither
        : null;
    return set ? { fn: 'intSetCount', args: { n: p.n, set } } : null;
  },
};

// ------------------------------------------------------------ count_formula

interface FormulaPlan {
  fact: number;
  n: number;
  p: number;
  factValue: number;
  arr: number;
  comb: number;
}

function formulaPlan(args: Args): FormulaPlan {
  const fact = needInt(args, 'fact', undefined, 2);
  const n = needInt(args, 'n', undefined, 2);
  const p = needInt(args, 'p', undefined, 2);
  if (fact > 12 || p >= n || n > 20) {
    throw new EngineError('count_formula: fact ≤ 12, 2 ≤ p < n ≤ 20');
  }
  const plan = {
    fact,
    n,
    p,
    factValue: factorial(fact),
    arr: arrangements(n, p),
    comb: choose(n, p),
  };
  checkNotation(plan.factValue, `${fact}!`, 'count_formula');
  checkNotation(plan.arr, `A(${n},${p})`, 'count_formula');
  checkNotation(plan.comb, `C(${n},${p})`, 'count_formula');
  // A(n, p) = p! C(n, p): each group of p is ordered in p! ways.
  checkNotation(plan.arr, `${p}!*C(${n},${p})`, 'count_formula');
  return plan;
}

/**
 * n!, A(n, p), C(n, p), and the check A(n, p) = p! C(n, p). Cards (lines):
 * `factorial` (`6! = 720`), `arrangement` (`A(7,3) = 7 × 6 × 5 = 210`),
 * `combination` (`C(7,3) = 210 / 6 = 35`), `check` (`3! × C(7,3) = 6 × 35
 * = 210`).
 */
const FORMULA_CARDS = ['factorial', 'arrangement', 'combination', 'check'];
const countFormula: Template = {
  id: 'count_formula',
  cardKeys: FORMULA_CARDS,
  build(args) {
    const q = formulaPlan(args);
    const { fact, n, p } = q;
    const cForms = chooseForms(n, p);
    const nodes: GraphNode[] = [
      node({
        id: 'factorial',
        planCard: 'factorial',
        value: frac(q.factValue),
        forms: [factForm(fact)],
        shape: { kind: 'factorial', k: fact },
      }),
      node({
        id: 'arrangement',
        planCard: 'arrangement',
        unit: 'ordered',
        value: frac(q.arr),
        forms: [down(n, p)],
        shape: { kind: 'falling', n, k: p },
      }),
      node({
        id: 'combination',
        planCard: 'combination',
        unit: 'groups',
        value: frac(q.comb),
        forms: cForms,
        shape: { kind: 'choose', n, k: p },
      }),
      node({
        id: 'check',
        planCard: 'check',
        role: 'result',
        unit: 'ordered',
        value: frac(q.arr),
        forms: unique([
          `${factForm(p)}*${cForms[0]}`,
          `${factorial(p)}*${q.comb}`,
          `${factForm(p)}*${q.comb}`,
        ]),
        inputs: ['combination'],
      }),
    ];
    const slips = (nd: GraphNode, graph: Graph): RawMutation[] => {
      const add = adder(nd);
      if (nd.id === 'factorial') {
        // 6! read as 1 + 2 + … + 6.
        const terms = Array.from({ length: fact }, (_, i) => String(i + 1));
        return [
          add('factorial_as_sum', terms.join('+')),
          add('factorial_as_sum', [...terms].reverse().join('+')),
        ];
      }
      if (nd.id === 'arrangement') {
        return [
          // One factor too many: 7 × 6 × 5 × 4.
          ...(p + 1 <= n
            ? [
                add('extra_factor', down(n, p + 1)),
                add('extra_factor', String(arrangements(n, p + 1))),
              ]
            : []),
          // A(7, 3) taken for C(7, 3).
          ...unique([...cForms, String(q.comb)]).map(e =>
            add('order_ignored', e),
          ),
        ];
      }
      if (nd.id === 'combination') {
        // The urn slips of C(n, p): 7 × 6 × 5 not divided by 3! (« 210 for
        // C(7, 3) »: right on the cards arrangement and check, a slip here), …
        return rawFor(graph, nd);
      }
      return [];
    };
    return countGraph(
      'count_formula',
      'unordered',
      nodes,
      FORMULA_CARDS,
      slips,
      { n: frac(n), k: frac(p) },
    );
  },
  call(cardKey, args) {
    const q = formulaPlan(args);
    return cardKey === 'factorial'
      ? { fn: 'countExpr', args: { expr: `${q.fact}!` } }
      : cardKey === 'arrangement'
      ? { fn: 'countExpr', args: { expr: `A(${q.n},${q.p})` } }
      : cardKey === 'combination'
      ? { fn: 'choose', args: { n: q.n, k: q.p } }
      : cardKey === 'check'
      ? { fn: 'countExpr', args: { expr: `${q.p}!*C(${q.n},${q.p})` } }
      : null;
  },
};

// ----------------------------------------------------------- count_simplify

/**
 * (n + s)!/n! simplified, for every whole n: lines in n, each equal to the
 * one before at n = 2 … 12 (exprLine.ts). The step ends on a side with no
 * « ! » and no « / » (`(n+1)(n+2)`, `n^2+3n+2`); the question written back
 * is a step. Cards: `definition`, `expand` (picks), `simplify` (the line).
 */
const SIMPLIFY_CARDS = ['definition', 'expand', 'simplify'];
const countSimplify: Template = {
  id: 'count_simplify',
  cardKeys: SIMPLIFY_CARDS,
  build(args) {
    const s = needInt(args, 'shift', undefined, 1);
    if (s > 4) {
      throw new EngineError('count_simplify: shift is 1 to 4');
    }
    const ref = `(n+${s})!/n!`;
    const factors = Array.from({ length: s }, (_, i) => `(n+${i + 1})`);
    const spec: ExprSpec = {
      variable: 'n',
      ref,
      goals: [],
      finalWithout: ['!', '/'],
      knownWrong: [
        // (n + 2 − n)! = 2!: the factorials subtracted.
        { expr: String(factorial(s)), id: 'factorial_quotient_as_difference' },
        // The « ! » cancelled: (n + 2)/n.
        { expr: `(n+${s})/n`, id: 'factorial_cancelled' },
        // Only the top factor kept: n + 2.
        { expr: `n+${s}`, id: 'factorial_one_factor' },
      ],
    };
    if (!equalsRef(spec, factors.join(''))) {
      throw new EngineError(
        `count_simplify: ${ref} is not ${factors.join('')}`,
      );
    }
    return countGraph(
      'count_simplify',
      'unordered',
      [
        exprNode(
          'simplify',
          'simplify',
          guarded(spec),
          `\\frac{(n+${s})!}{n!}`,
        ),
      ],
      SIMPLIFY_CARDS,
      () => [],
      {},
    );
  },
};

// ------------------------------------------------------------- choose_solve

interface SolvePlan {
  k: number;
  value: number;
  /** The n with C(n, k) = value. */
  found: number;
}

function solvePlan(args: Args): SolvePlan {
  const k = needInt(args, 'k', undefined, 1);
  const value = needInt(args, 'value', undefined, 1);
  if (k > 6) {
    throw new EngineError('choose_solve: k is 1 to 6');
  }
  // The n of the engine call `chooseSolve` (C(n, k) grows with n from n = k).
  let n: number;
  try {
    n = chooseInverse(k, value);
  } catch (e) {
    throw new EngineError(`choose_solve: ${(e as Error).message}`);
  }
  checkNotation(value, `C(${n},${k})`, 'choose_solve');
  return { k, value, found: n };
}

/**
 * C(n, k) = value. Cards: `formula` (lines in n: `C(n,2) = n(n-1)/2`, ends
 * on a side without C, A or « ! »), `table` (a pick: n read in the table of
 * C(n, k), the graph's `b` is the value for `count_claim` cards), `check`
 * (`C(10,2) = 10 × 9 / 2 = 45`).
 */
const SOLVE_CARDS = ['formula', 'table', 'check'];
const chooseSolve: Template = {
  id: 'choose_solve',
  cardKeys: SOLVE_CARDS,
  build(args) {
    const q = solvePlan(args);
    const { k, found: n } = q;
    const fallingN = Array.from({ length: k }, (_, i) =>
      i === 0 ? 'n' : `(n-${i})`,
    ).join('*');
    const spec: ExprSpec = {
      variable: 'n',
      ref: `C(n,${k})`,
      goals: [],
      finalWithout: ['C', 'A', '!'],
      knownWrong: [
        // n(n − 1) not divided by 2.
        { expr: fallingN, id: 'drop_division' },
        { expr: `n*${k}`, id: 'n_times_k' },
      ],
    };
    if (!equalsRef(spec, `${fallingN}/${factorial(k)}`)) {
      throw new EngineError('choose_solve: the formula in n is wrong');
    }
    const nodes: GraphNode[] = [
      exprNode('formula', 'formula', guarded(spec), `C_n^{${k}}`),
      node({
        id: 'check',
        planCard: 'check',
        role: 'result',
        unit: 'groups',
        value: frac(q.value),
        forms: chooseForms(n, k),
        bareOk: k === 1,
        shape: { kind: 'choose', n, k },
      }),
    ];
    const slips = (nd: GraphNode, graph: Graph): RawMutation[] => {
      if (nd.id !== 'check') {
        return [];
      }
      const add = adder(nd);
      // The neighbours in the table (C(9, 2) = 36, C(11, 2) = 55) first:
      // they win over the same values of the urn slips below.
      const near = [n - 1, n + 1].filter(m => m >= k);
      return [
        ...near.flatMap(m => [
          add('table_neighbour', chooseForms(m, k)[0]!),
          add('table_neighbour', String(choose(m, k))),
        ]),
        ...rawFor(graph, nd),
      ];
    };
    return countGraph('choose_solve', 'unordered', nodes, SOLVE_CARDS, slips, {
      b: frac(q.value),
    });
  },
  call(cardKey, args) {
    const q = solvePlan(args);
    return cardKey === 'check'
      ? { fn: 'choose', args: { n: q.found, k: q.k } }
      : null;
  },
};

// -------------------------------------------------------------- pascal_step

interface PascalPlan {
  n: number;
  p: number;
  left: number;
  right: number;
  result: number;
}

function pascalPlan(args: Args): PascalPlan {
  const n = needInt(args, 'n', undefined, 2);
  const p = needInt(args, 'p', undefined, 1);
  if (p >= n || n > 30) {
    throw new EngineError('pascal_step: 1 ≤ p < n ≤ 30');
  }
  const left = choose(n - 1, p - 1);
  const right = choose(n - 1, p);
  const result = choose(n, p);
  if (left + right !== result) {
    throw new EngineError('pascal_step: Pascal does not hold');
  }
  checkNotation(result, `C(${n - 1},${p - 1})+C(${n - 1},${p})`, 'pascal');
  return { n, p, left, right, result };
}

/**
 * Pascal's rule. Cards (lines): `left` (`C(9,3) = 84`), `right` (`C(9,4) =
 * 126`), `pascal` (`C(10,4) = C(9,3) + C(9,4) = 84 + 126 = 210`). On
 * `pascal`, C(10, 4) computed directly reaches the right value without the
 * rule the question asks: written that way it is a trap (`pascal_not_used`).
 */
const PASCAL_CARDS = ['left', 'right', 'pascal'];
const pascalStep: Template = {
  id: 'pascal_step',
  cardKeys: PASCAL_CARDS,
  build(args) {
    const q = pascalPlan(args);
    const { n, p } = q;
    const lForms = chooseWritten(n - 1, p - 1);
    const rForms = chooseWritten(n - 1, p);
    const nodes: GraphNode[] = [
      node({
        id: 'left',
        planCard: 'left',
        unit: 'groups',
        value: frac(q.left),
        forms: lForms,
        bareOk: p - 1 <= 1,
        shape: { kind: 'choose', n: n - 1, k: p - 1 },
      }),
      node({
        id: 'right',
        planCard: 'right',
        unit: 'groups',
        value: frac(q.right),
        forms: rForms,
        bareOk: p <= 1,
        shape: { kind: 'choose', n: n - 1, k: p },
      }),
      node({
        id: 'pascal',
        planCard: 'pascal',
        role: 'result',
        unit: 'groups',
        value: frac(q.result),
        forms: unique([`${q.left}+${q.right}`, `${lForms[0]}+${rForms[0]}`]),
        inputs: ['left', 'right'],
      }),
    ];
    const slips = (nd: GraphNode, graph: Graph): RawMutation[] => {
      if (nd.id === 'left' || nd.id === 'right') {
        return rawFor(graph, nd);
      }
      if (nd.id !== 'pascal') {
        return [];
      }
      const add = adder(nd);
      // Pascal with the wrong p: C(9, 4) + C(9, 5), or C(9, 2) + C(9, 3).
      const wrong = [p + 1, p - 1].filter(m => m - 1 >= 0 && m <= n - 1);
      return wrong.flatMap(m => [
        add(
          'pascal_wrong_p',
          `${chooseWritten(n - 1, m - 1)[0]}+${chooseWritten(n - 1, m)[0]}`,
        ),
        add('pascal_wrong_p', `${choose(n - 1, m - 1)}+${choose(n - 1, m)}`),
      ]);
    };
    const g = countGraph(
      'pascal_step',
      'unordered',
      nodes,
      PASCAL_CARDS,
      slips,
      {
        b: frac(q.result),
      },
    );
    return {
      ...g,
      traps: nd =>
        nd.id === 'pascal'
          ? chooseForms(n, p).map(expr => ({
              id: 'pascal_not_used',
              nodeId: 'pascal',
              expr,
            }))
          : [],
    };
  },
  call(cardKey, args) {
    const q = pascalPlan(args);
    return cardKey === 'left'
      ? { fn: 'choose', args: { n: q.n - 1, k: q.p - 1 } }
      : cardKey === 'right'
      ? { fn: 'choose', args: { n: q.n - 1, k: q.p } }
      : cardKey === 'pascal'
      ? {
          fn: 'countExpr',
          args: { expr: `C(${q.n - 1},${q.p - 1})+C(${q.n - 1},${q.p})` },
        }
      : null;
  },
};

// ---------------------------------------------------------- choose_symmetry

function symmetryPlan(args: Args): { n: number; p: number; value: number } {
  const n = needInt(args, 'n', undefined, 2);
  const p = needInt(args, 'p', undefined, 1);
  if (p >= n || n > 30) {
    throw new EngineError('choose_symmetry: 1 ≤ p < n ≤ 30');
  }
  const value = choose(n, p);
  if (value !== choose(n, n - p)) {
    throw new EngineError('choose_symmetry: C(n, p) is not C(n, n − p)');
  }
  checkNotation(value, `C(${n},${n - p})`, 'choose_symmetry');
  return { n, p, value };
}

/**
 * C(n, p) = C(n, n − p), « sans calcul ». Cards: `keep` (pick: keeping p
 * elements is leaving n − p), `rule` (pick: the formula), `symmetric` (the
 * line `C(10,6) = C(10,4) = 210`).
 */
const SYMMETRY_CARDS = ['keep', 'rule', 'symmetric'];
const chooseSymmetry: Template = {
  id: 'choose_symmetry',
  cardKeys: SYMMETRY_CARDS,
  build(args) {
    const q = symmetryPlan(args);
    const nodes: GraphNode[] = [
      node({
        id: 'symmetric',
        planCard: 'symmetric',
        role: 'result',
        unit: 'groups',
        value: frac(q.value),
        forms: unique([
          ...chooseForms(q.n, q.n - q.p),
          ...chooseForms(q.n, q.p),
        ]),
        shape: { kind: 'choose', n: q.n, k: q.p },
      }),
    ];
    return countGraph(
      'choose_symmetry',
      'unordered',
      nodes,
      SYMMETRY_CARDS,
      () => [],
      { b: frac(q.value) },
    );
  },
  call(cardKey, args) {
    const q = symmetryPlan(args);
    return cardKey === 'symmetric'
      ? { fn: 'choose', args: { n: q.n, k: q.p } }
      : null;
  },
};

// ---------------------------------------------------------- binomial_expand

interface PowerArgs {
  a: number;
  b: number;
  n: number;
}

function powerArgs(args: Args, maxN: number): PowerArgs {
  const a = args.a ?? 1;
  const b = args.b;
  if (
    typeof a !== 'number' ||
    !Number.isInteger(a) ||
    a === 0 ||
    typeof b !== 'number' ||
    !Number.isInteger(b) ||
    b === 0
  ) {
    throw new EngineError('a and b are whole numbers other than 0');
  }
  const n = needInt(args, 'n', undefined, 1);
  if (n > maxN) {
    throw new EngineError(`n is at most ${maxN}`);
  }
  return { a, b, n };
}

/** The coefficient of x^k in (a·x + b)^n, exact. */
const coefOf = ({ a, b, n }: PowerArgs, k: number): number =>
  choose(n, k) * powOf(a, k) * powOf(b, n - k);

/** (a·x + b)^n as the statement writes it: (x+2)^4, (2x-1)^6. */
function powerRef({ a, b, n }: PowerArgs): string {
  const ax = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  return `(${ax}${b < 0 ? `-${-b}` : `+${b}`})^${n}`;
}

/** A polynomial in x from its coefficients (k = the power of x), in that order. */
function poly(terms: readonly { k: number; c: number }[]): string {
  let s = '';
  for (const { k, c } of terms) {
    if (c === 0) {
      continue;
    }
    const abs = Math.abs(c);
    const body =
      k === 0
        ? String(abs)
        : `${abs === 1 ? '' : abs}${k === 1 ? 'x' : `x^${k}`}`;
    s += c < 0 ? `-${body}` : s === '' ? body : `+${body}`;
  }
  return s === '' ? '0' : s;
}

const powers = (n: number): number[] =>
  Array.from({ length: n + 1 }, (_, i) => n - i);

/**
 * (a·x + b)^n expanded: lines in x, each equivalent to the one before
 * (`checkEquivalence`); the step ends on the expanded form, its terms in any
 * order (a C(4,1) written with the C key is read). Cards: `formula`, `row`
 * (picks: a, b, n; the row of Pascal's triangle), `expand` (the line).
 */
const EXPAND_CARDS = ['formula', 'row', 'expand'];
const binomialExpand: Template = {
  id: 'binomial_expand',
  cardKeys: EXPAND_CARDS,
  build(args) {
    const q = powerArgs(args, 8);
    const { a, b, n } = q;
    const ks = powers(n);
    const right = ks.map(k => ({ k, c: coefOf(q, k) }));
    const spec: ExprSpec = {
      variable: 'x',
      ref: powerRef(q),
      goals: unique([poly(right), poly([...right].reverse())]),
      knownWrong: [
        // The powers of b forgotten in the middle terms: x^4 + 4x^3 + 6x^2 + 4x + 16.
        {
          expr: poly(
            ks.map(k => ({
              k,
              c: k === 0 ? powOf(b, n) : choose(n, k) * powOf(a, k),
            })),
          ),
          id: 'binomial_powers_forgotten',
        },
        {
          expr: poly(ks.map(k => ({ k, c: choose(n, k) * powOf(a, k) }))),
          id: 'binomial_powers_forgotten',
        },
        // The coefficients C(n, k) forgotten: x^4 + 2x^3 + 4x^2 + 8x + 16.
        {
          expr: poly(ks.map(k => ({ k, c: powOf(a, k) * powOf(b, n - k) }))),
          id: 'binomial_coefficients_forgotten',
        },
        // (x + 2)^4 = x^4 + 2^4.
        {
          expr: poly([
            { k: n, c: powOf(a, n) },
            { k: 0, c: powOf(b, n) },
          ]),
          id: 'power_of_sum_as_sum',
        },
      ],
    };
    for (const g of spec.goals) {
      if (!equalsRef(spec, g)) {
        throw new EngineError(`binomial_expand: ${g} is not ${spec.ref}`);
      }
    }
    return countGraph(
      'binomial_expand',
      'unordered',
      [exprNode('expand', 'expand', guarded(spec), spec.ref)],
      EXPAND_CARDS,
      () => [],
      { n: frac(n) },
    );
  },
};

// ----------------------------------------------------- binomial_coefficient

/**
 * The coefficient of x^k in (a·x + b)^n: C(n, k) a^k b^(n−k), signed. Cards:
 * `ab` (pick: a = 2x, b = −1), `term` (pick: the term holding x^k), `coef`
 * (the line `C(6,3) × 2^3 × (−1)^3 = −160`).
 */
const COEF_CARDS = ['ab', 'term', 'coef'];
function coefPlan(args: Args): PowerArgs & { k: number; value: number } {
  const q = powerArgs(args, 12);
  const k = needInt(args, 'k', undefined, 0);
  if (k > q.n) {
    throw new EngineError(`no x^${k} in a power ${q.n}`);
  }
  const value = coefOf(q, k);
  checkNotation(
    value,
    `C(${q.n},${k})*${pw(q.a, k)}*${pw(q.b, q.n - k)}`,
    'binomial_coefficient',
  );
  return { ...q, k, value };
}

const binomialCoefficient: Template = {
  id: 'binomial_coefficient',
  cardKeys: COEF_CARDS,
  build(args) {
    const q = coefPlan(args);
    const { a, b, n, k } = q;
    const c = choose(n, k);
    const cF = unique([chooseWritten(n, k)[0]!, String(c)]);
    const powF = (base: number, e: number): string[] =>
      e === 0 || base === 1 ? [] : unique([pw(base, e), lit(powOf(base, e))]);
    const aF = powF(a, k);
    const bF = powF(b, n - k);
    const both = powOf(a, k) * powOf(b, n - k);
    const nodes: GraphNode[] = [
      node({
        id: 'coef',
        planCard: 'coef',
        role: 'result',
        value: frac(q.value),
        forms: unique([
          ...combos([cF, aF, bF]),
          ...(aF.length > 0 && bF.length > 0 ? [`${c}*${lit(both)}`] : []),
        ]),
      }),
    ];
    const slips = (nd: GraphNode): RawMutation[] => {
      const add = adder(nd);
      return [
        // The sign of (−1)^3 forgotten: 160.
        ...combos([cF, powF(Math.abs(a), k), powF(Math.abs(b), n - k)]).map(e =>
          add('sign_forgotten', e),
        ),
        add('sign_forgotten', String(Math.abs(q.value))),
        // (2x)^3 read as x^3: the 2^3 gone (and the sign with it: C(6, 3)).
        ...combos([cF, bF]).map(e => add('inner_coefficient_forgotten', e)),
        ...cF.map(e => add('inner_coefficient_forgotten', e)),
        // 2 instead of 2^3.
        ...(k >= 2
          ? [
              ...combos([cF, [lit(a)], bF]).map(e =>
                add('inner_power_forgotten', e),
              ),
              ...combos([cF, [lit(a)]]).map(e =>
                add('inner_power_forgotten', e),
              ),
            ]
          : []),
      ];
    };
    return countGraph(
      'binomial_coefficient',
      'unordered',
      nodes,
      COEF_CARDS,
      slips,
      { b: frac(q.value) },
    );
  },
  call(cardKey, args) {
    const q = coefPlan(args);
    return cardKey === 'coef'
      ? { fn: 'binomialCoef', args: { n: q.n, a: q.a, b: q.b, k: q.k } }
      : null;
  },
};

// -------------------------------------------------------- binomial_identity

const IDENTITY_ASKS = ['proof', 'value'] as const;
const IDENTITY_KINDS = ['binomial', 'vandermonde'] as const;

interface IdentityPlan {
  ask: (typeof IDENTITY_ASKS)[number];
  kind: (typeof IDENTITY_KINDS)[number];
  b: number;
  n: number;
  /** b^k C(n, k), k = 0 … n (Vandermonde: C(n, k)²). */
  terms: number[];
  /** (1 + b)^n (Vandermonde: C(2n, n)). */
  power: number;
}

function identityKind(args: Args): IdentityPlan['kind'] {
  const k = args.kind ?? 'binomial';
  if (typeof k !== 'string' || !(IDENTITY_KINDS as readonly string[]).includes(k)) {
    throw new EngineError(`binomial_identity: kind is one of ${IDENTITY_KINDS.join(', ')}`);
  }
  return k as IdentityPlan['kind'];
}

/** Σ C(n, k)² = C(2n, n): the groups of n among n girls and n boys, by their number of girls. */
function vandermondePlan(args: Args, ask: IdentityPlan['ask']): IdentityPlan {
  if (args.b !== undefined) {
    throw new EngineError('binomial_identity: the Vandermonde identity takes no b');
  }
  const n =
    ask === 'value'
      ? needInt(args, 'n', undefined, 1)
      : optInt(args, 'checkN', 1) ?? 4;
  if (n > 10) {
    throw new EngineError('binomial_identity: n ≤ 10');
  }
  const terms = Array.from({ length: n + 1 }, (_, k) => choose(n, k) * choose(n, k));
  const power = choose(2 * n, n);
  // Term by term and C(2n, n): two roads, one number.
  if (terms.reduce((x, t) => x + t, 0) !== power) {
    throw new EngineError('binomial_identity: the squares do not add up');
  }
  checkNotation(power, squaresNotation(n), 'binomial_identity');
  return { ask, kind: 'vandermonde', b: 1, n, terms, power };
}

/** C(4,0)*C(4,0)+C(4,1)*C(4,1)+…: the sum of squares as the counting keys write it. */
const squaresNotation = (n: number): string =>
  Array.from({ length: n + 1 }, (_, k) => `C(${n},${k})*C(${n},${k})`).join('+');

function identityPlan(args: Args): IdentityPlan {
  const ask = askOf(args, IDENTITY_ASKS);
  if (identityKind(args) === 'vandermonde') {
    return vandermondePlan(args, ask);
  }
  const b = needInt(args, 'b', undefined, 1);
  // The proof is for every n: its cards are checked on one n (`checkN`, 5 by default).
  const n =
    ask === 'value'
      ? needInt(args, 'n', undefined, 1)
      : optInt(args, 'checkN', 1) ?? 5;
  if (n > 12 || b > 9) {
    throw new EngineError('binomial_identity: n ≤ 12, b ≤ 9');
  }
  const terms = Array.from(
    { length: n + 1 },
    (_, k) => powOf(b, k) * choose(n, k),
  );
  const power = powOf(1 + b, n);
  // Term by term and by the binomial formula: two roads, one number.
  if (terms.reduce((s, t) => s + t, 0) !== power) {
    throw new EngineError('binomial_identity: the terms do not add up');
  }
  checkNotation(power, termsNotation(b, n), 'binomial_identity');
  return { ask, kind: 'binomial', b, n, terms, power };
}

/** C(5,0)+2*C(5,1)+4*C(5,2)+…: the sum as the counting keys write it. */
const termsNotation = (b: number, n: number): string =>
  Array.from({ length: n + 1 }, (_, k) =>
    k === 0 || b === 1 ? `C(${n},${k})` : `${powOf(b, k)}*C(${n},${k})`,
  ).join('+');

/**
 * Σ b^k C(n, k) = (1 + b)^n. « proof » (for every n): no line, three pick
 * cards `recognise` (the binomial formula), `ab` (a = 1, b = 2), `ones`
 * (1^(n−k) = 1); the graph's `b` is the sum at n = `checkN` (5) and `n` that
 * n, for `count_claim` cards. « value » (one n): `recall` (pick), `power`
 * (`3^5 = 243`), `terms` (`1 + 10 + 40 + 80 + 80 + 32 = 243`, each term on
 * its own line accepted as a step); both lines ask for a calculation (the
 * value alone is not credited), and on `terms` the power again is a trap.
 */
const PROOF_CARDS = ['recognise', 'ab', 'ones'];
const VALUE_CARDS = ['recall', 'power', 'terms'];
/**
 * Vandermonde (Pack 0; 3s-discret-den-4 B3, B4). « proof » (for every n): no
 * line, three pick cards `all_groups` (the groups of n among 2n: C(2n, n)),
 * `by_k` (k girls and n − k boys: C(n, k)², the question before), `add_cases`
 * (each group has one number of girls: the cases add up); the graph's `b` is
 * C(2n, n) at n = `checkN` (4) and `n` that n. « value » (one n): `recall`
 * (pick), `central` (`C(8,4) = 70`), `terms` (`1 + 16 + 36 + 16 + 1 = 70`,
 * each square on its own line a step); both lines ask for a calculation, and
 * on `terms` C(2n, n) again is a trap.
 */
const V_PROOF_CARDS = ['all_groups', 'by_k', 'add_cases'];
const V_VALUE_CARDS = ['recall', 'central', 'terms'];

function vandermondeGraph(q: IdentityPlan): Graph {
  const { n, power } = q;
  if (q.ask === 'proof') {
    return countGraph('binomial_identity', 'unordered', [], V_PROOF_CARDS, () => [], {
      b: frac(power),
      n: frac(n),
    });
  }
  const cs = q.terms.map((_, k) => choose(n, k));
  const centralForms = chooseForms(2 * n, n);
  const nodes: GraphNode[] = [
    node({
      id: 'central',
      planCard: 'central',
      role: 'result',
      unit: 'groups',
      value: frac(power),
      forms: centralForms,
      proof: true,
      shape: { kind: 'choose', n: 2 * n, k: n },
    }),
    // Each square on its own line (C(4, 1)² = 16): a step of `terms`.
    ...cs.map((c, k) =>
      support(
        node({
          id: `term${k}`,
          planCard: 'terms',
          value: frac(c * c),
          forms: c === 1 ? [] : unique([`${c}^2`, `${c}*${c}`]),
          bareOk: true,
          nameKey: 'countNode.term',
        }),
      ),
    ),
    node({
      id: 'terms',
      planCard: 'terms',
      role: 'result',
      value: frac(power),
      forms: unique([
        cs.map(c => String(c * c)).join('+'),
        cs.map(c => `${c}^2`).join('+'),
        cs.map(c => `${c}*${c}`).join('+'),
      ]),
      proof: true,
      inputs: cs.map((_, k) => `term${k}`),
    }),
  ];
  const slips = (nd: GraphNode, graph: Graph): RawMutation[] =>
    nd.id === 'central' ? rawFor(graph, nd) : [];
  const g = countGraph('binomial_identity', 'unordered', nodes, V_VALUE_CARDS, slips, {
    b: frac(power),
    n: frac(n),
  });
  return {
    ...g,
    // « vérifier pour n = 4 »: C(8, 4) again is not the check.
    traps: nd =>
      nd.id === 'terms'
        ? unique([...centralForms, String(power)]).map(expr => ({
            id: 'terms_not_computed',
            nodeId: 'terms',
            expr,
          }))
        : [],
  };
}

const binomialIdentity: Template = {
  id: 'binomial_identity',
  cardKeys: unique([...PROOF_CARDS, ...VALUE_CARDS, ...V_PROOF_CARDS, ...V_VALUE_CARDS]),
  build(args) {
    const q = identityPlan(args);
    if (q.kind === 'vandermonde') {
      return vandermondeGraph(q);
    }
    const { b, n, power } = q;
    if (q.ask === 'proof') {
      return countGraph(
        'binomial_identity',
        'unordered',
        [],
        PROOF_CARDS,
        () => [],
        {
          b: frac(power),
          n: frac(n),
        },
      );
    }
    const powerForms = unique([...powForms(1 + b, n), `(1+${b})^${n}`]);
    const termValues = q.terms.map(String);
    const termWritten = q.terms.map((_, k) =>
      k === 0 ? '1' : `${powOf(b, k)}*${choose(n, k)}`,
    );
    const nodes: GraphNode[] = [
      node({
        id: 'power',
        planCard: 'power',
        role: 'result',
        value: frac(power),
        forms: powerForms,
        proof: true,
      }),
      // Each term on its own line (2 × C(5, 1) = 10): a step of `terms`.
      ...q.terms.map((t, k) =>
        support(
          node({
            id: `term${k}`,
            planCard: 'terms',
            value: frac(t),
            forms: k === 0 ? [] : [`${powOf(b, k)}*${choose(n, k)}`],
            bareOk: true,
            nameKey: 'countNode.term',
          }),
        ),
      ),
      node({
        id: 'terms',
        planCard: 'terms',
        role: 'result',
        value: frac(power),
        forms: unique([termValues.join('+'), termWritten.join('+')]),
        proof: true,
        inputs: q.terms.map((_, k) => `term${k}`),
      }),
    ];
    const slips = (nd: GraphNode): RawMutation[] => {
      const add = adder(nd);
      // (1 + 1)^5 for (1 + 2)^5: b taken as 1.
      return nd.id === 'power' && b !== 1
        ? [add('b_taken_as_one', `2^${n}`), add('b_taken_as_one', `(1+1)^${n}`)]
        : [];
    };
    const g = countGraph(
      'binomial_identity',
      'unordered',
      nodes,
      VALUE_CARDS,
      slips,
      {
        b: frac(power),
        n: frac(n),
      },
    );
    return {
      ...g,
      // « vérifier en calculant chaque terme »: 3^5 again is not the check.
      traps: nd =>
        nd.id === 'terms'
          ? powerForms.map(expr => ({
              id: 'terms_not_computed',
              nodeId: 'terms',
              expr,
            }))
          : [],
    };
  },
  call(cardKey, args) {
    const q = identityPlan(args);
    if (q.ask !== 'value') {
      return null;
    }
    if (q.kind === 'vandermonde') {
      return cardKey === 'central'
        ? { fn: 'choose', args: { n: 2 * q.n, k: q.n } }
        : cardKey === 'terms'
        ? { fn: 'countExpr', args: { expr: squaresNotation(q.n) } }
        : null;
    }
    return cardKey === 'power'
      ? { fn: 'countExpr', args: { expr: `${1 + q.b}^${q.n}` } }
      : cardKey === 'terms'
      ? { fn: 'countExpr', args: { expr: termsNotation(q.b, q.n) } }
      : null;
  },
};

// -------------------------------------------------------------- parts_count

const PARTS_ASKS = ['all', 'size'] as const;

interface PartsPlan {
  ask: (typeof PARTS_ASKS)[number];
  n: number;
  size: number;
  all: number;
  exactly: number;
  fewer: number;
  atLeast: number;
}

function partsPlan(args: Args): PartsPlan {
  const ask = askOf(args, PARTS_ASKS);
  const n = needInt(args, 'n', undefined, 1);
  if (n > 20) {
    throw new EngineError('parts_count: n ≤ 20');
  }
  const size = ask === 'size' ? needInt(args, 'size', undefined, 1) : 0;
  if (size > n) {
    throw new EngineError('parts_count: size ≤ n');
  }
  const all = powOf(2, n);
  const sizes = Array.from({ length: n + 1 }, (_, j) => choose(n, j));
  // Parts by size and 2^n: the binomial formula with a = b = 1.
  if (sizes.reduce((s, c) => s + c, 0) !== all) {
    throw new EngineError('parts_count: the sizes do not add up');
  }
  const fewer = sizes.slice(0, size).reduce((s, c) => s + c, 0);
  const plan = {
    ask,
    n,
    size,
    all,
    exactly: choose(n, size),
    fewer,
    atLeast: all - fewer,
  };
  checkNotation(all, `2^${n}`, 'parts_count');
  if (ask === 'size') {
    checkNotation(plan.atLeast, atLeastNotation(n, size), 'parts_count');
  }
  return plan;
}

const fewerNotation = (n: number, size: number): string =>
  Array.from({ length: size }, (_, j) => `C(${n},${j})`).join('+');
const atLeastNotation = (n: number, size: number): string =>
  `2^${n}${Array.from({ length: size }, (_, j) => `-C(${n},${j})`).join('')}`;

/**
 * The parts of a set of n elements. « all »: `by_size` (pick: parts with 0,
 * 1, …, n elements), `sum` (pick: Σ C(n, k) = (1 + 1)^n), `parts` (`2^6 =
 * 64`). « size »: `exactly` (`C(6,2) = 15`), `fewer` (`1 + 6 = 7`: the empty
 * part and the singletons), `at_least` (`64 − 1 − 6 = 57`; 2^n written on
 * the way is a step).
 */
const ALL_CARDS = ['by_size', 'sum', 'parts'];
const SIZE_CARDS = ['exactly', 'fewer', 'at_least'];
const partsCount: Template = {
  id: 'parts_count',
  cardKeys: [...ALL_CARDS, ...SIZE_CARDS],
  build(args) {
    const q = partsPlan(args);
    const { n, size } = q;
    const sizes = Array.from({ length: n + 1 }, (_, j) => choose(n, j));
    const allForms = unique([...powForms(2, n), `(1+1)^${n}`, sizes.join('+')]);
    if (q.ask === 'all') {
      const nodes = [
        node({
          id: 'parts',
          planCard: 'parts',
          role: 'result',
          value: frac(q.all),
          forms: allForms,
        }),
      ];
      const slips = (nd: GraphNode): RawMutation[] => {
        const add = adder(nd);
        return [
          // n^2 for 2^n: base and exponent exchanged.
          add('base_exponent_swapped', `${n}^2`),
          add('base_exponent_swapped', `${n}*${n}`),
          // 2n: the two choices of each element added.
          add('adds_stages', `2*${n}`),
          add('adds_stages', `${n}*2`),
          ...(n <= 12
            ? [
                add(
                  'adds_stages',
                  Array.from({ length: n }, () => '2').join('+'),
                ),
              ]
            : []),
        ];
      };
      return countGraph('parts_count', 'unordered', nodes, ALL_CARDS, slips, {
        t: frac(q.all),
        b: frac(q.all),
      });
    }
    const exForms = chooseForms(n, size);
    const fewerTerms = sizes.slice(0, size);
    const restTerms = sizes.slice(size);
    const nodes: GraphNode[] = [
      node({
        id: 'exactly',
        planCard: 'exactly',
        unit: 'groups',
        value: frac(q.exactly),
        forms: exForms,
        bareOk: size <= 1,
        shape: { kind: 'choose', n, k: size },
      }),
      node({
        id: 'fewer',
        planCard: 'fewer',
        value: frac(q.fewer),
        forms: size >= 2 ? [fewerTerms.join('+')] : [],
        bareOk: size <= 1,
      }),
      // 2^n of the question before, written on the way.
      support(
        node({
          id: 'parts',
          planCard: 'at_least',
          value: frac(q.all),
          forms: allForms,
          bareOk: true,
        }),
      ),
      node({
        id: 'at_least',
        planCard: 'at_least',
        role: 'result',
        value: frac(q.atLeast),
        forms: unique([
          `${q.all}${fewerTerms.map(t => `-${t}`).join('')}`,
          `${q.all}-${q.fewer}`,
          ...(size >= 2 ? [`${q.all}-(${fewerTerms.join('+')})`] : []),
          `2^${n}${fewerTerms.map(t => `-${t}`).join('')}`,
          `2^${n}-${q.fewer}`,
          restTerms.join('+'),
        ]),
        inputs: ['parts', 'fewer'],
        shape: { kind: 'difference', of: ['parts', 'fewer'] },
      }),
    ];
    const slips = (nd: GraphNode, graph: Graph): RawMutation[] => {
      const add = adder(nd);
      if (nd.id === 'exactly') {
        return rawFor(graph, nd);
      }
      const noEmpty = fewerTerms.slice(1);
      if (nd.id === 'fewer') {
        // The empty part forgotten: 6 (the singletons only).
        return noEmpty.length > 0
          ? [add('empty_part_forgotten', noEmpty.join('+'))]
          : [];
      }
      if (nd.id === 'at_least') {
        return [
          // The empty part forgotten: 64 − 6.
          ...(noEmpty.length > 0
            ? [
                add(
                  'empty_part_forgotten',
                  `${q.all}${noEmpty.map(t => `-${t}`).join('')}`,
                ),
                add(
                  'empty_part_forgotten',
                  `2^${n}${noEmpty.map(t => `-${t}`).join('')}`,
                ),
              ]
            : []),
          // The parts of the size asked removed: 64 − 15.
          add('removed_wrong_parts', `${q.all}-${q.exactly}`),
          add('removed_wrong_parts', `${q.all}-(${exForms[0]})`),
          // « exactly » for « at least ».
          ...unique([...exForms, String(q.exactly)]).map(e =>
            add('exactly_instead_of_at_least', e),
          ),
        ];
      }
      return [];
    };
    return countGraph('parts_count', 'unordered', nodes, SIZE_CARDS, slips, {
      t: frac(q.all),
      b: frac(q.atLeast),
    });
  },
  call(cardKey, args) {
    const q = partsPlan(args);
    if (q.ask === 'all') {
      return cardKey === 'parts'
        ? { fn: 'countExpr', args: { expr: `2^${q.n}` } }
        : null;
    }
    return cardKey === 'exactly'
      ? { fn: 'choose', args: { n: q.n, k: q.size } }
      : cardKey === 'fewer'
      ? { fn: 'countExpr', args: { expr: fewerNotation(q.n, q.size) } }
      : cardKey === 'at_least'
      ? { fn: 'countExpr', args: { expr: atLeastNotation(q.n, q.size) } }
      : null;
  },
};

export const COUNT_FORMULA_TEMPLATE_IDS = [
  'set_union',
  'count_formula',
  'count_simplify',
  'choose_solve',
  'pascal_step',
  'choose_symmetry',
  'binomial_expand',
  'binomial_coefficient',
  'binomial_identity',
  'parts_count',
] as const;

for (const t of [
  setUnion,
  countFormula,
  countSimplify,
  chooseSolve,
  pascalStep,
  chooseSymmetry,
  binomialExpand,
  binomialCoefficient,
  binomialIdentity,
  partsCount,
]) {
  registerTemplate(t);
}
