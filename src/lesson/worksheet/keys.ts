/**
 * The worksheet's keys (docs/WRITING_KEYPAD_PLAN.md, D97): one catalog of the
 * keys a pad can show, and the layers of a line's pad, built from what the
 * line writes. A new notation is one entry here plus its editor node; a key
 * is listed only when the line engine can judge a line that uses it.
 *
 * Probability lines keep the calculator they had (one layer). Lines with x
 * get three layers: « f(x) » (an expression in two rows), « 123 » (digits,
 * the comma and the arrows) and « Fonctions » (ln, √, |x|, sin, cos, tan).
 * ⌫ sits beside the layer chips, so it is on every layer.
 */
import type { KeyId } from '../lines/MathEditor';

export type PadKey = KeyId | 'back' | 'left' | 'right';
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
  ['sin', 'cos', 'tan'],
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
}

/** The layers of a line's pad; the first one shows first. */
export function padLayers({
  counting = false,
  letters,
}: PadOptions): PadLayer[] {
  if (letters === 'x') {
    return [
      { id: 'fx', rows: FX_ROWS },
      { id: 'digits', rows: DIGIT_ROWS },
      { id: 'fn', rows: FN_ROWS },
    ];
  }
  const extra =
    letters === 'n'
      ? N_ROW
      : counting === 'full'
      ? FULL_COUNTING_ROW
      : counting === 'numbers'
      ? NUMBER_COUNTING_ROW
      : counting
      ? COUNTING_ROW
      : null;
  return [{ id: 'calc', rows: extra ? [...CALC_ROWS, extra] : CALC_ROWS }];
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
  | 'tan';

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
};

export const a11yName = (k: PadKey): A11yName | null => A11Y[k] ?? null;

/** Keys with variants on a long press (pieces.ts eVariants). */
export const VARIANT_KEYS: readonly PadKey[] = ['e'];
