/**
 * Space templates (pack I, `tpl.space`: docs/content/PACK_I_PLAN.md (c)), on
 * a solid (a preset cube, pavé, tetrahedron, pyramid) and the points built
 * from it, or on points with coordinates in a repère:
 *
 * - `sp_values`: up to three value steps (cards coords, coords2, coords3):
 *   a vector chain through the solid, coordinates, components, u·v, u ∧ v,
 *   a length, an area, a volume, letters he solves for; then up to three
 *   claim steps (aligned, coplanar, a nature, a position).
 * - `sp_equations`: up to two equation steps (cards equation, equation2): a
 *   plane or a sphere in M(x ; y ; z), judged as a set of points, finished in
 *   its form; a parametric line step (card line); value and claim steps may
 *   come with them.
 * - `sp_claims`: up to three claim steps, no repère needed (2ème, 1ère).
 *
 * - Pack I2: `reasons: [{ card, bind }]` binds reason cards to the solid's
 *   points: a space card (`es.*`) or one of the plane cards accepted inside a
 *   face (`FACE_CARDS`, their points must be coplanar). Every condition and
 *   conclusion must hold in every position (docs/content/PACK_I2_PLAN.md (b)).
 *
 * Every argument is checked when the graph is built: the solid builds, each
 * ref reads and has a value, each final form equals the ref and is written
 * as one, each known wrong line is wrong, each equation is written in its
 * form, each claim is true in every position and each claim card's truth is
 * the engine's.
 */
import { EngineError } from '../engine/rational';
import { checkSpaceClaim, type SolidSpec, type SpaceFrame, type SpacePointDef } from '../engine/space';
import { checkSpaceReason, readSpaceClaim } from '../engine/spaceClaims';
import { reasonFigure } from '../content/reasons/lower';
import {
  envsOf,
  readSpLine,
  readSpSide,
  sameSpFinalForm,
  spEquationForm,
  spLinkHolds,
  spValue,
  type SpaceEquationForm,
} from '../engine/spaceRead';
import type { ExprSpec } from './exprLine';
import type { GeoClaimSpec } from './geoLine';
import type { Graph, GraphNode } from './graph';
import { spaceEqualsRef, spaceFigOf, spaceScopeOf, type SpaceFigArg, type SpaceLineArg } from './spaceLine';
import { registerTemplate, type Args, type Template } from './templates';
import { exprNode, graphOf } from './templatesFunction';
import { reasonsArg, type BoundReason } from './templatesGeo';

/** The plane cards a space step may bind inside a face of the solid (pack I2). */
export const FACE_CARDS = [
  'gl.droite-milieux',
  'gl.droite-milieux-reciproque',
  'gl.thales',
  'gl.thales-reciproque',
  'gl.pythagore',
  'gl.pythagore-reciproque',
  'gl.parallelogramme-cotes-egaux',
  'gl.parallelogramme-cotes',
  'gl.parallelogramme-diagonales',
  'gl.parallelogramme-proprietes',
  'gl.rectangle',
  'gl.losange',
  'gl.carre',
  'gl.centre-gravite',
  'gl.mediatrice-equidistant',
] as const;

/** Each bound card on the solid: throws on the first condition or conclusion that fails. */
export function checkSpaceReasons(fig: SpaceFigArg, reasons: readonly BoundReason[]): void {
  const built = spaceFigOf(fig);
  for (const r of reasons) {
    const face = (FACE_CARDS as readonly string[]).includes(r.card);
    if (!r.card.startsWith('es.') && !face) {
      throw new EngineError(`reasons: ${r.card} is not a space card (es.*) or a plane card accepted inside a face`);
    }
    const f = reasonFigure(r.card);
    if (!f) {
      throw new EngineError(`reasons: ${r.card} is not a card with a figure`);
    }
    for (const role of f.roles) {
      const p = r.bind[role];
      if (p === undefined || !built.names.includes(p)) {
        throw new EngineError(`reasons: ${r.card} binds its role ${role} to ${String(p)}, not a point of the solid`);
      }
    }
    const issues = checkSpaceReason(built.positions, built.names, f, r.bind, face);
    if (issues.length > 0) {
      const i = issues[0]!;
      const why = i.verdict === 'unreadable' ? 'does not read' : i.verdict.holds === 'sometimes' ? `is false in position ${i.verdict.failsAt}` : 'is false';
      throw new EngineError(`reasons: ${r.card} does not apply here: its ${i.part} «${i.claim}» ${why}`);
    }
  }
}

