/**
 * The help of bac2023c-ex2 (src/content/help/bac2023c-ex2.json): the checks
 * the generic help test cannot do for this probability exercise (a die with
 * faces −2, −2, 1, 1, 1, 1 thrown twice, the sign of the product; then cards
 * drawn from a box of two green and three red).
 * Read from the JSON files, so it runs without the app catalog.
 * - one ladder per plan card he writes or picks on, and none for another card;
 * - no example, picture or rule line (levels 1 and 2, all kinds) shows the
 *   step's own result (p(PP), p(NN), p(A), and the die's 4/6 and 2/6).
 */
import exRaw from '../exercises/bac2023c-ex2.json';
import helpRaw from './bac2023c-ex2.json';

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

/** Per question: what levels 1 and 2 must never show (LaTeX and board forms). */
const RESULTS: Record<string, string[]> = {
  b23c2q1a: [
    '\\frac{4}{9}', '\\frac{1}{9}', '\\frac{5}{9}', '\\frac{4}{6}', '\\frac{2}{6}',
    '\\frac{16}{36}', '\\frac{20}{36}', '4/9', '1/9', '5/9', '4/6', '2/6',
  ],
  b23c2q1b1: ['\\frac{3}{10}', '3/10', '\\frac{1}{10}', '1/10', '\\frac{7}{10}', '7/10', '\\frac{9}{10}', '9/10'],
  b23c2q1b2: ['\\frac{1}{6}', '1/6', '\\frac{2}{45}', '2/45', '\\frac{19}{90}', '19/90'],
  b23c2q2: ['\\frac{15}{19}', '15/19'],
  b23c2q3a: ['\\frac{1}{18}', '1/18', '\\frac{2}{15}', '2/15', '\\frac{17}{90}', '17/90'],
  b23c2q3b: ['\\frac{3}{5}', '3/5', '\\frac{19}{90}', '19/90', '\\frac{17}{90}', '17/90'],
  b23c2q3c: ['\\frac{184}{9}', '184/9', '\\frac{76}{9}', '76/9'],
};

const methods = parts.map(p => ({
  id: p.id,
  method: p.groups[0]!.steps.find(s => s.kind === 'method') as unknown as Method,
}));

describe('bac2023c-ex2 help', () => {
  it('has one ladder per plan card, and none for another card', () => {
    for (const { id, method } of methods) {
      const want = method.plan.cards.map(c => `${method.id}.${c.id}`).sort();
      expect([id, Object.keys(ladders[id] ?? {}).sort()]).toEqual([id, want]);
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
