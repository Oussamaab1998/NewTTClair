/**
 * A line about the maps of a figure (pack H, `tpl.transformations`:
 * docs/content/PACK_H_PLAN.md (b)): «t(B) = K», «t⟨(AB)⟩ = (JK)»,
 * «t(𝒞) = 𝒞(J; AB/2)», «K ∈ t(𝒞)», «g = t(vec(AC))», «f ∘ f = S(O)».
 *
 * It is a claim line of G1 (geoLine.ts) whose spec carries the content's maps
 * (`spec.tr`): judgeGeoClaimLine asks this file first, and a line with no map
 * in it («(JK) ∥ (AB)») stays G1's. The verdicts are G1's:
 * - right: true in every position, it starts from the step's subject (t(B),
 *   t⟨(AB)⟩, f ∘ f) and names the step's answer directly (K, (JK), S(O));
 * - other: true, but not the step's claim (or not finished: «t(B) = t(B)»);
 * - «pas toujours vrai» with the first position where it fails;
 * - false, with a slip: the content's known wrong claims, `tr_inverse` (the
 *   vector or the angle taken the wrong way: true for the inverse map),
 *   `tr_line_segment` (a segment for a line or the other way round).
 *
 * Nothing here grades: it says what the line is.
 */
import { figureOf, type Figure } from '../engine/geoClaims';
import {
  angleSideIn,
  checkTrClaim,
  congruentMod,
  invertNamed,
  isPlain,
  objIn,
  readTrClaim,
  sameEverywhere,
  trScopeOf,
  type AngleSide,
  type MapExpr,
  type TrClaim,
  type TrLocusDef,
  type TrExpr,
  type TrMapDef,
  type TrScope,
} from '../engine/transformations';
import type { GeoClaimSpec, GeoClaimVerdict, GeoFigureArg } from './geoLine';
import type { VecArrow } from './vectorLine';

/** The content's maps of a step (`maps: { t: "t(vec(IJ))" }`). */
export interface TrArg {
  maps: Readonly<Record<string, TrMapDef>>;
  /** Pack H3: the locus Γ of f(M) for M on a path, for the lines «Γ = 𝒞′ ∖ {A}». */
  locus?: TrLocusDef;
}

/** The named slips this judge finds by itself (words in methodMutations.transformations). */
export const TR_SLIPS = ['tr_inverse', 'tr_line_segment', 'tr_angle_sign'] as const;

const SCOPES = new Map<string, TrScope>();

const figOf = (g: GeoFigureArg): Figure => figureOf(g.figure, g.circles ?? {});

/** The step's scope: its figure and maps, in every position (cached). */
export function trScope(g: GeoFigureArg & { tr: TrArg }): TrScope {
  const key = JSON.stringify([g.figure, g.circles ?? {}, g.tr.maps, g.tr.locus ?? null]);
  let s = SCOPES.get(key);
  if (!s) {
    s = trScopeOf(figOf(g), g.tr.maps, g.tr.locus);
    SCOPES.set(key, s);
  }
  return s;
}

const sameMap = (scope: TrScope, a: MapExpr, b: MapExpr): boolean => sameEverywhere(scope, { k: 'map', m: a }, { k: 'map', m: b });

/** The values of an angle side in every position (null when one does not compute). */
function angleValues(scope: TrScope, side: AngleSide): number[] | null {
  const v = scope.fig.positions.map((_, i) => angleSideIn(scope, i, side));
  return v.every((x): x is number => x !== null) ? v : null;
}

const sameAngle = (scope: TrScope, a: AngleSide, b: AngleSide, mod: 1 | 2): boolean => {
  const x = angleValues(scope, a);
  const y = angleValues(scope, b);
  return x !== null && y !== null && x.every((v, i) => congruentMod(v, y[i]!, mod));
};

