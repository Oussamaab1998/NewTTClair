/**
 * The help of 4s-ln-ex3 (src/content/help/4s-ln-ex3.json): the checks the
 * generic help test cannot do for this exercise.
 * - levels 1 and 2 and the prepared answers never show the exercise's own
 *   expressions or results (x − 2 ln x, (x − 2)/x, 1 − 2/x, the minimum
 *   2 − 2 ln 2, the tangent y = −x + 2, the three equations of part 1 and
 *   their sets): their examples use k(x) = x − 5 ln x, 3x − 5 ln x,
 *   m(x) = 3x − ln x or 2x − ln x and equations of their own;
 * - every figure (both kinds) draws a function of its own, never f;
 * - every glossary match is text the exercise shows (paper, cards, copy);
 * - the discussion of f(x) = m: the engine counts 2 solutions above the
 *   minimum (the case the step cards do not read, see the plan).
 * It reads the JSON files, so it runs before the exercise is registered.
 */
import { countSolutions } from '../../engine/curve';
import { evaluateReal, parseExpression } from '../../engine/expression';
import ex from '../exercises/4s-ln-ex3.json';
import help from './4s-ln-ex3.json';

type Run = { ar: string } | { fr: string };
type RichLike = { ar?: Run[]; fr?: string; math?: string; simple?: string };
type Line = { say?: RichLike; math: string };
type Question = {
  answer: { text: RichLike[]; lines?: Line[]; after?: RichLike };
};
type LadderLike = {
  idea: { text: RichLike[] };
  example: {
    story: RichLike[];
    lines: Line[];
    rule: RichLike;
    bridge: RichLike;
  };
  kinds: {
    idea: { picture: { figure: { props: { fn: string } } } };
    example: { picture: { figure: { props: { fn: string } } } };
  };
  questions: Question[];
};

const squash = (s: string): string =>
  s.replace(/\s+/g, '').replace(/\\,|\\;/g, '');

const ladders: [string, LadderLike][] = Object.entries(
  help.ladders as unknown as Record<string, Record<string, LadderLike>>,
).flatMap(([q, steps]) =>
  Object.entries(steps).map(
    ([s, l]) => [`${q}/${s}`, l] as [string, LadderLike],
  ),
);

/** Every formula a student reads before level 3, and in the prepared answers. */
function formulasBeforeMethod(l: LadderLike): string[] {
  const rich = (r: RichLike | undefined): string[] => (r?.math ? [r.math] : []);
  return [
    ...l.idea.text.flatMap(rich),
    ...l.example.story.flatMap(rich),
    ...l.example.lines.map(x => x.math),
    ...rich(l.example.rule),
    ...rich(l.example.bridge),
    ...l.questions.flatMap(q => [
      ...q.answer.text.flatMap(rich),
      ...(q.answer.lines ?? []).map(x => x.math),
      ...rich(q.answer.after),
    ]),
  ];
}

/** The exercise's own functions and results, as LaTeX, spaces removed. */
const OWN = [
  'x-2\\lnx',
  '\\frac{x-2}{x}',
  '1-\\frac{2}{x}',
  '2-2\\ln2',
  '-x+2',
  '\\ln(x+1)+\\ln(x-1)',
  '\\ln(3-x)',
  '(\\lnx)^2-\\lnx-2',
  'e^{-1}',
  '\\{2\\}',
  '[1;3[',
].map(squash);

describe('4s-ln-ex3 help', () => {
  it('has a ladder for every question of the exercise', () => {
    const parts = (ex as { parts: { id: string }[] }).parts.map(p => p.id);
    expect(Object.keys(help.ladders).sort()).toEqual([...parts].sort());
  });

  it.each(ladders)(
    '%s: levels 1 and 2 and the answers keep to their own numbers',
    (_, l) => {
      for (const f of formulasBeforeMethod(l)) {
        for (const own of OWN) {
          expect({
            formula: f,
            has: squash(f).includes(own) ? own : null,
          }).toEqual({
            formula: f,
            has: null,
          });
        }
      }
    },
  );

  it.each(ladders)('%s: the figures draw functions of their own', (_, l) => {
    for (const fig of [
      l.kinds.idea.picture.figure,
      l.kinds.example.picture.figure,
    ]) {
      expect(['expr:x-2ln(x)', 'expr:(x-2)/x', 'expr:1-2/x']).not.toContain(
        fig.props.fn,
      );
    }
  });

  it('every glossary match is text the exercise shows', () => {
    const paper = JSON.stringify(ex);
    for (const g of help.glossary) {
      expect({ id: g.id, shown: g.match.some(m => paper.includes(m)) }).toEqual(
        {
          id: g.id,
          shown: true,
        },
      );
    }
  });

  it('f(x) = m: none below the minimum, one at it, two above it', () => {
    const p = parseExpression('x-2ln(x)', { variables: ['x'] });
    if (!p.ok) {
      throw new Error('x-2ln(x) does not read');
    }
    const f = (x: number): number => evaluateReal(p.ast, { x });
    const pos = { from: 0, to: Infinity, fromOpen: true, toOpen: true };
    const min = 2 - 2 * Math.log(2);
    expect(countSolutions(f, min - 0.5, pos)).toBe(0);
    expect(countSolutions(f, min, pos)).toBe(1);
    expect(countSolutions(f, 3, pos)).toBe(2);
    expect(countSolutions(f, min + 0.01, pos)).toBe(2);
  });
});
