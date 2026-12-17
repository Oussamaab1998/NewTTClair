/**
 * A space line (pack I: docs/content/PACK_I_PLAN.md (b)), judged by
 * src/engine/spaceRead.ts on the solid's model (src/engine/space.ts):
 *
 * - a VALUE line (`sp_values`): a vector chain through the solid «→AG = →AB
 *   + →BC + →CG = →AB + →AD + →AE», coordinates «G(1 ; 1 ; 1)», components,
 *   u·v, u ∧ v, a length, an area, a volume; letters he solves for (a, b, k,
 *   t, x, y, z of «On note H(x ; y ; z)») are known by their true values.
 *   Each « = » must hold; the step is finished by a line that names the asked
 *   quantity and ends on one of the content's final forms.
 * - an EQUATION line (`sp_equations`): a plane or a sphere in a free point
 *   M(x ; y ; z), judged as a set of points, clause by clause («⟺»), finished
 *   in the asked form (cartesian, centre and radius, expanded).
 * - a PARAMETRIC line: «x = 1 + t ; y = −2 + t ; z = 2t» (or the triple
 *   «M(1 + t ; −2 + t ; 2t)»), judged as a set: his direction is colinear to
 *   the line's and his point is on it, whatever his letter.
 *
 * The verdicts are the ones of an exact line (exprLine.ts): the board treats
 * it as one. Nothing here grades: it says what the line is.
 */
import {
  checkSpaceClaim,
  coordsIn,
  cross as crossV,
  makeSpaceModel,
  orthonormal,
  solidOf,
  spacePositions,
  type P3,
  type SolidSpec,
  type SpaceFrame,
  type SpacePointDef,
  type SpacePos,
} from '../engine/space';
import {
  envsOf,
  isTrip,
  readSpLine,
  readSpSide,
  sameSpEquation,
  sameSpFinalForm,
  spEquationForm,
  spHeadOf,
  spIdentity,
  spLinkHolds,
  spPlain,
  spSameName,
  spSlip,
  spValue,
  spaceScope,
  topClauses,
  type SpAst,
  type SpaceEquationForm,
  type SpaceScope,
  type SpEnv,
} from '../engine/spaceRead';
import { readSpaceClaim, sameSpaceClaim } from '../engine/spaceClaims';
import { EngineError } from '../engine/rational';
import type { ExprSpec, ExprVerdict } from './exprLine';
import type { GeoClaimSpec, GeoClaimVerdict } from './geoLine';

/** The solid or the repère a line is written about: the method block's own. */
export interface SpaceFigArg {
  solid?: SolidSpec;
  points?: readonly SpacePointDef[];
  /** The repère coordinates are read in; absent: the canonical one (the points' own numbers). */
  frame?: SpaceFrame;
  /** The vectors the exercise names: u = →AB, or n = (2 ; −1 ; 1). */
  named?: Readonly<Record<string, readonly [string, string] | readonly [number, number, number]>>;
  /** The letters his pad offers (the visible points). */
  pad?: readonly string[];
  /** The exercise uses the produit vectoriel: the ∧ key (M, ST and the Bac). */
  cross?: boolean;
  /** Pack I2: the reason cards the block bound to the solid (checked by templatesSpace). */
  reasons?: readonly string[];
}

/** What a space step adds to its figure. */
export interface SpaceLineArg extends SpaceFigArg {
  mode: 'value' | 'equation' | 'line';
  /** The letters he solves for, by their value read on the figure («x_M», «AM/AO»); x, y, z of `unknown` come by themselves. */
  known?: Readonly<Record<string, string>>;
  /** «On note H(x ; y ; z)»: x, y, z are this point's coordinates. */
  unknown?: string;
  /** Sampled letters: a family's m (any value), besides x, y, z of an equation. */
  free?: readonly string[];
  /** An equation step: its final form. */
  form?: SpaceEquationForm;
  /** A parametric line: two points of it (or a point and a named vector). */
  line?: { through: string; to?: string; dir?: string };
  /** The step's quantity has no name he can write: any start counts. */
  nameless?: boolean;
}

