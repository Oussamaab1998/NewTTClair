/**
 * engine.geoClaims (pack G1, docs/content/PACK_G_PLAN.md (b) and (c) G1):
 * what a student writes about a figure, read and checked on the figure's
 * model (src/engine/geo2d.ts, owned by the figure session; this file only
 * imports it).
 *
 * - The point-name reader (`readGeoNames`): a value line with segment, angle
 *   and area names («BD² = AB² + AD²», «ang(ADB) = 180 − 80 − 30», «aire(ABC)»)
 *   becomes an expression of the safe parser, each name a letter-only token
 *   whose value is the model's number in each position.
 * - The claim reader (`readGeoClaim`): «(PQ) // (AD)», «(AB) ⟂ (CD)»,
 *   «A, B, C alignés», «M ∈ (AB)», «M ∈ [AB]», «I = A*C», «I milieu de [AC]»,
 *   «AB = CD», «AM/AB = AN/AC», nature words («ABC isocèle en A», «ABCD
 *   losange»), «(EF) médiatrice de [BD]», «[DB) bissectrice de ang(EDF)», «G
 *   centre de gravité de ABC», «A, B, C, D cocycliques»; and, for the reason
 *   cards' conditions only, «A et D de part et d'autre de (BC)», «… du même
 *   côté de …», «A, M, B et A, N, C dans le même ordre».
 * - A claim's truth on every position (`checkGeoClaim`): always, never, or
 *   «pas toujours vrai» with the first position where it fails.
 * - A reason card's conditions (`checkReason`): the card's claims written with
 *   role letters, bound to the figure's points, each true in every position.
 * - Two claims that say the same thing (`sameGeoClaim`): (AB) // (CD) and
 *   (DC) ∥ (BA), the same line named by two other points of it, AB = CD and
 *   CD = AB.
 *
 * Nothing is trusted from content and nothing is evaluated by the language:
 * names become tokens, the safe parser reads the rest (CLAUDE.md rule 2).
 */
import {
  GREEK_LETTERS,
  checkEquivalence,
  evaluateReal,
  parseExpression,
  type Node,
} from './expression';
import {
  angleDeg,
  angleIn,
  areaIn,
  claimAt,
  close,
  dist,
  lengthIn,
  makeModel,
  param,
  positionsOf,
  side,
  type Claim,
  type Model,
  type P2,
  type PointDef,
  type Position,
} from './geo2d';
import { EngineError } from './rational';

type Pair = readonly [string, string];
type Triple = readonly [string, string, string];

// ---------------------------------------------------------------------------
// The figure: the model, its positions, its named circles.

/** A circle the paper names («(C) le cercle de centre O passant par A», «de diamètre [AB]»). */
export type GeoCircle =
  | { centre: string; through: string }
  | { centre: string; radius: number }
  | { diameter: Pair };

export interface Figure {
  readonly model: Model;
  readonly positions: readonly Position[];
  /** Every point name, longest first (the reader splits runs of names with it). */
  readonly names: readonly string[];
  readonly circles: Readonly<Record<string, GeoCircle>>;
}

const FIGURES = new Map<string, Figure>();

/** The figure of a list of points (cached: the same list gives the same positions). */
export function figureOf(
  defs: readonly PointDef[],
  circles: Readonly<Record<string, GeoCircle>> = {},
): Figure {
  const key = JSON.stringify([defs, circles]);
  const hit = FIGURES.get(key);
  if (hit) {
    return hit;
  }
  const model = makeModel(defs);
  const ids = new Set(defs.map(d => d.id));
  for (const [name, c] of Object.entries(circles)) {
    const refs = 'diameter' in c ? [...c.diameter] : 'through' in c ? [c.centre, c.through] : [c.centre];
    for (const r of refs) {
      if (!ids.has(r)) {
        throw new EngineError(`geoClaims: the circle ${name} uses ${r}, which is not a point`);
      }
    }
    // Pack H: an image circle keeps the prime of the book (𝒞′).
    if (!/^[A-Za-zΓ\u{1D49E}]{1,3}\u2032?$/u.test(name)) {
      throw new EngineError(`geoClaims: ${name} is not a circle name`);
    }
  }
  const fig: Figure = {
    model,
    positions: positionsOf(model),
    names: [...ids].sort((a, b) => b.length - a.length),
    circles,
  };
  FIGURES.set(key, fig);
  return fig;
}

