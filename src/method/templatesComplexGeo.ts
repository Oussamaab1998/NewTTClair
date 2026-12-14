/**
 * Complex geometry (pack J3, `tpl.complex_geometry`, docs/content/PACK_J_PLAN.md
 * (c) J3): `cx_geometry`, a question on points given by their affixes.
 *
 * - `points`: { A: '2+3i', B: '1-2i', … }. Each point P gives the name z_P
 *   (its affix) to the complex lines, and a fixed point of the figure.
 * - `steps` (cards step1 … step4): complex lines, as `cx_lines` (lengths
 *   |z_B − z_A|, affixes of points and vectors, the quotient or the product
 *   (z_C − z_B)·conj(z_A − z_B), a middle, an image z′ = f(z_P), a check that a
 *   point is on a set).
 * - `claims` (cards claim, claim2, claim3): claims about the figure, read and
 *   judged by pack G1 (`geo_claims`: «ABC rectangle isocèle en B», «(AB) ⊥ (CD)»,
 *   «A, B, C alignés», «ABCD carré», «OACB losange»), on the figure the affixes
 *   draw. Claim cards (`cards: [{ text, truth }]`) are checked by G1 too.
 * - `sets` (card set, a pick): a set of points M(z) given by a condition
 *   («abs(z-z_A)=abs(z-z_B)», «arg(z-z_A)≡π/4[2π]»), with its cards
 *   (`{ text, set, truth }`, set = the line (PQ), the médiatrice of [PQ], the
 *   circle of centre P and radius r or through Q, the circle of diameter
 *   [PQ], the half-line [PQ), the segment [PQ]). Each card's truth is tested
 *   by sampling: points of the described set satisfy the condition, points
 *   off it do not.
 *
 * - `place` (card place): points to place on the complex plane (pack J4,
 *   comp.ComplexPlane): `{ grid: { re: [lo, hi], im: [lo, hi], step? },
 *   points: ['A', 'B'], show?: ['O'] }`; each target is its affix, which must
 *   be a crossing of the grid. His line (`A(2;3)`) is judged by placeLine.ts.
 *
 * Everything is checked when the graph is built; a content mistake throws.
 * The ⟺ chain in x and y of a set («AM² = BM² ⟺ … ⟺ x + 5y − 4 = 0») stays
 * a real chain (proof.equiv), not this template's.
 */
import { c, cabs, csub, near, sameAngle, type C } from '../engine/complex';
import { evalC, parseComplex, type CNode } from '../engine/complexExpr';
import type { PointDef } from '../engine/geo2d';
import { snap, type Grid } from '../engine/placement';
import { ComplexPlanePropsSchema } from '../components/complex/complexPlaneSchema';
import { placeComponentOf, type PlaceBoard, type PlaceSpec } from './placeLine';
import { EngineError } from '../engine/rational';
import { checkComplexSpec, complexRefValues, complexReveal, planeProblem, type ComplexForm, type ComplexSpec } from './complexLine';
import type { Graph, GraphNode } from './graph';
import { buildGraphFor, registerTemplate, type Args, type Template } from './templates';

export const CX_GEO_CARDS = [
  'idea',
  'place',
  'step1',
  'step2',
  'step3',
  'step4',
  'claim',
  'claim2',
  'claim3',
  'set',
  'conclude',
] as const;

const FORMS: readonly ComplexForm[] = ['algebraic', 'exponential', 'trig', 'real', 'imaginary', 'any'];
/** A point name of a G1 figure (geo2d.ts ID). */
const FIGURE_ID = /^[A-Za-z][A-Za-z0-9_']{0,5}$/;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function texts(v: unknown, what: string): string[] | undefined {
  if (v === undefined) {
    return undefined;
  }
  if (!Array.isArray(v) || !v.every(x => typeof x === 'string' && x.trim() !== '')) {
    throw new EngineError(`cx_geometry: ${what} must be a list of texts`);
  }
  return v as string[];
}

// ---------------------------------------------------------------------------
// Points and names

interface Plane {
  /** z_A → '2+3i', and the content's other names. */
  names: Record<string, string>;
  /** The affixes, computed. */
  affix: Record<string, C>;
}

