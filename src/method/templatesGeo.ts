/**
 * Figure templates (pack G1, docs/content/PACK_G_PLAN.md (b) and (c)):
 *
 * - `geo_values`: a length, an angle in degrees or a ratio of the figure,
 *   written with point names («BD² = AB² + AD² = 117», «BD = √117 = 3√13»,
 *   «ang(ADB) = 180 − 80 − 30 = 70»), finished on one of the content's final
 *   forms; an optional rounded value («≈ 10,82») on its own card.
 * - `areas`: the same lines for areas and perimeters (aire(ABC), AB + BC + CA,
 *   π·OA² for a disc); the scale rule (× k, × k²) is a claim of `geo_claims`.
 * - `geo_claims`: claims about the figure («(PQ) // (AD)», «EBD isocèle en E»),
 *   each judged on the figure's positions; a question may have value steps
 *   before its claim («Montrer que EDB = 30°, en déduire la nature»).
 *
 * Every argument is checked when the graph is built, so a content mistake
 * never reaches a student: the figure loads, each asked value is the same in
 * every position, each final form is that value, each claim of the step is
 * true in every position, each known wrong claim is not, each claim card's
 * truth is the one the engine computes, and each reason the content binds
 * (`reasons: [{ card, bind }]`) has its conditions true on the figure. The
 * loader then refuses a proof step that accepts a geometry card the block did
 * not bind (`geoProofIssues`).
 */
import type { PointDef } from '../engine/geo2d';
import {
  GeoLetters,
  checkGeoClaim,
  checkReason,
  quantityLatex,
  readGeoClaim,
  readGeoSide,
  sameNumber,
  sideValues,
  type Figure,
  type GeoCircle,
} from '../engine/geoClaims';
import { EngineError } from '../engine/rational';
import { reasonFigure } from '../content/reasons/lower';
import type { ExprSpec } from './exprLine';
import { figureFromArg, type GeoClaimSpec, type GeoFigureArg } from './geoLine';
import type { Graph, GraphNode } from './graph';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf, valueNode } from './templatesFunction';
import { roundedValue, type RoundArg } from './templatesValue';

/** Every card a figure question may have; a graph keeps the ones it uses, in this order. */
export const GEO_CARDS = [
  'idea',
  'compute',
  'approx',
  'compute2',
  'approx2',
  'compute3',
  'approx3',
  'claim',
  'claim2',
  'claim3',
  'conclude',
] as const;

const STEP_SUFFIX = ['', '2', '3'] as const;

// ---------------------------------------------------------------------------
// Arguments.

export function figureArg(args: Args): GeoFigureArg {
  const figure = args.figure;
  if (!Array.isArray(figure) || figure.length === 0 || !figure.every(d => d !== null && typeof d === 'object' && typeof (d as { id?: unknown }).id === 'string')) {
    throw new EngineError('template argument figure must be the list of the figure\'s points');
  }
  const circles = args.circles;
  if (circles !== undefined && (circles === null || typeof circles !== 'object' || Array.isArray(circles))) {
    throw new EngineError('template argument circles must be { name: circle }');
  }
  const points = args.points;
  if (points !== undefined && (!Array.isArray(points) || !points.every(p => typeof p === 'string'))) {
    throw new EngineError('template argument points must be point names');
  }
  const ids = new Set(figure.map(d => (d as PointDef).id));
  for (const p of (points as string[] | undefined) ?? []) {
    if (!ids.has(p)) {
      throw new EngineError(`points: ${p} is not a point of the figure`);
    }
  }
  return {
    figure: figure as PointDef[],
    ...(circles !== undefined && { circles: circles as Record<string, GeoCircle> }),
    ...(points !== undefined && { points: points as string[] }),
  };
}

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
function pairs<K extends string>(v: unknown, key: K, what: string): ({ id: string } & Record<K, string>)[] {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => x !== null && typeof x === 'object' && typeof (x as Record<string, unknown>)[key] === 'string' && typeof (x as { id?: unknown }).id === 'string')) {
    throw new EngineError(`${what} must be [{ ${key}, id }]`);
  }
  return v as ({ id: string } & Record<K, string>)[];
}

