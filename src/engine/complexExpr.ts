/**
 * Complex lines (pack J, `line.complex`): a safe reader for what a student
 * writes about complex numbers, and its evaluation over floats (`C`) and
 * over the exact field of `complex.ts` (`CEx`).
 *
 * It is a sibling of `expression/parse.ts`, not a change to it: the real
 * parser keeps `i` out of every other step. Same rules: a whitelist
 * tokenizer, recursive descent, no eval, the same error codes.
 *
 * Grammar (what the pad's complex keys and a typed line write):
 * - numbers `12`, `0,7`; `i`; `π` / `pi`; `e`;
 * - `+ - * / ^`, typographic `− × · ÷`, implicit products (`2i`, `i√3`,
 *   `3e^(iπ/6)`, `(1+i)(2-i)`);
 * - functions with parentheses: `sqrt abs conj Re Im arg cos sin tan exp ln`;
 * - `√` before an atom (`√3`, `√(a)`), `|…|` for the modulus, a combining
 *   bar after an atom for the conjugate (`z̄`, U+0304 or U+0305);
 * - the step's letters (`z`, `x`, `y`, `θ`, `r`) and names (`z_A`, `z1`,
 *   `z'`, `Δ`, `a`), declared by the step, longest first.
 *
 * Evaluation over floats: √ and ln take a real ≥ 0 / > 0 (√(−9) is not
 * written in the Tunisian copy: NaN); a power is whole, or has the base e,
 * or a positive real base with a real exponent; arg is principal, in ]−π, π].
 */
import type { ParseError, ParseErrorCode } from './expression';
import * as Q from './rational';
import {
  c,
  cabs,
  cadd,
  carg,
  cconj,
  cdiv,
  cexp,
  cmul,
  cneg,
  cpowInt,
  csub,
  type C,
  type CEx,
  type ArgPi,
  cis,
  cos12,
  sin12,
  cx,
  cxAbs,
  cxAdd,
  cxArg,
  cxConj,
  cxDiv,
  cxMul,
  cxNeg,
  cxPowInt,
  cxSub,
  CXI,
  rat,
  fromFraction,
  radRational,
  radSqrt,
  cxIsReal,
  R0,
} from './complex';

export const COMPLEX_FUNCTIONS = [
  'sqrt',
  'abs',
  'conj',
  'Re',
  'Im',
  'arg',
  'cos',
  'sin',
  'tan',
  'exp',
  'ln',
] as const;
export type CFn = (typeof COMPLEX_FUNCTIONS)[number];

export type CNode =
  | { t: 'num'; value: number; text: string }
  | { t: 'i' }
  | { t: 'pi' }
  | { t: 'e' }
  | { t: 'var'; name: string }
  | { t: 'neg'; a: CNode }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: CNode; b: CNode; paren?: true }
  | { t: 'call'; fn: CFn; a: CNode };

export type CParseResult =
  | { ok: true; ast: CNode }
  | { ok: false; error: ParseError };

export interface CParseOptions {
  /** Letters and names of the step (z, θ, z_A, z1, z', Δ). */
  names?: readonly string[];
  maxLength?: number;
  maxDepth?: number;
}

type Tok =
  | { k: 'num'; text: string; at: number }
  | { k: 'op'; op: '+' | '-' | '*' | '/' | '^'; at: number }
  | { k: '(' | ')' | 'bar' | 'sqrt' | 'conjbar'; at: number }
  | { k: 'i' | 'pi' | 'e'; at: number }
  | { k: 'var'; name: string; at: number }
  | { k: 'fn'; fn: CFn; at: number };

class Fail extends Error {
  constructor(readonly error: ParseError) {
    super(error.code);
  }
}
const fail = (code: ParseErrorCode, index: number): never => {
  throw new Fail({ code, index });
};

const OPS: Record<string, '+' | '-' | '*' | '/' | '^'> = {
  '+': '+',
  '-': '-',
  '−': '-',
  '*': '*',
  '×': '*',
  '·': '*',
  '⋅': '*',
  '/': '/',
  '÷': '/',
  '^': '^',
};
const SUBSCRIPT_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
/** Subscript digits read as digits (z₁ = z1), the prime ′ as '. */
export function normalizeComplexText(s: string): string {
  return s
    .replace(/[₀-₉]/g, d => String(SUBSCRIPT_DIGITS.indexOf(d)))
    .replace(/[′’]/g, "'");
}

