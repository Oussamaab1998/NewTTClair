/**
 * engine.repere (pack V, slice V2 «Dans un repère»: docs/content/PACK_V_PLAN.md
 * (b)): lines about points with coordinates, read and computed exactly as the
 * paper writes them, never eval.
 *
 * What a side may be:
 * - a number: 4, −2, 2√5, (−2 + 4)/2, √(4² + 2²);
 * - a point's coordinate x_A, y_A (as the content or the AI writes it);
 * - a distance AB (two points of the figure, in an orthonormal frame);
 * - a vector →AB (`vec(AB)`), a named vector →u, →0;
 * - a pair: the components as a column `col(4;2)` (the pad's column key,
 *   owner's default, D128 note of 2026-12-14), or a row (4 ; 2) / (4, 2);
 * - a point with its coordinates K(1 ; 0), a vector with its components
 *   →AB(4 ; 2) (the paper's notation): the pair, labelled;
 * - det(→u, →v), ‖→u‖;
 * - the letters x and y: either a point's unknown coordinates («On note
 *   D(x ; y)»: `unknown`), or a free point M(x ; y) of an equation (`free`).
 *
 * Two sides are compared by value (the figure's points have fixed
 * coordinates). With an unknown point, a link between two sides that both
 * depend on it must hold for every (x ; y) (an identity: «→AD = (x + 2 ;
 * y − 1)»); a link with one constant side is an equation and must hold at
 * the point («x + 2 = 2»). An equation in a free point is compared as a set of
 * points: two equations are the same when one is k times the other.
 */
import { parseExpression, sameForm } from './expression';
import { EngineError } from './rational';
import type { NamedVectors } from './vectors';

// ---------------------------------------------------------------------------
// The scope: the frame's points.

export interface RepScope {
  /** The points and their coordinates (the figure's single position). */
  coords: ReadonlyMap<string, readonly [number, number]>;
  /** The point names, longest first (for «AB», «A'B»). */
  names: readonly string[];
  /** The vectors the exercise names (u→ = →AB). */
  named?: NamedVectors;
  /** «On note D(x ; y)»: x and y are this point's coordinates. */
  unknown?: string;
  /** An equation step: x and y are free; this point (M) is (x ; y). */
  free?: string;
  /**
   * The point where two lines meet (with `unknown`): an equation in x and y
   * holds when it is linear and true at the point (a consequence of the two
   * lines' equations: «y = 3x − 3», «x − 2(3x − 3) + 4 = 0»).
   */
  meet?: boolean;
}

export function repScope(
  coords: ReadonlyMap<string, readonly [number, number]>,
  more: { named?: NamedVectors; unknown?: string; free?: string; meet?: boolean } = {},
): RepScope {
  const names = [...coords.keys()].sort((a, b) => b.length - a.length);
  return { coords, names, ...more };
}

// ---------------------------------------------------------------------------
// The reader.

export type RepAst =
  | { t: 'num'; v: number; text: string }
  | { t: 'var'; name: 'x' | 'y' }
  | { t: 'coord'; axis: 'x' | 'y'; point: string }
  | { t: 'point'; id: string }
  | { t: 'dist'; a: string; b: string }
  | { t: 'vec'; from: string; to: string }
  | { t: 'named'; name: string }
  | { t: 'zero' }
  | { t: 'pair'; a: RepAst; b: RepAst; col: boolean }
  /** K(1 ; 0), →AB(4 ; 2): a point or a vector with its pair. */
  | { t: 'labelled'; head: RepAst; pair: RepAst }
  | { t: 'neg'; a: RepAst }
  | { t: 'paren'; a: RepAst }
  | { t: 'fn'; fn: 'sqrt' | 'abs' | 'norm'; a: RepAst }
  | { t: 'det'; a: RepAst; b: RepAst }
  | { t: 'add' | 'sub' | 'div' | 'pow'; a: RepAst; b: RepAst }
  | { t: 'mul'; a: RepAst; b: RepAst; implicit: boolean };

type Tok =
  | { k: 'num'; v: number; text: string }
  | { k: 'vec'; name: string }
  | { k: 'coord'; axis: 'x' | 'y'; point: string }
  | { k: 'var'; name: 'x' | 'y' }
  | { k: 'caps'; run: string }
  | { k: 'fn'; fn: 'sqrt' | 'abs' | 'norm' | 'det' | 'col' }
  | { k: 'op'; v: '+' | '-' | '*' | '/' | '^' | '(' | ')' | ';' | ',' };

