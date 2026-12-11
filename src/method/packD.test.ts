/**
 * Pack D «integrals» (docs/content/D_PACK_PLAN.md): the engine
 * (src/engine/integral.ts), the line hook for named integrals, and the
 * templates int_value, int_steps, int_parts, int_bounds, int_function,
 * played on the board with the pilot 4sab-int-5 and the map rows they serve.
 */
import { parseExpression } from '../engine/expression';
import {
  boundFunction,
  checkIntegral,
  checkParts,
  holdsOnSegment,
  integralOf,
  meanValue,
  quad,
} from '../engine/integral';
import { padLayers } from '../lesson/worksheet/keys';
import { judgeExprLine } from './exprLine';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { expandIntegrals } from './integralLine';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const PI = 'π';
const LAMBDA = 'λ';
const PHI = 'φ';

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

// ---------------------------------------------------------------------------

describe('engine: quadrature and integrals (integral.ts)', () => {
  it('adaptive Simpson is exact to 1e-11 on the programme integrands', () => {
    expect(quad(Math.sin, 0, Math.PI)).toBeCloseTo(2, 11);
    expect(quad(x => x ** 20, 0, 1)).toBeCloseTo(1 / 21, 12);
    expect(quad(Math.sqrt, 0, 1)).toBeCloseTo(2 / 3, 9);
    expect(quad(x => 1 / x, 1, Math.E)).toBeCloseTo(1, 11);
    expect(quad(Math.exp, 1, 0)).toBeCloseTo(-(Math.E - 1), 11);
    // A pole inside: no value.
    expect(quad(x => 1 / x, -1, 1)).toBeNaN();
    expect(integralOf(ast('sqrt(2x+1)'), 'x', 0, 4)).toBeCloseTo(26 / 3, 9);
    expect(meanValue(ast('sin(x)'), 'x', 0, Math.PI)).toBeCloseTo(2 / Math.PI, 11);
  });

  it('an integral by its primitive: F′ = f and F(b) − F(a) equal to the quadrature', () => {
    const ok = checkIntegral({ f: ast('2x/(x^2+1)^2'), F: ast('-1/(x^2+1)'), v: 'x', a: 0, b: 1 });
    expect(ok).toMatchObject({ ok: true });
    expect(ok.ok && ok.value).toBeCloseTo(0.5, 12);
    expect(checkIntegral({ f: ast('2x/(x^2+1)^2'), F: ast('1/(x^2+1)'), v: 'x', a: 0, b: 1 })).toMatchObject({
      ok: false,
      why: 'not_primitive',
    });
    // A parameter in the bounds: ∫₁^λ 1/x² = 1 − 1/λ.
    const l = checkIntegral({ f: ast('1/x^2'), F: ast('-1/x'), v: 'x', a: 1, b: 3 });
    expect(l.ok && l.value).toBeCloseTo(2 / 3, 12);
  });

  it('by parts: ∫₀^{π/2} x cos x = [x sin x] − ∫ sin x = π/2 − 1', () => {
    const c = checkParts({ u: ast('x'), dv: ast('cos(x)'), du: ast('1'), V: ast('sin(x)'), v: 'x', a: 0, b: Math.PI / 2 });
    expect(c).toMatchObject({ ok: true });
    expect(c.ok && c.value).toBeCloseTo(Math.PI / 2 - 1, 11);
    expect(c.ok && c.boundary).toBeCloseTo(Math.PI / 2, 12);
    expect(checkParts({ u: ast('x'), dv: ast('cos(x)'), du: ast('1'), V: ast('-sin(x)'), v: 'x', a: 0, b: 1 })).toMatchObject({ ok: false, why: 'v' });
  });

  it('bounds of an integrand on a segment, for every n', () => {
    const f = ast('x^n/(1+x)', ['x', 'n']);
    const scopes = [0, 1, 2, 5, 9].map(n => ({ n }));
    expect(holdsOnSegment({ f, lower: ast('0'), upper: ast('x^n', ['x', 'n']), v: 'x', a: 0, b: 1, scopes })).toEqual({ ok: true });
    expect(holdsOnSegment({ f, upper: ast('x^n/2', ['x', 'n']), v: 'x', a: 0, b: 1, scopes }).ok).toBe(false);
  });

  it('F(x) = ∫ from u(x) to v(x): value and derivative by the theorem', () => {
    const F = boundFunction({ f: ast('1/(1+t^2)', ['t']), t: 't', lower: ast('0'), upper: ast('x') });
    expect(F.value(1)).toBeCloseTo(Math.PI / 4, 11);
    expect(F.derivative(2)).toBeCloseTo(1 / 5, 9);
    const G = boundFunction({ f: ast('ln(t)/(1+t^2)', ['t']), t: 't', lower: ast('1/x'), upper: ast('x') });
    expect(G.derivative(3)).toBeCloseTo(0, 9);
    expect(G.value(2)).toBeCloseTo(0, 10);
  });
});

