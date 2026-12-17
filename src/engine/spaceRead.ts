/**
 * The space line reader (pack I: docs/content/PACK_I_PLAN.md (b)): lines
 * about points in a 3-D repère, read and computed exactly as the paper writes
 * them, never eval. Pack V2's reader (repere.ts) with a third coordinate.
 *
 * What a side may be:
 * - a number: 4, −2, 2√5, (1 + 1)/2, √(2² + 3² + 6²);
 * - a point's coordinate x_A, y_A, z_A;
 * - a distance AB (an orthonormal repère only);
 * - a vector →AB (`vec(AB)`), a named vector →u (`vec(u)` or u), →0;
 * - a triple (1 ; 2 ; 3) or (1, 2, 3), or a column `col(1;2;3)`;
 * - a point with its coordinates G(1 ; 1 ; 1), a vector with its components
 *   →AB(1 ; 2 ; 3): the triple, labelled;
 * - u·v, u ∧ v, ‖u‖, det(u ; v ; w);
 * - letters: x, y, z of a point «On note H(x ; y ; z)» or of a free point
 *   M(x ; y ; z) of an equation, and the exercise's own letters (a, b, k, t,
 *   m, α…): known by their true value (an unknown he solves for) or free
 *   (a parameter: t of a line, m of a family), sampled.
 *
 * A link «a = b» holds when both sides take the same value at the true
 * values of the unknowns, for every sample of the free letters. An equation
 * in the free letters (a plane, a sphere) is compared as a set of points: one
 * equation is k times the other.
 */
import { parseExpression, sameForm } from './expression';
import { EngineError } from './rational';

// ---------------------------------------------------------------------------
// The scope.

export interface SpaceScope {
  /** The points and their coordinates in the exercise's repère. */
  coords: ReadonlyMap<string, readonly [number, number, number]>;
  /** The point names, longest first (for «AB», «A'B»). */
  names: readonly string[];
  /** The vectors the exercise names: u = →AB, or by components. */
  named?: Readonly<Record<string, readonly [string, string] | readonly [number, number, number]>>;
  /** The letters he solves for, with their true values (x, y, z of an unknown point included). */
  known?: Readonly<Record<string, number>>;
  /** The free letters (sampled): x, y, z of a free point, a line's t, a family's m. */
  free?: readonly string[];
  /** The point whose coordinates are x, y, z (an unknown or a free point). */
  xyz?: string;
  /** Lengths, ·, ∧ and norms read from coordinates (false in a repère that is not orthonormal). */
  metric: boolean;
}

/** Letters a line may use besides the point names (one small letter, or a Greek one). */
export const SPACE_LETTERS = ['x', 'y', 'z', 'a', 'b', 'c', 'd', 'k', 'm', 't', 's', 'r', 'h', 'p', 'q', 'α', 'β', 'λ', 'μ'] as const;

export function spaceScope(
  coords: ReadonlyMap<string, readonly [number, number, number]>,
  more: Omit<SpaceScope, 'coords' | 'names' | 'metric'> & { metric?: boolean } = {},
): SpaceScope {
  const names = [...coords.keys()].sort((a, b) => b.length - a.length);
  return { coords, names, ...more, metric: more.metric ?? true };
}

// ---------------------------------------------------------------------------
// The reader.

export type SpAst =
  | { t: 'num'; v: number; text: string }
  | { t: 'letter'; name: string }
  | { t: 'coord'; axis: 0 | 1 | 2; point: string }
  | { t: 'point'; id: string }
  | { t: 'dist'; a: string; b: string }
  | { t: 'vec'; from: string; to: string }
  | { t: 'named'; name: string }
  | { t: 'zero' }
  | { t: 'triple'; c: readonly [SpAst, SpAst, SpAst]; col: boolean }
  /** G(1 ; 1 ; 1), →AB(1 ; 2 ; 3): a point or a vector with its triple. */
  | { t: 'labelled'; head: SpAst; triple: SpAst }
  | { t: 'neg'; a: SpAst }
  | { t: 'paren'; a: SpAst }
  | { t: 'fn'; fn: 'sqrt' | 'abs' | 'norm' | 'cos' | 'sin'; a: SpAst }
  /** Pack I2: an area, a volume or an angle of the solid, named by its points (aire(ABC), vol(SABCD), ang(BAC), vcone(S;O;A)…). */
  | { t: 'measure'; m: SpMeasure; pts: readonly string[] }
  | { t: 'det'; a: SpAst; b: SpAst; c: SpAst }
  | { t: 'dot' | 'cross' | 'add' | 'sub' | 'div' | 'pow'; a: SpAst; b: SpAst }
  | { t: 'mul'; a: SpAst; b: SpAst; implicit: boolean };

/**
 * Pack I2 (tpl.areas in space): what a measure names.
 * - aire(ABCD): a flat polygon, its vertices in order (not crossed);
 * - vol(SABCD): a pyramid, apex first then its base (vol(ABCD): a tetrahedron);
 * - volpave(ABCDEFGH), volprisme(ABCDEF): base ABC(D) then the top in the same order;
 * - ang(BAC): the angle at A, in radians;
 * - round solids by their points: vcone(S;O;A) and acone(S;O;A) (apex, centre of the base, a point of its circle;
 *   the lateral area), secteur(S;O;A) (the development's angle, in degrees), vcyl(O;O';A), vboule(O;A) and aboule(O;A)
 *   (centre and a point of the sphere).
 */
export const SP_MEASURES = ['aire', 'volpave', 'volprisme', 'vol', 'ang', 'vcone', 'acone', 'secteur', 'vcyl', 'vboule', 'aboule'] as const;
export type SpMeasure = (typeof SP_MEASURES)[number];
const MEASURE_SIZE: Readonly<Record<SpMeasure, readonly [number, number]>> = {
  aire: [3, 8],
  volpave: [8, 8],
  volprisme: [6, 6],
  vol: [4, 9],
  ang: [3, 3],
  vcone: [3, 3],
  acone: [3, 3],
  secteur: [3, 3],
  vcyl: [3, 3],
  vboule: [2, 2],
  aboule: [2, 2],
};

type Tok =
  | { k: 'num'; v: number; text: string }
  | { k: 'vec'; name: string }
  | { k: 'coord'; axis: 0 | 1 | 2; point: string }
  | { k: 'letter'; name: string }
  | { k: 'caps'; run: string }
  | { k: 'fn'; fn: 'sqrt' | 'abs' | 'norm' | 'det' | 'col' | 'cos' | 'sin' }
  | { k: 'measure'; m: SpMeasure; pts: string[] }
  | { k: 'op'; v: '+' | '-' | '*' | '/' | '^' | '(' | ')' | ';' | ',' | '.' | '^^' };

