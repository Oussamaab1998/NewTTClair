/**
 * The relation engine (docs/LIM_RELATION_LINES_PLAN.md 2.2): claims for
 * every x of I, truth sets, numbers, and α — on the relations of the two
 * 4ème Mathématiques exercises (docs/exercises/BAC-M-LN-EX1.md and
 * BAC-M-EXP-EX1.md) and the plan's probe cases.
 */
import { parseExpression, type Node } from './expression';
import { evaluateExtended } from './extendedReal';
import { exactValue } from './exactValue';
import {
  REALS,
  holdsOn,
  numbersRelate,
  rootIn,
  sameTruthSet,
  sideOfRoot,
  type Chain,
  type Interval,
  type Rel,
} from './relation';

const ast = (s: string): Node => {
  const p = parseExpression(s, { variables: ['x'] });
  if (!p.ok) {
    throw new Error(`does not read: ${s}`);
  }
  return p.ast;
};
const POS: Interval = { from: 0, to: Infinity, fromOpen: true, toOpen: true };
const NEG: Interval = { from: -Infinity, to: 0, fromOpen: true, toOpen: true };
const claim = (l: string, rel: Rel, r: string, I: Interval = REALS) =>
  holdsOn(ast(l), rel, ast(r), I);
const chain = (sides: string[], rels: Rel[]): Chain => ({
  sides: sides.map(ast),
  rels,
});
const one = (l: string, rel: Rel, r: string) => chain([l, r], [rel]);

describe('exactValue: the identities at a rational point', () => {
  it('reads e⁰, ln 1, ln e, √ of a square, and refuses e, ln 2, √2', () => {
    expect(exactValue(ast('e^x-x-1'), { x: [0, 1] })).toEqual([0, 1]);
    expect(exactValue(ast('ln(x)-x+1'), { x: [1, 1] })).toEqual([0, 1]);
    expect(exactValue(ast('ln(e)'))).toEqual([1, 1]);
    expect(exactValue(ast('sqrt(9/4)'))).toEqual([3, 2]);
    expect(exactValue(ast('e'))).toBeNull();
    expect(exactValue(ast('ln(2)'))).toBeNull();
    expect(exactValue(ast('sqrt(2)'))).toBeNull();
  });
});

describe('holdsOn: a claim for every x of I', () => {
  it("the exercises' claims are true on their intervals", () => {
    expect(claim('ln(x)', '≤', 'x-1', POS).kind).toBe('sampled');
    expect(claim('x^2-ln(x)', '>', '0', POS).kind).toBe('sampled');
    expect(claim('x^2-ln(x)', '≥', 'x^2-x+1', POS).kind).toBe('sampled');
    expect(claim('(x-1/2)^2+3/4', '>', '0', POS).kind).toBe('sampled');
    expect(claim('(ln(x)-x+1)/x', '≤', '0', POS).kind).toBe('sampled');
    expect(claim('e^x', '≥', 'x+1').kind).toBe('sampled');
    expect(claim('2/(e^x-1)', '≤', '2/x', POS).kind).toBe('sampled');
    expect(claim('2e^x/(e^x-1)', '<', '0', NEG).kind).toBe('sampled');
    expect(claim('e^(-x)', '>', '0').kind).toBe('sampled');
  });

  it('a false claim gives its counterexample, exact when it can', () => {
    expect(claim('ln(x)', '≥', 'x-1', POS)).toMatchObject({
      kind: 'false',
      x: 2,
    });
    expect(claim('e^x', '≤', 'x+1')).toMatchObject({ kind: 'false', x: 1 });
    expect(claim('x^2-ln(x)', '≤', 'x^2-x+1', POS)).toMatchObject({
      kind: 'false',
      x: 2,
    });
    expect(claim('2/(e^x-1)', '≥', '2/x', POS)).toMatchObject({
      kind: 'false',
      x: 1,
    });
    expect(claim('(ln(x)-x+1)/x', '≥', '0', POS)).toMatchObject({
      kind: 'false',
      x: 2,
    });
  });

  it('a strict claim that is an equality at one point is caught there, exactly', () => {
    // eˣ > x + 1 is false at 0 only: «>» instead of «≥».
    expect(claim('e^x', '>', 'x+1')).toEqual({
      kind: 'false',
      x: 0,
      exact: [0, 1],
    });
    expect(claim('ln(x)', '<', 'x-1', POS)).toEqual({
      kind: 'false',
      x: 1,
      exact: [1, 1],
    });
    // Touching between the samples, at a rational point: found by the minima.
    expect(claim('(x-1/3)^2', '>', '0')).toMatchObject({
      kind: 'false',
      exact: [1, 3],
    });
  });

  it('a strict claim touching 0 at an irrational point is undetermined, never true', () => {
    expect(claim('x^2-2sqrt(2)x+2', '>', '0')).toMatchObject({
      kind: 'undetermined',
      reason: 'touching',
    });
    expect(claim('x^2-2sqrt(2)x+2', '≥', '0').kind).toBe('sampled');
  });

  it('far points where the floats give up say nothing (e⁻ˣ at 10⁶)', () => {
    expect(claim('e^(-x)', '>', '0').kind).toBe('sampled');
    expect(claim('e^(2x)', '>', '0').kind).toBe('sampled');
  });

  it('equality on I is a link of a chain', () => {
    expect(claim('x^2-x+1', '=', '(x-1/2)^2+3/4').kind).toBe('sampled');
    expect(claim('x^2-x+1', '=', '(x-1/2)^2+1/4')).toMatchObject({
      kind: 'false',
    });
    expect(claim('x-1+(1+ln(x))/x-x', '=', '(ln(x)-x+1)/x', POS).kind).toBe(
      'sampled',
    );
    expect(claim('(e^x+1)/(e^x-1)-x+x-1', '=', '2/(e^x-1)', POS).kind).toBe(
      'sampled',
    );
  });

  it('too few defined points: undetermined', () => {
    expect(claim('ln(-x)', '>', '0', POS)).toMatchObject({
      kind: 'undetermined',
      reason: 'too_few_points',
    });
  });
});

