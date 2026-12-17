/**
 * Lines about a figure (pack G1, docs/content/PACK_G_PLAN.md (b) kinds 3, 4,
 * 5 and 8), judged on the figure's model (src/engine/geoClaims.ts):
 *
 * - a VALUE line (`tpl.geo_values`, `tpl.areas`): «BD² = AB² + AD² = 36 + 81
 *   = 117», «BD = √117 = 3√13», «ang(ADB) = 180 − 80 − 30 = 70». Every side is
 *   read with the point-name reader; each « = » must hold in every position
 *   of the figure. A right line is a step on the way; the step is finished by
 *   a line that names the asked quantity and ends on one of the content's
 *   final forms. Its verdicts are the ones of an exact line (exprLine.ts), so
 *   the board treats it as one (`ExprSpec.geo`).
 * - a CLAIM line (`tpl.geo_claims`): «(PQ) // (AD)», «EBD isocèle en E». Right
 *   when it says one of the step's claims; true but another claim; «pas
 *   toujours vrai» (true on some positions only, with the first position where
 *   it fails, for the canvas); false (a known slip when the content names it).
 *
 * Nothing here grades: it says what the line is.
 */
import { parseExpression, sameForm, type Node } from '../engine/expression';
import type { PointDef } from '../engine/geo2d';
import { claimWords, type GeoWord } from '../engine/geoWords';
import {
  GeoLetters,
  checkGeoClaim,
  figureOf,
  geoPlain,
  inDegrees,
  inverseTrig,
  readGeoClaim,
  readGeoSide,
  sameGeoClaim,
  sameNumber,
  sideValues,
  type Figure,
  type GeoCircle,
  type GeoClaim,
  type GeoSide,
} from '../engine/geoClaims';
import type { ExprSpec, ExprVerdict } from './exprLine';
import type { PsArg } from './psLine';
import type { RepArg } from './repLine';
import { judgeTrClaimLine, type TrArg } from './transformLine';
import { judgeSpaceClaimLine, type SpaceFigArg } from './spaceLine';

/** The figure a line is written about: the method block's own list of points. */
export interface GeoFigureArg {
  figure: readonly PointDef[];
  circles?: Readonly<Record<string, GeoCircle>>;
  /** The point names his pad offers (the visible points; default: every point not hidden). */
  points?: readonly string[];
  /** The geometry reason cards the block bound to the figure (their conditions were checked at build). */
  reasons?: readonly string[];
  /** Pack V4 (`tpl.ps_values`): a scalar-product line, with the step's named vectors and angles (psLine.ts). */
  ps?: PsArg;
  /** Pack V2 (`tpl.analytic_geometry`): a repère line, coordinates or an equation (repLine.ts). */
  rep?: RepArg;
  /** Pack H (`tpl.transformations`): the step's maps; a claim line about them is judged by transformLine.ts. */
  tr?: TrArg;
  /** Pack I (`tpl.space`): a claim about a solid (spaceLine.ts); `figure` is then empty and `points` lists the solid's letters. */
  space?: SpaceFigArg;
}

export const figureFromArg = (g: GeoFigureArg): Figure => figureOf(g.figure, g.circles ?? {});

/** The point names shown as keys: the visible points of the figure. */
export const padPointsOf = (g: GeoFigureArg): string[] =>
  g.points ? [...g.points] : g.figure.filter(d => d.hidden !== true).map(d => d.id);

/** The claim word keys of a claim step: the words its targets and known slips use, by family. */
export const claimWordsOf = (spec: GeoClaimSpec): GeoWord[] =>
  claimWords([...spec.targets, ...spec.knownWrong.map(k => k.claim)]);

// ---------------------------------------------------------------------------
// Value lines.

const squash = (s: string): string => s.replace(/\s+/g, '');

/** His line's sides as written (split at «=»), the names read with one allocator. */
function sidesOf(raw: string, fig: Figure, letters: GeoLetters): GeoSide[] | null {
  const parts = geoPlain(raw).split('=');
  const out: GeoSide[] = [];
  for (const p of parts) {
    const s = readGeoSide(p, fig, letters);
    if (!s) {
      return null;
    }
    out.push(s);
  }
  return out;
}

type Same = 'yes' | 'no' | 'unknown';

function sameValue(fig: Figure, a: GeoSide, b: GeoSide): Same {
  const va = sideValues(fig, a);
  const vb = sideValues(fig, b);
  let compared = 0;
  for (let i = 0; i < va.length; i++) {
    const x = va[i]!;
    const y = vb[i]!;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      continue;
    }
    if (!sameNumber(x, y)) {
      return 'no';
    }
    compared++;
  }
  return compared > 0 ? 'yes' : 'unknown';
}

const goalAst = (g: string): Node | null => {
  // Pack F2 (F2.1): a final form reads degrees as the lines do (cos 30, tan⁻¹ 2).
  const p = parseExpression(inverseTrig(g), { variables: [] });
  return p.ok ? inDegrees(p.ast) : null;
};

/**
 * A value line on the figure (`spec.geo` set): the verdict of an exact line.
 * `spec.ref` names the asked quantity (`BD`, `ang(BAC)`, `aire(ABC)`);
 * `spec.goals` are its final forms, with no name (`3*sqrt(13)`, `80`).
 */
