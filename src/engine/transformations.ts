/**
 * engine.transformations (pack H, docs/content/PACK_H_PLAN.md (b)): the maps
 * of the plane on a figure of `engine.geo2d`.
 *
 * - A map is stored, in each position of the figure, as z ↦ a·z + b (direct)
 *   or z ↦ a·z̄ + b (indirect), a and b complex numbers computed from the
 *   figure's points. That covers every map of the programme: identity,
 *   translation, homothety, symétrie centrale, rotation and quart de tour,
 *   reflection, glide reflection, direct and indirect similitude.
 * - The content names its maps with a short text (`t(vec(IJ))`, `h(A; -1/2)`,
 *   `r(O; pi/2)`, `S(O)`, `S((AB))`, `s(O; sqrt(2)/2; pi/4)`, `id`, `∘`,
 *   `^-1`), or by two points and their images (`{ from, to, direct }`).
 * - A line about maps (`readTrClaim`): «t(B) = K», «g(A) = t(t(A)) = C»,
 *   «t((AB)) = (JK)», «t⟨[IB]⟩ = [JK]», «t(𝒞) = 𝒞(J; AB/2)», «r(OAB) = OBC»,
 *   «K ∈ t(𝒞)», «g = t(vec(AC))», «f ∘ f = S(O)». Each side is an object: a
 *   point, a line, a segment, a half-line, a circle, a polygon or a map.
 * - Its truth in every position (`checkTrClaim`): always, never, or «pas
 *   toujours vrai» with the first position where it fails, as G1's claims.
 * - The nature and elements of a map (`natureOf`, `elementsOf`).
 *
 * Pure numbers: names and maps are read by this file, every number by the
 * safe parser (CLAUDE.md rule 2). Content mistakes throw EngineError.
 */
import { c as cc, type C } from './complex';
import { evalC, parseComplex } from './complexExpr';
import { evaluateReal, parseExpression } from './expression';
import type { P2, Position } from './geo2d';
import { GeoLetters, readGeoSide, sideValues, splitPoints, type Figure, type GeoSide } from './geoClaims';
import { EngineError } from './rational';
import { combo, comboIn, readVecSide, scopeOf, type Combo } from './vectors';

// ---------------------------------------------------------------------------
// Complex numbers and maps.

export interface Cx {
  readonly re: number;
  readonly im: number;
}

const cx = (re: number, im = 0): Cx => ({ re, im });
const cAdd = (a: Cx, b: Cx): Cx => cx(a.re + b.re, a.im + b.im);
const cSub = (a: Cx, b: Cx): Cx => cx(a.re - b.re, a.im - b.im);
const cMul = (a: Cx, b: Cx): Cx => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cConj = (a: Cx): Cx => cx(a.re, -a.im);
const cAbs = (a: Cx): number => Math.hypot(a.re, a.im);
function cDiv(a: Cx, b: Cx): Cx {
  const d = b.re * b.re + b.im * b.im;
  if (d === 0) {
    throw new EngineError('transformations: division by zero');
  }
  return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}
const cExp = (theta: number): Cx => cx(Math.cos(theta), Math.sin(theta));
const ofP = (p: P2): Cx => cx(p.x, p.y);
const toP = (z: Cx): P2 => ({ x: z.re, y: z.im });

/** A map in one position: z ↦ a·z + b, or z ↦ a·z̄ + b when `conj`. */
export interface MapAt {
  readonly a: Cx;
  readonly b: Cx;
  readonly conj: boolean;
}

export const ID_MAP: MapAt = { a: cx(1), b: cx(0), conj: false };

/** f ∘ g: g first, then f. */
export function compose(f: MapAt, g: MapAt): MapAt {
  const c = (z: Cx): Cx => (f.conj ? cConj(z) : z);
  return { a: cMul(f.a, c(g.a)), b: cAdd(cMul(f.a, c(g.b)), f.b), conj: f.conj !== g.conj };
}

export function inverse(m: MapAt): MapAt {
  const ia = cDiv(cx(1), m.a);
  const minusBOverA = cDiv(cx(-m.b.re, -m.b.im), m.a);
  return m.conj ? { a: cConj(ia), b: cConj(minusBOverA), conj: true } : { a: ia, b: minusBOverA, conj: false };
}

export function applyAt(m: MapAt, p: P2): P2 {
  const z = ofP(p);
  return toP(cAdd(cMul(m.a, m.conj ? cConj(z) : z), m.b));
}

export const translationAt = (v: P2): MapAt => ({ a: cx(1), b: ofP(v), conj: false });
/** The direct similitude of centre c, ratio k > 0 (or a real k for a homothety) and angle θ (radians). */
export function similitudeAt(c: P2, k: number, theta: number): MapAt {
  const a = cMul(cx(k), cExp(theta));
  const zc = ofP(c);
  return { a, b: cSub(zc, cMul(a, zc)), conj: false };
}
/** The reflection in the line (PQ). */
export function reflectionAt(p: P2, q: P2): MapAt {
  const d = cSub(ofP(q), ofP(p));
  const n = cAbs(d);
  if (n === 0) {
    throw new EngineError('transformations: a reflection needs two distinct points');
  }
  const u = cx(d.re / n, d.im / n);
  const a = cMul(u, u);
  const zp = ofP(p);
  return { a, b: cSub(zp, cMul(a, cConj(zp))), conj: true };
}
/** The map that sends A to A′ and B to B′ (direct, or indirect). */
export function fromTwoPoints(a: P2, b: P2, a2: P2, b2: P2, direct: boolean): MapAt {
  const za = ofP(a);
  const zb = ofP(b);
  const d = cSub(zb, za);
  if (cAbs(d) === 0) {
    throw new EngineError('transformations: the two points must be distinct');
  }
  const k = cDiv(cSub(ofP(b2), ofP(a2)), direct ? d : cConj(d));
  return { a: k, b: cSub(ofP(a2), cMul(k, direct ? za : cConj(za))), conj: !direct };
}

// ---------------------------------------------------------------------------
// Expressions: what a line or the content writes.