function planeOf(args: Args): Plane {
  const pts = args.points;
  if (!isRecord(pts) || Object.keys(pts).length === 0) {
    throw new EngineError('cx_geometry: points must map a point to its affix');
  }
  const names: Record<string, string> = {};
  const affix: Record<string, C> = {};
  const scope: Record<string, C> = {};
  for (const [p, text] of Object.entries(pts)) {
    if (typeof text !== 'string') {
      throw new EngineError(`cx_geometry: the affix of ${p} must be a text`);
    }
    const parsed = parseComplex(text, { names: Object.keys(scope) });
    if (!parsed.ok) {
      throw new EngineError(`cx_geometry: the affix of ${p} does not read`);
    }
    const v = evalC(parsed.ast, scope);
    if (!Number.isFinite(v.re) || !Number.isFinite(v.im)) {
      throw new EngineError(`cx_geometry: the affix of ${p} has no value`);
    }
    names[`z_${p}`] = text;
    scope[`z_${p}`] = v;
    affix[p] = v;
  }
  const more = args.names;
  if (more !== undefined) {
    if (!isRecord(more) || !Object.values(more).every(x => typeof x === 'string')) {
      throw new EngineError('cx_geometry: names must map a name to a text');
    }
    Object.assign(names, more as Record<string, string>);
  }
  return { names, affix };
}

/** The G1 figure the affixes draw: fixed points (and O when the paper uses it). */
function figureOfPlane(plane: Plane): PointDef[] {
  const defs: PointDef[] = Object.entries(plane.affix)
    .filter(([p]) => FIGURE_ID.test(p))
    .map(([p, v]) => ({ id: p, at: [v.re, v.im] as const }));
  if (!defs.some(d => d.id === 'O')) {
    defs.push({ id: 'O', at: [0, 0], hidden: true });
  }
  return defs;
}

// ---------------------------------------------------------------------------
// Value steps (complex lines)

function stepSpec(raw: unknown, plane: Plane, k: number): ComplexSpec {
  const where = `cx_geometry step${k}`;
  if (!isRecord(raw) || typeof raw.ref !== 'string') {
    throw new EngineError(`${where}: a step is {ref, …}`);
  }
  const form = raw.form;
  if (form !== undefined && !FORMS.includes(form as ComplexForm)) {
    throw new EngineError(`${where}: unknown form ${String(form)}`);
  }
  const own = isRecord(raw.names) ? (raw.names as Record<string, string>) : {};
  const goals = texts(raw.goals, 'goals');
  const label = texts(raw.labels, 'labels');
  const knownWrong = raw.knownWrong;
  if (
    knownWrong !== undefined &&
    !(Array.isArray(knownWrong) && knownWrong.every(w => isRecord(w) && typeof w.expr === 'string' && typeof w.id === 'string'))
  ) {
    throw new EngineError(`${where}: knownWrong is a list of {expr, id}`);
  }
  // A set of points in x and y (z = x + iy): his ⟺ chain from `start` to `goal`.
  const chain = raw.plane;
  if (chain !== undefined && !(isRecord(chain) && typeof chain.start === 'string' && typeof chain.goal === 'string')) {
    throw new EngineError(`${where}: plane is {start, goal}`);
  }
  const spec: ComplexSpec = {
    ref: raw.ref,
    names: { ...(chain ? { z: 'x+i*y' } : {}), ...plane.names, ...own },
    ...(chain && {
      letters: [
        { name: 'x', kind: 'real' as const },
        { name: 'y', kind: 'real' as const },
      ],
      plane: { start: chain.start as string, goal: chain.goal as string },
    }),
    ...(form !== undefined && { form: form as ComplexForm }),
    ...(goals && { goals }),
    ...(raw.given === true && { given: true }),
    ...(label && { label }),
    ...(knownWrong !== undefined && { knownWrong: knownWrong as { expr: string; id: string }[] }),
  };
  const errors = checkComplexSpec(spec);
  const chainError = spec.plane ? planeProblem(spec) : null;
  if (errors.length > 0 || chainError) {
    throw new EngineError(`${where}: ${[...errors, ...(chainError ? [chainError] : [])].join('; ')}`);
  }
  const ref = complexRefValues(spec);
  if (!ref || !ref.some(v => Number.isFinite(v.re) && Number.isFinite(v.im))) {
    throw new EngineError(`${where}: the ref ${spec.ref} has no value`);
  }
  return spec;
}

const lineNode = (k: number, spec: ComplexSpec, label: string): GraphNode => ({
  id: `cx${k}`,
  planCard: `step${k}`,
  role: 'result',
  unit: 'ratio',
  value: [0, 1],
  forms: [],
  bareOk: false,
  inputs: [],
  shape: { kind: 'product', of: [] },
  main: true,
  label,
  nameKey: 'complexNode.value',
  complex: spec,
});

