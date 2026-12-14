/**
 * Vector templates (pack V, slice V1: docs/content/PACK_V_PLAN.md (b)):
 *
 * - `vec_lines`: Chasles and decomposition steps on a figure: up to three
 *   vector steps, each a chain «→a = →b = …» from its `ref` to one of its
 *   final forms (`goal`, `goals`) or to a combination of its `basis`;
 * - `vec_claim`: the same vector steps, then G1 claim steps
 *   («donc (AB) ∥ (ED)», «C milieu de [DE]») or claim cards.
 *
 * Every argument is checked when the graph is built: the figure loads, each
 * ref and final form reads, each final form is the ref on every position of
 * the figure, each basis vector is a single vector, each known wrong side is
 * false, each claim is true (G1's checks), each bound reason applies.
 */
import { EngineError } from '../engine/rational';
import { combo, readVecSide, sameCombo, scopeOf, simpleForm, termsOf, vecEqual, type NamedVectors } from '../engine/vectors';
import type { Graph, GraphNode } from './graph';
import { figureFromArg, type GeoFigureArg } from './geoLine';
import {
  checkBoundReasons,
  checkClaimCards,
  claimStep,
  figureArg,
  reasonsArg,
  type ClaimStep,
} from './templatesGeo';
import { registerTemplate, type Args, type Template } from './templates';
import { graphOf } from './templatesFunction';
import type { VectorSpec } from './vectorLine';
import type { Figure } from '../engine/geoClaims';

/** Every card a vector question may have; a graph keeps the ones it uses, in this order. */
export const VECTOR_CARDS = ['idea', 'vector', 'vector2', 'vector3', 'claim', 'claim2', 'claim3', 'conclude'] as const;

const SUFFIX = ['', '2', '3'] as const;

interface VectorStep {
  ref?: unknown;
  goal?: unknown;
  goals?: unknown;
  basis?: unknown;
  given?: unknown;
  knownWrong?: unknown;
  label?: unknown;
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

function namedArg(v: unknown, fig: Figure): NamedVectors | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError('named must be { u: ["A", "B"] }');
  }
  for (const [name, pair] of Object.entries(v as Record<string, unknown>)) {
    if (!/^[a-z]$/.test(name) || !Array.isArray(pair) || pair.length !== 2 || !pair.every(p => typeof p === 'string' && fig.names.includes(p))) {
      throw new EngineError(`named: ${name} must be a small letter and two points of the figure`);
    }
  }
  return v as NamedVectors;
}

function vectorStep(geo: GeoFigureArg, named: NamedVectors | undefined, s: VectorStep, k: number): GraphNode {
  const what = `vector ${k + 1}`;
  const fig = figureFromArg(geo);
  const scope = scopeOf(fig, named);
  const ref = text(s.ref, `${what}: ref`);
  const refSide = readVecSide(ref, scope);
  const refCombo = refSide ? combo(refSide) : null;
  if (!refCombo) {
    throw new EngineError(`${what}: «${ref}» is not a vector of the figure`);
  }
  const goals = [...new Set([...(s.goal !== undefined ? [text(s.goal, `${what}: goal`)] : []), ...texts(s.goals, `${what}: goals`)])];
  const basis = texts(s.basis, `${what}: basis`);
  if (goals.length === 0 && basis.length === 0) {
    throw new EngineError(`${what}: a goal (or a basis) is needed`);
  }
  for (const g of goals) {
    const gs = readVecSide(g, scope);
    const gc = gs ? combo(gs) : null;
    if (!gs || !gc) {
      throw new EngineError(`${what}: the final form ${g} does not read`);
    }
    if (!simpleForm(gs)) {
      throw new EngineError(`${what}: the final form ${g} is not written simply (each vector once)`);
    }
    const v = vecEqual(fig, gc, refCombo, named);
    if (v.holds !== 'always') {
      throw new EngineError(`${what}: the final form ${g} is not ${ref} on the figure${v.holds === 'sometimes' ? ` (false in position ${v.failsAt})` : ''}`);
    }
    if (sameCombo(gc, refCombo)) {
      throw new EngineError(`${what}: the final form ${g} is the ref itself`);
    }
  }
  for (const b of basis) {
    const bs = readVecSide(b, scope);
    const ts = bs ? termsOf(bs) : null;
    if (!ts || ts.length !== 1 || ts[0]!.v.kind === 'zero') {
      throw new EngineError(`${what}: the basis vector ${b} must be one vector`);
    }
  }
  const knownWrong = (() => {
    const v = s.knownWrong;
    if (v === undefined) {
      return [];
    }
    if (!Array.isArray(v) || !v.every(x => x !== null && typeof x === 'object' && typeof (x as { expr?: unknown }).expr === 'string' && typeof (x as { id?: unknown }).id === 'string')) {
      throw new EngineError(`${what}: knownWrong must be [{ expr, id }]`);
    }
    return v as { expr: string; id: string }[];
  })();
  for (const w of knownWrong) {
    const ws = readVecSide(w.expr, scope);
    const wc = ws ? combo(ws) : null;
    if (!wc) {
      throw new EngineError(`${what}: the known wrong ${w.expr} does not read`);
    }
    if (vecEqual(fig, wc, refCombo, named).holds === 'always') {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
  const spec: VectorSpec = {
    ...geo,
    ref,
    goals,
    ...(basis.length > 0 && { basis }),
    ...(s.given === true && { given: true }),
    knownWrong,
    ...(named && { named }),
  };
  return {
    id: `vector${SUFFIX[k]!}`,
    planCard: `vector${SUFFIX[k]!}`,
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: typeof s.label === 'string' ? s.label : ref,
    nameKey: 'geoNode.vector',
    vector: spec,
  };
}

function buildVector(id: string, args: Args): Graph {
  const reasons = reasonsArg(args.reasons);
  const geo: GeoFigureArg = { ...figureArg(args), reasons: reasons.map(r => r.card) };
  const fig = figureFromArg(geo);
  const named = namedArg(args.named, fig);
  const vectorSteps: VectorStep[] = Array.isArray(args.vectors)
    ? (args.vectors as VectorStep[])
    : args.ref !== undefined
    ? [args as unknown as VectorStep]
    : [];
  const claimSteps: ClaimStep[] = Array.isArray(args.claims)
    ? (args.claims as ClaimStep[])
    : args.claim !== undefined || args.targets !== undefined
    ? [args as unknown as ClaimStep]
    : [];
  if (vectorSteps.length === 0 || vectorSteps.length > 3 || claimSteps.length > 3) {
    throw new EngineError(`${id}: 1 to 3 vector steps and at most 3 claim steps`);
  }
  if (id === 'vec_lines' && (claimSteps.length > 0 || args.cards !== undefined)) {
    throw new EngineError(`${id}: claims belong to vec_claim`);
  }
  const nodes = [
    ...vectorSteps.map((s, k) => vectorStep(geo, named, s, k)),
    ...claimSteps.map((s, k) => claimStep(geo, fig, s, k)),
  ];
  checkClaimCards(fig, args.cards);
  checkBoundReasons(fig, reasons);
  const used = new Set(nodes.map(n => n.planCard));
  const cards = VECTOR_CARDS.filter(c => c === 'idea' || c === 'conclude' || used.has(c));
  return { ...graphOf(id, cards, nodes), printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: VECTOR_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildVector(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const VECTOR_TEMPLATE_IDS = ['vec_lines', 'vec_claim'] as const;
for (const id of VECTOR_TEMPLATE_IDS) {
  registerTemplate(template(id));
}
