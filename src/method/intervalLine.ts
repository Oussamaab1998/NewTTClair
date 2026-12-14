/**
 * An interval step on the board (`comp.IntervalBuilder`, pack B2-line): the
 * graduated line the screen shows and the set the engine expects. His
 * drawing arrives as one line in the books' set syntax (`[1;7/4]`,
 * src/engine/intervalDrawing.ts) and is judged here end by end, never by a
 * float. The screen gets the board only (`IntervalBoard`), never the target.
 */
import { decodeDrawing, judgeDrawing, type DrawWhy } from '../engine/intervalDrawing';
import type { IntervalBuilderProps } from '../components/algebra/intervalSchema';

/** What the screen draws (its props with no target): the line and how many pieces. */
export type IntervalBoard = Omit<IntervalBuilderProps, 'target' | 'placed'>;

export interface IntervalSpec {
  board: IntervalBoard;
  /** The engine's set (`[1;7/4]`). */
  target: string;
}

export type IntervalCode = 'interval_count' | 'interval_end' | 'interval_bracket' | 'interval_inf';

export type IntervalJudgement =
  | { kind: 'unreadable' }
  | { kind: 'right' }
  /** What is off, and his end it is about (empty for a piece missing or too many). */
  | { kind: 'wrong'; code: IntervalCode; label: string };

const CODE: Record<DrawWhy, IntervalCode> = {
  count: 'interval_count',
  end: 'interval_end',
  bracket: 'interval_bracket',
  inf: 'interval_inf',
};

export function judgeIntervalLine(spec: IntervalSpec, raw: string): IntervalJudgement {
  const got = decodeDrawing(raw);
  const want = decodeDrawing(spec.target);
  if (!got || !want) {
    return { kind: 'unreadable' };
  }
  const v = judgeDrawing(want, got);
  return v.ok
    ? { kind: 'right' }
    : { kind: 'wrong', code: CODE[v.why], label: v.at.replace('-', '−') };
}
