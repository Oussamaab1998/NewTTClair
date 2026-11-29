/**
 * The help of 3s-se-fonctions-trigo-ex1 (src/content/help/3s-se-fonctions-trigo-ex1.json):
 * the checks the generic help test cannot do for this exercise.
 * - every step of the 16 questions has its ladder and its three prepared questions;
 * - no small example (level 2) and no prepared answer uses one of the
 *   exercise's own functions (f = cos 2x + √3 sin 2x = 2cos(2x − π/3), g = tan x − x);
 * - no example line ends on a result of its own step (f(π/6) = 2, the slope
 *   2√3, the tangent y = 2√3 x + 1, the solutions of f(x) = 1 and f(x) ≥ 1);
 * - levels and answers never ask (no «؟»), prepared questions always do.
 */
import raw from './3s-se-fonctions-trigo-ex1.json';
import { LadderSchema } from './schema';

type Rich = { ar?: { ar?: string; fr?: string }[]; simple?: string; math?: string };
type Ladder = ReturnType<typeof LadderSchema.parse>;

const ladders = raw.ladders as unknown as Record<string, Record<string, Ladder>>;

/** The exercise's own functions, as the help writes them in LaTeX. */
const OWN = [
  '\\sqrt{3}\\,\\sin 2x',
  '2\\cos\\left(2x - \\frac{\\pi}{3}\\right)',
  '\\tan x - x',
];

/** A step's own result: an example line must not end on it. */
const OWN_RESULTS: Record<string, string[]> = {
  tr1a3b: ['= 2'],
  tr1a5a: ['= 2\\sqrt{3}', '2\\sqrt{3}\\,x + 1', '2\\sqrt{3}x + 1'],
  tr1a5b: ['= 2\\sqrt{3}'],
  tr1a4a: ['\\frac{\\pi}{3} + k\\pi'],
  tr1a4b: ['\\left[0, \\frac{\\pi}{3}\\right]'],
};

const richText = (r: Rich | undefined): string =>
  r === undefined
    ? ''
    : [...(r.ar ?? []).map(x => x.ar ?? x.fr ?? ''), r.simple ?? '', r.math ?? ''].join(' ');

const steps = Object.entries(ladders).flatMap(([q, byStep]) =>
  Object.entries(byStep).map(([id, l]) => ({ q, id, l })),
);

describe('3s-se-fonctions-trigo-ex1 help', () => {
  it('has a ladder on every step of the 16 questions, each with three prepared questions', () => {
    expect(Object.keys(ladders)).toHaveLength(16);
    expect(steps).toHaveLength(50);
    for (const { l } of steps) {
      expect(LadderSchema.safeParse(l).success).toBe(true);
      expect(l.questions).toHaveLength(3);
    }
  });

  it('keeps the exercise functions out of the examples and the prepared answers', () => {
    const issues: string[] = [];
    for (const { q, id, l } of steps) {
      const shown = [
        ...l.example.story.map(s => richText(s as Rich)),
        ...l.example.lines.map(x => x.math),
        ...(l.questions ?? []).flatMap(x => [
          ...x.answer.text.map(t => richText(t as Rich)),
          ...(x.answer.lines ?? []).map(y => y.math),
        ]),
      ].join(' | ');
      for (const own of OWN) {
        if (shown.includes(own)) {
          issues.push(`${q}/${id}: ${own}`);
        }
      }
    }
    expect(issues).toEqual([]);
  });

  it('never ends an example line on the result of its own step', () => {
    const issues: string[] = [];
    for (const { q, id, l } of steps) {
      for (const end of OWN_RESULTS[q] ?? []) {
        for (const line of l.example.lines) {
          if (line.math.trim().endsWith(end)) {
            issues.push(`${q}/${id}: ${line.math}`);
          }
        }
      }
    }
    expect(issues).toEqual([]);
  });

  it('asks only in the prepared questions', () => {
    const issues: string[] = [];
    for (const { q, id, l } of steps) {
      for (const x of l.questions ?? []) {
        if (!richText(x.ask as Rich).includes('\u061F')) {
          issues.push(`${q}/${id}/${x.id}: no question mark`);
        }
        if (x.answer.text.some(t => richText(t as Rich).includes('\u061F'))) {
          issues.push(`${q}/${id}/${x.id}: the answer asks`);
        }
      }
      if (
        [...l.idea.text, ...l.method.text, l.example.rule, l.example.bridge].some(t =>
          richText(t as Rich).includes('\u061F'),
        )
      ) {
        issues.push(`${q}/${id}: a level asks`);
      }
    }
    expect(issues).toEqual([]);
  });
});
