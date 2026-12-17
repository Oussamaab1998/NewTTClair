/**
 * Trigonometry templates (pack F, docs/content/PACK_F_PLAN.md):
 *
 * - `trig_exact` (`tpl.trig`): an exact value written down to a form with no
 *   cos, sin or tan (cos(π/12) = (√6 + √2)/4, sin 2a = −24/25, a formula
 *   applied), on the exact calculator with sin, cos, tan and π. With
 *   `angle`, the paper's angle a («a ∈ ]π/2, π[ et sin a = 3/5») is a
 *   constant of the lines, computed by the engine; `sign` adds the sign
 *   claim the formula needs («cos a < 0»), checked by the engine.
 * - `trig_solve` (`tpl.trig`): cos u = a, sin u = a, tan u = a, or
 *   cos u = cos v (sin, tan), u and v affine in x, or an «ou» of them
 *   (`cos(x)=0|cos(x)=1`, after a produit nul): the families in ℝ, then
 *   the points of an interval (src/method/trigLine.ts, `kind: 'solve'`).
 * - `angle_measure` (`line.angle`): a measure of an angle with π, the
 *   principal one by default, of a number (29π/3) or of a pair of the
 *   exercise's vectors ((w, u), (−u, 2v)) by Chasles
 *   (src/method/trigLine.ts, `kind: 'angle'`).
 * - `trig_circle` (`comp.TrigCircle`, pack F2): points placed on the
 *   circle by their principal measures (A image of 47π/6), each on a
 *   graduation; with `measures`, the principal measure of each point is a
 *   line first (`angle_measure`); with `check`, the engine checks each point
 *   has that sine or cosine (the points of ordinate 1/2); `idea: false`
 *   drops the idea card (three measures: a plan has at most 5 cards)
 *   (src/method/circleLine.ts).
 *
 * Every argument is checked by the engine (src/engine/trig.ts) when the
 * graph is built: a content mistake throws (EngineError) and the exercise
 * does not load.
 */
