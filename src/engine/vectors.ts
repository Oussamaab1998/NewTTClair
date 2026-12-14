/**
 * engine.vectors (pack V, slice V1: docs/content/PACK_V_PLAN.md (b)): the
 * exact vector reader of a plane figure.
 *
 * A vector expression is a sum of k·→XY (two points of the figure), k·→u (a
 * vector the exercise names) and →0, with exact rational coefficients. The
 * board writes →XY as `vec(XY)` (the → key), →0 as `vec(0)`; `\vec{XY}`,
 * `\overrightarrow{XY}` and `→XY` read the same.
 *
 * A vector has no value of its own: it is computed in each of the figure's
 * positions (src/engine/geo2d.ts, 6 positions of a free figure). Two sides
 * are equal when they are equal in every position; equal in some positions
 * only is «pas toujours vrai» (with the first position where it fails).
 *
 * Nothing here is eval: a small recursive-descent reader over a fixed token
 * set, every coefficient a Fraction.
 */
import type { Figure } from './geoClaims';
import { splitPoints } from './geoClaims';
import type { Position } from './geo2d';
import {
  EngineError,
  add as fAdd,
  div as fDiv,
  equals as fEquals,
  frac,
  mul as fMul,
  neg as fNeg,
  toNumber,
  type Fraction,
} from './rational';

// ---------------------------------------------------------------------------
// What a vector names.

/** A vector of the figure: →XY (two points), a named vector (u), or →0. */
export type VecName = { kind: 'pair'; from: string; to: string } | { kind: 'named'; name: string } | { kind: 'zero' };

/** The vectors an exercise names («u→ = →AB»), each as two points of the figure. */
export type NamedVectors = Readonly<Record<string, readonly [string, string]>>;

/** The key of a vector in a combination (`AB`, `u`). */
export const vecKey = (v: VecName): string => (v.kind === 'pair' ? `${v.from}>${v.to}` : v.kind === 'named' ? `~${v.name}` : '0');

export function keyName(key: string): VecName {
  if (key === '0') {
    return { kind: 'zero' };
  }
  if (key.startsWith('~')) {
    return { kind: 'named', name: key.slice(1) };
  }
  const [from, to] = key.split('>') as [string, string];
  return { kind: 'pair', from, to };
}

/** How the paper writes it: AB, u, 0. */
export const vecText = (v: VecName): string => (v.kind === 'pair' ? `${v.from}${v.to}` : v.kind === 'named' ? v.name : '0');

// ---------------------------------------------------------------------------
// The reader.

export type VecAst =
  | { t: 'num'; v: Fraction; text: string }
  | { t: 'vec'; v: VecName }
  | { t: 'neg'; a: VecAst }
  | { t: 'add'; a: VecAst; b: VecAst }
  | { t: 'sub'; a: VecAst; b: VecAst }
  | { t: 'mul'; a: VecAst; b: VecAst; implicit: boolean }
  | { t: 'div'; a: VecAst; b: VecAst }
  | { t: 'paren'; a: VecAst };

type Tok = { k: 'num'; v: Fraction; text: string } | { k: 'vec'; name: string } | { k: 'op'; v: '+' | '-' | '*' | '/' | '(' | ')' };