function tokenize(raw: string, names: readonly string[]): Tok[] {
  const input = normalizeComplexText(raw);
  const words: { w: string; make: (at: number) => Tok }[] = [
    ...names.map(n => ({
      w: normalizeComplexText(n),
      make: (at: number): Tok => ({ k: 'var', name: n, at }),
    })),
    // z_A typed from its pad chip reads zA (pack J4): the same name, when no other name is zA.
    ...names
      .filter(n => n.includes('_') && !names.includes(n.replace(/_/g, '')))
      .map(n => ({
        w: normalizeComplexText(n.replace(/_/g, '')),
        make: (at: number): Tok => ({ k: 'var', name: n, at }),
      })),
    ...COMPLEX_FUNCTIONS.map(fn => ({ w: fn, make: (at: number): Tok => ({ k: 'fn', fn, at }) })),
    { w: 'pi', make: (at: number): Tok => ({ k: 'pi', at }) },
  ].sort((a, b) => b.w.length - a.w.length);
  const out: Tok[] = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i]!;
    if (/[ \t  ]/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      const m = /^[0-9]+(?:[.,][0-9]+)?/.exec(input.slice(i))!;
      if (/^[.,]/.test(input.slice(i + m[0].length))) {
        fail('invalid_char', i + m[0].length);
      }
      out.push({ k: 'num', text: m[0].replace(',', '.'), at: i });
      i += m[0].length;
      continue;
    }
    if (Object.hasOwn(OPS, ch)) {
      out.push({ k: 'op', op: OPS[ch]!, at: i });
      i++;
      continue;
    }
    if (ch === '(' || ch === ')') {
      out.push({ k: ch, at: i });
      i++;
      continue;
    }
    if (ch === '|') {
      out.push({ k: 'bar', at: i });
      i++;
      continue;
    }
    if (ch === '√') {
      out.push({ k: 'sqrt', at: i });
      i++;
      continue;
    }
    if (ch === '̄' || ch === '̅') {
      out.push({ k: 'conjbar', at: i });
      i++;
      continue;
    }
    if (ch === 'π') {
      out.push({ k: 'pi', at: i });
      i++;
      continue;
    }
    // A declared name (longest first) may hold digits, _ and ' (z_A, z1, z').
    const hit = words.find(w => input.startsWith(w.w, i));
    if (hit) {
      out.push(hit.make(i));
      i += hit.w.length;
      continue;
    }
    if (ch === 'i') {
      out.push({ k: 'i', at: i });
      i++;
      continue;
    }
    if (ch === 'e') {
      out.push({ k: 'e', at: i });
      i++;
      continue;
    }
    if (/[A-Za-zͰ-Ͽ]/.test(ch)) {
      fail('unknown_identifier', i);
    }
    fail('invalid_char', i);
  }
  return out;
}

class Parser {
  private pos = 0;
  private depth = 0;
  /** Open |…| bars: inside one, a bar closes it. */
  private bars = 0;
  constructor(
    private readonly toks: Tok[],
    private readonly len: number,
    private readonly maxDepth: number,
  ) {}