describe('named integrals in a line (integralLine.ts)', () => {
  it('puts single capitals in, leaves I(n) and C(…) alone', () => {
    const v = { I: 'pi/4', J: 'pi/4' };
    expect(expandIntegrals('I+J=pi/2', v)).toBe('(pi/4)+(pi/4)=pi/2');
    expect(expandIntegrals('I(n)+C((5),(2))+K', v)).toBe('I(n)+C((5),(2))+K');
    expect(expandIntegrals(`ln(2)/3<=J`, v)).toBe('ln(2)/3<=(pi/4)');
  });

  it('an exact line with names and integrals: K = π/2 − 1', () => {
    const spec = {
      variable: 'x' as const,
      exact: true,
      ref: 'pi/2-1',
      goals: ['pi/2-1'],
      knownWrong: [],
      integrals: { K: 'pi/2-1' },
    };
    expect(judgeExprLine(spec, [], `K=${PI}/2-1`)).toMatchObject({ kind: 'accepted', final: true });
    expect(judgeExprLine(spec, [], `K=${PI}/2+1`)).toMatchObject({ kind: 'mismatch' });
  });
});

// ---------------------------------------------------------------------------
// The pilot 4sab-int-5 (docs/exercises/4s/4s-analyse-b/INTEGRALES.md, exercice 5).

describe('pilot 4sab-int-5, question 1: values by a primitive (int_value)', () => {
  const q1a = { expr: '3x^2-2x+1', from: 0, to: 2, primitive: 'x^3-x^2+x', value: '6', name: 'A' };

  it('is built only when the primitive and the value are right', () => {
    expect(() => build('int_value', q1a)).not.toThrow();
    expect(() => build('int_value', { ...q1a, primitive: 'x^3-x^2' })).toThrow(/not one of f/);
    expect(() => build('int_value', { ...q1a, value: '7' })).toThrow(/not the value/);
  });

  it('1a plays: any primitive, then F(2) − F(0) down to 6', () => {
    const g = build('int_value', q1a);
    expect(g.cards).toEqual(['form', 'primitive', 'value', 'conclude']);
    const ev = onBoard(g);
    expect(ev('primitive', 'F(x)=x^3-x^2+x')).toMatchObject({ kind: 'credit' });
    expect(ev('primitive', 'x^3-x^2+x+5')).toMatchObject({ kind: 'credit' });
    expect(ev('primitive', '6x-2')).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('value', 'F(2)-F(0)=(8-4+2)-0=6')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '(2^3-2^2+2)-(0^3-0^2+0)=6')).toMatchObject({ kind: 'credit' });
    expect(ev('value', 'F(0)-F(2)=-6')).toMatchObject({ kind: 'expr_wrong' });
    // The pad: the exact calculator, and the F(□) chip.
    const n = notationOf(g.nodes.find(x => x.id === 'value'));
    expect(n).toMatchObject({ exact: true, names: ['F'] });
  });

  it('1b, 1c, 1d: u′/u², √(2x + 1), sin x cos²x', () => {
    const b = build('int_value', { expr: '2x/(x^2+1)^2', from: 0, to: 1, primitive: '-1/(x^2+1)', value: '1/2' });
    expect(onBoard(b)('value', 'F(1)-F(0)=-1/2+1=1/2')).toMatchObject({ kind: 'credit' });
    const c = build('int_value', { expr: 'sqrt(2x+1)', from: 0, to: 4, primitive: '(1/3)(2x+1)^(3/2)', value: '26/3' });
    expect(onBoard(c)('value', '(1/3)(9^(3/2)-1)=26/3')).toMatchObject({ kind: 'credit' });
    const d = build('int_value', { expr: 'sin(x)cos(x)^2', from: 0, to: 'pi/2', primitive: '-cos(x)^3/3', value: '1/3' });
    const ev = onBoard(d);
    expect(ev('primitive', '-(1/3)cos(x)^3')).toMatchObject({ kind: 'credit' });
    expect(ev('primitive', '(1/3)cos(x)^3')).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('value', `F(${PI}/2)-F(0)=0+1/3=1/3`)).toMatchObject({ kind: 'credit' });
  });
});

