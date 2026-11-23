/**
 * The relation judge (docs/LIM_RELATION_LINES_PLAN.md 2.4) on every relation
 * line of the two 4ème Mathématiques exercises (docs/exercises/BAC-M-LN-EX1.md,
 * BAC-M-EXP-EX1.md) and their typical wrong versions, named.
 */
import type { Interval } from '../engine/relation';
import {
  judgeRelationLine,
  relationReveal,
  type AlphaSpec,
  type ClaimSpec,
  type EquivSpec,
  type SignsSpec,
} from './relationLine';

const LE = '≤';
const GE = '≥';
const IFF = '⇔';
const IMPLIES = '⇒';
const ALPHA = 'α';
const NE = '≠';

const POS: Interval = { from: 0, to: Infinity, fromOpen: true, toOpen: true };
const NEG: Interval = { from: -Infinity, to: 0, fromOpen: true, toOpen: true };
const R: Interval = {
  from: -Infinity,
  to: Infinity,
  fromOpen: true,
  toOpen: true,
};

const claim = (
  s: Omit<ClaimSpec, 'kind' | 'knownWrong'> & Partial<ClaimSpec>,
): ClaimSpec => ({
  kind: 'claim',
  knownWrong: [],
  ...s,
});

describe('claim: ln x ≤ x − 1 on ]0, +∞[ (ln A.1.d, given)', () => {
  const spec = claim({
    lhs: 'ln(x)',
    rel: LE,
    rhs: 'x-1',
    on: POS,
    given: true,
  });
  it('the chain from lhs to rhs finishes', () => {
    expect(
      judgeRelationLine(spec, [], `ln(x)=(ln(x)-x+1)+x-1${LE}0+x-1=x-1`),
    ).toEqual({ kind: 'accepted', final: true });
  });
  it("the copy's two lines: a true claim of another form, then the claim", () => {
    const first = `ln(x)-x+1${LE}0`;
    expect(judgeRelationLine(spec, [], first)).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(spec, [first], `ln(x)${LE}x-1`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('the claim alone is a copy (D99)', () => {
    expect(judgeRelationLine(spec, [], `ln(x)${LE}x-1`)).toEqual({
      kind: 'skipped',
      what: 'start',
    });
  });
  it('reversed: false at x = 2', () => {
    expect(judgeRelationLine(spec, [], `ln(x)${GE}x-1`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 2,
      exact: [2, 1],
    });
  });
  it('strict: false at x = 1, where it is an equality', () => {
    expect(judgeRelationLine(spec, [], `ln(x)<x-1`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 1,
    });
  });
  it('true but not the asked claim: nothing finishes', () => {
    expect(judgeRelationLine(spec, [], `ln(x)${LE}x+1`)).toEqual({
      kind: 'accepted',
      final: false,
    });
  });
});

describe('claim: x² − ln x > 0 on ]0, +∞[ (ln A.2, given)', () => {
  const spec = claim({
    lhs: 'x^2-ln(x)',
    rel: '>',
    rhs: '0',
    on: POS,
    given: true,
  });
  const CHAIN = `x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+3/4>0`;
  it('≥ = > in one direction shows >: finished', () => {
    expect(judgeRelationLine(spec, [], CHAIN)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('the same chain over two lines', () => {
    const first = `x^2-ln(x)${GE}x^2-x+1`;
    expect(judgeRelationLine(spec, [], first)).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(spec, [first], 'x^2-x+1=(x-1/2)^2+3/4>0')).toEqual(
      { kind: 'accepted', final: true },
    );
  });
  it('not reversed when multiplied by −1: false at x = 2', () => {
    expect(judgeRelationLine(spec, [], `x^2-ln(x)${LE}x^2-x+1`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 2,
    });
  });
  it('«≥ 0» where «> 0» is asked: an inequality too weak', () => {
    expect(
      judgeRelationLine(spec, [], `x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+3/4${GE}0`),
    ).toEqual({ kind: 'wrong', slip: 'strict_needed' });
  });
  it('a wrong canonical form: the "=" does not hold, shown with ≠', () => {
    expect(
      judgeRelationLine(spec, [], `x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+1/4>0`),
    ).toEqual({
      kind: 'mismatch',
      at: 1,
      shown: `x^2-ln(x) ${GE} x^2-x+1 ${NE} (x-1/2)^2+1/4 > 0`,
    });
  });
  it('the claim alone is a copy; directions mixed read nothing', () => {
    expect(judgeRelationLine(spec, [], 'x^2-ln(x)>0')).toEqual({
      kind: 'skipped',
      what: 'start',
    });
    expect(judgeRelationLine(spec, [], `x^2-ln(x)${GE}x^2-x+1<x^2+1`)).toEqual({
      kind: 'skipped',
      what: 'mixed',
    });
  });
});

describe('claim: (ln x − x + 1)/x ≤ 0 after the rewriting of f(x) − x (ln B.4.b)', () => {
  const spec = claim({
    lhs: 'f(x)-x',
    names: { f: 'x-1+(1+ln(x))/x' },
    rel: LE,
    rhs: '0',
    on: POS,
    knownWrong: [{ expr: '(x+1+ln(x))/x', id: 'common_denominator_sign' }],
  });
  it('the rewritten form compared with 0 finishes; with the printed name too', () => {
    expect(judgeRelationLine(spec, [], `(ln(x)-x+1)/x${LE}0`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(spec, [], `f(x)-x=(ln(x)-x+1)/x${LE}0`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('the position reversed, and the sign of −x lost', () => {
    expect(judgeRelationLine(spec, [], `(ln(x)-x+1)/x${GE}0`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
    });
    expect(
      judgeRelationLine(spec, [], 'x-1+(1+ln(x))/x-x=(x+1+ln(x))/x'),
    ).toEqual({ kind: 'wrong', slip: 'common_denominator_sign' });
  });
});

describe('claim: eˣ ≥ x + 1 on ℝ (exp A.1.c, given)', () => {
  const spec = claim({ lhs: 'e^x', rel: GE, rhs: 'x+1', on: R, given: true });
  it('the chain, or the two lines', () => {
    expect(
      judgeRelationLine(spec, [], `e^x=(e^x-x-1)+x+1${GE}0+x+1=x+1`),
    ).toEqual({ kind: 'accepted', final: true });
    expect(judgeRelationLine(spec, [`e^x-x-1${GE}0`], `e^x${GE}x+1`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('«>» is caught at x = 0; reversed is false at x = 1', () => {
    expect(judgeRelationLine(spec, [], 'e^x>x+1')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 0,
      exact: [0, 1],
    });
    expect(judgeRelationLine(spec, [], `e^x${LE}x+1`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 1,
    });
  });
  it('eˣ > x is true but not the claim', () => {
    expect(judgeRelationLine(spec, [], 'e^x>x')).toEqual({
      kind: 'accepted',
      final: false,
    });
  });
});

describe('claim: 2/(eˣ − 1) ≤ 2/x on ]0, +∞[ (exp B.2.c)', () => {
  const spec = claim({
    lhs: '(e^x+1)/(e^x-1)-x+x-1',
    rel: LE,
    rhs: '2/x',
    on: POS,
    given: true,
  });
  it('the rewritten side compared with 2/x finishes (its rewriting is another card)', () => {
    expect(judgeRelationLine(spec, [], `2/(e^x-1)${LE}2/x`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('the inverses not reversed: false at x = 1', () => {
    expect(judgeRelationLine(spec, [], `2/(e^x-1)${GE}2/x`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 1,
    });
  });
});

describe('claim: 2eˣ/(eˣ − 1) < 0 on ]−∞, 0[ (exp B.2.e)', () => {
  const spec = claim({
    lhs: '(e^x+1)/(e^x-1)-x-(-x-1)',
    rel: '<',
    rhs: '0',
    on: NEG,
  });
  it('finishes; the sign read wrong is false at x = −1', () => {
    expect(judgeRelationLine(spec, [], '2e^x/(e^x-1)<0')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(spec, [], '2e^x/(e^x-1)>0')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: -1,
    });
  });
});

describe('claim: the position of a curve, with the printed name (plan 4.3)', () => {
  const spec = claim({
    lhs: 'f(x)-(2x-1)',
    names: { f: '2x-1+e^(-x)' },
    rel: '>',
    rhs: '0',
    on: R,
    given: true,
    knownWrong: [{ expr: '-e^(-x)', id: 'exp_negative_sign' }],
  });
  const FIRST = 'f(x)-(2x-1)=2x-1+e^(-x)-2x+1=e^(-x)';
  it('= down to e⁻ˣ, then e⁻ˣ > 0', () => {
    expect(judgeRelationLine(spec, [], FIRST)).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(spec, [FIRST], 'e^(-x)>0')).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('shown through ⇔ in one line', () => {
    expect(judgeRelationLine(spec, [], `f(x)-(2x-1)>0${IFF}e^(-x)>0`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('a known wrong side is its slip; the claim alone is a copy', () => {
    expect(judgeRelationLine(spec, [], 'f(x)-(2x-1)=-e^(-x)')).toEqual({
      kind: 'wrong',
      slip: 'exp_negative_sign',
    });
    expect(judgeRelationLine(spec, [], 'f(x)-(2x-1)>0')).toEqual({
      kind: 'skipped',
      what: 'start',
    });
  });
  it('the same line again is not a new step', () => {
    expect(judgeRelationLine(spec, [FIRST], FIRST)).toEqual({
      kind: 'unchanged',
    });
  });
});

describe('equiv: (1 + ln x)/x > 0 down to x > e⁻¹ on ]0, +∞[ (ln B.1.c)', () => {
  const spec: EquivSpec = {
    kind: 'equiv',
    start: '(1+ln(x))/x>0',
    goals: ['x>e^(-1)', 'x>1/e'],
    on: POS,
  };
  it('the whole chain in one line', () => {
    expect(
      judgeRelationLine(
        spec,
        [],
        `(1+ln(x))/x>0${IFF}1+ln(x)>0${IFF}ln(x)>-1${IFF}x>e^(-1)`,
      ),
    ).toEqual({ kind: 'accepted', final: true });
  });
  it('over two lines, the goal mirrored', () => {
    const first = `(1+ln(x))/x>0${IFF}1+ln(x)>0`;
    expect(judgeRelationLine(spec, [], first)).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(spec, [first], `ln(x)>-1${IFF}e^(-1)<x`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('the threshold e instead of 1/e: true for some x only, at x = 1', () => {
    expect(judgeRelationLine(spec, [], `1+ln(x)>0${IFF}x>e`)).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_false_somewhere',
      x: 1,
    });
  });
  it('the direction swapped', () => {
    expect(judgeRelationLine(spec, [], `ln(x)>-1${IFF}x<e^(-1)`)).toMatchObject(
      { kind: 'wrong', slip: 'ineq_direction' },
    );
  });
  it('strict for large', () => {
    expect(
      judgeRelationLine(spec, [], `(1+ln(x))/x>0${IFF}1+ln(x)${GE}0`),
    ).toMatchObject({ kind: 'wrong', slip: 'ineq_strict' });
  });
});

describe("equiv: the plan's probes (ℝ)", () => {
  const on = (start: string): EquivSpec => ({
    kind: 'equiv',
    start,
    goals: [],
    on: R,
  });
  it('−2x > 4 ⇔ x > −2: the direction kept', () => {
    expect(judgeRelationLine(on('-2x>4'), [], `-2x>4${IFF}x>-2`)).toMatchObject(
      { kind: 'wrong', slip: 'ineq_direction' },
    );
  });
  it('x > 0 ⇔ eˣ ≥ 1: strict for large, at 0', () => {
    expect(
      judgeRelationLine(on('x>0'), [], `x>0${IFF}e^x${GE}1`),
    ).toMatchObject({ kind: 'wrong', slip: 'ineq_strict', x: 0 });
  });
  it('x > 2 ⇔ x² > 4: an implication only; written ⇒ it is right', () => {
    expect(judgeRelationLine(on('x>2'), [], `x>2${IFF}x^2>4`)).toMatchObject({
      kind: 'wrong',
      slip: 'iff_only_implies',
    });
    expect(judgeRelationLine(on('x>2'), [], `x>2${IMPLIES}x^2>4`)).toEqual({
      kind: 'accepted',
      final: false,
    });
  });
});

const LN_G = 'x-1+(1+ln(x))/x';
const EXP_G = '(e^x+1)/(e^x-1)-x';

describe('signs: the sign of f at the bounds (ln B.3, exp B.4)', () => {
  const ln: SignsSpec = {
    kind: 'signs',
    g: LN_G,
    names: { f: LN_G },
    interval: [0.4, 0.5],
    bounds: ['0,47', '0,48'],
  };
  it('f(0,47) < 0, then f(0,48) > 0', () => {
    expect(judgeRelationLine(ln, [], 'f(0,47)<0')).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(ln, ['f(0,47)<0'], 'f(0,48)>0')).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('both in one line', () => {
    expect(judgeRelationLine(ln, [], 'f(0,47)<0<f(0,48)')).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('the expression itself counts as f at the bound', () => {
    expect(
      judgeRelationLine(ln, ['f(0,48)>0'], '0,47-1+(1+ln(0,47))/0,47<0'),
    ).toEqual({ kind: 'accepted', final: true });
  });
  it('a sign read wrong is a false relation on numbers', () => {
    expect(judgeRelationLine(ln, [], 'f(0,47)>0')).toEqual({ kind: 'false' });
  });
  it('the exp exercise: + then −', () => {
    const exp: SignsSpec = {
      kind: 'signs',
      g: EXP_G,
      names: { f: EXP_G },
      interval: [1.5, 1.6],
      bounds: ['1,54', '1,55'],
    };
    expect(judgeRelationLine(exp, ['f(1,54)>0'], 'f(1,55)<0')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(exp, [], 'f(1,55)>0')).toEqual({ kind: 'false' });
  });
});

describe('alpha: the encadrement (ln B.3, exp B.4)', () => {
  const ln: AlphaSpec = {
    kind: 'alpha',
    g: LN_G,
    interval: [0.4, 0.5],
    amplitude: [1, 100],
  };
  const exp: AlphaSpec = {
    kind: 'alpha',
    g: EXP_G,
    interval: [1.5, 1.6],
    amplitude: [1, 100],
  };
  const a = (lo: string, hi: string, r = '<') => `${lo}${r}${ALPHA}${r}${hi}`;
  it('the asked encadrement finishes, large or strict, either way round', () => {
    expect(judgeRelationLine(ln, [], a('0,47', '0,48'))).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(ln, [], a('0,47', '0,48', LE))).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(ln, [], `0,48>${ALPHA}>0,47`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(exp, [], a('1,54', '1,55'))).toEqual({
      kind: 'accepted',
      final: true,
    });
  });
  it('one step off: α is not between the bounds', () => {
    for (const [lo, hi] of [
      ['0,46', '0,47'],
      ['0,48', '0,49'],
    ] as const) {
      expect(judgeRelationLine(ln, [], a(lo, hi))).toEqual({
        kind: 'wrong',
        slip: 'alpha_outside',
      });
    }
    expect(judgeRelationLine(exp, [], a('1,53', '1,54'))).toEqual({
      kind: 'wrong',
      slip: 'alpha_outside',
    });
    expect(judgeRelationLine(exp, [], a('1,55', '1,56'))).toEqual({
      kind: 'wrong',
      slip: 'alpha_outside',
    });
  });
  it('true but wider than asked: a note, not counted', () => {
    expect(judgeRelationLine(ln, [], a('0,4', '0,5'))).toEqual({
      kind: 'skipped',
      what: 'wide',
    });
    expect(judgeRelationLine(exp, [], a('1,5', '1,6'))).toEqual({
      kind: 'skipped',
      what: 'wide',
    });
  });
  it('reversed bounds are false by themselves', () => {
    expect(judgeRelationLine(ln, [], a('0,48', '0,47'))).toEqual({
      kind: 'false',
    });
  });
});

describe("«show me» at the end of the ladder: the engine's line", () => {
  it("the claim, the chain's goal, the signs, the encadrement", () => {
    expect(
      relationReveal(claim({ lhs: 'e^x', rel: GE, rhs: 'x+1', on: R })),
    ).toBe(`e^x${GE}x+1`);
    expect(
      relationReveal({
        kind: 'equiv',
        start: '(1+ln(x))/x>0',
        goals: ['x>e^(-1)'],
        on: POS,
      }),
    ).toBe(`(1+ln(x))/x>0${IFF}x>e^(-1)`);
    expect(
      relationReveal({
        kind: 'signs',
        g: LN_G,
        names: { f: LN_G },
        interval: [0.4, 0.5],
        bounds: ['0,47', '0,48'],
      }),
    ).toBe('f(0,47)<0<f(0,48)');
    expect(
      relationReveal({
        kind: 'signs',
        g: EXP_G,
        names: { f: EXP_G },
        interval: [1.5, 1.6],
        bounds: ['1,54', '1,55'],
      }),
    ).toBe('f(1,54)>0>f(1,55)');
    expect(
      relationReveal({
        kind: 'alpha',
        g: LN_G,
        interval: [0.4, 0.5],
        amplitude: [1, 100],
      }),
    ).toBe(`0,47<${ALPHA}<0,48`);
    expect(
      relationReveal({
        kind: 'alpha',
        g: 'x^3+x-3',
        interval: [1, 2],
        amplitude: [1, 10],
      }),
    ).toBe(`1,2<${ALPHA}<1,3`);
  });
});
