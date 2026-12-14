/**
 * Complex templates (pack J, docs/content/PACK_J_PLAN.md (c) J1 and J2):
 * `cx_lines`, a question written as complex lines, one step per card:
 * a value in algebraic form, a modulus, an argument modulo 2π, an
 * exponential or trigonometric form, a verified identity in z, the roots of
 * an equation and its solution set. Each step is a `ComplexSpec`
 * (src/method/complexLine.ts), judged by `judgeComplexLine`.
 *
 * Cards: `idea` (a pick), `step1` … `step6` (the lines), `conclude` (a
 * pick). Cards with no node are picks.
 *
 * Every argument is checked by the engine when the graph is built
 * (`checkComplexSpec`): the ref reads and has a value, each goal equals it
 * and is in the step's form, each known wrong value is wrong, each solution
 * of an equation step satisfies its equation. A content mistake throws
 * (EngineError) and cannot reach a student.
 */
import { c, near, type C } from '../engine/complex';
import { evalC, parseComplex } from '../engine/complexExpr';
import { EngineError, type Fraction } from '../engine/rational';
import {
  checkComplexSpec,
  complexRefValues,
  complexReveal,
  equationProblem,
  equationRoots,
  type ComplexForm,
  type ComplexLetter,
  type ComplexSpec,
} from './complexLine';
import type { Graph, GraphNode } from './graph';
import { registerTemplate, type Args, type Template } from './templates';

const SPEC = { reds: 0, blacks: 0, k: 0, j: 0 };
const NO_VALUE: Fraction = [0, 1];

export const COMPLEX_CARDS = [
  'idea',
  'step1',
  'step2',
  'step3',
  'step4',
  'step5',
  'step6',
  'conclude',
] as const;

const FORMS: readonly ComplexForm[] = ['algebraic', 'exponential', 'trig', 'real', 'imaginary', 'any'];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function stringList(v: unknown, what: string): string[] | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string' && x.trim() !== '')) {
    throw new EngineError(`cx_lines: ${what} must be a list of texts`);
  }
  return v as string[];
}

function namesArg(v: unknown): Record<string, string> | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (!isRecord(v) || !Object.values(v).every(x => typeof x === 'string')) {
    throw new EngineError('cx_lines: names must map a name to a text');
  }
  return v as Record<string, string>;
}

function lettersArg(v: unknown): ComplexLetter[] | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('cx_lines: letters must be a list');
  }
  return v.map(l => {
    if (!isRecord(l) || typeof l.name !== 'string' || (l.kind !== 'complex' && l.kind !== 'real')) {
      throw new EngineError('cx_lines: a letter is {name, kind: complex | real}');
    }
    const on = l.on;
    if (on !== undefined && !(Array.isArray(on) && on.length === 2 && on.every(x => typeof x === 'number'))) {
      throw new EngineError(`cx_lines: the interval of ${l.name} must be [lo, hi]`);
    }
    const exclude = stringList(l.exclude, `the excluded values of ${l.name}`);
    return {
      name: l.name,
      kind: l.kind,
      ...(on !== undefined && { on: on as [number, number] }),
      ...(exclude && { exclude }),
    };
  });
}

/** The solutions satisfy the step's equation (`equation: "z^2+9=0"`, both sides read in z). */
function checkSolutions(spec: ComplexSpec, equation: string | undefined, where: string): void {
  if (!spec.solutions) {
    return;
  }
  if (!equation) {
    throw new EngineError(`${where}: solutions need their equation`);
  }
  const sides = equation.split('=');
  if (sides.length !== 2) {
    throw new EngineError(`${where}: ${equation} is not one equation`);
  }
  const letter = spec.letters?.find(l => l.kind === 'complex')?.name ?? 'z';
  const names = [letter, ...Object.keys(spec.names ?? {})];
  const [l, r] = sides.map(s => parseComplex(s, { names })) as [
    ReturnType<typeof parseComplex>,
    ReturnType<typeof parseComplex>,
  ];
  if (!l.ok || !r.ok) {
    throw new EngineError(`${where}: ${equation} does not read`);
  }
  const constants: Record<string, C> = {};
  for (const [k, text] of Object.entries(spec.names ?? {})) {
    const p = parseComplex(text, { names: Object.keys(constants) });
    if (!p.ok) {
      throw new EngineError(`${where}: the name ${k} does not read`);
    }
    constants[k] = evalC(p.ast, constants);
  }
  for (const s of spec.solutions) {
    const p = parseComplex(s, { names: Object.keys(constants) });
    if (!p.ok) {
      throw new EngineError(`${where}: the solution ${s} does not read`);
    }
    const z = evalC(p.ast, constants);
    const scope = { ...constants, [letter]: z };
    if (!near(evalC(l.ast, scope), evalC(r.ast, scope), 1e-9)) {
      throw new EngineError(`${where}: ${s} is not a solution of ${equation}`);
    }
  }
}