/** Every card a space question may have; a graph keeps the ones it uses, in this order. */
export const SPACE_CARDS = ['idea', 'coords', 'coords2', 'coords3', 'equation', 'equation2', 'line', 'claim', 'claim2', 'claim3', 'conclude'] as const;

const SUFFIX = ['', '2', '3'] as const;
const FORMS: readonly SpaceEquationForm[] = ['plane', 'sphere', 'sphere_centre', 'sphere_expanded'];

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

function pairsArg<K extends string>(v: unknown, key: K, what: string): ({ id: string } & Record<K, string>)[] {
  if (v === undefined) {
    return [];
  }
  if (!Array.isArray(v) || !v.every(x => isRecord(x) && typeof x[key] === 'string' && typeof x.id === 'string')) {
    throw new EngineError(`${what}: knownWrong must be [{ ${key}, id }]`);
  }
  return v as ({ id: string } & Record<K, string>)[];
}

/** The solid of the block: `solid`, `points`, `frame`, `named`; the pad's letters `show`. */
function figArg(args: Args): { fig: SpaceFigArg; show: string[] } {
  const solid = args.solid;
  const points = args.points;
  if (solid === undefined && points === undefined) {
    throw new EngineError('space: a solid or points are needed');
  }
  if (solid !== undefined && (!isRecord(solid) || typeof solid.kind !== 'string')) {
    throw new EngineError('space: solid must be { kind: cube | pave | tetra | pyramid, … }');
  }
  if (points !== undefined && (!Array.isArray(points) || !points.every(p => isRecord(p) && typeof p.id === 'string'))) {
    throw new EngineError('space: points must be the list of the built points');
  }
  const frame = args.frame;
  if (frame !== undefined && (!isRecord(frame) || typeof frame.origin !== 'string' || !Array.isArray(frame.axes) || frame.axes.length !== 3)) {
    throw new EngineError('space: frame must be { origin, axes: [[A, B], [A, D], [A, E]] }');
  }
  const named = args.named;
  if (named !== undefined && !isRecord(named)) {
    throw new EngineError('space: named must be { u: ["A", "B"] } or { n: [2, -1, 1] }');
  }
  const reasons = reasonsArg(args.reasons);
  const fig: SpaceFigArg = {
    ...(reasons.length > 0 && { reasons: reasons.map(r => r.card) }),
    ...(args.cross === true && { cross: true }),
    ...(solid !== undefined && { solid: solid as unknown as SolidSpec }),
    ...(points !== undefined && { points: points as unknown as SpacePointDef[] }),
    ...(frame !== undefined && { frame: frame as unknown as SpaceFrame }),
    ...(named !== undefined && { named: named as unknown as NonNullable<SpaceFigArg['named']> }),
  };
  const built = spaceFigOf(fig);
  for (const [name, v] of Object.entries(fig.named ?? {})) {
    const ok =
      /^[a-z]'{0,2}$/.test(name) &&
      !'xyz'.includes(name) &&
      Array.isArray(v) &&
      ((v.length === 2 && v.every(p => typeof p === 'string' && built.names.includes(p))) || (v.length === 3 && v.every(p => typeof p === 'number')));
    if (!ok) {
      throw new EngineError(`space: named ${name} must be a small letter (not x, y, z), primes allowed, and two points or three numbers`);
    }
  }
  if (fig.frame) {
    for (const id of [fig.frame.origin, ...fig.frame.axes.flat()]) {
      if (!built.names.includes(id)) {
        throw new EngineError(`space: the frame's point ${id} is not on the solid`);
      }
    }
  }
  const hidden = new Set(built.defs.filter(d => d.hidden === true).map(d => d.id));
  const show = args.show === undefined ? built.names.filter(n => !hidden.has(n)) : texts(args.show, 'space: show');
  for (const n of show) {
    if (!built.names.includes(n)) {
      throw new EngineError(`space: show names ${n}, not a point of the solid`);
    }
  }
  return { fig: { ...fig, pad: show }, show };
}

