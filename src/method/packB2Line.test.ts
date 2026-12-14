/**
 * Pack B2-line (docs/content/PACK_B2_PLAN.md, D_BATCH4.md session 6):
 * `tpl.numbers` (pack A's leftover), played through the board's own judge.
 */
import { EngineError } from '../engine/rational';
import { evaluateLog, sameOnLogScale } from '../engine/logScale';
import { parseExpression } from '../engine/expression';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { inRadicalForm, percentValue, scientificParts } from './templatesNumbers';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

/** His lines on one card, played in order: the outcome of each. */
function play(g: Graph, card: string, lines: string[]) {
  const table = mutationsFor(g);
  const accepted: string[] = [];
  return lines.map(raw => {
    const o = evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
    if (o.kind === 'support' || o.kind === 'credit') {
      accepted.push(raw);
    }
    return o;
  });
}
const kinds = (g: Graph, card: string, lines: string[]) => play(g, card, lines).map(o => o.kind);
const ast = (t: string, v: string[] = []) => {
  const p = parseExpression(t, { variables: v });
  if (!p.ok) throw new Error(t);
  return p.ast;
};

describe('the log scale', () => {
  it('compares powers far beyond a float', () => {
    const scope = { a: Math.sqrt(5) + 2, b: Math.sqrt(5) - 2 };
    const big = evaluateLog(ast('a^2026*b^2025', ['a', 'b']), scope);
    expect(sameOnLogScale(big, evaluateLog(ast('sqrt(5)+2'), {}))).toBe('yes');
    expect(sameOnLogScale(big, evaluateLog(ast('sqrt(5)-2'), {}))).toBe('no');
    expect(sameOnLogScale(evaluateLog(ast('5-5'), {}), evaluateLog(ast('0'), {}))).toBe('yes');
    expect(sameOnLogScale(evaluateLog(ast('sqrt(5)^2-5'), {}), evaluateLog(ast('0'), {}))).toBe('yes');
    expect(sameOnLogScale(evaluateLog(ast('(-2)^3'), {}), evaluateLog(ast('-8'), {}))).toBe('yes');
  });
});

