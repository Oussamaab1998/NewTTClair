/**
 * Scalar-product templates (pack V, slice V4: docs/content/PACK_V_PLAN.md (b)
 * and (c)):
 *
 * - `ps_values`: up to three scalar-product steps on a figure (cards compute,
 *   compute2, compute3), each a line from its `ref` («vec(AB)*vec(AC)», «BC»,
 *   «cos(θ)», «θ») to one of its final forms: a number («6», «sqrt(13)»,
 *   «2pi/3»), or an expression for an identity in a free point M
 *   («6 + vec(AB)*vec(CM)»). Then up to three G1 claim steps («(AH) ⊥ (BC)»),
 *   and an optional set card (below).
 * - `set_cards`: a set of points M given by a condition («vec(AB)*vec(AM)=6»),
 *   picked among cards (`sets: [{ condition, point?, cards: [{ text, set,
 *   truth }] }]`, set = the line (PQ), the line through P perpendicular or
 *   parallel to (QR), the médiatrice of [PQ], a circle, a point, the empty
 *   set). Each card's truth is tested by sampling (scalarProduct.ts
 *   `setMatches`), as pack J3 does for M(z). It may have steps before its card.
 *
 * `named` gives the exercise's vectors (u = →OU), `angles` its named angles
 * (θ the geometric angle of u and v, in radians). Every argument is checked
 * when the graph is built: the figure loads, each ref reads as a number, a
 * number target is the ref in every position, an expression goal equals the
 * ref in every position, each known wrong line is wrong, each claim is true,
 * each bound reason applies, each set card says the truth.
 */
import { EngineError } from '../engine/rational';
import { canon, hasDot, kindOf, psSame, psValues, readPsSide, setMatches, type PsScope, type PsSet } from '../engine/scalarProduct';
import type { NamedVectors } from '../engine/vectors';
import type { ExprSpec } from './exprLine';
import { figureFromArg, type GeoFigureArg } from './geoLine';
import type { Graph, GraphNode } from './graph';
import type { PsArg } from './psLine';
import { psScopeOf } from './psLine';
import { checkBoundReasons, checkClaimCards, claimStep, figureArg, reasonsArg, type ClaimStep } from './templatesGeo';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf } from './templatesFunction';
import type { Figure } from '../engine/geoClaims';

/** Every card a scalar-product question may have; a graph keeps the ones it uses, in this order. */
export const PS_CARDS = ['idea', 'compute', 'compute2', 'compute3', 'claim', 'claim2', 'claim3', 'set', 'conclude'] as const;

const SUFFIX = ['', '2', '3'] as const;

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

function psArg(args: Args, fig: Figure): PsArg {
  const out: { named?: NamedVectors; angles?: Record<string, readonly [string, string]> } = {};
  if (args.named !== undefined) {
    if (!isRecord(args.named)) {
      throw new EngineError('named must be { u: ["A", "B"] }');
    }
    for (const [name, pair] of Object.entries(args.named)) {
      if (!/^[a-z]$/.test(name) || !Array.isArray(pair) || pair.length !== 2 || !pair.every(p => typeof p === 'string' && fig.names.includes(p))) {
        throw new EngineError(`named: ${name} must be a small letter and two points of the figure`);
      }
    }
    out.named = args.named as unknown as NamedVectors;
  }
  if (args.angles !== undefined) {
    if (!isRecord(args.angles)) {
      throw new EngineError('angles must be { θ: ["u", "v"] }');
    }
    for (const [name, pair] of Object.entries(args.angles)) {
      if (!/^[α-ω]$/.test(name) || name === 'π' || !Array.isArray(pair) || pair.length !== 2) {
        throw new EngineError(`angles: ${name} must be a Greek letter and two vectors`);
      }
    }
    out.angles = args.angles as Record<string, readonly [string, string]>;
  }
  return out;
}

interface ValueStep {
  ref?: unknown;
  target?: unknown;
  goals?: unknown;
  knownWrong?: unknown;
  given?: unknown;
  label?: unknown;
}

const constant = (vs: readonly number[]): number | null => {
  const v0 = vs[0];
  if (v0 === undefined || !vs.every(v => Number.isFinite(v) && Math.abs(v - v0) <= 1e-9 * Math.max(1, Math.abs(v0)))) {
    return null;
  }
  return v0;
};

function nameKeyOf(ref: ReturnType<typeof readPsSide>): string {
  if (!ref) {
    return 'geoNode.scalar';
  }
  if (hasDot(ref)) {
    return 'geoNode.scalar';
  }
  if (ref.t === 'len' || ref.t === 'norm' || (ref.t === 'pow' && (ref.a.t === 'len' || ref.a.t === 'norm'))) {
    return 'geoNode.length';
  }
  if (ref.t === 'angle' && ref.name.startsWith('aire:')) {
    return 'geoNode.area';
  }
  if (ref.t === 'angle' || (ref.t === 'fn' && ref.fn === 'cos') || ref.t === 'cosv') {
    return 'geoNode.angle';
  }
  return 'geoNode.scalar';
}

