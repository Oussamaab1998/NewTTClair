/**
 * Function-analysis templates (docs/exercises/EX4_ANALYSIS.md, Partie A):
 * parity, a limit and its interpretation, a derivative, the variation table,
 * the curve. The function is an argument written in x (`expr`, the safe
 * parser's syntax), so a similar question is another function. Steps
 * written with x are `expr` nodes (src/method/exprLine.ts): each of his
 * lines must equal the one before it at every sample point. Steps answered
 * by a sentence card (the domain, the conclusion, the interpretation, the
 * table) have no node: their card is a pick.
 *
 * Every argument is checked by the engine when the graph is built, so a
 * content mistake cannot reach a student: the parity claim (f(−x) against
 * ±f(x) by samples), the rewritten forms against f, the limit against f far
 * out, the derivative against the numeric derivative, f at the top point.
 *
 * Domain code, like the urn, tree and numbered-ball templates.
 */
import { toRational } from '../engine/analysis';
import { constantPoint } from '../engine/constantPoint';
import { exactValue } from '../engine/exactValue';
import {
  evaluateExact,
  evaluateReal,
  parseExpression,
  type Node,
} from '../engine/expression';
import { EngineError, frac, type Fraction } from '../engine/rational';
import { ratToString, sameRat } from '../engine/rationalFormat';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode, RawMutation } from './graph';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];
const unique = (xs: string[]): string[] => [...new Set(xs)];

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
  if (
    !Array.isArray(v) ||
    !v.every(x => typeof x === 'number' && Number.isFinite(x))
  ) {
    throw new EngineError(`template argument ${key} must be numbers`);
  }
  return v as number[];
}

/** `exclude` for an ExprSpec: the points near which samples are skipped. */
const exclusions = (args: Args): { exclude?: number[] } => {
  const e = numbers(args, 'exclude');
  return e.length > 0 ? { exclude: e } : {};
};

/** The printed function's name (`f`), when the content gives one. */
function nameArg(args: Args): string | undefined {
  const name = args.name;
  if (name === undefined) {
    return undefined;
  }
  if (typeof name !== 'string' || !/^[fghuvk\u03C6\u03C8]$/.test(name)) {
    throw new EngineError(
      'template argument name must be one letter: f, g, h, k, u, v, \u03C6 or \u03C8',
    );
  }
  return name;
}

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

function ast(expr: string): Node {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`expression does not read: ${expr}`);
  }
  return p.ast;
}

const at = (n: Node, x: number): number => evaluateReal(n, { x });

/** f with x replaced by (−x), as the student writes it. */
export const negated = (expr: string): string =>
  expr.replace(/(?<![A-Za-z])x(?![A-Za-z])/g, '(-x)');

/**
 * A number line's exact value (its forms are number lines); a form with e or
 * ln is exact where src/engine/exactValue.ts reaches (ln 1 = 0, e⁰ = 1).
 */
function exactOf(expr: string): Fraction | null {
  const plain = parseExpression(expr, { variables: [], constants: [] });
  if (plain.ok) {
    return evaluateExact(plain.ast) ?? exactValue(plain.ast);
  }
  const p = parseExpression(expr, { variables: [], constants: ['e'] });
  return p.ok ? exactValue(p.ast) : null;
}