describe('num_power (1s-num2-3 1.b: A = a²⁰²⁶ × b²⁰²⁵)', () => {
  const g = build('num_power', {
    ref: 'a^2026*b^2025',
    constants: { a: 'sqrt(5)+2', b: 'sqrt(5)-2' },
    target: 'sqrt(5)+2',
    label: 'A',
    knownWrong: [{ expr: '1', id: 'n23_power_one' }],
  });
  it('reads the rules as steps and finishes on √5 + 2', () => {
    expect(
      kinds(g, 'compute', [
        'a^2026*b^2025=a^2025*b^2025*a',
        '(a*b)^2025*a=1^2025*a',
        'a=sqrt(5)+2',
      ]),
    ).toEqual(['support', 'support', 'credit']);
  });
  it('refuses a wrong rule', () => {
    const [o] = play(g, 'compute', ['a^2026*b^2025=(a*b)^4051']);
    expect(o!.kind).not.toMatch(/^(support|credit)$/);
    expect(play(g, 'compute', ['a^2026*b^2025=1'])[0]!.kind).not.toMatch(/^(support|credit)$/);
  });
  it('B = a⁻⁶ × b⁻⁵ = b, small exponents too', () => {
    const h = build('num_power', {
      ref: 'a^(-6)*b^(-5)', constants: { a: 'sqrt(5)+2', b: 'sqrt(5)-2' }, target: 'sqrt(5)-2', label: 'B',
    });
    expect(kinds(h, 'compute', ['(a*b)^(-5)*a^(-1)=1/a', 'b=sqrt(5)-2'])).toEqual(['support', 'credit']);
  });
  it('refuses content whose target is not the value', () => {
    expect(() => build('num_power', { ref: '2^10', target: '1000' })).toThrow(EngineError);
  });
  it('more values of the same question on cards compute2 and compute3 (1.c, 3.c)', () => {
    const ab = { a: 'sqrt(5)+2', b: 'sqrt(5)-2' };
    const c = build('num_power', {
      ref: 'a+b', target: '2*sqrt(5)', label: 'a + b', constants: ab,
      more: [
        { ref: 'a^2+b^2', target: '18', label: 'a^2 + b^2', knownWrong: [{ expr: '(a+b)^2', id: 'n23_sq_of_sum' }] },
        { ref: '1/a+1/b', target: '2*sqrt(5)', label: '\\frac{1}{a} + \\frac{1}{b}' },
      ],
    });
    expect(c.cards).toEqual(['idea', 'compute', 'compute2', 'compute3', 'conclude']);
    expect(kinds(c, 'compute', ['a+b=sqrt(5)+2+sqrt(5)-2', 'sqrt(5)+2+sqrt(5)-2=2*sqrt(5)'])).toEqual(['support', 'credit']);
    expect(kinds(c, 'compute2', ['a^2+b^2=(a+b)^2-2*a*b', '(2*sqrt(5))^2-2*1=18'])).toEqual(['support', 'credit']);
    expect(play(c, 'compute2', ['a^2+b^2=(a+b)^2'])[0]!.kind).not.toMatch(/^(support|credit)$/);
    expect(kinds(c, 'compute3', ['1/a+1/b=b+a', 'b+a=2*sqrt(5)'])).toEqual(['support', 'credit']);
    const q3c = build('num_power', { ref: 'a/b+b/a', target: '18', constants: ab });
    expect(q3c.cards).toEqual(['idea', 'compute', 'conclude']);
    expect(kinds(q3c, 'compute', ['a/b+b/a=a^2+b^2', 'a^2+b^2=18'])).toEqual(['support', 'credit']);
  });
});

describe('num_radical (1s-num2-1 2a, 2b)', () => {
  it('√75 − 2√12 + √27 = 4√3, finished only in the simplest form', () => {
    const g = build('num_radical', { ref: 'sqrt(75)-2*sqrt(12)+sqrt(27)', target: '4*sqrt(3)' });
    expect(kinds(g, 'compute', ['sqrt(75)-2*sqrt(12)+sqrt(27)=5*sqrt(3)-4*sqrt(3)+3*sqrt(3)', '4*sqrt(3)'])).toEqual(['support', 'credit']);
  });
  it('checks the content form', () => {
    expect(inRadicalForm(ast('4*sqrt(3)'), 'simplest')).toBe(true);
    expect(inRadicalForm(ast('2*sqrt(12)'), 'simplest')).toBe(false);
    expect(inRadicalForm(ast('3/(sqrt(2)+1)'), 'rationalised')).toBe(false);
    expect(inRadicalForm(ast('(sqrt(3)+1)/2'), 'rationalised')).toBe(true);
    expect(() => build('num_radical', { ref: 'sqrt(48)', target: '2*sqrt(12)' })).toThrow(/simplest/);
    expect(() =>
      build('num_radical', { ref: '2/(sqrt(3)-1)', target: '2/(sqrt(3)-1)', form: 'rationalised' }),
    ).toThrow(/rationalised/);
    expect(() => build('num_radical', { ref: '2/(sqrt(3)-1)', target: 'sqrt(3)+1', form: 'rationalised' })).not.toThrow();
  });
});