  parse(): CNode {
    const n = this.expr();
    const extra = this.peek();
    if (extra) {
      fail(extra.k === ')' ? 'unbalanced_paren' : 'unexpected_token', extra.at);
    }
    return n;
  }
  private peek(): Tok | undefined {
    return this.toks[this.pos];
  }
  private here(): number {
    return this.peek()?.at ?? this.len;
  }
  private enter(): void {
    if (++this.depth > this.maxDepth) {
      fail('too_deep', this.here());
    }
  }
  private isOp(ops: readonly string[]): boolean {
    const t = this.peek();
    return t?.k === 'op' && ops.includes(t.op);
  }
  private expr(): CNode {
    this.enter();
    let left = this.term();
    while (this.isOp(['+', '-'])) {
      const op = (this.toks[this.pos++] as { op: '+' | '-' }).op;
      left = { t: 'bin', op, a: left, b: this.term() };
    }
    this.depth--;
    return left;
  }
  private startsAtom(t: Tok | undefined): boolean {
    if (!t) {
      return false;
    }
    if (t.k === 'bar') {
      // Inside |…| a bar closes; outside it opens a new modulus.
      return this.bars === 0;
    }
    return ['(', 'i', 'pi', 'e', 'var', 'fn', 'sqrt'].includes(t.k);
  }
  private term(): CNode {
    let left = this.unary();
    for (;;) {
      if (this.isOp(['*', '/'])) {
        const op = (this.toks[this.pos++] as { op: '*' | '/' }).op;
        left = { t: 'bin', op, a: left, b: this.unary() };
        continue;
      }
      const next = this.peek();
      if (this.startsAtom(next)) {
        left = { t: 'bin', op: '*', a: left, b: this.power() };
        continue;
      }
      if (next?.k === 'num') {
        fail('unexpected_token', next.at);
      }
      return left;
    }
  }
  private unary(): CNode {
    if (this.isOp(['-', '+'])) {
      this.enter();
      const op = (this.toks[this.pos++] as { op: string }).op;
      const arg = this.unary();
      this.depth--;
      return op === '-' ? { t: 'neg', a: arg } : arg;
    }
    return this.power();
  }
  private power(): CNode {
    const base = this.postfix(this.primary());
    if (!this.isOp(['^'])) {
      return base;
    }
    this.pos++;
    return { t: 'bin', op: '^', a: base, b: this.exponent() };
  }
  private exponent(): CNode {
    if (this.isOp(['-', '+'])) {
      this.enter();
      const op = (this.toks[this.pos++] as { op: string }).op;
      const arg = this.exponent();
      this.depth--;
      return op === '-' ? { t: 'neg', a: arg } : arg;
    }
    return this.power();
  }
  /** A bar over the atom: its conjugate. */
  private postfix(n: CNode): CNode {
    let out = n;
    while (this.peek()?.k === 'conjbar') {
      this.pos++;
      out = { t: 'call', fn: 'conj', a: out };
    }
    return out;
  }
  private primary(): CNode {
    const t = this.peek();
    if (!t || t.k === 'op' || t.k === ')' || t.k === 'conjbar') {
      return fail('missing_operand', this.here());
    }
    this.pos++;
    switch (t.k) {
      case 'num':
        return { t: 'num', value: Number(t.text), text: t.text };
      case 'i':
        return { t: 'i' };
      case 'pi':
        return { t: 'pi' };
      case 'e':
        return { t: 'e' };
      case 'var':
        return { t: 'var', name: t.name };
      case 'fn': {
        if (this.peek()?.k !== '(') {
          fail('function_needs_parens', t.at);
        }
        this.pos++;
        return { t: 'call', fn: t.fn, a: this.group(t.at) };
      }
      case 'sqrt': {
        // √ takes the next atom: √3, √(…), √z.
        this.enter();
        const arg = this.postfix(this.primary());
        this.depth--;
        return { t: 'call', fn: 'sqrt', a: arg };
      }
      case 'bar': {
        if (this.bars > 0) {
          return fail('missing_operand', t.at);
        }
        this.bars++;
        const inner = this.expr();
        if (this.peek()?.k !== 'bar') {
          fail('unbalanced_paren', t.at);
        }
        this.pos++;
        this.bars--;
        return { t: 'call', fn: 'abs', a: inner };
      }
      case '(':
        return this.group(t.at);
    }
    return fail('unexpected_token', t.at);
  }
  private group(open: number): CNode {
    const saved = this.bars;
    this.bars = 0;
    const inner = this.expr();
    this.bars = saved;
    if (this.peek()?.k !== ')') {
      fail('unbalanced_paren', open);
    }
    this.pos++;
    // A parenthesized sum stays one term for the form checks.
    return inner.t === 'bin' && (inner.op === '+' || inner.op === '-')
      ? { ...inner, paren: true }
      : inner;
  }
}