/** The line in one spelling: the board's, the keyboard's, LaTeX's, the content's. */
export function repPlain(raw: string): string {
  let s = raw
    .normalize('NFC')
    .replace(/[\u2066-\u2069\u200E\u200F]/g, '')
    .replace(/−/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[’′]/g, "'")
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:overrightarrow|vec)\s*\{([^{}]*)\}/g, 'vec($1)')
    .replace(/\\binom\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, 'col($1;$2)')
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)')
    .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))')
    .replace(/\\times|\\cdot/g, '*')
    .replace(/\\det|dét/g, 'det')
    .replace(/→\s*([A-Za-z0-9']+)/g, 'vec($1)')
    .replace(/([xy])_\{([A-Z][0-9']*)\}/g, '$1_$2')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\s+/g, '');
  // ‖u‖ as norm(u).
  s = s.replace(/‖([^‖]*)‖/g, 'norm($1)');
  // √20, √(…): the root of what follows.
  s = s.replace(/√\(/g, 'sqrt(').replace(/√([0-9]+(?:[.,][0-9]+)?|[A-Z]{2})/g, 'sqrt($1)');
  return s;
}

/** The decimal comma: a comma between digits reads as one when the pair separator is «;». */
function tokens(s: string, scope: RepScope): Tok[] | null {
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
    const fn = /^(sqrt|abs|norm|det|col)\(/.exec(rest);
    if (fn) {
      out.push({ k: 'fn', fn: fn[1] as 'sqrt' });
      out.push({ k: 'op', v: '(' });
      i += fn[0].length;
      continue;
    }
    const coord = /^([xy])_([A-Z][0-9']*)/.exec(rest);
    if (coord) {
      const p = coord[2]!;
      if (!scope.names.includes(p)) {
        return null;
      }
      out.push({ k: 'coord', axis: coord[1] as 'x', point: p });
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
    if (c === 'x' || c === 'y') {
      out.push({ k: 'var', name: c });
      i++;
      continue;
    }
    const caps = /^[A-Z][0-9']*(?:[A-Z][0-9']*)*/.exec(rest);
    if (caps) {
      out.push({ k: 'caps', run: caps[0] });
      i += caps[0].length;
      continue;
    }
    if ('+-*/^();,'.includes(c)) {
      out.push({ k: 'op', v: c as '+' });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

const splitRun = (run: string, scope: RepScope): string[] | null => {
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
    private readonly scope: RepScope,
  ) {}
  done = (): boolean => this.i >= this.toks.length;
  private peek = (): Tok | undefined => this.toks[this.i];
  private isOp = (v: string): boolean => {
    const t = this.peek();
    return t !== undefined && t.k === 'op' && t.v === v;
  };
  private expect(v: string): void {
    if (!this.isOp(v)) {
      throw new EngineError(`repere: ${v} expected`);
    }
    this.i++;
  }
  sum(): RepAst {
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
  private signed(): RepAst {
    if (this.isOp('-')) {
      this.i++;
      return { t: 'neg', a: this.signed() };
    }
    if (this.isOp('+')) {
      this.i++;
    }
    return this.product();
  }
  private product(): RepAst {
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
  private power(): RepAst {
    const a = this.atom();
    if (this.isOp('^')) {
      this.i++;
      const raw = this.isOp('-') ? (this.i++, { t: 'neg' as const, a: this.atom() }) : this.atom();
      // The pad writes x^(2): the exponent's parentheses are not a group.
      const b = raw.t === 'paren' ? raw.a : raw;
      return { t: 'pow', a, b };
    }
    return a;
  }
  /** «(a ; b)» or «(a)»: a pair or a group (the opening parenthesis is read). */
  private groupOrPair(col: boolean): RepAst {
    const a = this.sum();
    if (this.isOp(';') || this.isOp(',')) {
      this.i++;
      const b = this.sum();
      this.expect(')');
      return { t: 'pair', a, b, col };
    }
    this.expect(')');
    if (col) {
      throw new EngineError('repere: a column has two components');
    }
    return { t: 'paren', a };
  }
  /** A pair right after a point or a vector: K(1 ; 0), →AB(4 ; 2), →AB col(4;2). */
  private labelPair(head: RepAst): RepAst {
    const t = this.peek();
    if (t?.k === 'op' && t.v === '(') {
      const save = this.i;
      this.i++;
      const p = this.groupOrPair(false);
      if (p.t === 'pair') {
        return { t: 'labelled', head, pair: p };
      }
      this.i = save;
    }
    if (t?.k === 'fn' && t.fn === 'col') {
      this.i += 2;
      return { t: 'labelled', head, pair: this.groupOrPair(true) };
    }
    return head;
  }
  private atom(): RepAst {
    const t = this.peek();
    if (t === undefined) {
      throw new EngineError('repere: the line ends too early');
    }
    this.i++;
    switch (t.k) {
      case 'num':
        return { t: 'num', v: t.v, text: t.text };
      case 'var':
        return { t: 'var', name: t.name };
      case 'coord':
        return { t: 'coord', axis: t.axis, point: t.point };
      case 'vec': {
        let v: RepAst;
        if (t.name === '0') {
          v = { t: 'zero' };
        } else if (this.scope.named && Object.prototype.hasOwnProperty.call(this.scope.named, t.name)) {
          v = { t: 'named', name: t.name };
        } else {
          const pts = splitRun(t.name, this.scope);
          if (!pts || pts.length !== 2) {
            throw new EngineError(`repere: ${t.name} is not a vector of the figure`);
          }
          v = { t: 'vec', from: pts[0]!, to: pts[1]! };
        }
        return this.labelPair(v);
      }
      case 'caps': {
        const pts = splitRun(t.run, this.scope);
        if (!pts || pts.length === 0 || pts.length > 2) {
          throw new EngineError(`repere: ${t.run} is not a point or a distance of the figure`);
        }
        if (pts.length === 2) {
          return { t: 'dist', a: pts[0]!, b: pts[1]! };
        }
        return this.labelPair({ t: 'point', id: pts[0]! });
      }
      case 'fn': {
        this.expect('(');
        if (t.fn === 'col') {
          return this.groupOrPair(true);
        }
        if (t.fn === 'det') {
          const a = this.sum();
          if (!this.isOp(';') && !this.isOp(',')) {
            throw new EngineError('repere: det has two vectors');
          }
          this.i++;
          const b = this.sum();
          this.expect(')');
          return { t: 'det', a, b };
        }
        const a = this.sum();
        this.expect(')');
        return { t: 'fn', fn: t.fn, a };
      }
      case 'op':
        if (t.v === '(') {
          return this.groupOrPair(false);
        }
        throw new EngineError(`repere: ${t.v} out of place`);
    }
  }
}

/** One side, read; null when it does not read. */
export function readRepSide(text: string, scope: RepScope): RepAst | null {
  const s = repPlain(text);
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
export function readRepLine(raw: string, scope: RepScope): RepAst[] | null {
  const out: RepAst[] = [];
  for (const p of repPlain(raw).split('=')) {
    const a = readRepSide(p, scope);
    if (!a) {
      return null;
    }
    out.push(a);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Values.

/** A side's value: a number or a pair (a vector's components, a point's coordinates). */
export type RepVal = number | readonly [number, number];

export interface Env {
  x: number;
  y: number;
}

const isPair = (v: RepVal): v is readonly [number, number] => typeof v !== 'number';

function coordsOf(id: string, scope: RepScope, env: Env | null): readonly [number, number] {
  if (id === scope.unknown || id === scope.free) {
    if (!env) {
      throw new EngineError('repere: x and y have no value here');
    }
    return [env.x, env.y];
  }
  const p = scope.coords.get(id);
  if (!p) {
    throw new EngineError(`repere: no point ${id}`);
  }
  return p;
}

function vecOf(from: string, to: string, scope: RepScope, env: Env | null): readonly [number, number] {
  const p = coordsOf(from, scope, env);
  const q = coordsOf(to, scope, env);
  return [q[0] - p[0], q[1] - p[1]];
}

function evalIn(a: RepAst, scope: RepScope, env: Env | null): RepVal {
  const num = (x: RepAst): number => {
    const v = evalIn(x, scope, env);
    if (isPair(v)) {
      throw new EngineError('repere: a pair where a number is expected');
    }
    return v;
  };
  const pair = (x: RepAst): readonly [number, number] => {
    const v = evalIn(x, scope, env);
    if (!isPair(v)) {
      throw new EngineError('repere: a number where a pair is expected');
    }
    return v;
  };
  switch (a.t) {
    case 'num':
      return a.v;
    case 'var':
      if (!env) {
        throw new EngineError('repere: x and y have no value here');
      }
      return a.name === 'x' ? env.x : env.y;
    case 'coord': {
      const p = coordsOf(a.point, scope, env);
      return a.axis === 'x' ? p[0] : p[1];
    }
    case 'point':
      return coordsOf(a.id, scope, env);
    case 'dist': {
      const [dx, dy] = vecOf(a.a, a.b, scope, env);
      return Math.hypot(dx, dy);
    }
    case 'vec':
      return vecOf(a.from, a.to, scope, env);
    case 'named': {
      const pq = scope.named?.[a.name];
      if (!pq) {
        throw new EngineError(`repere: no vector ${a.name}`);
      }
      return vecOf(pq[0], pq[1], scope, env);
    }
    case 'zero':
      return [0, 0];
    case 'pair':
      return [num(a.a), num(a.b)];
    case 'labelled': {
      const h = pair(a.head);
      const p = pair(a.pair);
      // A label that does not match its pair is read as the pair (the link judges it).
      void h;
      return p;
    }
    case 'paren':
      return evalIn(a.a, scope, env);
    case 'neg': {
      const v = evalIn(a.a, scope, env);
      return isPair(v) ? [-v[0], -v[1]] : -v;
    }
    case 'fn': {
      if (a.fn === 'norm') {
        const v = pair(a.a);
        return Math.hypot(v[0], v[1]);
      }
      const v = num(a.a);
      if (a.fn === 'abs') {
        return Math.abs(v);
      }
      if (v < -1e-12) {
        throw new EngineError('repere: the root of a negative number');
      }
      return Math.sqrt(Math.max(0, v));
    }
    case 'det': {
      const u = pair(a.a);
      const v = pair(a.b);
      return u[0] * v[1] - u[1] * v[0];
    }
    case 'add':
    case 'sub': {
      const x = evalIn(a.a, scope, env);
      const y = evalIn(a.b, scope, env);
      const s = a.t === 'add' ? 1 : -1;
      if (isPair(x) && isPair(y)) {
        return [x[0] + s * y[0], x[1] + s * y[1]];
      }
      if (!isPair(x) && !isPair(y)) {
        return x + s * y;
      }
      throw new EngineError('repere: a number added to a pair');
    }
    case 'mul': {
      const x = evalIn(a.a, scope, env);
      const y = evalIn(a.b, scope, env);
      if (!isPair(x) && !isPair(y)) {
        return x * y;
      }
      if (!isPair(x) && isPair(y)) {
        return [x * y[0], x * y[1]];
      }
      if (isPair(x) && !isPair(y)) {
        return [x[0] * y, x[1] * y];
      }
      throw new EngineError('repere: a product of two pairs');
    }
    case 'div': {
      const x = evalIn(a.a, scope, env);
      const y = num(a.b);
      if (Math.abs(y) < 1e-12) {
        throw new EngineError('repere: divided by 0');
      }
      return isPair(x) ? [x[0] / y, x[1] / y] : x / y;
    }
    case 'pow': {
      const x = num(a.a);
      const y = num(a.b);
      const r = x ** y;
      if (!Number.isFinite(r)) {
        throw new EngineError('repere: a power with no value');
      }
      return r;
    }
  }
}

/** A side's value at (x ; y) (or with no x, y); null when it has none (a misuse, a root of a negative). */
export function repValue(a: RepAst, scope: RepScope, env: Env | null = null): RepVal | null {
  try {
    return evalIn(a, scope, env);
  } catch {
    return null;
  }
}

const close = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export function sameVal(a: RepVal | null, b: RepVal | null): boolean {
  if (a === null || b === null) {
    return false;
  }
  if (isPair(a) && isPair(b)) {
    return close(a[0], b[0]) && close(a[1], b[1]);
  }
  return !isPair(a) && !isPair(b) && close(a, b);
}

/** Does a side use x, y or the point they stand for? */
export function usesXY(a: RepAst, scope: RepScope): boolean {
  const own = (id: string) => id === scope.unknown || id === scope.free;
  switch (a.t) {
    case 'var':
      return true;
    case 'coord':
      return own(a.point);
    case 'point':
      return own(a.id);
    case 'dist':
      return own(a.a) || own(a.b);
    case 'vec':
      return own(a.from) || own(a.to);
    case 'named': {
      const pq = scope.named?.[a.name];
      return pq !== undefined && (own(pq[0]) || own(pq[1]));
    }
    case 'num':
    case 'zero':
      return false;
    case 'pair':
    case 'det':
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow':
      return usesXY(a.a, scope) || usesXY(a.b, scope);
    case 'labelled':
      return usesXY(a.pair, scope);
    case 'neg':
    case 'paren':
    case 'fn':
      return usesXY(a.a, scope);
  }
}

/** Sample points for identities in x and y (fixed: the same verdict every time). */
export const SAMPLES: readonly Env[] = [
  { x: 0.37, y: -1.21 },
  { x: 2.9, y: 0.43 },
  { x: -1.73, y: 2.11 },
  { x: 4.17, y: -3.59 },
  { x: -2.61, y: -0.77 },
  { x: 1.13, y: 5.03 },
  { x: -3.31, y: 3.29 },
];

/** a = b for every (x ; y) of the samples. */
export function identity(a: RepAst, b: RepAst, scope: RepScope): boolean {
  return SAMPLES.every(env => sameVal(repValue(a, scope, env), repValue(b, scope, env)));
}

/** The point's own (x ; y) when x and y stand for an unknown point. */
export const unknownEnv = (scope: RepScope): Env | null => {
  if (!scope.unknown) {
    return null;
  }
  const p = scope.coords.get(scope.unknown);
  return p ? { x: p[0], y: p[1] } : null;
};

/**
 * A link «a = b» of a value line: 'yes', 'no', or 'unknown' (no value: a
 * root of a negative, a pair against a number is 'no'). With an unknown
 * point, two sides that both depend on it must be an identity.
 */
export function linkHolds(a: RepAst, b: RepAst, scope: RepScope): 'yes' | 'no' | 'unknown' {
  if (scope.unknown && usesXY(a, scope) && usesXY(b, scope)) {
    if (identity(a, b, scope)) {
      return 'yes';
    }
    return scope.meet === true && linearAtPoint(a, b, scope) ? 'yes' : 'no';
  }
  const env = unknownEnv(scope);
  const va = repValue(a, scope, env);
  const vb = repValue(b, scope, env);
  if (va === null || vb === null) {
    return 'unknown';
  }
  return sameVal(va, vb) ? 'yes' : 'no';
}

/**
 * Where two lines meet: a − b (each component of a pair) is a number function
 * of (x ; y) of degree ≤ 1 (checked at the samples against the plane through
 * the first three) and it is 0 at the unknown point. Every such equation is a
 * combination of the two lines' equations, so it is a right step of the
 * system («y = 3x − 3»; with E(x ; 0) on the axis, «→AE = (x + 2 ; −1)»).
 */
function linearAtPoint(a: RepAst, b: RepAst, scope: RepScope): boolean {
  const env = unknownEnv(scope);
  if (!env) {
    return false;
  }
  const f = (e: Env): number[] | null => {
    const x = repValue(a, scope, e);
    const y = repValue(b, scope, e);
    if (x === null || y === null || isPair(x) !== isPair(y)) {
      return null;
    }
    return isPair(x) && isPair(y) ? [x[0] - y[0], x[1] - y[1]] : [(x as number) - (y as number)];
  };
  const at = f(env);
  if (at === null || at.some(v => !close(v, 0))) {
    return false;
  }
  const vs = SAMPLES.map(f);
  if (vs.some(v => v === null)) {
    return false;
  }
  const [p0, p1, p2] = SAMPLES as [Env, Env, Env];
  const d = (p1.x - p0.x) * (p2.y - p0.y) - (p2.x - p0.x) * (p1.y - p0.y);
  return at.every((_, c) => {
    const fc = vs.map(v => v![c]!);
    const [f0, f1, f2] = fc as [number, number, number];
    // f = r + p·x + q·y through the first three samples (Cramer).
    const p = ((f1 - f0) * (p2.y - p0.y) - (f2 - f0) * (p1.y - p0.y)) / d;
    const q = ((p1.x - p0.x) * (f2 - f0) - (p2.x - p0.x) * (f1 - f0)) / d;
    const r = f0 - p * p0.x - q * p0.y;
    const scale = Math.max(1, ...fc.map(Math.abs));
    return SAMPLES.every((e, i) => Math.abs(fc[i]! - (r + p * e.x + q * e.y)) <= 1e-9 * scale);
  });
}

// ---------------------------------------------------------------------------
// Equations in a free point (x ; y): lines and circles, as sets of points.

/** f − g as numbers at the samples (null where a side has no value). */
const diffAt = (a: RepAst, b: RepAst, scope: RepScope): (number | null)[] =>
  SAMPLES.map(env => {
    const x = repValue(a, scope, env);
    const y = repValue(b, scope, env);
    return x === null || y === null || isPair(x) || isPair(y) ? null : x - y;
  });

/**
 * Two equations «a = b» and «c = d» have the same points: a − b = k(c − d)
 * with one k ≠ 0 at every sample (polynomials of degree ≤ 2 in x, y: the
 * books' lines and circles).
 */
export function sameEquation(a: RepAst, b: RepAst, c: RepAst, d: RepAst, scope: RepScope): boolean {
  const f = diffAt(a, b, scope);
  const g = diffAt(c, d, scope);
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
  return fs.every((v, i) => Math.abs(v - k * gs[i]!) <= 1e-8 * scale * Math.max(1, Math.abs(k)));
}

/** An equation «a = b» read from content (`x - 2y + 4 = 0`); null when it does not read as one. */
export function readEquation(text: string, scope: RepScope): readonly [RepAst, RepAst] | null {
  const sides = readRepLine(text, scope);
  return sides && sides.length === 2 ? [sides[0]!, sides[1]!] : null;
}

// ---------------------------------------------------------------------------
// The written form (is this side written as the step's final form?).

/** A side with no figure in it, in the safe parser's syntax; null when it has a point, a vector, x or y. */
export function numberText(a: RepAst): string | null {
  switch (a.t) {
    case 'num':
      return a.text;
    case 'paren': {
      const s = numberText(a.a);
      return s === null ? null : `(${s})`;
    }
    case 'neg': {
      const s = numberText(a.a);
      return s === null ? null : `-${s}`;
    }
    case 'fn': {
      if (a.fn === 'norm') {
        return null;
      }
      const s = numberText(a.a);
      return s === null ? null : `${a.fn}(${s})`;
    }
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow': {
      const x = numberText(a.a);
      const y = numberText(a.b);
      const op = a.t === 'add' ? '+' : a.t === 'sub' ? '-' : a.t === 'mul' ? '*' : a.t === 'div' ? '/' : '^';
      return x === null || y === null ? null : `${x}${op}${y}`;
    }
    default:
      return null;
  }
}

/** Two number sides written the same (2√5 and 2*sqrt(5); not 4 and 2 − (−2)). */
export function sameNumberForm(a: RepAst, b: RepAst): boolean {
  const x = numberText(a);
  const y = numberText(b);
  if (x === null || y === null) {
    return false;
  }
  const p = parseExpression(x, { variables: [] });
  const q = parseExpression(y, { variables: [] });
  return p.ok && q.ok && sameForm(p.ast, q.ast);
}

/** The pair a side shows (a pair, a column, K(1 ; 0), →AB(4 ; 2)); null otherwise. */
export function shownPair(a: RepAst): { a: RepAst; b: RepAst } | null {
  if (a.t === 'pair') {
    return { a: a.a, b: a.b };
  }
  if (a.t === 'labelled' && a.pair.t === 'pair') {
    return { a: a.pair.a, b: a.pair.b };
  }
  return null;
}

/** Is `end` written as the final form `goal` (a pair component by component, or a number)? */
export function sameFinalForm(end: RepAst, goal: RepAst): boolean {
  const g = shownPair(goal);
  if (g) {
    const e = shownPair(end);
    return e !== null && sameNumberForm(e.a, g.a) && sameNumberForm(e.b, g.b);
  }
  return sameNumberForm(end, goal);
}

/** The head of a labelled side (K of K(1 ; 0), →AB of →AB(4 ; 2)), else the side. */
export const headOf = (a: RepAst): RepAst => (a.t === 'labelled' ? a.head : a);

/** The same quantity written the same way (K and K, →AB and →AB, AB and AB, x_K and x_K). */
export function sameName(a: RepAst, b: RepAst): boolean {
  const x = headOf(a);
  const y = headOf(b);
  return canon(x) === canon(y);
}

export function canon(a: RepAst): string {
  switch (a.t) {
    case 'num':
      return String(a.v);
    case 'var':
      return a.name;
    case 'coord':
      return `${a.axis}_${a.point}`;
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
    case 'pair':
      return `(${canon(a.a)};${canon(a.b)})`;
    case 'labelled':
      return `${canon(a.head)}${canon(a.pair)}`;
    case 'paren':
      return canon(a.a);
    case 'neg':
      return `-(${canon(a.a)})`;
    case 'fn':
      return `${a.fn}(${canon(a.a)})`;
    case 'det':
      return `det(${canon(a.a)};${canon(a.b)})`;
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow':
      return `(${canon(a.a)}${a.t}${canon(a.b)})`;
  }
}

// The forms of an equation's final line.

type Term = { kind: 'c' | 'x' | 'y' | 'x2' | 'y2'; ok: boolean };

/** A coefficient written as a number: 3, −2, 1/2, (−3/4), √2. */
const isCoef = (a: RepAst): boolean => numberText(a) !== null;

function termOf(a: RepAst): Term {
  const v = (x: RepAst): 'x' | 'y' | null => (x.t === 'var' ? x.name : null);
  const sq = (x: RepAst): 'x2' | 'y2' | null =>
    x.t === 'pow' && x.a.t === 'var' && x.b.t === 'num' && x.b.v === 2 ? (x.a.name === 'x' ? 'x2' : 'y2') : null;
  const unit = (x: RepAst): Term['kind'] | null => v(x) ?? sq(x);
  if (isCoef(a)) {
    return { kind: 'c', ok: true };
  }
  const u = unit(a);
  if (u) {
    return { kind: u, ok: true };
  }
  if (a.t === 'neg') {
    return termOf(a.a);
  }
  if (a.t === 'mul') {
    const ua = unit(a.b);
    if (ua && isCoef(a.a)) {
      return { kind: ua, ok: true };
    }
    const ub = unit(a.a);
    if (ub && isCoef(a.b)) {
      return { kind: ub, ok: true };
    }
  }
  if (a.t === 'div') {
    const u2 = unit(a.a);
    if (u2 && isCoef(a.b)) {
      return { kind: u2, ok: true };
    }
    if (a.a.t === 'mul' && isCoef(a.b)) {
      const t = termOf(a.a);
      return t.kind !== 'c' && t.ok ? t : { kind: 'c', ok: false };
    }
  }
  return { kind: 'c', ok: false };
}

function termsOf(a: RepAst): Term[] {
  if (a.t === 'add' || a.t === 'sub') {
    return [...termsOf(a.a), ...termsOf(a.b)];
  }
  return [termOf(a)];
}

/** A sum of terms, each kind once, from `kinds` only (and at least one with x or y). */
function expanded(a: RepAst, kinds: readonly Term['kind'][]): boolean {
  const ts = termsOf(a);
  const seen = new Set<string>();
  for (const t of ts) {
    if (!t.ok || !kinds.includes(t.kind) || seen.has(t.kind)) {
      return false;
    }
    seen.add(t.kind);
  }
  return [...seen].some(k => k !== 'c');
}

const isZeroNum = (a: RepAst): boolean => a.t === 'num' && a.v === 0;

/** (x − a)² or x² (the same for y). */
function centredSquare(a: RepAst): 'x' | 'y' | null {
  if (a.t !== 'pow' || a.b.t !== 'num' || a.b.v !== 2) {
    return null;
  }
  const base = a.a.t === 'paren' ? a.a.a : a.a;
  if (base.t === 'var') {
    return base.name;
  }
  if ((base.t === 'add' || base.t === 'sub') && base.a.t === 'var' && isCoef(base.b)) {
    return base.a.name;
  }
  return null;
}

export type EquationForm = 'line' | 'cartesian' | 'reduced' | 'circle' | 'centre' | 'expanded';

/** Is «a = b» written in the final form the step asks for? */
export function equationForm(a: RepAst, b: RepAst, form: EquationForm): boolean {
  const sides: [RepAst, RepAst][] = [
    [a, b],
    [b, a],
  ];
  const cartesian = sides.some(([l, r]) => isZeroNum(r) && expanded(l, ['x', 'y', 'c']));
  const reduced =
    (a.t === 'var' && a.name === 'y' && (isCoef(b) || expanded(b, ['x', 'c']))) ||
    (a.t === 'var' && a.name === 'x' && isCoef(b));
  const circleExpanded = sides.some(([l, r]) => isZeroNum(r) && expanded(l, ['x2', 'y2', 'x', 'y', 'c']) && termsOf(l).some(t => t.kind === 'x2') && termsOf(l).some(t => t.kind === 'y2'));
  const centre = sides.some(([l, r]) => {
    if (!isCoef(r) || l.t !== 'add') {
      return false;
    }
    const p = centredSquare(l.a);
    const q = centredSquare(l.b);
    return p !== null && q !== null && p !== q;
  });
  switch (form) {
    case 'cartesian':
      return cartesian;
    case 'reduced':
      return reduced;
    case 'line':
      return cartesian || reduced;
    case 'centre':
      return centre;
    case 'expanded':
      return circleExpanded;
    case 'circle':
      return centre || circleExpanded;
  }
}

// ---------------------------------------------------------------------------
// Named slips (PACK_V_PLAN.md (b)): what a wrong link «a = b» of a value line is.

export const REPERE_SLIPS = ['rep_order', 'rep_swap', 'rep_mid_half', 'rep_no_root', 'rep_det_plus'] as const;
export type RepereSlip = (typeof REPERE_SLIPS)[number];

/** A det(→u, →v) side (maybe in parentheses), with its two vectors. */
function detOf(a: RepAst): { a: RepAst; b: RepAst } | null {
  const x = a.t === 'paren' ? a.a : a;
  return x.t === 'det' ? { a: x.a, b: x.b } : null;
}

/**
 * The slip a false link «a = b» is, when one of the plan's named slips
 * explains it; null otherwise. Checked in this order:
 * - the components in the wrong order (x_A − x_B for →AB): b = −a, or one
 *   component turned round;
 * - x and y swapped: b = (a₂ ; a₁);
 * - det written xy′ + x′y;
 * - the midpoint without its /2: b = 2a (a point or a coordinate);
 * - a distance without its root: b = a².
 */
export function repSlip(a: RepAst, b: RepAst, scope: RepScope): RepereSlip | null {
  const env = unknownEnv(scope);
  const va = repValue(a, scope, env);
  const vb = repValue(b, scope, env);
  if (va === null || vb === null) {
    return null;
  }
  if (isPair(va) && isPair(vb)) {
    const zero = close(va[0], 0) && close(va[1], 0);
    if (zero) {
      return null;
    }
    if (
      sameVal(vb, [-va[0], -va[1]]) ||
      (close(vb[0], -va[0]) && !close(va[0], 0) && close(vb[1], va[1])) ||
      (close(vb[1], -va[1]) && !close(va[1], 0) && close(vb[0], va[0]))
    ) {
      return headOf(a).t === 'point' ? null : 'rep_order';
    }
    if (sameVal(vb, [va[1], va[0]])) {
      return 'rep_swap';
    }
    if (sameVal(vb, [2 * va[0], 2 * va[1]]) && headOf(a).t === 'point') {
      return 'rep_mid_half';
    }
    return null;
  }
  if (isPair(va) || isPair(vb)) {
    return null;
  }
  const det = detOf(a);
  if (det) {
    const u = repValue(det.a, scope, env);
    const v = repValue(det.b, scope, env);
    if (u !== null && v !== null && isPair(u) && isPair(v) && close(vb, u[0] * v[1] + u[1] * v[0]) && !close(va, vb)) {
      return 'rep_det_plus';
    }
  }
  if (headOf(a).t === 'coord' && close(vb, 2 * va) && !close(va, 0)) {
    return 'rep_mid_half';
  }
  const root = headOf(a);
  const isLength = root.t === 'dist' || (root.t === 'fn' && (root.fn === 'sqrt' || root.fn === 'norm'));
  if (isLength && va > 0 && !close(va, 1) && close(vb, va * va)) {
    return 'rep_no_root';
  }
  return null;
}

// ---------------------------------------------------------------------------
// LaTeX (the board and the notebook): his own writing, never recomputed.

const numLatex = (t: string): string => t.replace('.', '{,}');

export function repLatex(a: RepAst): string {
  switch (a.t) {
    case 'num':
      return numLatex(a.text);
    case 'var':
      return a.name;
    case 'coord':
      return `${a.axis}_{${a.point}}`;
    case 'point':
      return a.id;
    case 'dist':
      return `${a.a}${a.b}`;
    case 'vec':
      return `\\overrightarrow{${a.from}${a.to}}`;
    case 'named':
      return `\\overrightarrow{${a.name}}`;
    case 'zero':
      return '\\overrightarrow{0}';
    case 'pair':
      return a.col ? `\\binom{${repLatex(a.a)}}{${repLatex(a.b)}}` : `\\left(${repLatex(a.a)}\\,;\\,${repLatex(a.b)}\\right)`;
    case 'labelled':
      return `${repLatex(a.head)}${repLatex(a.pair)}`;
    case 'paren':
      return `\\left(${repLatex(a.a)}\\right)`;
    case 'neg':
      return `-${repLatex(a.a)}`;
    case 'fn':
      return a.fn === 'sqrt' ? `\\sqrt{${repLatex(a.a)}}` : a.fn === 'abs' ? `\\left|${repLatex(a.a)}\\right|` : `\\left\\|${repLatex(a.a)}\\right\\|`;
    case 'det':
      return `\\det\\left(${repLatex(a.a)}\\,,\\,${repLatex(a.b)}\\right)`;
    case 'add':
      return `${repLatex(a.a)} + ${repLatex(a.b)}`;
    case 'sub':
      return `${repLatex(a.a)} - ${repLatex(a.b)}`;
    case 'mul':
      return a.implicit ? `${repLatex(a.a)}${repLatex(a.b)}` : `${repLatex(a.a)} \\times ${repLatex(a.b)}`;
    case 'div':
      return `\\frac{${repLatex(a.a.t === 'paren' ? a.a.a : a.a)}}{${repLatex(a.b.t === 'paren' ? a.b.a : a.b)}}`;
    case 'pow':
      return `${repLatex(a.a)}^{${repLatex(a.b)}}`;
  }
}

/** Does a line use the repère notation (a column, a coordinate, det, or a pair after a vector)? */
export const isRepLine = (raw: string): boolean =>
  !/[{}]/.test(raw) && (/col\(|\b[xy]_[A-Z]|det\(|\\binom|vec\([^()]*\)\s*\(/.test(raw) || /[A-Z][0-9']*\(.*;|\([^()]*;[^()]*\)/.test(raw));

const LOOSE_NAMES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').flatMap(c => [`${c}'`, c]);

/** A line in LaTeX with any capitals as points (no figure needed); null when it does not read. */
export function repLooseLatex(raw: string): string | null {
  const coords = new Map(LOOSE_NAMES.map(n => [n, [0, 0] as const]));
  const scope = repScope(coords, { named: { u: ['A', 'B'], v: ['A', 'B'], w: ['A', 'B'] } });
  const parts = raw.split(/⟺|⇔|<=>/);
  const out: string[] = [];
  for (const p of parts) {
    const sides = readRepLine(p, scope);
    if (!sides) {
      return null;
    }
    out.push(sides.map(repLatex).join(' = '));
  }
  return out.join(' \\iff ');
}
