/**
 * 2s-suar-2's own help checks (docs/NEW_EXERCISE.md, stage 3): what the
 * general rules cannot see. A sequence node holds no value, so the shared
 * value check sees nothing here: the levels 1 and 2, their kinds and the
 * prepared answers must never show a number of the paper (a term, a sum, a
 * raison, a first term). Level 3 («the method on our numbers») may.
 */
import { makeSystem, termValue } from '../../engine/sequences';
import exercise from '../exercises/2s-suar-2.json';
import help from './2s-suar-2.json';

const sequences = (
  exercise.parts[0]!.groups[0]!.steps.find(s => s.kind === 'method') as unknown as {
    graph: { args: { sequences: unknown } };
  }
).graph.args.sequences;
const sys = makeSystem(sequences);

/** The paper's numbers past the small ones: terms, sums, their pieces. */
function paperNumbers(): Set<number> {
  const out = new Set<number>();
  for (const name of ['a', 'b', 'A', 'B']) {
    for (const k of [1, 2, 3, 24, 25, 26, 27]) {
      out.add(termValue(sys, name, k));
    }
  }
  const raise = (n: string) => termValue(sys, n, 2) - termValue(sys, n, 1);
  for (const n of ['a', 'b']) {
    const zero = termValue(sys, n, 1) - raise(n);
    out.add(zero); // 788, 944
    out.add(termValue(sys, n, 1) + zero); // 1588, 1894
    out.add((termValue(sys, n, 1) + zero) / 2); // 794, 947
    out.add(raise(n) * 26); // 312, 156
  }
  out.add(termValue(sys, 'B', 24) - termValue(sys, 'A', 24));
  out.add(24 * 24);
  return out;
}

/** Every math string of a JSON value, `method` (level 3) left out. */
function mathOf(v: unknown, out: string[] = []): string[] {
  if (Array.isArray(v)) {
    v.forEach(x => mathOf(x, out));
  } else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      if (k === 'method') {
        continue;
      }
      if (k === 'math' && typeof x === 'string') {
        out.push(x);
      } else {
        mathOf(x, out);
      }
    }
  }
  return out;
}

test('the paper numbers are the engine\'s (a₁ = 800, a₂₆ = b₂₆ = 1100, A₂₄ = 22512)', () => {
  const numbers = paperNumbers();
  for (const n of [800, 950, 812, 824, 956, 962, 1100, 22512, 24456, 1944, 788, 944, 794, 947]) {
    expect([n, numbers.has(n)]).toEqual([n, true]);
  }
});

test('levels 1 and 2, their kinds and the answers show no number of the paper', () => {
  const numbers = paperNumbers();
  const leaks = Object.entries(help.ladders).flatMap(([q, steps]) =>
    Object.entries(steps).flatMap(([step, ladder]) =>
      mathOf(ladder).flatMap(m =>
        (m.match(/\d+/g) ?? []).map(Number).filter(n => n > 10 && numbers.has(n)).map(n => `${q}/${step}: ${n} in ${m}`),
      ),
    ),
  );
  expect(leaks).toEqual([]);
});