// ---------------------------------------------------------------------------
// The figure, once per argument.

export interface SpaceFig {
  defs: SpacePointDef[];
  edges: (readonly [string, string])[];
  faces: string[][];
  positions: SpacePos[];
  names: string[];
}

const FIGS = new Map<string, SpaceFig>();

export function spaceFigOf(arg: SpaceFigArg): SpaceFig {
  const key = JSON.stringify([arg.solid ?? null, arg.points ?? []]);
  let f = FIGS.get(key);
  if (!f) {
    const solid = arg.solid ? solidOf(arg.solid) : { points: [], edges: [], faces: [] };
    const defs = [...solid.points, ...(arg.points ?? [])];
    const model = makeSpaceModel(defs);
    f = { defs, edges: solid.edges, faces: solid.faces, positions: spacePositions(model), names: model.ids.slice() };
    FIGS.set(key, f);
  }
  return f;
}

/** The scope of a step in one position of its figure (the first by default). */
export function spaceScopeOf(arg: SpaceLineArg, posIndex = 0): SpaceScope {
  const fig = spaceFigOf(arg);
  const pos = fig.positions[posIndex]!;
  const frame = arg.frame ?? null;
  const coords = new Map<string, readonly [number, number, number]>();
  for (const id of fig.names) {
    coords.set(id, coordsIn(pos, frame, pos.get(id)!));
  }
  const metric = orthonormal(pos, frame);
  const equation = arg.mode === 'equation';
  const xyz = arg.unknown ?? (equation ? 'M' : undefined);
  if (xyz !== undefined && !coords.has(xyz)) {
    coords.set(xyz, [0, 0, 0]);
  }
  const free = [...(equation ? ['x', 'y', 'z'] : []), ...(arg.free ?? [])];
  // The letters he solves for: their values read on the figure.
  const base = spaceScope(coords, { ...(arg.named && { named: arg.named }), metric });
  const known: Record<string, number> = {};
  if (arg.unknown !== undefined) {
    const p = coords.get(arg.unknown)!;
    known.x = p[0];
    known.y = p[1];
    known.z = p[2];
  }
  for (const [letter, expr] of Object.entries(arg.known ?? {})) {
    const a = readSpSide(expr, base);
    const v = a ? spValue(a, base) : null;
    if (v === null || isTrip(v)) {
      throw new EngineError(`space: the letter ${letter} = «${expr}» is not a number of the figure`);
    }
    known[letter] = v;
  }
  return spaceScope(coords, {
    ...(arg.named && { named: arg.named }),
    metric,
    ...(xyz !== undefined && { xyz }),
    ...(Object.keys(known).length > 0 && { known }),
    ...(free.length > 0 && { free }),
  });
}

const squash = (s: string): string => s.replace(/\s+/g, '');

/** The sides' kind at the true values: a number or a triple. */
const kindOf = (a: SpAst, scope: SpaceScope): 'trip' | 'number' | null => {
  const v = spValue(a, scope, envsOf(scope)[0]);
  return v === null ? null : isTrip(v) ? 'trip' : 'number';
};

// ---------------------------------------------------------------------------
// Value lines (as pack V2's repère lines).

function chainOf(sides: SpAst[], before: SpAst | null, ref: SpAst, scope: SpaceScope): SpAst[] {
  if (sides.length !== 1) {
    return sides;
  }
  const s = sides[0]!;
  if (s.t === 'labelled') {
    return [s.head, s];
  }
  const k = kindOf(s, scope);
  const start = [before, ref].find(x => x !== null && kindOf(x, scope) === k) ?? before ?? ref;
  return [start, s];
}

