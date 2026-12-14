/**
 * Pack D «integrals» (docs/content/D_PACK_PLAN.md):
 *
 * - `int_value` (`line.integral`): a primitive (up to a constant), then the
 *   value «F(b) − F(a) = … = v» as an exact line with F a printed name; with
 *   `param` (λ, k, n) the value is a line in that letter; with `area` and
 *   `unit` the area in cm².
 * - `int_steps`: linearity and Chasles between named integrals (I + J =
 *   π/2), the integrand rewritten, a claim between numbers with the names.
 * - `int_parts` (`tpl.ipp`): u′, v, the boundary term [u v]ₐᵇ, the rest
 *   ∫ u′v, the value.
 * - `int_bounds` (`tpl.integral_bounds`): positivity, an encadrement by the
 *   bounds of the integrand, the mean value.
 * - `int_function` (`tpl.integral_function`): F(x) = ∫ from u(x) to v(x)
 *   of f(t) dt, its derivative, its values, functions built on it.
 *
 * Every value is computed twice (the primitive differentiated, and the
 * quadrature: src/engine/integral.ts) and every content text is checked
 * against it when the graph is built: a content mistake throws.
 */
import { parseExpression, type Node } from '../engine/expression';
import {
  boundFunction,
  checkIntegral,
  checkParts,
  holdsOnSegment,
  innerPoints,
  integralOf,
  valueAt,
} from '../engine/integral';
import { EngineError } from '../engine/rational';
import type { Interval } from '../engine/relation';
import { equalsRef, sampleRange, type ExprSpec } from './exprLine';
import type { Graph, GraphNode } from './graph';
import { INTEGRAL_NAMES, expandIntegrals } from './integralLine';
import { lineLatex } from './lineChain';
import { LINE_LETTERS, type LineLetter } from './lineLetters';
import { substituteNames } from './lineSides';
import { answerNode, cachedTemplate, intervalOf, numberOfText, usedCards } from './packCArgs';
import { regionNode, regionOf } from './templatesArea';
import { registerTemplate, templateOf, type Args } from './templates';
import { exprNode, graphOf, slips, str, strs } from './templatesFunction';

type Scope = Record<string, number>;

const unique = (xs: string[]): string[] => [...new Set(xs)];
const NO_CTX = { inputs: {} };

const close = (a: number, b: number, tol: number): boolean =>
  Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** A letter replaced by a text, as the student writes it (t → x for a printed name). */
const putIn = (expr: string, letter: string, text: string): string =>
  expr.replace(new RegExp(`(?<![A-Za-z])${letter}(?![A-Za-z])`, 'g'), `(${text})`);

function letterOf(args: Args, key: string, fallback: string): string {
  const v = args[key] ?? fallback;
  if (typeof v !== 'string' || !LINE_LETTERS.includes(v)) {
    throw new EngineError(`template argument ${key} must be one of ${LINE_LETTERS.join(' ')}`);
  }
  return v;
}

