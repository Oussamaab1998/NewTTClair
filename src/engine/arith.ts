/**
 * Arithmetic on whole numbers (pack K, `engine.arith`, docs/content/PACK_K_PLAN.md):
 * Euclidean division, PGCD and PPCM, primes and factorisation, divisors,
 * Euclid's ladder, Bézout's coefficients, residues and powers modulo n,
 * ax ≡ b [n], systems of two congruences, ax + by = c, bases, and the
 * digits of a long division. Everything is BigInt, so 3^2024 and
 * 2^(2^10) are exact; nothing is rounded.
 *
 * Also a small reader of whole-number expressions (`readIntExpr`): digits,
 * letters, + − × ^, brackets, implicit products (2n, 6(…), n(n+1)), PGCD( ; )
 * and PPCM( ; ), and the infix ∧ and ∨ of 3ème. It never evaluates text as
 * code (CLAUDE.md, hard rule 2).
 */
import { EngineError } from './rational';

export const B0 = BigInt(0);
export const B1 = BigInt(1);
const B2 = BigInt(2);

export type Int = bigint;
export const big = (n: number | bigint): bigint => {
  if (typeof n === 'bigint') {
    return n;
  }
  if (!Number.isSafeInteger(n)) {
    throw new EngineError(`${n} is not a whole number`);
  }
  return BigInt(n);
};

export const abs = (a: bigint): bigint => (a < B0 ? -a : a);

/** a mod n in 0 … |n| − 1 (n ≠ 0), whatever the sign of a. */
export function mod(a: bigint, n: bigint): bigint {
  if (n === B0) {
    throw new EngineError('modulo 0');
  }
  const m = abs(n);
  const r = a % m;
  return r < B0 ? r + m : r;
}

/** The Euclidean division of a by b ≠ 0: a = bq + r with 0 ≤ r < |b|. */
export function divmod(a: bigint, b: bigint): { q: bigint; r: bigint } {
  const r = mod(a, b);
  return { q: (a - r) / b, r };
}

