/**
 * Whole-number letters in a line (D126, the small part of C23,
 * docs/bac/maths/C23_INTEGER_PARAMETERS.md): n, k and m, each a whole number
 * with a smallest value and an optional largest (a number, or an earlier
 * letter: k ≤ n). A line with such letters is compared on a grid of small
 * whole values (n = 2, 3, …; for two letters every couple of the grid),
 * never on reals: C(n, k), (1/9)^(k−1) and (m + 2)/(n + m + 5) are read
 * exactly there. It is not a proof, as the x lines are not (« vrai pour tout
 * n » is checked on about a dozen values, C23 «What it does not do»).
 *
 * Two judges read these letters: the letter lines of exprLine.ts (a formula
 * equal to the question at every point of the grid) and the ⇔ chains of
 * relationLine.ts (`EquivSpec.letters`: two statements are equivalent when
 * they hold at the same points of the grid; ln is read as a real there, so
 * the smallest n with 1 − qⁿ ≥ c is solved on whole numbers).
 *
 * Nothing is executed as code: the safe parser reads the line, the exact
 * evaluator (rationals) gives its value, else the real one (ln).
 */
import {
  evaluateExact,
  evaluateReal,
  parseExpression,
  type Node,
} from '../engine/expression';
import {
  normalizeCounting,
  substituteSymbols,
} from '../engine/expression/counting';
import { EngineError, type Fraction } from '../engine/rational';

/** The whole-number letters a line may use (the pad has their keys). */
export const INT_LETTER_NAMES = ['n', 'k', 'm'] as const;
export type IntLetterName = (typeof INT_LETTER_NAMES)[number];

export interface IntLetter {
  name: IntLetterName;
  /**
   * The smallest value (« n ≥ 2 »). A negative one (Pack 0, 0.12) is a
   * relative integer read on a grid that starts below 0 (k ∈ ℤ: min −5, the
   * grid runs from −5 to 5, or to an explicit max).
   */
  min: number;
  /** The largest value: a number, or a letter listed before this one (k ≤ n). */
  max?: number | IntLetterName;
}

/** A point of the grid: a value for each letter. */
export type IntPoint = Readonly<Record<string, number>>;

/** The letters of the n lines before D126: n from 2 to 12. */
export const DEFAULT_LETTERS: readonly IntLetter[] = [
  { name: 'n', min: 2, max: 12 },
];

/** Values above the smallest one tried per letter when the letter has no number for its largest. */
const SPAN_ONE = 10;
const SPAN_MANY = 7;
/** The grid is never larger than this (a ⇔ chain on two letters, n, m ≤ 16). */
const MAX_POINTS = 400;

const isName = (v: unknown): v is IntLetterName =>
  typeof v === 'string' &&
  (INT_LETTER_NAMES as readonly string[]).includes(v);

/**
 * Content's letters (`[{ name: 'n', min: 2 }, { name: 'k', min: 0, max: 'n' }]`),
 * checked: known names, each once, whole bounds, a letter bound named before.
 */
export function readLetters(raw: unknown, what: string): IntLetter[] {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 2) {
    throw new EngineError(`${what}: letters are one or two whole-number letters`);
  }
  const out: IntLetter[] = [];
  for (const x of raw) {
    const o = (x ?? {}) as Record<string, unknown>;
    const { name, min, max } = o;
    if (!isName(name)) {
      throw new EngineError(
        `${what}: a letter is one of ${INT_LETTER_NAMES.join(', ')}`,
      );
    }
    if (out.some(l => l.name === name)) {
      throw new EngineError(`${what}: the letter ${name} is listed twice`);
    }
    if (typeof min !== 'number' || !Number.isInteger(min)) {
      throw new EngineError(`${what}: ${name} needs a whole min`);
    }
    if (max !== undefined) {
      const okNumber =
        typeof max === 'number' && Number.isInteger(max) && max >= min;
      const okLetter = isName(max) && out.some(l => l.name === max);
      if (!okNumber && !okLetter) {
        throw new EngineError(
          `${what}: ${name}'s max is a whole number ≥ min, or a letter listed before it`,
        );
      }
    }
    out.push({
      name,
      min,
      ...(max !== undefined && { max: max as number | IntLetterName }),
    });
  }
  return out;
}

/**
 * The grid: every value of the first letter from its min (to its max, or
 * min + 10 alone, min + 7 with a second letter), and for each, every value
 * of the second one allowed there (k from 0 to n).
 */
export function gridOf(letters: readonly IntLetter[]): IntPoint[] {
  const span = letters.length === 1 ? SPAN_ONE : SPAN_MANY;
  let points: Record<string, number>[] = [{}];
  for (const l of letters) {
    const next: Record<string, number>[] = [];
    for (const p of points) {
      const top =
        l.max === undefined
          ? l.min + span
          : typeof l.max === 'number'
          ? l.max
          : p[l.max]!;
      for (let v = l.min; v <= top; v++) {
        next.push({ ...p, [l.name]: v });
      }
    }
    points = next;
  }
  if (points.length > MAX_POINTS) {
    throw new EngineError(
      `${points.length} points of whole values: too many (at most ${MAX_POINTS})`,
    );
  }
  return points;
}