export function parseComplex(input: string, opts: CParseOptions = {}): CParseResult {
  const maxLength = opts.maxLength ?? 240;
  try {
    if (input.length > maxLength) {
      fail('too_long', maxLength);
    }
    const toks = tokenize(input, opts.names ?? []);
    if (toks.length === 0) {
      fail('empty', 0);
    }
    return { ok: true, ast: new Parser(toks, input.length, opts.maxDepth ?? 50).parse() };
  } catch (e) {
    if (e instanceof Fail) {
      return { ok: false, error: e.error };
    }
    throw e;
  }
}

/** Fully parenthesized text, for tests and to compare two writings of a form. */
export function cToString(n: CNode): string {
  switch (n.t) {
    case 'num':
      return n.text;
    case 'i':
    case 'pi':
    case 'e':
      return n.t;
    case 'var':
      return n.name;
    case 'neg':
      return `(-${cToString(n.a)})`;
    case 'bin':
      return `(${cToString(n.a)} ${n.op} ${cToString(n.b)})`;
    case 'call':
      return `${n.fn}(${cToString(n.a)})`;
  }
}

export const hasI = (n: CNode): boolean => some(n, m => m.t === 'i');
export const usesNames = (n: CNode, names: readonly string[]): boolean =>
  some(n, m => m.t === 'var' && names.includes(m.name));

export function some(n: CNode, pred: (m: CNode) => boolean): boolean {
  if (pred(n)) {
    return true;
  }
  switch (n.t) {
    case 'neg':
    case 'call':
      return some(n.a, pred);
    case 'bin':
      return some(n.a, pred) || some(n.b, pred);
    default:
      return false;
  }
}

// ---------------------------------------------------------------------------
// Float evaluation

export type CScope = Readonly<Record<string, C>>;

const NAN = c(NaN, NaN);
const isReal = (a: C, tol = 1e-12): boolean =>
  Math.abs(a.im) <= tol * Math.max(1, Math.abs(a.re));

export function evalC(n: CNode, scope: CScope): C {
  switch (n.t) {
    case 'num':
      return c(n.value);
    case 'i':
      return c(0, 1);
    case 'pi':
      return c(Math.PI);
    case 'e':
      return c(Math.E);
    case 'var': {
      const v = scope[n.name];
      return v ?? NAN;
    }
    case 'neg':
      return cneg(evalC(n.a, scope));
    case 'bin': {
      if (n.op === '^') {
        return powC(n.a, evalC(n.b, scope), scope);
      }
      const a = evalC(n.a, scope);
      const b = evalC(n.b, scope);
      switch (n.op) {
        case '+':
          return cadd(a, b);
        case '-':
          return csub(a, b);
        case '*':
          return cmul(a, b);
        case '/':
          return cdiv(a, b);
      }
      return NAN;
    }
    case 'call':
      return callC(n.fn, evalC(n.a, scope));
  }
}

function powC(baseNode: CNode, ex: C, scope: CScope): C {
  if (baseNode.t === 'e') {
    return cexp(ex);
  }
  const base = evalC(baseNode, scope);
  if (isReal(ex) && Number.isInteger(Math.round(ex.re)) && Math.abs(ex.re - Math.round(ex.re)) < 1e-12) {
    return cpowInt(base, Math.round(ex.re));
  }
  if (isReal(base) && base.re > 0 && isReal(ex)) {
    return c(Math.pow(base.re, ex.re));
  }
  return NAN;
}

function callC(fn: CFn, a: C): C {
  switch (fn) {
    case 'sqrt':
      return isReal(a) && a.re >= 0 ? c(Math.sqrt(a.re)) : NAN;
    case 'abs':
      return c(cabs(a));
    case 'conj':
      return cconj(a);
    case 'Re':
      return c(a.re);
    case 'Im':
      return c(a.im);
    case 'arg':
      return c(carg(a));
    case 'exp':
      return cexp(a);
    case 'ln':
      return isReal(a) && a.re > 0 ? c(Math.log(a.re)) : NAN;
    case 'cos':
      // cos z = (e^{iz} + e^{−iz})/2
      return cmul(cadd(cexp(cmul(c(0, 1), a)), cexp(cmul(c(0, -1), a))), c(0.5));
    case 'sin':
      return cdiv(csub(cexp(cmul(c(0, 1), a)), cexp(cmul(c(0, -1), a))), c(0, 2));
    case 'tan':
      return cdiv(callC('sin', a), callC('cos', a));
  }
}

