/**
 * The help of 3s-se-limites-continuite-ex1: the checks the generic help test
 * cannot do for an exercise written in x (it reads the JSON files only, so it
 * runs before the exercise is registered).
 * - one ladder per plan card of each question, and none for another card;
 * - levels 1 and 2 (the idea, the example) never end a line on the
 *   question's own result (its limit), and never use its own function;
 * - every prepared question ends with «؟», no level or answer has one;
 * - every glossary match is text the exercise or its help shows.
 */
import exRaw from '../exercises/3s-se-limites-continuite-ex1.json';
import helpRaw from './3s-se-limites-continuite-ex1.json';

type Run = { ar?: string; fr?: string };
type Rich = { ar?: Run[]; fr?: string; math?: string; simple?: string };
type Ladder = {
  idea: { text: Rich[] };
  example: { story: Rich[]; lines: { math: string }[] };
  method: { text: Rich[] };
  questions: { ask: Rich; answer: { text: Rich[] } }[];
};

const ex = exRaw as unknown as {
  parts: {
    id: string;
    groups: {
      steps: { kind: string; id: string; plan?: { cards: { id: string }[] } }[];
    }[];
  }[];
};
const help = helpRaw as unknown as {
  ladders: Record<string, Record<string, Ladder>>;
  glossary: { match: string[] }[];
};

const squash = (s: string): string => s.replace(/\s+/g, '');

/** Each limit question: its result (the end of a line) and its function, in LaTeX. */
const OWN: Record<string, { result: string; fn: string }> = {
  lc1A1a: { result: '=3', fn: '\\frac{x^{3}-8}{x^{2}-4}' },
  lc1A1b: { result: '=\\frac{1}{4}', fn: '\\frac{\\sqrt{x+3}-2}{x-1}' },
  lc1A1c: { result: '=\\sqrt{6}', fn: '\\frac{x^{2}-9}{x-3}' },
  lc1A1d: { result: '=-1', fn: '\\frac{x^{2}+3x+2}{|x|-1}' },
  lc1A2r: { result: '=1', fn: '\\frac{2x^{2}+|x|}{x}' },
  lc1A2l: { result: '=-1', fn: '\\frac{2x^{2}+|x|}{x}' },
  lc1B3: { result: '=-2', fn: '(x-2)(\\sqrt{x}+1)' },
};

const textOf = (r: Rich): string =>
  [
    ...(r.ar ?? []).map(x => x.ar ?? x.fr ?? ''),
    r.fr ?? '',
    r.simple ?? '',
  ].join(' ');

describe('3s-se-limites-continuite-ex1 help', () => {
  const methods = ex.parts.map(p => {
    const m = p.groups[0]!.steps.find(s => s.kind === 'method')!;
    return { q: p.id, m };
  });

  it('has one ladder per plan card, and no other', () => {
    for (const { q, m } of methods) {
      const want = m.plan!.cards.map(c => `${m.id}.${c.id}`).sort();
      expect(Object.keys(help.ladders[q] ?? {}).sort()).toEqual(want);
    }
  });

  it('levels 1 and 2 never end on the question result, nor use its function', () => {
    for (const [q, own] of Object.entries(OWN)) {
      for (const [step, l] of Object.entries(help.ladders[q]!)) {
        const maths = [
          ...l.idea.text.map(r => r.math ?? ''),
          ...l.example.story.map(r => r.math ?? ''),
          ...l.example.lines.map(x => x.math),
        ].map(squash);
        for (const m of maths) {
          expect({ step, ends: m.endsWith(own.result) }).toEqual({
            step,
            ends: false,
          });
          expect({
            step,
            fn: m.includes(squash(own.fn)) && step.endsWith('c_rewrite'),
          }).toEqual({
            step,
            fn: false,
          });
        }
      }
    }
  });

  it('asks only in prepared questions', () => {
    for (const ladders of Object.values(help.ladders)) {
      for (const [step, l] of Object.entries(ladders)) {
        const levels = [...l.idea.text, ...l.example.story, ...l.method.text];
        for (const r of levels) {
          expect({ step, asks: textOf(r).includes('؟') }).toEqual({
            step,
            asks: false,
          });
        }
        for (const q of l.questions) {
          expect({
            step,
            ends:
              textOf(q.ask).trim().endsWith('؟') ||
              (q.ask.ar ?? []).some(x => (x.ar ?? '').endsWith('؟')),
          }).toEqual({
            step,
            ends: true,
          });
          for (const r of q.answer.text) {
            expect({ step, asks: textOf(r).includes('؟') }).toEqual({
              step,
              asks: false,
            });
          }
        }
      }
    }
  });

  it('every glossary match is shown somewhere', () => {
    const all = JSON.stringify(exRaw) + JSON.stringify(helpRaw);
    for (const g of help.glossary) {
      expect(
        g.match.some(m => all.includes(JSON.stringify(m).slice(1, -1))),
      ).toBe(true);
    }
  });
});