function checkForms(forms: readonly string[], value: Fraction, what: string) {
  for (const f of forms) {
    const v = exactOf(f);
    if (!v || !sameRat(v, value)) {
      throw new EngineError(`${what}: ${f} is not ${value[0]}/${value[1]}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Nodes.

function exprNode(
  id: string,
  card: string,
  role: GraphNode['role'],
  expr: ExprSpec,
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
    expr,
  };
}

function valueNode(
  id: string,
  card: string,
  value: Fraction,
  forms: string[],
  o: { proof?: boolean; bareOk?: boolean; label: string },
): GraphNode {
  return {
    id,
    planCard: card,
    role: 'result',
    unit: 'ratio',
    value,
    forms,
    bareOk: o.bareOk === true,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    ...(o.proof === true && { proof: true }),
    label: o.label,
  };
}

function graphOf(
  id: string,
  cards: readonly string[],
  nodes: GraphNode[],
  roads: readonly RawMutation[] = [],
): Graph {
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: id,
    cards,
    domain: 'analysis',
    mutate: (nd: GraphNode) => roads.filter(r => r.nodeId === nd.id),
  };
}

// ---------------------------------------------------------------------------
// fn_parity: the domain is symmetric (a pick), f(−x) written down to ±f(x)
// (lines), the conclusion (a pick).

function buildParity(args: Args): Graph {
  const expr = str(args, 'expr');
  const parity = args.parity === 'odd' ? 'odd' : 'even';
  const opposite = `-(${expr})`;
  const spec: ExprSpec = {
    variable: 'x',
    ref: negated(expr),
    goals: unique([parity === 'even' ? expr : opposite, ...strs(args, 'goals')]),
    goalNames:
      parity === 'even' ? ['f(x)', 'g(x)', 'h(x)'] : ['-f(x)', '-g(x)', '-h(x)'],
    knownWrong: [
      // The other parity's form: f(−x) = −f(x) for an even f, and back.
      { expr: parity === 'even' ? opposite : expr, id: 'odd_for_even' },
      ...slips(args, 'knownWrong'),
    ],
    // f(x) is known before he writes: f(−x) = f(x) alone proves nothing.
    given: true,
  };
  if (!equalsRef(spec, spec.goals[0]!)) {
    throw new EngineError(`fn_parity: f(-x) is not ${spec.goals[0]}`);
  }
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`fn_parity: the goal ${g} is not f(-x)`);
    }
  }
  return graphOf('fn_parity', ['domain', 'rewrite', 'conclude'], [
    exprNode('parity_line', 'rewrite', 'result', spec, 'f(-x)'),
  ]);
}

// ---------------------------------------------------------------------------
// fn_limit: f rewritten in a form whose limit reads (lines), the limit as a
// number line (`0/(0+1)`), its interpretation (a pick).

function buildLimit(args: Args): Graph {
  const expr = str(args, 'expr');
  const limit = fractionArg(args, 'limit');
  const goals = strs(args, 'goals');
  const limitForms = strs(args, 'limitForms');
  const name = nameArg(args) ?? 'f';
  if (goals.length === 0 || limitForms.length === 0) {
    throw new EngineError('fn_limit needs goals and limitForms');
  }
  const spec: ExprSpec = {
    variable: 'x',
    ref: expr,
    goals,
    goalNames: [],
    knownWrong: slips(args, 'knownWrong'),
  };
  for (const g of goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`fn_limit: the form ${g} is not f`);
    }
  }
  const far = at(ast(expr), args.toward === '-inf' ? -40 : 40);
  if (Math.abs(far - limit[0] / limit[1]) > 1e-6) {
    throw new EngineError(`fn_limit: f does not tend to ${limit[0]}/${limit[1]}`);
  }
  checkForms(limitForms, limit, 'fn_limit');
  const roads: RawMutation[] = slips(args, 'limitSlips').map(x => ({
    id: x.id,
    nodeId: 'limit',
    expr: x.expr,
  }));
  return graphOf(
    'fn_limit',
    ['rewrite', 'limit', 'interpret'],
    [
      // Read back with the printed name (`lim g`); f when none is given.
      exprNode('limit_form', 'rewrite', 'part', spec, `${name}(x)`),
      valueNode('limit', 'limit', limit, limitForms, {
        proof: true,
        label: `\\lim ${name}`,
      }),
    ],
    roads,
  );
}

// ---------------------------------------------------------------------------
// fn_derivative: the rule (a pick), the derivative of the denominator
// (lines), f′ written down to the « Montrer que » form (lines).

function derivativeAt(n: Node, x: number): number {
  const h = 1e-5;
  return (at(n, x + h) - at(n, x - h)) / (2 * h);
}

function buildDerivative(args: Args): Graph {
  const expr = str(args, 'expr');
  const target = str(args, 'target');
  const inner = str(args, 'inner');
  const innerOf = str(args, 'innerOf');
  const f = ast(expr);
  const t = ast(target);
  // `exclude`: the points (a pole of f) near which no check is made.
  const skip = exclusions(args);
  const points = [-2, -0.7, 0, 0.4, 1.3].filter(
    x => !(skip.exclude ?? []).some(e => Math.abs(x - e) < 1e-3),
  );
  for (const x of points) {
    const d = derivativeAt(f, x);
    if (Math.abs(d - at(t, x)) > 1e-5 * Math.max(1, Math.abs(d))) {
      throw new EngineError(`fn_derivative: the target is not f' at ${x}`);
    }
    const di = derivativeAt(ast(innerOf), x);
    if (Math.abs(di - at(ast(inner), x)) > 1e-5 * Math.max(1, Math.abs(di))) {
      throw new EngineError(`fn_derivative: ${inner} is not (${innerOf})'`);
    }
  }
  const innerSpec: ExprSpec = {
    variable: 'x',
    ref: inner,
    goals: [inner, ...strs(args, 'innerGoals')],
    knownWrong: slips(args, 'innerWrong'),
    ...skip,
  };
  const spec: ExprSpec = {
    variable: 'x',
    ref: target,
    goals: unique([target, ...strs(args, 'goals')]),
    goalNames: ["f'(x)"],
    knownWrong: slips(args, 'knownWrong'),
    // The « Montrer que » form: the derivative's calculation comes first
    // (a « Calculer » similar question asks for it too, as on the copy).
    given: true,
    ...skip,
  };
  return graphOf('fn_derivative', ['rule', 'inner', 'derive'], [
    exprNode('inner_d', 'inner', 'part', innerSpec, "v'(x)"),
    exprNode('deriv', 'derive', 'result', spec, "f'(x)"),
  ]);
}

// ---------------------------------------------------------------------------
// fn_variation / fn_sketch: the value at the top point is the one line; the
// sign of f′, the ends, the table, the symmetry and the asymptote are picks.

/**
 * The top point's value line; none when the content gives no `top` (a
 * monotone function: the cards sign, ends and table are picks).
 */
function topNode(
  args: Args,
  card: string,
): { node: GraphNode | null; roads: RawMutation[] } {
  if (args.top === undefined) {
    return { node: null, roads: [] };
  }
  const expr = str(args, 'expr');
  // `at`: a number, or a constant with π (`"pi/6"`), printed π/6.
  const point =
    typeof args.at === 'string' ? constantPoint(args.at) : null;
  if (typeof args.at === 'string' && !point) {
    throw new EngineError('template argument at must be a number or a constant ("pi/6")');
  }
  const x0 = point ? point.value : typeof args.at === 'number' ? args.at : 0;
  const x0Text = point ? point.text : String(x0);
  const top = fractionArg(args, 'top');
  const topForms = strs(args, 'topForms');
  if (Math.abs(at(ast(expr), x0) - top[0] / top[1]) > 1e-9) {
    throw new EngineError(`the top value is not f(${x0})`);
  }
  checkForms(topForms, top, 'top');
  return {
    node: valueNode('top', card, top, unique([...topForms]), {
      bareOk: true,
      // Read back with the printed name (`g(0) = 0`); f when none is given.
      label: `${nameArg(args) ?? 'f'}(${x0Text})`,
    }),
    roads: slips(args, 'topSlips').map(x => ({
      id: x.id,
      nodeId: 'top',
      expr: x.expr,
    })),
  };
}

function buildVariation(args: Args): Graph {
  const { node, roads } = topNode(args, 'top');
  return graphOf(
    'fn_variation',
    ['sign', 'top', 'ends', 'table'],
    node ? [node] : [],
    roads,
  );
}

function buildSketch(args: Args): Graph {
  const { node, roads } = topNode(args, 'top');
  return graphOf(
    'fn_sketch',
    ['symmetry', 'asymptote', 'top'],
    node ? [node] : [],
    roads,
  );
}

// ---------------------------------------------------------------------------
// fn_rewrite: « Vérifier que f(x) = … »: the idea (a pick), f written down to
// the printed form (lines, the calculation first: the form is known, D99),
// the conclusion (a pick).

export const REWRITE_CARDS = ['idea', 'rewrite', 'conclude'] as const;

function buildRewrite(args: Args): Graph {
  const ref = typeof args.ref === 'string' ? str(args, 'ref') : str(args, 'expr');
  const target = str(args, 'target');
  const name = nameArg(args);
  const spec: ExprSpec = {
    variable: 'x',
    ref,
    goals: unique([target, ...strs(args, 'goals')]),
    knownWrong: slips(args, 'knownWrong'),
    // The form is printed: written alone it is a copy of the question.
    given: true,
    ...exclusions(args),
  };
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`fn_rewrite: ${g} is not ${ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`fn_rewrite: the known wrong ${w.expr} is not wrong`);
    }
  }
  // Named by a formula, his line on the way is read back «f(x) = …».
  const { label, ...node } = exprNode(
    'rewrite_line',
    'rewrite',
    'result',
    spec,
    name ? `${name}(x)` : '',
  );
  const graph = graphOf('fn_rewrite', REWRITE_CARDS, [
    {
      ...node,
      ...(name !== undefined && label !== undefined && { label }),
      nameKey: 'relationNode.rewrite',
    },
  ]);
  // « Vérifier que f(x) = … » prints both: piece chips of each.
  return { ...graph, printed: unique([ref, target]) };
}

// ---------------------------------------------------------------------------
// fn_tangent: the tangent at the point of abscissa a: f′(a) (a value line),
// an optional pick (« T est parallèle à Δ »), f(a) (a value line), then
// y = f′(a)(x − a) + f(a) written with the numbers down to the printed
// equation (a line with x; « T : y = » stays on the paper skeleton, a line
// with y reads nothing), an optional closing pick.

export const TANGENT_CARDS = [
  'slope',
  'parallel',
  'value',
  'line',
  'conclude',
] as const;

/** The exact value of an expression in x at the rational point a (ln 1 = 0, e⁰ = 1). */
function exactAt(n: Node, a: number, what: string): Fraction {
  const q = frac(Math.round(a * 1e6), 1e6);
  // Past the identities (√3 sin 0, cos(π/3)): the value read as a real, as
  // a value line reads it (lineChain.ts realValue), a small fraction or none.
  const r = at(n, a);
  const v =
    exactValue(n, { x: q }) ??
    (Number.isFinite(r)
      ? toRational(r, { maxDen: 1000, tol: 1e-11 * Math.max(1, Math.abs(r)) })
      : null);
  if (!v) {
    throw new EngineError(
      `fn_tangent: ${what} at ${a} is not a rational the engine can confirm`,
    );
  }
  return v;
}

function buildTangent(args: Args): Graph {
  const expr = str(args, 'expr');
  const deriv = str(args, 'deriv');
  const target = str(args, 'target');
  const name = nameArg(args) ?? 'f';
  if (typeof args.at !== 'number' || !Number.isFinite(args.at)) {
    throw new EngineError('template argument at must be a number');
  }
  const a = args.at;
  const f = ast(expr);
  const d = ast(deriv);
  // `deriv` is f′: against the numeric derivative near a and at a few points.
  const skip = exclusions(args).exclude ?? [];
  for (const x of [a, a - 0.5, a + 0.5, a + 1.3, -0.7, 2]) {
    if (skip.some(e => Math.abs(x - e) < 1e-3)) {
      continue;
    }
    const want = derivativeAt(f, x);
    const got = at(d, x);
    if (!Number.isFinite(want) || !Number.isFinite(got)) {
      continue;
    }
    if (Math.abs(want - got) > 1e-5 * Math.max(1, Math.abs(want))) {
      throw new EngineError(`fn_tangent: ${deriv} is not f' at ${x}`);
    }
  }
  // `slopeExact`: f′(a) when it is not a fraction (2√3), as an exact
  // expression with no x, checked against f′(a); the slope step is then a
  // line read by samples, like the equation.
  const slopeExact =
    typeof args.slopeExact === 'string' ? str(args, 'slopeExact') : null;
  if (slopeExact !== null) {
    const want = at(d, a);
    const got = at(ast(slopeExact), 0);
    if (
      !Number.isFinite(got) ||
      Math.abs(want - got) > 1e-9 * Math.max(1, Math.abs(want))
    ) {
      throw new EngineError(`fn_tangent: ${slopeExact} is not ${name}'(${a})`);
    }
  }
  const slope = slopeExact === null ? exactAt(d, a, `${name}'`) : null;
  const value = exactAt(f, a, name);
  const slopeForms = strs(args, 'slopeForms');
  const valueForms = strs(args, 'valueForms');
  if (slope) {
    checkForms(slopeForms, slope, 'fn_tangent slopeForms');
  }
  checkForms(valueForms, value, 'fn_tangent valueForms');
  const num = (q: Fraction): string => `(${ratToString(q)})`;
  const slopeRef = slope ? num(slope) : `(${slopeExact})`;
  const slopeText = slope ? ratToString(slope) : String(slopeExact);
  const ref = `${slopeRef}*(x-(${a}))+${num(value)}`;
  const spec: ExprSpec = {
    variable: 'x',
    ref,
    goals: unique([target, ...strs(args, 'goals')]),
    knownWrong: slips(args, 'knownWrong'),
    // The equation is printed (« Montrer que T a pour équation y = x »), and
    // a « Déterminer » asks for it too: the numbers put in come first.
    given: true,
    ...exclusions(args),
  };
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(
        `fn_tangent: ${g} is not ${slopeText}(x - ${a}) + ${ratToString(value)}`,
      );
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`fn_tangent: the known wrong ${w.expr} is not wrong`);
    }
  }
  const plainOf = (q: Fraction) => ratToString(q);
  const roads: RawMutation[] = [
    ...slips(args, 'slopeSlips').map(x => ({ id: x.id, nodeId: 'slope', expr: x.expr })),
    ...slips(args, 'valueSlips').map(x => ({ id: x.id, nodeId: 'value', expr: x.expr })),
  ];
  const aText = String(a).replace('.', ',');
  return graphOf(
    'fn_tangent',
    TANGENT_CARDS,
    [
      slope
        ? {
            ...valueNode('slope', 'slope', slope, unique([...slopeForms, plainOf(slope)]), {
              bareOk: true,
              label: `${name}'(${aText})`,
            }),
            nameKey: 'tangentNode.slope',
          }
        : {
            ...exprNode(
              'slope',
              'slope',
              'result',
              {
                variable: 'x',
                ref: String(slopeExact),
                goals: unique([String(slopeExact), ...slopeForms]),
                goalNames: [`${name}'(${aText})`],
                knownWrong: [],
              },
              `${name}'(${aText})`,
            ),
            nameKey: 'tangentNode.slope',
          },
      {
        ...valueNode('value', 'value', value, unique([...valueForms, plainOf(value)]), {
          bareOk: true,
          label: `${name}(${aText})`,
        }),
        nameKey: 'tangentNode.value',
      },
      {
        ...exprNode('line', 'line', 'result', spec, 'y'),
        nameKey: 'tangentNode.line',
      },
    ],
    roads,
  );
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
      const built = build(args);
      // The function's definition is printed in every statement of these
      // templates ("Soit f la fonction définie par…"); a target is not
      // always printed ("Calculer f′(x)"), so it is never a chip, unless
      // the template says what its statement prints (fn_rewrite).
      g =
        built.printed === undefined && typeof args.expr === 'string'
          ? { ...built, printed: [args.expr] }
          : built;
      CACHE.set(key, g);
    }
    return g;
  },
});

export const FUNCTION_TEMPLATE_IDS = [
  'fn_parity',
  'fn_limit',
  'fn_derivative',
  'fn_variation',
  'fn_sketch',
  'fn_rewrite',
  'fn_tangent',
] as const;

registerTemplate(
  template('fn_parity', ['domain', 'rewrite', 'conclude'], buildParity),
);
registerTemplate(
  template('fn_limit', ['rewrite', 'limit', 'interpret'], buildLimit),
);
registerTemplate(
  template('fn_derivative', ['rule', 'inner', 'derive'], buildDerivative),
);
registerTemplate(
  template('fn_variation', ['sign', 'top', 'ends', 'table'], buildVariation),
);
registerTemplate(
  template('fn_sketch', ['symmetry', 'asymptote', 'top'], buildSketch),
);
registerTemplate(template('fn_rewrite', REWRITE_CARDS, buildRewrite));
registerTemplate(template('fn_tangent', TANGENT_CARDS, buildTangent));