function astIn(text: unknown, vars: readonly string[], what: string): Node {
  if (typeof text !== 'string' && typeof text !== 'number') {
    throw new EngineError(`${what} must be an expression`);
  }
  const p = parseExpression(String(text), { variables: [...vars] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${String(text)} does not read`);
  }
  return p.ast;
}

/** The checked name of an integral (I, J, K, L), or null when it has none the pad can write. */
function integralName(args: Args): string | null {
  const v = args.name;
  return typeof v === 'string' && INTEGRAL_NAMES.includes(v) ? v : null;
}

// ---------------------------------------------------------------------------
// The setting every integral template shares: the letter, the parameter, the
// bounds, the scopes where everything is checked.

interface Setting {
  /** The integration letter (x, t). */
  v: string;
  /** A parameter of the bounds or of f (λ, k, n), or null. */
  param: LineLetter | null;
  /** Its values where every check is made ({} with no parameter). */
  scopes: Scope[];
  a: Node;
  b: Node;
  aText: string;
  bText: string;
  /** The bounds' values in a scope. */
  bounds: (s: Scope) => [number, number];
}

function paramOf(args: Args): LineLetter | null {
  const p = args.param;
  if (p === undefined) {
    return null;
  }
  const o = (typeof p === 'string' ? { name: p } : p) as Record<string, unknown>;
  const name = letterOf(o, 'name', '');
  if (o.whole !== undefined) {
    const w = o.whole as Record<string, unknown>;
    const min = typeof w.min === 'number' ? w.min : 0;
    const max = typeof w.max === 'number' ? w.max : min + 10;
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
      throw new EngineError('param.whole needs whole min ≤ max');
    }
    return { name, whole: { min, max } };
  }
  return o.on === undefined ? { name } : { name, on: intervalOf(o.on, {}, 'param.on') };
}

function scopesOf(param: LineLetter | null): Scope[] {
  if (!param) {
    return [{}];
  }
  if (param.whole) {
    const { min, max } = param.whole;
    const n = Math.min(max - min + 1, 9);
    return Array.from({ length: n }, (_, i) => ({ [param.name]: min + i }));
  }
  const [lo, hi] = param.on ? sampleRange(param.on) : [-3, 3];
  return [0.13, 0.31, 0.52, 0.71, 0.9].map(t => ({ [param.name]: lo + (hi - lo) * t }));
}

function settingOf(args: Args): Setting {
  const v = letterOf(args, 'variable', 'x');
  const param = paramOf(args);
  if (param && param.name === v) {
    throw new EngineError('the parameter must not be the integration letter');
  }
  const pv = param ? [param.name] : [];
  const aText = String(args.from ?? '');
  const bText = String(args.to ?? '');
  const a = astIn(args.from, pv, 'from');
  const b = astIn(args.to, pv, 'to');
  const scopes = scopesOf(param);
  const bounds = (s: Scope): [number, number] => {
    const lo = valueAt(a, s);
    const hi = valueAt(b, s);
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) {
      throw new EngineError(`the bounds ${aText}, ${bText} are not numbers`);
    }
    return [lo, hi];
  };
  scopes.forEach(bounds);
  return { v, param, scopes, a, b, aText, bText, bounds };
}

/** The letters of f: the integration letter, and the parameter. */
const lettersOf = (st: Setting): string[] => [st.v, ...(st.param ? [st.param.name] : [])];

/**
 * ∫ f by its primitive F, in every scope: F′ = f, F(b) − F(a) equal to the
 * quadrature. Gives the values by scope.
 */
function checkedIntegral(st: Setting, f: Node, F: Node, what: string): number[] {
  return st.scopes.map(s => {
    const [lo, hi] = st.bounds(s);
    const c = checkIntegral({ f, F, v: st.v, a: lo, b: hi, scope: s });
    if (!c.ok) {
      throw new EngineError(
        c.why === 'not_primitive'
          ? `${what}: the primitive is not one of f (at ${JSON.stringify(c.at)})`
          : c.why === 'disagree'
          ? `${what}: F(b) − F(a) = ${c.value} but the integral is ${c.numeric}`
          : `${what}: the integral cannot be computed (${c.why})`,
      );
    }
    return c.value;
  });
}

/** A text of the value in the parameter (or a number) equals `values` in every scope. */
function checkValueText(st: Setting, text: unknown, values: readonly number[], what: string): string {
  if (typeof text !== 'string' && typeof text !== 'number') {
    throw new EngineError(`${what}: give the value as text (the engine has ${values[0]})`);
  }
  const t = String(text);
  const ast = astIn(t, st.param ? [st.param.name] : [], what);
  st.scopes.forEach((s, i) => {
    const got = valueAt(ast, s);
    if (!close(got, values[i]!, 1e-9)) {
      throw new EngineError(`${what}: ${t} is not the value (the engine has ${values[i]})`);
    }
  });
  return t;
}

/** The base of a line in the setting's letters: exact with no parameter, else a line in it. */
function lineBase(st: Setting): Pick<ExprSpec, 'variable' | 'exact' | 'vars'> {
  return st.param ? { variable: 'x', vars: [st.param] } : { variable: 'x', exact: true };
}

/** A printed name's expression in x (the paper's t turned to x). */
const inX = (expr: string, v: string): string => (v === 'x' ? expr : putIn(expr, v, 'x'));

/** Every content goal equals the step's ref; every known wrong line differs. */
function checkSpec(spec: ExprSpec, what: string): void {
  for (const g of spec.goals) {
    if (!equalsRef(spec, g)) {
      throw new EngineError(`${what}: the form ${g} is not ${spec.ref}`);
    }
  }
  for (const w of spec.knownWrong) {
    if (equalsRef(spec, w.expr)) {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
}

/** The named integrals of a question: `{ I: {expr, from, to, value?, primitive?} }` → value texts. */
function namedIntegrals(args: Args, key = 'integrals'): Record<string, string> {
  const raw = args[key];
  if (raw === undefined) {
    return {};
  }
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new EngineError(`template argument ${key} must be { I: {expr, from, to} }`);
  }
  const out: Record<string, string> = {};
  for (const [name, def] of Object.entries(raw as Record<string, unknown>)) {
    if (!INTEGRAL_NAMES.includes(name)) {
      throw new EngineError(`${key}: an integral is named ${INTEGRAL_NAMES.join(' ')} (not ${name})`);
    }
    const o = (def ?? {}) as Record<string, unknown>;
    const st = settingOf(o);
    if (st.param) {
      throw new EngineError(`${key}.${name}: a named integral takes no parameter`);
    }
    const f = astIn(o.expr, [st.v], `${key}.${name}.expr`);
    const [lo, hi] = st.bounds({});
    let value =
      o.primitive !== undefined
        ? checkedIntegral(st, f, astIn(o.primitive, [st.v], `${key}.${name}.primitive`), `${key}.${name}`)[0]!
        : integralOf(f, st.v, lo, hi);
    if (!Number.isFinite(value)) {
      throw new EngineError(`${key}.${name}: the integral cannot be computed`);
    }
    if (o.value !== undefined) {
      out[name] = checkValueText(st, o.value, [value], `${key}.${name}.value`);
    } else {
      value = Number(value.toPrecision(17));
      out[name] = String(value);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// int_value.

export const INT_VALUE_CARDS = ['region', 'form', 'primitive', 'value', 'area', 'conclude'] as const;

interface ValueParts {
  st: Setting;
  value: string;
  values: number[];
  nodes: GraphNode[];
}

/**
 * The primitive card (unless `known`) and the value line of one integral,
 * every content text checked. `prefix` names the args (`rest` in int_parts).
 */
function valueParts(args: Args, o: { primitiveCard: string; valueCard: string; ids: [string, string]; label: string; integrals: Record<string, string>; nameLetter: string }): ValueParts {
  const st = settingOf(args);
  const letters = lettersOf(st);
  const fText = str(args, 'expr');
  const FText = str(args, 'primitive');
  const f = astIn(fText, letters, 'expr');
  const F = astIn(FText, letters, 'primitive');
  const values = checkedIntegral(st, f, F, o.label);
  const nodes: GraphNode[] = [];
  if (args.known !== true) {
    // A primitive, up to a constant, on the segment (on ℝ with a parameter in the bounds).
    const on: Interval | undefined =
      args.on !== undefined
        ? intervalOf(args.on, {}, 'on')
        : st.param
        ? undefined
        : (() => {
            const [lo, hi] = st.bounds({});
            return { from: Math.min(lo, hi), to: Math.max(lo, hi), fromOpen: false, toOpen: false };
          })();
    const fUsesParam = st.param !== null && !astFree(fText, letters, st.param.name);
    const spec: ExprSpec = {
      variable: 'x',
      ...(st.v === 'x' && !fUsesParam
        ? on
          ? { on }
          : {}
        : { vars: [{ name: st.v, ...(on && { on }) }, ...(fUsesParam && st.param ? [st.param] : [])] }),
      ref: FText,
      goals: unique([FText, ...strs(args, 'primitiveGoals')]),
      knownWrong: slips(args, 'primitiveWrong'),
      upToConstant: true,
    };
    checkSpec(spec, `${o.label} primitive`);
    nodes.push({
      ...exprNode(o.ids[0], o.primitiveCard, 'result', spec, `${o.nameLetter}(${st.v})`),
      nameKey: 'calcNode.primitive',
    });
  }
  const value = checkValueText(st, args.value, values, `${o.label} value`);
  const spec: ExprSpec = {
    ...lineBase(st),
    ref: value,
    goals: unique([value, ...strs(args, 'forms')]),
    knownWrong: slips(args, 'knownWrong'),
    // F(b) − F(a) written with the primitive's name (the F(□) chip).
    names: { [o.nameLetter]: inX(FText, st.v) },
    integrals: o.integrals,
  };
  checkSpec(spec, `${o.label} value`);
  nodes.push({ ...exprNode(o.ids[1], o.valueCard, 'result', spec, o.label), nameKey: 'integralNode.value' });
  return { st, value, values, nodes };
}

/** Is the letter absent from the expression? */
function astFree(text: string, letters: readonly string[], letter: string): boolean {
  const p = parseExpression(text, { variables: letters.filter(l => l !== letter) });
  return p.ok;
}

const PRIMITIVE_NAMES = ['F', 'G'];

function primitiveName(args: Args, fallback = 'F'): string {
  const v = args.primitiveName ?? fallback;
  if (typeof v !== 'string' || !PRIMITIVE_NAMES.includes(v)) {
    throw new EngineError(`primitiveName must be ${PRIMITIVE_NAMES.join(' or ')}`);
  }
  return v;
}

function buildValue(args: Args): Graph {
  const name = integralName(args);
  const others = namedIntegrals(args);
  const label = typeof args.name === 'string' ? args.name : 'I';
  // Its own name reads as its value too («K = …»), once the engine has it.
  const parts = valueParts(args, {
    primitiveCard: 'primitive',
    valueCard: 'value',
    ids: ['primitive', 'value'],
    label,
    integrals: others,
    nameLetter: primitiveName(args),
  });
  const { st, value, values, nodes } = parts;
  if (name && !st.param) {
    const n = nodes[nodes.length - 1]!;
    nodes[nodes.length - 1] = { ...n, expr: { ...n.expr!, integrals: { ...others, [name]: value } } };
  }
  if (args.area !== undefined) {
    // An area: the integrand is ≥ 0 on the segment, in every scope.
    const f = astIn(str(args, 'expr'), lettersOf(st), 'expr');
    for (const s of st.scopes) {
      const [lo, hi] = st.bounds(s);
      const h = holdsOnSegment({ f, lower: astIn('0', [], 'zero'), v: st.v, a: lo, b: hi, scopes: [s] });
      if (!h.ok || hi < lo) {
        throw new EngineError(`int_value area: the integrand is negative at ${st.v} = ${h.ok ? lo : h.x}`);
      }
    }
    const unit = args.unit as Record<string, unknown> | undefined;
    if (unit?.cm2 !== undefined) {
      const k = numberOfText(String(unit.cm2), {}, 'unit.cm2');
      const areaText = checkValueText(st, args.areaValue, values.map(v => v * k), 'areaValue');
      const spec: ExprSpec = {
        ...lineBase(st),
        ref: areaText,
        goals: unique([areaText, ...strs(args, 'areaForms')]),
        knownWrong: slips(args, 'areaWrong'),
        integrals: { ...others, ...(name && !st.param ? { [name]: value } : {}) },
      };
      checkSpec(spec, 'int_value area');
      nodes.push({ ...exprNode('area', 'area', 'result', spec, '\u{1D49C}'), nameKey: 'integralNode.area' });
    }
  }
  if (args.region !== undefined) {
    // The region first (comp.AreaUnderCurve): the same integrand, top − bottom, on the same segment.
    if (st.param) {
      throw new EngineError('int_value region: a region takes no parameter (mockup C, later)');
    }
    const r = regionOf(args.region, {}, 'int_value region');
    const [lo, hi] = st.bounds({});
    const f = astIn(str(args, 'expr'), [st.v], 'expr');
    if (!close(Math.min(lo, hi), r.a, 1e-12) || !close(Math.max(lo, hi), r.b, 1e-12)) {
      throw new EngineError(`int_value region: its lines are [${r.a}, ${r.b}], the integral's bounds ${lo}, ${hi}`);
    }
    for (const x of innerPoints(r.a, r.b)) {
      const want = r.top(x) - r.bottom(x);
      if (!close(valueAt(f, { [st.v]: x }), want, 1e-9)) {
        throw new EngineError(`int_value region: the integrand is not top − bottom at ${st.v} = ${x}`);
      }
    }
    nodes.unshift(regionNode('region', 'region', r));
  }
  return graphOf('int_value', usedCards(INT_VALUE_CARDS, nodes, ['form', 'conclude']), nodes);
}