describe('pilot 4sab-int-5, question 2: by parts (int_parts)', () => {
  const K = {
    u: 'x',
    dv: 'cos(x)',
    du: '1',
    v: 'sin(x)',
    from: 0,
    to: 'pi/2',
    boundary: 'pi/2',
    rest: { primitive: '-cos(x)', value: '1' },
    value: 'pi/2-1',
    name: 'K',
  };

  it('is built only when u′, v, the boundary, the rest and the value are right', () => {
    expect(() => build('int_parts', K)).not.toThrow();
    expect(() => build('int_parts', { ...K, v: '-sin(x)' })).toThrow(/not a primitive/);
    expect(() => build('int_parts', { ...K, boundary: '0' })).toThrow(/not the value/);
    expect(() => build('int_parts', { ...K, value: 'pi/2+1' })).toThrow(/not the value/);
    expect(() => build('int_parts', { ...K, rest: { primitive: 'cos(x)', value: '1' } })).toThrow(/not one of f/);
  });

  it('2a plays: u′, v, [u v], the rest, K by its name', () => {
    const g = build('int_parts', K);
    expect(g.cards).toEqual(['choice', 'du', 'v', 'boundary', 'rest', 'result', 'conclude']);
    const ev = onBoard(g);
    expect(ev('du', "u'(x)=1")).toMatchObject({ kind: 'credit' });
    expect(ev('v', 'sin(x)+2')).toMatchObject({ kind: 'credit' });
    expect(ev('v', 'cos(x)')).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('boundary', `u(${PI}/2)v(${PI}/2)-u(0)v(0)=${PI}/2`)).toMatchObject({ kind: 'credit' });
    expect(ev('rest', `G(${PI}/2)-G(0)=0+1=1`)).toMatchObject({ kind: 'credit' });
    expect(ev('result', `K=${PI}/2-1`)).toMatchObject({ kind: 'credit' });
    expect(ev('result', `K=${PI}/2+1`)).not.toMatchObject({ kind: 'credit' });
    // K is a key on its step.
    const n = notationOf(g.nodes.find(x => x.id === 'result'));
    expect(n).toMatchObject({ exact: true, constants: ['K'] });
    expect(padLayers({ notation: n })[0]!.rows.at(-1)).toEqual(['K']);
  });

  it('2b: L = ∫₀^π x sin x = π', () => {
    const g = build('int_parts', {
      u: 'x',
      dv: 'sin(x)',
      du: '1',
      v: '-cos(x)',
      from: 0,
      to: 'pi',
      boundary: 'pi',
      rest: { primitive: '-sin(x)', value: '0' },
      value: 'pi',
      name: 'L',
    });
    expect(onBoard(g)('boundary', `-${PI}cos(${PI})+0=${PI}`)).toMatchObject({ kind: 'credit' });
    expect(onBoard(g)('result', `L=${PI}-0=${PI}`)).toMatchObject({ kind: 'credit' });
  });

  it('with a parameter: ∫₁^λ ln x dx = λ ln λ − λ + 1 (4s-aa-bac-se-2022p4 B6b)', () => {
    const g = build('int_parts', {
      u: 'ln(x)',
      dv: '1',
      du: '1/x',
      v: 'x',
      from: 1,
      to: LAMBDA,
      param: { name: LAMBDA, on: { from: 1, to: '+inf' } },
      on: { from: 0, to: '+inf' },
      boundary: `${LAMBDA}ln(${LAMBDA})`,
      rest: { primitive: 'x', value: `${LAMBDA}-1` },
      value: `${LAMBDA}ln(${LAMBDA})-${LAMBDA}+1`,
    });
    const ev = onBoard(g);
    expect(ev('boundary', `u(${LAMBDA})v(${LAMBDA})-u(1)v(1)=${LAMBDA}ln(${LAMBDA})`)).toMatchObject({ kind: 'credit' });
    // A right line not yet in the goal's form helps; the form finishes.
    expect(ev('result', `${LAMBDA}ln(${LAMBDA})-(${LAMBDA}-1)`)).toMatchObject({ kind: 'support' });
    expect(ev('result', `${LAMBDA}ln(${LAMBDA})-(${LAMBDA}-1)=${LAMBDA}ln(${LAMBDA})-${LAMBDA}+1`)).toMatchObject({ kind: 'credit' });
    expect(ev('result', `${LAMBDA}ln(${LAMBDA})-${LAMBDA}-1`)).toMatchObject({ kind: 'expr_wrong' });
  });
});

