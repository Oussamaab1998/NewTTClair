/**
 * The help of 3s-si-derivabilite-ex6 (src/content/help/3s-si-derivabilite-ex6.json):
 * the checks the generic help test cannot do for this exercise.
 * - levels 1 and 2 and the prepared answers never show the exercise's own
 *   expressions or results (√(4 − 2x), (x² + 2)/(x + 1), x − 1 + 3/(x + 1),
 *   the rates (x − 2)/(x + 1) and −2/(√(4 − 2x) + 2), the half-tangents
 *   y = −2x + 2 and y = −x/2 + 2, the tangent y = x/4 + 5/4): their examples
 *   use g, h and k of their own;
 * - every example figure draws a function of its own, never f;
 * - every glossary match is text the exercise shows (paper, cards, copy).
 * It reads the JSON files, so it runs before the exercise is registered.
 */
import ex from '../exercises/3s-si-derivabilite-ex6.json';
import help from './3s-si-derivabilite-ex6.json';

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
  '\\sqrt{4-2x}',
  '\\frac{x^{2}+2}{x+1}',
  'x-1+\\frac{3}{x+1}',
  '\\frac{x-2}{x+1}',
  '\\frac{3}{x+1}',
  '-2x+2',
  '-\\frac{1}{2}x+2',
  '\\frac{1}{4}x+\\frac{5}{4}',
  '\\frac{4}{x^{2}}-\\frac{2}{x}',
].map(squash);

describe('3s-si-derivabilite-ex6 help', () => {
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
        'expr:sqrt(4-2x)',
        'expr:(x^2+2)/(x+1)',
        'expr:-sqrt(4/x^2-2/x)',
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