interface ValueStep {
  ref?: unknown;
  goal?: unknown;
  goals?: unknown;
  given?: unknown;
  nameless?: unknown;
  unknown?: unknown;
  known?: unknown;
  free?: unknown;
  knownWrong?: unknown;
  label?: unknown;
}

function nameKeyOf(ref: string): string {
  const s = ref.replace(/\s+/g, '');
  if (/^vec\(/.test(s) || /^[A-Z][0-9']*$/.test(s) || /^\(/.test(s) || /^[xyz]_/.test(s)) {
    return 'geoNode.coords';
  }
  if (/^[A-Z][0-9']*[A-Z][0-9']*$/.test(s) || /^norm\(/.test(s)) {
    return 'geoNode.length';
  }
  return 'geoNode.value';
}

function valueStep(fig: SpaceFigArg, s: ValueStep, k: number): GraphNode {
  const what = `space value ${k + 1}`;
  const names = spaceFigOf(fig).names;
  const unknown = s.unknown === undefined ? undefined : text(s.unknown, `${what}: unknown`);
  if (unknown !== undefined && !names.includes(unknown)) {
    throw new EngineError(`${what}: the unknown point ${unknown} is not on the solid`);
  }
  if (s.known !== undefined && (!isRecord(s.known) || !Object.values(s.known).every(v => typeof v === 'string'))) {
    throw new EngineError(`${what}: known must be { a: "x_M" }`);
  }
  const arg: SpaceLineArg = {
    ...fig,
    mode: 'value',
    ...(unknown !== undefined && { unknown }),
    ...(s.known !== undefined && { known: s.known as Record<string, string> }),
    ...(s.free !== undefined && { free: texts(s.free, `${what}: free`) }),
    ...(s.nameless === true && { nameless: true }),
  };
  const scope = spaceScopeOf(arg);
  const ref = text(s.ref, `${what}: ref`);
  const refSide = readSpSide(ref, scope);
  if (!refSide || spValue(refSide, scope, envsOf(scope)[0]) === null) {
    throw new EngineError(`${what}: «${ref}» is not a quantity of the solid`);
  }
  const goals = [...new Set([...(s.goal !== undefined ? [text(s.goal, `${what}: goal`)] : []), ...texts(s.goals, `${what}: goals`)])];
  if (goals.length === 0) {
    throw new EngineError(`${what}: a goal is needed`);
  }
  for (const g of goals) {
    const gs = readSpSide(g, scope);
    if (!gs) {
      throw new EngineError(`${what}: the final form ${g} does not read`);
    }
    if (spLinkHolds(refSide, gs, scope) !== 'yes') {
      throw new EngineError(`${what}: the final form ${g} is not ${ref} on the solid`);
    }
    if (!sameSpFinalForm(gs, gs)) {
      throw new EngineError(`${what}: the final form ${g} must be a number or a triple of numbers`);
    }
  }
  const knownWrong = pairsArg(s.knownWrong, 'expr', what);
  for (const w of knownWrong) {
    const ws = readSpSide(w.expr, scope);
    if (!ws) {
      throw new EngineError(`${what}: the known wrong ${w.expr} does not read`);
    }
    if (spLinkHolds(refSide, ws, scope) !== 'no') {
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
    space: arg,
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

function equationStep(fig: SpaceFigArg, s: EquationStep, k: number): GraphNode {
  const what = `space equation ${k + 1}`;
  const target = text(s.equation, `${what}: equation`);
  const form = (s.form ?? 'plane') as SpaceEquationForm;
  if (!FORMS.includes(form)) {
    throw new EngineError(`${what}: form must be one of ${FORMS.join(', ')}`);
  }
  const free = texts(s.free, `${what}: free`);
  const arg: SpaceLineArg = { ...fig, mode: 'equation', form, ...(free.length > 0 && { free }) };
  const scope = spaceScopeOf(arg);
  const sides = readSpLine(target, scope);
  if (!sides || sides.length !== 2) {
    throw new EngineError(`${what}: the equation ${target} does not read as one equation`);
  }
  if (!spEquationForm(sides[0]!, sides[1]!, form, free)) {
    throw new EngineError(`${what}: the equation ${target} is not written in the form «${form}»`);
  }
  const knownWrong = pairsArg(s.knownWrong, 'expr', what);
  const spec: ExprSpec = {
    variable: 'x',
    exact: true,
    ref: target,
    goals: [target],
    goalNames: [],
    knownWrong,
    space: arg,
    ...(s.given === true && { given: true }),
  };
  for (const w of knownWrong) {
    const ws = readSpLine(w.expr, scope);
    if (!ws || ws.length !== 2) {
      throw new EngineError(`${what}: the known wrong ${w.expr} does not read as an equation`);
    }
    if (spaceEqualsRef(spec, w.expr)) {
      throw new EngineError(`${what}: the known wrong ${w.expr} is not wrong`);
    }
  }
  const label = typeof s.label === 'string' ? s.label : target;
  return { ...exprNode(`equation${SUFFIX[k]!}`, `equation${SUFFIX[k]!}`, 'result', spec, label), nameKey: 'geoNode.equation' };
}

interface LineStep {
  through?: unknown;
  to?: unknown;
  dir?: unknown;
  example?: unknown;
  label?: unknown;
}

function lineStep(fig: SpaceFigArg, s: LineStep): GraphNode {
  const what = 'space line';
  const through = text(s.through, `${what}: through`);
  const to = s.to === undefined ? undefined : text(s.to, `${what}: to`);
  const dir = s.dir === undefined ? undefined : text(s.dir, `${what}: dir`);
  if ((to === undefined) === (dir === undefined)) {
    throw new EngineError(`${what}: give the second point (to) or the direction (dir)`);
  }
  const arg: SpaceLineArg = { ...fig, mode: 'line', line: { through, ...(to !== undefined && { to }), ...(dir !== undefined && { dir }) } };
  const example = text(s.example, `${what}: example (a right representation, «x = 1 + t ; y = −2 + t ; z = 2t»)`);
  const spec: ExprSpec = { variable: 'x', exact: true, ref: example, goals: [example], goalNames: [], knownWrong: [], space: arg };
  if (!spaceEqualsRef(spec, example)) {
    throw new EngineError(`${what}: the example ${example} is not the line`);
  }
  const label = typeof s.label === 'string' ? s.label : example;
  return { ...exprNode('line', 'line', 'result', spec, label), nameKey: 'geoNode.equation' };
}

interface ClaimStep {
  claim?: unknown;
  targets?: unknown;
  knownWrong?: unknown;
}

function claimStep(fig: SpaceFigArg, show: readonly string[], s: ClaimStep, k: number): GraphNode {
  const what = `space claim ${k + 1}`;
  const built = spaceFigOf(fig);
  const targets = [...(s.claim !== undefined ? [text(s.claim, what)] : []), ...texts(s.targets, `${what}: targets`)];
  if (targets.length === 0) {
    throw new EngineError(`${what}: a claim is needed`);
  }
  for (const t of targets) {
    const c = readSpaceClaim(t, built.names);
    if (!c) {
      throw new EngineError(`${what}: «${t}» is not a claim the reader knows`);
    }
    const v = checkSpaceClaim(built.positions, c);
    if (v.holds !== 'always') {
      throw new EngineError(`${what}: «${t}» is ${v.holds === 'never' ? 'false' : `false in position ${v.failsAt}`} on the solid`);
    }
  }
  const knownWrong = pairsArg(s.knownWrong, 'claim', what);
  for (const w of knownWrong) {
    const c = readSpaceClaim(w.claim, built.names);
    if (!c) {
      throw new EngineError(`${what}: the known wrong «${w.claim}» does not read`);
    }
    if (checkSpaceClaim(built.positions, c).holds === 'always') {
      throw new EngineError(`${what}: the known wrong «${w.claim}» is true`);
    }
  }
  const spec: GeoClaimSpec = { figure: [], points: [...show], targets, knownWrong, space: fig, ...(fig.reasons && { reasons: fig.reasons }) };
  const suffix = SUFFIX[k]!;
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

/** Claim cards (`cards: [{ text, truth }]`, a «vrai ou faux» pick): the truth the engine computes must be the one written. */
function checkCards(fig: SpaceFigArg, v: unknown): void {
  if (v === undefined) {
    return;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('cards must be [{ text, truth }]');
  }
  const built = spaceFigOf(fig);
  for (const c of v as { text?: unknown; truth?: unknown }[]) {
    const t = text(c.text, 'card text');
    const claim = readSpaceClaim(t, built.names);
    if (!claim) {
      throw new EngineError(`card «${t}» is not a claim the reader knows`);
    }
    const holds = checkSpaceClaim(built.positions, claim).holds;
    const truth = holds === 'always' ? 'true' : holds === 'never' ? 'false' : 'sometimes';
    if (c.truth !== truth && !(c.truth === 'false' && truth === 'sometimes')) {
      throw new EngineError(`card «${t}»: the engine finds it ${truth}, the content says ${String(c.truth)}`);
    }
  }
}

function buildSpace(id: string, args: Args): Graph {
  const { fig, show } = figArg(args);
  const valueSteps: ValueStep[] = Array.isArray(args.values) ? (args.values as ValueStep[]) : args.ref !== undefined ? [args as unknown as ValueStep] : [];
  const equationSteps: EquationStep[] = Array.isArray(args.equations) ? (args.equations as EquationStep[]) : args.equation !== undefined ? [args as unknown as EquationStep] : [];
  const line: LineStep | undefined = isRecord(args.line) ? (args.line as LineStep) : undefined;
  const claimSteps: ClaimStep[] = Array.isArray(args.claims) ? (args.claims as ClaimStep[]) : args.claim !== undefined ? [args as unknown as ClaimStep] : [];
  if (valueSteps.length > 3 || equationSteps.length > 2 || claimSteps.length > 3) {
    throw new EngineError(`${id}: at most 3 value steps, 2 equation steps, 1 line and 3 claim steps`);
  }
  if (id === 'sp_values' && (valueSteps.length === 0 || equationSteps.length > 0 || line)) {
    throw new EngineError('sp_values: 1 to 3 value steps (ref, goal), no equation or line step');
  }
  if (id === 'sp_equations' && equationSteps.length === 0 && !line) {
    throw new EngineError('sp_equations: an equation step (equation, form) or a line step (line) is needed');
  }
  if (id === 'sp_claims' && (claimSteps.length === 0 || valueSteps.length > 0 || equationSteps.length > 0 || line)) {
    throw new EngineError('sp_claims: 1 to 3 claim steps only');
  }
  const nodes = [
    ...valueSteps.map((s, k) => valueStep(fig, s, k)),
    ...equationSteps.map((s, k) => equationStep(fig, s, k)),
    ...(line ? [lineStep(fig, line)] : []),
    ...claimSteps.map((s, k) => claimStep(fig, show, s, k)),
  ];
  checkCards(fig, args.cards);
  checkSpaceReasons(fig, reasonsArg(args.reasons));
  const used = new Set(nodes.map(n => n.planCard));
  const cards = SPACE_CARDS.filter(c => c === 'idea' || c === 'conclude' || used.has(c));
  return { ...graphOf(id, cards, nodes), printed: [] };
}

const CACHE = new Map<string, Graph>();

const template = (id: string): Template => ({
  id,
  cardKeys: SPACE_CARDS,
  build(args) {
    const key = `${id}|${JSON.stringify(args)}`;
    let g = CACHE.get(key);
    if (!g) {
      g = buildSpace(id, args);
      CACHE.set(key, g);
    }
    return g;
  },
});

export const SPACE_TEMPLATE_IDS = ['sp_values', 'sp_equations', 'sp_claims'] as const;
for (const id of SPACE_TEMPLATE_IDS) {
  registerTemplate(template(id));
}

