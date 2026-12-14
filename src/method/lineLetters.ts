/**
 * The letters and constants of a line (pack B1, docs/content/B1_PACK_PLAN.md):
 *
 * - `letters`: the line's own letters as the paper writes them (rule 18 of
 *   B1_CAPABILITIES.md: t, λ, a and b are never renamed x). A real letter is
 *   sampled on its interval (`on`, default ℝ); a whole-number letter
 *   (`whole`) only at whole values. Several letters together are `line.param`
 *   (x and m, x and a whole s).
 * - `constants`: numbers the exercise names by a letter (`line.relation_const`):
 *   α the one zero of g on [a, b] (TVI), φ = (1 + √5)/2, or several cases
 *   when the paper knows a and b only by their sum and product. A line on them
 *   must hold in every case, so a claim true for one ordering only is refused.
 *
 * Every argument is checked here when the graph is built: a letter the editor
 * cannot write, a root that is not unique, a value that is not a number all
 * throw (EngineError), so a content mistake cannot reach a student. Nothing
 * here judges a line.
 *
 * Unicode letters are written as escapes in this file.
 */
import {
  GREEK_LETTERS,
  evaluateReal,
  parseExpression,
} from '../engine/expression';
import { EngineError } from '../engine/rational';
import { rootIn, type Interval } from '../engine/relation';
import { interval } from './argInterval';
import type { Args } from './templates';

/**
 * The letters a line may be written with, besides the ones it already had (x,
 * n, k, m): the pad has a key for each. Capitals are not here: a step
 * declares the few it uses (CAPITAL_LETTERS below, pack B2).
 */
export const LINE_LETTERS: readonly string[] = [
  'a',
  'b',
  'c',
  'd',
  'h',
  'k',
  'm',
  'n',
  'p',
  'q',
  'r',
  's',
  't',
  'x',
  'y',
  'z',
  ...GREEK_LETTERS,
];

/**
 * Pack B2 (`line.capital_letters`): the capitals a step may declare as its
 * own unknowns (X = x², a system in X and Y, a length L, a bound M, P =
 * −5,5X + 92,2). The pad shows their keys only on that step. The other
 * capitals stay the readers' own: A and C (counting), S (a set, Sₙ), E
 * (floor), F and G (printed primitives), I, J, K (integrals, Iₙ), D
 * (Cramer's determinant, a named line of a system step).
 */
export const CAPITAL_LETTERS: readonly string[] = ['X', 'Y', 'Z', 'L', 'M', 'P'];

/** A letter a step may write with: a pad letter or a declared capital. */
export const STEP_LETTERS: readonly string[] = [...LINE_LETTERS, ...CAPITAL_LETTERS];

export const isCapital = (c: string): boolean => CAPITAL_LETTERS.includes(c);

/**
 * A capital a step declares must not be a name the same step already gives
 * a meaning (an integral L, a printed name, a constant): the loader refuses
 * the clash (EngineError).
 */
export function checkCapitalClash(names: readonly string[], args: Args, what: string): void {
  const taken = new Set<string>();
  for (const key of ['integrals', 'names', 'constants']) {
    const v = args[key];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.keys(v as Record<string, unknown>).forEach(k => taken.add(k));
    }
  }
  for (const n of names) {
    if (isCapital(n) && taken.has(n)) {
      throw new EngineError(`${what}: the capital ${n} is already a name of this step`);
    }
  }
}

export interface LineLetter {
  name: string;
  /** Where a real letter is sampled («pour tout t ∈ [0, 1]», λ > 0); absent: ℝ. */
  on?: Interval;
  /** A whole-number letter: sampled only at min, …, max. */
  whole?: { min: number; max: number };
}

/** The values of the exercise's constants, one record per case. */
export type ConstantCases = readonly Readonly<Record<string, number>>[];

/** Every constant name of a set of cases. */
export const constantNames = (cases: ConstantCases | undefined): string[] =>
  [...new Set((cases ?? []).flatMap(c => Object.keys(c)))];

function letterName(v: unknown, what: string, capitals = false): string {
  const allowed = capitals ? STEP_LETTERS : LINE_LETTERS;
  if (typeof v !== 'string' || !allowed.includes(v)) {
    throw new EngineError(
      `${what} must be one of the pad's letters (${allowed.join(' ')})`,
    );
  }
  return v;
}

/**
 * `letters: [{ name: "a" }, { name: "t", on: {...} }, { name: "s", whole:
 * { min: 1, max: 8 } }]` (a bare string is a real letter on ℝ). Absent: null.
 */
