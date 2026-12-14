/**
 * Equivalence by numeric samples: two expressions are "equivalent" when they
 * agree at every sample point where both are defined. This is a strong
 * heuristic, not a proof (see README.md).
 */
import { equals, toNumber } from '../rational';
import { evaluateLog, sameOnLogScale } from '../logScale';
import { evaluateExact, evaluateReal } from './evaluate';
import type { Node } from './parse';

export interface EquivalenceOptions {
  variables?: readonly string[];
  /** Random points added after the fixed "nice" points. */
  randomSamples?: number;
  relTol?: number;
  absTol?: number;
  /** Minimum number of points where both sides are defined. */
  minPoints?: number;
  seed?: number;
  /** Sample points to ignore (e.g. too close to a singularity). */
  skip?: (scope: Record<string, number>) => boolean;
  /**
   * Where the random points are drawn (default [−10, 10]): a line that holds
   * only on an interval (`on`, src/method/exprLine.ts) is sampled there.
   */
  range?: readonly [number, number];
  /**
   * A sample range per letter (pack B1, lines in a, b, λ…: λ > 0 is drawn
   * on its own interval); a letter not named here uses `range`.
   */
  ranges?: Readonly<Record<string, readonly [number, number]>>;
  /**
   * Letters that take whole values only (`line.param`: xˢ − 1 with s whole),
   * from min to max: their samples are whole numbers of that range.
   */
  whole?: Readonly<Record<string, readonly [number, number]>>;
  /**
   * The values of the exercise's constants (`line.relation_const`: α the zero
   * of g, a and b known by their sum and product), one record per case: every
   * sample is read in every case, so a line holds only when it holds in all.
   */
  cases?: readonly Readonly<Record<string, number>>[];
  /**
   * Pack B2-line (`tpl.numbers`): a value too large or too small for a float
   * (a²⁰²⁶ × b²⁰²⁵) is compared on a log scale (src/engine/logScale.ts)
   * instead of being skipped. Absent: off, as before.
   */
  logScale?: boolean;
}

export type EquivalenceResult =
  | {
      verdict: 'equivalent';
      checkedPoints: number;
      /** One side is defined at a point where the other is not. */
      domainDiffers: boolean;
    }
  | {
      verdict: 'different';
      counterexample: { scope: Record<string, number>; a: number; b: number };
    }
  | { verdict: 'undetermined'; reason: 'too_few_points' };

// Simple values first so a counterexample reads well ("with x = 1 you get ...").
const NICE_POINTS = [1, 2, -1, 0.5, 3, -2, 1.5, -0.5, 0, 4, -3, 0.25];

/** Small deterministic PRNG (mulberry32). */
/* eslint-disable no-bitwise -- integer hashing is the point here */
export function rng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* eslint-enable no-bitwise */

interface Draw {
  range: readonly [number, number];
  ranges?: Readonly<Record<string, readonly [number, number]>>;
  whole?: Readonly<Record<string, readonly [number, number]>>;
}

function samplePoints(
  variables: readonly string[],
  randomCount: number,
  seed: number,
  draw: Draw = { range: [-10, 10] },
): Record<string, number>[] {
  const points: Record<string, number>[] = [];
  const wholeOf = (v: string) => draw.whole?.[v];
  NICE_POINTS.forEach((_, i) => {
    // Offset per variable so x and y do not always take the same value.
    points.push(
      Object.fromEntries(
        variables.map((v, k) => {
          const w = wholeOf(v);
          if (w) {
            const span = w[1] - w[0] + 1;
            return [v, w[0] + ((i + 3 * k) % span)];
          }
          return [v, NICE_POINTS[(i + 3 * k) % NICE_POINTS.length]!];
        }),
      ),
    );
  });
  const next = rng(seed);
  for (let i = 0; i < randomCount; i++) {
    points.push(
      Object.fromEntries(
        variables.map(v => {
          const w = wholeOf(v);
          if (w) {
            return [v, w[0] + Math.floor((w[1] - w[0] + 1) * next())];
          }
          const [lo, hi] = draw.ranges?.[v] ?? draw.range;
          return [v, lo + (hi - lo) * next()];
        }),
      ),
    );
  }
  return points;
}

export function checkEquivalence(
  a: Node,
  b: Node,
  options: EquivalenceOptions = {},
): EquivalenceResult {
  const {
    variables = ['x'],
    randomSamples = 24,
    relTol = 1e-9,
    absTol = 1e-12,
    minPoints = 6,
    seed = 20221,
    skip,
    range = [-10, 10],
    ranges,
    whole,
    cases,
  } = options;

  // Two constant rationals: compare exactly (0.3333333333 is not 1/3).
  const qa = evaluateExact(a);
  const qb = evaluateExact(b);
  if (qa && qb) {
    return equals(qa, qb)
      ? { verdict: 'equivalent', checkedPoints: 1, domainDiffers: false }
      : {
          verdict: 'different',
          counterexample: { scope: {}, a: toNumber(qa), b: toNumber(qb) },
        };
  }

  let checked = 0;
  let domainDiffers = false;
  const draw: Draw = {
    range,
    ...(ranges && { ranges }),
    ...(whole && { whole }),
  };
  const each = cases && cases.length > 0 ? cases : [{}];
  for (const point of samplePoints(variables, randomSamples, seed, draw)) {
    if (skip?.(point)) {
      continue;
    }
    for (const c of each) {
      const scope = { ...point, ...c };
      const va = evaluateReal(a, scope);
      const vb = evaluateReal(b, scope);
      const fa = Number.isFinite(va);
      const fb = Number.isFinite(vb);
      if (options.logScale === true && !(fa && fb && va !== 0 && vb !== 0)) {
        const s = sameOnLogScale(evaluateLog(a, scope), evaluateLog(b, scope), relTol);
        if (s === 'no') {
          return { verdict: 'different', counterexample: { scope, a: va, b: vb } };
        }
        if (s === 'yes') {
          checked++;
          continue;
        }
      }
      if (fa !== fb) {
        domainDiffers = true;
      }
      if (!fa || !fb) {
        continue;
      }
      checked++;
      if (
        Math.abs(va - vb) >
        absTol + relTol * Math.max(Math.abs(va), Math.abs(vb))
      ) {
        return { verdict: 'different', counterexample: { scope, a: va, b: vb } };
      }
    }
  }
  return checked < minPoints
    ? { verdict: 'undetermined', reason: 'too_few_points' }
    : { verdict: 'equivalent', checkedPoints: checked, domainDiffers };
}
