/**
 * Pack C «analysis completion» (docs/content/C_PACK_PLAN.md): the engine
 * pieces (curve.ts, primitive.ts, reciprocal.ts, diffeq.ts) and the
 * templates primitive, diffeq, reciprocal, curve_read and analysis_small,
 * played on the board with the map rows they serve.
 */
import { parseExpression } from '../engine/expression';
import {
  countForCase,
  countSolutions,
  fnOf,
  gridOn,
  monotoneBreak,
  oneSidedSlope,
  rangeOn,
  signBreak,
} from '../engine/curve';
import { checkGeneral, constantsFor, type Equation } from '../engine/diffeq';
import { checkPrimitive, differByConstant } from '../engine/primitive';
import { REALS, type Interval } from '../engine/relation';
import { checkInverse, inverseAt, inverseDerivative } from '../engine/reciprocal';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string, accepted: string[] = []) =>
    evaluateLine({
      raw,
      graph: g,
      table,
      card,
      credited: new Set(),
      accepted,
    }).outcome;
};

const ast = (e: string, vars = ['x']) => {
  const p = parseExpression(e, { variables: vars });
  if (!p.ok) throw new Error(e);
  return p.ast;
};
const fx = (e: string) => fnOf(ast(e));
const I = (from: number, to: number, fromOpen = false, toOpen = false): Interval => ({
  from,
  to,
  fromOpen,
  toOpen,
});

// ---------------------------------------------------------------------------

describe('engine: reading a curve (curve.ts)', () => {
  const f = fx('x^3-3x'); // 3s-aa-gen-3: max 2 at −1, min −2 at 1

  it('counts the solutions of f(x) = m, tangencies included', () => {
    const D = I(-2, 2);
    expect(countSolutions(f, 0, D)).toBe(3);
    expect(countSolutions(f, 2, D)).toBe(2); // −1 (tangent) and 2 (the end)
    expect(countSolutions(f, -2, D)).toBe(2);
    expect(countSolutions(f, 1, D)).toBe(3);
    expect(countSolutions(f, 3, D)).toBe(0);
    expect(countSolutions(fx('abs(x^3-3x)'), 1, D)).toBe(6); // question 8b
  });

  it('counts by cases on m, and refuses a case where the count changes', () => {
    const D = [I(-2, 2)];
    expect(countForCase(f, D, { below: -2 })).toBe(0);
    expect(countForCase(f, D, { at: -2 })).toBe(2);
    expect(countForCase(f, D, { between: [-2, 2] })).toBe(3);
    expect(countForCase(f, D, { above: 2 })).toBe(0);
    expect(countForCase(f, D, { between: [-3, 0] })).toBeNull();
  });

  it('counts on R with asymptotes: (x² + 1)/x has no solution between −2 and 2', () => {
    const g = fx('(x^2+1)/x');
    const D = [I(-Infinity, 0, true, true), I(0, Infinity, true, true)];
    expect(countForCase(g, D, { between: [-2, 2] })).toBe(0);
    expect(countForCase(g, D, { at: 2 })).toBe(1);
    expect(countForCase(g, D, { above: 2 })).toBe(2);
  });

  it('range, sign, direction, slopes', () => {
    const r = rangeOn(f, I(0, 2));
    expect(r.inf).toBeCloseTo(-2, 9);
    expect(r.sup).toBeCloseTo(2, 9);
    expect(rangeOn(fx('2-1/x'), I(1, Infinity, false, true))).toMatchObject({ inf: 1 });
    expect(rangeOn(fx('ln(x)'), I(0, 1, true)).inf).toBe(-Infinity);
    expect(signBreak(f, I(0, Math.sqrt(3), true, true), -1)).toBeNull();
    expect(signBreak(f, I(0, 2, true, true), -1)).not.toBeNull();
    expect(monotoneBreak(f, I(-1, 1), -1)).toBeNull();
    expect(monotoneBreak(f, I(-2, 1), -1)).not.toBeNull();
    expect(oneSidedSlope(fx('abs(x)'), 0, '-')).toBeCloseTo(-1, 6);
    expect(oneSidedSlope(fx('sqrt(x)'), 0, '+')).toBe(Infinity);
    expect(gridOn(I(0, 1)).length).toBeGreaterThan(2000);
  });
});