describe('pilot 4sab-int-5, questions 3b and 4: area in cm², mean value', () => {
  it('3b: the area between 𝒫 and D, 4/3 u.a. = 16/3 cm²', () => {
    const g = build('int_value', {
      expr: '(-x^2+3x)-x',
      from: 0,
      to: 2,
      primitive: '-x^3/3+x^2',
      value: '4/3',
      area: true,
      unit: { cm2: '4' },
      areaValue: '16/3',
    });
    expect(g.cards).toEqual(['form', 'primitive', 'value', 'area', 'conclude']);
    const ev = onBoard(g);
    expect(ev('value', 'F(2)-F(0)=-8/3+4=4/3')).toMatchObject({ kind: 'credit' });
    expect(ev('area', '(4/3)*4=16/3')).toMatchObject({ kind: 'credit' });
    expect(ev('area', '4/3')).not.toMatchObject({ kind: 'credit' });
    // Not an area: the integrand changes sign on the segment.
    expect(() =>
      build('int_value', { expr: 'x-1', from: 0, to: 2, primitive: 'x^2/2-x', value: '0', area: true }),
    ).toThrow(/negative/);
  });

  it('4: the mean value of sin on [0, π] is 2/π', () => {
    const g = build('int_bounds', { ask: 'mean', expr: 'sin(x)', from: 0, to: 'pi', primitive: '-cos(x)', mean: '2/pi' });
    expect(g.cards).toEqual(['mean', 'conclude']);
    const ev = onBoard(g);
    expect(ev('mean', `(1/${PI})(F(${PI})-F(0))=(1/${PI})*2=2/${PI}`)).toMatchObject({ kind: 'credit' });
    expect(ev('mean', '2')).toMatchObject({ kind: 'expr_wrong' });
    expect(() => build('int_bounds', { ask: 'mean', expr: 'sin(x)', from: 0, to: 'pi', primitive: '-cos(x)', mean: '2' })).toThrow(/not the value/);
  });
});

// ---------------------------------------------------------------------------