function roundOf(v: unknown): RoundArg | null {
  if (v === undefined) {
    return null;
  }
  const o = (v ?? {}) as Record<string, unknown>;
  const by = o.by ?? 'nearest';
  if (typeof o.places !== 'number' || !Number.isInteger(o.places) || o.places < 0 || o.places > 6 || (by !== 'nearest' && by !== 'down' && by !== 'up')) {
    throw new EngineError('round must be { places: 0 to 6, by?: "nearest" | "down" | "up" }');
  }
  return { places: o.places, by };
}

// ---------------------------------------------------------------------------
// Reasons bound to the figure.

export interface BoundReason {
  card: string;
  bind: Readonly<Record<string, string>>;
}

export function reasonsArg(v: unknown): BoundReason[] {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => x !== null && typeof x === 'object' && typeof (x as { card?: unknown }).card === 'string' && typeof (x as { bind?: unknown }).bind === 'object')) {
    throw new EngineError('reasons must be [{ card, bind: { role: point } }]');
  }
  return v as BoundReason[];
}

/** Each bound reason's conditions and conclusions on the figure: throws on the first that fails. */
export function checkBoundReasons(fig: Figure, reasons: readonly BoundReason[]): void {
  for (const r of reasons) {
    const f = reasonFigure(r.card);
    if (!f) {
      throw new EngineError(`reasons: ${r.card} is not a geometry card with a figure`);
    }
    const issues = checkReason(fig, f, r.bind);
    if (issues.length > 0) {
      const i = issues[0]!;
      const why = i.verdict === 'unreadable' ? 'does not read' : i.verdict.holds === 'sometimes' ? `is false in position ${i.verdict.failsAt}` : 'is false';
      throw new EngineError(`reasons: ${r.card} does not apply here: its ${i.part} «${i.claim}» ${why}`);
    }
  }
}

/** The geometry cards a figure graph bound and checked (on its nodes), or undefined for another graph. */
export function boundReasonsOf(g: Graph): readonly string[] | undefined {
  const specs = g.nodes.flatMap<{ reasons?: readonly string[] }>(n =>
    n.geoClaim ? [n.geoClaim] : n.vector ? [n.vector] : n.expr?.geo ? [n.expr.geo] : n.expr?.space ? [n.expr.space] : [],
  );
  return specs.length === 0 ? undefined : [...new Set(specs.flatMap(s => s.reasons ?? []))];
}

// ---------------------------------------------------------------------------
// Steps.

interface ValueStep {
  ref: string;
  target: string;
  goals?: unknown;
  knownWrong?: unknown;
  given?: unknown;
  round?: unknown;
  label?: unknown;
  /**
   * Pack F2 (F2.1): only the rounded card («ABC^ ≈ 53,13», the calculator's
   * angle from cos ABC^ = 0,6): no exact form, `target` not needed.
   */
  roundOnly?: unknown;
}

