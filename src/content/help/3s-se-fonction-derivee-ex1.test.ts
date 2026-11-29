/**
 * The exercise 3s-se-fonction-derivee-ex1 (derivatives, sense of variation),
 * checked where the generic tests cannot go:
 * - the values its cards state without a graph node are the engine's: the
 *   limits of f₃ at 3⁺ and +∞ (2.a, «Les bornes»), the limits of f at ±∞
 *   (3.b), f(0) and f(2), the minimum of f₄;
 * - no small example of the help, no prepared answer, uses one of the
 *   exercise's own functions or derivatives (analysis: the value scan sees
 *   little, so the formulas are compared as text).
 */
import { limitAt, limitOf } from '../../engine/limit';
import { parseExpression } from '../../engine/expression/parse';
import { evaluateWith, realSystem } from '../../engine/expression/evaluate';
import exRaw from '../exercises/3s-se-fonction-derivee-ex1.json';
import helpRaw from './3s-se-fonction-derivee-ex1.json';

const ast = (s: string) => {
  const r = parseExpression(s);
  if (!r.ok) {
    throw new Error(`cannot parse ${s}`);
  }
  return r.ast;
};
const at = (s: string, x: number): number =>
  evaluateWith(ast(s), realSystem, { x });

describe('3s-se-fonction-derivee-ex1: values shown on cards', () => {
  it('f₃ goes to +∞ at 3 from the right and to 2 at +∞', () => {
    const f3 = ast('(2x+1)/(x-3)');
    expect(limitOf(f3, limitAt(3, 'right'))).toMatchObject({ kind: 'infinity', sign: 1 });
    const r = limitOf(f3, limitAt('+inf'));
    expect(r.kind).toBe('value');
    expect(r.kind === 'value' && r.value).toBeCloseTo(2, 6);
  });

  it('f goes to −∞ at −∞ and to +∞ at +∞; f(0) = 1, f(2) = −3', () => {
    const f = ast('x^3-3x^2+1');
    expect(limitOf(f, limitAt('-inf'))).toMatchObject({ kind: 'infinity', sign: -1 });
    expect(limitOf(f, limitAt('+inf'))).toMatchObject({ kind: 'infinity', sign: 1 });
    expect(at('x^3-3x^2+1', 0)).toBe(1);
    expect(at('x^3-3x^2+1', 2)).toBe(-3);
  });

  it('f₄ has its minimum 2 at 1', () => {
    expect(at('sqrt(x^2-2x+5)', 1)).toBe(2);
    for (const x of [-3, 0, 0.9, 1.1, 4]) {
      expect(at('sqrt(x^2-2x+5)', x)).toBeGreaterThan(2);
    }
  });
});

describe('3s-se-fonction-derivee-ex1: the help keeps off the exercise', () => {
  // The exercise's functions and results, as they would be printed in LaTeX.
  const own = [
    'x^{4} - 2x^{3} + 5x - 1', '4x^{3} - 6x^{2} + 5', '(3x - 1)^{4}', '12(3x - 1)^{3}',
    '\\frac{2x + 1}{x - 3}', '\\frac{7}{(x - 3)^{2}}', 'x^{2} - 2x + 5', 'x\\sqrt{x}',
    '\\frac{3}{2}\\sqrt{x}', '(x^{2} + 1)^{3}', 'x^{3} - 3x^{2} + 1', '3x(x - 2)',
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

  it('the exercise has twenty questions built, every one with its ladders', () => {
    const parts = (exRaw as { parts: Array<{ id: string }> }).parts.map(p => p.id);
    expect(parts).toHaveLength(20);
    expect(Object.keys(ladders).sort()).toEqual([...parts].sort());
  });
});