export function lettersArg(args: Args, key = 'letters'): LineLetter[] | null {
  const v = args[key];
  if (v === undefined) {
    return null;
  }
  if (!Array.isArray(v) || v.length === 0) {
    throw new EngineError(`template argument ${key} must be a list of letters`);
  }
  const out: LineLetter[] = v.map((item, i) => {
    const o: Record<string, unknown> =
      typeof item === 'string' ? { name: item } : (item as Record<string, unknown>) ?? {};
    // Pack B2: a step's letters may be its declared capitals (X, Y, L).
    const name = letterName(o.name, `${key}[${i}].name`, true);
    const letter: LineLetter = { name };
    if (o.on !== undefined) {
      letter.on = interval(o as Args, 'on');
    }
    if (o.whole !== undefined) {
      const w = o.whole as Record<string, unknown>;
      const min = w?.min;
      const max = w?.max;
      if (
        typeof min !== 'number' ||
        typeof max !== 'number' ||
        !Number.isInteger(min) ||
        !Number.isInteger(max) ||
        max - min < 3 ||
        max - min > 60
      ) {
        throw new EngineError(
          `template argument ${key}[${i}].whole must be { min, max }, whole numbers, 4 to 61 values`,
        );
      }
      letter.whole = { min, max };
    }
    return letter;
  });
  const names = out.map(l => l.name);
  if (new Set(names).size !== names.length) {
    throw new EngineError(`template argument ${key} names a letter twice`);
  }
  checkCapitalClash(names, args, `template argument ${key}`);
  return out;
}

/** A number with no letter (`(1+sqrt(5))/2`, `ln(2)`): its value. */
function numberOf(text: unknown, what: string): number {
  if (typeof text === 'number' && Number.isFinite(text)) {
    return text;
  }
  if (typeof text !== 'string') {
    throw new EngineError(`${what} must be a number`);
  }
  const p = parseExpression(text, { variables: [] });
  let v = Number.NaN;
  if (p.ok) {
    try {
      v = evaluateReal(p.ast);
    } catch {
      v = Number.NaN;
    }
  }
  if (!Number.isFinite(v)) {
    throw new EngineError(`${what}: ${text} is not a number`);
  }
  return v;
}

/**
 * The one zero of g on [a, b] (`rootIn` checks it is the only one), then
 * refined to the floats' precision: lines on α compare at 10⁻¹⁰.
 */
export function rootValue(g: string, ab: readonly [number, number], what: string): number {
  const p = parseExpression(g, { variables: ['x'] });
  if (!p.ok) {
    throw new EngineError(`${what}: ${g} does not read`);
  }
  const root = rootIn(p.ast, ab);
  const f = (x: number) => evaluateReal(p.ast, { x });
  let lo = Math.max(ab[0], root.alpha - 1e-9);
  let hi = Math.min(ab[1], root.alpha + 1e-9);
  const sLo = Math.sign(f(lo));
  if (sLo === 0) {
    return lo;
  }
  if (Math.sign(f(hi)) === sLo) {
    return root.alpha;
  }
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (mid <= lo || mid >= hi) {
      break;
    }
    const s = Math.sign(f(mid));
    if (s === 0) {
      return mid;
    }
    if (s === sLo) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

function constantValue(name: string, def: unknown, key: string): number {
  if (def !== null && typeof def === 'object' && !Array.isArray(def)) {
    const o = def as Record<string, unknown>;
    const iv = o.interval;
    if (
      typeof o.g !== 'string' ||
      !Array.isArray(iv) ||
      iv.length !== 2 ||
      !iv.every(x => typeof x === 'number')
    ) {
      throw new EngineError(
        `template argument ${key}.${name} must be a number or { g, interval: [a, b] }`,
      );
    }
    return rootValue(o.g, [iv[0] as number, iv[1] as number], `${key}.${name}`);
  }
  return numberOf(def, `${key}.${name}`);
}

/**
 * `constants: { "α": { "g": "x^3+4x-2", "interval": [0, 1] }, "φ":
 * "(1+sqrt(5))/2" }`, or `constants: { "cases": [{ "a": …, "b": … }, …] }`
 * (every case names the same letters). Absent: null.
 */
export function constantsArg(args: Args, key = 'constants'): ConstantCases | null {
  const v = args[key];
  if (v === undefined) {
    return null;
  }
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError(`template argument ${key} must be an object`);
  }
  const o = v as Record<string, unknown>;
  const raw: Record<string, unknown>[] =
    o.cases !== undefined
      ? Array.isArray(o.cases) && o.cases.length > 0
        ? (o.cases as Record<string, unknown>[])
        : (() => {
            throw new EngineError(`template argument ${key}.cases must be a list`);
          })()
      : [o];
  const cases = raw.map(c => {
    if (c === null || typeof c !== 'object') {
      throw new EngineError(`template argument ${key}.cases holds a non-object`);
    }
    return Object.fromEntries(
      Object.entries(c).map(([name, def]) => [
        letterName(name, `${key} name ${name}`),
        constantValue(name, def, key),
      ]),
    );
  });
  const names = Object.keys(cases[0]!).sort().join(',');
  if (names === '' || cases.some(c => Object.keys(c).sort().join(',') !== names)) {
    throw new EngineError(`template argument ${key}: every case names the same letters`);
  }
  return cases;
}

/** A letter's sample range for `checkEquivalence`: its interval, 20 units from a finite end. */
export function letterRange(on: Interval): readonly [number, number] {
  const lo = Number.isFinite(on.from) ? on.from : Number.isFinite(on.to) ? on.to - 20 : -10;
  const hi = Number.isFinite(on.to) ? on.to : lo + 20;
  return [lo, hi];
}
