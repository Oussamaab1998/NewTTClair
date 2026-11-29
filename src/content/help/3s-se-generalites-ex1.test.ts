/**
 * The exercise 3s-se-generalites-ex1 (parity, bounds, sense of variation of
 * f(x) = 2x/(x² + 1), then h = √f), checked where the generic tests cannot go:
 * - the facts its cards state without a graph node are the engine's: the
 *   identity of 2.a, f(1) = 1 and f(−1) = −1 (the maximum and minimum
 *   picks), the identity f(a) − f(b) of 3.a, the signs and senses of 3.b,
 *   the values f(0) = 0, f(−1) = −1 of 3.c, D_h = [0, +∞[, h increasing on
 *   [0, 1];
 * - no small example of the help, no prepared answer, uses the exercise's
 *   own function or results (analysis: the value scan sees little, so the
 *   formulas are compared as text).
 */
import { parseExpression } from '../../engine/expression/parse';
import { evaluateWith, realSystem } from '../../engine/expression/evaluate';
import exRaw from '../exercises/3s-se-generalites-ex1.json';
import helpRaw from './3s-se-generalites-ex1.json';

const ast = (s: string, variables: string[] = ['x']) => {
  const r = parseExpression(s, { variables });
  if (!r.ok) {
    throw new Error(`cannot parse ${s}`);
  }
  return r.ast;
};
const F = '2x/(x^2+1)';
const f = (x: number): number => evaluateWith(ast(F), realSystem, { x });
const h = (x: number): number =>
  evaluateWith(ast(`sqrt(${F})`), realSystem, { x });
const SAMPLES = [-7, -2.5, -1, -0.3, 0, 0.4, 1, 1.7, 3, 9];

describe('3s-se-generalites-ex1: facts shown on cards', () => {
  it('f is odd, and 1 − f(x) = (x − 1)²/(x² + 1) (1, 2.a)', () => {
    const rhs = ast('(x-1)^2/(x^2+1)');
    for (const x of SAMPLES) {
      expect(f(-x)).toBeCloseTo(-f(x), 12);
      expect(1 - f(x)).toBeCloseTo(evaluateWith(rhs, realSystem, { x }), 12);
    }
  });

  it('the maximum f(1) = 1 and the minimum f(−1) = −1 are reached (2.b, 2.c, 3.c)', () => {
    expect(f(1)).toBe(1);
    expect(f(-1)).toBe(-1);
    expect(f(0)).toBe(0);
    for (const x of SAMPLES) {
      expect(f(x)).toBeLessThanOrEqual(1);
      expect(f(x)).toBeGreaterThanOrEqual(-1);
    }
  });

  it('f(a) − f(b) = 2(a − b)(1 − ab)/((a² + 1)(b² + 1)) for all a, b (3.a)', () => {
    const rhs = ast('2(a-b)(1-a*b)/((a^2+1)(b^2+1))', ['a', 'b']);
    for (const a of SAMPLES) {
      for (const b of [-4, -0.5, 0.2, 1, 2.5]) {
        expect(f(a) - f(b)).toBeCloseTo(
          evaluateWith(rhs, realSystem, { a, b }),
          12,
        );
      }
    }
  });

  it('f increases on [0, 1] and decreases on [1, +∞[; h increases on [0, 1] (3.b, 4.c)', () => {
    const grid = (from: number, to: number) =>
      Array.from({ length: 21 }, (_, i) => from + ((to - from) * i) / 20);
    const up = grid(0, 1);
    const down = grid(1, 12);
    for (let i = 1; i < up.length; i++) {
      expect(f(up[i]!)).toBeGreaterThan(f(up[i - 1]!));
      expect(h(up[i]!)).toBeGreaterThan(h(up[i - 1]!));
    }
    for (let i = 1; i < down.length; i++) {
      expect(f(down[i]!)).toBeLessThan(f(down[i - 1]!));
    }
  });

  it('f ≥ 0 exactly on [0, +∞[, and 0 ≤ h ≤ 1 there (4.a, 4.b)', () => {
    for (const x of SAMPLES) {
      expect(f(x) >= 0).toBe(x >= 0);
      if (x >= 0) {
        expect(h(x)).toBeGreaterThanOrEqual(0);
        expect(h(x)).toBeLessThanOrEqual(1);
      }
    }
    expect(h(0)).toBe(0);
    expect(h(1)).toBe(1);
  });
});

describe('3s-se-generalites-ex1: the help keeps off the exercise', () => {
  // The exercise's function and results, as they would be printed in LaTeX.
  const own = [
    '\\frac{2x}{x^{2}+1}',
    '\\frac{-2x}{x^{2}+1}',
    '\\frac{(x-1)^{2}}{x^{2}+1}',
    '2(a-b)(1-ab)',
    '(a^{2}+1)(b^{2}+1)',
    'D_{h} = [0, +\\infty[',
    'expr:2x/(x^2+1)',
    'sqrt(2x/(x^2+1))',
  ];
  const ladders = (helpRaw as { ladders: Record<string, Record<string, unknown>> }).ladders;
  const examples: string[] = [];
  for (const steps of Object.values(ladders)) {
    for (const lad of Object.values(steps) as Array<Record<string, unknown>>) {
      examples.push(JSON.stringify(lad.example), JSON.stringify(lad.questions));
    }
  }

  it.each(own)('no example or prepared answer prints %s', formula => {
    const needle = JSON.stringify(formula).slice(1, -1);
    expect(examples.filter(e => e.includes(needle))).toEqual([]);
  });

  it('the exercise has ten questions built, every one with its ladders', () => {
    const parts = (exRaw as { parts: Array<{ id: string }> }).parts.map(p => p.id);
    expect(parts).toHaveLength(10);
    expect(Object.keys(ladders).sort()).toEqual([...parts].sort());
  });
});