function stepSpec(raw: unknown, shared: Args, k: number): ComplexSpec {
  const where = `cx_lines step${k}`;
  if (!isRecord(raw) || typeof raw.ref !== 'string') {
    throw new EngineError(`${where}: a step is {ref, …}`);
  }
  const form = raw.form;
  if (form !== undefined && !FORMS.includes(form as ComplexForm)) {
    throw new EngineError(`${where}: unknown form ${String(form)}`);
  }
  const names = { ...(namesArg(shared.names) ?? {}), ...(namesArg(raw.names) ?? {}) };
  const letters = lettersArg(raw.letters ?? shared.letters);
  const goals = stringList(raw.goals, 'goals');
  const solutions = stringList(raw.solutions, 'solutions');
  const knownWrong = raw.knownWrong;
  if (
    knownWrong !== undefined &&
    !(Array.isArray(knownWrong) && knownWrong.every(w => isRecord(w) && typeof w.expr === 'string' && typeof w.id === 'string'))
  ) {
    throw new EngineError(`${where}: knownWrong is a list of {expr, id}`);
  }
  const spec: ComplexSpec = {
    ref: raw.ref,
    ...(Object.keys(names).length > 0 && { names }),
    ...(letters && { letters }),
    ...(form !== undefined && { form: form as ComplexForm }),
    ...(goals && { goals }),
    ...(raw.angle === true && { angle: true }),
    ...(raw.given === true && { given: true }),
    ...(solutions && { solutions }),
    ...(knownWrong !== undefined && { knownWrong: knownWrong as { expr: string; id: string }[] }),
  };
  const errors = checkComplexSpec(spec);
  if (errors.length > 0) {
    throw new EngineError(`${where}: ${errors.join('; ')}`);
  }
  const ref = complexRefValues(spec);
  if (!ref || !ref.some(v => Number.isFinite(v.re) && Number.isFinite(v.im))) {
    throw new EngineError(`${where}: the ref ${spec.ref} has no value`);
  }
  checkSolutions(spec, typeof raw.equation === 'string' ? raw.equation : undefined, where);
  return spec;
}

function buildLines(args: Args): Graph {
  const steps = args.steps;
  if (!Array.isArray(steps) || steps.length === 0 || steps.length > 6) {
    throw new EngineError('cx_lines: steps must be a list of 1 to 6 steps');
  }
  const nodes: GraphNode[] = steps.map((raw, i) => {
    const spec = stepSpec(raw, args, i + 1);
    const label = isRecord(raw) && typeof raw.label === 'string' ? raw.label : complexReveal({ ref: spec.ref, ...(spec.names && { names: spec.names }), ...(spec.letters && { letters: spec.letters }) });
    return {
      id: `cx${i + 1}`,
      planCard: `step${i + 1}`,
      role: 'result',
      unit: 'ratio',
      value: NO_VALUE,
      forms: [],
      bareOk: false,
      inputs: [],
      shape: { kind: 'product', of: [] },
      main: true,
      label,
      nameKey: 'complexNode.value',
      complex: spec,
    };
  });
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'cx_lines',
    cards: COMPLEX_CARDS.filter(
      k => k === 'idea' || k === 'conclude' || nodes.some(n => n.planCard === k),
    ),
    domain: 'analysis',
    mutate: () => [],
  };
}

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

// ---------------------------------------------------------------------------
// cx_equation (pack J2, tpl.complex_equation)