describe('num_sci (1s-num2-1 1b)', () => {
  it('reads a × 10ⁿ', () => {
    expect(scientificParts(ast('1.8*10^6'))).toEqual({ a: 1.8, n: 6 });
    expect(scientificParts(ast('3.2*10^(-4)'))).toEqual({ a: 3.2, n: -4 });
    expect(scientificParts(ast('18*10^5'))).toBeNull();
  });
  const g = build('num_sci', { ref: '0.0006*3*10^9', target: '1.8*10^6', label: 'B', order: true });
  it('a right value not yet in the form is a step; the form finishes', () => {
    expect(kinds(g, 'compute', ['0.0006*3*10^9=18*10^5', '1.8*10^6'])).toEqual(['support', 'credit']);
  });
  it('the order of magnitude is its own card', () => {
    expect(g.cards).toContain('approx');
    expect(kinds(g, 'approx', ['2*10^6'])).toEqual(['credit']);
    expect(kinds(g, 'approx', ['2000000', '2*10^6'])).toEqual(['support', 'credit']);
    expect(play(g, 'approx', ['1.8*10^6'])[0]!.kind).not.toMatch(/^(support|credit)$/);
    expect(() => build('num_sci', { ref: '18*10^5', target: '18*10^5' })).toThrow(/not a × 10/);
  });
});

describe('num_percent', () => {
  it('computes exactly', () => {
    expect(percentValue('of', [240, 1], [15, 1])).toEqual([36, 1]);
    expect(percentValue('increase', [80, 1], [25, 2])).toEqual([90, 1]);
    expect(percentValue('decrease', [50, 1], [20, 1])).toEqual([40, 1]);
  });
  it('a price raised by 12,5 %: the coefficient, and the slips', () => {
    const g = build('num_percent', { kind: 'increase', base: 80, rate: '12,5', label: 'P' });
    expect(kinds(g, 'compute', ['80*(1+12.5/100)=80*1.125', '90'])).toEqual(['support', 'credit']);
    const [o] = play(g, 'compute', ['80+12.5']);
    expect(o!.kind).not.toMatch(/^(support|credit)$/);
  });
});

describe('num_bounds (1s-num2-3 2.b: from 2,236 < √5 < 2,237)', () => {
  const g = build('num_bounds', {
    given: { of: 'sqrt(5)', from: '2,236', to: '2,237' },
    constants: { a: 'sqrt(5)+2', b: 'sqrt(5)-2' },
    claims: ['0.236<b<0.237', { claim: '17.944<a^2<17.948', via: '9+4*sqrt(5)' }],
  });
  it('a deduction from the given encadrement is accepted and finishes', () => {
    expect(kinds(g, 'compare', ['2.236-2<sqrt(5)-2<2.237-2', '0.236<b<0.237'])).toEqual(['support', 'credit']);
    expect(
      kinds(g, 'compare2', ['a^2=9+4*sqrt(5)', '8.944<4*sqrt(5)<8.948', '17.944<a^2<17.948']).slice(1),
    ).toEqual(['support', 'credit']);
  });
  it('a slip on a bound is refused even when the true √5 satisfies it', () => {
    // 2,2361 − 2 < √5 − 2: true for √5 = 2,23606…, false for √5 = 2,2360…
    expect(play(g, 'compare', ['2.2361-2<sqrt(5)-2'])[0]!.kind).not.toMatch(/^(support|credit)$/);
    expect(play(g, 'compare2', ['8.9<4*sqrt(5)<8.948'])[0]!.kind).toBe('support');
    // A tighter true claim is a step, never the end.
    expect(kinds(g, 'compare2', ['a^2=9+4*sqrt(5)', '17.944<a^2<17.945'])).toEqual(['support', 'support']);
  });
  it('refuses content that is not the deduced encadrement', () => {
    expect(() =>
      build('num_bounds', { given: { of: 'sqrt(5)', from: '2,236', to: '2,237' }, constants: { b: 'sqrt(5)-2' }, claim: '0.2<b<0.3' }),
    ).toThrow(/deduced/);
    expect(() =>
      build('num_bounds', { given: { of: 'sqrt(5)', from: '2,236', to: '2,237' }, constants: { b: 'sqrt(5)-2' }, claim: '0.2361<b<0.237' }),
    ).toThrow(/not true/);
    expect(() =>
      build('num_bounds', { given: { of: 'sqrt(5)', from: '2,3', to: '2,4' }, constants: { b: 'sqrt(5)-2' }, claim: '0.3<b<0.4' }),
    ).toThrow(/between/);
  });
});

