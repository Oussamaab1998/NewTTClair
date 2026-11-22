/**
 * How a long formula fits a card (FORMULAS_FEED_PLAN.md, F5, `FitFormula`):
 * first a smaller font, down to a minimum; then a break after "=" onto two
 * lines; then a sideways scroll, the last resort. Pure, so the choice is
 * tested without a phone.
 */

/** The formula cut after its first top-level "=": "lhs =" and "rhs" (null: no such "="). */
export function splitAtEquals(latex: string): [string, string] | null {
  let braces = 0;
  let parens = 0;
  for (let i = 0; i < latex.length; i++) {
    const ch = latex[i];
    if (ch === '\\') {
      // A command: skip its name (\left, \right, \frac…), so "\left(" counts as a paren below.
      const name = /^\\[a-zA-Z]+/.exec(latex.slice(i))?.[0];
      if (name) {
        i += name.length - 1;
      } else {
        i += 1;
      }
      continue;
    }
    if (ch === '{') {
      braces++;
    } else if (ch === '}') {
      braces--;
    } else if (ch === '(' || ch === '[') {
      parens++;
    } else if (ch === ')' || ch === ']') {
      parens--;
    } else if (ch === '=' && braces === 0 && parens === 0) {
      const lhs = latex.slice(0, i).trim();
      const rhs = latex.slice(i + 1).trim();
      return lhs && rhs ? [`${lhs}=`, rhs] : null;
    }
  }
  return null;
}

/** The widths measured at the base size: the whole formula, and its two lines if it has an "=". */
export interface Natural {
  whole: number;
  lines: [number, number] | null;
}

export type Fit =
  | { kind: 'one'; size: number }
  | { kind: 'two'; size: number }
  | { kind: 'scroll'; size: number };

/** Room kept for rounding and the renderer's own spacing (it does not scale exactly). */
const SAFETY = 0.96;
/** Sizes are rounded down to this step, so a size never flickers between two values. */
const STEP = 0.5;

const down = (x: number) => Math.floor(x / STEP) * STEP;

/**
 * The size and the shape for a box this wide. Not measured yet (the first
 * frame, or tests): one line at the base size.
 */
export function fitFormula(
  box: number,
  natural: Natural | null,
  size: number,
  min: number,
): Fit {
  if (box <= 0 || natural === null || natural.whole <= 0) {
    return { kind: 'one', size };
  }
  const one = down(Math.min(size, (size * box * SAFETY) / natural.whole));
  if (one >= min) {
    return { kind: 'one', size: one };
  }
  if (natural.lines) {
    const widest = Math.max(...natural.lines);
    const two = widest > 0 ? down(Math.min(size, (size * box * SAFETY) / widest)) : size;
    if (two >= min) {
      return { kind: 'two', size: two };
    }
  }
  return { kind: 'scroll', size: min };
}
