/**
 * A tree of two draws from an urn (docs/exercises/3S-SE-PROBABILITES-EX2.md):
 * a ball, then a second one, with or without replacement, the balls of value
 * 1 (R) and of value 0 (B). The 3ème manual's tree: no conditional notation
 * (a second-level branch is « la probabilité de R si la première boule est
 * R »), every number read on the urn.
 *
 * One template, four asks, over ONE vocabulary of node ids, so a value found
 * in one question is the same node in the next (the board's tree is filled
 * from them):
 * - `paths`: the tree itself. Cards `first` (the first draw), `second` (with
 *   replacement: one card, each value drawn on two branches) or `after_r` +
 *   `after_b` (without: the urn after a R, after a B), `paths` (the four
 *   issues), `check` (their sum is 1);
 * - `same`: the two balls of one colour. Cards `event` (a pick), `paths`
 *   (p(RR), p(BB) read again on the tree), `add`;
 * - `at_least_one` (`value`: the colour asked, 0 or 1): cards `opposite` (a
 *   pick), `none` (the issue with no ball of that colour), `result` (1 minus it);
 * - `second` (`value`): the second ball of that colour. Cards `event` (a
 *   pick), `add` (the two issues that end with it), `compare` (a pick);
 * - `first` (`value`, D126): the first ball of that colour (« B : la première
 *   boule tirée est noire »). Cards `event` (a pick: B is read on the first
 *   level only), `first` (its branch, read on the urn; the two issues that
 *   start with it, added, are right too), `check` (the two branches of the
 *   first draw add up to 1: his branch is checked against the other one).
 *
 * The urn is the question's experiment (two draws in order, with or without
 * replacement), or `reds`, `blacks`, `replacement` in the arguments (the
 * similar questions). Every value comes from `solveTwoEventTree` (A = the
 * first ball is R, F = the second ball is R) and is checked against the
 * engine's enumeration of the draws (`at_position`, `given`): two roads, one
 * number. A branch is read on the urn (its value alone is credited); an issue
 * and a result ask for the calculation (`proof`). The wrong roads of the
 * plan's table are named; where one lands on the RIGHT value of its card it
 * is a trap, never a credit, and so is any other single operation on the
 * values he can see (`coincidences` of templatesTree.ts).
 *
 * Domain code, like the urn, binomial and tree templates.
 */
import { runEngineCall, type Experiment } from '../engine/calls';
import { evaluateExact, parseExpression } from '../engine/expression';
import type { EventSpec } from '../engine/probability';
import {
  EngineError,
  add,
  frac,
  mul,
  sub,
  type Fraction,
} from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import { solveTwoEventTree, type TwoEventTree } from '../engine/tree';
import type { Graph, GraphNode, NodeRole, RawMutation } from './graph';
import { coincidences } from './templatesTree';
import {
  registerTemplate,
  type Args,
  type GraphCtx,
  type Template,
} from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const ONE: Fraction = [1, 1];

export const DRAW_TREE_ASKS = [
  'paths',
  'same',
  'at_least_one',
  'second',
  'first',
] as const;
export type DrawTreeAsk = (typeof DRAW_TREE_ASKS)[number];

/** A value as written alone. */
const s = (v: Fraction): string =>
  v[1] === 1 ? String(v[0]) : `${v[0]}/${v[1]}`;
/** A writing as an operand: a fraction keeps its brackets. */
const o = (w: string): string => (/^\d+$/.test(w) ? w : `(${w})`);
const unique = (xs: readonly string[]): string[] => [...new Set(xs)];
/** A count over a count as read on the urn (`2/4`), and in lowest terms (`1/2`). */
const writings = (num: number, den: number): string[] =>
  unique([`${num}/${den}`, s(frac(num, den))]);
/** Every product of one writing of each factor. */
const products = (...factors: readonly (readonly string[])[]): string[] =>
  factors.reduce<string[]>(
    (acc, f) =>
      acc.flatMap(a => f.map(x => (a === '' ? o(x) : `${a}*${o(x)}`))),
    [''],
  );

const at = (position: number, value: number): EventSpec => ({
  id: 'at_position',
  args: { position, value },
});

type Call = {
  fn: 'probability';
  args: { event: EventSpec; given?: EventSpec };
};
const p = (event: EventSpec, given?: EventSpec): Call => ({
  fn: 'probability',
  args: { event, ...(given && { given }) },
});

// ---------------------------------------------------------------------------
// The urn and its tree.

