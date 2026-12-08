/**
 * The worksheet's keys (docs/WRITING_KEYPAD_PLAN.md, D97): one catalog of the
 * keys a pad can show, and the layers of a line's pad, built from what the
 * line writes. A new notation is one entry here plus its editor node; a key
 * is listed only when the line engine can judge a line that uses it.
 *
 * Probability lines keep the calculator they had (one layer). Lines with x
 * get three layers: « f(x) » (an expression in two rows), « 123 » (digits,
 * the comma and the arrows) and « Fonctions » (ln, √, |x|, sin, cos, tan, π).
 * ⌫ sits beside the layer chips, so it is on every layer.
 *
 * Relation and limit lines (docs/LIM_RELATION_LINES_PLAN.md 4, D109): a
 * step whose node has a relation judge gets a third row on « f(x) »,
 * < ≤ > ≥ ⇔ 0; an encadrement step keeps the calculator with < ≤ > ≥ α; a
 * step whose node has a limit judge gets lim ∞ 0. Every other pad
 * (parity, derivative, Formules, probability, counting) is unchanged.
 *
 * A value line of an analysis question (f(1), f′(1), the top of a table)
 * keeps the calculator with e, □ⁿ and ln: those lines read e and ln as reals
 * (`ln(1)-1+1`, lineChain.ts `realValue`; owner, 2026-11-23).
 */
import type { Key } from '../lines/editor';
import type { KeyId } from '../lines/MathEditor';

/** The relation and limit keys, by their trace and i18n names. */
export type NotationKey = 'lt' | 'le' | 'gt' | 'ge' | 'iff' | 'inf' | 'alpha';
export type PadKey = KeyId | NotationKey | 'back' | 'left' | 'right';

/** What a notation key writes in the line (the editor's symbol). */
export const EDITOR_KEY: Readonly<Record<NotationKey, Key>> = {
  lt: '<',
  le: '\u2264',
  gt: '>',
  ge: '\u2265',
  iff: '\u21D4',
  inf: '\u221E',
  alpha: '\u03B1',
};

/** The editor key a pad key presses. */
export const editorKey = (k: PadKey): Key =>
  (EDITOR_KEY as Partial<Record<PadKey, Key>>)[k] ?? (k as Key);
export type LayerId = 'calc' | 'fx' | 'digits' | 'fn';
export type PadRows = readonly (readonly PadKey[])[];
export interface PadLayer {
  id: LayerId;
  rows: PadRows;
}

/** Calculator rows, left to right whatever the UI language. */
export const CALC_ROWS: PadRows = [
  ['7', '8', '9', 'group', 'close', 'back'],
  ['4', '5', '6', '*', 'div', 'left'],
  ['1', '2', '3', '+', '-', 'right'],
  ['0', ',', '='],
];
export const COUNTING_ROW: readonly PadKey[] = ['n', 'k', '!', 'choose'];
export const NUMBER_COUNTING_ROW: readonly PadKey[] = ['!', 'choose'];
/** A dénombrement count (3ème): factorials, C(n, k), A(n, k) and powers, numbers only. */
export const FULL_COUNTING_ROW: readonly PadKey[] = ['!', 'choose', 'arrange', 'pow'];
export const N_ROW: readonly PadKey[] = ['n', 'pow', 'choose'];
/** The second whole-number letters a line in n may use (D126: P(X = k), 2024 C Ex3 in n and m). */
const INT_LETTER_KEYS: readonly PadKey[] = ['k', 'm'];
/** A ⇔ chain on whole numbers (the smallest n with ln, D126): the relations, no 0 key. */
export const N_RELATION_ROW: readonly PadKey[] = ['lt', 'le', 'gt', 'ge', 'iff'];
/**
 * A ⇔ chain that ends on a set (pack B1, `line.solution_set`): «ou», ∈, S,
 * ∅, ℝ, ∞, then the brackets, braces, «;» and ∪, under the relations row.
 * ℝ \ {…} reads but has no key (seven keys would not fit a row).
 */
export const SET_ROWS: PadRows = [
  ['\u2228', '\u2208', 'S', '\u2205', '\u211D', 'inf'],
  ['[', ']', '{', '}', ';', '\u222A'],
];
/** The third row of « f(x) » on a relation step. */
export const RELATION_ROW: readonly PadKey[] = ['lt', 'le', 'gt', 'ge', 'iff', '0'];
/** The third row of « f(x) » on a limit step. */
export const LIMIT_ROW: readonly PadKey[] = ['lim', 'inf', '0'];
/** The calculator's extra row on an encadrement step (no x). */
export const ENCADREMENT_ROW: readonly PadKey[] = ['lt', 'le', 'gt', 'ge', 'alpha'];
/** A sign line on numbers (no α): the relations only. */
export const NUMBER_RELATION_ROW: readonly PadKey[] = ['lt', 'le', 'gt', 'ge'];
/** A value line of an analysis question (no x): e, powers and ln, read as reals (`ln(1)-1+1`). */
export const REAL_ROW: readonly PadKey[] = ['e', 'pow', 'ln'];
/** An exact value (pack A, `line.exact_real`: 2 − 2 ln 2, 4√3, 27π): √ and π too. */
export const EXACT_ROW: readonly PadKey[] = ['sqrt', '\u03C0', 'e', 'pow', 'ln'];