describe('engine: primitives, reciprocals, differential equations', () => {
  it('a primitive is checked by its derivative; two primitives differ by a constant', () => {
    const pts = [-2, -1, 0.5, 1, 2, 3].map(x => ({ x }));
    expect(checkPrimitive(ast('(x^2+x+3)^4/4'), ast('(2x+1)(x^2+x+3)^3'), pts).ok).toBe(true);
    expect(checkPrimitive(ast('(x^2+x+3)^4'), ast('(2x+1)(x^2+x+3)^3'), pts).ok).toBe(false);
    const o = { variable: 'x', range: [-3, 3] as const };
    expect(differByConstant(ast('x^3-2x^2+x+5'), ast('x^3-2x^2+x'), o).verdict).toBe('yes');
    expect(differByConstant(ast('x^3-2x^2'), ast('x^3-2x^2+x'), o).verdict).toBe('no');
    const k = differByConstant(ast('x^3+k', ['x', 'k']), ast('x^3'), { ...o, others: { k: [-5, 5] } });
    expect(k.verdict).toBe('yes');
  });

  it('f⁻¹ by bisection, a formula of f⁻¹, (f⁻¹)′', () => {
    const f = fx('x^2/(x^2+1)'); // 4s-aa-rec-1 on [0, +∞[ onto [0, 1[
    const Ip = I(0, Infinity, false, true);
    expect(inverseAt(f, Ip, 0.5)).toBeCloseTo(1, 10);
    expect(checkInverse(f, fx('sqrt(x/(1-x))'), Ip, I(0, 1, false, true)).ok).toBe(true);
    expect(checkInverse(f, fx('sqrt(x/(1+x))'), Ip, I(0, 1, false, true)).ok).toBe(false);
    expect(inverseDerivative(f, Ip, 0.5)).toBeCloseTo(2, 6);
  });

  it('every solution of y′ = −3y + 2 is k e^(−3x) + 2/3; y″ + 4y = 0', () => {
    const eq: Equation = { order: 1, variable: 'x', a: ast('-3'), b: ast('2') };
    const scopes = [-1, -0.4, 0.2, 0.7, 1.1, 1.6, 2].map(x => ({ x }));
    const v = ['x', 'k'];
    expect(checkGeneral(ast('k*e^(-3x)+2/3', v), eq, ['k'], scopes).ok).toBe(true);
    expect(checkGeneral(ast('k*e^(3x)+2/3', v), eq, ['k'], scopes)).toMatchObject({ why: 'not_solution' });
    expect(checkGeneral(ast('k^2*e^(-3x)+2/3', v), eq, ['k'], scopes)).toMatchObject({ why: 'not_affine' });
    expect(constantsFor(ast('k*e^(-3x)+2/3', v), eq, ['k'], { x: 0 }, 1)!.k).toBeCloseTo(1 / 3, 12);
    const eq2: Equation = { order: 2, variable: 'x', omega2: ast('4') };
    const w = ['x', 'a', 'b'];
    expect(checkGeneral(ast('a*cos(2x)+b*sin(2x)', w), eq2, ['a', 'b'], scopes).ok).toBe(true);
    expect(checkGeneral(ast('a*cos(2x)+b*cos(2x)', w), eq2, ['a', 'b'], scopes)).toMatchObject({ why: 'degenerate' });
  });
});

// ---------------------------------------------------------------------------

