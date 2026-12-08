/**
 * A tree of two draws read on an urn, in the bac's notation (D126, piece 1;
 * docs/exercises/BAC2024C-EX3.md part 1): A « la première boule est
 * marquée » (a kind of ball: noire et numérotée 1), B « la deuxième boule
 * est marquée », and the first ball goes back into the urn only after one
 * side of the tree (`putBack`: `after_a`, `after_na`, `always`, `never`).
 * The labels are the paper's: p(B/A), p(A ∩ B), and its event letters
 * (`events`, A and B by default).
 *
 * One template, `tree_from_urn`, three asks over the tree's vocabulary
 * (src/engine/tree.ts, the node ids of templatesTree.ts):
 * - `branches`: cards `first` (p(A), read on the urn), `after_a` (p(B/A):
 *   the urn after a marked ball), `after_na` (p(B/Ā): after another ball),
 *   `tree` (a pick: the tree filled);
 * - `total`: cards `a_and_f` (p(A ∩ B)), `na_and_f` (p(Ā ∩ B)), `f` (their
 *   sum, p(B)); every line asks for its calculation (« Montrer que »);
 * - `bayes`: cards `which` (a pick: p(A/B), not p(B/A)), `formula` (a pick:
 *   p(A ∩ B)/p(B)), `result` (the quotient, reduced).
 *
 * Every value comes from the engine twice: the tree solved from its three
 * branches (`solveTwoEventTree`), and the ordered draws counted one by one
 * with the urn's rule (`countDraws`). A wrong road that lands on the right
 * value of its card is a trap, and so is any other single operation on the
 * values he can see (`coincidences`). Only B of the same kind as A is
 * read: «the second ball is another kind» would make p(B/Ā) a mixture of
 * urns, not one urn read.
 *
 * D127 (docs/exercises/BAC2023C-EX2.md, N1): the same tree whose branches
 * are given numbers (`branches: {a, bGivenA, bGivenNA}` in place of
 * `marked`/`others`/`putBack`), when its two stages are different
 * experiments (a die, then a draw of cards chosen by it). Each branch may
 * carry its reading (`reads: {bGivenA: "C(2,2)*C(3,1)/C(5,3)"}`): that line
 * is then the branch's reasoning (its value alone asks for it), and it must
 * have the branch's value. The ask `branches` has no `first` card (p(A) is
 * an earlier answer) unless `first: true`. Every value comes from the
 * engine's `tree` call; the urn's slips (put back, removed) do not apply.
 * The second event may be an event of X (`events: ["A", "(X = 0)"]`).
 *
 * Pack M (`tpl.law_general`): the ask `independence`, cards `a_and_f`
 * (p(A ∩ B), the path), `product` (p(A) × p(B), node `a_times_f`), then
 * `compare` and `conclude` (picks: `count_claim` cards on the named values
 * m = p(A ∩ B) and q = p(A) × p(B), so the loader checks the authored truth
 * against src/engine/independence.ts).
 *
 * Pack 0 (0.10): `notA: true` puts a `not_a` card after `first` on the ask
 * `branches` (p(Ā) = 1 − p(A), computed; it needs `first`). Read on an urn
 * it is a count over the total; given (D127) he writes 1 − p(A).
 *
 * Domain code, like the other tree templates.
 */
import { runEngineCall } from '../engine/calls';
import { evaluateExact, parseExpression } from '../engine/expression';
import { normalizeCounting } from '../engine/expression/counting';
import { EngineError, add, frac, type Fraction } from '../engine/rational';
import { ratToDecimal, sameRat } from '../engine/rationalFormat';
import { independence } from '../engine/independence';
import { solveTwoEventTree, type TwoEventTree } from '../engine/tree';
import type { Graph, GraphNode, RawMutation } from './graph';
import { coincidences } from './templatesTree';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };

export const URN_TREE_ASKS = ['branches', 'total', 'bayes', 'independence'] as const;
export type UrnTreeAsk = (typeof URN_TREE_ASKS)[number];
export const PUT_BACK = ['after_a', 'after_na', 'always', 'never'] as const;
export type PutBack = (typeof PUT_BACK)[number];

const CARDS: Record<UrnTreeAsk, readonly string[]> = {
  branches: ['first', 'not_a', 'after_a', 'after_na', 'tree'],
  total: ['a_and_f', 'na_and_f', 'f'],
  bayes: ['which', 'formula', 'result'],
  independence: ['a_and_f', 'product', 'compare', 'conclude'],
};

const s = (v: Fraction): string =>
  v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`;
const o = (w: string): string => (/^\d+$/.test(w) ? w : `(${w})`);
const unique = (xs: readonly string[]): string[] => [...new Set(xs)];
const writings = (num: number, den: number): string[] =>
  unique([`${num}/${den}`, s(frac(num, den))]);
const products = (...factors: readonly (readonly string[])[]): string[] =>
  factors.reduce<string[]>(
    (acc, f) =>
      acc.flatMap(a => f.map(x => (a === '' ? o(x) : `${a}*${o(x)}`))),
    [''],
  );
/** A line's exact value; the counting notation (C(5,3)) is read by the engine's `choose`. */
const valueOf = (expr: string): Fraction | null => {
  const c = normalizeCounting(expr);
  if (!c.ok) {
    return null;
  }
  const p = parseExpression(c.text, { variables: [], constants: [] });
  return p.ok ? evaluateExact(p.ast) : null;
};

function intArg(args: Args, key: string, min: number): number {
  const v = args[key];
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min) {
    throw new EngineError(`tree_from_urn: ${key} must be a whole number ≥ ${min}`);
  }
  return v;
}

const LETTER = /^[A-Z](_\{?\d{1,2}\}?)?$/;
/** An event of X as the second event (D127): `(X = 0)` or `X = 0`. */
const X_EVENT = /^\(?\s*([A-Z])\s*=\s*(-?\d+)\s*\)?$/;
/** The second event: alone (`p(X = 0)`) and inside a longer label (`p((X = 0)/A)`). */
interface SecondEvent {
  alone: string;
  inside: string;
}
function eventsArg(args: Args): [string, SecondEvent] {
  const v = args.events;
  if (v === undefined) {
    return ['A', { alone: 'B', inside: 'B' }];
  }
  const second = Array.isArray(v) && typeof v[1] === 'string' ? v[1] : '';
  const x = X_EVENT.exec(second);
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    typeof v[0] !== 'string' ||
    !LETTER.test(v[0]) ||
    !(LETTER.test(second) || x) ||
    v[0] === second
  ) {
    throw new EngineError(
      'tree_from_urn: events are the paper\'s two letters, the first draw then the second (["A", "B"]); the second may be an event of X ("(X = 0)")',
    );
  }
  if (x) {
    const alone = `${x[1]} = ${x[2]}`;
    return [v[0], { alone, inside: `(${alone})` }];
  }
  return [v[0], { alone: second, inside: second }];
}

/** [count, total] of a branch as read on the urn. */
type Reading = [number, number];

interface UrnTree {
  marked: number;
  total: number;
  first: Reading;
  afterA: Reading;
  afterNA: Reading;
  /** The same branches with the other rule (the slip of a ball put back or removed by mistake). */
  otherAfterA: Reading;
  otherAfterNA: Reading;
  putBackA: boolean;
  putBackNA: boolean;
  t: TwoEventTree;
}

/**
 * p(A ∩ B) and p(B) counted on the ordered draws one by one: the first ball
 * (each of the urn's balls), then the second from the urn the rule leaves.
 */
export function countDraws(
  marked: number,
  others: number,
  putBack: PutBack,
): { aAndB: Fraction; b: Fraction } {
  const total = marked + others;
  let aAndB: Fraction = [0, 1];
  let b: Fraction = [0, 1];
  for (let i = 0; i < total; i++) {
    const isA = i < marked;
    const back =
      putBack === 'always' ||
      (putBack === 'after_a' && isA) ||
      (putBack === 'after_na' && !isA);
    const left = back ? total : total - 1;
    for (let j = 0; j < total; j++) {
      if (!back && j === i) {
        continue;
      }
      if (j < marked) {
        const w = frac(1, total * left);
        b = add(b, w);
        if (isA) {
          aAndB = add(aAndB, w);
        }
      }
    }
  }
  return { aAndB, b };
}

function treeOf(args: Args): UrnTree {
  const marked = intArg(args, 'marked', 1);
  const others = intArg(args, 'others', 1);
  const putBack = args.putBack;
  if (!PUT_BACK.includes(putBack as PutBack)) {
    throw new EngineError(
      `tree_from_urn: putBack is one of ${PUT_BACK.join(', ')}`,
    );
  }
  const rule = putBack as PutBack;
  const total = marked + others;
  if (total > 60) {
    throw new EngineError('tree_from_urn: at most 60 balls');
  }
  const putBackA = rule === 'always' || rule === 'after_a';
  const putBackNA = rule === 'always' || rule === 'after_na';
  if (!putBackA && marked < 2) {
    throw new EngineError(
      'tree_from_urn: with one marked ball not put back, p(B/A) is 0 (a branch nobody walks)',
    );
  }
  const afterA: Reading = putBackA ? [marked, total] : [marked - 1, total - 1];
  const afterNA: Reading = putBackNA ? [marked, total] : [marked, total - 1];
  const otherAfterA: Reading = putBackA
    ? [marked - 1, total - 1]
    : [marked, total];
  const otherAfterNA: Reading = putBackNA ? [marked, total - 1] : [marked, total];
  const f = (r: Reading) => frac(r[0], r[1]);
  const t = solveTwoEventTree({
    pA: frac(marked, total),
    pFgA: f(afterA),
    pFgNotA: f(afterNA),
  });
  const counted = countDraws(marked, others, rule);
  if (!sameRat(counted.aAndB, t.a_and_f) || !sameRat(counted.b, t.f)) {
    throw new EngineError('tree_from_urn: the tree and the draws disagree');
  }
  return {
    marked,
    total,
    first: [marked, total],
    afterA,
    afterNA,
    otherAfterA,
    otherAfterNA,
    putBackA,
    putBackNA,
    t,
  };
}

const BRANCH_KEYS = ['a', 'bGivenA', 'bGivenNA'] as const;
type BranchKey = (typeof BRANCH_KEYS)[number];

/** The tree and how each branch is written: read on the urn, or given (D127). */
interface Source {
  t: TwoEventTree;
  /** The urn's counts, when the tree is read on one urn. */
  urn?: UrnTree;
  first: string[];
  notA: string[];
  afterA: string[];
  afterNA: string[];
  /** Branches whose given reading is their reasoning (D127). */
  readLine: Partial<Record<BranchKey, string>>;
  /** The `first` card on the ask `branches`. */
  withFirst: boolean;
}

/** `notA: true`: the `not_a` card after `first` (Pack 0). */
function notAArg(args: Args, withFirst: boolean): boolean {
  const v = args.notA;
  if (v === undefined) {
    return false;
  }
  if (typeof v !== 'boolean') {
    throw new EngineError('tree_from_urn: notA is true or false');
  }
  if (v && (args.ask !== 'branches' || !withFirst)) {
    throw new EngineError(
      'tree_from_urn: notA is a card of the ask branches, after first (first: true with given branches)',
    );
  }
  return v;
}

function fractionOf(v: unknown, what: string): Fraction {
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    !v.every(x => typeof x === 'number' && Number.isInteger(x)) ||
    (v[1] as number) <= 0
  ) {
    throw new EngineError(`tree_from_urn: ${what} is a fraction [n, d]`);
  }
  return frac(v[0] as number, v[1] as number);
}

/** D127: the branches given as numbers, each checked against its reading. */
function givenSource(args: Args): Source {
  for (const k of ['marked', 'others', 'putBack']) {
    if (args[k] !== undefined) {
      throw new EngineError(`tree_from_urn: branches replace ${k}`);
    }
  }
  const raw = (args.branches ?? {}) as Record<string, unknown>;
  const b = {} as Record<BranchKey, Fraction>;
  for (const k of BRANCH_KEYS) {
    b[k] = fractionOf(raw[k], `branches.${k}`);
  }
  const [an, ad] = b.a;
  if (an <= 0 || an >= ad) {
    throw new EngineError('tree_from_urn: branches.a is strictly between 0 and 1');
  }
  for (const k of ['bGivenA', 'bGivenNA'] as const) {
    const [n, d] = b[k];
    if (n <= 0 || n > d) {
      throw new EngineError(`tree_from_urn: branches.${k} is in ]0, 1]`);
    }
  }
  const call = (quantity: keyof TwoEventTree): Fraction => {
    const r = runEngineCall({
      fn: 'tree',
      args: { quantity, pA: b.a, pFgA: b.bGivenA, pFgNotA: b.bGivenNA },
    }, {});
    if (!r.ok) {
      throw new EngineError(`tree_from_urn: ${r.error}`);
    }
    return r.value;
  };
  const t = solveTwoEventTree({ pA: b.a, pFgA: b.bGivenA, pFgNotA: b.bGivenNA });
  for (const q of Object.keys(t) as (keyof TwoEventTree)[]) {
    if (!sameRat(call(q), t[q])) {
      throw new EngineError(`tree_from_urn: the engine's tree disagrees on ${q}`);
    }
  }
  const readsRaw = args.reads;
  if (
    readsRaw !== undefined &&
    (readsRaw === null || typeof readsRaw !== 'object' || Array.isArray(readsRaw))
  ) {
    throw new EngineError('tree_from_urn: reads is {a?, bGivenA?, bGivenNA?}');
  }
  const readLine: Partial<Record<BranchKey, string>> = {};
  for (const [k, line] of Object.entries((readsRaw ?? {}) as Record<string, unknown>)) {
    if (!(BRANCH_KEYS as readonly string[]).includes(k) || typeof line !== 'string') {
      throw new EngineError(`tree_from_urn: reads.${k} is not a branch's line`);
    }
    const v = valueOf(line);
    if (!v || !sameRat(v, b[k as BranchKey])) {
      throw new EngineError(`tree_from_urn: reads.${k} (${line}) is not the branch ${s(b[k as BranchKey])}`);
    }
    readLine[k as BranchKey] = line;
  }
  const withFirst = args.first === true;
  if (args.first !== undefined && typeof args.first !== 'boolean') {
    throw new EngineError('tree_from_urn: first is true or false');
  }
  const forms = (k: BranchKey): string[] => {
    const line = readLine[k];
    if (line === undefined) {
      return [s(b[k])];
    }
    const c = normalizeCounting(line);
    return unique([s(b[k]), line, ...(c.ok ? [c.text] : [])]);
  };
  return {
    t,
    first: forms('a'),
    notA: [s(t.not_a), `1-${o(s(b.a))}`],
    afterA: forms('bGivenA'),
    afterNA: forms('bGivenNA'),
    readLine,
    withFirst,
  };
}