interface Urn {
  reds: number;
  blacks: number;
  replacement: boolean;
  /** The draws the values are checked on (the question's own, or the arguments' urn). */
  experiment: Experiment;
}

function intArg(args: Args, key: string): number {
  const v = args[key];
  if (typeof v !== 'number' || !Number.isInteger(v)) {
    throw new EngineError(`draw_tree: ${key} must be a whole number`);
  }
  return v;
}

const synthetic = (
  reds: number,
  blacks: number,
  replacement: boolean,
): Experiment => ({
  urn: [
    ...Array.from({ length: reds }, (_, i) => ({ id: `r${i + 1}`, value: 1 })),
    ...Array.from({ length: blacks }, (_, i) => ({
      id: `b${i + 1}`,
      value: 0,
    })),
  ],
  draw: replacement ? 'ordered_with_replacement' : 'ordered',
  k: 2,
});

function urnOf(args: Args, ctx: GraphCtx): Urn {
  const own = ['reds', 'blacks', 'replacement'].some(
    k => args[k] !== undefined,
  );
  let u: Urn;
  if (own) {
    const replacement = args.replacement;
    if (typeof replacement !== 'boolean') {
      throw new EngineError(
        'draw_tree: an urn in the arguments needs reds, blacks and replacement (true or false)',
      );
    }
    const reds = intArg(args, 'reds');
    const blacks = intArg(args, 'blacks');
    u = {
      reds,
      blacks,
      replacement,
      experiment: synthetic(reds, blacks, replacement),
    };
  } else {
    const ex = ctx.experiment;
    if (!ex) {
      throw new EngineError(
        'draw_tree needs the question experiment or reds, blacks and replacement',
      );
    }
    if (ex.k !== 2 || ex.draw === 'simultaneous') {
      throw new EngineError(
        'draw_tree needs two draws in order (ordered or ordered_with_replacement, k = 2)',
      );
    }
    if (ex.urn.some(b => b.value !== 0 && b.value !== 1)) {
      throw new EngineError('draw_tree reads balls of value 1 (R) and 0 (B)');
    }
    u = {
      reds: ex.urn.filter(b => b.value === 1).length,
      blacks: ex.urn.filter(b => b.value === 0).length,
      replacement: ex.draw === 'ordered_with_replacement',
      experiment: ex,
    };
  }
  // Every issue can happen: a branch of 0 would be a path nobody can walk.
  const least = u.replacement ? 1 : 2;
  if (u.reds < least || u.blacks < least) {
    throw new EngineError(
      `draw_tree needs at least ${least} balls of each colour ${
        u.replacement ? 'with' : 'without'
      } replacement`,
    );
  }
  return u;
}

/** The branches as read on the urn: [count, total] of each. */
interface Reading {
  first_r: [number, number];
  first_b: [number, number];
  r_after_r: [number, number];
  b_after_r: [number, number];
  r_after_b: [number, number];
  b_after_b: [number, number];
}

function readingOf(r: number, b: number, replacement: boolean): Reading {
  const n = r + b;
  return replacement
    ? {
        first_r: [r, n],
        first_b: [b, n],
        r_after_r: [r, n],
        b_after_r: [b, n],
        r_after_b: [r, n],
        b_after_b: [b, n],
      }
    : {
        first_r: [r, n],
        first_b: [b, n],
        r_after_r: [r - 1, n - 1],
        b_after_r: [b, n - 1],
        r_after_b: [r, n - 1],
        b_after_b: [b - 1, n - 1],
      };
}

/** The tree solved by the engine: A = the first ball is R, F = the second ball is R. */
function treeOf(rd: Reading): TwoEventTree {
  const f = (x: [number, number]) => frac(x[0], x[1]);
  return solveTwoEventTree({
    pA: f(rd.first_r),
    pFgA: f(rd.r_after_r),
    pFgNotA: f(rd.r_after_b),
  });
}

// ---------------------------------------------------------------------------
// The nodes.

interface Issue {
  id: 'rr' | 'rb' | 'br' | 'bb';
  first: keyof Reading;
  second: keyof Reading;
  value: Fraction;
  call: Call;
}

const LABEL_EVENT = /^(\\overline\{[A-Z]\}|[A-Z])(_\{?\d{1,2}\}?)?$/;

function labelArg(args: Args, fallback: string): string {
  const v = args.event;
  if (v === undefined) {
    return fallback;
  }
  if (typeof v !== 'string' || !LABEL_EVENT.test(v)) {
    throw new EngineError(
      'draw_tree: event is the name of the event in LaTeX (G_1, E, \\overline{A})',
    );
  }
  return v;
}