/** An expression with x: its structure keys first, six keys a row (a 280 pt card). */
const FX_ROWS: PadRows = [
  ['x', 'e', 'frac', 'pow', 'group', 'close'],
  ['+', '-', '*', '=', '1', '2'],
];
const DIGIT_ROWS: PadRows = [
  ['1', '2', '3', '4', '5', ','],
  ['6', '7', '8', '9', '0'],
  ['left', 'right'],
];
const FN_ROWS: PadRows = [
  ['ln', 'sqrt', 'abs'],
  ['sin', 'cos', 'tan', '\u03C0'],
];

export const TOOLS: readonly PadKey[] = ['back', 'left', 'right'];

export interface PadOptions {
  /**
   * Counting keys: n, k, ! and C(n, k) (`true`), or ! and C(n, k) only
   * (`'numbers'`), or a dénombrement count with numbers only: !, C(n, k),
   * A(n, k) and powers (`'full'`: `A(10,3)`, `3^10`, `5 × 6! × 4!`).
   */
  counting?: boolean | 'numbers' | 'full';
  /** A line written with a letter: x (the layered pad) or n (powers and C). */
  letters?: 'x' | 'n';
  /**
   * The keys of the step's judge beyond its letters (graph.ts `notationOf`):
   * relations (with ⇔ on a line with x), α, lim and ∞. Absent: none.
   */
  notation?: {
    relations?: boolean;
    alpha?: boolean;
    limits?: boolean;
    /** A value line of an analysis question: e, powers and ln on the calculator. */
    reals?: boolean;
    /** A line in n with more whole-number letters (k, m): their keys beside n. */
    intLetters?: readonly string[];
    /** An exact value: √, π, e, powers and ln on the calculator. */
    exact?: boolean;
    /** The rarer functions of the step (arctan, log, E(x)): their own row. */
    functions?: readonly ('arctan' | 'log' | 'floor')[];
    /**
     * Pack B1: the line's own letters (a, b, t, λ; x and m). The first one
     * takes the x key's place; the others, with the constants, get a row.
     */
    realLetters?: readonly string[];
    /** Pack B1: the exercise's constants (α, β, φ, a, b): their keys. */
    constants?: readonly string[];
    /** Pack B1: the encadrement's root when it is not α (β): its key replaces α. */
    rootLetter?: string;
    /** Pack B1: a ⇔ chain that may end on a set: SET_ROWS on « f(x) ». */
    sets?: boolean;
  } | null;
}

/** The letter keys a pad adds (pack B1): written as the editor's symbols. */
const letterKeys = (xs: readonly string[] | undefined): PadKey[] =>
  (xs ?? []) as PadKey[];

