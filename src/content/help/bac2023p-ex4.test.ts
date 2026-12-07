/**
 * The help of bac2023p-ex4 (src/content/help/bac2023p-ex4.json): the checks
 * the generic help test cannot do for this analysis exercise.
 * Read from the JSON files, so it runs before the exercise is registered.
 * - one ladder per plan card he writes or picks on, and none for another card;
 * - no example, picture or rule line (levels 1 and 2, all kinds) uses f itself
 *   or shows the step's own result (the rewritten form, f′, the maximum,
 *   the slope of T).
 */
import exRaw from '../exercises/bac2023p-ex4.json';
import helpRaw from './bac2023p-ex4.json';

type Card = { id: string };
type Method = { id: string; kind: string; plan: { cards: Card[] } };
type Part = { id: string; groups: { steps: { kind: string }[] }[] };

const parts = (exRaw as unknown as { parts: Part[] }).parts;
const ladders = (helpRaw as unknown as { ladders: Record<string, Record<string, Record<string, unknown>>> })
  .ladders;

/** Every string of levels 1 and 2 and of the kinds (not the method, level 3). */
function shown(step: Record<string, unknown>): string[] {
  const out: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === 'string') {
      out.push(v.replace(/\s+/g, ''));
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v && typeof v === 'object') {
      Object.values(v).forEach(walk);
    }
  };
  walk(step.idea);
  walk(step.example);
  walk(step.kinds);
  return out;
}

const squash = (s: string): string => s.replace(/\s+/g, '');

/** r appears in s, not as the tail of a bigger term (4\sqrt{x}… is another function). */
function shows(s: string, r: string): boolean {
  for (let i = s.indexOf(r); i >= 0; i = s.indexOf(r, i + 1)) {
    if (!/[0-9a-zA-Z]/.test(s.charAt(i - 1))) {
      return true;
    }
  }
  return false;
}

/** f, in the LaTeX and board forms a picture or a line could use. */
const F_FORMS = ['\\sqrt{x}\\,(1-\\ln x)', '\\sqrt{x}(1-\\lnx)', 'sqrt(x)*(1-ln(x))'].map(squash);

/** Per question: what levels 1 and 2 must never show. */
const RESULTS: Record<string, string[]> = {
  b23p4A1a: ['\\sqrt{x}-2\\sqrt{x}\\ln\\sqrt{x}'],
  b23p4A1b: ['\\frac{1-\\lnx}{\\sqrt{x}}'],
  b23p4A2b: ['\\frac{1}{\\sqrt{x}}-\\frac{2\\ln\\sqrt{x}}{\\sqrt{x}}'],
  b23p4A3a: ['\\frac{1+\\lnx}{2\\sqrt{x}}', '-\\frac{1}{2\\sqrt{x}}(1+\\lnx)', '-\\frac{1}{x}'],
  b23p4A3b: ['\\frac{2}{\\sqrt{e}}'],
  b23p4A4a: ['-\\frac{1}{\\sqrt{e}}', '\\frac{x-e}{\\sqrt{e}}'],
  b23p4A5b: ['\\frac{2}{\\sqrt{e}}', '-\\frac{1}{\\sqrt{e}}'],
};

const methods = parts.map(p => ({
  id: p.id,
  method: p.groups[0]!.steps.find(s => s.kind === 'method') as unknown as Method,
}));

describe('bac2023p-ex4 help', () => {
  it('has one ladder per plan card, and none for another card', () => {
    for (const { id, method } of methods) {
      const want = method.plan.cards.map(c => `${method.id}.${c.id}`).sort();
      expect([id, Object.keys(ladders[id] ?? {}).sort()]).toEqual([id, want]);
    }
  });

  it('never uses f itself in an example, a picture or a rule', () => {
    for (const [q, steps] of Object.entries(ladders)) {
      for (const [frame, step] of Object.entries(steps)) {
        for (const s of shown(step)) {
          for (const f of F_FORMS) {
            expect([q, frame, s.includes(f)]).toEqual([q, frame, false]);
          }
        }
      }
    }
  });

  it("never shows the step's own result in levels 1 and 2", () => {
    for (const [q, results] of Object.entries(RESULTS)) {
      for (const [frame, step] of Object.entries(ladders[q] ?? {})) {
        for (const s of shown(step)) {
          for (const r of results.map(squash)) {
            expect([q, frame, r, shows(s, r)]).toEqual([q, frame, r, false]);
          }
        }
      }
    }
  });
});