/**
 * The same line read with i² = +1 (split-complex numbers): the value a
 * student gets when he writes i² = 1. Only + − × ÷ and whole powers;
 * anything else is NaN.
 */
export function evalSplit(n: CNode, scope: CScope): C {
  const mul = (a: C, b: C): C => c(a.re * b.re + a.im * b.im, a.re * b.im + a.im * b.re);
  const go = (m: CNode): C => {
    switch (m.t) {
      case 'num':
        return c(m.value);
      case 'i':
        return c(0, 1);
      case 'var':
        return scope[m.name] ?? NAN;
      case 'neg': {
        const v = go(m.a);
        return c(-v.re, -v.im);
      }
      case 'bin': {
        if (m.op === '^') {
          const e = evalC(m.b, scope);
          const k = Math.round(e.re);
          if (!isReal(e) || Math.abs(e.re - k) > 1e-12 || k < 0 || k > 64) {
            return NAN;
          }
          let out = c(1);
          const b = go(m.a);
          for (let j = 0; j < k; j++) {
            out = mul(out, b);
          }
          return out;
        }
        const a = go(m.a);
        const b = go(m.b);
        if (m.op === '+') {
          return c(a.re + b.re, a.im + b.im);
        }
        if (m.op === '-') {
          return c(a.re - b.re, a.im - b.im);
        }
        if (m.op === '*') {
          return mul(a, b);
        }
        // a/b only by a real b
        return b.im === 0 && b.re !== 0 ? c(a.re / b.re, a.im / b.re) : NAN;
      }
      case 'call':
        if (m.fn === 'sqrt') {
          const v = go(m.a);
          return v.im === 0 && v.re >= 0 ? c(Math.sqrt(v.re)) : NAN;
        }
        return NAN;
      default:
        return evalC(m, scope);
    }
  };
  return go(n);
}

// ---------------------------------------------------------------------------
// Exact evaluation (constants only)

/** An exact value: a field element, or a rational multiple of π (real, or times i). */
type X =
  | { k: 'z'; z: CEx }
  | { k: 'pi'; q: ArgPi; i: boolean };

const Z = (z: CEx): X => ({ k: 'z', z });
const asRational = (x: X): Q.Fraction | null =>
  x.k === 'z' && cxIsReal(x.z) ? radRational(x.z.re) : null;
const isIOnly = (z: CEx): Q.Fraction | null => {
  // z = q·i with q rational
  const re = radRational(z.re);
  const im = radRational(z.im);
  return re && re[0] === 0 && im ? im : null;
};

class NotExact extends Error {}
const nx = (): never => {
  throw new NotExact();
};

function exactOfNode(n: CNode, scope: Readonly<Record<string, CEx>>): X {
  switch (n.t) {
    case 'num': {
      const [int, dec = ''] = n.text.split('.');
      return Z(cx(rat(Number(int + dec), 10 ** dec.length)));
    }
    case 'i':
      return Z(CXI);
    case 'pi':
      return { k: 'pi', q: Q.frac(1), i: false };
    case 'e':
      return nx();
    case 'var': {
      const v = scope[n.name];
      return v ? Z(v) : nx();
    }
    case 'neg': {
      const a = exactOfNode(n.a, scope);
      return a.k === 'z' ? Z(cxNeg(a.z)) : { ...a, q: Q.neg(a.q) };
    }
    case 'bin':
      return exactBin(n, scope);
    case 'call':
      return exactCall(n.fn, exactOfNode(n.a, scope));
  }
}