// ---------------------------------------------------------------------------
// Sets of points, tested by sampling

export type PlaneSet =
  | { line: readonly [string, string] }
  | { bisector: readonly [string, string] }
  | { ray: readonly [string, string] }
  | { segment: readonly [string, string] }
  | { circle: { centre: string; radius?: string; through?: string } }
  | { diameter: readonly [string, string] }
  | { point: string };

const T_ON = [-2.3, -1.1, -0.4, 0.27, 0.61, 1.37, 2.6];

function pointOf(plane: Plane, p: string, where: string): C {
  const v = plane.affix[p];
  if (!v) {
    throw new EngineError(`${where}: ${p} is not a point`);
  }
  return v;
}

const lerp = (a: C, b: C, t: number): C => c(a.re + t * (b.re - a.re), a.im + t * (b.im - a.im));
const turn = (u: C): C => c(-u.im, u.re);

/** Points of the described set, and points just off it (the set's own neighbours). */
function samplesOf(set: PlaneSet, plane: Plane, where: string): { on: C[]; off: C[] } {
  const shift = (ps: C[], u: C, k: number): C[] => {
    const n = cabs(u) || 1;
    return ps.map(p => c(p.re + (k * u.re) / n, p.im + (k * u.im) / n));
  };
  if ('point' in set) {
    const p = pointOf(plane, set.point, where);
    return { on: [p], off: [c(p.re + 0.43, p.im), c(p.re - 0.2, p.im + 0.71), c(p.re + 1.3, p.im - 0.9)] };
  }
  if ('circle' in set || 'diameter' in set) {
    let o: C;
    let r: number;
    if ('diameter' in set) {
      const a = pointOf(plane, set.diameter[0], where);
      const b = pointOf(plane, set.diameter[1], where);
      o = lerp(a, b, 0.5);
      r = cabs(csub(b, a)) / 2;
    } else {
      o = pointOf(plane, set.circle.centre, where);
      if (set.circle.through !== undefined) {
        r = cabs(csub(pointOf(plane, set.circle.through, where), o));
      } else if (set.circle.radius !== undefined) {
        const p = parseComplex(set.circle.radius);
        r = p.ok ? evalC(p.ast, {}).re : NaN;
      } else {
        throw new EngineError(`${where}: a circle needs a radius or a point`);
      }
    }
    if (!(r > 0)) {
      throw new EngineError(`${where}: the circle has no radius`);
    }
    const on = T_ON.map(t => c(o.re + r * Math.cos(t * 1.7), o.im + r * Math.sin(t * 1.7)));
    const off = [
      ...T_ON.slice(0, 3).map(t => c(o.re + 1.31 * r * Math.cos(t), o.im + 1.31 * r * Math.sin(t))),
      ...T_ON.slice(3, 6).map(t => c(o.re + 0.62 * r * Math.cos(t), o.im + 0.62 * r * Math.sin(t))),
      o,
    ];
    return { on, off };
  }
  const pair = 'line' in set ? set.line : 'bisector' in set ? set.bisector : 'ray' in set ? set.ray : set.segment;
  const a = pointOf(plane, pair[0], where);
  const b = pointOf(plane, pair[1], where);
  if ('bisector' in set) {
    const m = lerp(a, b, 0.5);
    const u = turn(csub(b, a));
    const on = T_ON.map(t => c(m.re + t * u.re, m.im + t * u.im));
    return { on, off: [...shift(on.slice(0, 4), csub(b, a), 0.37), a, b] };
  }
  const u = csub(b, a);
  const ts = 'line' in set ? T_ON : 'ray' in set ? T_ON.filter(t => t > 0) : T_ON.filter(t => t > 0 && t < 1);
  const on = ts.map(t => lerp(a, b, t));
  const beyond = 'line' in set ? [] : 'ray' in set ? [-0.4, -1.1].map(t => lerp(a, b, t)) : [-0.4, 1.37, 2.6].map(t => lerp(a, b, t));
  return { on, off: [...shift(on.slice(0, 4), turn(u), 0.37), ...beyond] };
}

interface Condition {
  l: CNode;
  r: CNode;
  /** Compared modulo this (an argument), or exactly. */
  mod: number | null;
}

