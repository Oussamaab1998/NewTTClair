/**
 * The help of bac2025p-si-ex4 (Bac Sc. informatique 2025 principale, Exercice 4:
 * g(x) = 1 + 1/x − x − ln x, f(x) = (x + ln x)e^(−x), α and β), checked where
 * the generic help test (help.test.ts) cannot go:
 * - every formula of the file is drawn by the math renderer;
 * - every figure draws a model of its own (named k, m, h, v, w, g), never
 *   the exercise's f or g;
 * - levels 1 and 2 never show the exercise's own functions, limits or
 *   results (its models are k(x) = 5 − 3x − ln x, (3 − ln x)e^(2x),
 *   (1 + ln x)/x, (3 − x)eˣ, x², 2 + ln(x − 1)/(x − 1) and others);
 * - every line to fill, filled, is a line the step credits.
 * It reads the JSON files, so it runs before the exercise is registered.
 */
import { parseLatexSubset } from '../../lesson/math/latexSubset';
import help from './bac2025p-si-ex4.json';

type Run = { ar: string } | { fr: string };
type RichLike = { ar?: Run[]; math?: string; simple?: string };
type Line = { say?: RichLike; math: string };
type Fig = { component: string; props: { fn: string; name?: string } };
type LadderLike = {
  idea: { text: RichLike[] };
  example: { story: RichLike[]; lines: Line[]; rule: RichLike; bridge: RichLike };
  method: { text: RichLike[]; fill?: { template: string; answer: string[] } };
  kinds: {
    idea: { picture: { figure: Fig }; example: { lines: Line[] } };
    example: { picture: { figure: Fig }; rule: { lines: Line[] } };
  };
  questions: { answer: { text: RichLike[]; lines?: Line[] } }[];
};

const LADDERS: [string, LadderLike][] = Object.entries(
  help.ladders as unknown as Record<string, Record<string, LadderLike>>,
).flatMap(([, byStep]) => Object.entries(byStep));

const squash = (s: string): string => s.replace(/\s+/g, '').replace(/\\[,;!]/g, '');

/** The exercise's own expressions and results, as the help could write them. */
const OWN = [
  '1+\\frac{1}{x}-x-\\lnx',
  '(x+\\lnx)e^{-x}',
  "-\\frac{1}{x^{2}}-1-\\frac{1}{x}",
  '1{,}3<\\alpha<1{,}4',
  '\\ln\\beta=-\\beta',
  "f'(\\beta)=1+\\beta",
];

function levelOneTwoMath(l: LadderLike): string[] {
  return [
    ...l.idea.text,
    ...l.example.story,
    l.example.rule,
    l.example.bridge,
  ]
    .flatMap(r => (r.math !== undefined ? [r.math] : []))
    .concat(
      l.example.lines.map(x => x.math),
      l.kinds.idea.example.lines.map(x => x.math),
      l.kinds.example.rule.lines.map(x => x.math),
    );
}

describe('bac2025p-si-ex4 help', () => {
  it('has a ladder for every step, nothing reviewed yet', () => {
    expect(help.reviewed).toBe(false);
    expect(Object.keys(help.ladders)).toHaveLength(16);
    expect(LADDERS.length).toBeGreaterThanOrEqual(48);
  });

  it('every formula is drawn by the math renderer', () => {
    const all = LADDERS.flatMap(([, l]) => [
      ...levelOneTwoMath(l),
      ...l.method.text.flatMap(r => (r.math !== undefined ? [r.math] : [])),
      ...l.questions.flatMap(q => (q.answer.lines ?? []).map(x => x.math)),
    ]);
    const bad = all.filter(m => {
      try {
        parseLatexSubset(m);
        return false;
      } catch {
        return true;
      }
    });
    expect(bad).toEqual([]);
  });

  it('every figure draws a model of its own, never f or g of the exercise', () => {
    const own = ['(x+ln(x))e^(-x)', '1+1/x-x-ln(x)'];
    for (const [key, l] of LADDERS) {
      for (const fig of [l.kinds.idea.picture.figure, l.kinds.example.picture.figure]) {
        const fn = fig.props.fn.replace(/^expr:/, '').replace(/\s+/g, '');
        expect({ key, own: own.includes(fn) }).toEqual({ key, own: false });
        // A plotted model carries its own name (SecantToTangent draws ln with no title).
        const named = fig.component !== 'FunctionPlot' || fig.props.name !== undefined;
        expect({ key, named }).toEqual({ key, named: true });
      }
    }
  });

  it('levels 1 and 2 never show the exercise own expressions or results', () => {
    const hits: string[] = [];
    for (const [key, l] of LADDERS) {
      for (const m of levelOneTwoMath(l)) {
        const s = squash(m);
        for (const o of OWN) {
          if (s.includes(squash(o))) {
            hits.push(`${key}: ${m}`);
          }
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('every line step has a line to fill with its answer chips', () => {
    const fills = LADDERS.filter(([, l]) => l.method.fill);
    expect(fills.length).toBeGreaterThanOrEqual(14);
    for (const [key, l] of fills) {
      const f = l.method.fill!;
      const slots = (f.template.match(/\{\}/g) ?? []).length;
      expect({ key, slots }).toEqual({ key, slots: f.answer.length });
    }
  });
});
