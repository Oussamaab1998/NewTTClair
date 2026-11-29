/**
 * The help of 3s-se-nombre-derive-ex1 (src/content/help/3s-se-nombre-derive-ex1.json):
 * the checks the generic help test cannot do for this exercise.
 * - every step of the 16 questions has its ladder and its three prepared questions;
 * - no small example (level 2) and no prepared answer uses one of the
 *   exercise's own functions (f, g, u, v, φ): examples have their own numbers;
 * - no example line ends on a result of its own step (f′(0) = 3, g′(1) = 1/4,
 *   u′(2) = 1/6, v′(0) = 8, φ′_d(−2) = −3, φ′_g(−2) = 3, the tangents);
 * - levels and answers never ask (no «؟»), prepared questions always do.
 */
import raw from './3s-se-nombre-derive-ex1.json';
import { LadderSchema } from './schema';

type Rich = { ar?: { ar?: string; fr?: string }[]; simple?: string; math?: string };
type Ladder = ReturnType<typeof LadderSchema.parse>;

const ladders = raw.ladders as unknown as Record<string, Record<string, Ladder>>;

/** The exercise's own functions, as the help writes them in LaTeX. */
const OWN = [
  '\\frac{2x - 1}{x + 1}',
  '\\sqrt{x + 3}',
  '\\sqrt{x + 7}',
  '(2x + 1)^{4}',
  '(x - 1)|x + 2|',
];

/** A step's own result: an example line must not end on it. */
const OWN_RESULTS: Record<string, string[]> = {
  nd1Q1a: ['= 3'],
  nd1Q2a: ['= \\frac{1}{4}'],
  nd1Q3a: ['= \\frac{1}{6}'],
  nd1Q3b: ['= 8'],
  nd1Q4b1: ['= -3'],
  nd1Q4b2: ['= 3'],
  nd1Q1b: ['3x - 1'],
  nd1Q1d3: ['3x + 11'],
};

const richText = (r: Rich | undefined): string =>
  r === undefined
    ? ''
    : [...(r.ar ?? []).map(x => x.ar ?? x.fr ?? ''), r.simple ?? '', r.math ?? ''].join(' ');

const steps = Object.entries(ladders).flatMap(([q, byStep]) =>
  Object.entries(byStep).map(([id, l]) => ({ q, id, l })),
);

describe('3s-se-nombre-derive-ex1 help', () => {
  it('has a ladder on every step of the 16 questions, each with three prepared questions', () => {
    expect(Object.keys(ladders)).toHaveLength(16);
    expect(steps).toHaveLength(51);
    for (const { l } of steps) {
      expect(LadderSchema.safeParse(l).success).toBe(true);
      expect(l.questions).toHaveLength(3);
    }
  });

  it('keeps the exercise functions out of the examples and the prepared answers', () => {
    const issues: string[] = [];
    for (const { q, id, l } of steps) {
      const texts = [
        ...l.example.story.map(s => richText(s as Rich)),
        ...l.example.lines.map(x => x.math),
        ...(l.questions ?? []).flatMap(x => [
          ...x.answer.text.map(t => richText(t as Rich)),
          ...(x.answer.lines ?? []).map(y => y.math),
        ]),
      ];
      for (const t of texts) {
        for (const own of OWN) {
          if (t.includes(own)) {
            issues.push(`${q}/${id}: ${own}`);
          }
        }
      }
    }
    expect(issues).toEqual([]);
  });

  it('never ends an example line on its own step result', () => {
    const issues: string[] = [];
    for (const { q, id, l } of steps) {
      for (const end of OWN_RESULTS[q] ?? []) {
        for (const x of l.example.lines) {
          if (x.math.trimEnd().endsWith(end)) {
            issues.push(`${q}/${id}: ${x.math}`);
          }
        }
      }
    }
    expect(issues).toEqual([]);
  });

  it('asks only in prepared questions', () => {
    const issues: string[] = [];
    for (const { q, id, l } of steps) {
      const levels = [
        ...l.idea.text,
        ...l.example.story,
        l.example.rule,
        l.example.bridge,
        ...l.method.text,
      ].map(r => richText(r as Rich));
      if (levels.some(t => t.includes('؟'))) {
        issues.push(`${q}/${id}: a level asks`);
      }
      for (const x of l.questions ?? []) {
        if (!richText(x.ask as Rich).includes('؟')) {
          issues.push(`${q}/${id}/${x.id}: does not ask`);
        }
        if (x.answer.text.some(t => richText(t as Rich).includes('؟'))) {
          issues.push(`${q}/${id}/${x.id}: the answer asks`);
        }
      }
    }
    expect(issues).toEqual([]);
  });
});
