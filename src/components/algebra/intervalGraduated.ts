/** The graduated line of IntervalBuilder's props, exact (shared by the component and the board). */
import { readFraction, type Graduated } from '../../engine/intervalDrawing';
import type { IntervalBuilderProps } from './intervalSchema';

export function graduatedOf(line: IntervalBuilderProps['line']): Graduated {
  const from = readFraction(String(line.from))!;
  const to = readFraction(String(line.to))!;
  const step = readFraction(String(line.step))!;
  const count = Math.round((to[0] / to[1] - from[0] / from[1]) / (step[0] / step[1]));
  return { from, step, count };
}
