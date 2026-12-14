import { parseExpression } from './expression';
import {
  cramer,
  det,
  inSpan,
  isConsequence,
  isConsistent,
  rowOf,
  satisfies,
  solve,
  type Row,
} from './linearSystem';
import { frac, type Fraction } from './rational';

const q = (n: number, d = 1): Fraction => frac(n, d);
const r = (...xs: number[]): Row => xs.map(x => q(x));

/** The row of an equation as the books write it (`2x+3y=1`). */
function row(text: string, unknowns: string[] = ['x', 'y']): Row | null {
  const [l, rr] = text.split('=');
  const pl = parseExpression(l!, { variables: unknowns });
  const pr = parseExpression(rr!, { variables: unknowns });
  if (!pl.ok || !pr.ok) {
    throw new Error(`does not read: ${text}`);
  }
  return rowOf(pl.ast, pr.ast, unknowns);
}

describe('rowOf', () => {
  it('reads an equation as coefficients and right side', () => {
    expect(row('2x+3y=1')).toEqual(r(2, 3, 1));
    expect(row('x=2y-5')).toEqual(r(1, -2, -5));
    expect(row('(x+y)/2=3-y')).toEqual([q(1, 2), q(3, 2), q(3)]);
  });
  it('refuses what is not affine', () => {
    expect(row('xy=1')).toBeNull();
    expect(row('x^2+y=1')).toBeNull();
    expect(row('1/x=y')).toBeNull();
  });
  it('reads three unknowns', () => {
    expect(row('x-y+2z=4', ['x', 'y', 'z'])).toEqual(r(1, -1, 2, 4));
  });
});

describe('solve', () => {
  const S = [r(2, 3, 1), r(1, -1, 3)];
  it('finds the unique couple', () => {
    expect(solve(S)).toEqual({ kind: 'unique', values: [q(2), q(-1)] });
    expect(satisfies(S, [q(2), q(-1)])).toBe(true);
  });
  it('says none and infinite', () => {
    expect(solve([r(1, 1, 2), r(2, 2, 5)])).toEqual({ kind: 'none' });
    expect(solve([r(1, 1, 2), r(2, 2, 4)])).toEqual({ kind: 'infinite', free: [1], rank: 1 });
  });
  it('solves 3×3 with fractions', () => {
    const T = [r(1, 1, 1, 6), r(1, -1, 2, 5), r(2, 1, -1, 1)];
    expect(solve(T)).toEqual({ kind: 'unique', values: [q(1), q(2), q(3)] });
  });
});

describe('consequences', () => {
  const S = [r(2, 3, 1), r(1, -1, 3)];
  it('accepts combinations, refuses others', () => {
    expect(isConsequence(S, r(0, 5, -5))).toBe(true); // L1 − 2L2
    expect(isConsequence(S, r(0, 1, -1))).toBe(true); // y = −1
    expect(isConsequence(S, r(1, 0, 2))).toBe(true); // x = 2
    expect(isConsequence(S, r(0, 1, 1))).toBe(false); // y = 1, a sign slip
    expect(isConsequence(S, r(3, 2, 5))).toBe(false); // L1 + L2 with a slip
  });
  it('on a system with no solution, a part of it or 0 = b', () => {
    const N = [r(1, 1, 2), r(2, 2, 5)];
    expect(isConsistent(N)).toBe(false);
    expect(isConsequence(N, r(0, 0, 1), true)).toBe(true); // 0 = 1
    expect(isConsequence(N, r(2, 2, 4))).toBe(true); // 2·L1
    expect(isConsequence(N, r(1, 0, 3))).toBe(false); // x = 3 does not follow
  });
  it('inSpan of the zero row', () => {
    expect(inSpan(S, r(0, 0, 0))).toBe(true);
  });
});

describe('determinants', () => {
  it('2×2 and 3×3, and Cramer', () => {
    expect(det([r(2, 3), r(1, -1)])).toEqual(q(-5));
    expect(det([r(1, 1, 1), r(1, -1, 2), r(2, 1, -1)])).toEqual(q(7));
    const { D, Di } = cramer([r(2, 3, 1), r(1, -1, 3)]);
    expect(D).toEqual(q(-5));
    expect(Di).toEqual([q(-10), q(5)]);
  });
});
