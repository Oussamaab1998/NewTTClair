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
import { parseExpression } from '../engine/expression';
import { EngineError, frac, type Fraction } from '../engine/rational';
import {
  holdsOn,
  sameTruthSet,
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
import { interval } from './argInterval';
import { checkCapitalClash, constantsArg, STEP_LETTERS } from './lineLetters';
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

/** A relation as content writes it (`≤` or `<=`). */
function relArg(args: Args, key = 'rel'): Rel {
  const v = normalizeLine(str(args, key).trim());
  if (v === '<' || v === '>' || v === '≤' || v === '≥') {
    return v;
  }
  throw new EngineError(`template argument ${key} must be <, ≤, > or ≥`);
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

/**
 * The real letter of a relation step when it is not x (pack B1, `line.letters`:
 * a ⇔ chain in k, a claim for every t of I), and the exercise's constants (pack
 * B1, `line.relation_const`: x = α with g(α) = 1), as the specs take them.
 */
function letterOpts(args: Args): {
  variable?: string;
  constants?: Readonly<Record<string, number>>;
} {
  const v = args.variable;
  // Pack B2 (`line.capital_letters`): the letter may be a declared capital (X = x²).
  if (v !== undefined && (typeof v !== 'string' || !STEP_LETTERS.includes(v))) {
    throw new EngineError(`template argument variable must be one of ${STEP_LETTERS.join(' ')}`);
  }
  if (typeof v === 'string') {
    checkCapitalClash([v], args, 'template argument variable');
  }
  const cases = constantsArg(args);
  if (cases && cases.length > 1) {
    throw new EngineError('a relation step takes constants with one case');
  }
  return {
    ...(typeof v === 'string' && v !== 'x' && { variable: v }),
    ...(cases && { constants: cases[0]! }),
  };
}

function readsIn(
  expr: string,
  names: Record<string, string> | undefined,
  what: string,
  letters: { variable?: string; constants?: Readonly<Record<string, number>> } = {},
) {
  // A printed name's expression is in x; the step's letter replaces it inside.
  const text = names
    ? substituteNames(expr, names, 'x') ?? ''
    : expr;
  const p = parseExpression(text, {
    variables: [letters.variable ?? 'x', ...Object.keys(letters.constants ?? {})],
  });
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

/**
 * `bound` is the other half of a double inequality (Pack 0 fix 0.3: «a ≤
 * f(x) ≤ b»), only when `lower` is given: one claim per card, as the copy
 * shows each half.
 */
export const RELATION_CARDS = ['rewrite', 'compare', 'bound', 'conclude'] as const;

/** a ≤ u read the other way round: u ≥ a. */
const FLIP: Record<Rel, Rel> = { '<': '>', '>': '<', '≤': '≥', '≥': '≤', '=': '=' };

/** One claim «for every x of I, lhs rel rhs», checked by the engine. */
function confirmClaim(
  left: ReturnType<typeof readsIn>,
  rel: Rel,
  right: ReturnType<typeof readsIn>,
  on: ReturnType<typeof interval>,
  args: Args,
  text: string,
): void {
  const v = holdsOn(left, rel, right, on, { ...exclusions(args), ...letterOpts(args) });
  if (v.kind === 'false') {
    throw new EngineError(`fn_relation: ${text} is false at x = ${v.x}`);
  }
  if (v.kind === 'undetermined') {
    throw new EngineError(
      `fn_relation: the engine cannot confirm ${text} (${v.reason})`,
    );
  }
}

function buildRelation(args: Args): Graph {
  const names = namesOf(args, 'expr');
  const lo = letterOpts(args);
  const lhs = str(args, 'lhs');
  const rhs = str(args, 'rhs');
  const rel = relArg(args);
  const on = interval(args);
  const knownWrong = slips(args, 'knownWrong');
  const left = readsIn(lhs, names, 'fn_relation', lo);
  const right = readsIn(rhs, names, 'fn_relation', lo);
  confirmClaim(left, rel, right, on, args, `${lhs} ${rel} ${rhs}`);
  // A double inequality «lower lowerRel lhs rel rhs»: the lower half.
  const lower = typeof args.lower === 'string' ? str(args, 'lower') : null;
  const lowerRel = lower === null ? null : relArg(args, 'lowerRel');
  if (lower !== null && lowerRel !== null) {
    confirmClaim(
      readsIn(lower, names, 'fn_relation lower', lo),
      lowerRel,
      left,
      on,
      args,
      `${lower} ${lowerRel} ${lhs}`,
    );
  }
  const common = { ...(names && { names }), ...exclusions(args), ...lo };
  for (const w of knownWrong) {
    const ast = readsIn(w.expr, names, 'fn_relation knownWrong', lo);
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
          readsIn(g, names, 'fn_relation rewriteGoals', lo),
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
          // In the step's letter (pack B1), sampled on the claim's interval.
          ...(lo.variable !== undefined && { vars: [{ name: lo.variable, on }] }),
          ...(lo.constants && { constants: [lo.constants] }),
          // f(t) on a line in t, f(x) on a line in x: the printed name put
          // in (owner, 2026-12-17: `f(x) - (x - 1) = 4/(x + 1)` read nothing).
          ...(names && { names }),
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
  if (lower !== null && lowerRel !== null) {
    // The lower half as its own claim, written from lhs: lhs ≥ lower.
    nodes.push(
      relationNode(
        'relation_lower',
        'bound',
        { ...spec, rel: FLIP[lowerRel], rhs: lower },
        lineLatex(`${lower}${lowerRel}${lhs}`),
      ),
    );
  }
  return graphOf(
    'fn_relation',
    lower !== null ? RELATION_CARDS : RELATION_CARDS.filter(c => c !== 'bound'),
    nodes,
  );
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
  const lo = letterOpts(args);
  // Pack B1 (`line.solution_set`): his lines and the goals may be sets.
  const set = args.set === true;
  const common = {
    ...(names && { names }),
    ...exclusions(args),
    ...lo,
    ...(set && { set: true as const }),
  };
  const read = (text: string) => {
    try {
      return relationContent.truthOfContent(text, common);
    } catch {
      throw new EngineError(`fn_equiv: ${text} does not read`);
    }
  };
  const startChain = read(start);
  for (const g of goals) {
    const v = sameTruthSet(
      startChain,
      read(g),
      on,
      { ...exclusions(args), ...lo },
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

const ALPHA = '\u03B1';
/** The root's letters the pad can write, as LaTeX (α by default, β for a second root). */
const GREEK_TEX: Readonly<Record<string, string>> = {
  '\u03B1': '\\alpha',
  '\u03B2': '\\beta',
  '\u03B3': '\\gamma',
  '\u03B4': '\\delta',
  '\u03B8': '\\theta',
  '\u03BB': '\\lambda',
  '\u03BC': '\\mu',
  '\u03C9': '\\omega',
};

/** `constant`: the root's letter as the paper writes it (`"β"`); α when absent. */
function constantArg(args: Args): string {
  const c = args.constant;
  if (c === undefined) {
    return ALPHA;
  }
  if (typeof c !== 'string' || GREEK_TEX[c] === undefined) {
    throw new EngineError(
      `template argument constant must be one Greek letter (${Object.keys(GREEK_TEX).join(' ')})`,
    );
  }
  return c;
}

function buildEncadrement(args: Args): Graph {
  const g = str(args, 'g');
  const names = namesOf(args, 'g');
  const iv = numbers(args, 'interval');
  if (iv.length !== 2) {
    throw new EngineError('fn_encadrement needs interval [a, b]');
  }
  const ab: readonly [number, number] = [iv[0]!, iv[1]!];
  const amplitude = fractionOf(args, 'amplitude');
  const constant = constantArg(args);
  const common = {
    ...(names && { names }),
    // β (pack B1, Pack 0 item 0.7): the paper's name of the root; α by default.
    ...(constant !== ALPHA && { constant }),
  };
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
    const nums = st.sides.filter(s => !s.includes(constant));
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
    relationNode('alpha', 'frame', alpha, GREEK_TEX[constant] ?? '\\alpha'),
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