describe('int_steps: linearity between named integrals (4sab-int-6 A)', () => {
  const args = {
    integrals: {
      I: { expr: 'cos(x)^2', from: 0, to: 'pi/2', value: 'pi/4' },
      J: { expr: 'sin(x)^2', from: 0, to: 'pi/2', value: 'pi/4' },
    },
    steps: [
      { kind: 'value', ref: 'I+J', value: 'pi/2' },
      { kind: 'line', expr: 'cos(x)^2-sin(x)^2', goals: ['cos(2x)'] },
      { kind: 'value', ref: 'I-J', value: '0' },
      { kind: 'value', ref: 'I', value: 'pi/4' },
    ],
  };

  it('is built only when each named integral and step value is right', () => {
    expect(() => build('int_steps', args)).not.toThrow();
    expect(() =>
      build('int_steps', { ...args, integrals: { ...args.integrals, J: { expr: 'sin(x)^2', from: 0, to: 'pi/2', value: 'pi/2' } } }),
    ).toThrow(/not the value/);
    expect(() => build('int_steps', { ...args, steps: [{ kind: 'value', ref: 'I+J', value: 'pi' }] })).toThrow(/not pi/);
    expect(() => build('int_steps', { integrals: { A: { expr: 'x', from: 0, to: 1 } }, steps: args.steps })).toThrow(/named/);
  });

  it('plays: I + J = π/2, cos² − sin² = cos 2x, I − J = 0, I = π/4', () => {
    const g = build('int_steps', args);
    expect(g.cards).toEqual(['idea', 'step1', 'step2', 'step3', 'step4', 'conclude']);
    const ev = onBoard(g);
    expect(ev('step1', `I+J=${PI}/2`)).toMatchObject({ kind: 'credit' });
    expect(ev('step1', `I+J=${PI}`)).not.toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'cos(2x)')).toMatchObject({ kind: 'credit' });
    expect(ev('step3', 'I-J=0')).toMatchObject({ kind: 'credit' });
    expect(ev('step4', `I=${PI}/4`)).toMatchObject({ kind: 'credit' });
    expect(notationOf(g.nodes[0])).toMatchObject({ exact: true, constants: ['I', 'J'] });
  });

  it('a claim between numbers with a name: (ln 2)/3 ≤ J ≤ (ln 2)/2 style', () => {
    const g = build('int_steps', {
      integrals: { J: { expr: '1/(1+t^2)', variable: 't', from: 0, to: 1, value: 'pi/4' } },
      steps: [{ kind: 'claim', claim: '2/3<=J<=1' }],
    });
    const ev = onBoard(g);
    // The claim copied with no work is not an answer (D99); after a half, it is.
    expect(ev('step1', '2/3<=J<=1')).toMatchObject({ kind: 'skipped' });
    expect(ev('step1', '2/3<=J<=1', ['J<=1'])).toMatchObject({ kind: 'credit' });
    expect(() => build('int_steps', { integrals: { J: { expr: '1/(1+t^2)', variable: 't', from: 0, to: 1 } }, steps: [{ kind: 'claim', claim: 'J<=2/3' }] })).toThrow();
  });
});