function conditionOf(text: string, plane: Plane, where: string): Condition {
  let t = text.replace(/−/g, '-');
  let mod: number | null = null;
  const tail = /\s*\[\s*(\d*)\s*(?:π|pi)\s*\]\s*$/.exec(t);
  if (tail) {
    mod = (tail[1] ? Number(tail[1]) : 1) * Math.PI;
    t = t.slice(0, tail.index);
  }
  const sides = t.split(/[=≡]/);
  if (sides.length !== 2) {
    throw new EngineError(`${where}: «${text}» is not one condition L = R`);
  }
  if (mod === null && t.includes('≡')) {
    mod = 2 * Math.PI;
  }
  const names = ['z', ...Object.keys(plane.names)];
  const l = parseComplex(sides[0]!.trim(), { names });
  const r = parseComplex(sides[1]!.trim(), { names });
  if (!l.ok || !r.ok) {
    throw new EngineError(`${where}: «${text}» does not read`);
  }
  return { l: l.ast, r: r.ast, mod };
}

function scopeOf(plane: Plane): Record<string, C> {
  const scope: Record<string, C> = {};
  for (const [k, text] of Object.entries(plane.names)) {
    const p = parseComplex(text, { names: Object.keys(scope) });
    if (p.ok) {
      scope[k] = evalC(p.ast, scope);
    }
  }
  return scope;
}

/** Does M(z) meet the condition? null where it is not defined (z = z_B in a quotient). */
function holdsAt(cond: Condition, scope: Record<string, C>, z: C): boolean | null {
  const s = { ...scope, z };
  const a = evalC(cond.l, s);
  const b = evalC(cond.r, s);
  if (![a.re, a.im, b.re, b.im].every(Number.isFinite)) {
    return null;
  }
  if (cond.mod !== null) {
    return Math.abs(a.im) < 1e-9 && Math.abs(b.im) < 1e-9 && sameAngle(a.re, b.re, cond.mod);
  }
  return near(a, b, 1e-9);
}

/** Is the described set exactly the condition's set (on its samples)? */
function setMatches(condition: string, set: PlaneSet, plane: Plane, where = 'cx_geometry set'): boolean {
  const cond = conditionOf(condition, plane, where);
  const scope = scopeOf(plane);
  const { on, off } = samplesOf(set, plane, where);
  const onOk = on.map(z => holdsAt(cond, scope, z)).filter((h): h is boolean => h !== null);
  const offOk = off.map(z => holdsAt(cond, scope, z)).filter((h): h is boolean => h !== null);
  return onOk.length >= 2 && onOk.every(Boolean) && offOk.every(h => !h);
}