export function judgeGeoValueLine(
  spec: ExprSpec,
  accepted: readonly string[],
  raw: string,
): ExprVerdict {
  const fig = figureFromArg(spec.geo!);
  const letters = new GeoLetters(fig);
  if (raw.trim() === '') {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const sides = sidesOf(raw, fig, letters);
  const ref = readGeoSide(spec.ref, fig, letters);
  if (!sides || !ref) {
    if (!ref) {
      throw new Error(`content quantity does not read: ${spec.ref}`);
    }
    return { kind: 'unreadable' };
  }
  const isRef = (s: GeoSide) => sameForm(s.ast, ref.ast);
  const before = (() => {
    if (last === undefined) {
      return ref;
    }
    const prev = sidesOf(last, fig, letters);
    return prev?.[prev.length - 1] ?? ref;
  })();
  // A lone side continues his last line (or the asked quantity).
  const chain = sides.length === 1 ? [before, sides[0]!] : sides;
  let undetermined = false;
  for (let k = 1; k < chain.length; k++) {
    const r = sameValue(fig, chain[k - 1]!, chain[k]!);
    if (r === 'unknown') {
      undetermined = true;
      continue;
    }
    if (r === 'no') {
      const slip = spec.knownWrong.find(w => {
        const ws = readGeoSide(w.expr, fig, letters);
        return ws !== null && sameValue(fig, ws, chain[k]!) === 'yes';
      })?.id;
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
  const reachedForm = spec.goals.some(g => {
    const a = goalAst(g);
    return a !== null && end.tokens.size === 0 && sameForm(end.ast, a);
  });
  // The step's quantity must be on this line, or begin an earlier one.
  const named =
    chain.some(isRef) ||
    accepted.some(a => {
      const s = sidesOf(a, fig, letters);
      return s !== null && s.some(isRef);
    });
  const valueOk = sameValue(fig, end, ref) === 'yes';
  const final = reachedForm && named && valueOk;
  if (final && spec.given === true) {
    const worked = accepted.length > 0 || chain.some(s => !isRef(s) && s !== end);
    if (!worked) {
      return { kind: 'skipped', what: 'start' };
    }
  }
  return {
    kind: 'accepted',
    final,
    jumped: final && accepted.length === 0 && chain.length <= 2,
  };
}

/** Does a written expression of names equal the step's quantity on the figure (content checks)? */
export function geoEqualsRef(spec: ExprSpec, expr: string): boolean {
  const fig = figureFromArg(spec.geo!);
  const letters = new GeoLetters(fig);
  const a = readGeoSide(expr, fig, letters);
  const b = readGeoSide(spec.ref, fig, letters);
  return a !== null && b !== null && sameValue(fig, a, b) === 'yes';
}

// ---------------------------------------------------------------------------
// Claim lines.

export interface GeoClaimSpec extends GeoFigureArg {
  /** The claims that answer the step (one is enough); each is true on every position. */
  targets: readonly string[];
  /** Known false claims and the slip each one is (`mut.<id>`). */
  knownWrong: readonly { claim: string; id: string }[];
}

export type GeoClaimCode = 'geo_other' | 'geo_sometimes' | 'geo_false';

export type GeoClaimVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  | { kind: 'right' }
  /** True on the figure, but not the claim the step asks. */
  | { kind: 'other' }
  /** «Pas toujours vrai»: true on some positions only; `failsAt` is a position where it is false. */
  | { kind: 'sometimes'; failsAt: number }
  | { kind: 'false'; slip?: string };

export function judgeGeoClaimLine(
  spec: GeoClaimSpec,
  accepted: readonly string[],
  raw: string,
): GeoClaimVerdict {
  if (spec.space) {
    // Pack I: a claim about a solid, checked on its model (spaceLine.ts).
    return judgeSpaceClaimLine(spec, accepted, raw);
  }
  const fig = figureFromArg(spec);
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  if (spec.tr) {
    // Pack H: a line about the step's maps; a line that names no map stays G1's.
    const t = judgeTrClaimLine({ ...spec, tr: spec.tr }, raw);
    if (t) {
      return t;
    }
  }
  const c = readGeoClaim(raw, fig);
  if (!c) {
    return { kind: 'unreadable' };
  }
  const v = checkGeoClaim(fig, c);
  if (v.holds === 'always') {
    const right = spec.targets.some(t => {
      const tc = readGeoClaim(t, fig);
      return tc !== null && sameGeoClaim(fig, tc, c);
    });
    return right ? { kind: 'right' } : { kind: 'other' };
  }
  const slip = spec.knownWrong.find(w => {
    const wc = readGeoClaim(w.claim, fig);
    return wc !== null && sameGeoClaim(fig, wc, c);
  })?.id;
  if (slip !== undefined) {
    return { kind: 'false', slip };
  }
  return v.holds === 'sometimes' ? { kind: 'sometimes', failsAt: v.failsAt } : { kind: 'false' };
}

/** A claim of the content, read and checked: its truth on the figure. */
export function contentClaim(fig: Figure, text: string): { claim: GeoClaim; holds: 'always' | 'never' | 'sometimes' } | null {
  const c = readGeoClaim(text, fig);
  return c ? { claim: c, holds: checkGeoClaim(fig, c).holds } : null;
}
