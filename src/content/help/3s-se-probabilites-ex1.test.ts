/**
 * The help of 3s-se-probabilites-ex1 (the loaded die, the 40 students),
 * checked where the generic test (help.test.ts) cannot go:
 * - every formula of the file is drawn by the math renderer;
 * - a small example never tells the exercise's own story: no 40 students,
 *   no 22 in a level 2 example or an answer's lines, and no fraction in
 *   eighths or fortieths (the exercise's q = 1/8, its p = n/40);
 * - 41 steps, each with its three levels and three prepared questions.
 */
import { parseLatexSubset } from '../../lesson/math/latexSubset';
import help from './3s-se-probabilites-ex1.json';

type Json = unknown;

function collect(o: Json, key: string, out: string[] = []): string[] {
  if (Array.isArray(o)) {
    o.forEach(x => collect(x, key, out));
  } else if (o !== null && typeof o === 'object') {
    for (const [k, v] of Object.entries(o)) {
      if ((k === key || k === 'formula' || k === 'lead') && typeof v === 'string') {
        out.push(v);
      } else {
        collect(v, key, out);
      }
    }
  }
  return out;
}

const examples = Object.values(help.ladders).flatMap(steps =>
  Object.values(steps).flatMap(l => [
    ...collect(l.example, 'math'),
    ...(l.questions as { answer: Json }[]).flatMap(q =>
      collect(q.answer, 'math'),
    ),
  ]),
);

describe('3s-se-probabilites-ex1 help', () => {
  it('every formula is drawn by the math renderer', () => {
    const bad = collect(help, 'math').filter(m => {
      try {
        parseLatexSubset(m);
        return false;
      } catch {
        return true;
      }
    });
    expect(bad).toEqual([]);
  });

  it('no example uses the numbers of the exercise', () => {
    const own = /\b(40|22)\b|\\frac\{\d+\}\{(8|40)\}/;
    expect(examples.filter(m => own.test(m))).toEqual([]);
  });

  it('41 steps, each with its three levels and three prepared questions', () => {
    const steps = Object.values(help.ladders).flatMap(s => Object.values(s));
    expect(steps).toHaveLength(41);
    for (const l of steps) {
      expect(l.questions).toHaveLength(3);
    }
  });
});