function urnSource(args: Args): Source {
  const u = treeOf(args);
  const W = (r: Reading) => writings(r[0], r[1]);
  return {
    t: u.t,
    urn: u,
    first: W(u.first),
    notA: W([u.total - u.marked, u.total]),
    afterA: W(u.afterA),
    afterNA: W(u.afterNA),
    readLine: {},
    withFirst: true,
  };
}

interface Built {
  graph: Graph;
}

function build(args: Args): Built {
  const ask = args.ask;
  if (!URN_TREE_ASKS.includes(ask as UrnTreeAsk)) {
    throw new EngineError(
      `tree_from_urn: ask is one of ${URN_TREE_ASKS.join(', ')}`,
    );
  }
  const a = ask as UrnTreeAsk;
  const src = args.branches !== undefined ? givenSource(args) : urnSource(args);
  const { t, urn: u } = src;
  const indep = independence(t.a, t.f, t.a_and_f);
  const withNotA = notAArg(args, src.withFirst);
  const [A, Bev] = eventsArg(args);
  const B = Bev.inside;
  const NA = `\\overline{${A}}`;
  const labels: Record<string, string> = {
    a: `p(${A})`,
    not_a: `p(${NA})`,
    f_given_a: `p(${B}/${A})`,
    f_given_na: `p(${B}/${NA})`,
    a_and_f: `p(${A} \\cap ${B})`,
    na_and_f: `p(${NA} \\cap ${B})`,
    f: `p(${Bev.alone})`,
    a_given_f: `p(${A}/${B})`,
  };
  const readOf: Partial<Record<keyof TwoEventTree, BranchKey>> = {
    a: 'a',
    f_given_a: 'bGivenA',
    f_given_na: 'bGivenNA',
  };

  const nodes: GraphNode[] = [];
  const node = (
    id: keyof TwoEventTree,
    card: string,
    forms: readonly string[],
    o2: { result?: boolean; read?: boolean; inputs?: string[] },
  ): void => {
    const rk = readOf[id];
    const bare = o2.read === true && (rk === undefined || src.readLine[rk] === undefined);
    nodes.push({
      id,
      planCard: card,
      role: o2.result ? 'result' : 'part',
      unit: 'ratio',
      value: t[id],
      forms: unique(forms),
      // A branch read on the urn: its value alone is the reasoning; a given
      // reading (a count of cards, D127) is the reasoning itself.
      bareOk: bare,
      inputs: o2.inputs ?? [],
      shape: { kind: 'product', of: [] },
      main: true,
      ...(!bare && { proof: true }),
      ...(o2.result && o2.read !== true && { reduced: true }),
      label: labels[id]!,
    });
  };

  if (a === 'branches') {
    if (src.withFirst) {
      node('a', 'first', [...src.first, ...src.notA.map(x => `1-${o(x)}`)], {
        read: true,
      });
    }
    if (withNotA) {
      // Read on the urn: the other balls over all; given: 1 − p(A), written.
      node(
        'not_a',
        'not_a',
        [...src.notA, ...src.first.map(x => `1-${o(x)}`)],
        { read: u !== undefined },
      );
    }
    node('f_given_a', 'after_a', src.afterA, { read: true });
    node('f_given_na', 'after_na', src.afterNA, { read: true, result: true });
  } else if (a === 'total') {
    node('a_and_f', 'a_and_f', products(src.first, src.afterA), {});
    node(
      'na_and_f',
      'na_and_f',
      [
        ...products(src.notA, src.afterNA),
        ...products([`1-${o(s(t.a))}`], src.afterNA),
      ],
      {},
    );
    node(
      'f',
      'f',
      [
        `${s(t.a_and_f)}+${s(t.na_and_f)}`,
        `${products(src.first, src.afterA)[0]!}+${
          products(src.notA, src.afterNA)[0]!
        }`,
        `${products(src.first, src.afterA).at(-1)!}+${
          products(src.notA, src.afterNA).at(-1)!
        }`,
      ],
      { result: true, inputs: ['a_and_f', 'na_and_f'] },
    );
  } else if (a === 'independence') {
    // Pack M (`tpl.law_general`): p(A ∩ B) by the path, then p(A) × p(B);
    // the comparison and the conclusion are picks whose claims the engine
    // checks on the named values i = p(A ∩ B) and q = p(A) × p(B).
    node('a_and_f', 'a_and_f', products(src.first, src.afterA), {});
    nodes.push({
      id: 'a_times_f',
      planCard: 'product',
      role: 'result',
      unit: 'ratio',
      value: indep.product,
      forms: unique([
        `${o(s(t.a))}*${o(s(t.f))}`,
        `${o(s(t.f))}*${o(s(t.a))}`,
        ...products(src.first, [s(t.f)]),
      ]),
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      proof: true,
      label: `p(${A}) \\times p(${Bev.alone})`,
    });
  } else {
    node(
      'a_given_f',
      'result',
      [
        `${o(s(t.a_and_f))}/${o(s(t.f))}`,
        `(${o(s(t.a))}*${o(s(t.f_given_a))})/${o(s(t.f))}`,
        s(t.a_given_f),
      ],
      { result: true },
    );
  }

  // ---- the forms, each the node's value (two roads, one number)
  for (const nd of nodes) {
    for (const f of nd.forms) {
      const v = valueOf(f);
      if (!v || !sameRat(v, nd.value)) {
        throw new EngineError(`tree_from_urn: form ${f} is not ${nd.id}`);
      }
    }
  }

  // ---- the wrong roads, per node: [slip id, expression]
  const V = (q: keyof TwoEventTree) => o(s(t[q]));
  const roadsOf = (nd: GraphNode): [string, string][] => {
    const out: [string, string][] = [];
    const add2 = (id: string, exprs: readonly string[]) =>
      exprs.forEach(e => out.push([id, e]));
    const rk = readOf[nd.id as keyof TwoEventTree];
    if (!u && rk !== undefined) {
      // A given branch: its fraction upside down (the count of all over the count asked).
      const v = nd.value;
      add2('swap_numerator_denominator', [`${v[1]}/${v[0]}`]);
    }
    const m = u?.marked ?? 0;
    const n = u?.total ?? 0;
    const W = (r: Reading) => writings(r[0], r[1]);
    switch (u ? nd.id : '') {
      case 'a':
        add2('colours_ratio', [`${m}/${n - m}`]);
        add2('one_ball_for_colour', [`1/${n}`]);
        break;
      case 'f_given_a':
        add2(u!.putBackA ? 'removal_assumed' : 'replacement_assumed', W(u!.otherAfterA));
        if (!u!.putBackA) {
          add2('colour_not_removed', writings(m, n - 1));
          add2('total_not_reduced', writings(m - 1, n));
        }
        break;
      case 'f_given_na':
        add2(
          u!.putBackNA ? 'removal_assumed' : 'replacement_assumed',
          W(u!.otherAfterNA),
        );
        // A marked ball taken out after another ball was drawn.
        add2('marked_ball_removed', writings(m - 1, u!.putBackNA ? n : n - 1));
        break;
      default:
        break;
    }
    switch (nd.id) {
      case 'not_a':
        add2('complement_forgotten', [s(t.a)]);
        add2('inverts_instead_of_complement', [`1/${V('a')}`]);
        break;
      case 'a_and_f':
        add2('adds_along_path', [`${V('a')}+${V('f_given_a')}`]);
        add2('branch_for_path', [s(t.f_given_a)]);
        add2('first_branch_for_path', [s(t.a)]);
        break;
      case 'na_and_f':
        add2('adds_along_path', [`${V('not_a')}+${V('f_given_na')}`]);
        add2('branch_for_path', [s(t.f_given_na)]);
        add2('first_branch_for_path', [s(t.not_a)]);
        add2('lower_branch_like_upper', [`${V('not_a')}*${V('f_given_a')}`]);
        break;
      case 'f':
        add2('one_path_only', [s(t.a_and_f), s(t.na_and_f)]);
        add2('adds_branches_for_total', [`${V('f_given_a')}+${V('f_given_na')}`]);
        add2('multiplies_paths', [`${V('a_and_f')}*${V('na_and_f')}`]);
        break;
      case 'a_times_f': {
        // As fractions and as the decimals the paper prints (0,7 × 0,04).
        const D = (q: keyof TwoEventTree) => ratToDecimal(t[q]);
        const both = (x: keyof TwoEventTree, y: keyof TwoEventTree, op: string) => [
          `${V(x)}${op}${V(y)}`,
          ...(D(x) !== null && D(y) !== null ? [`${D(x)!}${op}${D(y)!}`] : []),
        ];
        add2('adds_along_path', both('a', 'f', '+'));
        // p(A) × p(B/A): the path again, not the product of the two events.
        add2('independence_conditional_product', both('a', 'f_given_a', '*'));
        break;
      }
      case 'a_given_f':
        add2('condition_for_reverse', [s(t.f_given_a)]);
        add2('reverses_condition', [`${V('a_and_f')}/${V('a')}`]);
        add2('intersection_for_conditional', [s(t.a_and_f)]);
        add2('quotient_upside_down', [`${V('f')}/${V('a_and_f')}`]);
        add2('multiplies_instead_of_divides', [`${V('a_and_f')}*${V('f')}`]);
        break;
      default:
        break;
    }
    return out;
  };

  // ---- one slip per value on a node; a road on the right value is a trap
  const slips = new Map<string, RawMutation[]>();
  const named = new Map<string, RawMutation[]>();
  for (const nd of nodes) {
    const kept: Fraction[] = [];
    const mine: RawMutation[] = [];
    const all: RawMutation[] = [];
    for (const [id, expr] of roadsOf(nd)) {
      const v = valueOf(expr);
      if (!v) {
        continue;
      }
      const r = { id, nodeId: nd.id, expr };
      all.push(r);
      // The product of an independence test keeps a slip's second writing
      // (its decimals, 0,7 × 0,04): one slip, two ways it is written.
      const again = nd.id === 'a_times_f' && mine.some(m => m.id === id && sameRat(valueOf(m.expr)!, v));
      if (sameRat(v, nd.value) || (kept.some(k => sameRat(k, v)) && !again)) {
        continue;
      }
      kept.push(v);
      mine.push(r);
    }
    slips.set(nd.id, mine);
    named.set(nd.id, all);
  }
  // What he can see when he writes the card: the branches, then the paths and p(B).
  const visible: Fraction[] =
    a === 'branches'
      ? [t.a, t.not_a]
      : a === 'total'
      ? [t.a, t.not_a, t.f_given_a, t.f_given_na, t.a_and_f, t.na_and_f]
      : a === 'independence'
      ? [t.a, t.not_a, t.f_given_a, t.f_given_na, t.f]
      : [t.a, t.not_a, t.f_given_a, t.f_given_na, t.a_and_f, t.na_and_f, t.f];
  const graph: Graph = {
    spec: SPEC,
    order: 'ordered',
    nodes,
    template: 'tree_from_urn',
    cards:
      a === 'branches'
        ? CARDS.branches.filter(
            c => (c !== 'first' || src.withFirst) && (c !== 'not_a' || withNotA),
          )
        : CARDS[a],
    domain: 'tree',
    // A branch read as a combination line (D127 `reads`) is written with C(n, k):
    // the line keeps the counting keys, or he cannot write what the card asks.
    ...(a === 'branches' &&
      Object.keys(src.readLine).length > 0 && { countingKeys: true }),
    vars: {
      a: t.a,
      u: t.f_given_a,
      v: t.f_given_na,
      ...(a === 'total' && { b: t.f }),
      ...(a === 'bayes' && { b: t.a_given_f }),
      ...(a === 'independence' && { b: t.f, m: t.a_and_f, q: indep.product }),
    },
    mutate: nd => slips.get(nd.id) ?? [],
    traps: nd => {
      const roads = named.get(nd.id) ?? [];
      return [
        ...roads,
        ...coincidences(nd, visible, roads),
      ];
    },
  };
  return { graph };
}

const CACHE = new Map<string, Built>();

const urnTree: Template = {
  id: 'tree_from_urn',
  cardKeys: [...new Set(Object.values(CARDS).flat())],
  build(args) {
    const key = JSON.stringify(args);
    let b = CACHE.get(key);
    if (!b) {
      b = build(args);
      CACHE.set(key, b);
    }
    return b.graph;
  },
};

registerTemplate(urnTree);