/** The layers of a line's pad; the first one shows first. */
export function padLayers({
  counting = false,
  letters,
  notation,
}: PadOptions): PadLayer[] {
  if (letters === 'x') {
    const third = notation?.limits
      ? LIMIT_ROW
      : notation?.relations
      ? RELATION_ROW
      : null;
    const more = notation?.functions ?? [];
    // Pack B1: the paper's letters instead of x, the constants beside them.
    const own = letterKeys(notation?.realLetters);
    const first = own[0];
    const rest = [
      ...own.slice(1),
      ...letterKeys(notation?.constants).filter(c => !own.includes(c)),
    ];
    const fx: PadRows =
      first === undefined && rest.length === 0
        ? FX_ROWS
        : [
            FX_ROWS[0]!.map(k => (k === 'x' && first !== undefined ? first : k)),
            ...FX_ROWS.slice(1),
            ...(rest.length > 0 ? [rest] : []),
          ];
    const sets = notation?.sets ? SET_ROWS : [];
    return [
      { id: 'fx', rows: [...fx, ...(third ? [third] : []), ...sets] },
      { id: 'digits', rows: DIGIT_ROWS },
      { id: 'fn', rows: more.length > 0 ? [...FN_ROWS, more] : FN_ROWS },
    ];
  }
  if (notation?.relations && !letters) {
    const consts = letterKeys(notation.constants);
    const root = notation.rootLetter;
    return [
      {
        id: 'calc',
        rows: [
          ...CALC_ROWS,
          notation.alpha
            ? root !== undefined
              ? ENCADREMENT_ROW.map(k => (k === 'alpha' ? (root as PadKey) : k))
              : ENCADREMENT_ROW
            : NUMBER_RELATION_ROW,
          // A claim between numbers (pack B1): √, π, e, ln, and the constants.
          ...(notation.exact ? [EXACT_ROW] : []),
          ...(consts.length > 0 ? [consts] : []),
        ],
      },
    ];
  }
  if (letters === 'n') {
    // n, the question's other letters, powers, and C(n, k) (or ln on a ⇔ chain).
    const more = INT_LETTER_KEYS.filter(k =>
      (notation?.intLetters ?? []).includes(k as string),
    );
    const row: readonly PadKey[] =
      more.length === 0 && !notation?.relations
        ? N_ROW
        : ['n', ...more, 'pow', notation?.relations ? 'ln' : 'choose'];
    return [
      {
        id: 'calc',
        rows: notation?.relations
          ? [...CALC_ROWS, row, N_RELATION_ROW]
          : [...CALC_ROWS, row],
      },
    ];
  }
  const extra =
    notation?.exact && !letters
      ? EXACT_ROW
      : notation?.reals && !letters
      ? REAL_ROW
      : counting === 'full'
      ? FULL_COUNTING_ROW
      : counting === 'numbers'
      ? NUMBER_COUNTING_ROW
      : counting
      ? COUNTING_ROW
      : null;
  const more = notation?.functions ?? [];
  const consts = letters ? [] : letterKeys(notation?.constants);
  const rows = [
    ...CALC_ROWS,
    ...(extra ? [extra] : []),
    // Lines on the exercise's constants (pack B1): α, φ, a and b as keys.
    ...(consts.length > 0 ? [consts] : []),
  ];
  return [{ id: 'calc', rows: more.length > 0 ? [...rows, more] : rows }];
}

export type A11yName =
  | 'plus'
  | 'minus'
  | 'times'
  | 'div'
  | 'fraction'
  | 'equals'
  | 'comma'
  | 'open'
  | 'close'
  | 'back'
  | 'left'
  | 'right'
  | 'n'
  | 'k'
  | 'm'
  | 'factorial'
  | 'choose'
  | 'arrange'
  | 'x'
  | 'e'
  | 'power'
  | 'ln'
  | 'sqrt'
  | 'abs'
  | 'sin'
  | 'cos'
  | 'tan'
  | 'arctan'
  | 'log'
  | 'floor'
  | 'pi'
  | 'lim'
  | 'lt'
  | 'le'
  | 'gt'
  | 'ge'
  | 'iff'
  | 'inf'
  | 'alpha'
  | 'or'
  | 'in'
  | 'union'
  | 'empty'
  | 'reals'
  | 'setS'
  | 'braceOpen'
  | 'braceClose'
  | 'bracketOpen'
  | 'bracketClose'
  | 'semicolon';

/** Spoken names of the keys that are not digits (i18n worksheet.key.*). */
export const A11Y: Partial<Record<PadKey, A11yName>> = {
  '+': 'plus',
  '-': 'minus',
  '*': 'times',
  div: 'div',
  frac: 'fraction',
  '=': 'equals',
  ',': 'comma',
  group: 'open',
  close: 'close',
  back: 'back',
  left: 'left',
  right: 'right',
  n: 'n',
  k: 'k',
  m: 'm',
  '!': 'factorial',
  choose: 'choose',
  arrange: 'arrange',
  x: 'x',
  e: 'e',
  pow: 'power',
  ln: 'ln',
  sqrt: 'sqrt',
  abs: 'abs',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  arctan: 'arctan',
  log: 'log',
  floor: 'floor',
  '\u03C0': 'pi',
  lim: 'lim',
  lt: 'lt',
  le: 'le',
  gt: 'gt',
  ge: 'ge',
  iff: 'iff',
  inf: 'inf',
  alpha: 'alpha',
  '\u2228': 'or',
  '\u2208': 'in',
  '\u222A': 'union',
  '\u2205': 'empty',
  '\u211D': 'reals',
  S: 'setS',
  '{': 'braceOpen',
  '}': 'braceClose',
  '[': 'bracketOpen',
  ']': 'bracketClose',
  ';': 'semicolon',
};

export const a11yName = (k: PadKey): A11yName | null => A11Y[k] ?? null;

/** Keys with variants on a long press (pieces.ts eVariants, limVariants, infVariants). */
export const VARIANT_KEYS: readonly PadKey[] = ['e', 'lim', 'inf'];
