import { equals, frac } from '../rational';
import { checkEquivalence, parseExpression, type Node } from './index';

function ast(input: string): Node {
  const r = parseExpression(input);
  if (!r.ok) {
    throw new Error(`parse failed for ${input}: ${r.error.code}`);
  }
  return r.ast;
}

// 4s-variables-ex2 A.2: powers of a decimal (binomial laws, n = 10) made the
// exact comparison cross-multiply 19^10 x 20^10 and throw.
describe('checkEquivalence on powers of a decimal', () => {
  it('equal powers compare without overflow', () => {
    expect(checkEquivalence(ast('0.95^10'), ast('(19/20)^10')).verdict).toBe(
      'equivalent',
    );
    expect(checkEquivalence(ast('(1-0.05)^10'), ast('0.95^10')).verdict).toBe(
      'equivalent',
    );
  });
  it('a wrong power is different, not a crash', () => {
    expect(checkEquivalence(ast('0.05^10'), ast('0.95^10')).verdict).toBe(
      'different',
    );
  });
  it('equals reduces before comparing parts', () => {
    expect(equals([2, 4], [1, 2])).toBe(true);
    expect(equals([-1, -2], frac(1, 2))).toBe(true);
    expect(equals([1, 3], [1, 2])).toBe(false);
  });
});