/** The line in one spelling: the board's, the keyboard's, LaTeX's, the content's. */
export function spPlain(raw: string): string {
  let s = raw
    .normalize('NFC')
    .replace(/[\u2066-\u2069\u200E\u200F]/g, '')
    .replace(/−/g, '-')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/[’′]/g, "'")
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:overrightarrow|vec)\s*\{([^{}]*)\}/g, 'vec($1)')
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)')
    .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))')
    .replace(/\\times/g, '*')
    .replace(/\\cdot|·|⋅/g, '.')
    .replace(/\\wedge|∧|∧/g, '^^')
    .replace(/\\det|dét/g, 'det')
    .replace(/\\pi/g, 'π')
    .replace(/\\mathcal\s*\{A\}|𝒜/g, 'aire')
    .replace(/\\widehat\s*\{([^{}]*)\}/g, 'ang($1)')
    .replace(/\\(cos|sin)\b/g, '$1')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\lambda/g, 'λ')
    .replace(/→\s*([A-Za-z0-9']+)/g, 'vec($1)')
    .replace(/([xyz])_\{([A-Z][0-9']*)\}/g, '$1_$2')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\s+/g, '');
  s = s.replace(/‖([^‖]*)‖/g, 'norm($1)');
  s = s.replace(/√\(/g, 'sqrt(').replace(/√([0-9]+(?:[.,][0-9]+)?|[A-Z]{2}|[a-z])/g, 'sqrt($1)');
  return s;
}

const isLetter = (c: string, scope: SpaceScope): boolean =>
  (SPACE_LETTERS as readonly string[]).includes(c) &&
  (c === 'x' || c === 'y' || c === 'z' || (scope.known !== undefined && c in scope.known) || (scope.free ?? []).includes(c) || (scope.named !== undefined && c in scope.named));

function tokens(s: string, scope: SpaceScope): Tok[] | null {
  const out: Tok[] = [];
  const decimalComma = s.includes(';');
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const c = s[i]!;
    if (rest.startsWith('vec(')) {
      const end = s.indexOf(')', i + 4);
      if (end < 0) {
        return null;
      }
      out.push({ k: 'vec', name: s.slice(i + 4, end) });
      i = end + 1;
      continue;
    }
    if (rest.startsWith('^^')) {
      out.push({ k: 'op', v: '^^' });
      i += 2;
      continue;
    }
    const meas = /^(aire|volpave|volprisme|vol|ang|vcone|acone|secteur|vcyl|vboule|aboule)\(([^()]*)\)/.exec(rest);
    if (meas) {
      const m = meas[1] as SpMeasure;
      const pts = splitRun(meas[2]!.replace(/[;,]/g, ''), scope);
      const [lo, hi] = MEASURE_SIZE[m];
      if (!pts || pts.length < lo || pts.length > hi || new Set(pts).size !== pts.length) {
        return null;
      }
      out.push({ k: 'measure', m, pts });
      i += meas[0].length;
      continue;
    }
    if (rest.startsWith('π') || /^pi(?![a-z])/.test(rest)) {
      out.push({ k: 'num', v: Math.PI, text: 'pi' });
      i += rest.startsWith('π') ? 1 : 2;
      continue;
    }
    const fn = /^(sqrt|abs|norm|det|col|cos|sin)\(/.exec(rest);
    if (fn) {
      out.push({ k: 'fn', fn: fn[1] as 'sqrt' });
      out.push({ k: 'op', v: '(' });
      i += fn[0].length;
      continue;
    }
    const coord = /^([xyz])_([A-Z][0-9']*)/.exec(rest);
    if (coord) {
      const p = coord[2]!;
      if (!scope.names.includes(p)) {
        return null;
      }
      out.push({ k: 'coord', axis: 'xyz'.indexOf(coord[1]!) as 0, point: p });
      i += 2 + p.length;
      continue;
    }
    const num = (decimalComma ? /^[0-9]+(?:[.,][0-9]+)?/ : /^[0-9]+(?:\.[0-9]+)?/).exec(rest);
    if (num) {
      const text = num[0].replace(',', '.');
      out.push({ k: 'num', v: Number(text), text });
      i += num[0].length;
      continue;
    }
    // A named vector (u, n, n′ of a second plane) reads as the vector.
    const primed = /^[a-z]'*/.exec(rest);
    if (primed && scope.named !== undefined && Object.prototype.hasOwnProperty.call(scope.named, primed[0])) {
      out.push({ k: 'vec', name: primed[0] });
      i += primed[0].length;
      continue;
    }
    if (isLetter(c, scope)) {
      // A named vector written without its arrow (u, n) reads as the vector.
      out.push(scope.named !== undefined && c in scope.named && !'xyz'.includes(c) ? { k: 'vec', name: c } : { k: 'letter', name: c });
      i++;
      continue;
    }
    const caps = /^[A-Z][0-9']*(?:[A-Z][0-9']*)*/.exec(rest);
    if (caps) {
      out.push({ k: 'caps', run: caps[0] });
      i += caps[0].length;
      continue;
    }
    if ('+-*/^();,.'.includes(c)) {
      out.push({ k: 'op', v: c as '+' });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

const splitRun = (run: string, scope: SpaceScope): string[] | null => {
  const out: string[] = [];
  let i = 0;
  while (i < run.length) {
    const hit = scope.names.find(n => run.startsWith(n, i));
    if (hit === undefined) {
      return null;
    }
    out.push(hit);
    i += hit.length;
  }
  return out;
};

class Reader {
  private i = 0;
  constructor(
    private readonly toks: Tok[],
    private readonly scope: SpaceScope,
  ) {}
  done = (): boolean => this.i >= this.toks.length;
  private peek = (): Tok | undefined => this.toks[this.i];
  private isOp = (v: string): boolean => {
    const t = this.peek();
    return t !== undefined && t.k === 'op' && t.v === v;
  };
  private expect(v: string): void {
    if (!this.isOp(v)) {
      throw new EngineError(`space: ${v} expected`);
    }
    this.i++;
  }
  sum(): SpAst {
    let a = this.signed();
    for (;;) {
      if (this.isOp('+')) {
        this.i++;
        a = { t: 'add', a, b: this.signed() };
      } else if (this.isOp('-')) {
        this.i++;
        a = { t: 'sub', a, b: this.signed() };
      } else {
        return a;
      }
    }
  }
  private signed(): SpAst {
    if (this.isOp('-')) {
      this.i++;
      return { t: 'neg', a: this.signed() };
    }
    if (this.isOp('+')) {
      this.i++;
    }
    return this.product();
  }
  /** u · v and u ∧ v bind tighter than + and less than ×: «2u · v» is (2u)·v. */
  private product(): SpAst {
    let a = this.factor();
    for (;;) {
      if (this.isOp('.')) {
        this.i++;
        a = { t: 'dot', a, b: this.factor() };
      } else if (this.isOp('^^')) {
        this.i++;
        a = { t: 'cross', a, b: this.factor() };
      } else {
        return a;
      }
    }
  }
  private factor(): SpAst {
    let a = this.power();
    for (;;) {
      const t = this.peek();
      if (t === undefined) {
        return a;
      }
      if (t.k === 'op' && t.v === '*') {
        this.i++;
        a = { t: 'mul', a, b: this.power(), implicit: false };
      } else if (t.k === 'op' && t.v === '/') {
        this.i++;
        a = { t: 'div', a, b: this.power() };
      } else if (t.k !== 'op' || t.v === '(') {
        a = { t: 'mul', a, b: this.power(), implicit: true };
      } else {
        return a;
      }
    }
  }
  private power(): SpAst {
    const a = this.atom();
    if (this.isOp('^')) {
      this.i++;
      const raw = this.isOp('-') ? (this.i++, { t: 'neg' as const, a: this.atom() }) : this.atom();
      const b = raw.t === 'paren' ? raw.a : raw;
      return { t: 'pow', a, b };
    }
    return a;
  }
  /** «(a ; b ; c)» or «(a)» (the opening parenthesis is read). */
  private groupOrTriple(col: boolean): SpAst {
    const a = this.sum();
    if (this.isOp(';') || this.isOp(',')) {
      this.i++;
      const b = this.sum();
      if (!this.isOp(';') && !this.isOp(',')) {
        throw new EngineError('space: a triple has three numbers');
      }
      this.i++;
      const c = this.sum();
      this.expect(')');
      return { t: 'triple', c: [a, b, c], col };
    }
    this.expect(')');
    if (col) {
      throw new EngineError('space: a column has three components');
    }
    return { t: 'paren', a };
  }
  private labelTriple(head: SpAst): SpAst {
    const t = this.peek();
    if (t?.k === 'op' && t.v === '(') {
      const save = this.i;
      this.i++;
      try {
        const p = this.groupOrTriple(false);
        if (p.t === 'triple') {
          return { t: 'labelled', head, triple: p };
        }
      } catch {
        // not a triple: a product with a group
      }
      this.i = save;
    }
    if (t?.k === 'fn' && t.fn === 'col') {
      this.i += 2;
      return { t: 'labelled', head, triple: this.groupOrTriple(true) };
    }
    return head;
  }
  private atom(): SpAst {
    const t = this.peek();
    if (t === undefined) {
      throw new EngineError('space: the line ends too early');
    }
    this.i++;
    switch (t.k) {
      case 'num':
        return { t: 'num', v: t.v, text: t.text };
      case 'letter':
        return { t: 'letter', name: t.name };
      case 'coord':
        return { t: 'coord', axis: t.axis, point: t.point };
      case 'measure':
        return { t: 'measure', m: t.m, pts: t.pts };
      case 'vec': {
        let v: SpAst;
        if (t.name === '0') {
          v = { t: 'zero' };
        } else if (this.scope.named && Object.prototype.hasOwnProperty.call(this.scope.named, t.name)) {
          v = { t: 'named', name: t.name };
        } else {
          const pts = splitRun(t.name, this.scope);
          if (!pts || pts.length !== 2) {
            throw new EngineError(`space: ${t.name} is not a vector of the figure`);
          }
          v = { t: 'vec', from: pts[0]!, to: pts[1]! };
        }
        return this.labelTriple(v);
      }
      case 'caps': {
        const pts = splitRun(t.run, this.scope);
        if (!pts || pts.length === 0 || pts.length > 2) {
          throw new EngineError(`space: ${t.run} is not a point or a distance of the figure`);
        }
        if (pts.length === 2) {
          return { t: 'dist', a: pts[0]!, b: pts[1]! };
        }
        return this.labelTriple({ t: 'point', id: pts[0]! });
      }
      case 'fn': {
        this.expect('(');
        if (t.fn === 'col') {
          return this.groupOrTriple(true);
        }
        if (t.fn === 'det') {
          const a = this.sum();
          const sep = () => {
            if (!this.isOp(';') && !this.isOp(',')) {
              throw new EngineError('space: det has three vectors');
            }
            this.i++;
          };
          sep();
          const b = this.sum();
          sep();
          const c = this.sum();
          this.expect(')');
          return { t: 'det', a, b, c };
        }
        const a = this.sum();
        this.expect(')');
        return { t: 'fn', fn: t.fn, a };
      }
      case 'op':
        if (t.v === '(') {
          return this.groupOrTriple(false);
        }
        throw new EngineError(`space: ${t.v} out of place`);
    }
  }
}

/** One side, read; null when it does not read. */
export function readSpSide(text: string, scope: SpaceScope): SpAst | null {
  const s = spPlain(text);
  if (s === '') {
    return null;
  }
  const toks = tokens(s, scope);
  if (!toks || toks.length === 0) {
    return null;
  }
  try {
    const r = new Reader(toks, scope);
    const a = r.sum();
    return r.done() ? a : null;
  } catch {
    return null;
  }
}

/** The sides of «a = b = c», read; null when one does not read. */
export function readSpLine(raw: string, scope: SpaceScope): SpAst[] | null {
  const out: SpAst[] = [];
  for (const p of spPlain(raw).split('=')) {
    const a = readSpSide(p, scope);
    if (!a) {
      return null;
    }
    out.push(a);
  }
  return out;
}

/** The clauses of a line at the top level: «x = 1 + t ; y = −2 + t ; z = 2t» (outside parentheses). */
export function topClauses(raw: string): string[] {
  const s = spPlain(raw);
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  // «;» separates the clauses; «,» too when the line has no «;» (then «,» is no decimal comma).
  const seps = s.includes(';') ? ';' : ';,';
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    if (c === '(') {
      depth++;
    } else if (c === ')') {
      depth--;
    } else if (seps.includes(c) && depth === 0) {
      out.push(s.slice(start, i));
      start = i + 1;
    }
  }
  out.push(s.slice(start));
  return out.filter(x => x !== '');
}

// ---------------------------------------------------------------------------
// Values.

export type Trip = readonly [number, number, number];
/** A side's value: a number or a triple (a vector's components, a point's coordinates). */
export type SpVal = number | Trip;
export type SpEnv = Readonly<Record<string, number>>;

export const isTrip = (v: SpVal): v is Trip => typeof v !== 'number';

function coordsOf(id: string, scope: SpaceScope, env: SpEnv): Trip {
  if (id === scope.xyz) {
    const x = env.x;
    const y = env.y;
    const z = env.z;
    if (x === undefined || y === undefined || z === undefined) {
      throw new EngineError('space: x, y, z have no value here');
    }
    return [x, y, z];
  }
  const p = scope.coords.get(id);
  if (!p) {
    throw new EngineError(`space: no point ${id}`);
  }
  return p;
}

const sub3 = (p: Trip, q: Trip): Trip => [q[0] - p[0], q[1] - p[1], q[2] - p[2]];

function vecOf(from: string, to: string, scope: SpaceScope, env: SpEnv): Trip {
  return sub3(coordsOf(from, scope, env), coordsOf(to, scope, env));
}

function needMetric(scope: SpaceScope): void {
  if (!scope.metric) {
    throw new EngineError('space: lengths and products need an orthonormal repère');
  }
}

// Pack I2: areas, volumes, angles, round solids (from the points' coordinates).

const dotT = (u: Trip, v: Trip): number => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const crossT = (u: Trip, v: Trip): Trip => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const normT = (u: Trip): number => Math.hypot(u[0], u[1], u[2]);
const scaleT = (ps: readonly Trip[]): number => Math.max(1, ...ps.map(normT));

/** A flat polygon's normal times twice its area; throws when it is not flat or crossed. */
function polygonNormal(ps: readonly Trip[]): Trip {
  const o = ps[0]!;
  const parts: Trip[] = [];
  for (let i = 1; i + 1 < ps.length; i++) {
    parts.push(crossT(sub3(o, ps[i]!), sub3(o, ps[i + 1]!)));
  }
  const n = parts.reduce<Trip>((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]);
  const nn = normT(n);
  const tol = 1e-9 * scaleT(ps) ** 2;
  if (nn <= tol) {
    throw new EngineError('space: a polygon with no area');
  }
  for (const p of ps) {
    if (Math.abs(dotT(n, sub3(o, p))) / nn > 1e-9 * scaleT(ps)) {
      throw new EngineError('space: the polygon is not flat');
    }
  }
  if (parts.some(p => dotT(p, n) < -tol * nn)) {
    throw new EngineError('space: the polygon is crossed (its vertices are not in order)');
  }
  return n;
}

const areaOf = (ps: readonly Trip[]): number => normT(polygonNormal(ps)) / 2;
/** The distance from m to the plane of the polygon. */
const heightOver = (m: Trip, base: readonly Trip[]): number => {
  const n = polygonNormal(base);
  return Math.abs(dotT(n, sub3(base[0]!, m))) / normT(n);
};
/** A round solid's axis must be perpendicular to its radius. */
function rightAxis(axis: Trip, radius: Trip): void {
  if (Math.abs(dotT(axis, radius)) > 1e-9 * Math.max(1, normT(axis) * normT(radius))) {
    throw new EngineError('space: the axis of a cone or a cylinder must be perpendicular to its radius');
  }
}

export function measureOf(m: SpMeasure, ps: readonly Trip[]): number {
  const [a, b, c] = ps as [Trip, Trip, Trip];
  switch (m) {
    case 'aire':
      return areaOf(ps);
    case 'vol':
      return (areaOf(ps.slice(1)) * heightOver(a, ps.slice(1))) / 3;
    case 'volpave':
      return Math.abs(dotT(sub3(a, b), crossT(sub3(a, ps[3]!), sub3(a, ps[4]!))));
    case 'volprisme':
      return areaOf(ps.slice(0, 3)) * heightOver(ps[3]!, ps.slice(0, 3));
    case 'ang': {
      const u = sub3(b, a);
      const v = sub3(b, c);
      const k = normT(u) * normT(v);
      if (k === 0) {
        throw new EngineError('space: an angle needs three distinct points');
      }
      return Math.acos(Math.max(-1, Math.min(1, dotT(u, v) / k)));
    }
    case 'vcone':
    case 'acone':
    case 'secteur': {
      rightAxis(sub3(a, b), sub3(b, c));
      const r = normT(sub3(b, c));
      const h = normT(sub3(a, b));
      const g = normT(sub3(a, c));
      return m === 'vcone' ? (Math.PI * r * r * h) / 3 : m === 'acone' ? Math.PI * r * g : (360 * r) / g;
    }
    case 'vcyl': {
      rightAxis(sub3(a, b), sub3(a, c));
      const r = normT(sub3(a, c));
      return Math.PI * r * r * normT(sub3(a, b));
    }
    case 'vboule':
    case 'aboule': {
      const r = normT(sub3(a, b));
      return m === 'vboule' ? (4 / 3) * Math.PI * r ** 3 : 4 * Math.PI * r * r;
    }
  }
}

function evalIn(a: SpAst, scope: SpaceScope, env: SpEnv): SpVal {
  const num = (x: SpAst): number => {
    const v = evalIn(x, scope, env);
    if (isTrip(v)) {
      throw new EngineError('space: a triple where a number is expected');
    }
    return v;
  };
  const trip = (x: SpAst): Trip => {
    const v = evalIn(x, scope, env);
    if (!isTrip(v)) {
      throw new EngineError('space: a number where a triple is expected');
    }
    return v;
  };
  switch (a.t) {
    case 'num':
      return a.v;
    case 'letter': {
      const v = env[a.name];
      if (v === undefined) {
        throw new EngineError(`space: ${a.name} has no value here`);
      }
      return v;
    }
    case 'coord':
      return coordsOf(a.point, scope, env)[a.axis];
    case 'point':
      return coordsOf(a.id, scope, env);
    case 'dist': {
      needMetric(scope);
      const [dx, dy, dz] = vecOf(a.a, a.b, scope, env);
      return Math.hypot(dx, dy, dz);
    }
    case 'vec':
      return vecOf(a.from, a.to, scope, env);
    case 'named': {
      const n = scope.named?.[a.name];
      if (!n) {
        throw new EngineError(`space: no vector ${a.name}`);
      }
      return typeof n[0] === 'number' ? (n as Trip) : vecOf(n[0] as string, n[1] as string, scope, env);
    }
    case 'zero':
      return [0, 0, 0];
    case 'triple':
      return [num(a.c[0]), num(a.c[1]), num(a.c[2])];
    case 'labelled':
      return trip(a.triple);
    case 'paren':
      return evalIn(a.a, scope, env);
    case 'neg': {
      const v = evalIn(a.a, scope, env);
      return isTrip(v) ? [-v[0], -v[1], -v[2]] : -v;
    }
    case 'measure':
      needMetric(scope);
      return measureOf(a.m, a.pts.map(id => coordsOf(id, scope, env)));
    case 'fn': {
      if (a.fn === 'norm') {
        needMetric(scope);
        const v = trip(a.a);
        return Math.hypot(v[0], v[1], v[2]);
      }
      const v = num(a.a);
      if (a.fn === 'abs') {
        return Math.abs(v);
      }
      if (a.fn === 'cos' || a.fn === 'sin') {
        return a.fn === 'cos' ? Math.cos(v) : Math.sin(v);
      }
      if (v < -1e-12) {
        throw new EngineError('space: the root of a negative number');
      }
      return Math.sqrt(Math.max(0, v));
    }
    case 'det': {
      const u = trip(a.a);
      const v = trip(a.b);
      const w = trip(a.c);
      return u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0]);
    }
    case 'dot': {
      needMetric(scope);
      const u = trip(a.a);
      const v = trip(a.b);
      return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    }
    case 'cross': {
      needMetric(scope);
      const u = trip(a.a);
      const v = trip(a.b);
      return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    }
    case 'add':
    case 'sub': {
      const x = evalIn(a.a, scope, env);
      const y = evalIn(a.b, scope, env);
      const s = a.t === 'add' ? 1 : -1;
      if (isTrip(x) && isTrip(y)) {
        return [x[0] + s * y[0], x[1] + s * y[1], x[2] + s * y[2]];
      }
      if (!isTrip(x) && !isTrip(y)) {
        return x + s * y;
      }
      throw new EngineError('space: a number added to a triple');
    }
    case 'mul': {
      const x = evalIn(a.a, scope, env);
      const y = evalIn(a.b, scope, env);
      if (!isTrip(x) && !isTrip(y)) {
        return x * y;
      }
      if (!isTrip(x) && isTrip(y)) {
        return [x * y[0], x * y[1], x * y[2]];
      }
      if (isTrip(x) && !isTrip(y)) {
        return [x[0] * y, x[1] * y, x[2] * y];
      }
      throw new EngineError('space: × between two vectors (· or ∧ is meant)');
    }
    case 'div': {
      const x = evalIn(a.a, scope, env);
      const y = num(a.b);
      if (Math.abs(y) < 1e-12) {
        throw new EngineError('space: divided by 0');
      }
      return isTrip(x) ? [x[0] / y, x[1] / y, x[2] / y] : x / y;
    }
    case 'pow': {
      const x = num(a.a);
      const y = num(a.b);
      const r = x ** y;
      if (!Number.isFinite(r)) {
        throw new EngineError('space: a power with no value');
      }
      return r;
    }
  }
}

/** A side's value in an environment; null when it has none (a misuse, a root of a negative). */
export function spValue(a: SpAst, scope: SpaceScope, env: SpEnv = {}): SpVal | null {
  try {
    return evalIn(a, scope, env);
  } catch {
    return null;
  }
}

const close = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export function sameSpVal(a: SpVal | null, b: SpVal | null): boolean {
  if (a === null || b === null) {
    return false;
  }
  if (isTrip(a) && isTrip(b)) {
    return close(a[0], b[0]) && close(a[1], b[1]) && close(a[2], b[2]);
  }
  return !isTrip(a) && !isTrip(b) && close(a, b);
}

/** The letters a side uses (x, y, z through the xyz point too). */
export function lettersOf(a: SpAst, scope: SpaceScope, out = new Set<string>()): Set<string> {
  const own = (id: string) => {
    if (id === scope.xyz) {
      out.add('x').add('y').add('z');
    }
  };
  switch (a.t) {
    case 'letter':
      out.add(a.name);
      break;
    case 'coord':
      own(a.point);
      break;
    case 'point':
      own(a.id);
      break;
    case 'dist':
      own(a.a);
      own(a.b);
      break;
    case 'vec':
      own(a.from);
      own(a.to);
      break;
    case 'named': {
      const n = scope.named?.[a.name];
      if (n && typeof n[0] === 'string') {
        own(n[0] as string);
        own(n[1] as string);
      }
      break;
    }
    case 'num':
    case 'zero':
      break;
    case 'measure':
      a.pts.forEach(own);
      break;
    case 'triple':
      a.c.forEach(x => lettersOf(x, scope, out));
      break;
    case 'det':
      lettersOf(a.a, scope, out);
      lettersOf(a.b, scope, out);
      lettersOf(a.c, scope, out);
      break;
    case 'labelled':
      lettersOf(a.triple, scope, out);
      break;
    case 'neg':
    case 'paren':
    case 'fn':
      lettersOf(a.a, scope, out);
      break;
    default:
      lettersOf(a.a, scope, out);
      lettersOf(a.b, scope, out);
  }
  return out;
}

/** Fixed samples for the free letters (the same verdict every time). */
const SAMPLE_VALUES = [0.37, -1.21, 2.9, 0.43, -1.73, 2.11, 4.17, -3.59, -2.61, -0.77, 1.13, 5.03, -3.31, 3.29, 0.83, -4.47];

/** The environments to test a link in: the known letters at their values, the free ones sampled. */
export function envsOf(scope: SpaceScope, used: ReadonlySet<string> | null = null): SpEnv[] {
  const known = scope.known ?? {};
  const free = (scope.free ?? []).filter(f => used === null || used.has(f));
  if (free.length === 0) {
    return [{ ...known }];
  }
  const out: SpEnv[] = [];
  for (let k = 0; k < 9; k++) {
    const e: Record<string, number> = { ...known };
    free.forEach((f, j) => {
      e[f] = SAMPLE_VALUES[(k * 3 + j * 5) % SAMPLE_VALUES.length]! + 0.17 * j;
    });
    out.push(e);
  }
  return out;
}

/**
 * A link «a = b» of a value line: 'yes' when both sides agree at the true
 * values of the unknowns, for every sample of the free letters; 'no' when
 * they disagree; 'unknown' when a side has no value.
 */
export function spLinkHolds(a: SpAst, b: SpAst, scope: SpaceScope): 'yes' | 'no' | 'unknown' {
  const used = lettersOf(b, scope, lettersOf(a, scope));
  const envs = envsOf(scope, used);
  let unknown = false;
  for (const env of envs) {
    const va = spValue(a, scope, env);
    const vb = spValue(b, scope, env);
    if (va === null || vb === null) {
      unknown = true;
      continue;
    }
    if (!sameSpVal(va, vb)) {
      return 'no';
    }
  }
  return unknown ? 'unknown' : 'yes';
}

// ---------------------------------------------------------------------------
// Equations in free letters: planes and spheres, as sets of points.

/** f − g as numbers at the samples (null where a side has no value). */
function diffAt(a: SpAst, b: SpAst, scope: SpaceScope, envs: readonly SpEnv[]): (number | null)[] {
  return envs.map(env => {
    const x = spValue(a, scope, env);
    const y = spValue(b, scope, env);
    return x === null || y === null || isTrip(x) || isTrip(y) ? null : x - y;
  });
}

/** Samples of the free point (x, y, z), with the other free letters (m) fixed per group. */
function setEnvs(scope: SpaceScope): SpEnv[][] {
  const known = scope.known ?? {};
  const params = (scope.free ?? []).filter(f => !'xyz'.includes(f));
  const groups: SpEnv[][] = [];
  const nGroups = params.length === 0 ? 1 : 4;
  for (let g = 0; g < nGroups; g++) {
    const base: Record<string, number> = { ...known };
    params.forEach((p, j) => {
      base[p] = SAMPLE_VALUES[(g * 7 + j * 3 + 2) % SAMPLE_VALUES.length]! + 0.11 * j;
    });
    const envs: SpEnv[] = [];
    for (let k = 0; k < 10; k++) {
      envs.push({
        ...base,
        x: SAMPLE_VALUES[k % 16]!,
        y: SAMPLE_VALUES[(k * 5 + 3) % 16]!,
        z: SAMPLE_VALUES[(k * 7 + 6) % 16]!,
      });
    }
    groups.push(envs);
  }
  return groups;
}

/**
 * Two equations «a = b» and «c = d» in x, y, z have the same points: a − b =
 * k(c − d) with one k ≠ 0 at every sample (for each value of a parameter m,
 * its own k).
 */
export function sameSpEquation(a: SpAst, b: SpAst, c: SpAst, d: SpAst, scope: SpaceScope): boolean {
  for (const envs of setEnvs(scope)) {
    const f = diffAt(a, b, scope, envs);
    const g = diffAt(c, d, scope, envs);
    if (f.some(v => v === null) || g.some(v => v === null)) {
      return false;
    }
    const fs = f as number[];
    const gs = g as number[];
    const scale = Math.max(1, ...gs.map(Math.abs), ...fs.map(Math.abs));
    const j = gs.findIndex(v => Math.abs(v) > 1e-9 * scale);
    if (j < 0) {
      return false;
    }
    const k = fs[j]! / gs[j]!;
    if (Math.abs(k) < 1e-12) {
      return false;
    }
    if (!fs.every((v, i) => Math.abs(v - k * gs[i]!) <= 1e-8 * scale * Math.max(1, Math.abs(k)))) {
      return false;
    }
  }
  return true;
}

/** a = b for every sample of x, y, z (and the parameters). */
export function spIdentity(a: SpAst, b: SpAst, scope: SpaceScope): boolean {
  return setEnvs(scope).every(envs => envs.every(env => sameSpVal(spValue(a, scope, env), spValue(b, scope, env))));
}

/** The coefficients (a, b, c, d) of an affine function of x, y, z (null: not affine), at fixed other letters. */
export function affineCoefs(f: (e: SpEnv) => number | null, base: SpEnv): readonly [number, number, number, number] | null {
  const at = (x: number, y: number, z: number) => f({ ...base, x, y, z });
  const o = at(0, 0, 0);
  const ax = at(1, 0, 0);
  const ay = at(0, 1, 0);
  const az = at(0, 0, 1);
  if (o === null || ax === null || ay === null || az === null) {
    return null;
  }
  const co = [ax - o, ay - o, az - o, o] as const;
  for (const [x, y, z] of [
    [2.3, -1.7, 0.9],
    [-3.1, 0.6, 2.2],
    [1.4, 2.8, -2.5],
  ] as const) {
    const v = at(x, y, z);
    const w = co[0] * x + co[1] * y + co[2] * z + co[3];
    if (v === null || Math.abs(v - w) > 1e-8 * Math.max(1, Math.abs(v))) {
      return null;
    }
  }
  return co;
}

// ---------------------------------------------------------------------------
// The written form.

/** A side with no figure in it, in the safe parser's syntax; null when it has a point, a vector or a letter. */
export function spNumberText(a: SpAst): string | null {
  switch (a.t) {
    case 'num':
      return a.text;
    case 'paren': {
      const s = spNumberText(a.a);
      return s === null ? null : `(${s})`;
    }
    case 'neg': {
      const s = spNumberText(a.a);
      return s === null ? null : `-${s}`;
    }
    case 'fn': {
      if (a.fn === 'norm') {
        return null;
      }
      const s = spNumberText(a.a);
      return s === null ? null : `${a.fn}(${s})`;
    }
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow': {
      const x = spNumberText(a.a);
      const y = spNumberText(a.b);
      const op = a.t === 'add' ? '+' : a.t === 'sub' ? '-' : a.t === 'mul' ? '*' : a.t === 'div' ? '/' : '^';
      return x === null || y === null ? null : `${x}${op}${y}`;
    }
    default:
      return null;
  }
}

/** Two number sides written the same (2√5 and 2*sqrt(5); not 4 and 2 + 2). */
export function sameSpNumberForm(a: SpAst, b: SpAst): boolean {
  const x = spNumberText(a);
  const y = spNumberText(b);
  if (x === null || y === null) {
    return false;
  }
  const p = parseExpression(x, { variables: [] });
  const q = parseExpression(y, { variables: [] });
  return p.ok && q.ok && sameForm(p.ast, q.ast);
}

/** The triple a side shows (a triple, a column, G(1 ; 1 ; 1), →AB(1 ; 2 ; 3)); null otherwise. */
export function shownTriple(a: SpAst): readonly [SpAst, SpAst, SpAst] | null {
  if (a.t === 'triple') {
    return a.c;
  }
  if (a.t === 'labelled' && a.triple.t === 'triple') {
    return a.triple.c;
  }
  return null;
}

/** Is `end` written as the final form `goal` (a triple component by component, or a number)? */
export function sameSpFinalForm(end: SpAst, goal: SpAst): boolean {
  const g = shownTriple(goal);
  if (g) {
    const e = shownTriple(end);
    return e !== null && e.every((x, i) => sameSpNumberForm(x, g[i]!));
  }
  const gv = vectorCombo(goal);
  if (gv) {
    const ev = vectorCombo(end);
    return ev !== null && ev.size === gv.size && [...gv].every(([k, c]) => {
      const d = ev.get(k);
      return d !== undefined && Math.abs(c - d) <= 1e-12 * Math.max(1, Math.abs(c));
    });
  }
  return sameSpNumberForm(end, goal);
}

/**
 * A sum of vectors with number coefficients, by vector («→AB − →AD + →AE»,
 * «2→AB + ½→AC»): each vector once, in any order; null when it is not one.
 */
export function vectorCombo(a: SpAst): Map<string, number> | null {
  const out = new Map<string, number>();
  const coef = (x: SpAst): number | null => {
    const t = spNumberText(x);
    if (t === null) {
      return null;
    }
    const p = parseExpression(t, { variables: [] });
    if (!p.ok) {
      return null;
    }
    const v = spValue(x, { coords: new Map(), names: [], metric: true });
    return v === null || isTrip(v) ? null : v;
  };
  const term = (x: SpAst, sign: number): boolean => {
    if (x.t === 'paren') {
      return term(x.a, sign);
    }
    if (x.t === 'neg') {
      return term(x.a, -sign);
    }
    if (x.t === 'add' || x.t === 'sub') {
      return term(x.a, sign) && term(x.b, x.t === 'add' ? sign : -sign);
    }
    // ½(→AB + →AD + →AE): the number times a sum in parentheses.
    if (x.t === 'mul' && x.b.t === 'paren') {
      const c = coef(x.a);
      return c !== null && term(x.b.a, sign * c);
    }
    let k = 1;
    let v: SpAst = x;
    if (x.t === 'mul') {
      const c = coef(x.a);
      if (c === null) {
        return false;
      }
      k = c;
      v = x.b;
    } else if (x.t === 'div') {
      const c = coef(x.b);
      if (c === null || c === 0) {
        return false;
      }
      k = 1 / c;
      v = x.a;
    }
    if (v.t !== 'vec' && v.t !== 'named') {
      return false;
    }
    const key = spCanon(v);
    if (out.has(key)) {
      return false;
    }
    out.set(key, sign * k);
    return true;
  };
  return term(a, 1) && out.size > 0 ? out : null;
}

export const spHeadOf = (a: SpAst): SpAst => (a.t === 'labelled' ? a.head : a);

export function spCanon(a: SpAst): string {
  switch (a.t) {
    case 'num':
      return String(a.v);
    case 'letter':
      return a.name;
    case 'coord':
      return `${'xyz'[a.axis]}_${a.point}`;
    case 'point':
      return a.id;
    case 'dist':
      return [a.a, a.b].sort().join('');
    case 'vec':
      return `vec(${a.from}${a.to})`;
    case 'named':
      return `vec(${a.name})`;
    case 'zero':
      return 'vec(0)';
    case 'triple':
      return `(${a.c.map(spCanon).join(';')})`;
    case 'labelled':
      return `${spCanon(a.head)}${spCanon(a.triple)}`;
    case 'paren':
      return spCanon(a.a);
    case 'neg':
      return `-(${spCanon(a.a)})`;
    case 'fn':
      return `${a.fn}(${spCanon(a.a)})`;
    case 'det':
      return `det(${spCanon(a.a)};${spCanon(a.b)};${spCanon(a.c)})`;
    case 'measure':
      return `${a.m}(${a.pts.join('')})`;
    default:
      return `(${spCanon(a.a)}${a.t}${spCanon(a.b)})`;
  }
}

/** The same quantity written the same way (G and G, →AB and →AB, AB and BA, u ∧ v and u ∧ v). */
export const spSameName = (a: SpAst, b: SpAst): boolean => spCanon(spHeadOf(a)) === spCanon(spHeadOf(b));

// The forms of an equation's final line.

type Term = { kind: string; ok: boolean };
const isCoef = (a: SpAst): boolean => spNumberText(a) !== null;
const PARAMS_OK = (a: SpAst, letters: readonly string[]): boolean =>
  isCoef(a) || (a.t === 'letter' && letters.includes(a.name)) || ((a.t === 'add' || a.t === 'sub' || a.t === 'mul' || a.t === 'div') && PARAMS_OK(a.a, letters) && PARAMS_OK(a.b, letters)) || ((a.t === 'neg' || a.t === 'paren') && PARAMS_OK(a.a, letters));

function termOf(a: SpAst, params: readonly string[]): Term {
  const unit = (x: SpAst): string | null => {
    if (x.t === 'letter' && 'xyz'.includes(x.name)) {
      return x.name;
    }
    if (x.t === 'pow' && x.a.t === 'letter' && 'xyz'.includes(x.a.name) && x.b.t === 'num' && x.b.v === 2) {
      return `${x.a.name}2`;
    }
    return null;
  };
  const coef = (x: SpAst) => PARAMS_OK(x, params);
  if (coef(a)) {
    return { kind: 'c', ok: true };
  }
  const u = unit(a);
  if (u) {
    return { kind: u, ok: true };
  }
  if (a.t === 'neg') {
    return termOf(a.a, params);
  }
  if (a.t === 'mul') {
    const ua = unit(a.b);
    if (ua && coef(a.a)) {
      return { kind: ua, ok: true };
    }
    const ub = unit(a.a);
    if (ub && coef(a.b)) {
      return { kind: ub, ok: true };
    }
  }
  if (a.t === 'div') {
    const t = termOf(a.a, params);
    if (t.kind !== 'c' && t.ok && coef(a.b)) {
      return t;
    }
  }
  return { kind: 'c', ok: false };
}

function termsOf(a: SpAst): SpAst[] {
  if (a.t === 'add' || a.t === 'sub') {
    return [...termsOf(a.a), ...termsOf(a.b)];
  }
  return [a];
}

function expandedIn(a: SpAst, kinds: readonly string[], params: readonly string[]): boolean {
  const seen = new Set<string>();
  for (const t of termsOf(a).map(x => termOf(x, params))) {
    if (!t.ok || !kinds.includes(t.kind) || seen.has(t.kind)) {
      return false;
    }
    seen.add(t.kind);
  }
  return [...seen].some(k => k !== 'c');
}

const isZeroNum = (a: SpAst): boolean => a.t === 'num' && a.v === 0;

/** (x − a)² or x² (and y, z). */
function centredSquare(a: SpAst, params: readonly string[]): string | null {
  if (a.t !== 'pow' || a.b.t !== 'num' || a.b.v !== 2) {
    return null;
  }
  const base = a.a.t === 'paren' ? a.a.a : a.a;
  if (base.t === 'letter' && 'xyz'.includes(base.name)) {
    return base.name;
  }
  if ((base.t === 'add' || base.t === 'sub') && base.a.t === 'letter' && 'xyz'.includes(base.a.name) && PARAMS_OK(base.b, params)) {
    return base.a.name;
  }
  return null;
}

export type SpaceEquationForm = 'plane' | 'sphere_centre' | 'sphere_expanded' | 'sphere';

/** Is «a = b» written in the final form the step asks for? (params: the family's letters, allowed in coefficients). */
export function spEquationForm(a: SpAst, b: SpAst, form: SpaceEquationForm, params: readonly string[] = []): boolean {
  const sides: [SpAst, SpAst][] = [
    [a, b],
    [b, a],
  ];
  const plane = sides.some(([l, r]) => isZeroNum(r) && expandedIn(l, ['x', 'y', 'z', 'c'], params));
  const expanded = sides.some(
    ([l, r]) =>
      isZeroNum(r) &&
      expandedIn(l, ['x2', 'y2', 'z2', 'x', 'y', 'z', 'c'], params) &&
      ['x2', 'y2', 'z2'].every(k => termsOf(l).some(t => termOf(t, params).kind === k)),
  );
  const centre = sides.some(([l, r]) => {
    if (!PARAMS_OK(r, params)) {
      return false;
    }
    const ts = termsOf(l);
    if (ts.length !== 3 || l.t !== 'add' || (l.a.t !== 'add')) {
      return false;
    }
    const ks = ts.map(t => centredSquare(t, params));
    return ks.every(k => k !== null) && new Set(ks).size === 3;
  });
  switch (form) {
    case 'plane':
      return plane;
    case 'sphere_centre':
      return centre;
    case 'sphere_expanded':
      return expanded;
    case 'sphere':
      return centre || expanded;
  }
}

// ---------------------------------------------------------------------------
// Named slips (PACK_I_PLAN.md (b)): what a wrong link «a = b» is.

/** The engine's slips (spSlip) and the plane line's (spaceLine.ts: the right normal, the wrong d). */
export const SPACE_SLIPS = [
  'sp_order',
  'sp_cross_sign',
  'sp_cross_order',
  'sp_mid_half',
  'sp_no_root',
  'sp_plane_d',
  // Pack I2: areas and volumes (the last two are also a step's known wrong forms).
  'sp_vol_tiers',
  'sp_rayon_diametre',
  'sp_g_hauteur',
  'sp_k_puissance',
] as const;
export type SpaceSlip = (typeof SPACE_SLIPS)[number];

const unparen = (a: SpAst): SpAst => (a.t === 'paren' ? unparen(a.a) : a);

/** The slip a false link «a = b» is, when one of the named slips explains it; null otherwise. */
export function spSlip(a: SpAst, b: SpAst, scope: SpaceScope): SpaceSlip | null {
  const env = envsOf(scope)[0]!;
  const va = spValue(a, scope, env);
  const vb = spValue(b, scope, env);
  if (va === null || vb === null) {
    return null;
  }
  const head = unparen(spHeadOf(a));
  if (isTrip(va) && isTrip(vb)) {
    if (va.every(v => close(v, 0))) {
      return null;
    }
    if (head.t === 'cross') {
      if (sameSpVal(vb, [-va[0], -va[1], -va[2]])) {
        return 'sp_cross_order';
      }
      if (!close(va[1], 0) && sameSpVal(vb, [va[0], -va[1], va[2]])) {
        return 'sp_cross_sign';
      }
      return null;
    }
    if (head.t === 'point') {
      return sameSpVal(vb, [2 * va[0], 2 * va[1], 2 * va[2]]) ? 'sp_mid_half' : null;
    }
    const turned = [0, 1, 2].filter(i => !close(va[i]!, 0) && close(vb[i]!, -va[i]!)).length;
    const kept = [0, 1, 2].filter(i => close(vb[i]!, va[i]!)).length;
    if (turned > 0 && turned + kept === 3) {
      return 'sp_order';
    }
    return null;
  }
  if (isTrip(va) || isTrip(vb)) {
    return null;
  }
  const isLength = head.t === 'dist' || (head.t === 'fn' && (head.fn === 'sqrt' || head.fn === 'norm'));
  if (isLength && va > 0 && !close(va, 1) && close(vb, va * va)) {
    return 'sp_no_root';
  }
  if (head.t === 'coord' && !close(va, 0) && close(vb, 2 * va)) {
    return 'sp_mid_half';
  }
  return head.t === 'measure' ? measureSlip(head, va, vb, scope) : null;
}

/**
 * Pack I2: a volume or an area of the solid, written wrong in a known way:
 * the 1/3 of a pyramid or a cone forgotten; the diameter used as the radius
 * (or the reverse); the slant height g of a cone used as its height h (or
 * the reverse, in its lateral area). Only for a value that is not 0.
 */
function measureSlip(head: Extract<SpAst, { t: 'measure' }>, va: number, vb: number, scope: SpaceScope): SpaceSlip | null {
  if (close(va, 0)) {
    return null;
  }
  const r = vb / va;
  const is = (k: number) => close(r, k);
  const m = head.m;
  if ((m === 'vol' || m === 'vcone') && is(3)) {
    return 'sp_vol_tiers';
  }
  if (((m === 'vcone' || m === 'vcyl' || m === 'aboule') && (is(4) || is(1 / 4))) || (m === 'vboule' && (is(8) || is(1 / 8))) || (m === 'acone' && (is(2) || is(1 / 2)))) {
    return 'sp_rayon_diametre';
  }
  if (m === 'vcone' || m === 'acone') {
    const [S, O, A] = head.pts.map(id => scope.coords.get(id));
    if (S && O && A) {
      const h = normT(sub3(S, O));
      const g = normT(sub3(S, A));
      if (!close(g, h) && is(m === 'vcone' ? g / h : h / g)) {
        return 'sp_g_hauteur';
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// LaTeX: his own writing, never recomputed.

const numLatex = (t: string): string => t.replace('.', '{,}');

function measureLatex(m: SpMeasure, pts: readonly string[]): string {
  const run = pts.join('');
  switch (m) {
    case 'aire':
      return `\\mathcal{A}_{${run}}`;
    case 'ang':
      return `\\widehat{${run}}`;
    case 'vol':
    case 'volpave':
    case 'volprisme':
      return `\\mathcal{V}_{${run}}`;
    default:
      return `\\mathrm{${m}}(${pts.join(',')})`;
  }
}

export function spLatex(a: SpAst): string {
  switch (a.t) {
    case 'num':
      return a.text === 'pi' ? '\\pi ' : numLatex(a.text);
    case 'letter':
      return a.name;
    case 'coord':
      return `${'xyz'[a.axis]}_{${a.point}}`;
    case 'point':
      return a.id;
    case 'dist':
      return `${a.a}${a.b}`;
    case 'measure':
      return measureLatex(a.m, a.pts);
    case 'vec':
      return `\\overrightarrow{${a.from}${a.to}}`;
    case 'named':
      return `\\overrightarrow{${a.name}}`;
    case 'zero':
      return '\\overrightarrow{0}';
    case 'triple':
      return a.col
        ? `\\begin{pmatrix}${a.c.map(spLatex).join('\\\\')}\\end{pmatrix}`
        : `\\left(${a.c.map(spLatex).join('\\,;\\,')}\\right)`;
    case 'labelled':
      return `${spLatex(a.head)}${spLatex(a.triple)}`;
    case 'paren':
      return `\\left(${spLatex(a.a)}\\right)`;
    case 'neg':
      return `-${spLatex(a.a)}`;
    case 'fn':
      if (a.fn === 'cos' || a.fn === 'sin') {
        return `\\${a.fn}\\left(${spLatex(a.a)}\\right)`;
      }
      return a.fn === 'sqrt' ? `\\sqrt{${spLatex(a.a)}}` : a.fn === 'abs' ? `\\left|${spLatex(a.a)}\\right|` : `\\left\\|${spLatex(a.a)}\\right\\|`;
    case 'det':
      return `\\det\\left(${spLatex(a.a)}\\,,\\,${spLatex(a.b)}\\,,\\,${spLatex(a.c)}\\right)`;
    case 'dot':
      return `${spLatex(a.a)} \\cdot ${spLatex(a.b)}`;
    case 'cross':
      return `${spLatex(a.a)} \\wedge ${spLatex(a.b)}`;
    case 'add':
      return `${spLatex(a.a)} + ${spLatex(a.b)}`;
    case 'sub':
      return `${spLatex(a.a)} - ${spLatex(a.b)}`;
    case 'mul':
      return a.implicit ? `${spLatex(a.a)}${spLatex(a.b)}` : `${spLatex(a.a)} \\times ${spLatex(a.b)}`;
    case 'div':
      return `\\frac{${spLatex(a.a.t === 'paren' ? a.a.a : a.a)}}{${spLatex(a.b.t === 'paren' ? a.b.a : a.b)}}`;
    case 'pow':
      return `${spLatex(a.a)}^{${spLatex(a.b)}}`;
  }
}