export function gcd(a: bigint, b: bigint): bigint {
  let x = abs(a);
  let y = abs(b);
  while (y !== B0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export function lcm(a: bigint, b: bigint): bigint {
  if (a === B0 || b === B0) {
    return B0;
  }
  return abs(a / gcd(a, b) * b);
}

/** Trial division is enough for the numbers of a paper; above 10^14 it refuses. */
const MAX_FACTOR = BigInt('100000000000000');

export function isPrime(n: bigint): boolean {
  if (n < B2) {
    return false;
  }
  if (n > MAX_FACTOR) {
    throw new EngineError('too large to test');
  }
  for (let d = B2; d * d <= n; d += d === B2 ? B1 : B2) {
    if (n % d === B0) {
      return false;
    }
  }
  return true;
}

export interface PrimePower {
  p: bigint;
  e: number;
}

/** n ≥ 2 as primes and exponents, smallest prime first. */
export function factorise(n: bigint): PrimePower[] {
  let m = abs(n);
  if (m < B2) {
    return [];
  }
  if (m > MAX_FACTOR) {
    throw new EngineError('too large to factorise');
  }
  const out: PrimePower[] = [];
  for (let d = B2; d * d <= m; d += d === B2 ? B1 : B2) {
    let e = 0;
    while (m % d === B0) {
      m /= d;
      e += 1;
    }
    if (e > 0) {
      out.push({ p: d, e });
    }
  }
  if (m > B1) {
    out.push({ p: m, e: 1 });
  }
  return out;
}

/** The positive divisors of n ≠ 0, in order. */
export function divisors(n: bigint): bigint[] {
  let ds: bigint[] = [B1];
  for (const { p, e } of factorise(n)) {
    const next: bigint[] = [];
    for (const d of ds) {
      let q = B1;
      for (let i = 0; i <= e; i += 1) {
        next.push(d * q);
        q *= p;
      }
    }
    ds = next;
  }
  return ds.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

export const divisorCount = (n: bigint): number =>
  factorise(n).reduce((c, { e }) => c * (e + 1), 1);

export interface EuclidRow {
  a: bigint;
  b: bigint;
  q: bigint;
  r: bigint;
}

/** Euclid's ladder of a and b > 0: each row a = b × q + r, down to r = 0. */
export function euclidSteps(a: bigint, b: bigint): EuclidRow[] {
  if (b <= B0 || a < B0) {
    throw new EngineError('the ladder needs a ≥ 0 and b > 0');
  }
  const rows: EuclidRow[] = [];
  let x = a;
  let y = b;
  for (;;) {
    const { q, r } = divmod(x, y);
    rows.push({ a: x, b: y, q, r });
    if (r === B0) {
      return rows;
    }
    [x, y] = [y, r];
  }
}

/** au + bv = d = PGCD(a, b), from the ladder read back up. */
export function bezout(a: bigint, b: bigint): { u: bigint; v: bigint; d: bigint } {
  let [r0, r1] = [a, b];
  let [u0, u1] = [B1, B0];
  let [v0, v1] = [B0, B1];
  while (r1 !== B0) {
    const q = r0 / r1;
    [r0, r1] = [r1, r0 - q * r1];
    [u0, u1] = [u1, u0 - q * u1];
    [v0, v1] = [v1, v0 - q * v1];
  }
  return r0 < B0 ? { u: -u0, v: -v0, d: -r0 } : { u: u0, v: v0, d: r0 };
}

/** a^e mod n (e ≥ 0), by squaring: 3^2024 mod 5 is instant. */
export function modPow(a: bigint, e: bigint, n: bigint): bigint {
  if (e < B0) {
    throw new EngineError('a negative exponent');
  }
  const m = abs(n);
  if (m === B1) {
    return B0;
  }
  let base = mod(a, m);
  let x = e;
  let out = B1;
  while (x > B0) {
    if (x % B2 === B1) {
      out = (out * base) % m;
    }
    base = (base * base) % m;
    x /= B2;
  }
  return out;
}

/** The inverse of a modulo n, or null when PGCD(a, n) ≠ 1. */
export function inverseMod(a: bigint, n: bigint): bigint | null {
  const { u, d } = bezout(mod(a, n), abs(n));
  return d === B1 ? mod(u, n) : null;
}

/**
 * The residues of a^k modulo n, k = 0, 1, 2, …: the first `start` terms are
 * before the cycle, then the cycle of length `period` repeats.
 */
export function powerCycle(a: bigint, n: bigint): { residues: bigint[]; start: number; period: number } {
  const seen = new Map<string, number>();
  const residues: bigint[] = [];
  let x = mod(B1, n);
  for (let k = 0; ; k += 1) {
    const key = x.toString();
    const at = seen.get(key);
    if (at !== undefined) {
      return { residues, start: at, period: k - at };
    }
    seen.set(key, k);
    residues.push(x);
    x = mod(x * a, n);
  }
}

/** The residues x in 0 … n − 1 with a·x ≡ b [n] (empty when there is none). */
export function solveLinearCongruence(a: bigint, b: bigint, n: bigint): bigint[] {
  const m = abs(n);
  const d = gcd(a, m);
  if (mod(b, d) !== B0) {
    return [];
  }
  const m1 = m / d;
  const x0 = m1 === B1 ? B0 : mod((b / d) * inverseMod(a / d, m1)!, m1);
  const out: bigint[] = [];
  for (let k = B0; k < d; k += B1) {
    out.push(x0 + k * m1);
  }
  return out;
}

/**
 * x ≡ r1 [n1] and x ≡ r2 [n2]: x ≡ r [m] (m = PPCM(n1, n2)), or null when
 * the two do not meet.
 */
export function crt(r1: bigint, n1: bigint, r2: bigint, n2: bigint): { r: bigint; m: bigint } | null {
  const d = gcd(n1, n2);
  if (mod(r2 - r1, d) !== B0) {
    return null;
  }
  const m = lcm(n1, n2);
  const k = solveLinearCongruence(n1, r2 - r1, n2)[0]!;
  return { r: mod(r1 + n1 * k, m), m };
}

/**
 * ax + by = c: none (PGCD(a, b) does not divide c), or every solution
 * x = x0 + dx·k, y = y0 + dy·k, k ∈ ℤ (dx = b/d, dy = −a/d), with the
 * particular solution closest to 0 in x.
 */
export function dioph(
  a: bigint,
  b: bigint,
  c: bigint,
): { x0: bigint; y0: bigint; dx: bigint; dy: bigint } | null {
  if (a === B0 || b === B0) {
    throw new EngineError('ax + by = c with a and b not 0');
  }
  const { u, v, d } = bezout(a, b);
  if (mod(c, d) !== B0) {
    return null;
  }
  const t = c / d;
  const dx = b / d;
  const dy = -a / d;
  // Move x0 into 0 … |dx| − 1.
  const x1 = u * t;
  const k = (mod(x1, dx) - x1) / dx;
  return { x0: x1 + k * dx, y0: v * t + k * dy, dx, dy };
}

const DIGITS = '0123456789ABCDEF';

/** n ≥ 0 written in base 2 … 16 (A … F above 9). */
export function toBase(n: bigint, base: number): string {
  if (base < 2 || base > 16 || n < B0) {
    throw new EngineError('base 2 … 16 and n ≥ 0');
  }
  if (n === B0) {
    return '0';
  }
  const b = big(base);
  let out = '';
  let x = n;
  while (x > B0) {
    out = DIGITS[Number(x % b)]! + out;
    x /= b;
  }
  return out;
}

/** The value of the digits `s` in base 2 … 16, or null if a digit is too large. */
export function fromBase(s: string, base: number): bigint | null {
  const b = big(base);
  let out = B0;
  for (const c of s.toUpperCase()) {
    const d = DIGITS.indexOf(c);
    if (d < 0 || d >= base) {
      return null;
    }
    out = out * b + big(d);
  }
  return s.length > 0 ? out : null;
}

/**
 * The long division of p by q > 0 (p ≥ 0): the integer part, then each
 * decimal digit with the remainder it leaves, until the remainder is 0
 * (`ends`) or a remainder comes back (the period starts at `periodFrom`).
 */
export function longDivision(
  p: bigint,
  q: bigint,
  maxDigits = 60,
): { int: bigint; digits: number[]; remainders: bigint[]; ends: boolean; periodFrom: number | null } {
  if (q <= B0 || p < B0) {
    throw new EngineError('p ≥ 0 and q > 0');
  }
  const ten = big(10);
  const { q: int, r: r0 } = divmod(p, q);
  const digits: number[] = [];
  const remainders: bigint[] = [r0];
  const seen = new Map<string, number>([[r0.toString(), 0]]);
  let r = r0;
  while (r !== B0 && digits.length < maxDigits) {
    const d = (r * ten) / q;
    r = (r * ten) % q;
    digits.push(Number(d));
    const at = seen.get(r.toString());
    remainders.push(r);
    if (at !== undefined && r !== B0) {
      return { int, digits, remainders, ends: false, periodFrom: at };
    }
    seen.set(r.toString(), digits.length);
  }
  return { int, digits, remainders, ends: r === B0, periodFrom: null };
}

/** p/q is a decimal number: q / PGCD(p, q) has no prime but 2 and 5. */
export function isDecimal(p: bigint, q: bigint): boolean {
  let d = abs(q / gcd(p, q));
  for (const f of [B2, big(5)]) {
    while (d % f === B0) {
      d /= f;
    }
  }
  return d === B1;
}

// ---------------------------------------------------------------------------
// Whole-number expressions.

export type IntExpr =
  | { k: 'num'; v: bigint }
  | { k: 'var'; name: string }
  | { k: 'neg'; a: IntExpr }
  | { k: 'add' | 'sub' | 'mul' | 'pow'; a: IntExpr; b: IntExpr }
  /** PGCD and PPCM; `infix`: written a ∧ b, a ∨ b (3ème), not PGCD(a ; b). */
  | { k: 'gcd' | 'lcm'; a: IntExpr; b: IntExpr; infix?: true };

/** A letter of a whole-number line: one small Latin letter. */
const LETTER = /^[a-z]$/;

/** The line's text as tokens; spaces and the pad's × · − are normalised. */
function tokens(raw: string): string[] | null {
  const s = raw
    .replace(/[×·]/g, '*')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');
  const out: string[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    const num = /^[0-9]+/.exec(s.slice(i));
    if (num) {
      out.push(num[0]);
      i += num[0].length;
      continue;
    }
    const fn = /^(pgcd|ppcm|PGCD|PPCM)(?=\()/.exec(s.slice(i));
    if (fn) {
      out.push(fn[0].toLowerCase());
      i += fn[0].length;
      continue;
    }
    if ('+-*^(),;∧∨'.includes(c) || LETTER.test(c)) {
      out.push(c);
      i += 1;
      continue;
    }
    return null;
  }
  return out;
}

/**
 * Reads a whole-number expression, or null. Precedence: ∧ ∨ (lowest), then
 * + −, then × and implicit products, then unary −, then ^ (right to left).
 */
export function readIntExpr(raw: string, letters: readonly string[] = []): IntExpr | null {
  const ts = tokens(raw);
  if (!ts || ts.length === 0) {
    return null;
  }
  let i = 0;
  const peek = () => ts[i];
  const eat = (t: string) => {
    if (ts[i] === t) {
      i += 1;
      return true;
    }
    return false;
  };
  const fail = (): never => {
    throw new Error('syntax');
  };
  const meet = (): IntExpr => {
    let a = sum();
    for (;;) {
      if (eat('∧')) {
        a = { k: 'gcd', a, b: sum(), infix: true };
      } else if (eat('∨')) {
        a = { k: 'lcm', a, b: sum(), infix: true };
      } else {
        return a;
      }
    }
  };
  const sum = (): IntExpr => {
    let a = product();
    for (;;) {
      if (eat('+')) {
        a = { k: 'add', a, b: product() };
      } else if (eat('-')) {
        a = { k: 'sub', a, b: product() };
      } else {
        return a;
      }
    }
  };
  const startsAtom = (t: string | undefined) =>
    t !== undefined && (t === '(' || t === 'pgcd' || t === 'ppcm' || /^[0-9]/.test(t) || LETTER.test(t));
  const product = (): IntExpr => {
    let a = unary();
    for (;;) {
      if (eat('*')) {
        a = { k: 'mul', a, b: unary() };
      } else if (startsAtom(peek())) {
        // 2n, 6(…), n(n+1), (n+1)(n+2); never «2 3».
        if (/^[0-9]/.test(peek()!) && (a.k === 'num' || (a.k === 'pow' && a.a.k === 'num'))) {
          fail();
        }
        a = { k: 'mul', a, b: power() };
      } else {
        return a;
      }
    }
  };
  const unary = (): IntExpr => {
    if (eat('-')) {
      return { k: 'neg', a: unary() };
    }
    if (eat('+')) {
      return unary();
    }
    return power();
  };
  const power = (): IntExpr => {
    const a = atom();
    if (eat('^')) {
      return { k: 'pow', a, b: eat('-') ? { k: 'neg', a: power() } : power() };
    }
    return a;
  };
  const atom = (): IntExpr => {
    const t = peek();
    if (t === undefined) {
      return fail();
    }
    if (/^[0-9]/.test(t)) {
      i += 1;
      return { k: 'num', v: BigInt(t) };
    }
    if (LETTER.test(t)) {
      if (!letters.includes(t)) {
        return fail();
      }
      i += 1;
      return { k: 'var', name: t };
    }
    if (t === 'pgcd' || t === 'ppcm') {
      i += 1;
      if (!eat('(')) {
        fail();
      }
      const a = meet();
      if (!eat(';') && !eat(',')) {
        fail();
      }
      const b = meet();
      if (!eat(')')) {
        fail();
      }
      return { k: t === 'pgcd' ? 'gcd' : 'lcm', a, b };
    }
    if (eat('(')) {
      const a = meet();
      if (!eat(')')) {
        fail();
      }
      return a;
    }
    return fail();
  };
  try {
    const e = meet();
    return i === ts.length ? e : null;
  } catch {
    return null;
  }
}

/** The largest power a line may compute exactly (bits); above, «=» is compared modulo primes. */
const MAX_BITS = 200000;

export class TooLarge extends Error {
  override name = 'TooLarge';
}

const bitsOf = (a: bigint) => abs(a).toString(16).length * 4;

/** Its exact value (letters from `env`); TooLarge when a power is too large, EngineError for 2^(−1). */
export function evalInt(e: IntExpr, env: Readonly<Record<string, bigint>> = {}): bigint {
  switch (e.k) {
    case 'num':
      return e.v;
    case 'var': {
      const v = env[e.name];
      if (v === undefined) {
        throw new EngineError(`no value for ${e.name}`);
      }
      return v;
    }
    case 'neg':
      return -evalInt(e.a, env);
    case 'add':
      return evalInt(e.a, env) + evalInt(e.b, env);
    case 'sub':
      return evalInt(e.a, env) - evalInt(e.b, env);
    case 'mul':
      return evalInt(e.a, env) * evalInt(e.b, env);
    case 'gcd':
      return gcd(evalInt(e.a, env), evalInt(e.b, env));
    case 'lcm':
      return lcm(evalInt(e.a, env), evalInt(e.b, env));
    case 'pow': {
      const a = evalInt(e.a, env);
      const x = evalInt(e.b, env);
      if (x < B0) {
        throw new EngineError('a negative exponent');
      }
      if (abs(a) > B1 && big(bitsOf(a)) * x > big(MAX_BITS)) {
        throw new TooLarge('too large');
      }
      return a ** x;
    }
  }
}

/** Its value modulo n (powers by squaring, so 3^2024 is instant); PGCD and PPCM are computed exactly. */
export function evalMod(e: IntExpr, n: bigint, env: Readonly<Record<string, bigint>> = {}): bigint {
  switch (e.k) {
    case 'num':
      return mod(e.v, n);
    case 'var':
      return mod(evalInt(e, env), n);
    case 'neg':
      return mod(-evalMod(e.a, n, env), n);
    case 'add':
      return mod(evalMod(e.a, n, env) + evalMod(e.b, n, env), n);
    case 'sub':
      return mod(evalMod(e.a, n, env) - evalMod(e.b, n, env), n);
    case 'mul':
      return mod(evalMod(e.a, n, env) * evalMod(e.b, n, env), n);
    case 'gcd':
    case 'lcm':
      return mod(evalInt(e, env), n);
    case 'pow':
      return modPow(evalMod(e.a, n, env), evalInt(e.b, env), n);
  }
}

/** Three large primes: two sides too large to compute are equal when they agree modulo all three. */
const CHECK_PRIMES = ['1000000007', '998244353', '2147483647'].map(s => BigInt(s));

/** Do two expressions have the same value (exactly, or modulo the check primes when too large)? */
export function sameInt(a: IntExpr, b: IntExpr, env: Readonly<Record<string, bigint>> = {}): boolean {
  try {
    return evalInt(a, env) === evalInt(b, env);
  } catch (e) {
    if (!(e instanceof TooLarge)) {
      throw e;
    }
    return CHECK_PRIMES.every(p => evalMod(a, p, env) === evalMod(b, p, env));
  }
}

/** The letters an expression uses. */
export function lettersOf(e: IntExpr, out = new Set<string>()): Set<string> {
  if (e.k === 'var') {
    out.add(e.name);
  } else if (e.k === 'neg') {
    lettersOf(e.a, out);
  } else if (e.k !== 'num') {
    lettersOf(e.a, out);
    lettersOf(e.b, out);
  }
  return out;
}

/** Is it written as a plain whole number (−3, 42), with no operation? */
export const isPlainNumber = (e: IntExpr): boolean =>
  e.k === 'num' || (e.k === 'neg' && e.a.k === 'num');

/** Is it a product of prime powers (2^2 × 3^2 × 7^2 × 11), each prime once? */
export function isPrimeProduct(e: IntExpr): boolean {
  const seen = new Set<string>();
  const ok = (f: IntExpr): boolean => {
    if (f.k === 'mul') {
      return ok(f.a) && ok(f.b);
    }
    const p = f.k === 'num' ? f.v : f.k === 'pow' && f.a.k === 'num' && f.b.k === 'num' ? f.a.v : null;
    if (p === null || !isPrime(p) || seen.has(p.toString())) {
      return false;
    }
    seen.add(p.toString());
    return true;
  };
  return ok(e);
}
