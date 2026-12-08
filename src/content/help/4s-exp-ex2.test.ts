/**
 * The help of 4s-exp-ex2 (src/content/help/4s-exp-ex2.json): the checks the
 * generic help test cannot do for this exercise.
 * - levels 1 and 2 and the prepared answers never show the exercise's own
 *   expressions or results (x − 1 + 2e^(−x), e^(−x)(2 + (x − 1)eˣ),
 *   1 − 2e^(−x), the sets {0 ; ln 2} and ]−∞ ; ln(3)/2], the tangent
 *   y = −x + 1): their examples use k(x) = x + 2 + 4e^(−x) and equations
 *   of their own;
 * - every figure (both kinds) draws a function of its own, never f;
 * - every glossary match is text the exercise shows (paper, cards, copy).
 * It reads the JSON files, so it runs before the exercise is registered.
 */
import ex from '../exercises/4s-exp-ex2.json';
import help from './4s-exp-ex2.json';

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
  'x-1+2e^{-x}',
  'e^{-x}\\left(2+(x-1)e^{x}\\right)',
  '1-2e^{-x}',
  '\\{0;\\ln2\\}',
  '\\frac{\\ln3}{2}',
  '-x+1',
  'e^{2x}-3e^{x}+2',
  '3e^{-x}',
].map(squash);

describe('4s-exp-ex2 help', () => {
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
      expect(['expr:x-1+2e^(-x)', 'expr:1-2e^(-x)']).not.toContain(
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
});