/** The same pairs of vectors, in the same order (each vector equal in every position). */
function samePairs(scope: TrScope, a: AngleSide, b: AngleSide): boolean {
  const vecs = (p: readonly [string, string], q: readonly [string, string]): boolean =>
    scope.fig.positions.every(pos => {
      const [p0, p1, q0, q1] = [pos.get(p[0]), pos.get(p[1]), pos.get(q[0]), pos.get(q[1])];
      return !!p0 && !!p1 && !!q0 && !!q1 && Math.hypot(p1.x - p0.x - (q1.x - q0.x), p1.y - p0.y - (q1.y - q0.y)) <= 1e-7 * (1 + Math.hypot(p1.x - p0.x, p1.y - p0.y));
    });
  return (
    a.pairs.length > 0 &&
    a.pairs.length === b.pairs.length &&
    a.text === b.text &&
    a.pairs.every((p, k) => vecs(p.u, b.pairs[k]!.u) && vecs(p.v, b.pairs[k]!.v))
  );
}

/** Pack H2: an angle, nature or complex-writing claim says the target's. */
function saysTargetH2(scope: TrScope, his: TrClaim, target: TrClaim): boolean {
  if (his.k === 'nature' && target.k === 'nature') {
    return his.nature === target.nature && sameMap(scope, his.map, target.map);
  }
  if (his.k === 'cx' && target.k === 'cx') {
    return sameMap(scope, his.map, target.map);
  }
  if (his.k === 'angle' && target.k === 'angle') {
    // From the asked pair to the measure, written as a number.
    const subject = target.sides[0]!;
    const answer = target.sides[target.sides.length - 1]!;
    const mod = target.mod;
    return (
      his.sides.some(x => samePairs(scope, x, subject)) &&
      his.sides.some(x => x.pairs.length === 0 && sameAngle(scope, x, answer, mod))
    );
  }
  return false;
}

/** Does his true claim say the target's: from its subject to its answer, named directly? */
export function saysTarget(scope: TrScope, his: TrClaim, target: TrClaim): boolean {
  if (his.k === 'locus' || target.k === 'locus') {
    // Both true: the same set with the same missing points.
    return his.k === 'locus' && target.k === 'locus';
  }
  if (his.k === 'nature' || his.k === 'cx' || his.k === 'angle' || target.k === 'nature' || target.k === 'cx' || target.k === 'angle') {
    return saysTargetH2(scope, his, target);
  }
  if (his.k === 'in' || target.k === 'in') {
    return his.k === 'in' && target.k === 'in' && sameEverywhere(scope, his.point, target.point) && sameEverywhere(scope, his.set, target.set);
  }
  const subject = target.sides[0]!;
  const answer = target.sides[target.sides.length - 1]!;
  const fromSubject = his.sides.some(s => !isPlain(s) && sameEverywhere(scope, s, subject));
  const toAnswer = his.sides.some(s => isPlain(s) && sameEverywhere(scope, s, answer));
  return fromSubject && toAnswer;
}

/** Every side of his line is a side of the known wrong claim (in every position). */
function sameWrong(scope: TrScope, his: TrClaim, wrong: TrClaim): boolean {
  if (his.k === 'locus' || wrong.k === 'locus') {
    return (
      his.k === 'locus' &&
      wrong.k === 'locus' &&
      sameEverywhere(scope, his.set, wrong.set) &&
      his.minus.length === wrong.minus.length &&
      his.minus.every(x => wrong.minus.some(y => sameEverywhere(scope, x, y)))
    );
  }
  if (his.k === 'nature' || wrong.k === 'nature') {
    return his.k === 'nature' && wrong.k === 'nature' && his.nature === wrong.nature && sameMap(scope, his.map, wrong.map);
  }
  if (his.k === 'cx' || wrong.k === 'cx') {
    const t = 1e-7;
    return (
      his.k === 'cx' && wrong.k === 'cx' && his.conj === wrong.conj &&
      Math.hypot(his.a.re - wrong.a.re, his.a.im - wrong.a.im) <= t && Math.hypot(his.b.re - wrong.b.re, his.b.im - wrong.b.im) <= t
    );
  }
  if (his.k === 'angle' || wrong.k === 'angle') {
    return his.k === 'angle' && wrong.k === 'angle' && his.sides.every(x => wrong.sides.some(w => sameAngle(scope, x, w, wrong.mod)));
  }
  if (his.k === 'in' || wrong.k === 'in') {
    return his.k === 'in' && wrong.k === 'in' && sameEverywhere(scope, his.point, wrong.point) && sameEverywhere(scope, his.set, wrong.set);
  }
  return his.sides.every(s => wrong.sides.some(w => sameEverywhere(scope, s, w)));
}