describe('sameTruthSet: the check of ⇔', () => {
  it("the ln exercise's chain: every step has the same truth set", () => {
    expect(
      sameTruthSet(one('(1+ln(x))/x', '>', '0'), one('1+ln(x)', '>', '0'), POS),
    ).toEqual({ kind: 'same' });
    expect(
      sameTruthSet(one('1+ln(x)', '>', '0'), one('ln(x)', '>', '-1'), POS),
    ).toEqual({ kind: 'same' });
    expect(
      sameTruthSet(one('ln(x)', '>', '-1'), one('x', '>', 'e^(-1)'), POS),
    ).toEqual({ kind: 'same' });
  });

  it('complement: the direction was not flipped', () => {
    expect(
      sameTruthSet(one('-2x', '>', '4'), one('x', '>', '-2'), REALS),
    ).toMatchObject({ kind: 'complement' });
    expect(
      sameTruthSet(one('ln(x)', '>', '-1'), one('x', '<', 'e^(-1)'), POS),
    ).toMatchObject({ kind: 'complement' });
  });

  it('boundary: strict instead of large', () => {
    expect(
      sameTruthSet(one('x', '>', '0'), one('e^x', '≥', '1'), REALS),
    ).toMatchObject({ kind: 'boundary', x: 0, exact: [0, 1] });
  });

  it('subset: an implication, not an equivalence', () => {
    expect(
      sameTruthSet(one('x', '>', '2'), one('x^2', '>', '4'), REALS),
    ).toMatchObject({ kind: 'subset' });
  });

  it('superset or different: true for some x only, with the x', () => {
    // 1 + ln x > 0 ⇔ x > e: the threshold e instead of 1/e; false at x = 1.
    expect(
      sameTruthSet(one('1+ln(x)', '>', '0'), one('x', '>', 'e'), POS),
    ).toEqual({ kind: 'superset', x: 1 });
    expect(
      sameTruthSet(one('x', '>', '1'), one('x', '<', '2'), REALS),
    ).toMatchObject({ kind: 'different' });
  });

  it('a chain of relations is one statement (0 < x < 1)', () => {
    expect(
      sameTruthSet(
        chain(['0', 'x', '1'], ['<', '<']),
        one('x^2', '<', 'x'),
        REALS,
      ),
    ).toEqual({ kind: 'same' });
  });
});

