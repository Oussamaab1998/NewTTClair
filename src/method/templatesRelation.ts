/**
 * Relation templates (docs/LIM_RELATION_LINES_PLAN.md 3.2 to 3.4): a claim
 * for every x of an interval (`fn_relation`), a chain of ⇔ to a goal form
 * (`fn_equiv`), and the encadrement of a constant α the exercise defines
 * (`fn_encadrement`). Their steps are `relation` nodes, judged by
 * src/method/relationLine.ts; a «vérifier que» rewriting before a claim is an
 * `expr` node, as in templatesFunction.ts. Cards with no node are picks.
 *
 * Every argument is checked by the engine when the graph is built, so a
 * content mistake throws (EngineError) and cannot reach a student: the claim
 * holds on its interval (sampled, never false or undetermined), each known
 * wrong side differs, each rewritten goal equals the left side, each goal of
 * a ⇔ chain has the start's truth set, α is the one zero of g on its
 * interval and a printed encadrement holds it with the asked amplitude.
 *
 * Domain code, like the function templates.
 */
import { constantPoint } from '../engine/constantPoint';
import { parseExpression } from '../engine/expression';
import { EngineError, frac, type Fraction } from '../engine/rational';
import {
  holdsOn,
  sameTruthSet,
  type Interval,
  type Rel,
} from '../engine/relation';
import type { ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import { normalizeLine, splitLine, substituteNames } from './lineSides';
import {
  judgeRelationLine,
  relationContent,
  type AlphaSpec,
  type ClaimSpec,
  type EquivSpec,
  type RelationSpec,
  type SignsSpec,
} from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

// ---------------------------------------------------------------------------
// Arguments.

function str(args: Args, key: string): string {
  const v = args[key];
  if (typeof v !== 'string' || v.trim() === '') {
    throw new EngineError(`template argument ${key} must be an expression`);
  }
  return v;
}

function strs(args: Args, key: string): string[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) {
    throw new EngineError(`template argument ${key} must be expressions`);
  }
  return v as string[];
}

function slips(args: Args, key: string): { expr: string; id: string }[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (
    !Array.isArray(v) ||
    !v.every(
      x =>
        x !== null &&
        typeof x === 'object' &&
        typeof (x as { expr?: unknown }).expr === 'string' &&
        typeof (x as { id?: unknown }).id === 'string',
    )
  ) {
    throw new EngineError(`template argument ${key} must be {expr, id} slips`);
  }
  return v as { expr: string; id: string }[];
}

function numbers(args: Args, key: string): number[] {
  const v = args[key];
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'number')) {
    throw new EngineError(`template argument ${key} must be numbers`);
  }
  return v as number[];
}

/** An end of an interval: a number, a number as text, or ±inf. */
function end(v: unknown, key: string): number {
  if (typeof v === 'number' && Number.isFinite(v)) {
    return v;
  }
  if (v === '+inf' || v === 'inf') {
    return Infinity;
  }
  if (v === '-inf') {
    return -Infinity;
  }
  if (typeof v === 'string') {
    const n = constantPoint(v)?.value;
    if (n !== undefined) {
      return n;
    }
  }
  throw new EngineError(`template argument ${key} must be a number or ±inf`);
}

/**
 * The interval `on`: "R", or `{ from, to, fromOpen?, toOpen? }` (an
 * infinite end is always open; a finite end is open unless it says).
 */
function interval(args: Args, key = 'on'): Interval {
  const v = args[key];
  if (v === 'R' || v === undefined) {
    return {
      from: -Infinity,
      to: Infinity,
      fromOpen: true,
      toOpen: true,
    };
  }
  if (v === null || typeof v !== 'object') {
    throw new EngineError(`template argument ${key} must be "R" or {from, to}`);
  }
  const o = v as Record<string, unknown>;
  const from = end(o.from, `${key}.from`);
  const to = end(o.to, `${key}.to`);
  if (!(from < to)) {
    throw new EngineError(`template argument ${key} needs from < to`);
  }
  return {
    from,
    to,
    fromOpen: !Number.isFinite(from) || o.fromOpen !== false,
    toOpen: !Number.isFinite(to) || o.toOpen !== false,
  };
}

/** A relation as content writes it (`≤` or `<=`). */
function relArg(args: Args): Rel {
  const v = normalizeLine(str(args, 'rel').trim());
  if (v === '<' || v === '>' || v === '≤' || v === '≥') {
    return v;
  }
  throw new EngineError('template argument rel must be <, ≤, > or ≥');
}

