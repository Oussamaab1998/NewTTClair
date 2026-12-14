/**
 * Repère templates (pack V, slice V2 «Dans un repère»:
 * docs/content/PACK_V_PLAN.md (b) and (c)), on a figure whose points have
 * fixed coordinates (`at`, or built from such points):
 *
 * - `repere_values`: up to three value steps (cards coords, coords2,
 *   coords3), each a line from its `ref` (`vec(AB)`, `K`, `AB`,
 *   `det(vec(AB);vec(AC))`, `D` with `unknown: "D"`) to one of its final
 *   forms (`(4;2)`, `(1;0)`, `2sqrt(5)`, `-20`); then up to three G1 claim
 *   steps («ABC isocèle en B») or claim cards.
 * - `repere_equations`: up to two equation steps (cards equation,
 *   equation2): a line or a circle in the free point M(x ; y), judged as a
 *   set of points, finished in the asked `form` (line, cartesian, reduced,
 *   circle, centre, expanded); value steps and claim steps may come with it.
 *
 * Every argument is checked when the graph is built: the figure has one
 * position (a repère: no free point), each ref reads and has a value, each
 * final form equals the ref and is written as one, each known wrong line is
 * wrong, the target equation reads and is written in its form, each claim is
 * true, each bound reason applies.
 */
import { EngineError } from '../engine/rational';
import { equationForm, readRepLine, readRepSide, repValue, sameFinalForm, unknownEnv, linkHolds, type EquationForm } from '../engine/repere';
import type { NamedVectors } from '../engine/vectors';
import type { Figure } from '../engine/geoClaims';
import type { ExprSpec } from './exprLine';
import { figureFromArg, type GeoFigureArg } from './geoLine';
import type { Graph, GraphNode } from './graph';
import { repEqualsRef, repScopeOf, type RepArg } from './repLine';
import { checkBoundReasons, checkClaimCards, claimStep, figureArg, reasonsArg, type ClaimStep } from './templatesGeo';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf } from './templatesFunction';

/** Every card a repère question may have; a graph keeps the ones it uses, in this order. */
export const REPERE_CARDS = ['idea', 'coords', 'coords2', 'coords3', 'equation', 'equation2', 'claim', 'claim2', 'claim3', 'conclude'] as const;

const SUFFIX = ['', '2', '3'] as const;
const FORMS: readonly EquationForm[] = ['line', 'cartesian', 'reduced', 'circle', 'centre', 'expanded'];

const text = (v: unknown, what: string): string => {
  if (typeof v !== 'string' || v.trim() === '') {
    throw new EngineError(`${what} must be a text`);
  }
  return v;
};
const texts = (v: unknown, what: string): string[] => {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string')) {
    throw new EngineError(`${what} must be texts`);
  }
  return v as string[];
};
const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

function namedArg(v: unknown, fig: Figure): NamedVectors | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (!isRecord(v)) {
    throw new EngineError('named must be { u: ["A", "B"] }');
  }
  for (const [name, pair] of Object.entries(v)) {
    if (!/^[a-z]$/.test(name) || name === 'x' || name === 'y' || !Array.isArray(pair) || pair.length !== 2 || !pair.every(p => typeof p === 'string' && fig.names.includes(p))) {
      throw new EngineError(`named: ${name} must be a small letter (not x or y) and two points of the figure`);
    }
  }
  return v as unknown as NamedVectors;
}

function knownWrongArg(v: unknown, what: string): { expr: string; id: string }[] {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => isRecord(x) && typeof x.expr === 'string' && typeof x.id === 'string')) {
    throw new EngineError(`${what}: knownWrong must be [{ expr, id }]`);
  }
  return v as { expr: string; id: string }[];
}

interface ValueStep {
  ref?: unknown;
  goal?: unknown;
  goals?: unknown;
  given?: unknown;
  nameless?: unknown;
  unknown?: unknown;
  meet?: unknown;
  knownWrong?: unknown;
  label?: unknown;
}