/**
 * An equation in ℂ, on its cards:
 * - road `formula` (degree 2): `delta` (Δ = b² − 4ac, in algebraic form),
 *   `sqrt` (δ with δ² = Δ: « δ = 1 + 5i » or « Δ = (1 + 5i)² »), `roots`
 *   (z₁, z₂ by the formula, or S = {…});
 * - road `chain` (any degree ≤ 6, or a degree 2 by its canonical form): one
 *   card `solve`, a ⟺ chain ending on « z = … ou z = … », root lines, or S.
 * Args: `equation` « L = R » in `letter` (default z), `coefficients` [a, b, c]
 * for the formula road (checked against the equation), `solutions` (checked:
 * exactly the engine's roots), `deltaGoal`, `sqrtGoal`, `names`, and
 * `knownWrong` per card ({ delta, sqrt, roots }).
 */
export const EQUATION_CARDS = ['idea', 'delta', 'sqrt', 'roots', 'solve', 'conclude'] as const;

const ROOT_LABELS = ['z_1', 'z_2', 'z_3', 'z_0', "z'", "z''"];

function wrongList(v: unknown, where: string): { expr: string; id: string }[] | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (!(Array.isArray(v) && v.every(w => isRecord(w) && typeof w.expr === 'string' && typeof w.id === 'string'))) {
    throw new EngineError(`${where}: knownWrong is a list of {expr, id}`);
  }
  return v as { expr: string; id: string }[];
}

function checked(spec: ComplexSpec, where: string): ComplexSpec {
  const errors = checkComplexSpec(spec);
  if (errors.length > 0) {
    throw new EngineError(`${where}: ${errors.join('; ')}`);
  }
  const ref = complexRefValues(spec);
  if (!ref || !ref.some(v => Number.isFinite(v.re) && Number.isFinite(v.im))) {
    throw new EngineError(`${where}: the ref ${spec.ref} has no value`);
  }
  return spec;
}

const lineNode = (id: string, card: string, spec: ComplexSpec, label: string): GraphNode => ({
  id,
  planCard: card,
  role: 'result',
  unit: 'ratio',
  value: NO_VALUE,
  forms: [],
  bareOk: false,
  inputs: [],
  shape: { kind: 'product', of: [] },
  main: true,
  label,
  nameKey: 'complexNode.value',
  complex: spec,
});

function constantOf(text: string, names: Record<string, string>, where: string): C {
  const scope: Record<string, C> = {};
  for (const [k, t] of Object.entries(names)) {
    const p = parseComplex(t, { names: Object.keys(scope) });
    if (!p.ok) {
      throw new EngineError(`${where}: the name ${k} does not read`);
    }
    scope[k] = evalC(p.ast, scope);
  }
  const p = parseComplex(text, { names: Object.keys(scope) });
  if (!p.ok) {
    throw new EngineError(`${where}: ${text} does not read`);
  }
  return evalC(p.ast, scope);
}