/** A map as written (position free; `named` is one of the content's maps). */
export type MapExpr =
  | { k: 'named'; name: string }
  | { k: 'id' }
  | { k: 't'; v: Combo; text: string }
  | { k: 'h'; c: PointExpr; ratio: number }
  | { k: 'r'; c: PointExpr; angle: number }
  | { k: 's'; c: PointExpr; ratio: number; angle: number }
  | { k: 'S_point'; c: PointExpr }
  | { k: 'S_line'; a: string; b: string }
  | { k: 'comp'; parts: readonly MapExpr[] }
  | { k: 'inv'; m: MapExpr };

export type PointExpr = { k: 'pt'; id: string } | { k: 'apply'; map: MapExpr; arg: TrExpr };

/** An object as written. */
export type TrExpr =
  | { k: 'pt'; id: string }
  | { k: 'line' | 'segment' | 'ray'; a: string; b: string }
  | { k: 'polygon'; ids: readonly string[] }
  | { k: 'circleName'; name: string }
  | { k: 'circle'; centre: TrExpr; radius?: GeoSide; through?: TrExpr }
  | { k: 'apply'; map: MapExpr; arg: TrExpr }
  | { k: 'map'; m: MapExpr };

export type TrClaim =
  | { k: 'eq'; sides: readonly TrExpr[]; texts: readonly string[] }
  | { k: 'in'; point: TrExpr; set: TrExpr }
  /** Pack H2: «f rotation», «g est une symétrie glissante». */
  | { k: 'nature'; map: MapExpr; nature: NatureWord }
  /** Pack H2: «(vec(AB),vec(BC)) ≡ pi/2 [2pi]», a chain by Chasles; modulo 2π or π. */
  | { k: 'angle'; sides: readonly AngleSide[]; mod: 1 | 2; texts: readonly string[] }
  /** Pack H2: the complex writing «f: z' = -iz + 1 + i» (the figure's coordinates are the affixes). */
  | { k: 'cx'; map: MapExpr; a: Cx; b: Cx; conj: boolean }
  /** Pack H3: «Γ = 𝒞′ ∖ {A}», the locus as a set with the points it misses. */
  | { k: 'locus'; set: TrExpr; minus: readonly TrExpr[] };

/** The words of a map's nature, as the paper says them. */
export const NATURE_WORDS = [
  'identite',
  'translation',
  'symetrie_centrale',
  'homothetie',
  'rotation',
  'reflexion',
  'symetrie_glissante',
  'deplacement',
  'antideplacement',
  'isometrie',
  'similitude_directe',
  'similitude_indirecte',
  'similitude',
] as const;
export type NatureWord = (typeof NATURE_WORDS)[number];

/** One side of an angle line: its pairs of vectors and the text with each pair as «@k». */
export interface AngleSide {
  pairs: readonly { u: readonly [string, string]; v: readonly [string, string] }[];
  text: string;
}

/** What the reader needs: the figure and the content's map names. */
export interface TrScope {
  readonly fig: Figure;
  /** The content's maps, in each position of the figure. */
  readonly maps: Readonly<Record<string, readonly MapAt[]>>;
  /** Pack H3: the set Γ of the points f(M) when M describes a path (a locus line «Γ = 𝒞′ ∖ {A}»). */
  readonly locus?: TrLocus;
}

/** The content's locus: Γ = { f(M) : M ∈ on, M ∉ minus }. */
export interface TrLocusDef {
  name: string;
  on: string;
  map: string;
  minus?: readonly string[];
}
export interface TrLocus {
  name: string;
  on: TrExpr;
  map: MapExpr;
  minus: readonly string[];
}