/** `1/10`, `0,01` or [1, 10]. */
function fractionOf(args: Args, key: string): Fraction {
  const v = args[key];
  if (Array.isArray(v) && v.length === 2 && v.every(Number.isInteger)) {
    return frac(v[0] as number, v[1] as number);
  }
  if (typeof v === 'string') {
    const p = parseExpression(v, { variables: [] });
    if (p.ok) {
      const q = relationContent.exactOf(p.ast);
      if (q && q[0] > 0) {
        return q;
      }
    }
  }
  throw new EngineError(`template argument ${key} must be a positive fraction`);
}

/** The printed function's name, read as its expression: `{ f: expr }`. */
function namesOf(
  args: Args,
  exprKey: string,
): Record<string, string> | undefined {
  const name = args.name;
  if (name === undefined) {
    return undefined;
  }
  if (typeof name !== 'string' || !/^[fghuvφψ]$/.test(name)) {
    throw new EngineError(
      'template argument name must be one letter: f, g, h, u, v, φ or ψ',
    );
  }
  return { [name]: str(args, exprKey) };
}

function readsIn(
  expr: string,
  names: Record<string, string> | undefined,
  what: string,
) {
  const text = names ? substituteNames(expr, names) ?? '' : expr;
  const p = parseExpression(text, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${expr} does not read`);
  }
  return p.ast;
}

const exclusions = (args: Args) => {
  const e = numbers(args, 'exclude');
  return e.length > 0 ? { exclude: e } : {};
};

// ---------------------------------------------------------------------------
// Nodes.

function relationNode(
  id: string,
  card: string,
  relation: RelationSpec,
  label: string,
  role: GraphNode['role'] = 'result',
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
    nameKey: `relationNode.${relation.kind}`,
    relation,
  };
}

function rewriteNode(
  id: string,
  card: string,
  expr: ExprSpec,
  label: string,
): GraphNode {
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
    label,
    nameKey: 'relationNode.rewrite',
    expr,
  };
}

function graphOf(
  id: string,
  cards: readonly string[],
  nodes: GraphNode[],
): Graph {
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: id,
    cards,
    domain: 'analysis',
    mutate: () => [],
  };
}

// ---------------------------------------------------------------------------
// fn_relation: « Montrer que pour tout x ∈ I, lhs rel rhs ». A «vérifier
// que» rewriting of lhs first when `rewriteGoals` says it (lines), the
// comparison (lines), the conclusion (a pick).

export const RELATION_CARDS = ['rewrite', 'compare', 'conclude'] as const;

function buildRelation(args: Args): Graph {
  const names = namesOf(args, 'expr');
  const lhs = str(args, 'lhs');
  const rhs = str(args, 'rhs');
  const rel = relArg(args);
  const on = interval(args);
  const knownWrong = slips(args, 'knownWrong');
  const left = readsIn(lhs, names, 'fn_relation');
  const right = readsIn(rhs, names, 'fn_relation');
  const v = holdsOn(left, rel, right, on, exclusions(args));
  if (v.kind === 'false') {
    throw new EngineError(
      `fn_relation: ${lhs} ${rel} ${rhs} is false at x = ${v.x}`,
    );
  }
  if (v.kind === 'undetermined') {
    throw new EngineError(
      `fn_relation: the engine cannot confirm ${lhs} ${rel} ${rhs} (${v.reason})`,
    );
  }
  const common = { ...(names && { names }), ...exclusions(args) };
  for (const w of knownWrong) {
    const ast = readsIn(w.expr, names, 'fn_relation knownWrong');
    if (relationContent.equalOn(ast, left, on, common) !== 'no') {
      throw new EngineError(
        `fn_relation: the known wrong ${w.expr} is not wrong`,
      );
    }
  }
  const spec: ClaimSpec = {
    kind: 'claim',
    lhs,
    rel,
    rhs,
    on,
    ...(args.given === true && { given: true }),
    knownWrong,
    ...common,
  };
  const nodes: GraphNode[] = [];
  const goals = strs(args, 'rewriteGoals');
  if (goals.length > 0) {
    const ref = names ? substituteNames(lhs, names) ?? lhs : lhs;
    for (const g of goals) {
      if (
        relationContent.equalOn(
          readsIn(g, names, 'fn_relation rewriteGoals'),
          left,
          on,
          common,
        ) !== 'yes'
      ) {
        throw new EngineError(
          `fn_relation: the rewritten goal ${g} is not ${lhs} on the interval`,
        );
      }
    }
    // «Vérifier que …»: the goal is known, its calculation comes first (D99).
    nodes.push(
      rewriteNode(
        'relation_rewrite',
        'rewrite',
        {
          variable: 'x',
          ref,
          goals,
          knownWrong,
          given: true,
          ...exclusions(args),
        },
        lineLatex(lhs),
      ),
    );
  }
  nodes.push(
    relationNode('relation', 'compare', spec, lineLatex(`${lhs}${rel}${rhs}`)),
  );
  return graphOf('fn_relation', RELATION_CARDS, nodes);
}

// ---------------------------------------------------------------------------
// fn_equiv: an inequation solved by a chain of ⇔ (the sign of f′, the
// position of two curves): a sentence card before it, the chain (lines), the
// conclusion (a pick).

export const EQUIV_CARDS = ['rewrite', 'solve', 'conclude'] as const;

function buildEquiv(args: Args): Graph {
  const names = namesOf(args, 'expr');
  const start = str(args, 'start');
  const goals = strs(args, 'goals');
  const on = interval(args);
  if (goals.length === 0) {
    throw new EngineError('fn_equiv needs goals');
  }
  const common = { ...(names && { names }), ...exclusions(args) };
  const startChain = relationContent.chainOf(start, common);
  for (const g of goals) {
    const v = sameTruthSet(
      startChain,
      relationContent.chainOf(g, common),
      on,
      exclusions(args),
    );
    if (v.kind !== 'same') {
      throw new EngineError(
        `fn_equiv: the goal ${g} does not have the solutions of ${start} (${v.kind})`,
      );
    }
  }
  const spec: EquivSpec = { kind: 'equiv', start, goals, on, ...common };
  return graphOf('fn_equiv', EQUIV_CARDS, [
    relationNode('equiv', 'solve', spec, lineLatex(start)),
  ]);
}

// ---------------------------------------------------------------------------
// fn_encadrement: α the one zero of g on [a, b]; the theorem (a pick), the
// signs of g at the bounds (lines on numbers), the encadrement (a line), and
// an optional closing pick (the other solutions: −α and α for an odd f).

export const ENCADREMENT_CARDS = ['tvi', 'signs', 'frame', 'conclude'] as const;

function buildEncadrement(args: Args): Graph {
  const g = str(args, 'g');
  const names = namesOf(args, 'g');
  const iv = numbers(args, 'interval');
  if (iv.length !== 2) {
    throw new EngineError('fn_encadrement needs interval [a, b]');
  }
  const ab: readonly [number, number] = [iv[0]!, iv[1]!];
  const amplitude = fractionOf(args, 'amplitude');
  const common = { ...(names && { names }) };
  const alpha: AlphaSpec = {
    kind: 'alpha',
    g,
    interval: ab,
    amplitude,
    ...common,
  };
  // α exists and is unique on [a, b] (one sign change, no undefined point).
  relationContent.rootOf(alpha);
  let bounds: [string, string] | undefined;
  const printed = args.printed;
  if (printed !== undefined) {
    if (typeof printed !== 'string') {
      throw new EngineError('fn_encadrement: printed must be a line');
    }
    const v = judgeRelationLine(alpha, [], printed);
    if (v.kind !== 'accepted' || !v.final) {
      throw new EngineError(
        `fn_encadrement: the printed ${printed} does not hold α with the amplitude (${v.kind})`,
      );
    }
    const st = splitLine(printed)!.statements[0]!;
    const nums = st.sides.filter(s => !s.includes('α'));
    const lo = st.rels[0] === '<' || st.rels[0] === '≤' ? nums[0]! : nums[1]!;
    const hi = lo === nums[0] ? nums[1]! : nums[0]!;
    bounds = [lo, hi];
  }
  const signs: SignsSpec = {
    kind: 'signs',
    g,
    interval: ab,
    ...(bounds && { bounds }),
    ...common,
  };
  return graphOf('fn_encadrement', ENCADREMENT_CARDS, [
    relationNode(
      'signs',
      'signs',
      signs,
      lineLatex(names ? `${Object.keys(names)[0]}(x)` : g),
      // A step on the way: α's encadrement is the question's result.
      'part',
    ),
    relationNode('alpha', 'frame', alpha, '\\alpha'),
  ]);
}

// ---------------------------------------------------------------------------

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template = (
  id: string,
  cardKeys: readonly string[],
  build: (args: Args) => Graph,
  printedKey: string,
): Template => ({
  id,
  cardKeys,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let graph = CACHE.get(key);
    if (!graph) {
      const built = build(args);
      // The function's definition is printed in the statement: piece chips.
      const p = args[printedKey];
      graph = typeof p === 'string' ? { ...built, printed: [p] } : built;
      CACHE.set(key, graph);
    }
    return graph;
  },
});

export const RELATION_TEMPLATE_IDS = [
  'fn_relation',
  'fn_equiv',
  'fn_encadrement',
] as const;

registerTemplate(
  template('fn_relation', RELATION_CARDS, buildRelation, 'expr'),
);
registerTemplate(template('fn_equiv', EQUIV_CARDS, buildEquiv, 'expr'));
registerTemplate(
  template('fn_encadrement', ENCADREMENT_CARDS, buildEncadrement, 'g'),
);