// ---------------------------------------------------------------------------
// int_steps: named integrals and the relations between them.

export const INT_STEP_CARDS = ['idea', 'step1', 'step2', 'step3', 'step4', 'step5', 'step6', 'step7', 'step8', 'conclude'] as const;

function buildSteps(args: Args): Graph {
  const integrals = namedIntegrals(args);
  const raw = args.steps;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 8) {
    throw new EngineError('int_steps: steps must be a list of 1 to 8 steps');
  }
  const nodes = (raw as Record<string, unknown>[]).map((s, i): GraphNode => {
    const card = `step${i + 1}`;
    const what = `int_steps ${card}`;
    if (s.kind === 'value') {
      const ref = str(s, 'ref');
      const value = str(s, 'value');
      const want = numberOfText(expandIntegrals(ref, integrals), {}, `${what} ref`);
      const got = numberOfText(value, {}, `${what} value`);
      if (!close(want, got, 1e-9)) {
        throw new EngineError(`${what}: ${ref} is ${want}, not ${value}`);
      }
      const spec: ExprSpec = {
        variable: 'x',
        exact: true,
        ref,
        goals: unique([value, ...strs(s, 'goals')]),
        knownWrong: slips(s, 'knownWrong'),
        integrals,
        ...(s.names !== undefined && { names: s.names as Record<string, string> }),
      };
      checkSpec(spec, what);
      return { ...exprNode(`step${i + 1}`, card, 'result', spec, typeof s.label === 'string' ? s.label : lineLatex(ref)), nameKey: 'integralNode.step' };
    }
    if (s.kind === 'line') {
      const spec: ExprSpec = {
        variable: 'x',
        ref: str(s, 'expr'),
        goals: unique(strs(s, 'goals')),
        knownWrong: slips(s, 'knownWrong'),
        ...(s.on !== undefined && { on: intervalOf(s.on, {}, `${what} on`) }),
        ...(s.given === true && { given: true }),
      };
      if (spec.goals.length === 0) {
        throw new EngineError(`${what}: a line step needs goals`);
      }
      checkSpec(spec, what);
      return { ...exprNode(`step${i + 1}`, card, 'result', spec, lineLatex(spec.ref)), nameKey: 'integralNode.step' };
    }
    if (s.kind === 'claim') {
      return claimNode(`step${i + 1}`, card, str(s, 'claim'), integrals, what);
    }
    throw new EngineError(`${what}: kind must be value, line or claim`);
  });
  return graphOf('int_steps', usedCards(INT_STEP_CARDS, nodes, ['idea', 'conclude']), nodes);
}