function lettersArg(args: Args): [string, string] {
  const v = args.letters;
  if (v === undefined) {
    return ['R', 'B'];
  }
  if (
    !Array.isArray(v) ||
    v.length !== 2 ||
    !v.every(x => typeof x === 'string' && /^[A-Z]$/.test(x)) ||
    v[0] === v[1]
  ) {
    throw new EngineError(
      'draw_tree: letters are the two colour letters, value 1 then value 0 (["R", "B"])',
    );
  }
  return [v[0] as string, v[1] as string];
}

/** The plan-card keys of each ask, in route order. */
export function drawTreeCards(
  ask: DrawTreeAsk,
  replacement: boolean,
): readonly string[] {
  switch (ask) {
    case 'paths':
      return replacement
        ? ['first', 'second', 'paths', 'check']
        : ['first', 'after_r', 'after_b', 'paths', 'check'];
    case 'same':
      return ['event', 'paths', 'add'];
    case 'at_least_one':
      return ['opposite', 'none', 'result'];
    case 'second':
      return ['event', 'add', 'compare'];
    case 'first':
      return ['event', 'first', 'check'];
  }
}

/** Slips that share a value on one card: the plan's road is named, the others are dropped (open question 7). */
const PRIORITY = [
  'replacement_assumed',
  'removal_assumed',
  'colour_not_removed',
  'colours_ratio',
  'one_ball_for_colour',
  'adds_along_path',
  'branch_for_path',
  'one_path_only',
  'multiplies_paths',
  'complement_event_given',
  'adds_branches_for_total',
  'sums_a_column',
  'forgot_one_minus',
  'exactly_instead_of_at_least',
  'colour_swapped',
  'all_instead_of_at_least',
  'first_draw_only',
  'adds_whites',
  'exactly_one_white',
  'at_least_for_second',
  'issues_equally_likely',
  'first_branch_for_path',
  'one_of_each_for_path',
  'complement_of_first_branch',
  'total_not_reduced',
];
const rank = (id: string): number => {
  const i = PRIORITY.indexOf(id);
  return i < 0 ? PRIORITY.length : i;
};

const valueOf = (expr: string): Fraction | null => {
  const parsed = parseExpression(expr, { variables: [], constants: [] });
  return parsed.ok ? evaluateExact(parsed.ast) : null;
};

interface Built {
  graph: Graph;
  /** The engine call of each node (checked by enumeration), for `call()`. */
  calls: ReadonlyMap<string, Call[]>;
}