describe('int_bounds: positivity and encadrement', () => {
  it('positivity of (1 − x)eˣ on [0, 1] (4sab-int-1 3a): a claim the board judges', () => {
    const g = build('int_bounds', { ask: 'positivity', expr: '(1-x)e^x', from: 0, to: 1 });
    expect(g.cards).toEqual(['sign', 'conclude']);
    expect(onBoard(g)('sign', '(1-x)e^x>=0')).toMatchObject({ kind: 'credit' });
    expect(() => build('int_bounds', { ask: 'positivity', expr: 'x-1', from: 0, to: 2 })).toThrow(/false/);
  });

  it('positivity for every n (4sab-int-3 B3a): checked for every n, the sentence a pick', () => {
    const g = build('int_bounds', {
      ask: 'positivity',
      expr: 'x^n/(1+x)',
      from: 0,
      to: 1,
      param: { name: 'n', whole: { min: 0, max: 12 } },
    });
    expect(g.cards).toEqual(['sign', 'conclude']);
    expect(g.nodes).toEqual([]);
  });

  it('encadrement of F(1) = ∫₀¹ dt/(1 + t²) by 1 − t² and 1 (4sab-int-6 B5b)', () => {
    const args = {
      ask: 'order',
      expr: '1/(1+t^2)',
      variable: 't',
      from: 0,
      to: 1,
      lower: '1-t^2',
      upper: '1',
      lowerPrimitive: 't-t^3/3',
      lowerValue: '2/3',
      upperPrimitive: 't',
      upperValue: '1',
      name: 'K',
      value: 'pi/4',
      claim: '2/3<=K<=1',
    };
    const g = build('int_bounds', args);
    expect(g.cards).toEqual(['lower', 'upper', 'integrate1', 'integrate2', 'bound', 'conclude']);
    const ev = onBoard(g);
    expect(ev('lower', '1/(1+x^2)>=1-x^2')).toMatchObject({ kind: 'credit' });
    expect(ev('integrate1', 'F(1)-F(0)=1-1/3=2/3')).toMatchObject({ kind: 'credit' });
    expect(ev('bound', '2/3<=K<=1', ['1-1/3<=K'])).toMatchObject({ kind: 'credit' });
    expect(() => build('int_bounds', { ...args, lower: '1-t^2/2' })).toThrow(/false/);
    expect(() => build('int_bounds', { ...args, claim: '4/5<=K<=1' })).toThrow(/false/);
  });

  it('encadrement for every n: 0 ≤ Kₙ ≤ 1/(n + 1) (4sab-bac-se-int 1d)', () => {
    const args = {
      ask: 'order',
      expr: 'x^n/(1+x^2)',
      from: 0,
      to: 1,
      lower: '0',
      upper: 'x^n',
      upperPrimitive: 'x^(n+1)/(n+1)',
      upperValue: '1/(n+1)',
      param: { name: 'n', whole: { min: 0, max: 12 } },
    };
    const g = build('int_bounds', args);
    const ev = onBoard(g);
    // With n the bounds of the integrand are checked for every n here; the sentences are picks.
    expect(g.nodes.find(x => x.planCard === 'upper')).toBeUndefined();
    expect(g.nodes.find(x => x.planCard === 'integrate2')).toBeDefined();
    expect(ev('integrate2', 'F(1)-F(0)=1/(n+1)-0=1/(n+1)')).toMatchObject({ kind: 'credit' });
    expect(ev('integrate2', 'F(1)-F(0)=1/n')).not.toMatchObject({ kind: 'credit' });
    expect(() => build('int_bounds', { ...args, upper: 'x^(n+1)' })).toThrow(/false/);
    // The encadrement of Kₙ itself is a pick: pack E claims read terms «free»
    // (a recurrent sequence), not an integral sequence for every n.
    expect(() => build('int_bounds', { ...args, name: 'K', claim: '0<=K<=1/(n+1)' })).toThrow(/sequence line/);
  });
});

