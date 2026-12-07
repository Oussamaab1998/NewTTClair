/**
 * The help of bac2022p-ex4 (src/content/help/bac2022p-ex4.json):
 * the checks the generic help test cannot do for an analysis exercise in x.
 * Read from the JSON files, so it runs before the exercise is registered.
 * - one ladder per plan card he writes or picks on, and none for another card;
 * - every small example has a function of its own: never f, nor a similar
 *   question's function (compared at sample points);
 * - levels 1 and 2 never show the step's own result (a limit of f, f′,
 *   an asymptote of (C), the value g(e)).
 */
import { evaluateReal, parseExpression } from '../../engine/expression';
import exRaw from '../exercises/bac2022p-ex4.json';
import helpRaw from './bac2022p-ex4.json';

type Run = { ar?: string; fr?: string };
type Rich = { ar?: Run[]; fr?: string; math?: string; simple?: string };
type Card = { id: string; key: string };
type Method = {
  id: string;
  plan: { cards: Card[] };
  picks: { id: string }[];
  graph: { template: string; args: Record<string, unknown> };
  similar?: { graph: { args: Record<string, unknown> } }[];
};
type Part = { id: string; groups: { steps: (Method | { kind: string })[] }[] };
type LadderJson = {
  idea: { text: Rich[] };
  example: { story: Rich[]; lines: { math: string }[] };
};

const parts = (exRaw as unknown as { parts: Part[] }).parts;
const ladders = (helpRaw as unknown as { ladders: Record<string, Record<string, LadderJson>> }).ladders;
const methodOf = (p: Part): Method =>
  p.groups[0]!.steps.find(s => (s as { kind: string }).kind === 'method') as Method;

const F = '1/ln(x)';
const SAMPLES = [1.3, 1.7, 2.6, 3.1, 4.1, 6.1];

/** Every function the exercise names: f and its similar questions' functions. */
const NAMED = [
  F,
  ...parts.flatMap(p =>
    (methodOf(p).similar ?? []).flatMap(s =>
      ['expr', 'ref'].map(k => s.graph.args[k]).filter((e): e is string => typeof e === 'string'),
    ),
  ),
];

/** LaTeX of a story's function to the board's syntax (\frac{a}{b} → ((a)/(b))). */
function plainOf(tex: string): string | null {
  let s = tex
    .split('=')[0]!
    .replace(/\\left|\\right/g, '')
    .replace(/\\[,;!: ]/g, '')
    .replace(/\\ln\s*x/g, 'ln(x)')
    .replace(/\\ln/g, 'ln');
  for (let i = 0; i < 20; i++) {
    const t = s
      .replace(/\^\{([^{}]*)\}/g, '^($1)')
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
    if (t === s) {
      break;
    }
    s = t;
  }
  s = s.replace(/[{}]/g, m => (m === '{' ? '(' : ')')).trim();
  return /\\/.test(s) || s === '' ? null : s;
}

function fnOf(expr: string): (x: number) => number {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new Error(`does not read: ${expr}`);
  }
  return x => evaluateReal(p.ast, { x });
}
const sameFunction = (a: string, b: string): boolean => {
  const fa = fnOf(a);
  const fb = fnOf(b);
  return SAMPLES.every(x => Math.abs(fa(x) - fb(x)) < 1e-9 * Math.max(1, Math.abs(fa(x))));
};

const CHECKED_MIN = 8;
const squash = (s: string): string => s.replace(/\s+/g, '');
const mathOf = (l: LadderJson): string[] => [
  ...l.idea.text.map(r => r.math ?? ''),
  ...l.example.story.map(r => r.math ?? ''),
  ...l.example.lines.map(r => r.math),
];

describe('bac2022p-ex4 help', () => {
  it('has one ladder per plan card that is a line or a pick, and none other', () => {
    for (const p of parts) {
      const m = methodOf(p);
      const cards = m.plan.cards.map(c => c.id);
      const own = Object.keys(ladders[p.id] ?? {}).map(k => k.replace(`${m.id}.`, ''));
      expect({ q: p.id, ladders: [...own].sort() }).toEqual({ q: p.id, ladders: [...cards].sort() });
    }
  });

  it('gives every small example a function of its own', () => {
    const checked: string[] = [];
    for (const [q, byCard] of Object.entries(ladders)) {
      for (const [card, l] of Object.entries(byCard)) {
        for (const r of l.example.story) {
          const m = /^[a-z]\(x\) = (.*?)(?:\\qquad.*)?$/.exec(r.math ?? '');
          const plain = m ? plainOf(m[1]!) : null;
          if (plain === null) {
            continue;
          }
          checked.push(`${q}/${card}`);
          for (const named of NAMED) {
            expect({ step: `${q}/${card}`, same: sameFunction(plain, named), named }).toEqual({
              step: `${q}/${card}`,
              same: false,
              named,
            });
          }
        }
      }
    }
    expect(checked.length).toBeGreaterThanOrEqual(CHECKED_MIN);
  });

  it("never shows a step's own result in levels 1 and 2", () => {
    const forbidden: Record<string, string[]> = {
      'b22p4A1a': ['\\lim_{x\\to+\\infty}f(x)=0', '\\frac{1}{\\lnx}\\to0'],
      'b22p4A1a/c_interpret': ['y=0'],
      'b22p4A1b': ['\\lim_{x\\to1^{+}}f(x)=+\\infty', 'x=1'],
      'b22p4A2a': ['x\\ln^{2}x', 'x(\\lnx)^{2}', '\\frac{-1}{x'],
      'b22p4A2c': ['(e;1)', 'f(e)=1'],
      'b22p4A3': ['1-e', '\\alpha<e'],
    };
    for (const [where, bad] of Object.entries(forbidden)) {
      const [q, step] = where.split('/') as [string, string | undefined];
      for (const [card, l] of Object.entries(ladders[q]!)) {
        if (step !== undefined && card !== step) {
          continue;
        }
        const shown = mathOf(l).map(squash).join(' ');
        for (const b of bad) {
          expect({ step: `${q}/${card}`, shows: shown.includes(squash(b)), b }).toEqual({
            step: `${q}/${card}`,
            shows: false,
            b,
          });
        }
      }
    }
  });
});