function build(args: Args, ctx: GraphCtx): Built {
  const ask = args.ask;
  if (!DRAW_TREE_ASKS.includes(ask as DrawTreeAsk)) {
    throw new EngineError(
      `draw_tree: ask must be one of ${DRAW_TREE_ASKS.join(', ')}`,
    );
  }
  const a = ask as DrawTreeAsk;
  const value = args.value === undefined ? 1 : args.value;
  if (value !== 0 && value !== 1) {
    throw new EngineError('draw_tree: value must be 0 or 1 (the colour asked)');
  }
  const urn = urnOf(args, ctx);
  const { reds: r, blacks: b, replacement } = urn;
  const [L1, L0] = lettersArg(args);
  const rd = readingOf(r, b, replacement);
  const t = treeOf(rd);
  // The same urn drawn the other way (the slips of a forgotten or an invented removal).
  const otherRd = readingOf(r, b, !replacement);

  const W = (k: keyof Reading): string[] => writings(rd[k][0], rd[k][1]);
  const OW = (k: keyof Reading): string[] =>
    writings(otherRd[k][0], otherRd[k][1]);
  const V = (k: keyof Reading): Fraction => frac(rd[k][0], rd[k][1]);
  const branchValue: Record<keyof Reading, Fraction> = {
    first_r: t.a,
    first_b: t.not_a,
    r_after_r: t.f_given_a,
    b_after_r: t.nf_given_a,
    r_after_b: t.f_given_na,
    b_after_b: t.nf_given_na,
  };
  for (const k of Object.keys(branchValue) as (keyof Reading)[]) {
    if (!sameRat(V(k), branchValue[k])) {
      throw new EngineError(
        `draw_tree: the branch ${k} disagrees with the tree`,
      );
    }
  }

  const issues: Issue[] = [
    {
      id: 'rr',
      first: 'first_r',
      second: 'r_after_r',
      value: t.a_and_f,
      call: p({ id: 'and', args: { events: [at(1, 1), at(2, 1)] } }),
    },
    {
      id: 'rb',
      first: 'first_r',
      second: 'b_after_r',
      value: t.a_and_nf,
      call: p({ id: 'and', args: { events: [at(1, 1), at(2, 0)] } }),
    },
    {
      id: 'br',
      first: 'first_b',
      second: 'r_after_b',
      value: t.na_and_f,
      call: p({ id: 'and', args: { events: [at(1, 0), at(2, 1)] } }),
    },
    {
      id: 'bb',
      first: 'first_b',
      second: 'b_after_b',
      value: t.na_and_nf,
      call: p({ id: 'and', args: { events: [at(1, 0), at(2, 0)] } }),
    },
  ];
  const issue = (id: Issue['id']): Issue => issues.find(i => i.id === id)!;
  const otherValue = (i: Issue): Fraction =>
    mul(
      frac(otherRd[i.first][0], otherRd[i.first][1]),
      frac(otherRd[i.second][0], otherRd[i.second][1]),
    );
  // Roads only: with its value among its forms, every equal issue of the
  // card would match the last side of his line (RR = RB = BR = 3/10).
  const issueForms = (i: Issue): string[] =>
    unique(products(W(i.first), W(i.second)));
  const issueLabel: Record<Issue['id'], string> = {
    rr: `p(${L1}${L1})`,
    rb: `p(${L1}${L0})`,
    br: `p(${L0}${L1})`,
    bb: `p(${L0}${L0})`,
  };

  // The colour asked (value) and the other one, for at_least_one and second.
  const asked = value === 1 ? 'r' : 'b';
  const both = issue(value === 1 ? 'rr' : 'bb');
  const neither = issue(value === 1 ? 'bb' : 'rr');
  const mixed = [issue('rb'), issue('br')];
  const endsAsked = issues.filter(i => i.id[1] === asked);
  const endsOther = issues.filter(i => i.id[1] !== asked);

  const nodes: GraphNode[] = [];
  const calls = new Map<string, Call[]>();
  const push = (
    n: {
      id: string;
      card: string;
      role?: NodeRole;
      main?: boolean;
      bareOk: boolean;
      proof?: boolean;
      reduced?: boolean;
      value: Fraction;
      forms: string[];
      label?: string;
      nameKey: string;
    },
    nodeCalls: Call[],
  ): void => {
    const main = n.main ?? true;
    nodes.push({
      id: n.id,
      planCard: n.card,
      role: n.role ?? (main ? 'part' : 'support'),
      unit: 'ratio',
      value: n.value,
      forms: unique(n.forms),
      bareOk: n.bareOk,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main,
      ...(n.proof === true && { proof: true }),
      ...(n.reduced === true && { reduced: true }),
      ...(n.label !== undefined && { label: n.label }),
      nameKey: n.nameKey,
    });
    calls.set(n.id, nodeCalls);
  };
  const branch = (
    id: keyof Reading | 'second_r' | 'second_b',
    card: string,
  ): void => {
    // With replacement the second draw is the first again: one node, two branches.
    const k: keyof Reading =
      id === 'second_r' ? 'r_after_r' : id === 'second_b' ? 'b_after_r' : id;
    const sibling: Record<keyof Reading, keyof Reading> = {
      first_r: 'first_b',
      first_b: 'first_r',
      r_after_r: 'b_after_r',
      b_after_r: 'r_after_r',
      r_after_b: 'b_after_b',
      b_after_b: 'r_after_b',
    };
    const forms = [...W(k), ...W(sibling[k]).map(x => `1-${o(x)}`)];
    // The colour of the branch's ball, and of the first ball before it.
    const first = id === 'first_r' || id === 'first_b';
    const v1 = (first ? k.endsWith('_r') : k.startsWith('r_')) ? 1 : 0;
    const nodeCalls: Call[] = first
      ? [p(at(1, v1))]
      : id === 'second_r' || id === 'second_b'
      ? [p(at(2, v1), at(1, 1)), p(at(2, v1), at(1, 0))]
      : [p(at(2, v1), at(1, k.endsWith('_r') ? 1 : 0))];
    push(
      {
        id,
        card,
        bareOk: true,
        value: branchValue[k],
        forms,
        nameKey: id.startsWith('first') ? 'treeNode.first' : 'treeNode.second',
      },
      nodeCalls,
    );
  };
  const issueNode = (
    i: Issue,
    card: string,
    o2: { main?: boolean; proof?: boolean },
  ): void =>
    push(
      {
        id: i.id,
        card,
        ...(o2.main === false && { main: false }),
        bareOk: o2.proof !== true,
        ...(o2.proof === true && { proof: true }),
        value: i.value,
        forms: issueForms(i),
        label: issueLabel[i.id],
        nameKey: 'treeNode.issue',
      },
      [i.call],
    );
  const sumOf = (xs: readonly Issue[]): Fraction =>
    xs.reduce<Fraction>((acc, i) => add(acc, i.value), [0, 1]);
  /** A sum of issues, by their values and by their products. */
  const sumForms = (xs: readonly Issue[]): string[] => [
    xs.map(i => s(i.value)).join('+'),
    xs.map(i => products(W(i.first), W(i.second))[0]!).join('+'),
    xs.map(i => products(W(i.first), W(i.second)).at(-1)!).join('+'),
  ];
  const minusForms = (xs: readonly Issue[]): string[] => [
    `1-${xs.map(i => o(s(i.value))).join('-')}`,
    `1-(${xs.map(i => s(i.value)).join('+')})`,
    `1-${xs.map(i => products(W(i.first), W(i.second))[0]!).join('-')}`,
  ];

  const cards = drawTreeCards(a, replacement);
  if (a === 'paths') {
    branch('first_r', 'first');
    branch('first_b', 'first');
    if (replacement) {
      branch('second_r', 'second');
      branch('second_b', 'second');
    } else {
      branch('r_after_r', 'after_r');
      branch('b_after_r', 'after_r');
      branch('r_after_b', 'after_b');
      branch('b_after_b', 'after_b');
    }
    for (const i of issues) {
      issueNode(i, 'paths', { proof: true });
    }
    push(
      {
        id: 'check',
        card: 'check',
        role: 'result',
        bareOk: false,
        proof: true,
        value: sumOf(issues),
        forms: sumForms(issues),
        nameKey: 'treeNode.check',
      },
      [],
    );
  } else if (a === 'same') {
    issueNode(issue('rr'), 'paths', {});
    issueNode(issue('bb'), 'paths', {});
    const win = [issue('rr'), issue('bb')];
    push(
      {
        id: 'same',
        card: 'add',
        role: 'result',
        bareOk: false,
        proof: true,
        reduced: true,
        value: sumOf(win),
        forms: [...sumForms(win), ...minusForms(mixed)],
        label: `p(${labelArg(args, 'G')})`,
        nameKey: 'treeNode.same',
      },
      [p({ id: 'all_equal' })],
    );
  } else if (a === 'at_least_one') {
    issueNode(neither, 'none', {});
    const firstAskedKey: keyof Reading = value === 1 ? 'first_r' : 'first_b';
    const otherThenAsked = issue(value === 1 ? 'br' : 'rb');
    const firstThenForms = [
      `${o(W(firstAskedKey)[0]!)}+${o(s(otherThenAsked.value))}`,
      ...products(W(otherThenAsked.first), W(otherThenAsked.second)).map(
        x => `${o(W(firstAskedKey)[0]!)}+${x}`,
      ),
    ];
    push(
      {
        id: 'at_least_one',
        card: 'result',
        role: 'result',
        bareOk: false,
        proof: true,
        reduced: true,
        value: sub(ONE, neither.value),
        forms: [
          ...minusForms([neither]),
          ...products(W(neither.first), W(neither.second)).map(x => `1-${x}`),
          ...sumForms(issues.filter(i => i !== neither)),
          // The first ball of that colour, or the other one and then that colour.
          ...firstThenForms,
        ],
        label: `p(${labelArg(args, 'E')})`,
        nameKey: 'treeNode.at_least_one',
      },
      [p({ id: 'any_value', args: { value } })],
    );
  } else if (a === 'first') {
    const k: keyof Reading = value === 1 ? 'first_r' : 'first_b';
    const other: keyof Reading = value === 1 ? 'first_b' : 'first_r';
    const startsAsked = issues.filter(i => i.first === k);
    push(
      {
        id: k,
        card: 'first',
        role: 'result',
        bareOk: true,
        value: branchValue[k],
        forms: [
          ...W(k),
          ...W(other).map(x => `1-${o(x)}`),
          ...sumForms(startsAsked),
        ],
        label: `p(${labelArg(args, 'B')})`,
        nameKey: 'treeNode.first',
      },
      [p(at(1, value))],
    );
    // The check: the two branches of the first draw, added, give 1.
    push(
      {
        id: 'first_sum',
        card: 'check',
        bareOk: false,
        proof: true,
        value: ONE,
        forms: W('first_r').flatMap(x =>
          W('first_b').flatMap(y => [`${o(x)}+${o(y)}`, `${o(y)}+${o(x)}`]),
        ),
        nameKey: 'treeNode.first_sum',
      },
      [],
    );
  } else {
    for (const i of endsAsked) {
      issueNode(i, 'add', { main: false });
    }
    push(
      {
        id: 'second',
        card: 'add',
        role: 'result',
        bareOk: false,
        proof: true,
        reduced: true,
        value: sumOf(endsAsked),
        forms: [...sumForms(endsAsked), ...minusForms(endsOther)],
        label: `p(${labelArg(args, 'E')})`,
        nameKey: 'treeNode.second_draw',
      },
      [p(at(2, value))],
    );
  }

  // ---- the check: every value counted again on the draws (`at_position`, `given`)
  for (const [id, cs] of calls) {
    const nd = nodes.find(x => x.id === id)!;
    for (const c of cs) {
      const res = runEngineCall(c, { experiment: urn.experiment });
      if (!res.ok || !sameRat(res.value, nd.value)) {
        throw new EngineError(
          `draw_tree: ${id} is ${s(nd.value)} on the tree, ${
            res.ok ? s(res.value) : res.error
          } on the draws`,
        );
      }
    }
  }
  for (const nd of nodes) {
    for (const f of nd.forms) {
      const v = valueOf(f);
      if (!v || !sameRat(v, nd.value)) {
        throw new EngineError(`draw_tree: form ${f} is not ${nd.id}`);
      }
    }
  }

  // ---- the wrong roads, per node: [slip id, expression]
  const R1 = rd.first_r;
  const B1 = rd.first_b;
  const n = r + b;
  const swapIssues = (i: Issue): string[] => products(W(i.first), OW(i.second));
  const removalId = replacement ? 'removal_assumed' : 'replacement_assumed';
  const roadsOf = (nd: GraphNode): [string, string][] => {
    const out: [string, string][] = [];
    const add2 = (id: string, exprs: readonly string[]) =>
      exprs.forEach(e => out.push([id, e]));
    switch (nd.id) {
      case 'first_r':
      case 'first_b': {
        const [c, d] = nd.id === 'first_r' ? [r, b] : [b, r];
        add2('colours_ratio', [`${c}/${d}`]);
        add2('one_ball_for_colour', [`1/${n}`]);
        if (a === 'first') {
          // The issue with both balls of that colour, for the first ball alone.
          add2('one_path_only', [
            s(issue(nd.id === 'first_r' ? 'rr' : 'bb').value),
          ]);
        }
        break;
      }
      case 'first_sum':
        add2('colours_ratio', [`${r}/${b}+${b}/${r}`]);
        add2('one_ball_for_colour', [`1/${n}+1/${n}`]);
        break;
      case 'second_r':
      case 'second_b': {
        const red = nd.id === 'second_r';
        add2('removal_assumed', [
          ...OW(red ? 'r_after_r' : 'b_after_r'),
          ...OW(red ? 'r_after_b' : 'b_after_b'),
        ]);
        add2('colours_ratio', [red ? `${r}/${b}` : `${b}/${r}`]);
        add2('one_ball_for_colour', [`1/${n}`]);
        break;
      }
      case 'r_after_r':
        add2('replacement_assumed', W('first_r'));
        add2('colour_not_removed', writings(r, n - 1));
        add2('total_not_reduced', writings(r - 1, n));
        break;
      case 'b_after_r':
        add2('replacement_assumed', W('first_b'));
        break;
      case 'r_after_b':
        add2('replacement_assumed', W('first_r'));
        break;
      case 'b_after_b':
        add2('replacement_assumed', W('first_b'));
        add2('colour_not_removed', writings(b, n - 1));
        add2('total_not_reduced', writings(b - 1, n));
        break;
      case 'rr':
      case 'rb':
      case 'br':
      case 'bb': {
        const i = issue(nd.id);
        add2(
          'adds_along_path',
          W(i.first).flatMap(x => W(i.second).map(y => `${o(x)}+${o(y)}`)),
        );
        add2('branch_for_path', W(i.second));
        add2(removalId, swapIssues(i));
        if (!replacement && (i.id === 'rr' || i.id === 'bb')) {
          const red = i.id === 'rr';
          add2(
            'colour_not_removed',
            products(W(i.first), writings(red ? r : b, n - 1)),
          );
          add2(
            'total_not_reduced',
            products(W(i.first), writings(red ? r - 1 : b - 1, n)),
          );
        }
        if (i.id === 'rb' || i.id === 'br') {
          add2('one_of_each_for_path', [
            mixed.map(m => s(m.value)).join('+'),
            mixed.map(m => products(W(m.first), W(m.second))[0]!).join('+'),
          ]);
        }
        add2('issues_equally_likely', ['1/4']);
        add2('first_branch_for_path', W(i.first));
        break;
      }
      case 'check':
        add2('sums_a_column', [
          (replacement
            ? ['r_after_r', 'b_after_r', 'r_after_r', 'b_after_r']
            : ['r_after_r', 'b_after_r', 'r_after_b', 'b_after_b']
          )
            .map(k => W(k as keyof Reading)[0]!)
            .join('+'),
        ]);
        break;
      case 'same': {
        const rr = issue('rr');
        const bb = issue('bb');
        add2('one_path_only', [s(rr.value), s(bb.value)]);
        add2('multiplies_paths', [`${o(s(rr.value))}*${o(s(bb.value))}`]);
        add2('complement_event_given', sumForms(mixed).slice(0, 2));
        add2('issues_equally_likely', ['2/4']);
        add2('adds_branches_for_total', [
          `${o(W('r_after_r')[0]!)}+${o(W('b_after_b')[0]!)}`,
          `${o(W('r_after_r').at(-1)!)}+${o(W('b_after_b').at(-1)!)}`,
        ]);
        add2(removalId, [
          [rr, bb].map(i => swapIssues(i)[0]!).join('+'),
          [rr, bb].map(i => s(otherValue(i))).join('+'),
        ]);
        if (!replacement) {
          add2('colour_not_removed', [
            `${o(W('first_r')[0]!)}*${o(`${r}/${n - 1}`)}+${o(
              W('first_b')[0]!,
            )}*${o(`${b}/${n - 1}`)}`,
          ]);
        }
        add2('first_branch_for_path', [...W('first_r'), ...W('first_b')]);
        add2('complement_of_first_branch', [
          `1-${o(W('first_r')[0]!)}`,
          `1-${o(W('first_b')[0]!)}`,
        ]);
        break;
      }
      case 'at_least_one': {
        const firstAsked = value === 1 ? R1 : B1;
        const firstAskedW = W(value === 1 ? 'first_r' : 'first_b');
        const secondAsked = value === 1 ? t.f : t.not_f;
        add2('forgot_one_minus', [s(neither.value)]);
        add2('exactly_instead_of_at_least', sumForms(mixed).slice(0, 2));
        add2('colour_swapped', [`1-${o(s(both.value))}`]);
        add2('all_instead_of_at_least', [s(both.value)]);
        add2('first_draw_only', firstAskedW);
        add2('adds_whites', [
          `${o(s(frac(firstAsked[0], firstAsked[1])))}+${o(s(secondAsked))}`,
        ]);
        add2('issues_equally_likely', ['3/4']);
        add2(removalId, [
          `1-${swapIssues(neither)[0]!}`,
          `1-${o(s(otherValue(neither)))}`,
        ]);
        break;
      }
      case 'second': {
        const after = (k: 'r' | 'b'): keyof Reading =>
          `${asked}_after_${k}` as keyof Reading;
        add2('branch_for_path', [...W(after('r')), ...W(after('b'))]);
        add2('adds_branches_for_total', [
          `${o(W(after('r'))[0]!)}+${o(W(after('b'))[0]!)}`,
          `${o(W(after('r')).at(-1)!)}+${o(W(after('b')).at(-1)!)}`,
        ]);
        add2(
          'one_path_only',
          endsAsked.map(i => s(i.value)),
        );
        add2('exactly_one_white', sumForms(mixed).slice(0, 2));
        add2('at_least_for_second', [
          [...mixed, both].map(i => s(i.value)).join('+'),
        ]);
        add2(removalId, [endsAsked.map(i => swapIssues(i)[0]!).join('+')]);
        add2('complement_of_first_branch', [
          `1-${o(W(value === 1 ? 'first_b' : 'first_r')[0]!)}`,
        ]);
        break;
      }
      default:
        break;
    }
    return out;
  };
  // A support (an issue written again as a step) is named, never a slip.
  const raw = (nd: GraphNode): RawMutation[] =>
    nd.main
      ? roadsOf(nd).map(([id, expr]) => ({ id, nodeId: nd.id, expr }))
      : [];

  // ---- one slip per value on a card; a value right on its card is a trap
  const slipsByNode = new Map<string, RawMutation[]>();
  for (const card of cards) {
    const here = nodes.filter(x => x.planCard === card);
    const rights = here.map(x => x.value);
    const all = here
      .flatMap((nd, ni) =>
        raw(nd).map((m, mi) => ({ m, ni, mi, v: valueOf(m.expr) })),
      )
      .sort(
        (x, y) => rank(x.m.id) - rank(y.m.id) || x.ni - y.ni || x.mi - y.mi,
      );
    const kept: { id: string; v: Fraction }[] = [];
    for (const { m, v } of all) {
      if (!v || rights.some(x => sameRat(x, v))) {
        continue;
      }
      if (kept.some(k => k.id !== m.id && sameRat(k.v, v))) {
        continue;
      }
      kept.push({ id: m.id, v });
      slipsByNode.set(m.nodeId, [...(slipsByNode.get(m.nodeId) ?? []), m]);
    }
  }
  // Keep each node's slips in the order they were written.
  const mutate = (nd: GraphNode): RawMutation[] => {
    const mine = slipsByNode.get(nd.id) ?? [];
    return raw(nd).filter(m =>
      mine.some(k => k.id === m.id && k.expr === m.expr),
    );
  };

  // ---- what he can see when he writes a node: for the coincidence search
  const wholeTree: Fraction[] = [
    t.a,
    t.not_a,
    t.f_given_a,
    t.nf_given_a,
    t.f_given_na,
    t.nf_given_na,
    ...issues.map(i => i.value),
  ];
  const before = (nd: GraphNode): Fraction[] => {
    const i = cards.indexOf(nd.planCard);
    return [
      ...(a === 'paths' ? [] : wholeTree),
      ...nodes
        .filter(x => x.id !== nd.id && cards.indexOf(x.planCard) <= i)
        .map(x => x.value),
    ];
  };
  const traps = (nd: GraphNode): RawMutation[] => {
    if (!nd.main) {
      return [];
    }
    const named = raw(nd);
    return [...named, ...coincidences(nd, before(nd), named)];
  };

  const vars: Record<string, Fraction> = {
    r: t.a,
    w: t.not_a,
    u: t.f_given_a,
    v: t.f_given_na,
    x: t.nf_given_a,
    y: t.nf_given_na,
  };
  const result = nodes.find(x => x.role === 'result' && a !== 'paths');
  if (result) {
    vars.b = result.value;
  }
  return {
    graph: {
      spec: SPEC,
      order: 'ordered',
      nodes,
      template: 'draw_tree',
      cards,
      vars,
      mutate,
      traps,
    },
    calls,
  };
}