describe('int_function: F(x) = ∫ from u(x) to v(x) of f(t) dt', () => {
  it('4sab-int-6 B: F′, F(1), F(√3), φ, G, H', () => {
    const args = {
      integrand: '1/(1+t^2)',
      lower: 0,
      upper: 'x',
      derivative: '1/(1+x^2)',
      values: [
        { at: '1', value: 'pi/4' },
        { at: 'sqrt(3)', value: 'pi/3' },
      ],
      compose: [
        { name: PHI, expr: 'F(x)+F(-x)', derivative: "F'(x)-F'(-x)", goals: ['0'], constant: { at: 0, value: '0' } },
        { name: 'G', expr: 'F(tan(x))', on: { from: '-pi/2', to: 'pi/2' }, derivative: "(1+tan(x)^2)F'(tan(x))", goals: ['1'] },
        { name: 'H', expr: 'F(x)+F(1/x)', on: { from: 0, to: '+inf' }, derivative: "F'(x)-(1/x^2)F'(1/x)", goals: ['0'], constant: { at: 1, value: 'pi/2' } },
      ],
    };
    const g = build('int_function', args);
    expect(g.cards).toEqual(['continuity', 'derivative', 'value1', 'value2', 'compose1', 'compose2', 'compose3', 'conclude']);
    const ev = onBoard(g);
    expect(ev('derivative', "F'(x)=1/(1+x^2)")).toMatchObject({ kind: 'credit' });
    expect(ev('value1', `${PI}/4`)).toMatchObject({ kind: 'credit' });
    expect(ev('compose1', "F'(x)-F'(-x)=1/(1+x^2)-1/(1+x^2)=0")).toMatchObject({ kind: 'credit' });
    expect(ev('compose2', '(1+tan(x)^2)/(1+tan(x)^2)=1')).toMatchObject({ kind: 'credit' });
    expect(ev('compose3', "F'(x)-(1/x^2)F'(1/x)=1/(1+x^2)-1/(x^2+1)=0")).toMatchObject({ kind: 'credit' });
    expect(() => build('int_function', { ...args, derivative: '1/(1-x^2)' })).toThrow(/not F'/);
    expect(() => build('int_function', { ...args, values: [{ at: '1', value: 'pi/3' }] })).toThrow(/not the value/);
    expect(() =>
      build('int_function', { ...args, compose: [{ ...args.compose[2]!, constant: { at: 1, value: 'pi/4' } }] }),
    ).toThrow(/constant is/);
  });

  it('4sab-int-3 A: F(x) = ∫ from 1/x to x of ln t/(1 + t²), F′ = 0, F(1) = 0', () => {
    const g = build('int_function', {
      integrand: 'ln(t)/(1+t^2)',
      lower: '1/x',
      upper: 'x',
      on: { from: 0, to: '+inf' },
      derivative: '0',
      integrandName: PHI,
      given: true,
      values: [{ at: '1', value: '0' }],
    });
    const ev = onBoard(g);
    expect(ev('derivative', `${PHI}(x)+(1/x^2)${PHI}(1/x)=ln(x)/(1+x^2)-ln(x)/(1+x^2)=0`)).toMatchObject({ kind: 'credit' });
    expect(ev('derivative', `${PHI}(x)-(1/x^2)${PHI}(1/x)`)).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('value1', '0')).toMatchObject({ kind: 'credit' });
  });
});

describe('int_value with a parameter (an area A(λ))', () => {
  it('∫₁^λ 1/x² dx = 1 − 1/λ: the value line is in λ', () => {
    const g = build('int_value', {
      expr: '1/x^2',
      from: 1,
      to: LAMBDA,
      param: { name: LAMBDA, on: { from: 1, to: '+inf' } },
      on: { from: 0, to: '+inf' },
      primitive: '-1/x',
      value: `1-1/${LAMBDA}`,
    });
    const ev = onBoard(g);
    expect(ev('primitive', '-1/x+3')).toMatchObject({ kind: 'credit' });
    expect(ev('value', `F(${LAMBDA})-F(1)=-1/${LAMBDA}+1=1-1/${LAMBDA}`)).toMatchObject({ kind: 'credit' });
    expect(ev('value', `1+1/${LAMBDA}`)).toMatchObject({ kind: 'expr_wrong' });
    expect(notationOf(g.nodes.find(x => x.id === 'value'))).toMatchObject({ realLetters: [LAMBDA] });
  });
});

// ---------------------------------------------------------------------------
// Integral sequences Iₙ (pack E's templates with the new `integral` kind).

