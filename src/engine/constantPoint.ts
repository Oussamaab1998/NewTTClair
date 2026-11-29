/**
 * A point written by content as text with π (`"pi/2"`, `"2pi/3"`, `"-pi/6"`):
 * its value, read by the safe parser with no variable (hard rule 2), and the
 * text the editor and the board print for it (`π/2`). Used where a template
 * or an engine call takes a point (`at`, `on`, `fnAt`'s `x`) so a
 * trigonometry exercise never prints 1,5707… for π/2.
 */
import { parseExpression, evaluateReal } from './expression';

export interface ConstantPoint {
  value: number;
  /** As the editor writes it: `pi` becomes π, a decimal point a comma. */
  text: string;
}

/** The point, or null when the text is not a finite constant (`x`, `+inf`, junk). */
export function constantPoint(raw: string): ConstantPoint | null {
  const src = raw.trim().replace(',', '.');
  if (src === '' || src.length > 24) {
    return null;
  }
  const r = parseExpression(src, { variables: [] });
  if (!r.ok) {
    return null;
  }
  let value: number;
  try {
    value = evaluateReal(r.ast);
  } catch {
    return null;
  }
  if (!Number.isFinite(value)) {
    return null;
  }
  return {
    value,
    text: src.replace(/pi/g, 'π').replace(/\*/g, '').replace('.', ','),
  };
}