/** Built once per arguments and experiment: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Built>();

function built(args: Args, ctx: GraphCtx): Built {
  const key = JSON.stringify([args, ctx.experiment ?? null]);
  let b = CACHE.get(key);
  if (!b) {
    b = build(args, ctx);
    CACHE.set(key, b);
  }
  return b;
}

const drawTree: Template = {
  id: 'draw_tree',
  cardKeys: [
    'first',
    'second',
    'after_r',
    'after_b',
    'paths',
    'check',
    'event',
    'add',
    'opposite',
    'none',
    'result',
    'compare',
  ],
  build: (args, ctx) => built(args, ctx).graph,
  /** The probability of the card's first main node, on the question's own draws. */
  call(cardKey, args, ctx) {
    const b = built(args, ctx);
    const main = b.graph.nodes.find(n => n.planCard === cardKey && n.main);
    const c = main ? b.calls.get(main.id)?.[0] : undefined;
    return c ?? null;
  },
};

registerTemplate(drawTree);

// ------------------------------------------------------------ compare_results

/**
 * Results of earlier questions compared (« quelle façon de tirer est la plus
 * favorable ? »): no line, no node. Its named values are its inputs (single
 * letters, `a`, `b`, `c`: each the value of a node of an earlier question),
 * so its cards are `count_claim` picks the engine checks. Cards `values`,
 * `compare`, `conclude`, each a pick.
 */
const compareResults: Template = {
  id: 'compare_results',
  cardKeys: ['values', 'compare', 'conclude'],
  build(_args, ctx) {
    const vars = Object.fromEntries(
      Object.entries(ctx.inputs).filter(([k]) => /^[a-z]$/.test(k)),
    );
    if (Object.keys(vars).length < 2) {
      throw new EngineError(
        'compare_results needs two inputs or more, each named by one letter',
      );
    }
    return {
      spec: SPEC,
      order: 'unordered',
      nodes: [],
      template: 'compare_results',
      cards: ['values', 'compare', 'conclude'],
      vars,
    };
  },
};

registerTemplate(compareResults);
