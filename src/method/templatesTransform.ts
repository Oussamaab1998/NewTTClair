/**
 * Transformation templates (pack H: docs/content/PACK_H_PLAN.md (b), (c)):
 *
 * - `tr_claims`: up to three claim steps on a figure with the content's maps
 *   (`maps: { t: "t(vec(IJ))", f: { from: ["A", "B"], to: ["B", "C"],
 *   direct: true } }`). A step's claim is a line about the maps («t(B) = K»,
 *   «t⟨(AB)⟩ = (JK)», «t(𝒞) = 𝒞(J; AB/2)», «f = r(O; pi/2)», «f ∘ f = S(O)»,
 *   transformLine.ts) or a G1 claim («(JK) ∥ (AB)», «AIJA' parallélogramme»).
 *   Claim cards (`cards: [{ text, truth }]`) may be either kind too.
 *
 * Every argument is checked when the graph is built: the figure loads, each
 * map reads, each claim of a step reads and is true in every position (the
 * content writes the step's subject first: «t(B) = K», not «K = t(B)»), each
 * known wrong claim is false, each card's truth is the engine's, and each
 * bound reason applies.
 */
import { checkGeoClaim, readGeoClaim, type Figure } from '../engine/geoClaims';
import { EngineError } from '../engine/rational';
import { checkTrClaim, isPlain, readTrClaim, type TrLocusDef, type TrMapDef } from '../engine/transformations';
import { figureFromArg, type GeoClaimSpec, type GeoFigureArg } from './geoLine';
import type { Graph, GraphNode } from './graph';
import { registerTemplate, type Args, type Template } from './templates';
import { checkBoundReasons, figureArg, reasonsArg } from './templatesGeo';
import { graphOf } from './templatesFunction';
import { trScope, type TrArg } from './transformLine';

/** Every card a transformation question may have; a graph keeps the ones it uses, in this order. */
export const TR_CARDS = ['idea', 'claim', 'claim2', 'claim3', 'conclude'] as const;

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

function mapsArg(v: unknown): TrArg {
  if (v === undefined) {
    // Pack H2: a step about the figure's oriented angles only.
    return { maps: {} };
  }
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError('tr_claims: maps must be { t: "t(vec(IJ))", … }');
  }
  for (const [name, d] of Object.entries(v as Record<string, unknown>)) {
    const ok =
      typeof d === 'string' ||
      (d !== null &&
        typeof d === 'object' &&
        Array.isArray((d as { from?: unknown }).from) &&
        Array.isArray((d as { to?: unknown }).to) &&
        typeof (d as { direct?: unknown }).direct === 'boolean');
    if (!ok) {
      throw new EngineError(`maps: ${name} must be a text or { from, to, direct }`);
    }
  }
  return { maps: v as Record<string, TrMapDef> };
}

/** Pack H3: `locus: { name: 'Γ', on: '𝒞', map: 'r', minus: ['A'] }`, the set of the lines «Γ = 𝒞′ ∖ {A}». */
function locusArg(v: unknown): TrLocusDef | undefined {
  if (v === undefined) {
    return undefined;
  }
  const l = v as Partial<TrLocusDef> | null;
  if (
    !l ||
    typeof l !== 'object' ||
    typeof l.name !== 'string' ||
    typeof l.on !== 'string' ||
    typeof l.map !== 'string' ||
    (l.minus !== undefined && !(Array.isArray(l.minus) && l.minus.every(x => typeof x === 'string')))
  ) {
    throw new EngineError('tr_claims: locus must be { name, on, map, minus? }');
  }
  return l as TrLocusDef;
}

/** The truth of a claim of either kind on the figure, or null when no reader knows it. */
function truthOf(geo: GeoFigureArg & { tr: TrArg }, fig: Figure, t: string): { holds: string; failsAt?: number; tr: boolean } | null {
  const scope = trScope(geo);
  const tc = readTrClaim(t, scope);
  if (tc) {
    return { ...checkTrClaim(scope, tc), tr: true };
  }
  const gc = readGeoClaim(t, fig);
  return gc ? { ...checkGeoClaim(fig, gc), tr: false } : null;
}

interface ClaimStepArg {
  claim?: unknown;
  targets?: unknown;
  knownWrong?: unknown;
  label?: unknown;
}