/** A claim between numbers with the integrals' names («(ln 2)/3 ≤ J ≤ (ln 2)/2»), checked by num_claim. */
function claimNode(id: string, card: string, claim: string, integrals: Record<string, string>, what: string): GraphNode {
  const t = templateOf('num_claim');
  if (!t) {
    throw new EngineError('num_claim is not registered');
  }
  let n: GraphNode | undefined;
  try {
    n = t.build({ claim: expandIntegrals(claim, integrals) }, NO_CTX).nodes[0];
  } catch (e) {
    throw new EngineError(`${what}: ${(e as Error).message}`);
  }
  if (!n?.relation || n.relation.kind !== 'numbers') {
    throw new EngineError(`${what}: num_claim built no claim`);
  }
  return {
    ...n,
    id,
    planCard: card,
    label: lineLatex(claim),
    nameKey: 'integralNode.bound',
    relation: { ...n.relation, claim, integrals },
  };
}

// ---------------------------------------------------------------------------
// int_parts.

export const INT_PARTS_CARDS = ['choice', 'du', 'v', 'boundary', 'rest', 'result', 'conclude'] as const;

function buildParts(args: Args): Graph {
  const st = settingOf(args);
  const letters = lettersOf(st);
  const uText = str(args, 'u');
  const dvText = str(args, 'dv');
  const duText = str(args, 'du');
  const VText = str(args, 'v');
  const u = astIn(uText, letters, 'u');
  const dv = astIn(dvText, letters, 'dv');
  const du = astIn(duText, letters, 'du');
  const V = astIn(VText, letters, 'v');
  const boundaries: number[] = [];
  const rests: number[] = [];
  const values: number[] = [];
  for (const s of st.scopes) {
    const [lo, hi] = st.bounds(s);
    const c = checkParts({ u, dv, du, V, v: st.v, a: lo, b: hi, scope: s });
    if (!c.ok) {
      throw new EngineError(
        c.why === 'du'
          ? `int_parts: ${duText} is not u′ for u = ${uText}`
          : c.why === 'v'
          ? `int_parts: ${VText} is not a primitive of ${dvText}`
          : `int_parts: the integral cannot be checked (${c.why} ${c.detail ?? ''})`,
      );
    }
    boundaries.push(c.boundary);
    rests.push(c.rest);
    values.push(c.value);
  }
  const name = integralName(args);
  const others = namedIntegrals(args);
  const nodes: GraphNode[] = [];
  const on: Interval | undefined = args.on !== undefined ? intervalOf(args.on, {}, 'on') : undefined;
  const xLine = (ref: string, goals: string[], wrong: string, upToConstant = false): ExprSpec => ({
    variable: 'x',
    ...(st.v === 'x' ? (on ? { on } : {}) : { vars: [{ name: st.v, ...(on && { on }) }] }),
    ref,
    goals: unique(goals),
    knownWrong: slips(args, wrong),
    ...(upToConstant && { upToConstant: true }),
  });
  const duSpec = xLine(duText, [duText, ...strs(args, 'duGoals')], 'duWrong');
  checkSpec(duSpec, 'int_parts du');
  nodes.push({ ...exprNode('du', 'du', 'result', duSpec, `u'(${st.v})`), nameKey: 'integralNode.du' });
  const vSpec = xLine(VText, [VText, ...strs(args, 'vGoals')], 'vWrong', true);
  checkSpec(vSpec, 'int_parts v');
  nodes.push({ ...exprNode('v', 'v', 'result', vSpec, `v(${st.v})`), nameKey: 'integralNode.v' });
  // [u v]ₐᵇ with u and v as printed names: u(b)v(b) − u(a)v(a).
  const names = { u: inX(uText, st.v), v: inX(VText, st.v) };
  const boundary = checkValueText(st, args.boundary, boundaries, 'int_parts boundary');
  const bSpec: ExprSpec = {
    ...lineBase(st),
    ref: boundary,
    goals: unique([boundary, ...strs(args, 'boundaryGoals')]),
    knownWrong: slips(args, 'boundaryWrong'),
    names,
    integrals: others,
  };
  checkSpec(bSpec, 'int_parts boundary');
  nodes.push({ ...exprNode('boundary', 'boundary', 'result', bSpec, '[uv]'), nameKey: 'integralNode.boundary' });
  const rest = args.rest as Record<string, unknown> | undefined;
  if (rest !== undefined) {
    // ∫ u′v by its own primitive G: an int_value value line.
    const r = valueParts(
      { ...rest, from: args.from, to: args.to, ...(args.variable !== undefined && { variable: args.variable }), ...(args.param !== undefined && { param: args.param }), known: true, expr: `(${duText})*(${VText})` },
      { primitiveCard: 'rest', valueCard: 'rest', ids: ['rest_primitive', 'rest'], label: 'rest', integrals: others, nameLetter: 'G' },
    );
    r.values.forEach((x, i) => {
      if (!close(x, rests[i]!, 1e-9)) {
        throw new EngineError(`int_parts rest: ${x} is not the rest ${rests[i]}`);
      }
    });
    nodes.push({ ...r.nodes[r.nodes.length - 1]!, nameKey: 'integralNode.rest' });
  }
  const value = checkValueText(st, args.value, values, 'int_parts value');
  const resSpec: ExprSpec = {
    ...lineBase(st),
    ref: value,
    goals: unique([value, ...strs(args, 'forms')]),
    knownWrong: slips(args, 'knownWrong'),
    integrals: { ...others, ...(name && !st.param ? { [name]: value } : {}) },
  };
  checkSpec(resSpec, 'int_parts value');
  nodes.push({ ...exprNode('result', 'result', 'result', resSpec, typeof args.name === 'string' ? args.name : 'I'), nameKey: 'integralNode.result' });
  return graphOf('int_parts', usedCards(INT_PARTS_CARDS, nodes, ['choice', 'conclude']), nodes);
}

