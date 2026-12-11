/**
 * Exact fractions for probability answers (no floating point drift).
 * Numbers stay JS numbers; anything past 2^53 throws instead of losing precision.
 */
export type Fraction = readonly [num: number, den: number];

export class EngineError extends Error {
  override name = 'EngineError';
}

function assertSafe(n: number): number {
  if (!Number.isSafeInteger(n)) {
    throw new EngineError(`integer out of safe range: ${n}`);
  }
  return n;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

/** Reduced fraction with a positive denominator. */
export function frac(num: number, den = 1): Fraction {
  assertSafe(num);
  assertSafe(den);
  if (den === 0) {
    throw new EngineError('zero denominator');
  }
  const g = gcd(num, den) || 1;
  const sign = den < 0 ? -1 : 1;
  // `+ 0` turns -0 into 0 so results compare equal with toEqual.
  return [(sign * num) / g + 0, (sign * den) / g];
}

export const add = (a: Fraction, b: Fraction): Fraction =>
  frac(
    assertSafe(a[0] * b[1]) + assertSafe(b[0] * a[1]),
    assertSafe(a[1] * b[1]),
  );
export const neg = (a: Fraction): Fraction => frac(-a[0], a[1]);
export const sub = (a: Fraction, b: Fraction): Fraction => add(a, neg(b));
export const mul = (a: Fraction, b: Fraction): Fraction =>
  frac(assertSafe(a[0] * b[0]), assertSafe(a[1] * b[1]));
export function div(a: Fraction, b: Fraction): Fraction {
  if (b[0] === 0) {
    throw new EngineError('division by zero');
  }
  return mul(a, [b[1], b[0]]);
}
/** Integer power (negative exponents allowed when the base is non-zero). */
export function pow(a: Fraction, e: number): Fraction {
  if (!Number.isInteger(e)) {
    throw new EngineError('non-integer exponent');
  }
  const base = e < 0 ? div([1, 1], a) : a;
  let out: Fraction = [1, 1];
  for (let i = 0; i < Math.abs(e); i++) {
    out = mul(out, base);
  }
  return out;
}
export const compare = (a: Fraction, b: Fraction): number =>
  Math.sign(assertSafe(a[0] * b[1]) - assertSafe(b[0] * a[1]));
/**
 * Equal reduced fractions have equal parts, so no cross product is formed:
 * (19/20)^10 against itself fits even though 19^10 x 20^10 does not.
 */
export function equals(a: Fraction, b: Fraction): boolean {
  const x = frac(a[0], a[1]);
  const y = frac(b[0], b[1]);
  return x[0] === y[0] && x[1] === y[1];
}
export const toNumber = (a: Fraction): number => a[0] / a[1];

/** Smallest integer >= a (integer arithmetic, den > 0 after `frac`). */
export function ceil(a: Fraction): number {
  const [num, den] = frac(a[0], a[1]);
  const r = ((num % den) + den) % den;
  return (num - r) / den + (r === 0 ? 0 : 1);
}

/**
 * C(n, k), exact whenever the result is a safe integer; an EngineError
 * otherwise (never a rounded value). Each step is
 * C(m + 1, i) = C(m, i - 1) (m + 1) / i with the common factor of C(m, i - 1)
 * and i removed first, so the only product formed is the next coefficient
 * itself. The coefficients grow with i (k is first reduced to min(k, n - k)),
 * so every intermediate fits when the result does.
 */
export function choose(n: number, k: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || n < 0) {
    throw new EngineError('choose needs non-negative integers');
  }
  if (k > n) {
    return 0;
  }
  const small = Math.min(k, n - k);
  let out = 1;
  for (let i = 1; i <= small; i++) {
    const top = n - small + i;
    const g = gcd(out, i);
    // i / g divides top: i divides out x top and out / g is coprime to i / g.
    out = assertSafe((out / g) * (top / (i / g)));
  }
  return out;
}