function valueStep(geo: GeoFigureArg, fig: Figure, s: ValueStep, k: number): GraphNode[] {
  const suffix = STEP_SUFFIX[k]!;
  const ref = text(s.ref, `value ${k + 1}: ref`);
  const letters = new GeoLetters(fig);
  const side = readGeoSide(ref, fig, letters);
  if (!side || side.tokens.size === 0) {
    throw new EngineError(`value ${k + 1}: «${ref}» names no length, angle or area of the figure`);
  }
  const vs = sideValues(fig, side);
  const v0 = vs[0]!;
  vs.forEach((v, i) => {
    if (!Number.isFinite(v)) {
      throw new EngineError(`value ${k + 1}: «${ref}» has no value in position ${i}`);
    }
    if (!sameNumber(v, v0)) {
      throw new EngineError(`value ${k + 1}: «${ref}» changes with the figure (position ${i})`);
    }
  });
  if (s.roundOnly === true) {
    const r = roundOf(s.round);
    if (!r) {
      throw new EngineError(`value ${k + 1}: roundOnly needs round`);
    }
    const quantities = [...side.tokens.values()];
    const label = typeof s.label === 'string' ? s.label : quantities.length === 1 ? quantityLatex(quantities[0]!) : ref;
    const { value, text: shown } = roundedValue(v0, r);
    return [
      {
        ...valueNode(`approx${suffix}`, `approx${suffix}`, value, [shown], { bareOk: true, label: `${label} \\approx` }),
        nameKey: 'valueNode.approx',
      },
    ];
  }
  const goals = [...new Set([text(s.target, `value ${k + 1}: target`), ...texts(s.goals, `value ${k + 1}: goals`)])];
  for (const g of goals) {
    const gs = readGeoSide(g, fig);
    if (!gs || gs.tokens.size > 0) {
      throw new EngineError(`value ${k + 1}: the final form ${g} must be a number`);
    }
    if (!sameNumber(sideValues(fig, gs)[0]!, v0)) {
      throw new EngineError(`value ${k + 1}: the final form ${g} is not ${ref}`);
    }
  }
  const knownWrong = pairs(s.knownWrong, 'expr', `value ${k + 1}: knownWrong`);
  for (const w of knownWrong) {
    const ws = readGeoSide(w.expr, fig, letters);
    if (!ws) {
      throw new EngineError(`value ${k + 1}: the known wrong ${w.expr} does not read`);
    }
    if (sideValues(fig, ws).every(v => sameNumber(v, v0))) {
      throw new EngineError(`value ${k + 1}: the known wrong ${w.expr} is not wrong`);
    }
  }
  const quantities = [...side.tokens.values()];
  const label =
    typeof s.label === 'string' ? s.label : quantities.length === 1 && side.text.replace(/\s/g, '').length <= 12 ? quantityLatex(quantities[0]!) : ref;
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
  const kind = quantities[0]!.kind;
  const nodes: GraphNode[] = [{ ...exprNode(`value${suffix}`, `compute${suffix}`, 'result', spec, label), nameKey: `geoNode.${kind}` }];
  const r = roundOf(s.round);
  if (r) {
    const { value, text: shown } = roundedValue(v0, r);
    nodes.push({
      ...valueNode(`approx${suffix}`, `approx${suffix}`, value, [shown], { bareOk: true, label: `${label} \\approx` }),
      nameKey: 'valueNode.approx',
    });
  }
  return nodes;
}

export interface ClaimStep {
  claim?: unknown;
  targets?: unknown;
  knownWrong?: unknown;
}

export function claimStep(geo: GeoFigureArg, fig: Figure, s: ClaimStep, k: number): GraphNode {
  const suffix = STEP_SUFFIX[k]!;
  const targets = [...(s.claim !== undefined ? [text(s.claim, `claim ${k + 1}`)] : []), ...texts(s.targets, `claim ${k + 1}: targets`)];
  if (targets.length === 0) {
    throw new EngineError(`claim ${k + 1}: a claim is needed`);
  }
  for (const t of targets) {
    const c = readGeoClaim(t, fig);
    if (!c) {
      throw new EngineError(`claim ${k + 1}: «${t}» is not a claim the reader knows`);
    }
    const v = checkGeoClaim(fig, c);
    if (v.holds !== 'always') {
      throw new EngineError(`claim ${k + 1}: «${t}» is ${v.holds === 'never' ? 'false' : `false in position ${v.failsAt}`} on the figure`);
    }
  }
  const knownWrong = pairs(s.knownWrong, 'claim', `claim ${k + 1}: knownWrong`);
  for (const w of knownWrong) {
    const c = readGeoClaim(w.claim, fig);
    if (!c) {
      throw new EngineError(`claim ${k + 1}: the known wrong «${w.claim}» does not read`);
    }
    if (checkGeoClaim(fig, c).holds === 'always') {
      throw new EngineError(`claim ${k + 1}: the known wrong «${w.claim}» is true`);
    }
  }
  const spec: GeoClaimSpec = { ...geo, targets, knownWrong };
  return {
    id: `claim${suffix}`,
    planCard: `claim${suffix}`,
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: targets[0]!,
    nameKey: 'geoNode.claim',
    geoClaim: spec,
  };
}

