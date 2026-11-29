/**
 * The help of 3s-se-nombre-derive-ex2 (src/content/help/3s-se-nombre-derive-ex2.json):
 * the checks the generic help test cannot do for this exercise.
 * - levels 1 and 2 and the prepared answers never show the slide's own
 *   expressions or results (−(4/3)x + 4, (1/3)(x − 4)², f′(x) = (2/3)(x − 4),
 *   the tangents at E, F and 3, f(2) = 4/3, F(5/2 ; 3/4)): their examples
 *   have numbers of their own;
 * - every example figure draws a function of its own, never the slide;
 * - every glossary match is text the exercise shows (paper, cards, copy).
 * It reads the JSON files, so it runs before the exercise is registered.
 */
import ex from '../exercises/3s-se-nombre-derive-ex2.json';
import help from './3s-se-nombre-derive-ex2.json';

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
    figure?: { props: { fn: string } };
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
  '-\\frac{4}{3}x+4',
  '\\frac{1}{3}(x-4)^{2}',
  '\\frac{2}{3}(x-4)',
  '-\\frac{2}{3}x+\\frac{7}{3}',
  '-x+\\frac{13}{4}',
  '=\\frac{4}{3}',
  '\\frac{13}{4}',
  '\\frac{7}{3}',
  '\\frac{47}{150}',
  'x=\\frac{5}{2}',
].map(squash);

describe('3s-se-nombre-derive-ex2 help', () => {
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

  it.each(ladders)(
    '%s: an example figure draws a function of its own',
    (_, l) => {
      const fn = l.example.figure?.props.fn;
      if (fn === undefined) {
        return;
      }
      expect([
        'expr:-4/3*x+4+(1/3)*((x-2+abs(x-2))/2)^2',
        'expr:-4/3*x+4',
        'expr:(1/3)*(x-4)^2',
      ]).not.toContain(fn);
    },
  );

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