import { evaluateReal, parseExpression } from '../engine/expression';
import * as Q from '../engine/rational';
import { EngineError, type Fraction } from '../engine/rational';
import {
  angleFromRatio,
  angleOf,
  directionsOf,
  numberOf,
  piText,
  pointsIn,
  principal,
  readEquation,
  sameFamilies,
  trigValue,
  simplify,
  solveEquation,
  vectorAngle,
  type Family,
  type PiInterval,
  type TrigFn,
} from '../engine/trig';
import { TrigCirclePropsSchema } from '../components/trig/trigCircleSchema';
import { encodePlacement, tickOf, type CirclePoint } from '../engine/trigCircle';
import { equalsRef, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { lineLatex } from './lineChain';
import { linkHolds, relationContent, type NumbersSpec } from './relationLine';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';
import type { AngleSpec, SolveSpec } from './trigLine';

const NO_VALUE: Fraction = [0, 1];
const unique = (xs: string[]): string[] => [...new Set(xs)];
const HAS_TRIG = /(?<![A-Za-z])(sin|cos|tan)\(/;

function trigNode(
  id: string,
  card: string,
  label: string,
  nameKey: string,
  trig: AngleSpec | SolveSpec,
): GraphNode {
  return {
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
    nameKey,
    trig,
  };
}

// ---------------------------------------------------------------------------
// trig_exact.

/**
 * `compute2`, `compute3`: the paper's other values of the same question
 * («Calculer cos a et tan a»), from `more: [{ ref, target, label? }]`.
 */
export const TRIG_EXACT_CARDS = ['idea', 'sign', 'compute', 'compute2', 'compute3', 'conclude'] as const;

const FNS: readonly TrigFn[] = ['cos', 'sin', 'tan'];

/**
 * `angle: { letter: "a", fn: "sin", value: "3/5", from: "pi/2", to: "pi" }`:
 * the one angle of the open arc with that ratio, as the lines' constant.
 */
/** Pack F2 (F2.3): a bound written in degrees («0°», «90°») as radians. */
const boundOf = (t: string): ReturnType<typeof angleOf> => {
  const deg = /^\s*(-?\d+(?:[.,]\d+)?)\s*°\s*$/.exec(t);
  return deg ? angleOf(`${deg[1]!.replace(',', '.')}*pi/180`) : angleOf(t);
};

/**
 * Pack F2 (F2.3): the paper's named numbers (`constants: { "s": "sin(pi/10)" }`),
 * each a letter read as its value in the lines.
 */
function namedConstants(args: Args): Record<string, number> {
  const c = args.constants;
  if (c === undefined) {
    return {};
  }
  if (c === null || typeof c !== 'object' || Array.isArray(c)) {
    throw new EngineError('trig_exact: constants must be { letter: number }');
  }
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(c as Record<string, unknown>)) {
    const p = typeof v === 'string' ? parseExpression(v, { variables: [] }) : null;
    if (!/^[a-zα-ω]$/.test(k) || k === 'e' || !p?.ok) {
      throw new EngineError(`trig_exact: constant ${k} must be a letter and a number`);
    }
    out[k] = evaluateReal(p.ast);
  }
  return out;
}

function angleArg(args: Args): Record<string, number> | null {
  const named = namedConstants(args);
  const v = args.angle;
  if (v === undefined) {
    return Object.keys(named).length > 0 ? named : null;
  }
  const o = (v ?? {}) as Record<string, unknown>;
  const letter = o.letter ?? 'a';
  const fn = o.fn;
  if (
    typeof letter !== 'string' ||
    !/^[a-zα-ω]$/.test(letter) ||
    letter === 'e' ||
    !FNS.includes(fn as TrigFn) ||
    typeof o.value !== 'string' ||
    typeof o.from !== 'string' ||
    typeof o.to !== 'string'
  ) {
    throw new EngineError(
      'trig_exact: angle must be { letter, fn: "cos" | "sin" | "tan", value, from, to }',
    );
  }
  const a = angleFromRatio(fn as TrigFn, numberOf(o.value), {
    from: boundOf(o.from),
    to: boundOf(o.to),
  });
  return { ...named, [letter]: a };
}

/**
 * The sign the formula needs («cos a < 0»), checked true for the paper's
 * angle. On the board it is a pick card (the reason, «car a ∈ ]π/2, π[»):
 * the engine only refuses content whose right option is false.
 */
function checkSign(claim: string, constants: Record<string, number>): void {
  const spec: NumbersSpec = { kind: 'numbers', claim, constants };
  let chain: ReturnType<typeof relationContent.claimSides>;
  try {
    chain = relationContent.claimSides(spec);
  } catch {
    throw new EngineError(`trig_exact: the sign ${claim} is not a claim between numbers`);
  }
  chain.rels.forEach((rel, i) => {
    if (linkHolds(chain.sides[i]!, rel, chain.sides[i + 1]!, constants) !== true) {
      throw new EngineError(`trig_exact: the sign ${claim} is not true`);
    }
  });
}

/** One exact value of a trig_exact question, checked by the engine. */
function exactSpec(
  args: Args,
  where: string,
  constants: Record<string, number> | null,
): ExprSpec {
  const ref = str(args, 'ref');
  // Pack F2 (F2.3): x is allowed when it is the paper's angle (1ère: «x un angle aigu»).
  if (/(?<![A-Za-z])x(?![A-Za-z])/.test(ref) && constants?.x === undefined) {
    throw new EngineError(`trig_exact${where}: ${ref} has an x (an identity is trig_identity)`);
  }
  const goals = unique([
    ...(typeof args.target === 'string' ? [args.target] : []),
    ...strs(args, 'goals'),
  ]);
  if (goals.length === 0) {
    throw new EngineError(`trig_exact${where} needs a target (or goals)`);
  }
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ...(constants && { constants: [constants] }),
    ref,
    goals,
    goalNames: [],
    knownWrong: slips(args, 'knownWrong'),
    ...(args.given === true && { given: true }),
  };
  const letters = Object.keys(constants ?? {});
  for (const g of goals) {
    // An exact value is reached when no cos, sin or tan is left (unless the
    // paper's form keeps one: `keepTrig`), and no letter of the angle.
    if (args.keepTrig !== true && HAS_TRIG.test(g)) {
      throw new EngineError(`trig_exact${where}: the final form ${g} still has a cos, sin or tan`);
    }
    if (letters.some(l => new RegExp(`(?<![A-Za-z])${l}(?![A-Za-z])`).test(g))) {
      throw new EngineError(`trig_exact${where}: the final form ${g} still has the angle's letter`);
    }
    let ok = false;
    try {
      ok = equalsRef(spec, g);
    } catch {
      ok = false;
    }
    if (!ok) {
      throw new EngineError(`trig_exact${where}: the final form ${g} is not ${ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`trig_exact${where}: the known wrong ${w.expr} is not wrong`);
    }
  }
  return spec;
}

function buildExact(args: Args): Graph {
  const constants = angleArg(args);
  const spec = exactSpec(args, '', constants);
  const hasSign = typeof args.sign === 'string';
  if (hasSign) {
    if (!constants) {
      throw new EngineError('trig_exact: a sign needs the angle');
    }
    checkSign(args.sign as string, constants);
  }
  const labelOf = (a: Args, ref: string) => (typeof a.label === 'string' ? a.label : lineLatex(ref));
  const nodes: GraphNode[] = [
    { ...exprNode('value', 'compute', 'result', spec, labelOf(args, spec.ref)), nameKey: 'trigNode.value' },
  ];
  const more = args.more === undefined ? [] : args.more;
  if (!Array.isArray(more) || more.length > 2) {
    throw new EngineError('trig_exact: more is a list of at most 2 values { ref, target, label? }');
  }
  more.forEach((m, i) => {
    const a = (m ?? {}) as Args;
    const s = exactSpec(a, `.more[${i}]`, constants);
    const card = `compute${i + 2}`;
    nodes.push({ ...exprNode(`value${i + 2}`, card, 'result', s, labelOf(a, s.ref)), nameKey: 'trigNode.value' });
  });
  const used = new Set(nodes.map(n => n.planCard));
  return graphOf(
    'trig_exact',
    TRIG_EXACT_CARDS.filter(
      c => (c === 'sign' ? hasSign : c.startsWith('compute') ? used.has(c) : true),
    ),
    nodes,
  );
}

// ---------------------------------------------------------------------------
// trig_solve.

export const TRIG_SOLVE_CARDS = ['reduce', 'solve', 'interval', 'conclude'] as const;

/** `on: { from: "0", to: "pi", closed: [true, false] }` (closed at both ends by default). */
function intervalArg(args: Args): PiInterval | null {
  const v = args.on;
  if (v === undefined) {
    return null;
  }
  const o = (v ?? {}) as Record<string, unknown>;
  const closed = o.closed ?? [true, true];
  if (
    typeof o.from !== 'string' ||
    typeof o.to !== 'string' ||
    !Array.isArray(closed) ||
    closed.length !== 2 ||
    !closed.every(c => typeof c === 'boolean')
  ) {
    throw new EngineError('trig_solve: on must be { from, to, closed?: [boolean, boolean] }');
  }
  const from = angleOf(o.from);
  const to = angleOf(o.to);
  if (Q.compare(from, to) >= 0) {
    throw new EngineError('trig_solve: the interval must go up');
  }
  return { from, to, closed: [closed[0] as boolean, closed[1] as boolean] };
}

/** The content's families `[{ base: "pi/6", period: "2*pi" }]`. */
function familiesArg(v: unknown): Family[] {
  if (!Array.isArray(v)) {
    throw new EngineError('trig_solve: expect.families must be a list of { base, period }');
  }
  return v.map(x => {
    const o = (x ?? {}) as Record<string, unknown>;
    if (typeof o.base !== 'string' || typeof o.period !== 'string') {
      throw new EngineError('trig_solve: a family is { base, period }');
    }
    return { base: angleOf(o.base), period: angleOf(o.period) };
  });
}

function buildSolve(args: Args): Graph {
  const equation = str(args, 'equation').replace(/\s+/g, '');
  // «cos x = 0 ou cos x = 1» (a produit nul): `cos(x)=0|cos(x)=1`, the union.
  const families = simplify(equation.split('|').flatMap(e => solveEquation(readEquation(e))));
  const on = intervalArg(args);
  const inR = args.inR !== false;
  if (!inR && !on) {
    throw new EngineError('trig_solve: inR: false needs an interval');
  }
  const points = on ? pointsIn(families, on) : null;
  // The content's own answer is the engine's.
  const expect = (args.expect ?? {}) as Record<string, unknown>;
  if (expect.families !== undefined && !sameFamilies(familiesArg(expect.families), families)) {
    throw new EngineError(`trig_solve: expect.families is not the solution set of ${equation}`);
  }
  if (expect.points !== undefined) {
    if (!points || !Array.isArray(expect.points)) {
      throw new EngineError('trig_solve: expect.points needs an interval and a list');
    }
    const want = (expect.points as unknown[]).map(p => {
      if (typeof p !== 'string') {
        throw new EngineError('trig_solve: a point is a string');
      }
      return angleOf(p);
    });
    want.sort(Q.compare);
    if (want.length !== points.length || !want.every((p, i) => Q.equals(p, points[i]!))) {
      throw new EngineError(`trig_solve: expect.points is not the solutions of ${equation} on the interval`);
    }
  }
  const label = equation.split('|').map(lineLatex).join(' \\text{ ou } ');
  const nodes: GraphNode[] = [];
  if (inR) {
    nodes.push(
      trigNode('families', 'solve', label, 'trigNode.families', {
        kind: 'solve',
        equation,
        families,
      }),
    );
  }
  if (on && points) {
    nodes.push(
      trigNode('points', 'interval', label, 'trigNode.points', {
        kind: 'solve',
        equation,
        families,
        on,
        points,
      }),
    );
  }
  const cards = TRIG_SOLVE_CARDS.filter(
    c => (c !== 'solve' || inR) && (c !== 'interval' || on),
  );
  return graphOf('trig_solve', cards, nodes);
}

// ---------------------------------------------------------------------------
// angle_measure.

export const ANGLE_CARDS = ['idea', 'measure', 'conclude'] as const;

const PAIR = /^\((-?)(\d*)([a-z]),(-?)(\d*)([a-z])\)$/;

function buildAngle(args: Args): Graph {
  const of = str(args, 'of').replace(/\s+/g, '');
  const given = args.angles;
  let dirs: Record<string, Fraction> | undefined;
  if (given !== undefined) {
    if (
      given === null ||
      typeof given !== 'object' ||
      Array.isArray(given) ||
      !Object.values(given).every(v => typeof v === 'string')
    ) {
      throw new EngineError('angle_measure: angles must be { "(u,v)": "pi/3", … }');
    }
    dirs = directionsOf(given as Record<string, string>);
  }
  const pair = PAIR.exec(of);
  let value: Fraction;
  let target: string;
  if (pair) {
    if (!dirs) {
      throw new EngineError(`angle_measure: ${of} needs the given angles`);
    }
    const coef = (sign: string, n: string) => (sign === '-' ? -1 : 1) * (n === '' ? 1 : Number(n));
    value = vectorAngle(
      dirs,
      { coef: coef(pair[1]!, pair[2]!), name: pair[3]! },
      { coef: coef(pair[4]!, pair[5]!), name: pair[6]! },
    );
    target = of;
  } else {
    const p = parseExpression(of, { variables: [] });
    if (!p.ok) {
      throw new EngineError(`angle_measure: ${of} does not read`);
    }
    value = angleOf(of);
    target = piText(value);
  }
  const modulo = args.modulo ?? 2;
  if (modulo !== 2 && modulo !== 1) {
    throw new EngineError('angle_measure: modulo is 2 (for 2π) or 1 (for π)');
  }
  const isPrincipal = args.principal !== false;
  if (typeof args.expect === 'string') {
    const want = angleOf(args.expect);
    const ok = isPrincipal && modulo === 2
      ? Q.equals(want, principal(value))
      : congruentTo(want, value, modulo);
    if (!ok) {
      throw new EngineError(`angle_measure: expect ${args.expect} is not the measure of ${of}`);
    }
  }
  const spec: AngleSpec = {
    kind: 'angle',
    target,
    value,
    principal: isPrincipal,
    modulus: Q.frac(modulo),
    ...(dirs && { dirs }),
    // Pack F2: the asked pair and the given pairs, as chips (at most three).
    ...(dirs && {
      pairs: unique([...(pair ? [of] : []), ...Object.keys(given as Record<string, string>).map(k => k.replace(/\s+/g, ''))]).slice(0, 3),
    }),
  };
  return graphOf('angle_measure', ANGLE_CARDS, [
    trigNode('angle', 'measure', lineLatex(of.replace(/pi/g, 'π')), 'trigNode.angle', spec),
  ]);
}

// ---------------------------------------------------------------------------
// trig_circle (pack F2, comp.TrigCircle).

export const CIRCLE_CARDS = ['idea', 'measure', 'measure2', 'measure3', 'place', 'conclude'] as const;
const MEASURE_CARDS = ['measure', 'measure2', 'measure3'] as const;

function buildCircle(args: Args): Graph {
  const raw = args.points;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 6) {
    throw new EngineError('trig_circle: points must be 1 to 6 { name?, angle }');
  }
  const pts = raw.map((x, i) => {
    if (x === null || typeof x !== 'object' || typeof (x as Args).angle !== 'string') {
      throw new EngineError(`trig_circle: points[${i}] needs an angle`);
    }
    const o = x as Args;
    return { name: typeof o.name === 'string' ? o.name : null, angle: o.angle as string };
  });
  const named = pts.filter(x => x.name !== null).length;
  if (named !== 0 && named !== pts.length) {
    throw new EngineError('trig_circle: name every point or none');
  }
  const division = args.division ?? 12;
  const placement: CirclePoint[] = pts.map(x => ({ name: x.name, at: principal(angleOf(x.angle)) }));
  const parsed = TrigCirclePropsSchema.safeParse({
    division,
    ...(named > 0 && { names: pts.map(x => x.name) }),
    maxPoints: typeof args.maxPoints === 'number' ? args.maxPoints : pts.length,
    target: encodePlacement(placement),
  });
  if (!parsed.success) {
    throw new EngineError(`trig_circle: ${parsed.error.issues.map(i => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  }
  const { target, division: div, names: nm, maxPoints } = parsed.data;
  const board = { division: div, maxPoints, ...(nm && { names: nm }) };
  for (const [i, x] of placement.entries()) {
    if (tickOf(x.at, board.division as 4 | 6 | 12) === null) {
      throw new EngineError(`trig_circle: points[${i}] is not on a graduation of π/${board.division}`);
    }
  }
  if (named === 0 && placement.some((x, i) => placement.findIndex(y => Q.equals(y.at, x.at)) !== i)) {
    throw new EngineError('trig_circle: the same point twice');
  }
  const check = args.check as Args | undefined;
  if (check !== undefined) {
    const fn = check.fn;
    if ((fn !== 'sin' && fn !== 'cos') || typeof check.value !== 'string') {
      throw new EngineError('trig_circle: check is { fn: "sin" | "cos", value }');
    }
    const want = numberOf(check.value);
    for (const [i, x] of placement.entries()) {
      if (Math.abs(trigValue(fn, x.at) - want) > 1e-12) {
        throw new EngineError(`trig_circle: points[${i}] does not have ${fn} = ${check.value}`);
      }
    }
  }
  const nodes: GraphNode[] = [];
  if (args.measures === true) {
    if (pts.length > MEASURE_CARDS.length) {
      throw new EngineError('trig_circle: measures for at most 3 points');
    }
    for (const [i, x] of pts.entries()) {
      const card = MEASURE_CARDS[i]!;
      const n = buildAngle({ of: x.angle }).nodes[0]!;
      nodes.push({ ...n, id: card, planCard: card });
    }
  }
  nodes.push({
    id: 'circle',
    planCard: 'place',
    role: 'result',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: '',
    nameKey: 'trigNode.circle',
    circle: { board, target: target! },
  });
  const used = new Set(nodes.map(n => n.planCard));
  // A plan has at most 5 cards: with three measures, `idea: false` lets the
  // first measure line lead (3s-gp-tr-3 1).
  const withIdea = args.idea !== false;
  const cards = CIRCLE_CARDS.filter(c => (c === 'idea' ? withIdea : c === 'conclude' || used.has(c)));
  if (cards.length > 5) {
    throw new EngineError('trig_circle: more than 5 cards (three measures need idea: false)');
  }
  return graphOf('trig_circle', cards, nodes);
}

function congruentTo(a: Fraction, b: Fraction, modulo: number): boolean {
  const d = Q.div(Q.sub(a, b), Q.frac(modulo));
  return d[1] === 1;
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
      g = build(args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const TRIG_TEMPLATE_IDS = ['trig_exact', 'trig_solve', 'angle_measure', 'trig_circle', 'trig_identity'] as const;

// ---------------------------------------------------------------------------
// trig_identity (pack F2, F2.3).

/** `reason`: an optional pick (the rule used); `compute`, `compute2`: identities. */
export const TRIG_IDENTITY_CARDS = ['reason', 'compute', 'compute2'] as const;

/**
 * An identity in the angle x (or θ) on an interval: «1 + tan²x = 1/cos²x»
 * for x in ]0°, 90°[. `ref` the side the paper starts from, `goals` its other
 * side as printed (given: the goal alone is a copy), `on` the interval
 * (bounds in radians or in degrees, «0°»), `letter` x or θ, `reason: true`
 * keeps a pick card before the lines, `more` one other identity. The lines
 * are sampled on the interval, as fn_rewrite's are; the engine refuses an
 * identity that is not one there.
 */
const piOf = (f: Fraction): number => (f[0] / f[1]) * Math.PI;

function buildIdentity(args: Args): Graph {
  const letter = args.letter ?? 'x';
  if (letter !== 'x' && letter !== '\u03B8') {
    throw new EngineError('trig_identity: letter is x or θ');
  }
  const on = (args.on ?? {}) as Record<string, unknown>;
  if (typeof on.from !== 'string' || typeof on.to !== 'string') {
    throw new EngineError('trig_identity: on is { from, to } (0, pi/2 or 0°, 90°), open');
  }
  const interval = {
    from: piOf(boundOf(on.from)),
    to: piOf(boundOf(on.to)),
    fromOpen: on.fromOpen !== false,
    toOpen: on.toOpen !== false,
  };
  const specOf = (a: Args, where: string): ExprSpec => {
    const ref = str(a, 'ref');
    const goals = strs(a, 'goals');
    if (goals.length === 0) {
      throw new EngineError(`trig_identity${where}: goals are the other side, as printed`);
    }
    const spec: ExprSpec = {
      variable: 'x',
      ref,
      goals,
      knownWrong: slips(a, 'knownWrong'),
      given: true,
      ...(letter === 'x' ? { on: interval } : { vars: [{ name: letter, on: interval }] }),
    };
    for (const g of goals) {
      if (!equalsRef(spec, g)) {
        throw new EngineError(`trig_identity${where}: ${g} is not ${ref} on the interval`);
      }
    }
    for (const w of spec.knownWrong) {
      if (equalsRef(spec, w.expr)) {
        throw new EngineError(`trig_identity${where}: the known wrong ${w.expr} is right`);
      }
    }
    return spec;
  };
  const labelOf = (a: Args, spec: ExprSpec) => (typeof a.label === 'string' ? a.label : lineLatex(`${spec.ref}=${spec.goals[0]!}`));
  const first = specOf(args, '');
  const nodes: GraphNode[] = [{ ...exprNode('identity', 'compute', 'result', first, labelOf(args, first)), nameKey: 'trigNode.value' }];
  if (args.more !== undefined) {
    const m = (args.more ?? {}) as Args;
    const s2 = specOf(m, '.more');
    nodes.push({ ...exprNode('identity2', 'compute2', 'result', s2, labelOf(m, s2)), nameKey: 'trigNode.value' });
  }
  const g = graphOf('trig_identity', TRIG_IDENTITY_CARDS.filter(c => c !== 'reason' || args.reason === true).filter(c => c === 'reason' || nodes.some(n => n.planCard === c)), nodes);
  return g;
}

registerTemplate(template('trig_exact', TRIG_EXACT_CARDS, buildExact));
registerTemplate(template('trig_identity', TRIG_IDENTITY_CARDS, buildIdentity));
registerTemplate(template('trig_solve', TRIG_SOLVE_CARDS, buildSolve));
registerTemplate(template('angle_measure', ANGLE_CARDS, buildAngle));
registerTemplate(template('trig_circle', CIRCLE_CARDS, buildCircle));