function nameKeyOf(ref: string): string {
  const s = ref.replace(/\s+/g, '');
  if (/^vec\(/.test(s) || /^[A-Z][0-9']*$/.test(s) || /^\(/.test(s) || /^[xy]_/.test(s)) {
    return 'geoNode.coords';
  }
  if (/^[A-Z][0-9']*[A-Z][0-9']*$/.test(s) || /^norm\(/.test(s)) {
    return 'geoNode.length';
  }
  return 'geoNode.value';
}

function valueStep(base: GeoFigureArg, fig: Figure, named: NamedVectors | undefined, s: ValueStep, k: number): GraphNode {
  const what = `repère value ${k + 1}`;
  const unknown = s.unknown === undefined ? undefined : text(s.unknown, `${what}: unknown`);
  if (unknown !== undefined && !fig.names.includes(unknown)) {
    throw new EngineError(`${what}: the unknown point ${unknown} is not on the figure`);
  }
  if (s.meet === true && unknown === undefined) {
    throw new EngineError(`${what}: meet needs the unknown point where the lines meet`);
  }
  const rep: RepArg = {
    ...(named && { named }),
    ...(unknown !== undefined && { unknown }),
    ...(s.nameless === true && { nameless: true }),
    ...(s.meet === true && { meet: true }),
  };
  const geo: GeoFigureArg = { ...base, rep };
  const scope = repScopeOf(geo);
  const ref = text(s.ref, `${what}: ref`);
  const refSide = readRepSide(ref, scope);
  if (!refSide || repValue(refSide, scope, unknownEnv(scope)) === null) {
    throw new EngineError(`${what}: «${ref}» is not a quantity of the figure`);
  }
  const goals = [...new Set([...(s.goal !== undefined ? [text(s.goal, `${what}: goal`)] : []), ...texts(s.goals, `${what}: goals`)])];
  if (goals.length === 0) {
    throw new EngineError(`${what}: a goal is needed`);
  }
  for (const g of goals) {
    const gs = readRepSide(g, scope);
    if (!gs) {
      throw new EngineError(`${what}: the final form ${g} does not read`);
    }
    if (linkHolds(refSide, gs, scope) !== 'yes') {
      throw new EngineError(`${what}: the final form ${g} is not ${ref} on the figure`);
    }
    if (!sameFinalForm(gs, gs)) {
      throw new EngineError(`${what}: the final form ${g} must be a number or a pair of numbers`);
    }
  }
  const knownWrong = knownWrongArg(s.knownWrong, what);
  for (const w of knownWrong) {
    const ws = readRepSide(w.expr, scope);
    if (!ws) {
      throw new EngineError(`${what}: the known wrong ${w.expr} does not read`);
    }
    if (linkHolds(refSide, ws, scope) !== 'no') {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref,
    goals,
    goalNames: [],
    knownWrong,
    geo,
    ...(s.given === true && { given: true }),
  };
  const label = typeof s.label === 'string' ? s.label : ref;
  return { ...exprNode(`coords${SUFFIX[k]!}`, `coords${SUFFIX[k]!}`, 'result', spec, label), nameKey: nameKeyOf(ref) };
}

interface EquationStep {
  equation?: unknown;
  form?: unknown;
  free?: unknown;
  given?: unknown;
  knownWrong?: unknown;
  label?: unknown;
}

function equationStep(base: GeoFigureArg, named: NamedVectors | undefined, s: EquationStep, k: number): GraphNode {
  const what = `repère equation ${k + 1}`;
  const target = text(s.equation, `${what}: equation`);
  const form = (s.form ?? 'line') as EquationForm;
  if (!FORMS.includes(form)) {
    throw new EngineError(`${what}: form must be one of ${FORMS.join(', ')}`);
  }
  const free = s.free === undefined ? 'M' : text(s.free, `${what}: free`);
  if (!/^[A-Z]$/.test(free)) {
    throw new EngineError(`${what}: the free point must be one capital`);
  }
  const rep: RepArg = { ...(named && { named }), free, equation: form };
  const geo: GeoFigureArg = { ...base, rep };
  const scope = repScopeOf(geo);
  const sides = readRepLine(target, scope);
  if (!sides || sides.length !== 2) {
    throw new EngineError(`${what}: the equation ${target} does not read as one equation`);
  }
  if (!equationForm(sides[0]!, sides[1]!, form)) {
    throw new EngineError(`${what}: the equation ${target} is not written in the form «${form}»`);
  }
  const knownWrong = knownWrongArg(s.knownWrong, what);
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref: target,
    goals: [target],
    goalNames: [],
    knownWrong,
    geo,
    ...(s.given === true && { given: true }),
  };
  for (const w of knownWrong) {
    const ws = readRepLine(w.expr, scope);
    if (!ws || ws.length !== 2) {
      throw new EngineError(`${what}: the known wrong ${w.expr} does not read as an equation`);
    }
    if (repEqualsRef(spec, w.expr)) {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
  const label = typeof s.label === 'string' ? s.label : target;
  return { ...exprNode(`equation${SUFFIX[k]!}`, `equation${SUFFIX[k]!}`, 'result', spec, label), nameKey: 'geoNode.equation' };
}

function buildRepere(id: string, args: Args): Graph {
  const reasons = reasonsArg(args.reasons);
  const base: GeoFigureArg = { ...figureArg(args), reasons: reasons.map(r => r.card) };
  const fig = figureFromArg(base);
  if (fig.positions.length !== 1) {
    throw new EngineError(`${id}: a repère figure has fixed points (no free point)`);
  }
  const named = namedArg(args.named, fig);
  const valueSteps: ValueStep[] = Array.isArray(args.values) ? (args.values as ValueStep[]) : args.ref !== undefined ? [args as unknown as ValueStep] : [];
  const equationSteps: EquationStep[] = Array.isArray(args.equations) ? (args.equations as EquationStep[]) : args.equation !== undefined ? [args as unknown as EquationStep] : [];
  const claimSteps: ClaimStep[] = Array.isArray(args.claims) ? (args.claims as ClaimStep[]) : [];
  if (valueSteps.length > 3 || equationSteps.length > 2 || claimSteps.length > 3) {
    throw new EngineError(`${id}: at most 3 value steps, 2 equation steps and 3 claim steps`);
  }
  if (id === 'repere_values' && (valueSteps.length === 0 || equationSteps.length > 0)) {
    throw new EngineError('repere_values: 1 to 3 value steps (ref, goal), no equation step');
  }
  if (id === 'repere_equations' && equationSteps.length === 0) {
    throw new EngineError('repere_equations: an equation step (equation, form) is needed');
  }
  const nodes = [
    ...valueSteps.map((s, k) => valueStep(base, fig, named, s, k)),
    ...equationSteps.map((s, k) => equationStep(base, named, s, k)),
    ...claimSteps.map((s, k) => claimStep(base, fig, s, k)),
  ];
  checkClaimCards(fig, args.cards);
  checkBoundReasons(fig, reasons);
  const used = new Set(nodes.map(n => n.planCard));
  const cards = REPERE_CARDS.filter(c => c === 'idea' || c === 'conclude' || used.has(c));
  return { ...graphOf(id, cards, nodes), printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: REPERE_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildRepere(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const REPERE_TEMPLATE_IDS = ['repere_values', 'repere_equations'] as const;
for (const id of REPERE_TEMPLATE_IDS) {
  registerTemplate(template(id));
}
