/**
 * The help of 3s-se-asymptotes-ex1 (src/content/help/3s-se-asymptotes-ex1.json):
 * the checks the generic help test cannot do for an exercise written in x.
 * - one ladder per step he writes or picks on (plan cards and extra picks);
 * - no small example uses one of the exercise's functions or a similar
 *   question's function (compared as written in the story's formulas);
 * - levels 1 and 2 never show a result of the exercise (the limit −3/2, the
 *   form 2x + 1 + 1/(x − 2), the conjugate form, x < −98 or x > 102, I(2 ; 5),
 *   N(4 − x ; 10 − f(x)));
 * - every glossary match is text the screen shows.
 * It reads the JSON files only, so it runs before the exercise is registered.
 */
import exRaw from '../exercises/3s-se-asymptotes-ex1.json';
import helpRaw from './3s-se-asymptotes-ex1.json';

type Run = { ar: string } | { fr: string };
type Rich = { ar?: Run[]; fr?: string; math?: string; simple?: string };
type Line = { say?: Rich; math: string };
type Ladder = {
  idea: { text: Rich[] };
  example: { story: Rich[]; lines: Line[]; rule: Rich; bridge: Rich };
  method: { text: Rich[]; fill?: { template: string } };
  questions: { id: string; answer: { text: Rich[]; lines?: Line[] } }[];
};
type Step = {
  kind: string;
  id: string;
  plan?: { cards: { id: string }[] };
  picks?: { id: string }[];
};

const ex = exRaw as unknown as {
  parts: { id: string; groups: { steps: Step[] }[] }[];
  paper: {
    parts: {
      intro?: Rich[];
      questions: { wording: Rich[]; subs?: { wording: Rich[] }[] }[];
    }[];
  };
};
const help = helpRaw as unknown as {
  ladders: Record<string, Record<string, Ladder>>;
  glossary: { id: string; match: string[] }[];
};

const methodOf = (part: (typeof ex.parts)[number]): Step =>
  part.groups[0]!.steps.find(s => s.kind === 'method')!;

const squash = (s: string): string => s.replace(/\s+/g, '');

const textOf = (r: Rich): string =>
  [
    r.math ?? '',
    r.simple ?? '',
    r.fr ?? '',
    ...(r.ar ?? []).map(x => ('ar' in x ? x.ar : x.fr)),
  ].join(' ');

/** Every formula and word of levels 1 and 2 of a ladder. */
function earlyText(l: Ladder): string {
  const rich = [
    ...l.idea.text,
    ...l.example.story,
    l.example.rule,
    l.example.bridge,
  ];
  const lines = l.example.lines.flatMap(x => [x.say ?? {}, { math: x.math }]);
  return [...rich, ...lines].map(textOf).join(' ');
}

const allLadders = (): [string, Ladder][] =>
  Object.entries(help.ladders).flatMap(([q, steps]) =>
    Object.entries(steps).map(([k, l]) => [`${q}/${k}`, l] as [string, Ladder]),
  );

describe('3s-se-asymptotes-ex1 help', () => {
  it('has one ladder per step he writes or picks on', () => {
    for (const part of ex.parts) {
      const m = methodOf(part);
      const expected = new Set([
        ...(m.plan?.cards ?? []).map(c => `${m.id}.${c.id}`),
        ...(m.picks ?? []).map(p => `${m.id}.${p.id}`),
      ]);
      expect(new Set(Object.keys(help.ladders[part.id] ?? {}))).toEqual(
        expected,
      );
    }
  });

  it('keeps the exercise and similar functions out of the small examples', () => {
    const own = [
      '-2x^{3}+5x^{2}-7',
      '3x^{2}-x+4',
      '\\frac{x^{2}+1}{x+3}',
      '\\frac{x+1}{x-3}',
      'x^{2}+4x',
      '2x^{2}-3x-1',
      '\\frac{1}{x-2}',
    ];
    const similar = [
      '-3x^{3}+2x^{2}+1',
      '4x^{3}-x^{2}+5',
      '5x^{2}+x-2',
      '{2x^{2}-1}',
      'x^{2}+2}{x-1}',
      'x^{2}-3}{2-x}',
      'x+2}{x-5}',
      '1-x}{x-4}',
      'x^{2}+6x',
      'x^{2}-2x',
      '3x-2',
      '-x+4',
      '3x^{2}-5x+1',
      'x^{2}+x+3',
    ];
    for (const [step, l] of allLadders()) {
      const story = squash(
        [
          ...l.example.story.map(r => r.math ?? ''),
          ...l.example.lines.map(x => x.math),
        ].join(' '),
      );
      for (const f of [...own, ...similar]) {
        expect({ step, has: story.includes(squash(f)) ? f : null }).toEqual({
          step,
          has: null,
        });
      }
    }
  });

  it('never shows a result of the exercise in levels 1 and 2', () => {
    const results = [
      '-\\frac{3}{2}',
      '−3/2',
      '2x+1+\\frac{1}{x-2}',
      '\\frac{4x}{\\sqrt{x^{2}+4x}+x}',
      '-98',
      '102',
      'I(2',
      '4-x',
      '10-f(x)',
      'y=x+2',
    ];
    for (const [step, l] of allLadders()) {
      const text = squash(earlyText(l));
      for (const r of results) {
        expect({ step, has: text.includes(squash(r)) ? r : null }).toEqual({
          step,
          has: null,
        });
      }
    }
  });

  it('matches glossary entries that the screen shows', () => {
    const shown = ex.paper.parts
      .flatMap(p => [
        ...(p.intro ?? []),
        ...p.questions.flatMap(q => [
          ...q.wording,
          ...(q.subs ?? []).flatMap(s => s.wording),
        ]),
      ])
      .map(w => `${w.fr ?? ''} ${w.math ?? ''}`)
      .join(' ');
    for (const g of help.glossary) {
      expect({ id: g.id, shown: g.match.some(m => shown.includes(m)) }).toEqual(
        { id: g.id, shown: true },
      );
    }
  });
});