/** C(…), A(…) or a "!": the counting keys' notation (read with numbers only). */
const COUNTING = /[CA]\s*\(|!/;

/**
 * `7n` → `7*n`, `nk` → `n*k`, `n(n−1)` → `n*(n−1)`, `kC(n,k)` →
 * `k*C(n,k)`: a counting side has its letters replaced by numbers in the
 * text, so every product is written out first. Null when the side uses a
 * letter that is not one of `names`.
 */
function explicitProducts(text: string, names: readonly string[]): string | null {
  const isLetter = (c: string) => names.includes(c);
  let out = '';
  const runs = text.split(/([A-Za-z]+)/);
  for (let i = 0; i < runs.length; i++) {
    const part = runs[i]!;
    if (i % 2 === 0) {
      out += part;
      continue;
    }
    const after = (runs[i + 1] ?? '').trimStart();
    // A run ending with C or A before "(" is counting notation.
    const counting = /[CA]$/.test(part) && after.startsWith('(');
    const letters = counting ? part.slice(0, -1) : part;
    if (![...letters].every(isLetter)) {
      return null;
    }
    out += [...letters, ...(counting ? [part.slice(-1)] : [])].join('*');
  }
  const L = names.join('');
  return out
    .replace(new RegExp(`([0-9)])\\s*(?=[${L}](?![A-Za-z])|[CA]\\s*\\()`, 'g'), '$1*')
    .replace(new RegExp(`(?<![A-Za-z])([${L}])\\s*(?=[0-9(]|[CA]\\s*\\()`, 'g'), '$1*');
}

/** A side's value at a point: exact when it is a rational, its real value always (NaN: undefined). */
export interface IntValue {
  exact: Fraction | null;
  real: number;
}

export interface IntSide {
  text: string;
  /** Its values at the points of the grid, in the grid's order. */
  values: IntValue[];
}

const NONE: IntValue = { exact: null, real: NaN };

function valueOfNode(ast: Node, point: IntPoint): IntValue {
  const exact = evaluateExact(ast, point);
  let real: number;
  try {
    real = exact ? exact[0] / exact[1] : evaluateReal(ast, point);
  } catch {
    real = NaN;
  }
  return { exact, real };
}

/**
 * A side read at every point of the grid, or null when it does not read
 * (a letter that is not one of the question's, a syntax slip). With the
 * counting notation, the letters are put in the text before the
 * notation is read (C(n, k) needs numbers); otherwise the side is parsed
 * once with its letters.
 */
export function readIntSide(
  text: string,
  letters: readonly IntLetter[],
  grid: readonly IntPoint[],
): IntSide | null {
  if (text.trim() === '') {
    return null;
  }
  const names = letters.map(l => l.name);
  if (COUNTING.test(text)) {
    const explicit = explicitProducts(text, names);
    if (explicit === null) {
      return null;
    }
    const values = grid.map(point => {
      let s: string;
      try {
        s = substituteSymbols(explicit, point);
      } catch {
        return NONE;
      }
      const c = normalizeCounting(s);
      if (!c.ok) {
        return NONE;
      }
      const p = parseExpression(c.text, { variables: [], constants: [] });
      return p.ok ? valueOfNode(p.ast, {}) : NONE;
    });
    return values.some(v => !Number.isNaN(v.real)) ? { text, values } : null;
  }
  const p = parseExpression(text, { variables: names, constants: [] });
  if (!p.ok) {
    return null;
  }
  const values = grid.map(point => valueOfNode(p.ast, point));
  return values.some(v => !Number.isNaN(v.real)) ? { text, values } : null;
}

/** Equal within the rounding of a real value (relative 10⁻⁹), exactly when both are rationals. */
export function sameIntValue(a: IntValue, b: IntValue): boolean | null {
  if (a.exact && b.exact) {
    return a.exact[0] * b.exact[1] === b.exact[0] * a.exact[1];
  }
  if (!Number.isFinite(a.real) || !Number.isFinite(b.real)) {
    return null;
  }
  return (
    Math.abs(a.real - b.real) <= 1e-9 * Math.max(1, Math.abs(a.real), Math.abs(b.real))
  );
}

/** The sign of a − b (0 within rounding), null when either is undefined. */
export function compareIntValues(a: IntValue, b: IntValue): -1 | 0 | 1 | null {
  const eq = sameIntValue(a, b);
  if (eq === null) {
    return null;
  }
  if (eq) {
    return 0;
  }
  if (a.exact && b.exact) {
    const d = a.exact[0] * b.exact[1] - b.exact[0] * a.exact[1];
    return d < 0 ? -1 : 1;
  }
  return a.real < b.real ? -1 : 1;
}

/** A point written as the feedback says it (« n = 2, m = 3 »). */
export const pointText = (p: IntPoint): string =>
  Object.entries(p)
    .map(([k, v]) => `${k} = ${v}`)
    .join(', ');

/** A parsed side's value at one point of the grid. */
export const intValueAt = (ast: Node, point: IntPoint): IntValue =>
  valueOfNode(ast, point);