function valueStep(geo: GeoFigureArg, fig: Figure, scope: PsScope, s: ValueStep, k: number): GraphNode {
  const what = `ps value ${k + 1}`;
  const ref = text(s.ref, `${what}: ref`);
  const refSide = readPsSide(ref, scope);
  if (!refSide || kindOf(refSide) !== 'S') {
    throw new EngineError(`${what}: «${ref}» is not a number of the figure`);
  }
  const refValues = psValues(fig, refSide, scope)!;
  const v0 = constant(refValues);
  const goals = [...new Set([...(s.target !== undefined ? [text(s.target, `${what}: target`)] : []), ...texts(s.goals, `${what}: goals`)])];
  if (goals.length === 0) {
    throw new EngineError(`${what}: a target (or goals) is needed`);
  }
  for (const g of goals) {
    const gs = readPsSide(g, scope);
    if (!gs || kindOf(gs) !== 'S') {
      throw new EngineError(`${what}: the final form ${g} does not read as a number`);
    }
    if (psSame(fig, gs, refSide, scope) !== 'yes') {
      throw new EngineError(`${what}: the final form ${g} is not ${ref} on the figure`);
    }
    if (canon(gs) === canon(refSide)) {
      throw new EngineError(`${what}: the final form ${g} is the ref itself`);
    }
    const gv = constant(psValues(fig, gs, scope)!);
    if (gv === null && v0 !== null) {
      throw new EngineError(`${what}: the final form ${g} changes with the figure`);
    }
  }
  const knownWrong = (() => {
    const v = s.knownWrong;
    if (v === undefined) {
      return [];
    }
    if (!Array.isArray(v) || !v.every(x => isRecord(x) && typeof x.expr === 'string' && typeof x.id === 'string')) {
      throw new EngineError(`${what}: knownWrong must be [{ expr, id }]`);
    }
    return v as { expr: string; id: string }[];
  })();
  for (const w of knownWrong) {
    const ws = readPsSide(w.expr, scope);
    if (!ws) {
      throw new EngineError(`${what}: the known wrong ${w.expr} does not read`);
    }
    if (psSame(fig, ws, refSide, scope) === 'yes') {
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
  return { ...exprNode(`value${SUFFIX[k]!}`, `compute${SUFFIX[k]!}`, 'result', spec, label), nameKey: nameKeyOf(refSide) };
}

// ---------------------------------------------------------------------------
// Set cards.

function checkSets(v: unknown, fig: Figure, scope: PsScope): number {
  if (v === undefined) {
    return 0;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('sets must be a list');
  }
  if (v.length > 1) {
    throw new EngineError('one set card a question');
  }
  for (const [k, s] of v.entries()) {
    const where = `set ${k + 1}`;
    if (!isRecord(s) || typeof s.condition !== 'string' || !Array.isArray(s.cards)) {
      throw new EngineError(`${where}: a set is { condition, point?, cards: [{ text, set, truth }] }`);
    }
    const m = typeof s.point === 'string' ? s.point : 'M';
    if (!fig.names.includes(m)) {
      throw new EngineError(`${where}: ${m} is not a point of the figure`);
    }
    let trueCards = 0;
    for (const card of s.cards as unknown[]) {
      if (!isRecord(card) || typeof card.text !== 'string' || !isRecord(card.set) || typeof card.truth !== 'boolean') {
        throw new EngineError(`${where}: a card is { text, set, truth }`);
      }
      const holds = setMatches(fig, scope, s.condition, card.set as unknown as PsSet, m);
      if (holds !== card.truth) {
        throw new EngineError(`${where}: «${card.text}» is ${holds ? 'the set' : 'not the set'}, not ${String(card.truth)}`);
      }
      trueCards += holds ? 1 : 0;
    }
    if (trueCards === 0) {
      throw new EngineError(`${where}: no card is the set of ${s.condition}`);
    }
  }
  return v.length;
}

// ---------------------------------------------------------------------------

function buildPs(id: string, args: Args): Graph {
  const reasons = reasonsArg(args.reasons);
  const base: GeoFigureArg = { ...figureArg(args), reasons: reasons.map(r => r.card) };
  const fig = figureFromArg(base);
  const geo: GeoFigureArg = { ...base, ps: psArg(args, fig) };
  const scope = psScopeOf(geo);
  const valueSteps: ValueStep[] = Array.isArray(args.values) ? (args.values as ValueStep[]) : args.ref !== undefined ? [args as unknown as ValueStep] : [];
  const claimSteps: ClaimStep[] = Array.isArray(args.claims) ? (args.claims as ClaimStep[]) : [];
  if (valueSteps.length > 3 || claimSteps.length > 3) {
    throw new EngineError(`${id}: at most 3 value steps and 3 claim steps`);
  }
  const sets = checkSets(args.sets, fig, scope);
  if (id === 'ps_values' && valueSteps.length === 0) {
    throw new EngineError('ps_values: a value step (ref, target) is needed');
  }
  if (id === 'set_cards' && sets === 0) {
    throw new EngineError('set_cards: a set (condition, cards) is needed');
  }
  const nodes = [...valueSteps.map((s, k) => valueStep(geo, fig, scope, s, k)), ...claimSteps.map((s, k) => claimStep(base, fig, s, k))];
  checkClaimCards(fig, args.cards);
  checkBoundReasons(fig, reasons);
  const used = new Set(nodes.map(n => n.planCard));
  const cards = PS_CARDS.filter(c => c === 'idea' || c === 'conclude' || (c === 'set' ? sets > 0 : used.has(c)));
  return { ...graphOf(id, cards, nodes), printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: PS_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildPs(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const PS_TEMPLATE_IDS = ['ps_values', 'set_cards'] as const;
for (const id of PS_TEMPLATE_IDS) {
  registerTemplate(template(id));
}

/** The set check alone (tests, content tools). */
export const isPsSetOf = (geo: GeoFigureArg, condition: string, set: PsSet, m = 'M'): boolean =>
  setMatches(figureFromArg(geo), psScopeOf(geo), condition, set, m);
