/**
 * The help of 3s-se-asymptotes-ex2 (src/content/help/3s-se-asymptotes-ex2.json):
 * the checks the generic help test cannot do for an exercise written in x.
 * - one ladder per step he writes or picks on (plan cards and extra picks);
 * - no small example uses f, the question's own function, or a similar
 *   question's function (compared as written in the story's formula);
 * - levels 1 and 2 never show a result of the exercise (the bound 18,95,
 *   the encadrement 26 < f(25) < 26,1, the fraction 4 / (f(x) + x + 1), the
 *   minimum f(−1) = 2);
 * - every glossary match is text the screen shows.
 * It reads the JSON files only, so it runs before the exercise is registered.
 */
import exRaw from '../exercises/3s-se-asymptotes-ex2.json';
import helpRaw from './3s-se-asymptotes-ex2.json';

type Run = { ar: string } | { fr: string };
type Rich = { ar?: Run[]; fr?: string; math?: string; simple?: string };
type Line = { say: Rich; math: string };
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
  similar?: { statement: { fr: string } }[];
};

const ex = exRaw as unknown as {
  parts: { id: string; groups: { steps: Step[] }[] }[];
  paper: { parts: { questions: { wording: Rich[] }[] }[] };
  statement: { fr: string };
};
const help = helpRaw as unknown as {
  ladders: Record<string, Record<string, Ladder>>;
  glossary: { id: string; match: string[] }[];
};

const methodOf = (part: (typeof ex.parts)[number]): Step =>
  part.groups[0]!.steps.find(s => s.kind === 'method')!;

const squash = (s: string): string => s.replace(/\s+/g, '');

/** Every formula and word of levels 1 and 2 of a ladder. */
function earlyText(l: Ladder): string {
  const rich = [...l.idea.text, ...l.example.story, l.example.rule, l.example.bridge];
  const lines = l.example.lines.flatMap(x => [x.say, { math: x.math }]);
  return [...rich, ...lines]
    .map(r => [r.math ?? '', r.simple ?? '', ...(r.ar ?? []).map(x => ('ar' in x ? x.ar : x.fr))].join(' '))
    .join(' ');
}

describe('3s-se-asymptotes-ex2 help', () => {
  it('has one ladder per step he writes or picks on', () => {
    for (const part of ex.parts) {
      const m = methodOf(part);
      const expected = new Set([
        ...(m.plan?.cards ?? []).map(c => `${m.id}.${c.id}`),
        ...(m.picks ?? []).map(p => `${m.id}.${p.id}`),
      ]);
      expect(new Set(Object.keys(help.ladders[part.id] ?? {}))).toEqual(expected);
    }
  });

  it('keeps the exercise and similar functions out of the small examples', () => {
    const own = ['x^{2}+2x+5', 'x^2+2x+5', '(x+1)^{2}+4'];
    const similar = ['x^{2}-4x+13', 'x^{2}+6x+10', 'x^{2}+4x+7', 'x^{2}-4x+7', 'x^{2}+6x+11', '3x^{2}+x+1', '2x^{2}+6x+9'];
    for (const [q, steps] of Object.entries(help.ladders)) {
      for (const [k, l] of Object.entries(steps)) {
        const story = squash(
          [...l.example.story.map(r => r.math ?? ''), ...l.example.lines.map(x => x.math)].join(' '),
        );
        for (const f of [...own, ...similar]) {
          expect({ step: `${q}/${k}`, has: story.includes(squash(f)) ? f : null }).toEqual({ step: `${q}/${k}`, has: null });
        }
      }
    }
  });

  it('never shows a result of the exercise in levels 1 and 2', () => {
    const results = ['18{,}95', '18,95', '26{,}1', '26,1', '\\frac{4}{f(x)', 'f(-1)=2', 'f(-1) = 2'];
    for (const [q, steps] of Object.entries(help.ladders)) {
      for (const [k, l] of Object.entries(steps)) {
        const text = earlyText(l);
        for (const r of results) {
          expect({ step: `${q}/${k}`, has: text.includes(r) ? r : null }).toEqual({ step: `${q}/${k}`, has: null });
        }
      }
    }
  });

  it('matches glossary entries that the screen shows', () => {
    const shown = [
      ex.statement.fr,
      ...ex.paper.parts.flatMap(p => p.questions.flatMap(q => q.wording.map(w => `${w.fr ?? ''} ${w.math ?? ''}`))),
    ].join(' ');
    for (const g of help.glossary) {
      expect({ id: g.id, shown: g.match.some(m => shown.includes(m)) }).toEqual({ id: g.id, shown: true });
    }
  });
});