function trClaimStep(geo: GeoFigureArg & { tr: TrArg }, fig: Figure, s: ClaimStepArg, k: number): GraphNode {
  const what = `claim ${k + 1}`;
  const targets = [...(s.claim !== undefined ? [text(s.claim, what)] : []), ...texts(s.targets, `${what}: targets`)];
  if (targets.length === 0) {
    throw new EngineError(`${what}: a claim is needed`);
  }
  const scope = trScope(geo);
  for (const t of targets) {
    const v = truthOf(geo, fig, t);
    if (!v) {
      throw new EngineError(`${what}: «${t}» is not a claim the reader knows`);
    }
    if (v.holds !== 'always') {
      throw new EngineError(`${what}: «${t}» is ${v.holds === 'never' ? 'false' : `false in position ${v.failsAt}`} on the figure`);
    }
    const tc = readTrClaim(t, scope);
    if (tc && tc.k === 'eq') {
      if (isPlain(tc.sides[0]!)) {
        throw new EngineError(`${what}: «${t}» must start with the step's subject (t(B) = K, not K = t(B))`);
      }
      if (!isPlain(tc.sides[tc.sides.length - 1]!)) {
        throw new EngineError(`${what}: «${t}» must end on a point, a figure or a map named by its elements`);
      }
    }
  }
  const knownWrong = (() => {
    const v = s.knownWrong;
    if (v === undefined) {
      return [];
    }
    if (!Array.isArray(v) || !v.every(x => x !== null && typeof x === 'object' && typeof (x as { claim?: unknown }).claim === 'string' && typeof (x as { id?: unknown }).id === 'string')) {
      throw new EngineError(`${what}: knownWrong must be [{ claim, id }]`);
    }
    return v as { claim: string; id: string }[];
  })();
  for (const w of knownWrong) {
    const v = truthOf(geo, fig, w.claim);
    if (!v) {
      throw new EngineError(`${what}: the known wrong «${w.claim}» does not read`);
    }
    if (v.holds === 'always') {
      throw new EngineError(`${what}: the known wrong «${w.claim}» is true`);
    }
  }
  const spec: GeoClaimSpec = { ...geo, targets, knownWrong };
  return {
    id: `claim${SUFFIX[k]!}`,
    planCard: `claim${SUFFIX[k]!}`,
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: typeof s.label === 'string' ? s.label : targets[0]!,
    nameKey: 'geoNode.claim',
    geoClaim: spec,
  };
}

function checkCards(geo: GeoFigureArg & { tr: TrArg }, fig: Figure, v: unknown): void {
  if (v === undefined) {
    return;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('cards must be [{ text, truth }]');
  }
  for (const c of v as { text?: unknown; truth?: unknown }[]) {
    const t = text(c.text, 'card text');
    const r = truthOf(geo, fig, t);
    if (!r) {
      throw new EngineError(`card «${t}» is not a claim the reader knows`);
    }
    const holds = r.holds === 'always';
    if ((c.truth === 'true') !== holds) {
      throw new EngineError(`card «${t}» is ${holds ? 'true' : 'not always true'} on the figure, not ${String(c.truth)}`);
    }
  }
}

function buildTr(id: string, args: Args): Graph {
  const reasons = reasonsArg(args.reasons);
  const geo = { ...figureArg(args), reasons: reasons.map(r => r.card), tr: { ...mapsArg(args.maps), ...(args.locus !== undefined && { locus: locusArg(args.locus)! }) } };
  const fig = figureFromArg(geo);
  trScope(geo);
  const steps: ClaimStepArg[] = Array.isArray(args.claims)
    ? (args.claims as ClaimStepArg[])
    : args.claim !== undefined || args.targets !== undefined
    ? [args as unknown as ClaimStepArg]
    : [];
  if (steps.length === 0 || steps.length > 3) {
    throw new EngineError(`${id}: 1 to 3 claim steps`);
  }
  const nodes = steps.map((s, k) => trClaimStep(geo, fig, s, k));
  checkCards(geo, fig, args.cards);
  checkBoundReasons(fig, reasons);
  const used = new Set(nodes.map(n => n.planCard));
  const cards = TR_CARDS.filter(c => c === 'idea' || c === 'conclude' || used.has(c));
  return { ...graphOf(id, cards, nodes), printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: TR_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildTr(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

/** `tr_maps` (H2: nature, elements, composition, complex writing, oriented angles) shares the reader and the cards. */
export const TR_TEMPLATE_IDS = ['tr_claims', 'tr_maps'] as const;
for (const id of TR_TEMPLATE_IDS) {
  registerTemplate(template(id));
}
