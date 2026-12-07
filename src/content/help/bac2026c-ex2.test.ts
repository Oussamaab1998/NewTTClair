/**
 * The help of bac2026c-ex2 (src/content/help/bac2026c-ex2.json): the checks
 * the generic help test cannot do for this probability exercise (the urn of
 * two white balls and one black, two draws with replacement; X binomial,
 * Y the rank of the first success).
 * Read from the JSON files, so it runs without the app catalog.
 * - one ladder per plan card he writes or picks on, and none for another card;
 * - no example, picture or rule line (levels 1 and 2, all kinds) shows the
 *   step's own result (P(NN), P(A), P(B), the law of X, E(X), P(Y = 0),
 *   P(Y = k)).
 */
import exRaw from '../exercises/bac2026c-ex2.json';
import helpRaw from './bac2026c-ex2.json';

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
  b26c2q1a: ['\\frac{1}{9}', '\\frac{8}{9}', '1/9', '8/9'],
  b26c2q1b: ['\\frac{1}{3}', '1/3'],
  b26c2q2a: ['\\frac{8}{9}\\right)^{k}', '(8/9)^k', '\\frac{1}{9}\\right)^{n-k}'],
  b26c2q2b: ['\\frac{8n}{9}', '8n/9', 'n\\times\\frac{8}{9}', 'n*(8/9)'],
  b26c2q3a: ['\\frac{1}{9}\\right)^{n}', '(1/9)^n'],
  b26c2q3b: ['\\frac{1}{9}\\right)^{k-1}', '\\frac{1}{9}\\right)^{k}', '(1/9)^(k-1)', '8*(1/9)^k'],
};

const methods = parts.map(p => ({
  id: p.id,
  method: p.groups[0]!.steps.find(s => s.kind === 'method') as unknown as Method,
}));

describe('bac2026c-ex2 help', () => {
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