/** A segment written for a line (or a line for a segment) on the same carrier. */
function lineForSegment(scope: TrScope, c: TrClaim): boolean {
  if (c.k !== 'eq' || c.sides.length !== 2) {
    return false;
  }
  try {
    const [a, b] = c.sides.map((s: TrExpr) => objIn(scope, 0, s));
    if (!a || !b || a.k === b.k) {
      return false;
    }
    const lin = (o: typeof a) => (o.k === 'line' || o.k === 'segment' || o.k === 'ray' ? o : null);
    const la = lin(a);
    const lb = lin(b);
    if (!la || !lb) {
      return false;
    }
    const onCarrier = (p: { x: number; y: number }, o: NonNullable<ReturnType<typeof lin>>): boolean => {
      const dx = o.q.x - o.p.x;
      const dy = o.q.y - o.p.y;
      return Math.abs(dx * (p.y - o.p.y) - dy * (p.x - o.p.x)) <= 1e-7 * Math.max(1, Math.hypot(dx, dy));
    };
    return onCarrier(lb.p, la) && onCarrier(lb.q, la);
  } catch {
    return false;
  }
}

/** His line, when it is a line about the step's maps; null when it names no map (G1 reads it). */
/** «z' = …» alone: the complex writing of the step's map (the target's «f: z' = …» names it). */
function withMapName(spec: GeoClaimSpec, raw: string): string {
  if (!/^\s*z\s*['\u2032]\s*=/u.test(raw)) {
    return raw;
  }
  const named = spec.targets.map(t => /^(.+?)\s*:\s*z\s*['\u2032]\s*=/u.exec(t)?.[1]).find(x => x !== undefined);
  return named ? `${named}: ${raw.trim()}` : raw;
}

/** The same map line with the angle of each rotation or similitude it names of the opposite sign. */
function negatedAngles(c: TrClaim & { k: 'eq' }): TrClaim {
  const flip = (e: TrExpr): TrExpr =>
    e.k === 'map' && (e.m.k === 'r' || e.m.k === 's') ? { k: 'map', m: { ...e.m, angle: -e.m.angle } } : e;
  return { ...c, sides: c.sides.map(flip) };
}

/** The same angle line with each measure (a side with no pair) of the opposite sign. */
function negatedMeasures(c: TrClaim & { k: 'angle' }): TrClaim {
  return { ...c, sides: c.sides.map(x => (x.pairs.length === 0 ? { ...x, text: `-(${x.text})` } : x)) };
}

export function judgeTrClaimLine(spec: GeoClaimSpec & { tr: TrArg }, line: string): GeoClaimVerdict | null {
  const scope = trScope(spec);
  const raw = withMapName(spec, line);
  const c = readTrClaim(raw, scope);
  if (!c) {
    return null;
  }
  const v = checkTrClaim(scope, c);
  if (v.holds === 'always') {
    const right = spec.targets.some(t => {
      const tc = readTrClaim(t, scope);
      return tc !== null && saysTarget(scope, c, tc);
    });
    return right ? { kind: 'right' } : { kind: 'other' };
  }
  const slip = spec.knownWrong.find(w => {
    const wc = readTrClaim(w.claim, scope);
    return wc !== null && sameWrong(scope, c, wc);
  })?.id;
  if (slip !== undefined) {
    return { kind: 'false', slip };
  }
  if (c.k === 'eq' && c.sides.some(x => x.k === 'map' && (x.m.k === 'r' || x.m.k === 's')) && checkTrClaim(scope, negatedAngles(c)).holds === 'always') {
    // A rotation or a similitude with its angle of the wrong sign.
    return { kind: 'false', slip: 'tr_angle_sign' };
  }
  if (c.k === 'angle' && checkTrClaim(scope, negatedMeasures(c)).holds === 'always') {
    // The sense of the angle read the wrong way (−π/2 for π/2).
    return { kind: 'false', slip: 'tr_angle_sign' };
  }
  if (c.k !== 'angle' && checkTrClaim(scope, invertNamed(c)).holds === 'always') {
    return { kind: 'false', slip: 'tr_inverse' };
  }
  if (lineForSegment(scope, c)) {
    return { kind: 'false', slip: 'tr_line_segment' };
  }
  return v.holds === 'sometimes' ? { kind: 'sometimes', failsAt: v.failsAt } : { kind: 'false' };
}

/** The pad of a step about maps: the maps and the constructors its claims use as chips, its circles, → when a vector is written. */
export function trNotationOf(spec: GeoClaimSpec): { names: string[]; circles: string[]; vectors: boolean; angle: boolean } {
  const maps = Object.keys(spec.tr?.maps ?? {});
  const written = [...spec.targets, ...spec.knownWrong.map(w => w.claim)].join(' ');
  const heads = [...written.matchAll(/(?<![A-Za-z])([thrsS])\(/g)].map(m => m[1]!);
  const names = [...new Set([...maps, ...heads])];
  const circle = '\u{1D49E}';
  const circles = [...new Set([...Object.keys(spec.circles ?? {}), ...(written.includes(`${circle}(`) ? [circle] : [])])];
  // Pack H2: an oriented angle of the figure (≡ … [2π]) brings π and the ≡ [ ] keys.
  return { names, circles, vectors: /vec\(|\u2192/.test(written), angle: /\u2261|\[\d*pi\]|\[\d*\u03C0\]/.test(written) };
}

/** The named points of an object as written (a point, a line's two points, a polygon's vertices). */
function pointsOfExpr(e: TrExpr): string[] {
  switch (e.k) {
    case 'pt':
      return [e.id];
    case 'line':
    case 'segment':
    case 'ray':
      return [e.a, e.b];
    case 'polygon':
      return [...e.ids];
    case 'circle':
      return [...pointsOfExpr(e.centre), ...(e.through ? pointsOfExpr(e.through) : [])];
    default:
      return [];
  }
}

/**
 * His line's images to draw on the figure after «Vérifier» (mockup panel 4):
 * an arrow from each point of the object he maps to its image when the image
 * is a point he wrote («t(B) = K»: B → K). A false point image is dashed
 * («t(B) = C»: B ⇢ C). Null: nothing to draw.
 */
export function trArrowsOf(spec: GeoClaimSpec & { tr: TrArg }, raw: string): VecArrow[] | null {
  const scope = trScope(spec);
  const c = readTrClaim(raw, scope);
  if (!c || c.k !== 'eq') {
    return null;
  }
  const out: VecArrow[] = [];
  const seen = new Set<string>();
  const push = (from: string, to: string, tone: VecArrow['tone']) => {
    const key = `${from}>${to}`;
    if (from !== to && !seen.has(key)) {
      seen.add(key);
      out.push({ from, to, tone });
    }
  };
  const plain = c.sides.filter(isPlain);
  for (const s of c.sides) {
    if (s.k !== 'apply') {
      continue;
    }
    const sources = pointsOfExpr(s.arg);
    const targets = plain.flatMap(pointsOfExpr);
    for (const p of sources) {
      const image: TrExpr = { k: 'apply', map: s.map, arg: { k: 'pt', id: p } };
      let hit = false;
      for (const q of targets) {
        if (sameEverywhere(scope, image, { k: 'pt', id: q })) {
          push(p, q, 'ok');
          hit = true;
        }
      }
      // «t(B) = C»: the point he says, dashed.
      if (!hit && s.arg.k === 'pt') {
        for (const q of plain) {
          if (q.k === 'pt') {
            push(p, q.id, 'off');
          }
        }
      }
    }
  }
  return out.length > 0 ? out.slice(0, 6) : null;
}