// ---------------------------------------------------------------------------
// tpl.absolute_value (B2.3)

describe('the absolute value engine', () => {
  const { absSolution, affineOf, setText, distanceReading } = jest.requireActual('../engine/absValue');
  it('reads ax + b and the distance', () => {
    expect(affineOf('2x-3')).toEqual({ a: [2, 1], b: [-3, 1] });
    expect(affineOf('x^2')).toBeNull();
    expect(distanceReading([2, 1], [-3, 1], [5, 1])).toEqual({ centre: [3, 2], radius: [5, 2] });
  });
  it('writes the sets as the books do', () => {
    const S = (a: number, b: number, rel: string, k: number) => setText(absSolution([a, 1], [b, 1], rel, [k, 1]));
    expect(S(1, -1, '≤', 3)).toBe('S=[-2;4]');
    expect(S(2, -3, '=', 5)).toBe('S={-1;4}');
    expect(S(1, 1, '>', 2)).toBe('S=]-∞;-3[∪]1;+∞[');
    expect(S(1, 0, '<', -1)).toBe('S=∅');
    expect(S(1, 0, '≥', 0)).toBe('S=ℝ');
    expect(S(2, -5, '≤', 3)).toBe('S=[1;4]');
  });
});

describe('abs_number (1s-num2-1 4: F = |√3 − 2| + |1 − √3|)', () => {
  const g = build('abs_number', {
    ref: 'abs(sqrt(3)-2)+abs(1-sqrt(3))',
    target: '1',
    label: 'F',
    signs: [{ of: 'sqrt(3)-2', sign: '-' }, { of: '1-sqrt(3)', sign: '-' }],
  });
  it('the bars go by the sign; the bars dropped as they are is the named slip', () => {
    expect(kinds(g, 'compute', ['abs(sqrt(3)-2)+abs(1-sqrt(3))=2-sqrt(3)+sqrt(3)-1', '1'])).toEqual(['support', 'credit']);
    // Written as a link of a chain, the wrong side is shown; written alone, the slip is named.
    expect(play(g, 'compute', ['abs(sqrt(3)-2)+abs(1-sqrt(3))=sqrt(3)-2+1-sqrt(3)'])[0]).toMatchObject({ kind: 'mismatch' });
    expect(play(g, 'compute', ['sqrt(3)-2+1-sqrt(3)'])[0]).toMatchObject({ kind: 'mutation' });
  });
  it('checks the sign claims and the final form', () => {
    expect(() => build('abs_number', { ref: 'abs(sqrt(3)-2)', target: '2-sqrt(3)', signs: [{ of: 'sqrt(3)-2', sign: '+' }] })).toThrow(/sign/);
    expect(() => build('abs_number', { ref: 'abs(sqrt(3)-2)', target: 'abs(2-sqrt(3))' })).toThrow(/bars/);
  });
});

describe('abs_on (1s-num2-1 6c: |x − 2| on [1 ; 7/4])', () => {
  const g = build('abs_on', {
    expr: 'abs(x-2)',
    target: '2-x',
    on: { from: 1, to: '7/4', fromOpen: false, toOpen: false },
    bounds: { lower: '1/4', upper: '1' },
  });
  it('writes it without bars on the interval, the sign kept is the slip', () => {
    expect(kinds(g, 'compute', ['abs(x-2)=-(x-2)', '2-x'])).toEqual(['support', 'credit']);
    expect(play(g, 'compute', ['abs(x-2)=x-2'])[0]).toMatchObject({ kind: 'mismatch' });
    expect(play(g, 'compute', ['x-2'])[0]).toMatchObject({ kind: 'mutation' });
  });
  it('then its encadrement, one half per card', () => {
    expect(g.cards).toEqual(['sign', 'compute', 'compare', 'bound', 'conclude']);
    expect(kinds(g, 'compare', ['abs(x-2)=2-x<=2-1', 'abs(x-2)<=1'])).toContain('credit');
  });
  it('refuses a form that is not the value on the interval', () => {
    expect(() => build('abs_on', { expr: 'abs(x-2)', target: 'x-2', on: { from: 1, to: 2 } })).toThrow(EngineError);
  });
});