describe('integral sequences Iₙ (sequences.ts kind integral)', () => {
  const I3 = { I: { integral: 'x^n/(1+x)', from: 0, to: 1, exact: { '0': 'ln(2)' } } };

  it('is built only when an exact term is the integral', () => {
    expect(() => build('seq_lines', { sequences: I3, cards: ['step1'], steps: [{ card: 'step1', kind: 'value', ref: 'I(0)' }] })).not.toThrow();
    expect(() =>
      build('seq_lines', {
        sequences: { I: { integral: 'x^n/(1+x)', from: 0, to: 1, exact: { '0': 'ln(3)' } } },
        cards: ['step1'],
        steps: [{ card: 'step1', kind: 'value', ref: 'I(0)' }],
      }),
    ).toThrow(/the integral is/);
  });

  it('4sab-int-3 B: I₀, Iₙ + Iₙ₊₁ = 1/(n + 1), I₁, lim Iₙ = 0, lim n·Iₙ = 1/2', () => {
    const g = build('seq_lines', {
      sequences: I3,
      cards: ['step1', 'step2', 'step3', 'step4', 'step5'],
      steps: [
        { card: 'step1', kind: 'value', ref: 'I(0)' },
        { card: 'step2', kind: 'line', ref: 'I(n)+I(n+1)', goals: ['1/(n+1)'] },
        { card: 'step3', kind: 'value', ref: 'I(1)' },
        { card: 'step4', kind: 'limit', target: 'I(n)', value: '0' },
        { card: 'step5', kind: 'limit', target: 'n*I(n)', value: '1/2' },
      ],
    });
    const ev = onBoard(g);
    expect(ev('step1', 'I(0)=ln(2)')).toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'I(n)+I(n+1)=1/(n+1)')).toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'I(n)+I(n+1)=1/n')).not.toMatchObject({ kind: 'credit' });
    expect(ev('step3', 'I(1)=1-I(0)=1-ln(2)')).toMatchObject({ kind: 'credit' });
    expect(ev('step3', 'I(1)=1+ln(2)')).not.toMatchObject({ kind: 'credit' });
    expect(ev('step4', 'lim(n→+∞)I(n)=0')).toMatchObject({ kind: 'credit' });
    expect(ev('step5', 'lim(n→+∞)n*I(n)=1/2')).toMatchObject({ kind: 'credit' });
    expect(ev('step5', 'lim(n→+∞)n*I(n)=1')).not.toMatchObject({ kind: 'credit' });
    // The chips Iₙ, Iₙ₊₁.
    expect(notationOf(g.nodes.find(n => n.planCard === 'step2'))?.terms).toEqual(
      expect.arrayContaining(['I(n)', 'I(n+1)']),
    );
  });

  it('4sab-int-4 B: Iₙ = ∫₁^e x(ln x)ⁿ, Iₙ₊₁ = e²/2 − ((n + 1)/2) Iₙ', () => {
    const g = build('seq_lines', {
      sequences: { I: { integral: 'x*ln(x)^n', from: 1, to: 'e', exact: { '0': '(e^2-1)/2' } } },
      cards: ['step1', 'step2'],
      steps: [
        { card: 'step1', kind: 'value', ref: 'I(0)' },
        { card: 'step2', kind: 'line', ref: 'I(n+1)', goals: ['e^2/2-((n+1)/2)I(n)'] },
      ],
    });
    const ev = onBoard(g);
    expect(ev('step1', 'I(0)=(e^2-1)/2')).toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'I(n+1)=e^2/2-((n+1)/2)I(n)')).toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'I(n+1)=e^2/2-(n/2)I(n)')).not.toMatchObject({ kind: 'credit' });
  });

  it('4sab-int-4 B2b, B4b, B4c: I₁, I₂, lim Iₙ = 0, lim n·Iₙ = e² (probes far along n)', () => {
    const g = build('seq_lines', {
      sequences: { I: { integral: 'x*ln(x)^n', from: 1, to: 'e', exact: { '0': '(e^2-1)/2' } } },
      cards: ['step1', 'step2', 'step3', 'step4'],
      steps: [
        { card: 'step1', kind: 'value', ref: 'I(1)' },
        { card: 'step2', kind: 'value', ref: 'I(2)' },
        { card: 'step3', kind: 'limit', target: 'I(n)', value: '0' },
        { card: 'step4', kind: 'limit', target: 'n*I(n)', value: 'e^2' },
      ],
    });
    const ev = onBoard(g);
    expect(ev('step1', 'I(1)=e^2/2-(1/2)I(0)=(e^2+1)/4')).toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'I(2)=e^2/2-I(1)=(e^2-1)/4')).toMatchObject({ kind: 'credit' });
    expect(ev('step2', 'I(2)=(e^2+1)/4')).not.toMatchObject({ kind: 'credit' });
    expect(ev('step3', 'lim(n→+∞)I(n)=0')).toMatchObject({ kind: 'credit' });
    expect(ev('step4', 'lim(n→+∞)n*I(n)=e^2')).toMatchObject({ kind: 'credit' });
    expect(ev('step4', 'lim(n→+∞)n*I(n)=e^2/2')).not.toMatchObject({ kind: 'credit' });
  });
});