function checkSets(v: unknown, plane: Plane): number {
  if (v === undefined) {
    return 0;
  }
  if (!Array.isArray(v)) {
    throw new EngineError('cx_geometry: sets must be a list');
  }
  for (const [k, s] of v.entries()) {
    const where = `cx_geometry set ${k + 1}`;
    if (!isRecord(s) || typeof s.condition !== 'string' || !Array.isArray(s.cards)) {
      throw new EngineError(`${where}: a set is {condition, cards: [{ text, set, truth }]}`);
    }
    let trueCards = 0;
    for (const card of s.cards as unknown[]) {
      if (!isRecord(card) || typeof card.text !== 'string' || !isRecord(card.set) || typeof card.truth !== 'boolean') {
        throw new EngineError(`${where}: a card is { text, set, truth }`);
      }
      const holds = setMatches(s.condition, card.set as unknown as PlaneSet, plane, where);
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
// Placing points on the complex plane (J4)

function interval(v: unknown, what: string): [number, number] {
  if (!(Array.isArray(v) && v.length === 2 && v.every(x => typeof x === 'number' && Number.isFinite(x)) && v[0] < v[1])) {
    throw new EngineError(`cx_geometry place: ${what} must be [lo, hi]`);
  }
  return [v[0] as number, v[1] as number];
}

function placeNodeOf(raw: unknown, plane: Plane): GraphNode {
  if (!isRecord(raw) || !isRecord(raw.grid)) {
    throw new EngineError('cx_geometry place: { grid: { re, im, step? }, points: [...] }');
  }
  const step = raw.grid.step === undefined ? 1 : raw.grid.step;
  if (typeof step !== 'number' || !(step > 0)) {
    throw new EngineError('cx_geometry place: step must be a positive number');
  }
  const grid: Grid = { x: interval(raw.grid.re, 're'), y: interval(raw.grid.im, 'im'), stepX: step, stepY: step };
  const ids = texts(raw.points, 'place points') ?? [];
  if (ids.length === 0) {
    throw new EngineError('cx_geometry place: a point to place is needed');
  }
  const targets = ids.map(id => {
    const v = pointOf(plane, id, 'cx_geometry place');
    const node = snap(grid, v.re, v.im);
    if (Math.abs(node.x - v.re) > 1e-9 || Math.abs(node.y - v.im) > 1e-9) {
      throw new EngineError(`cx_geometry place: ${id} (${v.re}, ${v.im}) is not a crossing of the grid`);
    }
    return { kind: 'point' as const, id, x: v.re, y: v.im };
  });
  const shown = (texts(raw.show, 'place show') ?? []).map(id =>
    id === 'O' && !plane.affix.O ? { label: 'O', x: 0, y: 0 } : { label: id, x: pointOf(plane, id, 'cx_geometry place').re, y: pointOf(plane, id, 'cx_geometry place').im },
  );
  const board: PlaceBoard = {
    grid,
    curves: [],
    lines: [],
    points: shown,
    objects: ids.map(id => ({ id, label: id, kind: 'point' as const })),
    complex: true,
  };
  // The screen validates the same props: a board it would refuse is refused here.
  const ok = ComplexPlanePropsSchema.safeParse(placeComponentOf(board).props);
  if (!ok.success) {
    throw new EngineError(`cx_geometry place: the plane refuses this board (${ok.error.issues[0]?.message ?? ''})`);
  }
  const place: PlaceSpec = { board, targets };
  return {
    id: 'place',
    planCard: 'place',
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: ids.join(', '),
    nameKey: 'curveNode.place',
    place,
  };
}

// ---------------------------------------------------------------------------

function buildComplexGeometry(args: Args): Graph {
  const plane = planeOf(args);
  const steps = args.steps === undefined ? [] : args.steps;
  if (!Array.isArray(steps) || steps.length > 4) {
    throw new EngineError('cx_geometry: steps must be a list of at most 4 steps');
  }
  const nodes: GraphNode[] = steps.map((raw, i) => {
    const spec = stepSpec(raw, plane, i + 1);
    const label =
      isRecord(raw) && typeof raw.label === 'string'
        ? raw.label
        : complexReveal({ ref: spec.ref, ...(spec.names && { names: spec.names }) });
    return lineNode(i + 1, spec, label);
  });
  if (args.place !== undefined) {
    nodes.unshift(placeNodeOf(args.place, plane));
  }
  // Claims: G1's geo_claims on the figure the affixes draw.
  if (args.claims !== undefined || args.cards !== undefined) {
    const figure = figureOfPlane(plane);
    const geoArgs = {
      figure,
      points: figure.filter(d => d.hidden !== true).map(d => d.id),
      ...(args.claims !== undefined && { claims: args.claims }),
      ...(args.cards !== undefined && { cards: args.cards }),
      ...(args.circles !== undefined && { circles: args.circles }),
      ...(args.reasons !== undefined && { reasons: args.reasons }),
    };
    if (args.claims === undefined) {
      throw new EngineError('cx_geometry: claim cards need a claim');
    }
    const g = buildGraphFor({ template: 'geo_claims', args: geoArgs as never }, { inputs: {} });
    nodes.push(...g.nodes);
  }
  const sets = checkSets(args.sets, plane);
  if (nodes.length === 0 && sets === 0) {
    throw new EngineError('cx_geometry: a step, a claim or a set is needed');
  }
  const used = new Set(nodes.map(n => n.planCard));
  return {
    spec: { reds: 0, blacks: 0, k: 0, j: 0 },
    order: 'unordered',
    nodes,
    template: 'cx_geometry',
    cards: CX_GEO_CARDS.filter(k => k === 'idea' || k === 'conclude' || (k === 'set' ? sets > 0 : used.has(k))),
    domain: 'analysis',
    mutate: () => [],
  };
}

const CACHE = new Map<string, Graph>();

const template: Template = {
  id: 'cx_geometry',
  cardKeys: CX_GEO_CARDS,
  build(args) {
    const key = JSON.stringify(args);
    let g = CACHE.get(key);
    if (!g) {
      g = buildComplexGeometry(args);
      CACHE.set(key, g);
    }
    return g;
  },
};

export const COMPLEX_GEO_TEMPLATE_IDS = ['cx_geometry'] as const;

registerTemplate(template);

/** The set check alone (tests, content tools): `points` as in the template's args. */
export const isSetOf = (points: Record<string, string>, condition: string, set: PlaneSet): boolean =>
  setMatches(condition, set, planeOf({ points }));