function exactBin(n: Extract<CNode, { t: 'bin' }>, scope: Readonly<Record<string, CEx>>): X {
  if (n.op === '^' && n.a.t === 'e') {
    const w = exactOfNode(n.b, scope);
    if (w.k === 'pi' && w.i) {
      return Z(cis(w.q) ?? nx());
    }
    if (w.k === 'z' && radRational(w.z.re)?.[0] === 0 && radRational(w.z.im)?.[0] === 0) {
      return Z(cx(rat(1)));
    }
    return nx();
  }
  const a = exactOfNode(n.a, scope);
  const b = exactOfNode(n.b, scope);
  switch (n.op) {
    case '+':
    case '-': {
      if (a.k === 'z' && b.k === 'z') {
        return Z(n.op === '+' ? cxAdd(a.z, b.z) : cxSub(a.z, b.z));
      }
      if (a.k === 'pi' && b.k === 'pi' && a.i === b.i) {
        return { k: 'pi', i: a.i, q: n.op === '+' ? Q.add(a.q, b.q) : Q.sub(a.q, b.q) };
      }
      // qπ + 0
      if (a.k === 'pi' && b.k === 'z' && asRational(b)?.[0] === 0) {
        return a;
      }
      return nx();
    }
    case '*':
      return exactTimes(a, b);
    case '/': {
      if (a.k === 'z' && b.k === 'z') {
        return Z(cxDiv(a.z, b.z));
      }
      const q = asRational(b);
      if (a.k === 'pi' && q && q[0] !== 0) {
        return { ...a, q: Q.div(a.q, q) };
      }
      return nx();
    }
    case '^': {
      const e = asRational(b);
      if (a.k === 'z' && e && e[1] === 1) {
        return Z(cxPowInt(a.z, e[0]));
      }
      if (a.k === 'z' && e && e[1] === 2 && e[0] === 1) {
        // x^(1/2) for a rational x ≥ 0
        const r = cxIsReal(a.z) ? radSqrt(a.z.re) : null;
        return r ? Z(cx(r)) : nx();
      }
      return nx();
    }
  }
}

function exactTimes(a: X, b: X): X {
  if (a.k === 'z' && b.k === 'z') {
    return Z(cxMul(a.z, b.z));
  }
  const p = a.k === 'pi' ? a : b;
  const z = a.k === 'pi' ? b : a;
  if (p.k !== 'pi' || z.k !== 'z') {
    return nx();
  }
  const q = asRational(z);
  if (q) {
    return { ...p, q: Q.mul(p.q, q) };
  }
  const qi = isIOnly(z.z);
  if (qi && !p.i) {
    return { k: 'pi', i: true, q: Q.mul(p.q, qi) };
  }
  return nx();
}

function exactCall(fn: CFn, a: X): X {
  if (a.k === 'pi') {
    if (a.i) {
      return nx();
    }
    const k = Q.mul(a.q, Q.frac(12));
    if (k[1] !== 1) {
      return nx();
    }
    if (fn === 'cos') {
      return Z(cx(cos12(k[0])));
    }
    if (fn === 'sin') {
      return Z(cx(sin12(k[0])));
    }
    return nx();
  }
  const z = a.z;
  switch (fn) {
    case 'sqrt': {
      if (!cxIsReal(z)) {
        return nx();
      }
      const r = radSqrt(z.re);
      return r ? Z(cx(r)) : nx();
    }
    case 'abs': {
      const r = cxAbs(z);
      return r ? Z(cx(r)) : nx();
    }
    case 'conj':
      return Z(cxConj(z));
    case 'Re':
      return Z(cx(z.re));
    case 'Im':
      return Z(cx(z.im));
    case 'arg': {
      const q = cxArg(z);
      return q ? { k: 'pi', q, i: false } : nx();
    }
    case 'exp': {
      const q = asRational(a);
      return q && q[0] === 0 ? Z(cx(rat(1))) : nx();
    }
    case 'ln': {
      const q = asRational(a);
      return q && q[0] === 1 && q[1] === 1 ? Z(cx(R0)) : nx();
    }
    default:
      return nx();
  }
}

export type ExactValue =
  | { kind: 'complex'; z: CEx }
  | { kind: 'angle'; q: ArgPi };

/**
 * The exact value of a constant line (no letters), or null when it leaves
 * the field (e, ln 2, π outside an angle, an argument not a multiple of π/12).
 * `scope` gives names their exact values.
 */
export function exactOf(
  n: CNode,
  scope: Readonly<Record<string, CEx>> = {},
): ExactValue | null {
  try {
    const x = exactOfNode(n, scope);
    if (x.k === 'z') {
      return { kind: 'complex', z: x.z };
    }
    return x.i ? null : { kind: 'angle', q: x.q };
  } catch (e) {
    if (e instanceof NotExact || e instanceof Q.EngineError) {
      return null;
    }
    throw e;
  }
}