function judgeValues(spec: ExprSpec, arg: SpaceLineArg, scope: SpaceScope, accepted: readonly string[], typed: string): ExprVerdict {
  const ref = readSpSide(spec.ref, scope);
  if (!ref) {
    throw new Error(`content quantity does not read: ${spec.ref}`);
  }
  const sides = readSpLine(typed, scope);
  if (!sides) {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  const prev = last !== undefined ? readSpLine(last.replace(/^\s*=/, ''), scope) : null;
  const chain = chainOf(sides, prev?.[prev.length - 1] ?? null, ref, scope);
  let undetermined = false;
  for (let k = 1; k < chain.length; k++) {
    const a = chain[k - 1]!;
    const b = chain[k]!;
    const r = spLinkHolds(a, b, scope);
    if (r === 'unknown') {
      undetermined = true;
      continue;
    }
    if (r === 'no') {
      const slip =
        spec.knownWrong.find(w => {
          const ws = readSpSide(w.expr, scope);
          return ws !== null && spLinkHolds(ws, b, scope) === 'yes';
        })?.id ??
        spSlip(a, b, scope) ??
        undefined;
      if (sides.length === 1 || slip !== undefined) {
        return { kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' };
      }
      return { kind: 'mismatch', at: k - 1 };
    }
  }
  if (undetermined) {
    return { kind: 'undetermined' };
  }
  const end = chain[chain.length - 1]!;
  const isRef = (s: SpAst): boolean => spSameName(s, ref);
  const finalForm = (s: SpAst) =>
    spec.goals.some(g => {
      const gs = readSpSide(g, scope);
      return gs !== null && sameSpFinalForm(s, gs);
    });
  const named = arg.nameless === true || chain.some(isRef) || accepted.some(l => (readSpLine(l.replace(/^\s*=/, ''), scope) ?? []).some(isRef));
  const valueOk = spLinkHolds(end, ref, scope) === 'yes';
  if (arg.nameless === true && !valueOk) {
    const slip = spec.knownWrong.find(w => {
      const ws = readSpSide(w.expr, scope);
      return ws !== null && spLinkHolds(ws, end, scope) === 'yes';
    })?.id;
    // Pack I2: a volume or an area he computed without its name: the engine's slips on the step's quantity.
    const own = slip ?? spSlip(ref, end, scope) ?? undefined;
    if (own !== undefined) {
      return { kind: 'wrong', slip: own, where: 'whole' };
    }
  }
  const final = finalForm(end) && named && valueOk;
  if (final && spec.given === true) {
    const worked = accepted.length > 0 || chain.some(s => !(isRef(s) && s.t !== 'labelled') && !finalForm(s));
    if (!worked) {
      return { kind: 'skipped', what: 'start' };
    }
  }
  return { kind: 'accepted', final, jumped: final && accepted.length === 0 && chain.length <= 2 };
}

// ---------------------------------------------------------------------------
// Equation lines: a plane or a sphere, as a set of points.

const clausesOf = (typed: string): string[] =>
  spPlain(typed)
    .split(/⟺|⇔|<=>/)
    .filter(c => c !== '' && !c.includes('∈'));

type Clause = { kind: 'identity' } | { kind: 'equation'; a: SpAst; b: SpAst; last: boolean } | { kind: 'bad' };

function clause(text: string, scope: SpaceScope): Clause | null {
  const sides = readSpLine(text, scope);
  if (!sides || sides.length < 2) {
    return null;
  }
  let eq: { a: SpAst; b: SpAst; last: boolean } | null = null;
  for (let k = 1; k < sides.length; k++) {
    if (spIdentity(sides[k - 1]!, sides[k]!, scope)) {
      continue;
    }
    if (eq) {
      return { kind: 'bad' };
    }
    eq = { a: sides[k - 1]!, b: sides[k]!, last: k === sides.length - 1 };
  }
  return eq ? { kind: 'equation', ...eq } : { kind: 'identity' };
}

/** The plane slip: the right normal vector, the wrong constant (the point not put in). */
function planeSlip(a: SpAst, b: SpAst, ta: SpAst, tb: SpAst, scope: SpaceScope): string | undefined {
  const lin = (x: SpAst, y: SpAst) => {
    const f = (e: SpEnv) => {
      const u = spValue(x, scope, e);
      const v = spValue(y, scope, e);
      return u === null || v === null || isTrip(u) || isTrip(v) ? null : u - v;
    };
    const base = envsOf(scope)[0]!;
    const o = f({ ...base, x: 0, y: 0, z: 0 });
    const ex = f({ ...base, x: 1, y: 0, z: 0 });
    const ey = f({ ...base, x: 0, y: 1, z: 0 });
    const ez = f({ ...base, x: 0, y: 0, z: 1 });
    return o === null || ex === null || ey === null || ez === null ? null : ([ex - o, ey - o, ez - o] as P3);
  };
  const n1 = lin(a, b);
  const n2 = lin(ta, tb);
  if (!n1 || !n2) {
    return undefined;
  }
  const c = crossV(n1, n2);
  const big = Math.max(1, Math.hypot(...n1) * Math.hypot(...n2));
  return Math.hypot(...c) <= 1e-9 * big && Math.hypot(...n1) > 1e-12 ? 'sp_plane_d' : undefined;
}

function judgeEquation(spec: ExprSpec, arg: SpaceLineArg, scope: SpaceScope, accepted: readonly string[], typed: string): ExprVerdict {
  const form = arg.form ?? 'plane';
  const target = readSpLine(spec.ref, scope);
  if (!target || target.length !== 2) {
    throw new Error(`content equation does not read: ${spec.ref}`);
  }
  const [ta, tb] = target as [SpAst, SpAst];
  const texts = clausesOf(typed);
  if (texts.length === 0) {
    return { kind: 'unreadable' };
  }
  const clauses: Clause[] = [];
  for (const t of texts) {
    const c = clause(t, scope);
    if (!c) {
      return { kind: 'unreadable' };
    }
    clauses.push(c);
  }
  for (const c of clauses) {
    if (c.kind === 'bad') {
      return { kind: 'wrong', where: 'whole' };
    }
    if (c.kind === 'equation' && !sameSpEquation(c.a, c.b, ta, tb, scope)) {
      const slip =
        spec.knownWrong.find(w => {
          const ws = readSpLine(w.expr, scope);
          return ws !== null && ws.length === 2 && sameSpEquation(c.a, c.b, ws[0]!, ws[1]!, scope);
        })?.id ?? (form === 'plane' ? planeSlip(c.a, c.b, ta, tb, scope) : undefined);
      return { kind: 'wrong', ...(slip !== undefined && { slip }), where: 'whole' };
    }
  }
  const lastClause = clauses[clauses.length - 1]!;
  const final = lastClause.kind === 'equation' && lastClause.last && spEquationForm(lastClause.a, lastClause.b, form, arg.free ?? []);
  if (final && spec.given === true && accepted.length === 0 && clauses.length === 1) {
    return { kind: 'skipped', what: 'start' };
  }
  return { kind: 'accepted', final, jumped: final && accepted.length === 0 && clauses.length === 1 };
}

// ---------------------------------------------------------------------------
// Parametric lines.

/** The line the step asks for: a point and a direction, in the step's repère. */
function targetLine(arg: SpaceLineArg, scope: SpaceScope): { p: P3; u: P3 } {
  const l = arg.line;
  if (!l) {
    throw new EngineError('space: a line step needs `line: { through, to | dir }`');
  }
  const p = scope.coords.get(l.through);
  if (!p) {
    throw new EngineError(`space: no point ${l.through}`);
  }
  let u: P3 | null = null;
  if (l.to !== undefined) {
    const q = scope.coords.get(l.to);
    if (!q) {
      throw new EngineError(`space: no point ${l.to}`);
    }
    u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  } else if (l.dir !== undefined) {
    const a = readSpSide(l.dir, scope);
    const v = a ? spValue(a, scope) : null;
    if (v === null || !isTrip(v)) {
      throw new EngineError(`space: the direction ${l.dir} is not a vector`);
    }
    u = v;
  }
  if (!u || Math.hypot(...u) < 1e-12) {
    throw new EngineError('space: a line needs a non-zero direction');
  }
  return { p: [p[0], p[1], p[2]], u };
}

/** His coordinates as functions of one letter: x = …, y = …, z = …, or one triple for all three. */
type Comp = { side: SpAst } | { of: SpAst; i: 0 | 1 | 2 };
interface Param {
  comps: (Comp | null)[];
}

const PARAM_LETTERS = ['t', 'k', 's', 'λ', 'α', 'β', 'μ', 'm'];

function lineScope(scope: SpaceScope): SpaceScope {
  return { ...scope, free: [...new Set([...(scope.free ?? []), ...PARAM_LETTERS.filter(l => !(scope.known && l in scope.known))])] };
}

function readParam(raw: string, scope: SpaceScope, into: Param): boolean {
  const s = lineScope(scope);
  for (const c of topClauses(raw.replace(/\(?\s*[tksλαβμm]\s*∈\s*ℝ\s*\)?/g, ''))) {
    const sides = readSpLine(c, s);
    if (!sides || sides.length < 1) {
      return false;
    }
    const head = sides[0]!;
    const body = sides[sides.length - 1]!;
    if (sides.length >= 2 && head.t === 'letter' && 'xyz'.includes(head.name)) {
      into.comps['xyz'.indexOf(head.name)] = { side: body };
      continue;
    }
    // M(1 + t ; −2 + t ; 2t), or (x ; y ; z) = (1 ; −2 ; 0) + t(1 ; 1 ; 2): one triple for the three.
    into.comps = [0, 1, 2].map(i => ({ of: body, i: i as 0 | 1 | 2 }));
  }
  return true;
}

/** The value of his i-th coordinate at the letter's value τ. */
function paramAt(pr: Param, i: number, scope: SpaceScope, letter: string, tau: number): number | null {
  const c = pr.comps[i];
  if (!c) {
    return null;
  }
  const s = lineScope(scope);
  const env: SpEnv = { ...(s.known ?? {}), [letter]: tau };
  if ('of' in c) {
    const v = spValue(c.of, s, env);
    return v !== null && isTrip(v) ? v[c.i] : null;
  }
  const v = spValue(c.side, s, env);
  return v === null || isTrip(v) ? null : v;
}

function letterOfParam(pr: Param, scope: SpaceScope): string | null {
  const s = lineScope(scope);
  for (const l of PARAM_LETTERS) {
    if (scope.known && l in scope.known) {
      continue;
    }
    // The letter his coordinates move with.
    const moves = [0, 1, 2].some(i => {
      const a = paramAt(pr, i, s, l, 0);
      const b = paramAt(pr, i, s, l, 1);
      return a !== null && b !== null && Math.abs(a - b) > 1e-12;
    });
    if (moves) {
      return l;
    }
  }
  return null;
}

function judgeParam(arg: SpaceLineArg, scope: SpaceScope, accepted: readonly string[], typed: string): ExprVerdict {
  const target = targetLine(arg, scope);
  const pr: Param = { comps: [null, null, null] };
  const prev: Param = { comps: [null, null, null] };
  for (const l of accepted) {
    readParam(l, scope, prev);
  }
  if (!readParam(typed, scope, pr)) {
    return { kind: 'unreadable' };
  }
  const all: Param = { comps: [0, 1, 2].map(i => pr.comps[i] ?? prev.comps[i] ?? null) };
  const letter = letterOfParam(all, scope) ?? letterOfParam(pr, scope);
  if (!letter) {
    return pr.comps.some(c => c !== null) ? { kind: 'wrong', where: 'whole' } : { kind: 'unreadable' };
  }
  // Each coordinate he wrote: affine in his letter, c(τ) = c0 + c1 τ; together, P0 + τ V with V ∥ u and P0 on the line.
  const lin = [0, 1, 2].map(i => {
    const a = paramAt(all, i, scope, letter, 0);
    const b = paramAt(all, i, scope, letter, 1);
    const c = paramAt(all, i, scope, letter, 2.7);
    if (a === null || b === null || c === null) {
      return null;
    }
    if (Math.abs(c - (a + 2.7 * (b - a))) > 1e-9 * Math.max(1, Math.abs(c))) {
      return 'curve' as const;
    }
    return [a, b - a] as const;
  });
  if (lin.some(x => x === 'curve')) {
    return { kind: 'wrong', where: 'whole' };
  }
  const { p, u } = target;
  // λ: V = λ u; μ: P0 = p + μ u (one value across the coordinates he gave).
  let lambda: number | null = null;
  let mu: number | null = null;
  const tol = (x: number) => 1e-9 * Math.max(1, Math.abs(x));
  for (let i = 0; i < 3; i++) {
    const l = lin[i];
    if (l === null || l === undefined || l === 'curve') {
      continue;
    }
    const [c0, c1] = l;
    if (Math.abs(u[i]!) < 1e-12) {
      if (Math.abs(c1) > tol(c1) || Math.abs(c0 - p[i]!) > tol(c0)) {
        return { kind: 'wrong', where: 'whole' };
      }
      continue;
    }
    const lam = c1 / u[i]!;
    const m = (c0 - p[i]!) / u[i]!;
    if (Math.abs(lam) < 1e-12) {
      return { kind: 'wrong', where: 'whole' };
    }
    if ((lambda !== null && Math.abs(lam - lambda) > tol(lam)) || (mu !== null && Math.abs(m - mu) > tol(m))) {
      return { kind: 'wrong', where: 'whole' };
    }
    lambda = lam;
    mu = m;
  }
  const complete = lin.every(l => l !== null);
  return { kind: 'accepted', final: complete, jumped: complete && accepted.length === 0 };
}

// ---------------------------------------------------------------------------

/** A space line (`spec.space` set): the verdict of an exact line. */
export function judgeSpaceLine(spec: ExprSpec, accepted: readonly string[], raw: string): ExprVerdict {
  const typed = raw.replace(/^\s*=/, '');
  if (typed.trim() === '') {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const arg = spec.space!;
  const scope = spaceScopeOf(arg);
  switch (arg.mode) {
    case 'equation':
      return judgeEquation(spec, arg, scope, accepted, typed);
    case 'line':
      return judgeParam(arg, scope, accepted, typed);
    default:
      return judgeValues(spec, arg, scope, accepted, typed);
  }
}

/** Does a written expression equal the step's quantity (content checks)? */
export function spaceEqualsRef(spec: ExprSpec, expr: string): boolean {
  const arg = spec.space!;
  const scope = spaceScopeOf(arg);
  if (arg.mode === 'equation') {
    const t = readSpLine(spec.ref, scope);
    const e = readSpLine(expr, scope);
    return t !== null && e !== null && t.length === 2 && e.length === 2 && sameSpEquation(e[0]!, e[1]!, t[0]!, t[1]!, scope);
  }
  if (arg.mode === 'line') {
    const v = judgeParam(arg, scope, [], expr);
    return v.kind === 'accepted' && v.final;
  }
  const a = readSpSide(expr, scope);
  const b = readSpSide(spec.ref, scope);
  return a !== null && b !== null && spLinkHolds(a, b, scope) === 'yes';
}

// ---------------------------------------------------------------------------
// What the viewer draws after «Vérifier» (mockup A): his vectors head to
// tail, and a point's coordinates as a staircase along the repère's axes.

export interface SpaceArrow {
  from: string;
  to: string;
  tone: 'ok' | 'off';
  /** A point's coordinates (from the repère's origin): drawn as a staircase, not an arrow. */
  stairs?: true;
}

function vectorsIn(a: SpAst, arg: SpaceLineArg, out: { from: string; to: string }[]): void {
  switch (a.t) {
    case 'vec':
      out.push({ from: a.from, to: a.to });
      return;
    case 'named': {
      const n = arg.named?.[a.name];
      if (n && typeof n[0] === 'string') {
        out.push({ from: n[0] as string, to: n[1] as string });
      }
      return;
    }
    case 'labelled':
      vectorsIn(a.head, arg, out);
      return;
    case 'triple':
      return;
    case 'det':
      vectorsIn(a.a, arg, out);
      vectorsIn(a.b, arg, out);
      vectorsIn(a.c, arg, out);
      return;
    case 'neg':
    case 'paren':
    case 'fn':
      vectorsIn(a.a, arg, out);
      return;
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow':
    case 'dot':
    case 'cross':
      vectorsIn(a.a, arg, out);
      vectorsIn(a.b, arg, out);
      return;
    default:
      return;
  }
}

/** The vectors of his line to draw (null: nothing to draw); plain when right, dashed when wrong. */
export function spaceArrowsOf(spec: ExprSpec, accepted: readonly string[], raw: string): SpaceArrow[] | null {
  const arg = spec.space;
  if (!arg || arg.mode !== 'value') {
    return null;
  }
  const scope = spaceScopeOf(arg);
  const sides = readSpLine(raw.replace(/^\s*=/, ''), scope);
  if (!sides) {
    return null;
  }
  const v = judgeSpaceLine(spec, accepted, raw);
  if (v.kind === 'unreadable' || v.kind === 'undetermined') {
    return null;
  }
  const tone: SpaceArrow['tone'] = v.kind === 'wrong' || v.kind === 'mismatch' ? 'off' : 'ok';
  const found: { from: string; to: string }[] = [];
  for (const s of sides) {
    vectorsIn(s, arg, found);
  }
  const seen = new Set<string>();
  const out: SpaceArrow[] = [];
  for (const f of found) {
    const key = `${f.from}>${f.to}`;
    if (f.from !== f.to && !seen.has(key)) {
      seen.add(key);
      out.push({ ...f, tone });
    }
  }
  // «G(1 ; 1 ; 1)» in a repère: the point's coordinates as a staircase from the origin.
  const head = spHeadOf(sides[0]!);
  if (arg.frame && head.t === 'point' && sides.some(x => x.t === 'labelled' || x.t === 'triple') && head.id !== arg.frame.origin) {
    out.push({ from: arg.frame.origin, to: head.id, tone, stairs: true });
  }
  return out.length > 0 ? out.slice(0, 7) : null;
}

// ---------------------------------------------------------------------------
// Claim lines about the solid (`sp_claims`, and the claim steps of
// `sp_values`): G1's claim step (geoLine.ts), read with the space claim
// reader and checked on every position of the solid.

export function judgeSpaceClaimLine(spec: GeoClaimSpec, accepted: readonly string[], raw: string): GeoClaimVerdict {
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const fig = spaceFigOf(spec.space!);
  const c = readSpaceClaim(raw, fig.names);
  if (!c) {
    return { kind: 'unreadable' };
  }
  const v = checkSpaceClaim(fig.positions, c);
  if (v.holds === 'always') {
    const right = spec.targets.some(t => {
      const tc = readSpaceClaim(t, fig.names);
      return tc !== null && sameSpaceClaim(fig.positions, tc, c);
    });
    return right ? { kind: 'right' } : { kind: 'other' };
  }
  const slip = spec.knownWrong.find(w => {
    const wc = readSpaceClaim(w.claim, fig.names);
    return wc !== null && sameSpaceClaim(fig.positions, wc, c);
  })?.id;
  if (slip !== undefined) {
    return { kind: 'false', slip };
  }
  return v.holds === 'sometimes' ? { kind: 'sometimes', failsAt: v.failsAt } : { kind: 'false' };
}