describe('primitive (the pilot 4s-aa-pri-1)', () => {
  const q1b = {
    expr: '(2x+1)(x^2+x+3)^3',
    primitive: '(x^2+x+3)^4/4',
    knownWrong: [{ expr: '(x^2+x+3)^4', id: 'primitive_factor' }],
  };

  it('is built only when F₀′ = f', () => {
    expect(() => build('primitive', q1b)).not.toThrow();
    expect(() => build('primitive', { ...q1b, primitive: '(x^2+x+3)^4/2' })).toThrow(/not a primitive/);
    expect(() =>
      build('primitive', { ...q1b, knownWrong: [{ expr: '(x^2+x+3)^4/4+7', id: 'x' }] }),
    ).toThrow(/not wrong/);
  });

  it('plays: any primitive finishes; f itself and a lost factor are wrong', () => {
    const g = build('primitive', q1b);
    expect(g.cards).toEqual(['form', 'primitive', 'conclude']);
    expect(g.printed).toEqual(['(2x+1)(x^2+x+3)^3']);
    const ev = onBoard(g);
    expect(ev('primitive', 'F(x)=(x^2+x+3)^4/4')).toMatchObject({ kind: 'credit' });
    expect(ev('primitive', '(x^2+x+3)^4/4+12')).toMatchObject({ kind: 'credit' });
    expect(ev('primitive', '(1/4)(x^2+x+3)^4')).toMatchObject({ kind: 'credit' });
    expect(ev('primitive', '(x^2+x+3)^4')).toMatchObject({ kind: 'mutation', id: 'primitive_factor' });
    expect(ev('primitive', '(2x+1)(x^2+x+3)^3')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('on an interval: 1/(x − 2)² on ]2, +∞[, 1/√x + 2/x³ on ]0, +∞[', () => {
    const c = build('primitive', {
      expr: '1/(x-2)^2',
      primitive: '-1/(x-2)',
      on: { from: 2, to: '+inf' },
    });
    expect(onBoard(c)('primitive', '-1/(x-2)')).toMatchObject({ kind: 'credit' });
    expect(onBoard(c)('primitive', '1/(x-2)')).toMatchObject({ kind: 'expr_wrong' });
    const f6 = build('primitive', {
      expr: '1/sqrt(x)+2/x^3',
      primitive: '2sqrt(x)-1/x^2',
      on: { from: 0, to: '+inf' },
    });
    expect(onBoard(f6)('primitive', '2sqrt(x)-1/x^2+1')).toMatchObject({ kind: 'credit' });
  });

  it('a constant he writes: F(x) = x³ − 2x² + x + k', () => {
    const g = build('primitive', {
      expr: '3x^2-4x+1',
      primitive: 'x^3-2x^2+x',
      constant: 'k',
    });
    expect(onBoard(g)('primitive', 'x^3-2x^2+x+k')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g)('primitive', 'x^3-2x^2+k*x')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('question 2: the primitive that vanishes at −1 (k = −81/4)', () => {
    const g = build('primitive', {
      ...q1b,
      condition: { at: -1, value: '0' },
      constantValue: '-81/4',
      target: '((x^2+x+3)^4-81)/4',
    });
    expect(g.cards).toEqual(['form', 'primitive', 'constant', 'result', 'conclude']);
    const ev = onBoard(g);
    expect(ev('constant', '-81/4')).toMatchObject({ kind: 'credit' });
    expect(ev('constant', '81/4')).not.toMatchObject({ kind: 'credit' });
    expect(ev('result', 'F(x)=(x^2+x+3)^4/4-81/4=((x^2+x+3)^4-81)/4')).toMatchObject({ kind: 'credit' });
    // Up to a constant is not enough any more: THE primitive is asked.
    expect(ev('result', '(x^2+x+3)^4/4')).not.toMatchObject({ kind: 'credit' });
    expect(() => build('primitive', { ...q1b, condition: { at: -1, value: '0' }, constantValue: '81/4', target: 'x' })).toThrow(/not the value/);
  });

  it('question 3b: G printed by 3a, the one that vanishes at 0 is G + 1', () => {
    const g = build('primitive', {
      expr: '3x/sqrt(2x+1)',
      primitive: '(x-1)sqrt(2x+1)',
      on: { from: -0.5, to: '+inf' },
      known: true,
      condition: { at: 0, value: '0' },
      constantValue: '1',
      target: '(x-1)sqrt(2x+1)+1',
      name: 'H',
    });
    expect(g.cards).toEqual(['form', 'constant', 'result', 'conclude']);
    expect(onBoard(g)('result', '(x-1)sqrt(2x+1)+1')).toMatchObject({ kind: 'credit' });
  });

  it('in the letter t (4s-aa-ed-3 B3a)', () => {
    const g = build('primitive', {
      variable: 't',
      expr: '3-3e^(-t)',
      primitive: '3t+3e^(-t)',
    });
    expect(onBoard(g)('primitive', '3t+3e^(-t)-3')).toMatchObject({ kind: 'credit' });
  });
});

describe('diffeq (4s-aa-ed-1, 4s-aa-ed-3)', () => {
  const ed1 = {
    a: '-3',
    b: '2',
    general: 'k*e^(-3x)+2/3',
    initial: { at: 0, value: '1' },
    constantValues: { k: '1/3' },
    target: '(1/3)e^(-3x)+2/3',
  };

  it('is built only when the family is every solution', () => {
    expect(() => build('diffeq', ed1)).not.toThrow();
    expect(() => build('diffeq', { ...ed1, general: 'k*e^(3x)+2/3' })).toThrow(/not every solution/);
    expect(() => build('diffeq', { ...ed1, constantValues: { k: '1/2' } })).toThrow(/not the value/);
  });

  it('plays: the general solution, k, the solution asked', () => {
    const g = build('diffeq', ed1);
    expect(g.cards).toEqual(['form', 'general', 'initial', 'solution', 'conclude']);
    const ev = onBoard(g);
    expect(ev('general', 'y(x)=k*e^(-3x)+2/3')).toMatchObject({ kind: 'credit' });
    expect(ev('general', 'k*e^(3x)+2/3')).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('initial', '1/3')).toMatchObject({ kind: 'credit' });
    expect(ev('solution', '(1/3)e^(-3x)+2/3')).toMatchObject({ kind: 'credit' });
  });

  it('a parameter k > 0 in t: y′ = −k y + 3, C = −3/k', () => {
    const g = build('diffeq', {
      variable: 't',
      params: [{ name: 'k', on: { from: 0, to: '+inf' } }],
      constants: ['c'],
      a: '-k',
      b: '3',
      on: { from: 0, to: 5 },
      general: 'c*e^(-k*t)+3/k',
      initial: { at: 0, value: '0' },
      constantValues: { c: '-3/k' },
      target: '(3/k)(1-e^(-k*t))',
    });
    const ev = onBoard(g);
    expect(ev('general', 'c*e^(-k*t)+3/k')).toMatchObject({ kind: 'credit' });
    expect(ev('initial', '-3/k')).toMatchObject({ kind: 'credit' });
    expect(ev('solution', '3/k-(3/k)e^(-k*t)=(3/k)(1-e^(-k*t))')).toMatchObject({ kind: 'credit' });
  });

  it('vrai ou faux: cos 2x + sin 2x solves y″ + 4y = 0 with y(0) = 1, y′(0) = 2', () => {
    const base = {
      ask: 'check',
      order: 2,
      omega2: '4',
      candidate: 'cos(2x)+sin(2x)',
      second: '-4cos(2x)-4sin(2x)',
      substituteGoal: '0',
      initial: { at: 0, value: '1', slope: '2' },
      candidateValue: '1',
      candidateSlopeExpr: '-2sin(2x)+2cos(2x)',
      candidateSlope: '2',
    };
    const g = build('diffeq', { ...base, claim: true });
    expect(g.cards).toEqual(['substitute', 'value', 'slope', 'conclude']);
    expect(onBoard(g)('substitute', '-4cos(2x)-4sin(2x)+4(cos(2x)+sin(2x))=0')).toMatchObject({ kind: 'credit' });
    expect(() => build('diffeq', { ...base, claim: false })).toThrow(/claim is true/);
    // 2b: y′(0) = −2 ≠ 2: faux.
    expect(() =>
      build('diffeq', {
        ...base,
        candidate: 'cos(2x)-sin(2x)',
        second: '-4cos(2x)+4sin(2x)',
        candidateSlopeExpr: '-2sin(2x)-2cos(2x)',
        candidateSlope: '-2',
        claim: false,
      }),
    ).not.toThrow();
  });
});

describe('reciprocal (4s-aa-rec-1)', () => {
  const base = { expr: 'x^2/(x^2+1)', on: { from: 0, to: '+inf', fromOpen: false }, direction: 'up' };

  it('bijection: J = [0, 1[ (f(0) a value, the limit at +∞ a limit line)', () => {
    const g = build('reciprocal', { ...base, ask: 'bijection', ends: { from: '0', to: '1' } });
    expect(g.cards).toEqual(['monotone', 'start', 'end', 'image', 'conclude']);
    const ev = onBoard(g);
    expect(ev('start', '0')).toMatchObject({ kind: 'credit' });
    expect(ev('end', 'lim(x→+∞) f(x)=1')).toMatchObject({ kind: 'credit' });
    expect(() => build('reciprocal', { ...base, direction: 'down', ask: 'bijection', ends: { from: '0', to: '1' } })).toThrow(/not strictly/);
    expect(() => build('reciprocal', { ...base, ask: 'bijection', ends: { from: '0', to: '2' } })).toThrow();
  });

  it('formula: f⁻¹(x) = √(x/(1 − x)) on [0, 1[', () => {
    const g = build('reciprocal', {
      ...base,
      ask: 'formula',
      image: { from: 0, to: 1, fromOpen: false },
      target: 'sqrt(x/(1-x))',
    });
    expect(onBoard(g)('formula', 'sqrt(x)/sqrt(1-x)=sqrt(x/(1-x))')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g)('formula', 'sqrt(x/(1+x))')).toMatchObject({ kind: 'expr_wrong' });
    expect(() => build('reciprocal', { ...base, ask: 'formula', image: { from: 0, to: 1, fromOpen: false }, target: 'sqrt(x/(1+x))' })).toThrow(/not f\^\{-1\}/);
  });

  it('derivative: (f⁻¹)′(1/2) = 1/f′(1) = 2, and the tangent to C′', () => {
    const g = build('reciprocal', {
      ...base,
      ask: 'derivative',
      at: '1/2',
      antecedent: '1',
      slope: '1/2',
      value: '2',
      tangent: '2x',
    });
    const ev = onBoard(g);
    expect(ev('antecedent', '1')).toMatchObject({ kind: 'credit' });
    expect(ev('slope', '1/2')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '2')).toMatchObject({ kind: 'credit' });
    expect(ev('tangent', '2(x-1/2)+1=2x')).toMatchObject({ kind: 'credit' });
  });

  it('a formula in y: k = tan⁻¹ has k′(y) = 1/(1 + y²) (4s-aa-rec-3 4a)', () => {
    const g = build('reciprocal', {
      expr: 'tan(x)',
      on: { from: 0, to: 'pi/2', fromOpen: false, toOpen: true },
      direction: 'up',
      ask: 'derivative',
      image: { from: 0, to: '+inf', fromOpen: false },
      variable: 'y',
      formula: '1/(1+y^2)',
      name: 'h',
    });
    expect(onBoard(g)('formula', '1/(1+y^2)')).toMatchObject({ kind: 'credit' });
  });

  it('value and mirror: k(1) = π/4; C′ facts confirmed', () => {
    const tan = { expr: 'tan(x)', on: { from: 0, to: 'pi/2', fromOpen: false, toOpen: true }, direction: 'up', name: 'h' };
    const v = build('reciprocal', { ...tan, ask: 'value', at: 1, value: 'pi/4' });
    expect(onBoard(v)('value', 'pi/4')).toMatchObject({ kind: 'credit' });
    expect(() => build('reciprocal', { ...tan, ask: 'value', at: 1, value: 'pi/3' })).toThrow(/not the value/);
    const m = build('reciprocal', {
      ...base,
      ask: 'mirror',
      point: 1,
      value: '1/2',
      features: [{ kind: 'asymptote', value: '1', toward: '+inf' }, { kind: 'vertical_tangent', at: 0 }],
    });
    expect(m.cards).toEqual(['symmetry', 'point', 'conclude']);
    expect(() => build('reciprocal', { ...base, ask: 'mirror', features: [{ kind: 'vertical_tangent', at: '1/2' }] })).toThrow(/no vertical tangent/);
  });
});

describe('curve_read (3s-aa-gen-3: x³ − 3x drawn on [−2, 2], formula hidden)', () => {
  const curve = { expr: 'x^3-3x', on: { from: -2, to: 2, fromOpen: false, toOpen: false } };

  it('values, counts by cases, a solution set, an image', () => {
    const g = build('curve_read', {
      ...curve,
      reads: [
        { kind: 'value', at: -1, value: '2' },
        { kind: 'count', cases: [{ below: -2, count: 0 }, { at: -2 }, { between: [-2, 2] }, { at: 2 }, { above: 2 }] },
        { kind: 'solutions', start: 'f(x)=x', goals: ['S={-2;0;2}'] },
        { kind: 'image', on: { from: 0, to: 1, fromOpen: false, toOpen: false }, low: '-2', high: '0' },
      ],
      facts: [
        { kind: 'variations', parts: [{ on: { from: -2, to: -1, fromOpen: false, toOpen: false }, dir: 'up' }, { on: { from: -1, to: 1, fromOpen: false, toOpen: false }, dir: 'down' }] },
      ],
    });
    expect(g.printed).toEqual([]);
    expect(g.cards).toEqual(['look', 'read1', 'read2', 'read3', 'read4', 'read5', 'read6', 'read7', 'read8', 'read9', 'conclude']);
    const ev = onBoard(g);
    expect(ev('read1', '2')).toMatchObject({ kind: 'credit' });
    expect(ev('read1', '-2')).not.toMatchObject({ kind: 'credit' });
    // m < −2: 0; m = −2: 2; −2 < m < 2: 3; m = 2: 2; m > 2: 0.
    expect(['0', '2', '3', '2', '0'].map((n, i) => ev(`read${i + 2}`, n).kind)).toEqual(
      Array(5).fill('credit'),
    );
    expect(ev('read7', 'S={-2;0;2}')).toMatchObject({ kind: 'credit' });
    expect(ev('read7', 'S={0;2}')).not.toMatchObject({ kind: 'credit' });
    expect(ev('read8', '-2')).toMatchObject({ kind: 'credit' });
    expect(ev('read9', '0')).toMatchObject({ kind: 'credit' });
  });

  it('refuses content the curve does not show', () => {
    expect(() => build('curve_read', { ...curve, reads: [{ kind: 'value', at: 1, value: '2' }] })).toThrow(/not the value/);
    expect(() => build('curve_read', { ...curve, reads: [{ kind: 'count', m: 0, count: 2 }] })).toThrow(/engine counts 3/);
    expect(() => build('curve_read', { ...curve, reads: [{ kind: 'count', cases: [{ between: [-3, 0] }] }] })).toThrow(/not one number/);
    expect(() =>
      build('curve_read', { ...curve, facts: [{ kind: 'signs', parts: [{ on: { from: 0, to: 2 }, sign: '-' }] }] }),
    ).toThrow(/sign/);
  });

  it('limits and asymptotes read (3s-aa-asy-3 style: (x² + x − 1)/(x − 1))', () => {
    const g = build('curve_read', {
      expr: '(x^2+x-1)/(x-1)',
      reads: [
        { kind: 'limit', at: 1, side: 'right', value: '+inf' },
        { kind: 'limit', at: '+inf', body: 'f(x)-(x+2)', value: '0' },
        { kind: 'limit', at: '+inf', body: 'f(x)/x', value: '1' },
      ],
      facts: [
        { kind: 'asymptote', x: 1 },
        { kind: 'asymptote', slope: 1, intercept: 2, toward: '+inf' },
        { kind: 'signs', parts: [{ on: { from: 1, to: '+inf' }, sign: '+' }], expr: '(x^2+x-1)/(x-1)-(x+2)' },
      ],
    });
    const ev = onBoard(g);
    expect(ev('read1', 'lim(x→1⁺) f(x)=+∞')).toMatchObject({ kind: 'credit' });
    expect(ev('read2', 'lim(x→+∞) (f(x)-(x+2))=0')).toMatchObject({ kind: 'credit' });
    expect(ev('read3', 'lim(x→+∞) f(x)/x=1')).toMatchObject({ kind: 'credit' });
    expect(() => build('curve_read', { expr: '(x^2+x-1)/(x-1)', facts: [{ kind: 'asymptote', slope: 1, intercept: 1, toward: '+inf' }] })).toThrow(/not an asymptote/);
  });

  it('slopes on half-tangents of a piecewise curve (3s-aa-nd-3 2a), a jump (3s-aa-cont-3)', () => {
    const corner = {
      pieces: [
        { expr: '2x+1', on: { from: '-inf', to: 0, toOpen: false } },
        { expr: '1-x', on: { from: 0, to: '+inf', fromOpen: true } },
      ],
    };
    const g = build('curve_read', {
      ...corner,
      reads: [
        { kind: 'value', at: 0, of: "f'", side: 'left', value: '2' },
        { kind: 'value', at: 0, of: "f'", side: 'right', value: '-1' },
      ],
      facts: [{ kind: 'continuity', at: 0, continuous: true }],
    });
    expect(onBoard(g)('read1', '2')).toMatchObject({ kind: 'credit' });
    expect(() => build('curve_read', { ...corner, reads: [{ kind: 'value', at: 0, of: "f'", value: '2' }] })).toThrow(/two half-tangents/);
    const jump = {
      pieces: [
        { expr: 'x', on: { from: -1, to: 1, fromOpen: false, toOpen: true } },
        { expr: 'x+1', on: { from: 1, to: 3, fromOpen: false, toOpen: false } },
      ],
    };
    const j = build('curve_read', {
      ...jump,
      reads: [{ kind: 'count', cases: [{ between: [1, 2] }, { at: 2 }, { between: [2, 3] }] }],
      facts: [{ kind: 'continuity', at: 1, continuous: false }],
    });
    // ]1, 2[ falls in the jump: no solution.
    expect(['0', '1', '1'].map((n, i) => onBoard(j)(`read${i + 1}`, n).kind)).toEqual(['credit', 'credit', 'credit']);
  });

  it('a value at a constant α (f′(α) = 0 read on the curve of f′)', () => {
    const g = build('curve_read', {
      expr: 'x^3+4x-2',
      constants: { 'α': { g: 'x^3+4x-2', interval: [0, 1] } },
      reads: [{ kind: 'value', at: 'α', value: '0' }],
      facts: [{ kind: 'signs', parts: [{ on: { from: 'α', to: '+inf' }, sign: '+' }] }],
    });
    expect(onBoard(g)('read1', '0')).toMatchObject({ kind: 'credit' });
  });
});

describe('analysis_small (narrowed)', () => {
  it('continuity at a junction (3sab-stsi-f-2 1): two limits, f(0), the claim confirmed', () => {
    const args = { ask: 'continuity', left: '1-x', right: 'sqrt(x+1)', at: 0, leftLimit: '1', rightLimit: '1', value: '1', continuous: true };
    const g = build('analysis_small', args);
    expect(g.cards).toEqual(['left', 'right', 'value', 'conclude']);
    const ev = onBoard(g);
    expect(ev('left', 'lim(x→0⁻) f(x)=1')).toMatchObject({ kind: 'credit' });
    expect(ev('right', 'lim(x→0⁺) f(x)=1')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '1')).toMatchObject({ kind: 'credit' });
    expect(() => build('analysis_small', { ...args, continuous: false })).toThrow(/is continuous/);
    expect(() => build('analysis_small', { ...args, right: 'x+2', rightLimit: '2', continuous: true })).toThrow(/say valueFrom/);
    expect(() => build('analysis_small', { ...args, right: 'x+2', rightLimit: '2', valueFrom: 'left', continuous: true })).toThrow(/not continuous/);
  });

  it('continuity with a squeeze on the left (4s-aa-lim-3 1b: x + x² sin(1/x) at 0⁻)', () => {
    const g = build('analysis_small', {
      ask: 'continuity',
      left: 'x+x^2*sin(1/x)',
      right: 'sqrt(x+4)-2',
      at: 0,
      leftLimit: '0',
      rightLimit: '0',
      value: '0',
      continuous: true,
    });
    const ev = onBoard(g);
    expect(ev('left', 'lim(x→0⁻) f(x)=0')).toMatchObject({ kind: 'credit' });
    expect(ev('right', 'lim(x→0⁺) f(x)=0')).toMatchObject({ kind: 'credit' });
  });

  it('extension by continuity: sin x/x at 0 → 1', () => {
    const g = build('analysis_small', { ask: 'extension', expr: 'sin(x)/x', at: 0, limit: '1' });
    expect(g.cards).toEqual(['limit', 'extend', 'conclude']);
    expect(onBoard(g)('extend', '1')).toMatchObject({ kind: 'credit' });
    expect(() => build('analysis_small', { ask: 'extension', expr: 'x^2', at: 0, limit: '0' })).toThrow(/defined at 0/);
  });

  it('half-tangents at a corner (3sab-stsi-f-2 2c)', () => {
    const g = build('analysis_small', {
      ask: 'half_tangents',
      left: '1-x',
      right: 'sqrt(x+1)',
      at: 0,
      value: '1',
      slopes: { left: '-1', right: '1/2' },
      lines: { left: '-x+1', right: 'x/2+1' },
      angular: true,
    });
    expect(g.cards).toEqual(['slope_left', 'line_left', 'slope_right', 'line_right', 'conclude']);
    const ev = onBoard(g);
    expect(ev('slope_right', '1/2')).toMatchObject({ kind: 'credit' });
    expect(ev('line_right', '(1/2)(x-0)+1=x/2+1')).toMatchObject({ kind: 'credit' });
    expect(ev('line_left', 'x+1')).not.toMatchObject({ kind: 'credit' });
  });

  it('an inflection point: x³ at O; none on an interval; by the tangent', () => {
    const g = build('analysis_small', { ask: 'inflection', expr: 'x^3-3x+2', second: '6x', at: 0, value: '2' });
    expect(g.cards).toEqual(['sign', 'point', 'conclude']);
    expect(onBoard(g)('point', '2')).toMatchObject({ kind: 'credit' });
    expect(() => build('analysis_small', { ask: 'inflection', expr: 'x^3-3x+2', second: '3x', at: 0, value: '2' })).toThrow(/not f''/);
    expect(() => build('analysis_small', { ask: 'inflection', expr: 'x^4', second: '12x^2', at: 0, value: '0' })).toThrow(/no sign change/);
    expect(() =>
      build('analysis_small', { ask: 'inflection', expr: 'ln(x)', second: '-1/x^2', at: 3, on: { from: 0, to: '+inf' }, none: { on: { from: 2, to: '+inf' }, sign: '-' } }),
    ).not.toThrow();
    // 4sab-bac-se-ln 4b style: the curve crosses its tangent.
    expect(() => build('analysis_small', { ask: 'inflection', by: 'tangent', expr: '(x-1)^3+x', at: 1, value: '1' })).not.toThrow();
  });
});

describe('every new argument is optional: an old graph is unchanged', () => {
  it('fn_rewrite and letter_lines build as before (no upToConstant)', () => {
    const g = build('fn_rewrite', { expr: '(x+1)^2', target: 'x^2+2x+1' });
    expect(g.nodes[0]!.expr!.upToConstant).toBeUndefined();
    expect(onBoard(g)('rewrite', '(x+1)^2=x^2+2x+1+5')).not.toMatchObject({ kind: 'credit' });
  });
  it('REALS is untouched', () => {
    expect(REALS.from).toBe(-Infinity);
  });
});