/** The line as the board, the keyboard or the content may write it, in one spelling. */
export function vecPlain(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/−/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[’′]/g, "'")
    .replace(/\\(?:overrightarrow|vec)\s*\{([^{}]*)\}/g, 'vec($1)')
    .replace(/\\left|\\right/g, '')
    .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))')
    .replace(/\\times|\\cdot/g, '*')
    .replace(/→\s*([A-Za-z0-9']+)/g, 'vec($1)')
    .replace(/\s+/g, '');
}

function tokens(s: string): Tok[] | null {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    if (s.startsWith('vec(', i)) {
      const end = s.indexOf(')', i + 4);
      if (end < 0) {
        return null;
      }
      out.push({ k: 'vec', name: s.slice(i + 4, end) });
      i = end + 1;
      continue;
    }
    const num = /^[0-9]+(?:[.,][0-9]+)?/.exec(s.slice(i));
    if (num) {
      const text = num[0];
      const [w, d = ''] = text.split(/[.,]/) as [string, string?];
      const v = d === '' ? frac(Number(w)) : frac(Number(w + d), 10 ** d.length);
      out.push({ k: 'num', v, text });
      i += text.length;
      continue;
    }
    if (c === '+' || c === '-' || c === '*' || c === '/' || c === '(' || c === ')') {
      out.push({ k: 'op', v: c });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

class Reader {
  private i = 0;
  constructor(
    private readonly toks: Tok[],
    private readonly nameOf: (s: string) => VecName | null,
  ) {}
  done = (): boolean => this.i >= this.toks.length;
  private peek = (): Tok | undefined => this.toks[this.i];
  private isOp = (v: string): boolean => {
    const t = this.peek();
    return t !== undefined && t.k === 'op' && t.v === v;
  };
  sum(): VecAst {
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
  private signed(): VecAst {
    if (this.isOp('-')) {
      this.i++;
      return { t: 'neg', a: this.signed() };
    }
    if (this.isOp('+')) {
      this.i++;
    }
    return this.product();
  }
  private product(): VecAst {
    let a = this.atom();
    for (;;) {
      const t = this.peek();
      if (t === undefined) {
        return a;
      }
      if (t.k === 'op' && t.v === '*') {
        this.i++;
        a = { t: 'mul', a, b: this.atom(), implicit: false };
      } else if (t.k === 'op' && t.v === '/') {
        this.i++;
        a = { t: 'div', a, b: this.atom() };
      } else if (t.k === 'vec' || t.k === 'num' || (t.k === 'op' && t.v === '(')) {
        // 2vec(AB), (2/3)vec(AI), 2(vec(AB) + vec(AC)).
        a = { t: 'mul', a, b: this.atom(), implicit: true };
      } else {
        return a;
      }
    }
  }
  private atom(): VecAst {
    const t = this.peek();
    if (t === undefined) {
      throw new EngineError('vectors: the line ends too early');
    }
    this.i++;
    if (t.k === 'num') {
      return { t: 'num', v: t.v, text: t.text };
    }
    if (t.k === 'vec') {
      const v = this.nameOf(t.name);
      if (!v) {
        throw new EngineError(`vectors: ${t.name} is not a vector of the figure`);
      }
      return { t: 'vec', v };
    }
    if (t.v === '(') {
      const a = this.sum();
      if (!this.isOp(')')) {
        throw new EngineError('vectors: a parenthesis is not closed');
      }
      this.i++;
      return { t: 'paren', a };
    }
    throw new EngineError(`vectors: ${t.v} out of place`);
  }
}

/** What the reader knows of the figure: its point names and its named vectors. */
export interface VecScope {
  names: readonly string[];
  named?: NamedVectors;
}

export const scopeOf = (fig: Pick<Figure, 'names'>, named?: NamedVectors): VecScope => ({
  names: fig.names,
  ...(named && { named }),
});

function nameReader(scope: VecScope): (s: string) => VecName | null {
  return s => {
    if (s === '0') {
      return { kind: 'zero' };
    }
    if (scope.named && Object.prototype.hasOwnProperty.call(scope.named, s)) {
      return { kind: 'named', name: s };
    }
    const pts = splitPoints(s, scope);
    return pts && pts.length === 2 ? { kind: 'pair', from: pts[0]!, to: pts[1]! } : null;
  };
}

/** One side of a line, read; null when it does not read. A bare 0 is the zero vector. */
export function readVecSide(text: string, scope: VecScope): VecAst | null {
  const s = vecPlain(text);
  if (s === '') {
    return null;
  }
  if (s === '0') {
    return { t: 'vec', v: { kind: 'zero' } };
  }
  const toks = tokens(s);
  if (!toks || toks.length === 0) {
    return null;
  }
  try {
    const r = new Reader(toks, nameReader(scope));
    const ast = r.sum();
    if (!r.done()) {
      return null;
    }
    return combo(ast) ? ast : null;
  } catch {
    return null;
  }
}

/** The sides of a line «a = b = c», read; null when one does not read. */
export function readVecLine(raw: string, scope: VecScope): VecAst[] | null {
  const parts = vecPlain(raw).split('=');
  const out: VecAst[] = [];
  for (const p of parts) {
    const a = readVecSide(p, scope);
    if (!a) {
      return null;
    }
    out.push(a);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Combinations.

/** A combination Σ k·→v, by vector key (no zero coefficient, no →0). */
export type Combo = ReadonlyMap<string, Fraction>;

type Val = { scalar: Fraction } | { combo: Map<string, Fraction> };

const addInto = (m: Map<string, Fraction>, key: string, k: Fraction): void => {
  if (key === '0') {
    return;
  }
  const s = fAdd(m.get(key) ?? frac(0), k);
  if (s[0] === 0) {
    m.delete(key);
  } else {
    m.set(key, s);
  }
};

function scale(m: ReadonlyMap<string, Fraction>, k: Fraction): Map<string, Fraction> {
  const out = new Map<string, Fraction>();
  if (k[0] === 0) {
    return out;
  }
  for (const [key, c] of m) {
    out.set(key, fMul(c, k));
  }
  return out;
}

function value(a: VecAst): Val {
  switch (a.t) {
    case 'num':
      return { scalar: a.v };
    case 'vec': {
      const m = new Map<string, Fraction>();
      addInto(m, vecKey(a.v), frac(1));
      return { combo: m };
    }
    case 'paren':
      return value(a.a);
    case 'neg': {
      const v = value(a.a);
      return 'scalar' in v ? { scalar: fNeg(v.scalar) } : { combo: scale(v.combo, frac(-1)) };
    }
    case 'add':
    case 'sub': {
      const x = value(a.a);
      const y = value(a.b);
      if ('combo' in x && 'combo' in y) {
        const m = new Map(x.combo);
        for (const [key, c] of y.combo) {
          addInto(m, key, a.t === 'add' ? c : fNeg(c));
        }
        return { combo: m };
      }
      throw new EngineError('vectors: a number added to a vector');
    }
    case 'mul': {
      const x = value(a.a);
      const y = value(a.b);
      if ('scalar' in x && 'scalar' in y) {
        return { scalar: fMul(x.scalar, y.scalar) };
      }
      if ('scalar' in x && 'combo' in y) {
        return { combo: scale(y.combo, x.scalar) };
      }
      if ('combo' in x && 'scalar' in y) {
        return { combo: scale(x.combo, y.scalar) };
      }
      throw new EngineError('vectors: a product of two vectors');
    }
    case 'div': {
      const x = value(a.a);
      const y = value(a.b);
      if (!('scalar' in y)) {
        throw new EngineError('vectors: divided by a vector');
      }
      return 'scalar' in x ? { scalar: fDiv(x.scalar, y.scalar) } : { combo: scale(x.combo, fDiv(frac(1), y.scalar)) };
    }
  }
}

/** The combination a side is, collected (→AB + →AB = 2→AB); null for a number or a misuse. */
export function combo(a: VecAst): Combo | null {
  try {
    const v = value(a);
    return 'combo' in v ? v.combo : null;
  } catch {
    return null;
  }
}

/** Two combinations written the same once collected (the form, not the value). */
export function sameCombo(a: Combo, b: Combo): boolean {
  if (a.size !== b.size) {
    return false;
  }
  for (const [k, c] of a) {
    const d = b.get(k);
    if (!d || !fEquals(c, d)) {
      return false;
    }
  }
  return true;
}

/** A term of a side as written: its coefficient and its vector. */
export interface VecTerm {
  k: Fraction;
  v: VecName;
}

/**
 * The terms of a side when it is written simply (a sum of k·→v, no
 * parentheses around a sum), in order; null otherwise.
 */
export function termsOf(a: VecAst): VecTerm[] | null {
  const out: VecTerm[] = [];
  const walk = (x: VecAst, sign: Fraction): boolean => {
    switch (x.t) {
      case 'add':
        return walk(x.a, sign) && walk(x.b, sign);
      case 'sub':
        return walk(x.a, sign) && walk(x.b, fNeg(sign));
      case 'neg':
        return walk(x.a, fNeg(sign));
      default: {
        const t = term(x);
        if (!t) {
          return false;
        }
        out.push({ k: fMul(sign, t.k), v: t.v });
        return true;
      }
    }
  };
  return walk(a, frac(1)) ? out : null;
}

/** One term k·→v (k a number, maybe a fraction in parentheses); null for a sum or a nested product. */
function term(x: VecAst): VecTerm | null {
  if (x.t === 'vec') {
    return { k: frac(1), v: x.v };
  }
  const scalar = (y: VecAst): Fraction | null => {
    const v = (() => {
      try {
        return value(y);
      } catch {
        return null;
      }
    })();
    return v && 'scalar' in v && !hasVec(y) ? v.scalar : null;
  };
  if (x.t === 'mul') {
    const ka = scalar(x.a);
    if (ka && x.b.t === 'vec') {
      return { k: ka, v: x.b.v };
    }
    const kb = scalar(x.b);
    if (kb && x.a.t === 'vec') {
      return { k: kb, v: x.a.v };
    }
    return null;
  }
  if (x.t === 'div' && x.a.t === 'vec') {
    const k = scalar(x.b);
    return k && k[0] !== 0 ? { k: fDiv(frac(1), k), v: x.a.v } : null;
  }
  return null;
}

const hasVec = (x: VecAst): boolean =>
  x.t === 'vec' ? true : x.t === 'num' ? false : x.t === 'neg' || x.t === 'paren' ? hasVec(x.a) : hasVec(x.a) || hasVec(x.b);

/**
 * A side written as one number times a simple sum, «1/3(→AB + →AC)», «(→AB + →AC)/3» (the books' factored end,
 * 2s-t1-ch05-1 3.a): the sum has two vectors or more, each once, and the number is not 0.
 */
export function factoredForm(a: VecAst): boolean {
  const unwrap = (x: VecAst): VecAst | null => (x.t === 'paren' ? x.a : null);
  const scalarOnly = (x: VecAst): boolean => {
    if (hasVec(x)) {
      return false;
    }
    try {
      const v = value(x);
      return 'scalar' in v && v.scalar[0] !== 0;
    } catch {
      return false;
    }
  };
  const sumOk = (x: VecAst | null): boolean => x !== null && simpleForm(x) && (termsOf(x)?.length ?? 0) >= 2;
  if (a.t === 'mul') {
    return (scalarOnly(a.a) && sumOk(unwrap(a.b))) || (scalarOnly(a.b) && sumOk(unwrap(a.a)));
  }
  if (a.t === 'div') {
    return scalarOnly(a.b) && sumOk(unwrap(a.a));
  }
  return false;
}

/** A side written in its final form: simple, each vector once, no zero coefficient (→0 alone is final). */
export function simpleForm(a: VecAst): boolean {
  const ts = termsOf(a);
  if (!ts) {
    return false;
  }
  if (ts.length === 1 && ts[0]!.v.kind === 'zero') {
    return true;
  }
  const keys = ts.map(t => vecKey(t.v));
  return ts.every(t => t.k[0] !== 0 && t.v.kind !== 'zero') && new Set(keys).size === keys.length;
}

// ---------------------------------------------------------------------------
// Values on the figure.

export interface V2n {
  x: number;
  y: number;
}

function at(pos: Position, id: string): V2n {
  const p = pos.get(id);
  if (!p) {
    throw new EngineError(`vectors: no point ${id}`);
  }
  return p;
}

/** A vector of the figure in one position. */
export function nameIn(pos: Position, v: VecName, named: NamedVectors = {}): V2n {
  if (v.kind === 'zero') {
    return { x: 0, y: 0 };
  }
  const [from, to] = v.kind === 'pair' ? [v.from, v.to] : named[v.name] ?? [];
  if (from === undefined || to === undefined) {
    throw new EngineError(`vectors: the vector ${vecText(v)} is not defined`);
  }
  const p = at(pos, from);
  const q = at(pos, to);
  return { x: q.x - p.x, y: q.y - p.y };
}

/** A combination in one position. */
export function comboIn(pos: Position, c: Combo, named: NamedVectors = {}): V2n {
  let x = 0;
  let y = 0;
  for (const [key, k] of c) {
    const u = nameIn(pos, keyName(key), named);
    const r = toNumber(k);
    x += r * u.x;
    y += r * u.y;
  }
  return { x, y };
}

const EPS = 1e-7;

/** Two vectors equal in one position (a tolerance scaled to the figure). */
export function sameVec(u: V2n, v: V2n): boolean {
  const s = Math.max(1, Math.hypot(u.x, u.y), Math.hypot(v.x, v.y));
  return Math.abs(u.x - v.x) <= EPS * s && Math.abs(u.y - v.y) <= EPS * s;
}

export type VecHolds = { holds: 'always' } | { holds: 'never' } | { holds: 'sometimes'; failsAt: number };

/** a = b in every position, in none, or in some only (the first position where it fails). */
export function vecEqual(fig: Pick<Figure, 'positions'>, a: Combo, b: Combo, named: NamedVectors = {}): VecHolds {
  let ok = 0;
  let failsAt = -1;
  fig.positions.forEach((pos, i) => {
    if (sameVec(comboIn(pos, a, named), comboIn(pos, b, named))) {
      ok++;
    } else if (failsAt < 0) {
      failsAt = i;
    }
  });
  return ok === fig.positions.length ? { holds: 'always' } : ok === 0 ? { holds: 'never' } : { holds: 'sometimes', failsAt };
}

/** The difference a − b, collected. */
export function comboMinus(a: Combo, b: Combo): Combo {
  const m = new Map(a);
  for (const [k, c] of b) {
    addInto(m, k, fNeg(c));
  }
  return m;
}

export const comboScaled = (a: Combo, k: Fraction): Combo => scale(a, k);

/** Is a combination the zero vector in every position (→AB + →BA, →AA)? */
export const isZero = (fig: Pick<Figure, 'positions'>, a: Combo, named: NamedVectors = {}): boolean =>
  vecEqual(fig, a, new Map(), named).holds === 'always';

/**
 * Colinearity (V1): b = k·a in every position, with the same real k; the
 * k (rounded to a fraction of small denominator when it is one), or null
 * when the two are not colinear with one k, or a is zero.
 */
export function colinearFactor(fig: Pick<Figure, 'positions'>, a: Combo, b: Combo, named: NamedVectors = {}): number | null {
  let k: number | null = null;
  for (const pos of fig.positions) {
    const u = comboIn(pos, a, named);
    const v = comboIn(pos, b, named);
    const n = Math.hypot(u.x, u.y);
    if (n <= EPS) {
      return null;
    }
    const r = (u.x * v.x + u.y * v.y) / (n * n);
    if (!sameVec({ x: r * u.x, y: r * u.y }, v)) {
      return null;
    }
    if (k === null) {
      k = r;
    } else if (Math.abs(k - r) > EPS * Math.max(1, Math.abs(k))) {
      return null;
    }
  }
  return k;
}

// ---------------------------------------------------------------------------
// Named slips (PACK_V_PLAN.md (b)): what a wrong link «a = b» is.

export const VECTOR_SLIPS = ['vec_reversed', 'vec_chasles_reversed', 'vec_midpoint_half', 'vec_chasles_unchained'] as const;
export type VectorSlip = (typeof VECTOR_SLIPS)[number];

const flip = (t: VecTerm): VecTerm => (t.v.kind === 'pair' ? { k: t.k, v: { kind: 'pair', from: t.v.to, to: t.v.from } } : t);

function termsCombo(ts: readonly VecTerm[]): Combo {
  const m = new Map<string, Fraction>();
  for (const t of ts) {
    addInto(m, vecKey(t.v), t.k);
  }
  return m;
}

/** Two pair terms whose inner letters do not meet, →XY + →ZW with Y ≠ Z (or W ≠ X the other way). */
function unchained(ts: readonly VecTerm[], target: readonly VecTerm[]): boolean {
  if (ts.length !== 2 || target.length !== 1) {
    return false;
  }
  const [p, q] = ts as [VecTerm, VecTerm];
  const r = target[0]!;
  if (p.v.kind !== 'pair' || q.v.kind !== 'pair' || r.v.kind !== 'pair' || !fEquals(p.k, frac(1)) || !fEquals(q.k, frac(1)) || !fEquals(r.k, frac(1))) {
    return false;
  }
  const one = p.v.from === r.v.from && q.v.to === r.v.to && p.v.to !== q.v.from;
  const two = q.v.from === r.v.from && p.v.to === r.v.to && q.v.to !== p.v.from;
  return one || two;
}

/**
 * The slip a false link «a = b» is, when one of the plan's named slips
 * explains it on the figure; null otherwise. Checked in this order:
 * - →AB + →BC = →CA (the Chasles result turned round): b = −a, a a sum;
 * - →BA for →AB: b = −a with one vector, or one term of a side turned round
 *   makes the link true;
 * - the midpoint without its 2 (→AB + →AC = →AI): b = a/2 or a = b/2;
 * - Chasles with letters that do not meet (→AB + →CD = →AD).
 */
export function vectorSlip(fig: Pick<Figure, 'positions'>, a: VecAst, b: VecAst, named: NamedVectors = {}): VectorSlip | null {
  const ca = combo(a);
  const cb = combo(b);
  if (!ca || !cb) {
    return null;
  }
  const always = (x: Combo, y: Combo) => vecEqual(fig, x, y, named).holds === 'always';
  const ta = termsOf(a);
  const tb = termsOf(b);
  if (!isZero(fig, ca, named) && always(cb, comboScaled(ca, frac(-1)))) {
    const sum = (ts: VecTerm[] | null) => ts !== null && ts.length >= 2;
    return sum(ta) || sum(tb) ? 'vec_chasles_reversed' : 'vec_reversed';
  }
  for (const [ts, other] of [
    [tb, ca],
    [ta, cb],
  ] as const) {
    if (!ts) {
      continue;
    }
    for (let i = 0; i < ts.length; i++) {
      if (ts[i]!.v.kind !== 'pair') {
        continue;
      }
      const turned = ts.map((t, j) => (j === i ? flip(t) : t));
      if (always(termsCombo(turned), other)) {
        return 'vec_reversed';
      }
    }
  }
  if (!isZero(fig, ca, named) && (always(cb, comboScaled(ca, frac(1, 2))) || always(ca, comboScaled(cb, frac(1, 2))))) {
    return 'vec_midpoint_half';
  }
  if (ta && tb && (unchained(ta, tb) || unchained(tb, ta))) {
    return 'vec_chasles_unchained';
  }
  return null;
}

// ---------------------------------------------------------------------------
// How a side is written back (LaTeX, for the board and the notebook).

const numLatex = (x: Fraction): string => (x[1] === 1 ? String(x[0]) : `\\frac{${x[0]}}{${x[1]}}`);

const nameLatex = (v: VecName): string =>
  v.kind === 'pair' ? `\\overrightarrow{${v.from}${v.to}}` : v.kind === 'named' ? `\\overrightarrow{${v.name}}` : '\\overrightarrow{0}';

export function vecLatex(a: VecAst): string {
  switch (a.t) {
    case 'num':
      return a.text.replace('.', '{,}').replace(/,(?!\})/, '{,}');
    case 'vec':
      return nameLatex(a.v);
    case 'paren':
      return `\\left(${vecLatex(a.a)}\\right)`;
    case 'neg':
      return `-${vecLatex(a.a)}`;
    case 'add':
      return `${vecLatex(a.a)} + ${vecLatex(a.b)}`;
    case 'sub':
      return `${vecLatex(a.a)} - ${vecLatex(a.b)}`;
    case 'mul': {
      // (2/3)→AI is written 2/3 →AI, as on paper.
      const left = a.a.t === 'paren' && a.a.a.t === 'div' && a.a.a.a.t === 'num' && a.a.a.b.t === 'num' ? numLatex(fDiv(a.a.a.a.v, a.a.a.b.v)) : vecLatex(a.a);
      return a.implicit ? `${left}${vecLatex(a.b)}` : `${left} \\times ${vecLatex(a.b)}`;
    }
    case 'div':
      return a.a.t === 'num' && a.b.t === 'num' ? `\\frac{${a.a.text}}{${a.b.text}}` : `\\frac{${vecLatex(a.a)}}{${vecLatex(a.b)}}`;
  }
}

/**
 * Does a line have a vector in it (the board's notation)? The arrow of a lim
 * head (`lim(x→+∞)`) is the limit's, not a vector's: those heads are left out.
 */
export const isVectorLine = (raw: string): boolean => /vec\(|\\overrightarrow|\\vec\{|→/.test(raw.replace(/lim\s*\([^()]*\)/g, ''));

/** A line «a = b = c» in LaTeX; the names are read as any capitals (no figure needed). */
export function vectorLineLatex(raw: string, scope?: VecScope): string {
  const plain = vecPlain(raw);
  const names = scope?.names ?? [...new Set((plain.match(/[A-Z][0-9']*/g) ?? []))].sort((a, b) => b.length - a.length);
  const s: VecScope = { names, ...(scope?.named && { named: scope.named }) };
  const lone = (part: string): string => {
    // A named vector the scope does not know (u, v): read it alone.
    const local: VecScope = { ...s, named: { ...(s.named ?? {}), ...Object.fromEntries([...part.matchAll(/vec\(([a-z])\)/g)].map(m => [m[1]!, ['', ''] as const])) } };
    const a = readVecSide(part, local);
    return a ? vecLatex(a) : part;
  };
  return plain.split('=').map(lone).join(' = ');
}