/** A run of point names split into names (longest first), or null when a part is no point. */
export function splitPoints(run: string, fig: Pick<Figure, 'names'>): string[] | null {
  const out: string[] = [];
  let i = 0;
  while (i < run.length) {
    const hit = fig.names.find(n => run.startsWith(n, i));
    if (hit === undefined) {
      return null;
    }
    out.push(hit);
    i += hit.length;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Quantities (lengths, angles, areas) and their tokens.

export type GeoQuantity =
  | { kind: 'length'; a: string; b: string }
  /** The geometric angle a v b, in degrees (not oriented). */
  | { kind: 'angle'; a: string; v: string; b: string }
  /** The area of the polygon whose vertices are named in order. */
  | { kind: 'area'; points: readonly string[] };

/** A point's code in a token: two lowercase letters from its place in the figure. */
function codeOf(fig: Figure, id: string): string {
  const i = fig.model.defs.findIndex(d => d.id === id);
  if (i < 0) {
    throw new EngineError(`geoClaims: no point ${id}`);
  }
  return String.fromCharCode(97 + Math.floor(i / 26)) + String.fromCharCode(97 + (i % 26));
}

const indexOf = (fig: Figure, id: string): number => fig.model.defs.findIndex(d => d.id === id);

/**
 * The token of a quantity: letters only (the parser reads it as one
 * variable), the same for AB and BA, for the angle ABC and CBA, and for a
 * polygon named from another vertex or the other way round.
 */
export function tokenOf(fig: Figure, q: GeoQuantity): string {
  switch (q.kind) {
    case 'length': {
      const [a, b] = indexOf(fig, q.a) <= indexOf(fig, q.b) ? [q.a, q.b] : [q.b, q.a];
      return `zl${codeOf(fig, a)}${codeOf(fig, b)}`;
    }
    case 'angle': {
      const [a, b] = indexOf(fig, q.a) <= indexOf(fig, q.b) ? [q.a, q.b] : [q.b, q.a];
      return `zg${codeOf(fig, a)}${codeOf(fig, q.v)}${codeOf(fig, b)}`;
    }
    case 'area': {
      const codes = q.points.map(p => codeOf(fig, p));
      const n = codes.length;
      const rotations: string[] = [];
      for (let s = 0; s < n; s++) {
        const fwd = codes.map((_, k) => codes[(s + k) % n]).join('');
        const back = codes.map((_, k) => codes[(s - k + n) % n]).join('');
        rotations.push(fwd, back);
      }
      return `zs${rotations.sort()[0]}`;
    }
  }
}

/** The letters a reading may give names: the capitals (none is left in the parsed text), then Greek. */
const LETTER_POOL: readonly string[] = [
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  ...GREEK_LETTERS,
];

/**
 * The parser reads one-letter variables only: each quantity of a reading gets
 * a letter, the same one for the same quantity across the lines read with the
 * same allocator (his line, his earlier lines, the step's own forms).
 */
export class GeoLetters {
  private readonly byKey = new Map<string, string>();
  /** Every letter given so far and its quantity. */
  readonly quantities = new Map<string, GeoQuantity>();

  constructor(private readonly fig: Figure) {}

  letterOf(q: GeoQuantity): string {
    const key = tokenOf(this.fig, q);
    let l = this.byKey.get(key);
    if (l === undefined) {
      l = LETTER_POOL[this.byKey.size];
      if (l === undefined) {
        throw new EngineError('geoClaims: too many lengths and angles in one reading');
      }
      this.byKey.set(key, l);
      this.quantities.set(l, q);
    }
    return l;
  }
}

/** The quantity's number in one position. */
export function quantityIn(pos: Position, q: GeoQuantity): number {
  switch (q.kind) {
    case 'length':
      return lengthIn(pos, q.a, q.b);
    case 'angle':
      return angleIn(pos, q.a, q.v, q.b);
    case 'area':
      return areaIn(pos, q.points);
  }
}

/** How the board writes a quantity back (`AB`, `\widehat{ABC}`, `\mathcal{A}(ABCD)`). */
export function quantityLatex(q: GeoQuantity): string {
  switch (q.kind) {
    case 'length':
      return `${q.a}${q.b}`;
    case 'angle':
      return `\\widehat{${q.a}${q.v}${q.b}}`;
    case 'area':
      return `\\mathcal{A}(${q.points.join('')})`;
  }
}

/**
 * The angle marks a student or a book uses, all as `ang(ABC)`: the hat key
 * (an editor group named ang), `\widehat{ABC}`, `widehat(ABC)`, `∠ABC`, and
 * `ABC^` when the ^ is not a power (no exponent after it).
 */
export function angleMarks(text: string): string {
  return text
    .replace(/\\widehat\{([^{}]*)\}/g, 'ang($1)')
    .replace(/\\hat\{([^{}]*)\}/g, 'ang($1)')
    .replace(/widehat\(([^()]*)\)/g, 'ang($1)')
    .replace(/[∠∡]\s*([A-Z][A-Z0-9']*)/g, 'ang($1)')
    .replace(/([A-Z][A-Z0-9']*)\^(?!\s*[\d(²³])/g, 'ang($1)');
}

/** Writing a line the same way whatever the pad or the keyboard gave. */
export function geoPlain(raw: string): string {
  return angleMarks(
    raw
      .normalize('NFC')
      .replace(/−/g, '-')
      .replace(/[×·]/g, '*')
      .replace(/÷/g, '/')
      .replace(/[’′]/g, "'")
      .replace(/²/g, '^2')
      .replace(/³/g, '^3')
      // √117, 3√13, √(AB² + 1), √AB: the root sign as the parser's sqrt.
      .replace(/([0-9)A-Z])\s*√/g, '$1*√')
      .replace(/√\s*\(/g, 'sqrt(')
      .replace(/√\s*([0-9]+(?:[.,][0-9]+)?|[A-Z]+)/g, 'sqrt($1)')
      // The pad's area key without brackets: 𝒜ABD.
      .replace(/\u{1D49C}\s*([A-Z]{3,})/gu, 'aire($1)')
      .replace(/[°º]/g, ''),
  );
}

export interface GeoRead {
  /** The line with each name replaced by `(letter)`: what the safe parser reads. */
  text: string;
  /** The letters it uses and their quantities. */
  tokens: ReadonlyMap<string, GeoQuantity>;
}

const AREA_WORDS = /^(?:aire|Aire|\\mathcal\{A\}|\u{1D49C})\(/u;

/**
 * A value line read with the figure's names: AB (a length), ang(ABC) (an
 * angle), aire(ABCD) (an area). A run of capitals that is not two point names
 * (a lone A, three names without a hat) makes the line unreadable: null.
 */
export function readGeoNames(
  raw: string,
  fig: Figure,
  letters: GeoLetters = new GeoLetters(fig),
): GeoRead | null {
  const s = geoPlain(raw);
  const tokens = new Map<string, GeoQuantity>();
  const put = (q: GeoQuantity): string => {
    const t = letters.letterOf(q);
    tokens.set(t, q);
    return `(${t})`;
  };
  let out = '';
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const ang = /^ang\(\s*([^()]*?)\s*\)/.exec(rest);
    if (ang) {
      const ps = splitPoints(ang[1]!.replace(/\s+/g, ''), fig);
      if (!ps || ps.length !== 3) {
        return null;
      }
      out += put({ kind: 'angle', a: ps[0]!, v: ps[1]!, b: ps[2]! });
      i += ang[0].length;
      continue;
    }
    const area = AREA_WORDS.exec(rest);
    if (area) {
      const close = rest.indexOf(')', area[0].length);
      const ps = close < 0 ? null : splitPoints(rest.slice(area[0].length, close).replace(/\s+/g, ''), fig);
      if (!ps || ps.length < 3) {
        return null;
      }
      out += put({ kind: 'area', points: ps });
      i += close + 1;
      continue;
    }
    const prev = i > 0 ? s[i - 1]! : '';
    if (/[A-Z]/.test(s[i]!) && !/[A-Za-z]/.test(prev)) {
      const run = /^[A-Z][A-Z0-9']*/.exec(rest)![0];
      const ps = splitPoints(run, fig);
      if (!ps || ps.length !== 2) {
        return null;
      }
      out += put({ kind: 'length', a: ps[0]!, b: ps[1]! });
      i += run.length;
      continue;
    }
    out += s[i];
    i++;
  }
  return { text: out, tokens };
}

/** The tokens' values in each position of the figure: one record per position. */
export function casesOf(fig: Figure, tokens: ReadonlyMap<string, GeoQuantity>): Record<string, number>[] {
  return fig.positions.map(pos => {
    const r: Record<string, number> = {};
    for (const [t, q] of tokens) {
      r[t] = quantityIn(pos, q);
    }
    return r;
  });
}

/** A value line's side: its text, its tree and the names it uses. */
export interface GeoSide {
  text: string;
  ast: Node;
  tokens: ReadonlyMap<string, GeoQuantity>;
}

/** One expression of names and numbers (`AM/AB`, `180 - ang(BAC)`, `3*sqrt(13)`), or null. */
export function readGeoSide(
  raw: string,
  fig: Figure,
  letters: GeoLetters = new GeoLetters(fig),
): GeoSide | null {
  if (raw.trim() === '') {
    return null;
  }
  const r = readGeoNames(raw, fig, letters);
  if (!r) {
    return null;
  }
  const p = parseExpression(inverseTrig(r.text), { variables: [...r.tokens.keys()] });
  return p.ok ? { text: raw.trim(), ast: inDegrees(p.ast), tokens: r.tokens } : null;
}

// ---------------------------------------------------------------------------
// Degrees (pack F2, docs/content/PACK_E2F2_PLAN.md F2.1).

const PI: Node = { type: 'const', name: 'pi' };
const n180: Node = { type: 'num', value: 180, text: '180' };
const hasPi = (n: Node): boolean =>
  n.type === 'const'
    ? n.name === 'pi'
    : n.type === 'unary' || n.type === 'call'
      ? hasPi(n.arg)
      : n.type === 'binary'
        ? hasPi(n.left) || hasPi(n.right)
        : false;

/**
 * Angles of a figure are in degrees: cos, sin and tan read their argument in
 * degrees unless it has π (then radians, «cos(2π/3)»), and tan⁻¹ (and the
 * cos⁻¹, sin⁻¹ written as tan⁻¹ by `inverseTrig`) gives degrees.
 */
export function inDegrees(n: Node): Node {
  switch (n.type) {
    case 'unary':
      return { ...n, arg: inDegrees(n.arg) };
    case 'binary':
      return { ...n, left: inDegrees(n.left), right: inDegrees(n.right) };
    case 'call': {
      const arg = inDegrees(n.arg);
      if ((n.fn === 'cos' || n.fn === 'sin' || n.fn === 'tan') && !hasPi(arg)) {
        return { ...n, arg: { type: 'binary', op: '*', left: arg, right: { type: 'binary', op: '/', left: PI, right: n180 } } };
      }
      if (n.fn === 'arctan') {
        return { type: 'binary', op: '*', left: { ...n, arg }, right: { type: 'binary', op: '/', left: n180, right: PI } };
      }
      return { ...n, arg };
    }
    default:
      return n;
  }
}

/** The argument of the call opening at `open` (its «(»), and the index after its «)». */
function callArg(text: string, open: number): { arg: string; end: number } | null {
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '(') {
      depth++;
    } else if (text[i] === ')' && --depth === 0) {
      return { arg: text.slice(open + 1, i), end: i + 1 };
    }
  }
  return null;
}

/**
 * cos⁻¹ and sin⁻¹ as the parser reads them (it has tan⁻¹ only):
 * cos⁻¹(t) = 2·tan⁻¹(√((1 − t)/(1 + t))), sin⁻¹(t) = tan⁻¹(t/√(1 − t²)).
 * Written arccos(…), cos⁻¹(…) or cos^(-1)(…); tan⁻¹ is arctan.
 */
export function inverseTrig(text: string): string {
  const head = /(arccos|arcsin|arctan|(cos|sin|tan)\s*(?:\u207B\u00B9|\^\s*\(\s*-\s*1\s*\)|\^\s*-\s*1))\s*\(/;
  let out = '';
  let rest = text;
  for (;;) {
    const m = head.exec(rest);
    if (!m) {
      return out + rest;
    }
    const open = m.index + m[0].length - 1;
    const c = callArg(rest, open);
    if (!c) {
      return out + rest;
    }
    const fn = m[2] ?? m[1]!.slice(3);
    const t = `(${inverseTrig(c.arg)})`;
    const repl =
      fn === 'cos'
        ? `(2*arctan(sqrt((1-${t})/(1+${t}))))`
        : fn === 'sin'
          ? `arctan(${t}/sqrt(1-${t}^2))`
          : `arctan${t}`;
    out += rest.slice(0, m.index) + repl;
    rest = rest.slice(c.end);
  }
}

/** A side's value in each position (NaN where it has none). */
export function sideValues(fig: Figure, s: GeoSide): number[] {
  return casesOf(fig, s.tokens).map(scope => {
    try {
      return evaluateReal(s.ast, scope);
    } catch {
      return Number.NaN;
    }
  });
}

/** Two numbers of the figure equal (the claim tests' relative tolerance, a little wider for acos). */
export const sameNumber = (a: number, b: number): boolean => close(a, b, 1e-9);

// ---------------------------------------------------------------------------
// Claims.

export type TriangleShape = 'isocele' | 'equilateral' | 'rectangle' | 'rectangle_isocele';
export type QuadShape = 'parallelogramme' | 'losange' | 'rectangle' | 'carre' | 'trapeze';

export type GeoClaim =
  | Claim
  /** Every side has the same value in each position (AB = CD, AM/AB = AN/AC, ang(EDB) = 30). */
  | { kind: 'equal'; sides: readonly GeoSide[] }
  | { kind: 'triangle'; shape: TriangleShape; points: Triple; at?: string }
  /** A quadrilateral named in order ABCD. */
  | { kind: 'quad'; shape: QuadShape; points: readonly [string, string, string, string] }
  | { kind: 'mediatrice'; line: Pair; segment: Pair }
  /** [VX) (ray) or (VX) (line) is the bisector of the angle a V b. */
  | { kind: 'bissectrice'; ray: Pair; whole: boolean; angle: Triple }
  | { kind: 'centroid'; point: string; of: Triple }
  /** M on the circle of diameter [AB]. */
  | { kind: 'on_diameter_circle'; point: string; diameter: Pair }
  | { kind: 'cocyclic'; points: readonly string[] }
  /** M and N on the same side of (PQ) (`same`), or on either side. */
  | { kind: 'sides'; same: boolean; a: string; b: string; line: Pair }
  /** The points of `first` and of `second` (each: the common point first) in the same order on their lines. */
  | { kind: 'same_order'; first: Triple; second: Triple }
  /** Two names of one point (G1 = G2: the two points are the same). */
  | { kind: 'same_point'; a: string; b: string };

/** Accents off, the symbols each one way, the little words dropped. */
function claimPlain(raw: string): string {
  return geoPlain(raw)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/∥|\\parallel/g, '//')
    .replace(/[⊥]|\\perp/g, '⟂')
    .replace(/\\in\b/g, '∈')
    .replace(/\s*appartient\s+(?:a|au)\s+/g, ' ∈ ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.;]+$/, '')
    .replace(/^(?:donc|alors|ainsi|d'ou|on a|on obtient)\s*:?\s+/i, '')
    .replace(/\b(Le|La|Les|Triangle|Quadrilatere)\b/g, m => m.toLowerCase())
    .replace(/^(?:les|le|la) /, '')
    .replace(/^(?:points|droites|segments|droite|segment|demi-droite|point) /, '');
}

const P = "([A-Z][A-Z0-9']*)";
const LINE = `\\(${P}\\)`;
const SEG = `\\[${P}\\]`;
const re = (s: string) => new RegExp(`^${s}$`);

const R = {
  parallel: re(`${LINE} ?// ?${LINE}`),
  perpendicular: re(`${LINE} ?⟂ ?${LINE}`),
  onLine: re(`${P} ?∈ ?${LINE}`),
  onSegment: re(`${P} ?∈ ?${SEG}`),
  onCircle: re(`${P} ?∈ ?\\(?([A-Za-zΓ\u{1D49E}]{1,3})\\)?`),
  midStar: re(`${P} ?= ?${P} ?\\* ?${P}`),
  samePoint: re(`${P} ?= ?${P}`),
  midWords: re(`${P} (?:est )?(?:le )?milieu (?:de |du segment )?${SEG}`),
  aligned: re(`(.+?) (?:sont )?alignes`),
  cocyclic: re(`(.+?) (?:sont )?cocycliques`),
  shape: re(
    `(?:triangle |quadrilatere )?${P} (?:est )?(?:un |une )?(?:triangle |quadrilatere )?(rectangle isocele|isocele rectangle|isocele|equilateral|rectangle|parallelogramme|losange|carre|trapeze)(?: en ${P})?`,
  ),
  mediatrice: re(`${LINE} (?:est )?(?:la )?mediatrice (?:de |du segment )?${SEG}`),
  bissectrice: re(`(\\(|\\[)${P}(\\)) (?:est )?(?:la )?bissectrice (?:de )?(?:l'angle )?(?:ang\\(${P}\\)|${P})`),
  centroid: re(`${P} (?:est )?(?:le )?centre de gravite (?:du triangle |de )?${P}`),
  sides: re(`${P} et ${P} (?:sont )?(de part et d'autre|du meme cote) (?:de )?${LINE}`),
  sameOrder: re(`${P}, ?${P}, ?${P} et ${P}, ?${P}, ?${P} (?:sont )?dans le meme ordre`),
};

/** Reading context: the figure (names, circles). */
export type ClaimCtx = Figure;

const pts = (run: string | undefined, fig: Figure, n?: number): string[] | null => {
  const ps = run === undefined ? null : splitPoints(run, fig);
  return ps && (n === undefined || ps.length === n) ? ps : null;
};
const pair = (run: string | undefined, fig: Figure): Pair | null => {
  const ps = pts(run, fig, 2);
  return ps && ps[0] !== ps[1] ? [ps[0]!, ps[1]!] : null;
};
const triple = (run: string | undefined, fig: Figure): Triple | null => {
  const ps = pts(run, fig, 3);
  return ps ? [ps[0]!, ps[1]!, ps[2]!] : null;
};
const one = (run: string | undefined, fig: Figure): string | null => pts(run, fig, 1)?.[0] ?? null;

/** A list «A, B et C» or «A, B, C» of point names. */
function pointList(text: string, fig: Figure): string[] | null {
  const parts = text.split(/\s*(?:,|\bet\b)\s*/).filter(x => x !== '');
  const out: string[] = [];
  for (const p of parts) {
    const ps = pts(p.trim(), fig, 1);
    if (!ps) {
      return null;
    }
    out.push(ps[0]!);
  }
  return out;
}

/** A claim as the student (or a reason card) writes it, or null when it does not read. */
export function readGeoClaim(raw: string, fig: Figure): GeoClaim | null {
  const t = claimPlain(raw);
  let m: RegExpExecArray | null;
  if ((m = R.parallel.exec(t)) || (m = R.perpendicular.exec(t))) {
    const a = pair(m[1], fig);
    const b = pair(m[2], fig);
    if (!a || !b) {
      return null;
    }
    return { kind: R.parallel.test(t) ? 'parallel' : 'perpendicular', a, b };
  }
  if ((m = R.onLine.exec(t))) {
    const p = one(m[1], fig);
    const l = pair(m[2], fig);
    return p && l ? { kind: 'on_line', point: p, line: l } : null;
  }
  if ((m = R.onSegment.exec(t))) {
    const p = one(m[1], fig);
    const l = pair(m[2], fig);
    return p && l ? { kind: 'on_segment', point: p, segment: l } : null;
  }
  if ((m = R.onCircle.exec(t))) {
    const p = one(m[1], fig);
    const c = fig.circles[m[2]!];
    if (!p || !c) {
      return null;
    }
    if ('diameter' in c) {
      // On the circle of diameter [AB]: as far from its midpoint as A.
      return { kind: 'on_diameter_circle', point: p, diameter: c.diameter };
    }
    return 'through' in c
      ? { kind: 'on_circle', point: p, centre: c.centre, through: c.through }
      : { kind: 'on_circle', point: p, centre: c.centre, radius: c.radius };
  }
  // «G1 = G2»: two point names, each one point of the figure (AB = CD stays lengths).
  if ((m = R.samePoint.exec(t)) && fig.names.includes(m[1]!) && fig.names.includes(m[2]!) && m[1] !== m[2]) {
    return { kind: 'same_point', a: m[1]!, b: m[2]! };
  }
  if ((m = R.midStar.exec(t)) || (m = R.midWords.exec(t))) {
    const p = one(m[1], fig);
    const of = R.midStar.test(t) ? pair(`${m[2]}${m[3]}`, fig) : pair(m[2], fig);
    return p && of ? { kind: 'midpoint', point: p, of } : null;
  }
  if ((m = R.aligned.exec(t)) || (m = R.cocyclic.exec(t))) {
    const list = pointList(m[1]!, fig);
    const aligned = R.aligned.test(t);
    if (!list || list.length < (aligned ? 3 : 4) || new Set(list).size !== list.length) {
      return null;
    }
    return aligned
      ? { kind: 'aligned', points: list as unknown as readonly [string, string, string, ...string[]] }
      : { kind: 'cocyclic', points: list };
  }
  if ((m = R.shape.exec(t))) {
    const ps = pts(m[1], fig);
    const word = m[2]!;
    const at = m[3] === undefined ? undefined : one(m[3], fig);
    if (!ps || (m[3] !== undefined && !at)) {
      return null;
    }
    if (ps.length === 3) {
      const shape: TriangleShape | null =
        word === 'isocele'
          ? 'isocele'
          : word === 'equilateral'
          ? 'equilateral'
          : word === 'rectangle'
          ? 'rectangle'
          : word === 'rectangle isocele' || word === 'isocele rectangle'
          ? 'rectangle_isocele'
          : null;
      if (!shape || (at !== undefined && at !== null && !ps.includes(at))) {
        return null;
      }
      return { kind: 'triangle', shape, points: [ps[0]!, ps[1]!, ps[2]!], ...(at && { at }) };
    }
    if (ps.length === 4 && m[3] === undefined) {
      const quad = ['parallelogramme', 'losange', 'rectangle', 'carre', 'trapeze'];
      return quad.includes(word)
        ? { kind: 'quad', shape: word as QuadShape, points: [ps[0]!, ps[1]!, ps[2]!, ps[3]!] }
        : null;
    }
    return null;
  }
  if ((m = R.mediatrice.exec(t))) {
    const line = pair(m[1], fig);
    const segment = pair(m[2], fig);
    return line && segment ? { kind: 'mediatrice', line, segment } : null;
  }
  if ((m = R.bissectrice.exec(t))) {
    const ray = pair(m[2], fig);
    const angle = triple(m[4] ?? m[5], fig);
    if (!ray || !angle) {
      return null;
    }
    const whole = m[1] === '(';
    // A ray starts at the angle's vertex; a line passes through it.
    if (ray[0] !== angle[1] && (!whole || ray[1] !== angle[1])) {
      return null;
    }
    const r: Pair = ray[0] === angle[1] ? ray : [ray[1], ray[0]];
    return { kind: 'bissectrice', ray: r, whole, angle };
  }
  if ((m = R.centroid.exec(t))) {
    const p = one(m[1], fig);
    const of = triple(m[2], fig);
    return p && of ? { kind: 'centroid', point: p, of } : null;
  }
  if ((m = R.sides.exec(t))) {
    const a = one(m[1], fig);
    const b = one(m[2], fig);
    const line = pair(m[4], fig);
    return a && b && line ? { kind: 'sides', same: m[3] !== "de part et d'autre", a, b, line } : null;
  }
  if ((m = R.sameOrder.exec(t))) {
    const g = m.slice(1, 7).map(x => one(x, fig));
    if (g.some(x => x === null)) {
      return null;
    }
    const [a, b, c, d, e, f] = g as string[];
    return { kind: 'same_order', first: [a!, b!, c!], second: [d!, e!, f!] };
  }
  if (t.includes('=') && !/[<>≤≥]/.test(t)) {
    const sides: GeoSide[] = [];
    for (const part of t.split('=')) {
      const sd = readGeoSide(part, fig);
      if (!sd) {
        return null;
      }
      sides.push(sd);
    }
    if (sides.length < 2 || sides.every(sd => sd.tokens.size === 0)) {
      return null;
    }
    return { kind: 'equal', sides };
  }
  return null;
}

/** A claim read for content (a reason's condition, a claim card): throws when it does not read. */
export function claimOf(text: string, fig: Figure, what: string): GeoClaim {
  const c = readGeoClaim(text, fig);
  if (!c) {
    throw new EngineError(`${what}: «${text}» is not a claim the reader knows`);
  }
  return c;
}

// ---------------------------------------------------------------------------
// Truth on one position, then on all of them.

const EPS = 1e-9;

function scaleOf(pos: Position): number {
  let s = 1;
  for (const p of pos.values()) {
    s = Math.max(s, Math.abs(p.x), Math.abs(p.y));
  }
  return s;
}

const g = (pos: Position, id: string): P2 => {
  const p = pos.get(id);
  if (!p) {
    throw new EngineError(`geoClaims: no point ${id}`);
  }
  return p;
};

const flatTriangle = (pos: Position, [a, b, c]: Triple): boolean =>
  claimAt(pos, { kind: 'aligned', points: [a, b, c] });

const eqLen = (pos: Position, a: Pair, b: Pair, eps: number): boolean =>
  close(lengthIn(pos, a[0], a[1]), lengthIn(pos, b[0], b[1]), eps);
const perp = (pos: Position, a: Pair, b: Pair): boolean =>
  claimAt(pos, { kind: 'perpendicular', a, b });
const par = (pos: Position, a: Pair, b: Pair): boolean => claimAt(pos, { kind: 'parallel', a, b });

function triangleAt(pos: Position, c: Extract<GeoClaim, { kind: 'triangle' }>, eps: number): boolean {
  const [a, b, d] = c.points;
  if (flatTriangle(pos, c.points)) {
    return false;
  }
  // The vertex and the two others; without «en», any vertex does.
  const vertices = c.at !== undefined ? [c.at] : [a, b, d];
  const test = (v: string): boolean => {
    const [p, q] = c.points.filter(x => x !== v) as [string, string];
    const iso = eqLen(pos, [v, p], [v, q], eps);
    const right = perp(pos, [v, p], [v, q]);
    switch (c.shape) {
      case 'isocele':
        return iso;
      case 'rectangle':
        return right;
      case 'rectangle_isocele':
        return iso && right;
      case 'equilateral':
        return iso && eqLen(pos, [p, q], [v, p], eps);
    }
  };
  return vertices.some(test);
}

function quadAt(pos: Position, c: Extract<GeoClaim, { kind: 'quad' }>, eps: number): boolean {
  const [a, b, d, e] = c.points;
  if (flatTriangle(pos, [a, b, d]) || flatTriangle(pos, [b, d, e])) {
    return false;
  }
  // ABCD is a parallelogram when [AC] and [BD] have the same midpoint.
  const parallelogram =
    close(g(pos, a).x + g(pos, d).x, g(pos, b).x + g(pos, e).x, eps) &&
    close(g(pos, a).y + g(pos, d).y, g(pos, b).y + g(pos, e).y, eps);
  const losange = parallelogram && eqLen(pos, [a, b], [b, d], eps);
  const rectangle = parallelogram && perp(pos, [a, b], [b, d]);
  switch (c.shape) {
    case 'parallelogramme':
      return parallelogram;
    case 'losange':
      return losange;
    case 'rectangle':
      return rectangle;
    case 'carre':
      return losange && rectangle;
    case 'trapeze':
      return par(pos, [a, b], [d, e]) || par(pos, [b, d], [e, a]);
  }
}

/** Where M lies on the line (A B): before A, between A and B, at or past B (the order of the three points). */
function orderOf(pos: Position, [a, m, b]: Triple): number {
  const k = param(g(pos, a), g(pos, b), g(pos, m), 1e-7);
  if (Number.isNaN(k)) {
    return Number.NaN;
  }
  return k < 0 ? 0 : k < 1 ? 1 : 2;
}

/** Does the claim hold in this position? */
export function geoClaimAt(fig: Figure, i: number, c: GeoClaim): boolean {
  const pos = fig.positions[i]!;
  const eps = EPS * scaleOf(pos);
  switch (c.kind) {
    case 'equal': {
      const vs = c.sides.map(sd => sideValues(fig, sd)[i]!);
      return vs.every(v => Number.isFinite(v) && sameNumber(v, vs[0]!));
    }
    case 'triangle':
      return triangleAt(pos, c, eps);
    case 'quad':
      return quadAt(pos, c, eps);
    case 'mediatrice': {
      const [p, q] = c.line;
      const [a, b] = c.segment;
      return (
        dist(g(pos, p), g(pos, q)) > eps &&
        eqLen(pos, [p, a], [p, b], eps) &&
        eqLen(pos, [q, a], [q, b], eps) &&
        lengthIn(pos, a, b) > eps
      );
    }
    case 'bissectrice': {
      const [v, x] = c.ray;
      const [a, , b] = c.angle;
      const V = g(pos, v);
      const X = g(pos, x);
      const half = angleIn(pos, a, v, b) / 2;
      // The ray splits the angle in two equal halves (the line: the ray or its opposite).
      const splits = (y: P2): boolean =>
        close(angleDeg(g(pos, a), V, y), half, 1e-7) && close(angleDeg(y, V, g(pos, b)), half, 1e-7);
      return splits(X) || (c.whole && splits({ x: 2 * V.x - X.x, y: 2 * V.y - X.y }));
    }
    case 'same_point': {
      const p = g(pos, c.a);
      const q = g(pos, c.b);
      return close(p.x, q.x, eps) && close(p.y, q.y, eps);
    }
    case 'centroid': {
      const [a, b, d] = c.of.map(id => g(pos, id));
      const p = g(pos, c.point);
      return close(p.x, (a!.x + b!.x + d!.x) / 3, eps) && close(p.y, (a!.y + b!.y + d!.y) / 3, eps);
    }
    case 'cocyclic': {
      const [a, b, d] = c.points.map(id => g(pos, id));
      if (flatTriangle(pos, [c.points[0]!, c.points[1]!, c.points[2]!])) {
        return false;
      }
      const o = circumcentre(a!, b!, d!);
      const r = dist(o, a!);
      return c.points.slice(3).every(id => close(dist(o, g(pos, id)), r, eps));
    }
    case 'sides': {
      const [p, q] = c.line.map(id => g(pos, id)) as [P2, P2];
      const s1 = side(p, q, g(pos, c.a));
      const s2 = side(p, q, g(pos, c.b));
      const tiny = eps * Math.max(1, dist(p, q));
      if (Math.abs(s1) <= tiny || Math.abs(s2) <= tiny) {
        return false;
      }
      return c.same ? s1 * s2 > 0 : s1 * s2 < 0;
    }
    case 'same_order': {
      const o1 = orderOf(pos, c.first);
      const o2 = orderOf(pos, c.second);
      return c.first[0] === c.second[0] && Number.isFinite(o1) && o1 === o2;
    }
    case 'on_diameter_circle': {
      const [a, b] = c.diameter.map(id => g(pos, id)) as [P2, P2];
      const o = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      return close(dist(o, g(pos, c.point)), dist(o, a), eps);
    }
    default:
      return claimAt(pos, c);
  }
}

function circumcentre(a: P2, b: P2, c: P2): P2 {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const sq = (p: P2) => p.x * p.x + p.y * p.y;
  return {
    x: (sq(a) * (b.y - c.y) + sq(b) * (c.y - a.y) + sq(c) * (a.y - b.y)) / d,
    y: (sq(a) * (c.x - b.x) + sq(b) * (a.x - c.x) + sq(c) * (b.x - a.x)) / d,
  };
}

export type GeoVerdict =
  | { holds: 'always' }
  | { holds: 'never' }
  /** «Pas toujours vrai»: true on the drawing or elsewhere, false in position `failsAt`. */
  | { holds: 'sometimes'; failsAt: number };

/** The claim on every position of the figure. */
export function checkGeoClaim(fig: Figure, c: GeoClaim): GeoVerdict {
  const r = fig.positions.map((_, i) => geoClaimAt(fig, i, c));
  if (r.every(Boolean)) {
    return { holds: 'always' };
  }
  if (!r.some(Boolean)) {
    return { holds: 'never' };
  }
  return { holds: 'sometimes', failsAt: r.indexOf(false) };
}

// ---------------------------------------------------------------------------
// The same claim, said two ways.

function sameLine(fig: Figure, a: Pair, b: Pair): boolean {
  return fig.positions.every(
    pos =>
      claimAt(pos, { kind: 'on_line', point: b[0], line: a }) &&
      claimAt(pos, { kind: 'on_line', point: b[1], line: a }),
  );
}
const sameSet = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every(x => b.includes(x));

/** Two sides written the same way up to order (AM/AB and AM/BA, 2·AI and AI·2): names as free letters. */
function sameSide(fig: Figure, a: GeoSide, b: GeoSide): boolean {
  const letters = new GeoLetters(fig);
  const x = readGeoSide(a.text, fig, letters);
  const y = readGeoSide(b.text, fig, letters);
  if (!x || !y || !sameSet([...x.tokens.keys()], [...y.tokens.keys()])) {
    return false;
  }
  const vars = [...x.tokens.keys()];
  const r = checkEquivalence(x.ast, y.ast, { variables: vars, range: [1, 10] });
  return r.verdict === 'equivalent';
}

/** Do two claims say the same thing about this figure? */
export function sameGeoClaim(fig: Figure, a: GeoClaim, b: GeoClaim): boolean {
  if (a.kind !== b.kind) {
    return false;
  }
  switch (a.kind) {
    case 'parallel':
    case 'perpendicular': {
      const o = b as typeof a;
      return (
        (sameLine(fig, a.a, o.a) && sameLine(fig, a.b, o.b)) ||
        (sameLine(fig, a.a, o.b) && sameLine(fig, a.b, o.a))
      );
    }
    case 'on_line': {
      const o = b as typeof a;
      return a.point === o.point && sameLine(fig, a.line, o.line);
    }
    case 'on_segment': {
      const o = b as typeof a;
      return a.point === o.point && sameSet(a.segment, o.segment);
    }
    case 'midpoint': {
      const o = b as typeof a;
      return a.point === o.point && sameSet(a.of, o.of);
    }
    case 'aligned':
    case 'cocyclic': {
      const o = b as typeof a;
      return sameSet(a.points, o.points);
    }
    case 'triangle': {
      const o = b as typeof a;
      return a.shape === o.shape && sameSet(a.points, o.points) && a.at === o.at;
    }
    case 'quad': {
      const o = b as typeof a;
      if (a.shape !== o.shape) {
        return false;
      }
      const s = a.points.join(' ');
      const rot = (p: readonly string[], k: number) => p.map((_, i) => p[(i + k) % 4]).join(' ');
      const rev = [...o.points].reverse();
      return [0, 1, 2, 3].some(k => rot(o.points, k) === s || rot(rev, k) === s);
    }
    case 'mediatrice': {
      const o = b as typeof a;
      return sameSet(a.segment, o.segment) && sameLine(fig, a.line, o.line);
    }
    case 'bissectrice': {
      const o = b as typeof a;
      return a.ray[0] === o.ray[0] && a.angle[1] === o.angle[1] && sameSet(a.angle, o.angle) && sameLine(fig, a.ray, o.ray);
    }
    case 'centroid': {
      const o = b as typeof a;
      return a.point === o.point && sameSet(a.of, o.of);
    }
    case 'same_point': {
      const o = b as typeof a;
      return sameSet([a.a, a.b], [o.a, o.b]);
    }
    case 'equal': {
      const o = b as typeof a;
      return (
        a.sides.every(x => o.sides.some(y => sameSide(fig, x, y))) &&
        o.sides.every(y => a.sides.some(x => sameSide(fig, x, y)))
      );
    }
    default:
      return JSON.stringify(a) === JSON.stringify(b);
  }
}

/** The points a claim names (the canvas lights them; the conditions bind them). */
export function claimPoints(c: GeoClaim): string[] {
  const out = new Set<string>();
  const walk = (v: unknown): void => {
    if (typeof v === 'string' && /^[A-Z]/.test(v)) {
      out.add(v);
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v instanceof Map) {
      for (const q of v.values()) {
        walk(q);
      }
    } else if (v !== null && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (k !== 'kind' && k !== 'shape' && k !== 'text' && k !== 'ast') {
          walk(x);
        }
      }
    }
  };
  walk(c);
  return [...out];
}

// ---------------------------------------------------------------------------
// Reason cards: their conditions on the figure.

/** A reason card's figure: its role letters, what it needs, what it gives. */
export interface ReasonFigure {
  /** The role letters its claims are written with (single capitals). */
  roles: readonly string[];
  /** The conditions, as claims in role letters («(AB) // (CD)», «A et D de part et d'autre de (BC)»). */
  conditions: readonly string[];
  /** What it concludes, as claims in role letters. */
  gives: readonly string[];
}

/** A claim of a card with its role letters replaced by the figure's points. */
export function bindClaim(text: string, roles: readonly string[], bind: Readonly<Record<string, string>>): string {
  for (const r of roles) {
    if (bind[r] === undefined) {
      throw new EngineError(`geoClaims: the role ${r} is not bound`);
    }
  }
  // Role letters are capitals; every capital of the text is a role.
  return text.replace(/[A-Z]/g, ch => {
    if (!roles.includes(ch)) {
      throw new EngineError(`geoClaims: «${text}» uses ${ch}, which is not a role`);
    }
    return `\u0000${bind[ch]}\u0001`;
  }).replace(/\u0000|\u0001/g, '');
}

export interface ReasonIssue {
  claim: string;
  part: 'condition' | 'gives';
  verdict: GeoVerdict | 'unreadable';
}

/**
 * The card's conditions and conclusions on the figure, with its roles bound
 * to points: every one must hold in every position. Empty: the card applies.
 */
export function checkReason(fig: Figure, card: ReasonFigure, bind: Readonly<Record<string, string>>): ReasonIssue[] {
  const issues: ReasonIssue[] = [];
  const parts: [string, 'condition' | 'gives'][] = [
    ...card.conditions.map(c => [c, 'condition'] as [string, 'condition']),
    ...card.gives.map(c => [c, 'gives'] as [string, 'gives']),
  ];
  for (const [text, part] of parts) {
    const bound = bindClaim(text, card.roles, bind);
    const c = readGeoClaim(bound, fig);
    if (!c) {
      issues.push({ claim: bound, part, verdict: 'unreadable' });
      continue;
    }
    const v = checkGeoClaim(fig, c);
    if (v.holds !== 'always') {
      issues.push({ claim: bound, part, verdict: v });
    }
  }
  return issues;
}

/** A position's points, rounded for the canvas (the figure where a claim fails). */
export function positionPoints(fig: Figure, i: number): Record<string, readonly [number, number]> {
  const pos = fig.positions[i];
  if (!pos) {
    throw new EngineError(`geoClaims: no position ${i}`);
  }
  const out: Record<string, readonly [number, number]> = {};
  for (const [id, p] of pos) {
    out[id] = [Math.round(p.x * 1000) / 1000, Math.round(p.y * 1000) / 1000];
  }
  return out;
}

export type { PointDef };