function buildEquation(args: Args): Graph {
  const where = 'cx_equation';
  const equation = args.equation;
  if (typeof equation !== 'string' || equation.split('=').length !== 2) {
    throw new EngineError(`${where}: equation must be one « L = R »`);
  }
  const letter = typeof args.letter === 'string' ? args.letter : 'z';
  const names = namesArg(args.names) ?? {};
  const solutions = stringList(args.solutions, 'solutions');
  if (!solutions || solutions.length === 0) {
    throw new EngineError(`${where}: solutions are needed`);
  }
  // A real parameter (θ in (E_θ)), sampled on its interval.
  const params = lettersArg(args.params) ?? [];
  if (params.some(l => l.kind !== 'real')) {
    throw new EngineError(`${where}: a parameter is real`);
  }
  const letters: ComplexLetter[] = [{ name: letter, kind: 'complex' }, ...params];
  const base: ComplexSpec = {
    ref: solutions[0]!,
    letters,
    ...(Object.keys(names).length > 0 && { names }),
    equation,
    solutions,
  };
  // The solutions are exactly the engine's roots.
  const problem = equationProblem(base);
  if (problem) {
    throw new EngineError(`${where}: ${problem}`);
  }
  const roots = equationRoots(base) ?? [];
  const wrong = isRecord(args.knownWrong) ? args.knownWrong : {};
  const road = args.road === 'chain' ? 'chain' : 'formula';
  const nodes: GraphNode[] = [];
  if (road === 'formula') {
    const co = stringList(args.coefficients, 'coefficients');
    if (!co || co.length !== 3) {
      throw new EngineError(`${where}: the formula road needs coefficients [a, b, c]`);
    }
    const [a, b, cc] = co as [string, string, string];
    // a z² + b z + c is the equation's polynomial: same roots, same degree.
    if (params.length > 0) {
      throw new EngineError(`${where}: a parameter takes the chain road`);
    }
    const own = equationRoots({ ...base, equation: `(${a})${letter}^2+(${b})${letter}+(${cc})=0` });
    if (!own || !sameRoots(own, roots)) {
      throw new EngineError(`${where}: the coefficients do not give ${equation}`);
    }
    const deltaText = `(${b})^2-4(${a})(${cc})`;
    const deltaGoal = typeof args.deltaGoal === 'string' ? args.deltaGoal : undefined;
    const sqrtGoal = typeof args.sqrtGoal === 'string' ? args.sqrtGoal : undefined;
    const dWrong = wrongList(wrong.delta, `${where} delta`);
    nodes.push(
      lineNode(
        'cxdelta',
        'delta',
        checked(
          {
            ref: deltaText,
            ...(Object.keys(names).length > 0 && { names }),
            form: 'algebraic',
            ...(deltaGoal && { goals: [deltaGoal] }),
            label: ['\u0394'],
            ...(dWrong && { knownWrong: dWrong }),
          },
          `${where} delta`,
        ),
        '\\Delta',
      ),
    );
    const delta = constantOf(deltaText, names, where);
    if (sqrtGoal) {
      const s = constantOf(sqrtGoal, names, where);
      if (!near(c(s.re * s.re - s.im * s.im, 2 * s.re * s.im), delta, 1e-9)) {
        throw new EngineError(`${where}: (${sqrtGoal})² is not Δ`);
      }
    }
    const sWrong = wrongList(wrong.sqrt, `${where} sqrt`);
    nodes.push(
      lineNode(
        'cxsqrt',
        'sqrt',
        checked(
          {
            ref: deltaText,
            ...(Object.keys(names).length > 0 && { names }),
            sqrtOf: deltaText,
            label: ['\u03B4', '\u0394'],
            ...(sWrong && { knownWrong: sWrong }),
          },
          `${where} sqrt`,
        ),
        '\\delta^2 = \\Delta',
      ),
    );
    const rWrong = wrongList(wrong.roots, `${where} roots`);
    nodes.push(
      lineNode(
        'cxroots',
        'roots',
        checked(
          {
            ...base,
            form: 'algebraic',
            label: [...ROOT_LABELS, letter],
            ...(rWrong && { knownWrong: rWrong }),
          },
          `${where} roots`,
        ),
        'S',
      ),
    );
  } else {
    const rWrong = wrongList(wrong.roots, `${where} solve`);
    nodes.push(
      lineNode(
        'cxsolve',
        'solve',
        checked(
          { ...base, form: 'algebraic', label: ROOT_LABELS, ...(rWrong && { knownWrong: rWrong }) },
          `${where} solve`,
        ),
        'S',
      ),
    );
  }
  return {
    spec: SPEC,
    order: 'unordered',
    nodes,
    template: 'cx_equation',
    cards: EQUATION_CARDS.filter(
      k => k === 'idea' || k === 'conclude' || nodes.some(n => n.planCard === k),
    ),
    domain: 'analysis',
    mutate: () => [],
  };
}

const sameRoots = (a: readonly C[], b: readonly C[]): boolean =>
  a.length === b.length && a.every(x => b.some(y => near(x, y, 1e-7)));

export const COMPLEX_TEMPLATE_IDS = ['cx_lines', 'cx_equation'] as const;

registerTemplate(template('cx_lines', COMPLEX_CARDS, buildLines));
registerTemplate(template('cx_equation', EQUATION_CARDS, buildEquation));
