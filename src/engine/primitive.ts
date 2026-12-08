/**
 * Primitives (pack C, `tpl.primitive`, docs/content/C_PACK_PLAN.md): a
 * primitive is checked by its derivative, never found by a symbolic
 * integrator.
 *
 * - `checkPrimitive`: the content's F₀ has F₀′ = f (numeric derivative) at
 *   points where both are defined; too few such points is an error.
 * - `differByConstant`: his F and the content's F₀ differ by a constant on
 *   the interval (one value of F − F₀ at every sample of the moving letter,
 *   for each value of the other letters: a constant k he wrote, a
 *   parameter, a constant of the exercise). Same derivative on an interval
 *   is the same thing, and the difference is the cleaner number to compare.
 *
 * Nothing here grades: src/method/exprLine.ts says what his line is.
 */
import { evaluateReal, type Node } from './expression';
import { rng } from './expression/equivalence';

type Scope = Readonly<Record<string, number>>;

const value = (n: Node, scope: Scope): number => {
  try {
    const v = evaluateReal(n, scope);
    return Number.isFinite(v) ? v : Number.NaN;
  } catch {
    return Number.NaN;
  }
};

/** d/dv of n at the scope, by the central difference. */
export function derivativeIn(n: Node, scope: Scope, v: string): number {
  const x = scope[v]!;
  const h = 1e-5 * Math.max(1, Math.abs(x));
  return (value(n, { ...scope, [v]: x + h }) - value(n, { ...scope, [v]: x - h })) / (2 * h);
}

/** The second derivative in v, by the central difference. */
export function secondDerivativeIn(n: Node, scope: Scope, v: string): number {
  const x = scope[v]!;
  const h = 1e-4 * Math.max(1, Math.abs(x));
  return (
    (value(n, { ...scope, [v]: x + h }) -
      2 * value(n, scope) +
      value(n, { ...scope, [v]: x - h })) /
    (h * h)
  );
}

export type PrimitiveCheck =
  | { ok: true; compared: number }
  | { ok: false; at: Scope; want: number; got: number }
  | { ok: false; reason: 'too_few_points'; compared: number };

/**
 * F′ = f at every scope where both are defined around the point (the
 * scopes carry the moving letter `v` and any other letter).
 */
export function checkPrimitive(
  F: Node,
  f: Node,
  scopes: readonly Scope[],
  v = 'x',
  minPoints = 4,
): PrimitiveCheck {
  let compared = 0;
  for (const s of scopes) {
    const want = value(f, s);
    const got = derivativeIn(F, s, v);
    if (!Number.isFinite(want) || !Number.isFinite(got)) {
      continue;
    }
    if (Math.abs(want - got) > 1e-5 * Math.max(1, Math.abs(want))) {
      return { ok: false, at: s, want, got };
    }
    compared++;
  }
  return compared < minPoints
    ? { ok: false, reason: 'too_few_points', compared }
    : { ok: true, compared };
}

export interface ConstantOptions {
  /** The letter that moves (x, t): F − F₀ must not depend on it. */
  variable: string;
  /** Where the moving letter is sampled. */
  range: readonly [number, number];
  /** The other letters and where each is sampled (a constant k, a parameter). */
  others?: Readonly<Record<string, readonly [number, number]>>;
  /** The exercise's constants, one record per case (α, φ): read in every case. */
  cases?: readonly Scope[];
  /** Samples to skip (a pole, a point outside the interval). */
  skip?: (scope: Scope) => boolean;
  seed?: number;
}

export type ConstantVerdict =
  | { verdict: 'yes'; checked: number }
  | { verdict: 'no'; at: Scope }
  | { verdict: 'unknown' };

/**
 * a − b takes one value for every value of the moving letter (within the
 * floats' error), for each draw of the other letters and in each case.
 */
export function differByConstant(
  a: Node,
  b: Node,
  o: ConstantOptions,
): ConstantVerdict {
  const next = rng(o.seed ?? 7177);
  const [lo, hi] = o.range;
  const others = Object.entries(o.others ?? {});
  const each = o.cases && o.cases.length > 0 ? o.cases : [{}];
  let checked = 0;
  for (let d = 0; d < (others.length > 0 ? 4 : 1); d++) {
    const draw: Record<string, number> = {};
    for (const [name, [l, h]] of others) {
      draw[name] = l + (h - l) * next();
    }
    for (const c of each) {
      let ref: number | null = null;
      let refScale = 1;
      let defined = 0;
      for (let i = 0; i < 28; i++) {
        const x = i < 4 ? lo + ((hi - lo) * (i + 0.31)) / 4 : lo + (hi - lo) * next();
        const scope = { ...draw, ...c, [o.variable]: x };
        if (o.skip?.(scope)) {
          continue;
        }
        const va = value(a, scope);
        const vb = value(b, scope);
        if (!Number.isFinite(va) || !Number.isFinite(vb)) {
          continue;
        }
        const diff = va - vb;
        const scale = Math.max(1, Math.abs(va), Math.abs(vb));
        if (ref === null) {
          ref = diff;
          refScale = scale;
        } else if (Math.abs(diff - ref) > 1e-9 * Math.max(scale, refScale)) {
          return { verdict: 'no', at: scope };
        }
        defined++;
      }
      checked += defined;
      if (defined < 6) {
        return { verdict: 'unknown' };
      }
    }
  }
  return { verdict: 'yes', checked };
}
