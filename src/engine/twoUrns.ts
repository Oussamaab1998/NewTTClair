/**
 * Draws from two urns at once, and balls with two attributes (pack M,
 * docs/content/M_PACK_PLAN.md sections 3 and 4). Every count here is made
 * twice: listed one draw at a time (`enumerateOutcomes`, the urn engine) and
 * by the product of `choose` per case; the two must agree or the engine
 * throws. Nothing here reads a student's line.
 */
import { MAX_ENUMERATION } from './combinatorics';
import { enumerateOutcomes, type Ball } from './probability';
import { EngineError, choose } from './rational';

/** One urn: `reds` red balls, `others` balls of the other colour, `k` drawn at once. */
export interface UrnDraw {
  reds: number;
  others: number;
  k: number;
}

function checkUrn(u: UrnDraw, what: string): void {
  for (const [key, v] of Object.entries(u)) {
    if (!Number.isInteger(v) || v < 0) {
      throw new EngineError(`${what}: ${key} is a whole number`);
    }
  }
  if (u.k < 1 || u.k > u.reds + u.others) {
    throw new EngineError(`${what}: 1 ≤ k ≤ the balls of the urn`);
  }
}

/** The number of reds of each draw of one urn, listed (one entry per draw). */
function redsPerDraw(u: UrnDraw): number[] {
  const balls: Ball[] = [
    ...Array.from({ length: u.reds }, (_, i) => ({ id: `r${i}`, value: 1 })),
    ...Array.from({ length: u.others }, (_, i) => ({ id: `o${i}`, value: 0 })),
  ];
  return enumerateOutcomes(balls, 'simultaneous', u.k).map(o =>
    o.balls.reduce((s, b) => s + b.value, 0),
  );
}

/** Draws of one urn with exactly r reds: C(reds, r) × C(others, k − r). */
export const drawsWithReds = (u: UrnDraw, r: number): number =>
  r < 0 || r > u.k ? 0 : choose(u.reds, r) * choose(u.others, u.k - r);

export interface TwoUrnCase {
  /** Reds drawn from the first urn, then from the second. */
  r1: number;
  r2: number;
  count: number;
}

/**
 * The cases (r₁, r₂) that satisfy `keep`, each with its count (the product
 * across both urns), and their total; the total is checked against the
 * listing of every pair of draws.
 */
export function twoUrnCount(
  u1: UrnDraw,
  u2: UrnDraw,
  keep: (r1: number, r2: number) => boolean,
): { cases: TwoUrnCase[]; total: number } {
  checkUrn(u1, 'first urn');
  checkUrn(u2, 'second urn');
  const n1 = choose(u1.reds + u1.others, u1.k);
  const n2 = choose(u2.reds + u2.others, u2.k);
  if (n1 * n2 > MAX_ENUMERATION) {
    throw new EngineError(`${n1 * n2} pairs of draws: too many to list`);
  }
  const cases: TwoUrnCase[] = [];
  for (let r1 = 0; r1 <= u1.k; r1++) {
    for (let r2 = 0; r2 <= u2.k; r2++) {
      const count = drawsWithReds(u1, r1) * drawsWithReds(u2, r2);
      if (count > 0 && keep(r1, r2)) {
        cases.push({ r1, r2, count });
      }
    }
  }
  const total = cases.reduce((s, c) => s + c.count, 0);
  const a = redsPerDraw(u1);
  const b = redsPerDraw(u2);
  let listed = 0;
  for (const x of a) {
    for (const y of b) {
      if (keep(x, y)) {
        listed++;
      }
    }
  }
  if (listed !== total) {
    throw new EngineError('two urns: the cases and the listed draws disagree');
  }
  return { cases, total };
}

/** A ball with a colour (one letter) and a number. */
export type TwoAttributeBall = readonly [colour: string, number: number];

export interface TwoAttributeCounts {
  total: number;
  /** All the balls drawn have the same colour. */
  sameColour: number;
  /** All the balls drawn carry the same number. */
  sameNumber: number;
  /** Both at once. */
  both: number;
  /** One or the other. */
  either: number;
  /** The balls by (colour, number), with how many of each, in the urn's order. */
  groups: { colour: string; number: number; size: number }[];
  /** The colours with their sizes, and the numbers with theirs. */
  colours: { colour: string; size: number }[];
  numbers: { number: number; size: number }[];
}

/**
 * The draws of `k` balls at once from balls with a colour and a number,
 * listed, and the events «same colour», «same number», both, either counted
 * on the listing (and again by `choose` on the groups).
 */
export function twoAttributeCounts(
  balls: readonly TwoAttributeBall[],
  k: number,
): TwoAttributeCounts {
  if (balls.length < 2 || balls.length > 30) {
    throw new EngineError('two attributes: 2 to 30 balls');
  }
  for (const [c, n] of balls) {
    if (typeof c !== 'string' || !/^[A-Z]$/.test(c) || !Number.isInteger(n)) {
      throw new EngineError('two attributes: a ball is [colour letter, whole number]');
    }
  }
  const urn: Ball[] = balls.map((_, i) => ({ id: `b${i}`, value: i }));
  const draws = enumerateOutcomes(urn, 'simultaneous', k);
  if (draws.length > MAX_ENUMERATION) {
    throw new EngineError('two attributes: too many draws to list');
  }
  let sameColour = 0;
  let sameNumber = 0;
  let both = 0;
  let either = 0;
  for (const d of draws) {
    const picked = d.balls.map(b => balls[b.value]!);
    const c = picked.every(p => p[0] === picked[0]![0]);
    const n = picked.every(p => p[1] === picked[0]![1]);
    sameColour += c ? 1 : 0;
    sameNumber += n ? 1 : 0;
    both += c && n ? 1 : 0;
    either += c || n ? 1 : 0;
  }
  const tally = <K>(keys: K[], eq: (a: K, b: K) => boolean) => {
    const out: { key: K; size: number }[] = [];
    for (const key of keys) {
      const e = out.find(x => eq(x.key, key));
      if (e) {
        e.size++;
      } else {
        out.push({ key, size: 1 });
      }
    }
    return out;
  };
  const groups = tally(
    balls.map(b => [b[0], b[1]] as const),
    (a, b) => a[0] === b[0] && a[1] === b[1],
  ).map(g => ({ colour: g.key[0], number: g.key[1], size: g.size }));
  const colours = tally(balls.map(b => b[0]), (a, b) => a === b).map(g => ({
    colour: g.key,
    size: g.size,
  }));
  const numbers = tally(balls.map(b => b[1]), (a, b) => a === b).map(g => ({
    number: g.key,
    size: g.size,
  }));
  const sumChoose = (sizes: number[]) => sizes.reduce((s, x) => s + choose(x, k), 0);
  if (
    sumChoose(colours.map(c => c.size)) !== sameColour ||
    sumChoose(numbers.map(c => c.size)) !== sameNumber ||
    sumChoose(groups.map(c => c.size)) !== both ||
    sameColour + sameNumber - both !== either
  ) {
    throw new EngineError('two attributes: the groups and the listed draws disagree');
  }
  return {
    total: draws.length,
    sameColour,
    sameNumber,
    both,
    either,
    groups,
    colours,
    numbers,
  };
}