// ---------------------------------------------------------------------------
// int_bounds.

export const INT_BOUNDS_CARDS = ['sign', 'lower', 'upper', 'integrate1', 'integrate2', 'bound', 'mean', 'conclude'] as const;

/** fn_relation's claim node «for every x of [a, b], lhs rel rhs» (and its lower half). */
function relationNodes(o: Args, cards: [string, string?]): GraphNode[] {
  const t = templateOf('fn_relation');
  if (!t) {
    throw new EngineError('fn_relation is not registered');
  }
  const g = t.build(o, NO_CTX);
  const out: GraphNode[] = [];
  const main = g.nodes.find(n => n.id === 'relation');
  const low = g.nodes.find(n => n.id === 'relation_lower');
  if (!main) {
    throw new EngineError('fn_relation built no claim');
  }
  out.push({ ...main, id: cards[0], planCard: cards[0] });
  if (low && cards[1]) {
    out.push({ ...low, id: cards[1], planCard: cards[1] });
  }
  return out;
}

function buildBounds(args: Args): Graph {
  const st = settingOf(args);
  const letters = lettersOf(st);
  const fText = str(args, 'expr');
  const f = astIn(fText, letters, 'expr');
  const ask = args.ask;
  const name = integralName(args);
  const nodes: GraphNode[] = [];
  const picks = ['conclude'];
  const values = st.scopes.map(s => {
    const [lo, hi] = st.bounds(s);
    const v = integralOf(f, st.v, lo, hi, s);
    if (!Number.isFinite(v)) {
      throw new EngineError('int_bounds: the integral cannot be computed');
    }
    return v;
  });
  // A claim on the segment: checked for every scope; a line card only with no parameter.
  const segment = (s: Scope) => {
    const [lo, hi] = st.bounds(s);
    return { from: Math.min(lo, hi), to: Math.max(lo, hi), fromOpen: false, toOpen: false };
  };
  const claim = (lower: Node | null, upper: Node | null, what: string) => {
    for (const s of st.scopes) {
      const [lo, hi] = st.bounds(s);
      const h = holdsOnSegment({ f, lower, upper, v: st.v, a: lo, b: hi, scopes: [s] });
      if (!h.ok) {
        throw new EngineError(`int_bounds ${what}: false at ${st.v} = ${h.x} (${JSON.stringify(h.scope)})`);
      }
    }
  };
  const relArgs = (rel: string, rhs: string): Args => ({
    lhs: inX(fText, st.v),
    rel,
    rhs: inX(rhs, st.v),
    on: segment({}),
  });
  if (ask === 'positivity') {
    const rel = args.rel === '<=' || args.rel === '≤' ? '≤' : '≥';
    claim(rel === '≥' ? astIn('0', [], 'zero') : null, rel === '≤' ? astIn('0', [], 'zero') : null, 'sign');
    values.forEach(v => {
      if (rel === '≥' ? v < -1e-12 : v > 1e-12) {
        throw new EngineError(`int_bounds positivity: the integral is ${v}`);
      }
    });
    if (st.param) {
      picks.push('sign'); // f ≥ 0 for every n, checked here: the sentence is a pick.
    } else {
      nodes.push(...relationNodes(relArgs(rel, '0'), ['sign']));
    }
  } else if (ask === 'order') {
    const lowText = typeof args.lower === 'string' ? args.lower : null;
    const upText = typeof args.upper === 'string' ? args.upper : null;
    if (!lowText && !upText) {
      throw new EngineError('int_bounds order needs lower or upper');
    }
    const low = lowText ? astIn(lowText, letters, 'lower') : null;
    const up = upText ? astIn(upText, letters, 'upper') : null;
    claim(low, up, 'order');
    if (st.param) {
      picks.push('lower', 'upper');
    } else {
      if (lowText) nodes.push(...relationNodes(relArgs('≥', lowText), ['lower']));
      if (upText) nodes.push(...relationNodes(relArgs('≤', upText), ['upper']));
    }
    // The integrals of the bounds, each by its primitive (an int_value value line).
    const sides: [string, string | null, string][] = [
      ['integrate1', lowText, 'lower'],
      ['integrate2', upText, 'upper'],
    ];
    for (const [card, text, key] of sides) {
      if (!text || args[`${key}Primitive`] === undefined) {
        continue;
      }
      const r = valueParts(
        {
          expr: text,
          primitive: args[`${key}Primitive`],
          value: args[`${key}Value`],
          from: args.from,
          to: args.to,
          known: true,
          ...(args.variable !== undefined && { variable: args.variable }),
          ...(args.param !== undefined && { param: args.param }),
        },
        { primitiveCard: card, valueCard: card, ids: [`${card}_primitive`, card], label: key, integrals: {}, nameLetter: 'F' },
      );
      nodes.push({ ...r.nodes[r.nodes.length - 1]!, nameKey: 'integralNode.bound' });
    }
    if (typeof args.claim === 'string') {
      if (!name) {
        throw new EngineError('int_bounds claim: the integral needs a name I, J, K or L');
      }
      if (st.param) {
        throw new EngineError('int_bounds claim: with a parameter, the encadrement is a sequence line (pack E)');
      }
      const value = Number(values[0]!.toPrecision(17));
      const text = typeof args.value === 'string' ? checkValueText(st, args.value, values, 'int_bounds value') : String(value);
      nodes.push(claimNode('bound', 'bound', args.claim, { ...namedIntegrals(args), [name]: text }, 'int_bounds claim'));
    }
  } else if (ask === 'mean') {
    const F = astIn(str(args, 'primitive'), letters, 'primitive');
    checkedIntegral(st, f, F, 'int_bounds mean');
    const means = st.scopes.map((s, i) => {
      const [lo, hi] = st.bounds(s);
      return values[i]! / (hi - lo);
    });
    const mean = checkValueText(st, args.mean, means, 'int_bounds mean');
    const spec: ExprSpec = {
      ...lineBase(st),
      ref: mean,
      goals: unique([mean, ...strs(args, 'forms')]),
      knownWrong: slips(args, 'knownWrong'),
      names: { [primitiveName(args)]: inX(str(args, 'primitive'), st.v) },
      integrals: namedIntegrals(args),
    };
    checkSpec(spec, 'int_bounds mean');
    nodes.push({ ...exprNode('mean', 'mean', 'result', spec, 'μ'), nameKey: 'integralNode.mean' });
  } else {
    throw new EngineError('int_bounds: ask must be positivity, order or mean');
  }
  return graphOf('int_bounds', usedCards(INT_BOUNDS_CARDS, nodes, picks), nodes);
}