const MAP_NAME = /^[a-z][0-9'′]?$/;
const CIRCLE_HEAD = /^(?:\u{1D49E}|cercle)\(/u;

/** The line as the reader sees it: no spaces, one spelling for each sign. */
export function trPlain(raw: string): string {
  let s = raw
    .replace(/\s+/g, '')
    .replace(/−/g, '-')
    .replace(/[⟨〈〈]/g, '(')
    .replace(/[⟩〉〉]/g, ')')
    .replace(/π/g, 'pi')
    .replace(/′/g, "'")
    .replace(/⁻¹|\^\(-1\)|\^\{-1\}/g, '^-1')
    .replace(/\\circ/g, '∘')
    .replace(/\\in/g, '∈');
  // Book notations: R(O; θ) → r(O; θ); S_O, S_{O}, S_(AB), S_{(AB)}; t_{vec(AB)}, t_vec(AB).
  s = s.replace(/(^|[^A-Za-z])R\(/g, '$1r(');
  s = s.replace(/S_\{(\([A-Z][A-Z0-9']*\))\}/g, 'S($1)').replace(/S_(\([A-Z][A-Z0-9']*\))/g, 'S($1)');
  s = s.replace(/S_\{([A-Z][0-9']*)\}/g, 'S($1)').replace(/S_([A-Z][0-9']*)/g, 'S($1)');
  s = s.replace(/t_\{([^{}]+)\}/g, 't($1)').replace(/t_(vec\([A-Z0-9']+\)|→[A-Z][A-Z0-9']*)/g, 't($1)');
  // A half-line [AB) becomes ray{AB}, so the parentheses stay paired.
  s = s.replace(/\[([A-Z][A-Z0-9']*)\)/g, 'ray{$1}');
  return s;
}

/** The text split at a top-level separator (outside any bracket). */
function splitTop(s: string, seps: readonly string[]): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '(' || ch === '[' || ch === '{') {
      depth++;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth--;
    } else if (depth === 0 && seps.includes(ch)) {
      out.push(s.slice(start, i));
      start = i + 1;
    }
  }
  out.push(s.slice(start));
  return out;
}

/** The index of the bracket closing the one at `open`, or −1. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    const ch = s[i]!;
    if (ch === '(' || ch === '[' || ch === '{') {
      depth++;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth--;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

/** The arguments of a call: «;» first; «,» when there is no «;» (a decimal comma joins back). */
function argsOf(inner: string, want: number): string[] {
  const semi = splitTop(inner, [';']);
  if (semi.length > 1) {
    return semi;
  }
  const comma = splitTop(inner, [',']);
  if (comma.length <= want) {
    return comma;
  }
  // h(A,1,5) with two arguments: 1,5 is one number.
  return [...comma.slice(0, want - 1), comma.slice(want - 1).join('.')];
}

/** A constant number (a ratio, an angle in radians), or null. */
export function trNumber(text: string): number | null {
  const t = text.replace(/,/g, '.');
  if (t === '') {
    return null;
  }
  const p = parseExpression(t, { variables: [] });
  if (!p.ok) {
    return null;
  }
  try {
    const v = evaluateReal(p.ast);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

const isVectorText = (s: string): boolean => /vec\(|→|\\vec|\\overrightarrow/.test(s);

class Reader {
  private readonly letters: GeoLetters;
  constructor(private readonly scope: TrScope) {
    this.letters = new GeoLetters(scope.fig);
  }

  private isMapName(n: string): boolean {
    return MAP_NAME.test(n) && n in this.scope.maps;
  }

  private onePoint(s: string): string | null {
    const ps = splitPoints(s, this.scope.fig);
    return ps && ps.length === 1 ? ps[0]! : null;
  }

  private twoPoints(s: string): [string, string] | null {
    const ps = splitPoints(s, this.scope.fig);
    return ps && ps.length === 2 && ps[0] !== ps[1] ? [ps[0]!, ps[1]!] : null;
  }

  /** An object: a point, a figure, an image, or a map. */
  obj(s: string): TrExpr | null {
    if (s === '') {
      return null;
    }
    const ray = /^ray\{([A-Z][A-Z0-9']*)\}$/.exec(s);
    if (ray) {
      const ab = this.twoPoints(ray[1]!);
      return ab ? { k: 'ray', a: ab[0], b: ab[1] } : null;
    }
    if (s.startsWith('[') && closing(s, 0) === s.length - 1) {
      const ab = this.twoPoints(s.slice(1, -1));
      return ab ? { k: 'segment', a: ab[0], b: ab[1] } : null;
    }
    if (s.startsWith('(') && closing(s, 0) === s.length - 1) {
      const inner = s.slice(1, -1);
      const ab = /^[A-Z][A-Z0-9']*$/.test(inner) ? this.twoPoints(inner) : null;
      if (ab) {
        return { k: 'line', a: ab[0], b: ab[1] };
      }
      return this.obj(inner);
    }
    if (s in this.scope.fig.circles) {
      return { k: 'circleName', name: s };
    }
    // trPlain wrote the prime as «'»: 𝒞′ is the content's name.
    const primed = s.replace(/'$/, '\u2032');
    if (primed !== s && primed in this.scope.fig.circles) {
      return { k: 'circleName', name: primed };
    }
    const head = CIRCLE_HEAD.exec(s);
    if (head && s.endsWith(')') && closing(s, head[0].length - 1) === s.length - 1) {
      const args = argsOf(s.slice(head[0].length, -1), 2);
      if (args.length !== 2) {
        return null;
      }
      const centre = this.obj(args[0]!);
      if (!centre || !isPointExpr(centre)) {
        return null;
      }
      const through = this.onePoint(args[1]!);
      if (through) {
        return { k: 'circle', centre, through: { k: 'pt', id: through } };
      }
      const radius = readGeoSide(args[1]!, this.scope.fig, this.letters);
      return radius ? { k: 'circle', centre, radius } : null;
    }
    if (/^[A-Z][A-Z0-9']*$/.test(s)) {
      const ps = splitPoints(s, this.scope.fig);
      if (ps && ps.length === 1) {
        return { k: 'pt', id: ps[0]! };
      }
      return ps && ps.length >= 3 ? { k: 'polygon', ids: ps } : null;
    }
    return this.chain(s);
  }

  /** f ∘ g ∘ h, the last one possibly applied: (f ∘ g)(A) written f ∘ g(A). */
  private chain(s: string): TrExpr | null {
    const items = splitTop(s, ['∘']);
    const maps: MapExpr[] = [];
    let arg: TrExpr | null = null;
    for (const [i, item] of items.entries()) {
      const r = this.item(item);
      if (!r) {
        return null;
      }
      if (r.arg) {
        if (i !== items.length - 1) {
          return null;
        }
        arg = r.arg;
      }
      maps.push(r.map);
    }
    const map: MapExpr = maps.length === 1 ? maps[0]! : { k: 'comp', parts: maps };
    return arg ? { k: 'apply', map, arg } : { k: 'map', m: map };
  }

  /** One map of a chain, maybe applied to an object. */
  private item(s0: string): { map: MapExpr; arg?: TrExpr } | null {
    let s = s0;
    let inv = false;
    if (s.endsWith('^-1')) {
      inv = true;
      s = s.slice(0, -3);
    }
    const wrap = (m: MapExpr): MapExpr => (inv ? { k: 'inv', m } : m);
    if (s === 'id' || s === 'Id') {
      return { map: wrap({ k: 'id' }) };
    }
    if (this.isMapName(s)) {
      return { map: wrap({ k: 'named', name: s }) };
    }
    // (f ∘ g)(A), (f ∘ g), (f)^-1
    if (s.startsWith('(')) {
      const end = closing(s, 0);
      if (end < 0) {
        return null;
      }
      const inner = this.chain(s.slice(1, end));
      if (!inner || inner.k !== 'map') {
        return null;
      }
      const rest = s.slice(end + 1);
      if (rest === '') {
        return { map: wrap(inner.m) };
      }
      if (inv || !rest.startsWith('(') || closing(rest, 0) !== rest.length - 1) {
        return null;
      }
      const arg = this.obj(rest.slice(1, -1));
      return arg && arg.k !== 'map' ? { map: inner.m, arg } : null;
    }
    // f^-1(A)
    const invCall = /^([a-z][0-9']?)\^-1\((.*)\)$/.exec(s0);
    if (invCall && this.isMapName(invCall[1]!) && closing(s0, invCall[1]!.length + 3) === s0.length - 1) {
      const arg = this.obj(invCall[2]!);
      return arg && arg.k !== 'map' ? { map: { k: 'inv', m: { k: 'named', name: invCall[1]! } }, arg } : null;
    }
    const call = /^([A-Za-z][0-9'′]?)\(/.exec(s);
    const end = call ? closing(s, call[1]!.length) : -1;
    if (!call || end < 0) {
      return null;
    }
    const head = call[1]!;
    const inner = s.slice(call[0].length, end);
    const rest = s.slice(end + 1);
    const ctor = this.ctor(head, inner);
    if (rest !== '') {
      // S((AC))(B), r(O; pi/2)(A): a constructor applied at once.
      if (!ctor || inv || !rest.startsWith('(') || closing(rest, 0) !== rest.length - 1) {
        return null;
      }
      const arg = this.obj(rest.slice(1, -1));
      return arg && arg.k !== 'map' ? { map: ctor, arg } : null;
    }
    if (ctor) {
      return { map: wrap(ctor) };
    }
    if (!inv && this.isMapName(head)) {
      const arg = this.obj(inner);
      return arg && arg.k !== 'map' ? { map: { k: 'named', name: head }, arg } : null;
    }
    return null;
  }

  /** A map constructor: t(vec(AB)), h(A; k), r(O; θ), s(O; k; θ), S(O), S((AB)). */
  private ctor(head: string, inner: string): MapExpr | null {
    if (head === 'S') {
      const line = /^\(([A-Z][A-Z0-9']*)\)$/.exec(inner);
      if (line) {
        const ab = this.twoPoints(line[1]!);
        return ab ? { k: 'S_line', a: ab[0], b: ab[1] } : null;
      }
      const c = this.obj(inner);
      return c && isPointExpr(c) ? { k: 'S_point', c } : null;
    }
    if (head === 't' && isVectorText(inner)) {
      const v = readVecSide(inner, scopeOf(this.scope.fig));
      const c = v ? combo(v) : null;
      return c ? { k: 't', v: c, text: inner } : null;
    }
    const want = head === 's' ? 3 : head === 'h' || head === 'r' ? 2 : 0;
    if (want === 0) {
      return null;
    }
    const args = argsOf(inner, want);
    if (args.length !== want) {
      return null;
    }
    const c = this.obj(args[0]!);
    if (!c || !isPointExpr(c)) {
      return null;
    }
    const n1 = trNumber(args[1]!);
    if (n1 === null) {
      return null;
    }
    if (head === 'h') {
      return n1 === 0 ? null : { k: 'h', c, ratio: n1 };
    }
    if (head === 'r') {
      return { k: 'r', c, angle: n1 };
    }
    const n2 = trNumber(args[2]!);
    return n2 === null || n1 <= 0 ? null : { k: 's', c, ratio: n1, angle: n2 };
  }
}

const isPointExpr = (e: TrExpr): e is PointExpr => e.k === 'pt' || (e.k === 'apply' && e.arg.k !== 'map' && isPointExpr(e.arg));

/** One object written alone (a side), or null. */
export function readTrObject(text: string, scope: TrScope): TrExpr | null {
  return new Reader(scope).obj(trPlain(text));
}

const NATURE_TEXT: readonly [RegExp, NatureWord][] = [
  [/^identit[eé]$/, 'identite'],
  [/^translation$/, 'translation'],
  [/^sym[eé]trie ?centrale$/, 'symetrie_centrale'],
  [/^homoth[eé]tie$/, 'homothetie'],
  [/^rotation$/, 'rotation'],
  [/^(?:r[eé]flexion|sym[eé]trie ?orthogonale|sym[eé]trie ?axiale)$/, 'reflexion'],
  [/^sym[eé]trie ?glissante$/, 'symetrie_glissante'],
  [/^d[eé]placement$/, 'deplacement'],
  [/^antid[eé]placement$/, 'antideplacement'],
  [/^isom[eé]trie$/, 'isometrie'],
  [/^similitude ?directe$/, 'similitude_directe'],
  [/^similitude ?indirecte$/, 'similitude_indirecte'],
  [/^similitude$/, 'similitude'],
];

/** «f rotation», «f est une rotation», «S((AB)) ∘ t(vec(AB)) symétrie glissante». */
function readNature(raw: string, scope: TrScope): TrClaim | null {
  const m = /^(.*?)\s*(?:\best\s+)?(?:\b(?:une?)\s+)?((?:anti)?d[eé]placement|identit[eé]|translation|sym[eé]trie\s*(?:centrale|orthogonale|axiale|glissante)|homoth[eé]tie|rotation|r[eé]flexion|isom[eé]trie|similitude(?:\s*(?:directe|indirecte))?)\s*\.?$/iu.exec(raw.trim());
  if (!m || m[1]!.trim() === '') {
    return null;
  }
  const word = m[2]!.toLowerCase().replace(/\s+/g, ' ');
  const nature = NATURE_TEXT.find(([re]) => re.test(word))?.[1];
  const e = new Reader(scope).obj(trPlain(m[1]!.replace(/[:,]\s*$/, '')));
  return nature && e && e.k === 'map' ? { k: 'nature', map: e.m, nature } : null;
}

/** «f: z' = -iz + 1 + i» (the map's name, then its complex writing). */
function readComplexWriting(raw: string, scope: TrScope): TrClaim | null {
  const m = /^(.+?)\s*:\s*z\s*['′]\s*=(.+)$/u.exec(raw.trim());
  if (!m) {
    return null;
  }
  const e = new Reader(scope).obj(trPlain(m[1]!));
  const p = parseComplex(m[2]!.replace(/−/g, '-').replace(/z̄/g, 'conj(z)'), { names: ['z'] });
  if (!e || e.k !== 'map' || !p.ok) {
    return null;
  }
  const g = (z: C): Cx => {
    const v = evalC(p.ast, { z });
    return cx(v.re, v.im);
  };
  const b = g(cc(0));
  const a = cSub(g(cc(1)), b);
  const fine = (x: Cx) => Number.isFinite(x.re) && Number.isFinite(x.im);
  // Affine in z, or in z̄: checked on two more points.
  const probe = [cc(0, 1), cc(2, -3)];
  const fits = (conj: boolean) =>
    probe.every(z => {
      const w = conj ? cx(z.re, -z.im) : cx(z.re, z.im);
      return cAbs(cSub(g(z), cAdd(cMul(a, w), b))) <= 1e-9 * (1 + cAbs(a) + cAbs(b));
    });
  if (!fine(a) || !fine(b)) {
    return null;
  }
  const conj = fits(false) ? false : fits(true) ? true : null;
  return conj === null ? null : { k: 'cx', map: e.m, a, b, conj };
}

/** A pair (→AB, →CD) as written: vec(AB) or →AB, twice. */
const VEC_IN_PAIR = String.raw`(?:vec\(([A-Z][0-9']*[A-Z][0-9']*)\)|→([A-Z][0-9']*[A-Z][0-9']*))`;
const PAIR_RE = new RegExp(String.raw`\(${VEC_IN_PAIR},${VEC_IN_PAIR}\)`, 'g');

/** «(vec(AB),vec(BC)) ≡ pi/2 [2pi]», «(→AB,→AD) = (→AB,→AC) + (→AC,→AD) ≡ -pi/6 [2pi]». */
function readAngle(s: string, scope: TrScope): TrClaim | null {
  if (!/\((?:vec\(|→)[A-Z]/.test(s)) {
    return null;
  }
  let body = s;
  let mod: 1 | 2 = 2;
  const modulus = /\[(\d*)pi\]$/.exec(body);
  if (modulus) {
    if (modulus[1] !== '' && modulus[1] !== '2') {
      return null;
    }
    mod = modulus[1] === '2' ? 2 : 1;
    body = body.slice(0, modulus.index);
  }
  const parts = splitTop(body, ['≡', '=']);
  if (parts.length < 2) {
    return null;
  }
  const sides: AngleSide[] = [];
  for (const part of parts) {
    const pairs: { u: readonly [string, string]; v: readonly [string, string] }[] = [];
    let bad = false;
    const text = part.replace(PAIR_RE, (_w, u1?: string, u2?: string, v1?: string, v2?: string) => {
      const u = splitPoints(u1 ?? u2 ?? '', scope.fig);
      const v = splitPoints(v1 ?? v2 ?? '', scope.fig);
      if (!u || u.length !== 2 || !v || v.length !== 2) {
        bad = true;
        return '0';
      }
      pairs.push({ u: [u[0]!, u[1]!], v: [v[0]!, v[1]!] });
      return `@${pairs.length - 1}`;
    });
    // What is left: pairs, numbers with pi, + − × / and parentheses.
    if (bad || /[A-Za-z]/.test(text.replace(/pi/g, '').replace(/sqrt/g, ''))) {
      return null;
    }
    if (pairs.length === 0 && trNumber(text) === null) {
      return null;
    }
    sides.push({ pairs, text });
  }
  return sides.some(x => x.pairs.length > 0) ? { k: 'angle', sides, mod, texts: parts } : null;
}

/** A side of an angle line in position i (radians). */
export function angleSideIn(scope: TrScope, i: number, side: AngleSide): number | null {
  const pos = scope.fig.positions[i]!;
  const text = side.text.replace(/@(\d+)/g, (_w, k: string) => {
    const p = side.pairs[Number(k)]!;
    return `(${orientedAngleIn(pos, p.u, p.v)})`;
  });
  return trNumber(text);
}

/** a ≡ b modulo m·π. */
export function congruentMod(a: number, b: number, mod: 1 | 2, tol = 1e-7): boolean {
  const period = mod * Math.PI;
  const r = (((a - b) % period) + period) % period;
  return r <= tol || period - r <= tol;
}

/** «Γ = r(𝒞) ∖ {A}», «Γ = 𝒞′ privé de A», «Γ = (O′A)»: only with the content's locus. */
function readLocus(raw: string, scope: TrScope): TrClaim | null {
  const l = scope.locus;
  const t = raw.trim();
  if (!l || !t.startsWith(l.name)) {
    return null;
  }
  const rest = /^\s*=(.+)$/su.exec(t.slice(l.name.length));
  if (!rest) {
    return null;
  }
  const [setText, ...minusText] = rest[1]!.split(/\\setminus|\u2216|\\|\bpriv[ée]e?\s+de\b/u);
  if (minusText.length > 1) {
    return null;
  }
  const reader = new Reader(scope);
  const set = reader.obj(trPlain(setText!));
  if (!set || set.k === 'map') {
    return null;
  }
  const names = minusText.length === 0 ? [] : trPlain(minusText[0]!).replace(/^\\?\{|\\?\}$/g, '').split(/[,;]/).filter(x => x !== '');
  const minus = names.map(x => reader.obj(x));
  if (minus.some(x => !x || x.k !== 'pt')) {
    return null;
  }
  return { k: 'locus', set, minus: minus as TrExpr[] };
}

/** A line about maps, or null when it is not one (the G1 reader may read it). */
export function readTrClaim(raw: string, scope: TrScope): TrClaim | null {
  const s = trPlain(raw);
  if (s === '') {
    return null;
  }
  const special = readLocus(raw, scope) ?? readNature(raw, scope) ?? readComplexWriting(raw, scope) ?? readAngle(s, scope);
  if (special) {
    return special;
  }
  const reader = new Reader(scope);
  const inParts = splitTop(s, ['∈']);
  if (inParts.length === 2) {
    const point = reader.obj(inParts[0]!);
    const set = reader.obj(inParts[1]!);
    if (!point || !set || !isPointExpr(point) || !['line', 'segment', 'ray', 'circle', 'circleName', 'apply'].includes(set.k)) {
      return null;
    }
    // A line about maps names one: «K ∈ (AB)» alone is G1's.
    return mentionsMap(point) || mentionsMap(set) ? { k: 'in', point, set } : null;
  }
  const parts = splitTop(s, ['=']);
  if (parts.length < 2) {
    return null;
  }
  const sides: TrExpr[] = [];
  for (const p of parts) {
    const e = reader.obj(p);
    if (!e) {
      return null;
    }
    sides.push(e);
  }
  if (!sides.some(mentionsMap)) {
    return null;
  }
  return { k: 'eq', sides, texts: parts };
}

export function mentionsMap(e: TrExpr): boolean {
  return e.k === 'apply' || e.k === 'map' || (e.k === 'circle' && (mentionsMap(e.centre) || (e.through !== undefined && mentionsMap(e.through))));
}

/** A side that names an object directly (a point, a figure, a map by its elements): it can end a line. */
export function isPlain(e: TrExpr): boolean {
  switch (e.k) {
    case 'pt':
    case 'line':
    case 'segment':
    case 'ray':
    case 'polygon':
    case 'circleName':
      return true;
    case 'circle':
      return !mentionsMap(e);
    case 'map':
      return isPlainMap(e.m);
    default:
      return false;
  }
}

const isPlainMap = (m: MapExpr): boolean =>
  m.k === 'id' || m.k === 't' || m.k === 'S_line' || ((m.k === 'h' || m.k === 'r' || m.k === 's' || m.k === 'S_point') && m.c.k === 'pt');

// ---------------------------------------------------------------------------
// Values in a position.

export type TrObj =
  | { k: 'point'; p: P2 }
  | { k: 'line' | 'segment' | 'ray'; p: P2; q: P2 }
  | { k: 'circle'; c: P2; r: number }
  | { k: 'polygon'; ps: readonly P2[] }
  | { k: 'map'; m: MapAt };

const at = (pos: Position, id: string): P2 => {
  const p = pos.get(id);
  if (!p) {
    throw new EngineError(`transformations: no point ${id}`);
  }
  return p;
};

export function mapIn(scope: TrScope, i: number, m: MapExpr): MapAt {
  const pos = scope.fig.positions[i]!;
  switch (m.k) {
    case 'named': {
      const v = scope.maps[m.name]?.[i];
      if (!v) {
        throw new EngineError(`transformations: no map ${m.name}`);
      }
      return v;
    }
    case 'id':
      return ID_MAP;
    case 't':
      return translationAt(comboIn(pos, m.v));
    case 'h':
      return similitudeAt(pointIn(scope, i, m.c), m.ratio, 0);
    case 'r':
      return similitudeAt(pointIn(scope, i, m.c), 1, m.angle);
    case 's':
      return similitudeAt(pointIn(scope, i, m.c), m.ratio, m.angle);
    case 'S_point':
      return similitudeAt(pointIn(scope, i, m.c), -1, 0);
    case 'S_line':
      return reflectionAt(at(pos, m.a), at(pos, m.b));
    case 'comp':
      return m.parts.map(p => mapIn(scope, i, p)).reduce((f, g) => compose(f, g));
    case 'inv':
      return inverse(mapIn(scope, i, m.m));
  }
}

function pointIn(scope: TrScope, i: number, e: TrExpr): P2 {
  const o = objIn(scope, i, e);
  if (o.k !== 'point') {
    throw new EngineError('transformations: a point is needed');
  }
  return o.p;
}

function applyObj(m: MapAt, o: TrObj): TrObj {
  switch (o.k) {
    case 'point':
      return { k: 'point', p: applyAt(m, o.p) };
    case 'line':
    case 'segment':
    case 'ray':
      return { k: o.k, p: applyAt(m, o.p), q: applyAt(m, o.q) };
    case 'circle':
      return { k: 'circle', c: applyAt(m, o.c), r: o.r * cAbs(m.a) };
    case 'polygon':
      return { k: 'polygon', ps: o.ps.map(p => applyAt(m, p)) };
    case 'map':
      throw new EngineError('transformations: a map is not applied to a map');
  }
}

/** An object's value in position i. */
export function objIn(scope: TrScope, i: number, e: TrExpr): TrObj {
  const pos = scope.fig.positions[i]!;
  switch (e.k) {
    case 'pt':
      return { k: 'point', p: at(pos, e.id) };
    case 'line':
    case 'segment':
    case 'ray':
      return { k: e.k, p: at(pos, e.a), q: at(pos, e.b) };
    case 'polygon':
      return { k: 'polygon', ps: e.ids.map(id => at(pos, id)) };
    case 'circleName': {
      const c = scope.fig.circles[e.name]!;
      if ('diameter' in c) {
        const a = at(pos, c.diameter[0]);
        const b = at(pos, c.diameter[1]);
        return { k: 'circle', c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, r: Math.hypot(b.x - a.x, b.y - a.y) / 2 };
      }
      const centre = at(pos, c.centre);
      return 'through' in c
        ? { k: 'circle', c: centre, r: Math.hypot(at(pos, c.through).x - centre.x, at(pos, c.through).y - centre.y) }
        : { k: 'circle', c: centre, r: c.radius };
    }
    case 'circle': {
      const c = pointIn(scope, i, e.centre);
      if (e.through) {
        const t = pointIn(scope, i, e.through);
        return { k: 'circle', c, r: Math.hypot(t.x - c.x, t.y - c.y) };
      }
      return { k: 'circle', c, r: sideValues(scope.fig, e.radius!)[i]! };
    }
    case 'apply':
      return applyObj(mapIn(scope, i, e.map), objIn(scope, i, e.arg));
    case 'map':
      return { k: 'map', m: mapIn(scope, i, e.m) };
  }
}

// ---------------------------------------------------------------------------
// Equality and truth.

const EPS = 1e-7;

function scaleOf(pos: Position): number {
  let s = 1;
  for (const p of pos.values()) {
    s = Math.max(s, Math.abs(p.x), Math.abs(p.y));
  }
  return s;
}

const near = (p: P2, q: P2, tol: number): boolean => Math.hypot(p.x - q.x, p.y - q.y) <= tol;
const onLine = (m: P2, p: P2, q: P2, tol: number): boolean => {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const n = Math.hypot(dx, dy);
  return n > 0 && Math.abs(dx * (m.y - p.y) - dy * (m.x - p.x)) / n <= tol;
};

/** Two objects equal (as sets of points; maps as maps) at a tolerance. */
export function sameObj(a: TrObj, b: TrObj, tol: number): boolean {
  if (a.k !== b.k) {
    return false;
  }
  switch (a.k) {
    case 'point':
      return near(a.p, (b as typeof a).p, tol);
    case 'line': {
      const o = b as typeof a;
      return onLine(o.p, a.p, a.q, tol) && onLine(o.q, a.p, a.q, tol);
    }
    case 'segment': {
      const o = b as typeof a;
      return (near(a.p, o.p, tol) && near(a.q, o.q, tol)) || (near(a.p, o.q, tol) && near(a.q, o.p, tol));
    }
    case 'ray': {
      const o = b as typeof a;
      const u = { x: a.q.x - a.p.x, y: a.q.y - a.p.y };
      const w = { x: o.q.x - o.p.x, y: o.q.y - o.p.y };
      return near(a.p, o.p, tol) && onLine(o.q, a.p, a.q, tol) && u.x * w.x + u.y * w.y > 0;
    }
    case 'circle': {
      const o = b as typeof a;
      return near(a.c, o.c, tol) && Math.abs(a.r - o.r) <= tol;
    }
    case 'polygon': {
      const o = b as typeof a;
      return a.ps.length === o.ps.length && a.ps.every(p => o.ps.some(q => near(p, q, tol))) && o.ps.every(p => a.ps.some(q => near(p, q, tol)));
    }
    case 'map': {
      const o = (b as typeof a).m;
      const m = a.m;
      // Compared through the images of 0, 1 and i, scaled to the figure.
      return m.conj === o.conj && cAbs(cSub(m.a, o.a)) <= EPS * 10 && cAbs(cSub(m.b, o.b)) <= tol * 10;
    }
  }
}

function contains(set: TrObj, p: P2, tol: number): boolean {
  switch (set.k) {
    case 'line':
      return onLine(p, set.p, set.q, tol);
    case 'segment':
    case 'ray': {
      if (!onLine(p, set.p, set.q, tol)) {
        return false;
      }
      const dx = set.q.x - set.p.x;
      const dy = set.q.y - set.p.y;
      const t = ((p.x - set.p.x) * dx + (p.y - set.p.y) * dy) / (dx * dx + dy * dy);
      const e = tol / Math.max(1e-12, Math.hypot(dx, dy));
      return t >= -e && (set.k === 'ray' || t <= 1 + e);
    }
    case 'circle':
      return Math.abs(Math.hypot(p.x - set.c.x, p.y - set.c.y) - set.r) <= tol;
    default:
      return false;
  }
}

/** The claim in position i (false when its sides are not the same kind of object). */
export function trClaimAt(scope: TrScope, i: number, c: TrClaim): boolean {
  const tol = EPS * scaleOf(scope.fig.positions[i]!);
  try {
    if (c.k === 'in') {
      const p = objIn(scope, i, c.point);
      return p.k === 'point' && contains(objIn(scope, i, c.set), p.p, tol);
    }
    if (c.k === 'nature') {
      return hasNature(mapIn(scope, i, c.map), c.nature);
    }
    if (c.k === 'angle') {
      const v = c.sides.map(x => angleSideIn(scope, i, x));
      return v.every((x, k) => x !== null && (k === 0 || congruentMod(v[k - 1]!, x, c.mod)));
    }
    if (c.k === 'locus') {
      const l = scope.locus!;
      const image = objIn(scope, i, { k: 'apply', map: l.map, arg: l.on });
      if (!sameObj(objIn(scope, i, c.set), image, tol)) {
        return false;
      }
      const pos = scope.fig.positions[i]!;
      const missing = l.minus.map(id => applyAt(mapIn(scope, i, l.map), at(pos, id)));
      const his = c.minus.map(x => objIn(scope, i, x)).map(o => (o.k === 'point' ? o.p : null));
      // The same missing points, in any order (each one on the set: a point off it is not «missing»).
      return his.length === missing.length && his.every(p => p !== null && missing.some(q => near(p, q, tol))) && missing.every(q => his.some(p => p !== null && near(p, q, tol)));
    }
    if (c.k === 'cx') {
      // The affixes are the figure's coordinates: only the content's own drawing (position 0) has them.
      const m = mapIn(scope, 0, c.map);
      const t = 1e-7 * (1 + cAbs(m.a) + cAbs(m.b));
      return m.conj === c.conj && cAbs(cSub(m.a, c.a)) <= t && cAbs(cSub(m.b, c.b)) <= t;
    }
    const objs = c.sides.map(s => objIn(scope, i, s));
    return objs.every((o, k) => k === 0 || sameObj(objs[k - 1]!, o, tol));
  } catch (e) {
    if (e instanceof EngineError) {
      return false;
    }
    throw e;
  }
}

export type TrHolds = { holds: 'always' } | { holds: 'never' } | { holds: 'sometimes'; failsAt: number };

export function checkTrClaim(scope: TrScope, c: TrClaim): TrHolds {
  const r = scope.fig.positions.map((_, i) => trClaimAt(scope, i, c));
  if (r.every(Boolean)) {
    return { holds: 'always' };
  }
  return r.some(Boolean) ? { holds: 'sometimes', failsAt: r.indexOf(false) } : { holds: 'never' };
}

/** Two objects equal in every position. */
export function sameEverywhere(scope: TrScope, a: TrExpr, b: TrExpr): boolean {
  return checkTrClaim(scope, { k: 'eq', sides: [a, b], texts: ['', ''] }).holds === 'always';
}

/** The same claim with each content map replaced by its inverse (the vector or the angle taken the wrong way). */
export function invertNamed(c: TrClaim): TrClaim {
  const m = (x: MapExpr): MapExpr => {
    switch (x.k) {
      case 'named':
        return { k: 'inv', m: x };
      case 'comp':
        return { k: 'comp', parts: x.parts.map(m) };
      case 'inv':
        return { k: 'inv', m: m(x.m) };
      default:
        return x;
    }
  };
  const e = (x: TrExpr): TrExpr => {
    switch (x.k) {
      case 'apply':
        return { k: 'apply', map: m(x.map), arg: e(x.arg) };
      case 'map':
        return { k: 'map', m: m(x.m) };
      case 'circle':
        return { ...x, centre: e(x.centre), ...(x.through && { through: e(x.through) }) };
      default:
        return x;
    }
  };
  switch (c.k) {
    case 'in':
      return { k: 'in', point: e(c.point), set: e(c.set) };
    case 'eq':
      return { k: 'eq', sides: c.sides.map(e), texts: c.texts };
    case 'nature':
    case 'cx':
      return { ...c, map: m(c.map) };
    case 'angle':
    case 'locus':
      return c;
  }
}

// ---------------------------------------------------------------------------
// The content's maps.

/** A map of the content: a text (`r(O; pi/2)`) or two points and their images. */
export type TrMapDef = string | { from: readonly [string, string]; to: readonly [string, string]; direct: boolean };

/** The content's maps in each position; earlier maps may be used by later ones. Throws on a content mistake. */
export function trScopeOf(fig: Figure, defs: Readonly<Record<string, TrMapDef>>, locus?: TrLocusDef): TrScope {
  const maps: Record<string, MapAt[]> = {};
  const scope: { fig: Figure; maps: typeof maps; locus?: TrLocus } = { fig, maps };
  for (const [name, def] of Object.entries(defs)) {
    if (!MAP_NAME.test(name)) {
      throw new EngineError(`maps: ${name} must be a small letter (t, r, h, f, g, s), maybe with a digit or a prime`);
    }
    if (typeof def === 'string') {
      const e = new Reader(scope).obj(trPlain(def));
      if (!e || e.k !== 'map') {
        throw new EngineError(`maps: ${name} = «${def}» does not read as a map`);
      }
      maps[name] = fig.positions.map((_, i) => mapIn(scope, i, e.m));
    } else {
      const [a, b] = def.from;
      const [a2, b2] = def.to;
      maps[name] = fig.positions.map(pos => fromTwoPoints(at(pos, a), at(pos, b), at(pos, a2), at(pos, b2), def.direct));
    }
  }
  if (locus) {
    const reader = new Reader(scope);
    const on = reader.obj(trPlain(locus.on));
    const m = reader.obj(trPlain(locus.map));
    if (!on || on.k === 'map' || on.k === 'pt') {
      throw new EngineError(`locus: «${locus.on}» is not a path (a line, a segment, a half-line or a circle)`);
    }
    if (!m || m.k !== 'map') {
      throw new EngineError(`locus: «${locus.map}» is not a map`);
    }
    for (const id of locus.minus ?? []) {
      if (!fig.positions.every(pos => pos.has(id))) {
        throw new EngineError(`locus: no point ${id}`);
      }
    }
    scope.locus = { name: locus.name, on, map: m.m, minus: locus.minus ?? [] };
  }
  return scope;
}

// ---------------------------------------------------------------------------
// Nature and elements.

export type TrNature =
  | 'identity'
  | 'translation'
  | 'central_symmetry'
  | 'homothety'
  | 'rotation'
  | 'direct_similitude'
  | 'reflection'
  | 'glide_reflection'
  | 'indirect_similitude';

const small = (z: Cx, tol: number): boolean => cAbs(z) <= tol;

export function natureOf(m: MapAt, tol = 1e-7): TrNature {
  const k = cAbs(m.a);
  if (!m.conj) {
    if (small(cSub(m.a, cx(1)), tol)) {
      return small(m.b, tol) ? 'identity' : 'translation';
    }
    if (Math.abs(m.a.im) <= tol) {
      return Math.abs(m.a.re + 1) <= tol ? 'central_symmetry' : 'homothety';
    }
    return Math.abs(k - 1) <= tol ? 'rotation' : 'direct_similitude';
  }
  if (Math.abs(k - 1) > tol) {
    return 'indirect_similitude';
  }
  // z ↦ a z̄ + b with |a| = 1 is a reflection when it has a fixed point: a·b̄ + b = 0.
  return small(cAdd(cMul(m.a, cConj(m.b)), m.b), tol * 10) ? 'reflection' : 'glide_reflection';
}

/** Is the map of this nature (a symétrie centrale is also a rotation and a homothety). */
export function hasNature(m: MapAt, w: NatureWord, tol = 1e-7): boolean {
  const n = natureOf(m, tol);
  const unit = Math.abs(cAbs(m.a) - 1) <= tol;
  switch (w) {
    case 'identite':
      return n === 'identity';
    case 'translation':
      return n === 'translation';
    case 'symetrie_centrale':
      return n === 'central_symmetry';
    case 'homothetie':
      return n === 'homothety' || n === 'central_symmetry';
    case 'rotation':
      return n === 'rotation' || n === 'central_symmetry';
    case 'reflexion':
      return n === 'reflection';
    case 'symetrie_glissante':
      return n === 'glide_reflection';
    case 'deplacement':
      return !m.conj && unit;
    case 'antideplacement':
      return m.conj && unit;
    case 'isometrie':
      return unit;
    case 'similitude_directe':
      return !m.conj;
    case 'similitude_indirecte':
      return m.conj;
    case 'similitude':
      return true;
  }
}

export interface TrElements {
  nature: TrNature;
  /** The ratio |a| (a homothety's signed ratio is `ratio`). */
  ratio: number;
  /** A homothety's ratio with its sign. */
  signedRatio?: number;
  /** The angle in ]−π, π] (direct maps). */
  angle?: number;
  /** The fixed point (centre), when there is exactly one. */
  centre?: P2;
  /** A translation's or a glide reflection's vector. */
  vector?: P2;
  /** A reflection's or a glide reflection's axis: a point and a direction. */
  axis?: { p: P2; u: P2 };
}

export function elementsOf(m: MapAt): TrElements {
  const nature = natureOf(m);
  const ratio = cAbs(m.a);
  const out: TrElements = { nature, ratio };
  if (!m.conj) {
    if (nature === 'translation') {
      return { ...out, vector: toP(m.b) };
    }
    if (nature === 'identity') {
      return out;
    }
    const centre = toP(cDiv(m.b, cSub(cx(1), m.a)));
    const angle = Math.atan2(m.a.im, m.a.re);
    return { ...out, centre, angle, ...((nature === 'homothety' || nature === 'central_symmetry') && { signedRatio: m.a.re }) };
  }
  if (nature === 'indirect_similitude') {
    // The centre solves z = a z̄ + b.
    const d = 1 - ratio * ratio;
    const centre = toP(cDiv(cAdd(cMul(m.a, cConj(m.b)), m.b), cx(d)));
    return { ...out, centre };
  }
  // |a| = 1: a = e^{2iφ}, the axis has direction e^{iφ}; the vector is the part of b along it.
  const phi = Math.atan2(m.a.im, m.a.re) / 2;
  const u = cExp(phi);
  const along = u.re * m.b.re + u.im * m.b.im;
  const vector = cMul(cx(along), u);
  const p = cMul(cx(0.5), cSub(m.b, vector));
  return { ...out, axis: { p: toP(p), u: toP(u) }, ...(nature === 'glide_reflection' && { vector: toP(vector) }) };
}

// ---------------------------------------------------------------------------
// Oriented angles of the figure (pack H2).

/** The measure in ]−π, π] of the oriented angle (→AB, →CD) in one position. */
export function orientedAngleIn(pos: Position, u: readonly [string, string], v: readonly [string, string]): number {
  const a = at(pos, u[0]);
  const b = at(pos, u[1]);
  const c = at(pos, v[0]);
  const d = at(pos, v[1]);
  const x1 = b.x - a.x;
  const y1 = b.y - a.y;
  const x2 = d.x - c.x;
  const y2 = d.y - c.y;
  return Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2);
}