describe('abs_solve (1s-num2-2 4a, 2s-t1-ch01-2 3a)', () => {
  it('|x − 1| ≤ 3: the engine writes the set; the chain is read by ⇔', () => {
    const g = build('abs_solve', { abs: 'x-1', rel: '<=', k: 3, centre: 1, radius: 3 });
    expect(g.cards).toEqual(['distance', 'solve', 'conclude']);
    const goals = (g.nodes[0]!.relation as { goals: readonly string[] }).goals;
    expect(goals).toEqual(['S=[-2;4]', '-2<=x<=4']);
    expect(kinds(g, 'solve', ['abs(x-1)<=3⇔-3<=x-1<=3', '-3<=x-1<=3⇔-2<=x<=4'])).toEqual(['support', 'credit']);
    expect(play(g, 'solve', ['abs(x-1)<=3⇔x-1<=3'])[0]!.kind).not.toMatch(/^(support|credit)$/);
  });
  it('|2x − 3| = 5 and |x + 1| > 2', () => {
    expect((build('abs_solve', { abs: '2x-3', rel: '=', k: 5 }).nodes[0]!.relation as { goals: readonly string[] }).goals[0]).toBe('S={-1;4}');
    const g = build('abs_solve', { abs: 'x+1', rel: '>', k: 2 });
    expect(kinds(g, 'solve', ['abs(x+1)>2⇔x+1<-2∨x+1>2', 'x+1<-2∨x+1>2⇔x<-3∨x>1'])).toEqual(['support', 'credit']);
  });
  it('checks the distance reading', () => {
    expect(() => build('abs_solve', { abs: 'x-1', rel: '<=', k: 3, centre: -1 })).toThrow(/centre 1, radius 3/);
  });
  it('|A| = |B| takes the content goals, checked', () => {
    expect(() => build('abs_solve', { abs: 'x-1', other: '2x+1', goals: ['S={-2;0}'] })).not.toThrow();
    expect(() => build('abs_solve', { abs: 'x-1', other: '2x+1', goals: ['S={2;0}'] })).toThrow(EngineError);
  });
});

describe('abs_cases (|x − 1| + |x − 3| = 4)', () => {
  const args = {
    start: 'abs(x-1)+abs(x-3)=4',
    cases: [
      { on: { from: '-inf', to: 1, toOpen: true }, goals: ['x=0'] },
      { on: { from: 1, to: 3, fromOpen: false, toOpen: true }, goals: ['S=∅'] },
      { on: { from: 3, to: '+inf', fromOpen: false }, goals: ['x=4'] },
    ],
    goals: ['S={0;4}'],
  };
  it('one chain per case, then the union', () => {
    const g = build('abs_cases', args);
    expect(g.cards).toEqual(['cases', 'case1', 'case2', 'case3', 'union', 'conclude']);
    expect(kinds(g, 'case1', ['abs(x-1)+abs(x-3)=4⇔1-x+3-x=4', '1-x+3-x=4⇔x=0'])).toEqual(['support', 'credit']);
  });
  it('checks the cases', () => {
    const bad = { ...args, cases: [args.cases[0], { on: { from: 1, to: '+inf', fromOpen: false }, goals: ['x=4'] }] };
    expect(() => build('abs_cases', bad)).toThrow(/changes sign/);
    const gap = { ...args, cases: [args.cases[0], { ...args.cases[1], on: { from: 1, to: 3, fromOpen: true, toOpen: true } }, args.cases[2]] };
    expect(() => build('abs_cases', gap)).toThrow(/end to end/);
  });
});