// ---------------------------------------------------------------------------
// int_function.

export const INT_FUNCTION_CARDS = [
  'continuity',
  'derivative',
  'value1',
  'value2',
  'value3',
  'value4',
  'compose1',
  'compose2',
  'compose3',
  'conclude',
] as const;

/** The letters that stand for F's values in a composed expression (at most 4 calls). */
const CALL_LETTERS = ['a', 'b', 'c', 'd'];

/** Each `F(…)` replaced by a letter (a, b, …), with its argument's text. */
function splitCalls(expr: string, name: string): { text: string; args: string[] } | null {
  let out = '';
  const args: string[] = [];
  let i = 0;
  while (i < expr.length) {
    if (expr.startsWith(`${name}(`, i) && (i === 0 || !/[A-Za-z']/.test(expr[i - 1]!))) {
      let depth = 0;
      let j = i + name.length;
      for (; j < expr.length; j++) {
        if (expr[j] === '(') depth++;
        else if (expr[j] === ')' && --depth === 0) break;
      }
      if (j >= expr.length) {
        return null;
      }
      if (args.length >= CALL_LETTERS.length) {
        return null;
      }
      out += `(${CALL_LETTERS[args.length]})`;
      args.push(expr.slice(i + name.length + 1, j));
      i = j + 1;
    } else {
      out += expr[i];
      i++;
    }
  }
  return { text: out, args };
}

function buildFunction(args: Args): Graph {
  const t = letterOf(args, 'variable', 't');
  if (t === 'x') {
    throw new EngineError('int_function: the integration letter is t (x is the bound)');
  }
  const fText = str(args, 'integrand');
  const f = astIn(fText, [t], 'integrand');
  const lower = astIn(args.lower, ['x'], 'lower');
  const upper = astIn(args.upper, ['x'], 'upper');
  const on = intervalOf(args.on ?? 'R', {}, 'on');
  const fname = typeof args.name === 'string' && /^[FGH]$/.test(args.name) ? args.name : 'F';
  const F = boundFunction({ f, t, lower, upper });
  const [lo, hi] = sampleRange(on);
  const xs = innerPoints(lo, hi, 12);
  const dText = str(args, 'derivative');
  const dAst = astIn(dText, ['x'], 'derivative');
  for (const x of xs) {
    const want = F.derivative(x);
    const got = valueAt(dAst, { x });
    if (!Number.isFinite(want) || !close(got, want, 1e-7)) {
      throw new EngineError(`int_function: ${dText} is not F'(x) at x = ${x} (the theorem gives ${want})`);
    }
    // The theorem's F′ against F's own slope (the quadrature differentiated).
    const h = 1e-4 * Math.max(1, Math.abs(x));
    const slope = (F.value(x + h) - F.value(x - h)) / (2 * h);
    if (!close(slope, want, 1e-5)) {
      throw new EngineError(`int_function: F's slope at ${x} is ${slope}, not ${want}`);
    }
  }
  const integrandName = typeof args.integrandName === 'string' ? args.integrandName : null;
  const names = integrandName ? { [integrandName]: inX(fText, t) } : undefined;
  const nodes: GraphNode[] = [];
  const dSpec: ExprSpec = {
    variable: 'x',
    on,
    ref: dText,
    goals: unique([dText, ...strs(args, 'derivativeGoals')]),
    knownWrong: slips(args, 'derivativeWrong'),
    ...(names && { names }),
    ...(args.given === true && { given: true }),
  };
  checkSpec(dSpec, 'int_function derivative');
  nodes.push({ ...exprNode('derivative', 'derivative', 'result', dSpec, `${fname}'(x)`), nameKey: 'integralNode.derivative' });
  const valuesRaw = args.values ?? [];
  if (!Array.isArray(valuesRaw) || valuesRaw.length > 4) {
    throw new EngineError('int_function: values must be a list of at most 4 {at, value}');
  }
  (valuesRaw as Record<string, unknown>[]).forEach((o, i) => {
    const at = numberOfText(String(o.at ?? ''), {}, `values[${i}].at`);
    const v = F.value(at);
    nodes.push(
      answerNode({
        id: `value${i + 1}`,
        card: `value${i + 1}`,
        value: v,
        text: o.value,
        label: `${fname}(${String(o.at).replace(/pi/g, 'π')})`,
        nameKey: 'integralNode.fvalue',
        tol: 1e-9,
      }),
    );
  });
  const composeRaw = args.compose ?? [];
  if (!Array.isArray(composeRaw) || composeRaw.length > 3) {
    throw new EngineError('int_function: compose must be a list of at most 3');
  }
  (composeRaw as Record<string, unknown>[]).forEach((o, i) => {
    const what = `int_function compose[${i}]`;
    const expr = str(o, 'expr');
    const split = splitCalls(expr, fname);
    if (!split || split.args.length === 0) {
      throw new EngineError(`${what}: ${expr} uses no ${fname}(…)`);
    }
    const qs = split.args.map((_, k) => CALL_LETTERS[k]!);
    const outer = astIn(split.text, ['x', ...qs], what);
    const inner = split.args.map(a => astIn(a, ['x'], `${what} argument`));
    const G = (x: number) => {
      const s: Scope = { x };
      inner.forEach((n, k) => {
        s[CALL_LETTERS[k]!] = F.value(valueAt(n, { x }));
      });
      return valueAt(outer, s);
    };
    const cOn = o.on !== undefined ? intervalOf(o.on, {}, `${what} on`) : on;
    const dPrime = str(o, 'derivative');
    // His lines may write F′(u) for the integrand at u (the theorem).
    const primeNames = { [`${fname}'`]: dText, ...(names ?? {}) };
    const dp = astIn(substituteNames(dPrime, primeNames) ?? dPrime, ['x'], `${what} derivative`);
    const [clo, chi] = sampleRange(cOn);
    for (const x of innerPoints(clo, chi, 10)) {
      const h = 1e-4 * Math.max(1, Math.abs(x));
      const slope = (G(x + h) - G(x - h)) / (2 * h);
      const want = valueAt(dp, { x });
      if (!Number.isFinite(slope) || !close(slope, want, 1e-5)) {
        throw new EngineError(`${what}: ${dPrime} is not the derivative at x = ${x} (slope ${slope})`);
      }
    }
    const spec: ExprSpec = {
      variable: 'x',
      on: cOn,
      ref: dPrime,
      goals: unique([dPrime, ...strs(o, 'goals')]),
      knownWrong: slips(o, 'knownWrong'),
      names: primeNames,
      ...(o.given === true && { given: true }),
    };
    checkSpec(spec, what);
    const gName = typeof o.name === 'string' ? o.name : 'g';
    nodes.push({ ...exprNode(`compose${i + 1}`, `compose${i + 1}`, 'result', spec, `${gName}'(x)`), nameKey: 'integralNode.compose' });
    if (o.constant !== undefined) {
      // G′ = 0: G is constant, its value at a point (checked by quadrature).
      const c = o.constant as Record<string, unknown>;
      const at = numberOfText(String(c.at ?? ''), {}, `${what} constant.at`);
      const want = G(at);
      for (const x of innerPoints(clo, chi, 6)) {
        if (!close(G(x), want, 1e-8)) {
          throw new EngineError(`${what}: not constant (${G(x)} at ${x}, ${want} at ${at})`);
        }
      }
      const v = numberOfText(String(c.value ?? ''), {}, `${what} constant.value`);
      if (!close(v, want, 1e-9)) {
        throw new EngineError(`${what}: the constant is ${want}, not ${String(c.value)}`);
      }
    }
  });
  return graphOf('int_function', usedCards(INT_FUNCTION_CARDS, nodes, ['continuity', 'conclude']), nodes);
}

// ---------------------------------------------------------------------------

const printedIntegrand = (key: string) => (args: Args): string[] =>
  args.hidden === true || typeof args[key] !== 'string' ? [] : [args[key] as string];

export const INTEGRAL_TEMPLATE_IDS = ['int_value', 'int_steps', 'int_parts', 'int_bounds', 'int_function'] as const;

registerTemplate(cachedTemplate('int_value', INT_VALUE_CARDS, buildValue, printedIntegrand('expr')));
registerTemplate(cachedTemplate('int_steps', INT_STEP_CARDS, buildSteps, () => []));
registerTemplate(cachedTemplate('int_parts', INT_PARTS_CARDS, buildParts, () => []));
registerTemplate(cachedTemplate('int_bounds', INT_BOUNDS_CARDS, buildBounds, printedIntegrand('expr')));
registerTemplate(cachedTemplate('int_function', INT_FUNCTION_CARDS, buildFunction, () => []));