/** Claim cards (`cards: [{ text, truth }]`, the pick of a step): the truth the engine computes must be the one written. */
export function checkClaimCards(fig: Figure, v: unknown): void {
  if (v === undefined) {
    return;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('cards must be [{ text, truth }]');
  }
  for (const c of v as { text?: unknown; truth?: unknown }[]) {
    const t = text(c.text, 'card text');
    const claim = readGeoClaim(t, fig);
    if (!claim) {
      throw new EngineError(`card «${t}» is not a claim the reader knows`);
    }
    const holds = checkGeoClaim(fig, claim).holds === 'always';
    if ((c.truth === 'true') !== holds) {
      throw new EngineError(`card «${t}» is ${holds ? 'true' : 'not always true'} on the figure, not ${String(c.truth)}`);
    }
  }
}

// ---------------------------------------------------------------------------

function buildGeo(id: string, args: Args): Graph {
  const reasons = reasonsArg(args.reasons);
  const geo: GeoFigureArg = { ...figureArg(args), reasons: reasons.map(r => r.card) };
  const fig = figureFromArg(geo);
  const valueSteps: ValueStep[] = Array.isArray(args.values)
    ? (args.values as ValueStep[])
    : args.ref !== undefined
    ? [args as unknown as ValueStep]
    : [];
  const claimSteps: ClaimStep[] = Array.isArray(args.claims)
    ? (args.claims as ClaimStep[])
    : args.claim !== undefined || args.targets !== undefined
    ? [args as unknown as ClaimStep]
    : [];
  if (valueSteps.length > 3 || claimSteps.length > 3) {
    throw new EngineError(`${id}: at most 3 value steps and 3 claim steps`);
  }
  if (id !== 'geo_claims' && claimSteps.length > 0) {
    throw new EngineError(`${id}: claims belong to geo_claims`);
  }
  if (valueSteps.length + claimSteps.length === 0) {
    throw new EngineError(`${id}: a value (ref, target) or a claim is needed`);
  }
  const nodes = [
    ...valueSteps.flatMap((s, k) => valueStep(geo, fig, s, k)),
    ...claimSteps.map((s, k) => claimStep(geo, fig, s, k)),
  ];
  checkClaimCards(fig, args.cards);
  checkBoundReasons(fig, reasons);
  const used = new Set(nodes.map(n => n.planCard));
  const cards = GEO_CARDS.filter(c => c === 'idea' || c === 'conclude' || used.has(c));
  const g = graphOf(id, cards, nodes);
  return { ...g, printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: GEO_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildGeo(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const GEO_TEMPLATE_IDS = ['geo_values', 'geo_claims', 'areas'] as const;
for (const id of GEO_TEMPLATE_IDS) {
  registerTemplate(template(id));
}

/**
 * The loader's check of a proof on a figure block: a geometry card it
 * accepts must be one the block bound to its points (so its conditions were
 * checked on the figure). Empty: nothing to say.
 */
export function geoProofIssues(graph: Graph, refs: readonly string[]): string[] {
  const bound = boundReasonsOf(graph);
  if (!bound) {
    return [];
  }
  return refs
    .filter(r => reasonFigure(r) !== undefined && !bound.includes(r))
    .map(r => `the geometry reason ${r} is accepted but not bound to the figure (reasons: [{ card, bind }])`);
}