describe('numbersRelate', () => {
  it('exact rationals, floats with a margin, undetermined at the margin', () => {
    expect(numbersRelate(ast('0,47'), '<', ast('0,48'))).toBe(true);
    expect(numbersRelate(ast('1/3'), '=', ast('2/6'))).toBe(true);
    expect(numbersRelate(ast('e^(1,2)-3,4'), '<', ast('0'))).toBe(true);
    expect(numbersRelate(ast('e^0'), '=', ast('1'))).toBe(true);
    expect(numbersRelate(ast('0,47-1+(1+ln(0,47))/0,47'), '<', ast('0'))).toBe(
      true,
    );
    expect(numbersRelate(ast('0,48-1+(1+ln(0,48))/0,48'), '>', ast('0'))).toBe(
      true,
    );
    expect(numbersRelate(ast('0,47-1+(1+ln(0,47))/0,47'), '>', ast('0'))).toBe(
      false,
    );
    expect(numbersRelate(ast('sqrt(2)^2'), '=', ast('2'))).toBe('undetermined');
  });
});

describe('rootIn and sideOfRoot: α by the sign of g', () => {
  const lnF = ast('x-1+(1+ln(x))/x');
  const expF = ast('(e^x+1)/(e^x-1)-x');
  it('finds α of both exercises', () => {
    expect(rootIn(lnF, [0.4, 0.5]).alpha).toBeCloseTo(0.4719962637, 9);
    expect(rootIn(expF, [1.5, 1.6]).alpha).toBeCloseTo(1.5434046384, 9);
  });
  it('refuses an interval with no sign change, two, or an undefined point', () => {
    expect(() => rootIn(lnF, [1, 2])).toThrow(/0 times/);
    expect(() => rootIn(ast('x^2-1/4'), [-1, 1])).toThrow(/2 times/);
    expect(() => rootIn(ast('1/x'), [-1, 1])).toThrow(/not defined/);
  });
  it('a bound against α is decided by the sign of g there', () => {
    const r = rootIn(lnF, [0.4, 0.5]);
    expect(sideOfRoot(r, ast('0,47'))).toBe(-1);
    expect(sideOfRoot(r, ast('0,48'))).toBe(1);
    expect(sideOfRoot(r, ast('0,46'))).toBe(-1);
    expect(sideOfRoot(r, ast('0,49'))).toBe(1);
    const d = rootIn(expF, [1.5, 1.6]);
    expect(d.signAtA).toBe(1);
    expect(sideOfRoot(d, ast('1,54'))).toBe(-1);
    expect(sideOfRoot(d, ast('1,55'))).toBe(1);
    expect(sideOfRoot(d, ast('1,53'))).toBe(-1);
    // A polynomial reads exactly at a rational bound.
    const p = rootIn(ast('x^3+x-3'), [1, 2]);
    expect(sideOfRoot(p, ast('1,2'))).toBe(-1);
    expect(sideOfRoot(p, ast('1,3'))).toBe(1);
  });
});

describe('evaluateExtended: values and forms of a side', () => {
  const W = { W: { k: 'inf' as const, sign: 0 as const } };
  const xr = (s: string) => {
    const p = parseExpression(s, { variables: ['W'] });
    if (!p.ok) {
      throw new Error(s);
    }
    return evaluateExtended(p.ast, W);
  };
  it('reads ±∞, a bare ∞, and the parts put in by hand', () => {
    expect(xr('+W')).toEqual({ k: 'inf', sign: 1 });
    expect(xr('-W')).toEqual({ k: 'inf', sign: -1 });
    expect(xr('W')).toEqual({ k: 'inf', sign: 0 });
    expect(xr('1/(0+W)')).toMatchObject({ k: 'num', v: 0, exact: [0, 1] });
    expect(xr('0/(0+1)')).toMatchObject({ k: 'num', v: 0, exact: [0, 1] });
    expect(xr('e^(-W)')).toMatchObject({ k: 'num', v: 0 });
    expect(xr('e^(W)')).toEqual({ k: 'inf', sign: 1 });
    expect(xr('-2W')).toEqual({ k: 'inf', sign: -1 });
  });
  it('names the four forms', () => {
    expect(xr('W/W')).toEqual({ k: 'form', form: 'inf/inf' });
    expect(xr('+W-W')).toEqual({ k: 'form', form: 'inf-inf' });
    expect(xr('0*W')).toEqual({ k: 'form', form: '0*inf' });
    expect(xr('0/0')).toEqual({ k: 'form', form: '0/0' });
  });
  it('k/0 and sin at ∞ have no value here', () => {
    expect(xr('1/0')).toEqual({ k: 'undef' });
    expect(xr('sin(W)')).toEqual({ k: 'undef' });
  });
});