/** Parse then read exactly; for content texts («1+5i», «2e^(iπ/6)», «sqrt(3)-i»). */
export function exactComplex(
  text: string,
  scope: Readonly<Record<string, CEx>> = {},
): CEx | null {
  const p = parseComplex(text, { names: Object.keys(scope) });
  if (!p.ok) {
    return null;
  }
  const v = exactOf(p.ast, scope);
  return v?.kind === 'complex' ? v.z : null;
}

export { fromFraction };

// ---------------------------------------------------------------------------
// LaTeX (labels, reveals, and his accepted lines in the notebook)

const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
const precOf = (n: CNode): number =>
  n.t === 'bin' ? (n.paren ? 9 : PREC[n.op]!) : n.t === 'neg' ? 1.5 : 9;

function nameLatex(name: string): string {
  const m = /^([A-Za-zͰ-Ͽ])(?:_?([A-Za-z0-9]+))?('*)$/.exec(normalizeComplexText(name));
  if (!m) {
    return name;
  }
  const [, base, sub, primes] = m;
  return `${base}${primes ?? ''}${sub ? `_{${sub}}` : ''}`;
}

export function cLatex(n: CNode): string {
  const wrap = (m: CNode, min: number) => (precOf(m) < min || (m.t === 'bin' && m.paren) ? `\\left(${cLatex(unwrapParen(m))}\\right)` : cLatex(m));
  switch (n.t) {
    case 'num':
      return n.text.replace('.', '{,}');
    case 'i':
      return 'i';
    case 'pi':
      return '\\pi';
    case 'e':
      return 'e';
    case 'var':
      return nameLatex(n.name);
    case 'neg':
      return `-${wrap(n.a, 2)}`;
    case 'bin': {
      switch (n.op) {
        case '+':
          return `${cLatex(n.a)} + ${wrap(n.b, 1)}`;
        case '-':
          return `${cLatex(n.a)} - ${wrap(n.b, 2)}`;
        case '*': {
          const right = wrap(n.b, 2);
          const explicit = n.b.t === 'num' || (n.b.t === 'neg');
          return `${wrap(n.a, 2)}${explicit ? ' \\times ' : ' '}${right}`;
        }
        case '/':
          return `\\frac{${cLatex(unwrapParen(n.a))}}{${cLatex(unwrapParen(n.b))}}`;
        case '^':
          return `${wrap(n.a, 5)}^{${cLatex(unwrapParen(n.b))}}`;
      }
      return '';
    }
    case 'call': {
      const a = cLatex(unwrapParen(n.a));
      switch (n.fn) {
        case 'sqrt':
          return `\\sqrt{${a}}`;
        case 'abs':
          return `\\left|${a}\\right|`;
        case 'conj':
          return `\\overline{${a}}`;
        case 'Re':
          return `\\mathrm{Re}\\left(${a}\\right)`;
        case 'Im':
          return `\\mathrm{Im}\\left(${a}\\right)`;
        case 'arg':
          return `\\arg\\left(${a}\\right)`;
        default:
          return `\\${n.fn}\\left(${a}\\right)`;
      }
    }
  }
}

function unwrapParen(n: CNode): CNode {
  return n.t === 'bin' && n.paren ? { t: 'bin', op: n.op, a: n.a, b: n.b } : n;
}

/** A whole complex line in LaTeX (sides joined by = or ≡); the raw text if a side does not read. */
export function complexLineLatex(raw: string, names: readonly string[] = []): string {
  const tail = /\s*\[\s*(\d*)\s*(?:π|pi)\s*\]\s*$/.exec(raw);
  const body = tail ? raw.slice(0, tail.index) : raw;
  const seps = body.match(/[=≡]/g) ?? [];
  const sides = body.split(/[=≡]/);
  const out = sides.map(s => {
    const p = parseComplex(s.trim(), { names });
    return p.ok ? cLatex(p.ast) : s.trim();
  });
  let latex = out[0] ?? '';
  seps.forEach((sep, k) => {
    latex += sep === '=' ? ' = ' : ' \\equiv ';
    latex += out[k + 1] ?? '';
  });
  return tail ? `${latex}\\ [${tail[1] ?? ''}\\pi]` : latex;
}
