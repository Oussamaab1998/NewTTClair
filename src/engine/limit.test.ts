/**
 * The limit engine (docs/LIM_RELATION_LINES_PLAN.md § 2.1): every limit line
 * of docs/exercises/BAC-M-LN-EX1.md and BAC-M-EXP-EX1.md, ex4's A2, the
 * plan's probe, the known limits, the ∞-table, and wrong values that must
 * come out wrong. Nothing is trusted from the docs: each value is computed.
 */
import { parseExpression, type Node } from './expression';
import {
  checkLimit,
  evaluateExtended,
  formAt,
  formsAt,
  limitAt,
  limitByNumbers,
  limitByRules,
  limitOf,
  needsWork,
  sameNear,
  type ExtValue,
  type LimitAt,
  type LimitPoint,
  type LimitResult,
  type Side,
} from './limit';

const P = (s: string): Node => {
  const r = parseExpression(s);
  if (!r.ok) {
    throw new Error(`parse ${s}: ${r.error.code}`);
  }
  return r.ast;
};
const at = (point: LimitPoint, side?: Side): LimitAt =>
  side ? { point, side } : { point };

type Expected = '+inf' | '-inf' | 'none' | number;
type By = 'rules' | 'numbers';
type Row = [expr: string, point: LimitPoint, side: Side | null, expected: Expected, by: By];

function expectLimit(r: LimitResult, e: Expected, by: By): void {
  if (e === 'none') {
    expect(r).toMatchObject({ kind: 'none', by });
  } else if (e === '+inf' || e === '-inf') {
    expect(r).toMatchObject({ kind: 'infinity', sign: e === '+inf' ? 1 : -1, by });
  } else {
    expect(r.kind).toBe('value');
    if (r.kind === 'value') {
      expect(r.by).toBe(by);
      expect(Math.abs(r.value - e)).toBeLessThanOrEqual(r.err + 1e-9);
      expect(r.err).toBeLessThanOrEqual(1e-4);
    }
  }
}

function runTable(rows: Row[]): void {
  it.each(rows)('lim %s at %s%s = %s (%s)', (expr, point, side, expected, by) => {
    expectLimit(limitOf(P(expr), at(point, side ?? undefined)), expected, by);
  });
}

describe('BAC-M-LN-EX1: every limit line', () => {
  runTable([
    // φ(x) = ln x − x + 1
    ['ln(x)-x+1', 0, '+', '-inf', 'rules'],
    ['ln(x)-x+1', '+inf', null, '-inf', 'numbers'], // « +∞ − ∞ »
    ['x(ln(x)/x-1+1/x)', '+inf', null, '-inf', 'rules'], // ln x / x → 0 (leaf)
    ['(ln(x)-x+1)/(x-1)', 1, null, 0, 'numbers'], // « 0/0 »
    ['ln(x)/(x-1)-1', 1, null, 0, 'rules'], // ln x / (x − 1) → 1 (leaf)
    // f(x) = x − 1 + (1 + ln x)/x
    ['x-1+(1+ln(x))/x', 0, '+', '-inf', 'rules'],
    ['x-1+(1+ln(x))/x', '+inf', null, '+inf', 'numbers'],
    ['x-1+1/x+ln(x)/x', '+inf', null, '+inf', 'rules'],
    ['1/x+ln(x)/x', '+inf', null, 0, 'rules'],
    ['x-1+(1+ln(x))/x-(x-1)', '+inf', null, 0, 'numbers'], // f(x) − (x − 1)
  ]);

  it('ln x/(x − 1) − 1 at 1 is exactly 0, with the known limit named', () => {
    expect(limitByRules(P('ln(x)/(x-1)-1'), at(1))).toMatchObject({
      kind: 'value',
      exact: [0, 1],
      known: ['ln_rate'],
    });
  });
});

describe('BAC-M-EXP-EX1 and ex4 A2: every limit line', () => {
  runTable([
    // g(x) = eˣ − x − 1
    ['e^x-x-1', '-inf', null, '+inf', 'rules'],
    ['e^x-x-1', '+inf', null, '+inf', 'numbers'], // « +∞ − ∞ »
    ['x(e^x/x-1-1/x)', '+inf', null, '+inf', 'rules'], // eˣ/x → +∞ (leaf)
    // f(x) = (eˣ + 1)/(eˣ − 1) − x
    ['(e^x+1)/(e^x-1)-x', 0, '-', '-inf', 'rules'], // 2/0⁻
    ['(e^x+1)/(e^x-1)-x', 0, '+', '+inf', 'rules'], // 2/0⁺
    ['(e^x+1)/(e^x-1)-x', 0, null, 'none', 'rules'],
    ['(e^x+1)/(e^x-1)-x', '+inf', null, '-inf', 'numbers'], // « ∞/∞ » inside
    ['1-x+2/(e^x-1)', '+inf', null, '-inf', 'rules'],
    ['(1+e^(-x))/(1-e^(-x))-x', '+inf', null, '-inf', 'rules'], // the other road
    ['(e^x+1)/(e^x-1)-x', '-inf', null, '+inf', 'rules'],
    ['1-x+2/(e^x-1)', '-inf', null, '+inf', 'rules'],
    ['2/(e^x-1)', '+inf', null, 0, 'rules'],
    ['(e^x+1)/(e^x-1)-x-(1-x)', '+inf', null, 0, 'numbers'], // f(x) − (−x + 1)
    ['2e^x/(e^x-1)', '-inf', null, 0, 'rules'],
    ['2+2/(e^x-1)', '-inf', null, 0, 'rules'],
    ['(e^x+1)/(e^x-1)-x-(-x-1)', '-inf', null, 0, 'numbers'], // f(x) − (−x − 1)
    // ex4 A2
    ['e^x/(1+e^(2x))', '+inf', null, 0, 'numbers'], // overflows past x ≈ 355
    ['e^(-x)/(e^(-2x)+1)', '+inf', null, 0, 'rules'],
    ['e^(-x)/(1+e^(-2x))', '+inf', null, 0, 'rules'],
  ]);

  it('knows the side of each 0 (asymptote positions)', () => {
    expect(limitByRules(P('2/(e^x-1)'), at('+inf'))).toMatchObject({ zeroSide: '+' });
    expect(limitByRules(P('2e^x/(e^x-1)'), at('-inf'))).toMatchObject({ zeroSide: '-' });
  });
});

describe('the plan probe (§ 2.1)', () => {
  runTable([
    ['sqrt(x^2+x)-x', '+inf', null, 0.5, 'numbers'],
    ['(e^x-1)/x', 0, null, 1, 'rules'],
    ['(e^x-1)/x', 0, '-', 1, 'rules'],
    ['1/(x-1)', 1, '+', '+inf', 'rules'],
    ['1/(x-1)', 1, '-', '-inf', 'rules'],
    ['1/(x-1)', 1, null, 'none', 'rules'],
    ['1/ln(x)', '+inf', null, 0, 'rules'],
    ['x*sin(1/x)', 0, '+', 0, 'rules'], // 0 × bounded
    ['(1-cos(x))/x^2', 0, null, 0.5, 'rules'],
    ['ln(x)^5/x', '+inf', null, 0, 'rules'],
    ['x e^(-x)', '+inf', null, 0, 'rules'],
    ['x^10 e^(-x)', '+inf', null, 0, 'rules'],
    ['e^x/x^5', '+inf', null, '+inf', 'rules'],
    ['x-sqrt(x)', '+inf', null, '+inf', 'numbers'],
    ['x(e^(1/x)-1)', '+inf', null, 1, 'numbers'],
    ['(sqrt(x+1)-1)/x', 0, null, 0.5, 'numbers'],
    ['ln(1+x)/x', 0, null, 1, 'rules'],
    ['sin(x)/x', 0, null, 1, 'rules'],
    ['(x^3-8)/(x-2)', 2, null, 12, 'numbers'],
    ['e^(1/x)', 0, '-', 0, 'rules'],
    ['e^(1/x)', 0, '+', '+inf', 'rules'],
    ['e^(1/x)', 0, null, 'none', 'rules'],
    ['x ln(x)', 0, '+', 0, 'rules'],
    ['sin(x)', '+inf', null, 'none', 'rules'],
    ['1/x', 0, null, 'none', 'rules'],
    ['x e^x', '-inf', null, 0, 'rules'],
    ['e^x-x^3', '+inf', null, '+inf', 'numbers'], // the noise cut must not misfire
    ['x/abs(x)', 0, null, 'none', 'numbers'],
    ['(1+1/x)^x', '+inf', null, Math.E, 'numbers'],
    ['x/x', 0, null, 1, 'numbers'],
  ]);

  it('(ln x)⁵/x: the numbers never claim a wrong value', () => {
    // The plan's first estimate claimed 0.11 ± 0.17. The tail is too slow.
    const n = limitByNumbers(P('ln(x)^5/x'), at('+inf'));
    expect(n.kind).not.toBe('diverges');
    if (n.kind === 'converges') {
      expect(Math.abs(n.value)).toBeLessThanOrEqual(n.err);
    }
    expect(n.kind).toBe('unclear');
  });

  it('a slow forme indéterminée the rules cannot open is unknown, never a guess', () => {
    for (const expr of ['(ln(x)^5+1)/x', 'ln(x)^5/(x+1)']) {
      expect(limitOf(P(expr), at('+inf'))).toEqual({
        kind: 'unknown',
        form: 'inf/inf',
        reason: 'indeterminate',
      });
      expect(checkLimit(P(expr), at('+inf'), P('0')).verdict).toBe('unknown');
    }
  });

  it('the numbers alone: unclear where the rules decide, never a wrong value', () => {
    const cases: [string, LimitAt, number][] = [
      ['1/ln(x)', at('+inf'), 0],
      ['x*sin(1/x)', at(0, '+'), 0],
      ['(1-cos(x))/x^2', at(0), 0.5],
      ['x ln(x)', at(0, '+'), 0],
    ];
    for (const [expr, point, truth] of cases) {
      const n = limitByNumbers(P(expr), point);
      expect(n.kind === 'unclear' || n.kind === 'converges').toBe(true);
      if (n.kind === 'converges') {
        expect(Math.abs(n.value - truth)).toBeLessThanOrEqual(n.err);
      }
    }
    expect(limitByNumbers(P('1/ln(x)'), at('+inf')).kind).toBe('unclear');
    expect(limitByNumbers(P('sin(x)'), at('+inf')).kind).toBe('unclear');
  });

  it('the overflow guard keeps the run before e^{2x} overflows', () => {
    const n = limitByNumbers(P('e^x/(1+e^(2x))'), at('+inf'));
    expect(n.kind).toBe('converges');
    if (n.kind === 'converges') {
      expect(Math.abs(n.value)).toBeLessThanOrEqual(n.err);
      expect(n.err).toBeLessThan(1e-10);
    }
    // eˣ − x − 1 overflows to +Infinity after a positive increasing run.
    expect(limitByNumbers(P('e^x-x-1'), at('+inf'))).toEqual({ kind: 'diverges', sign: 1 });
  });

  it('an exponential that overflows early is read again on a finer grid (ex4 A2 similar: e²ˣ/(1 + e⁴ˣ))', () => {
    // e^(4x) overflows past x ≈ 177: five coarse points only, then 16 a decade.
    for (const [expr, value] of [
      ['e^(2x)/(1+e^(4x))', 0],
      ['2e^(2x)/(1+e^(4x))', 0],
      ['e^(4x)/(1+e^(4x))', 1],
      ['(e^(4x)+1)/(e^(4x)-1)', 1],
    ] as const) {
      const r = limitOf(P(expr), at('+inf'));
      expect([expr, r.kind]).toEqual([expr, 'value']);
      if (r.kind === 'value') {
        expect(Math.abs(r.value - value)).toBeLessThanOrEqual(r.err + 1e-12);
      }
      expect(checkLimit(P(expr), at('+inf'), P(String(value))).verdict).toBe('yes');
      expect(checkLimit(P(expr), at('+inf'), P('1/2')).verdict).toBe('no');
    }
    expect(limitOf(P('e^(5x)-e^(4x)'), at('+inf'))).toMatchObject({ kind: 'infinity', sign: 1 });
    expect(limitOf(P('e^(2x)-e^(4x)'), at('+inf'))).toMatchObject({ kind: 'infinity', sign: -1 });
    // Never a guess on an oscillation.
    expect(limitOf(P('e^(4x)*sin(x)'), at('+inf')).kind).toBe('unknown');
  });

  it('the numbers give an exact candidate, not an exact value', () => {
    const r = limitOf(P('sqrt(x^2+x)-x'), at('+inf'));
    expect(r).toMatchObject({ kind: 'value', by: 'numbers', exact: null, candidate: [1, 2] });
  });
});

describe('the known limits are leaves of the rules', () => {
  const rows: [string, LimitAt, Expected, string][] = [
    ['ln(x)/x', at('+inf'), 0, 'power_vs_ln'],
    ['ln(x)/x^2', at('+inf'), 0, 'power_vs_ln'],
    ['ln(x)/x^3', at('+inf'), 0, 'power_vs_ln'],
    ['ln(x)/sqrt(x)', at('+inf'), 0, 'power_vs_ln'],
    ['ln(x)/(x-1)', at(1), 1, 'ln_rate'],
    ['e^x/x', at('+inf'), '+inf', 'exp_vs_power'],
    ['e^x/x^3', at('+inf'), '+inf', 'exp_vs_power'],
    ['exp(x)/x', at('+inf'), '+inf', 'exp_vs_power'],
    ['x ln(x)', at(0, '+'), 0, 'power_ln_at_0'],
    ['x^2 ln(x)', at(0, '+'), 0, 'power_ln_at_0'],
    ['(e^x-1)/x', at(0), 1, 'exp_rate'],
    ['x e^x', at('-inf'), 0, 'exp_vs_power'],
    ['x^3 e^x', at('-inf'), 0, 'exp_vs_power'],
    ['ln(1+x)/x', at(0), 1, 'ln_rate'],
    ['x^2 e^(-x)', at('+inf'), 0, 'exp_vs_power'],
    ['x^5 e^(-x)', at('+inf'), 0, 'exp_vs_power'],
    ['sin(x)/x', at(0), 1, 'sin_rate'],
    ['tan(x)/x', at(0), 1, 'tan_rate'],
    ['(1-cos(x))/x^2', at(0), 0.5, 'cos_rate'],
    // composite u(x)
    ['(e^(2x)-1)/(2x)', at(0), 1, 'exp_rate'],
    ['ln(1+2x)/(2x)', at(0), 1, 'ln_rate'],
    ['sin(3x)/(3x)', at(0), 1, 'sin_rate'],
    ['sin(1/x)/(1/x)', at('+inf'), 1, 'sin_rate'],
    ['x/(e^x-1)', at(0), 1, 'exp_rate'], // the inverse
    ['(x-1)/ln(x)', at(1), 1, 'ln_rate'],
    ['x^x', at(0, '+'), 1, 'power_ln_at_0'], // eˣ ˡⁿ ˣ, x ln x → 0
  ];
  it.each(rows)('lim %s at %j = %s (%s)', (expr, point, expected, id) => {
    const r = limitByRules(P(expr), point);
    if (expected === '+inf') {
      expect(r).toMatchObject({ kind: 'infinity', sign: 1 });
    } else {
      expect(r).toMatchObject({ kind: 'value', value: expected });
    }
    expect('known' in r && r.known).toEqual([id]);
  });

  it('settles a rewriting made of leaves and determined parts', () => {
    const rows2: [string, LimitAt, Expected][] = [
      ['2ln(x)/x+3', at('+inf'), 3],
      ['(e^x/x)(1+1/x)', at('+inf'), '+inf'],
      ['x e^x+1/x', at('-inf'), 0],
      ['ln(x)/(x-1)+x', at(1), 2],
      ['x^2e^(-x)+ln(x)/x-1', at('+inf'), -1],
      ['x(1-ln(x)/x)', at('+inf'), '+inf'],
      ['e^x(1-x e^(-x))', at('+inf'), '+inf'],
      ['3(e^x-1)/x', at(0), 3],
      ['(e^x-1)/(2x)', at(0), 0.5],
      ['3(e^(2x)-1)/(2x)', at(0), 3],
      ['-(e^x-1)/x', at(0), -1],
      ['(e^x-1)(1/x)', at(0), 1],
      ['ln(x)/(2(x-1))', at(1), 0.5],
    ];
    for (const [expr, point, expected] of rows2) {
      const r = limitByRules(P(expr), point);
      if (expected === '+inf') {
        expect(r).toMatchObject({ kind: 'infinity', sign: 1 });
      } else {
        expect(r).toMatchObject({ kind: 'value', value: expected });
      }
    }
  });

  it('a scaled rate is not a known limit (the student rewrites it)', () => {
    expect(limitByRules(P('(e^(2x)-1)/x'), at(0))).toEqual({ kind: 'fi', form: '0/0' });
    expect(limitOf(P('(e^(2x)-1)/x'), at(0))).toMatchObject({ kind: 'value', by: 'numbers' });
  });

  it('one scale alone is a simplification, not a known limit', () => {
    expect(limitByRules(P('e^(2x)/e^x'), at('+inf'))).toEqual({ kind: 'fi', form: 'inf/inf' });
  });
});

describe('formAt: the forme indéterminée a student names', () => {
  const rows: [string, LimitAt, string | null][] = [
    ['ln(x)-x+1', at('+inf'), 'inf-inf'],
    ['e^x-x-1', at('+inf'), 'inf-inf'],
    ['e^x/(1+e^(2x))', at('+inf'), 'inf/inf'],
    ['(ln(x)-x+1)/(x-1)', at(1), '0/0'],
    ['x-1+(1+ln(x))/x', at('+inf'), 'inf/inf'],
    ['ln(x)/x', at('+inf'), 'inf/inf'], // resolved by a known limit, still « ∞/∞ »
    ['(e^x-1)/x', at(0), '0/0'],
    ['x ln(x)', at(0, '+'), '0*inf'],
    ['x e^x', at('-inf'), '0*inf'],
    ['(1+1/x)^x', at('+inf'), '1^inf'],
    ['x^x', at(0, '+'), '0^0'],
    ['x^(1/x)', at('+inf'), 'inf^0'],
    ['ln(x)-x+1', at(0, '+'), null],
    ['x(ln(x)/x-1+1/x)', at('+inf'), null],
    ['1-x+2/(e^x-1)', at('+inf'), null],
    ['e^(-x)/(e^(-2x)+1)', at('+inf'), null],
  ];
  it.each(rows)('%s at %j: %s', (expr, point, form) => {
    expect(formAt(P(expr), point)).toBe(form);
  });

  it('lists every form a student may name, the top operation first', () => {
    // f(x) − (x − 1): « ∞ − ∞ » once f → +∞ is known, « ∞/∞ » inside (1 + ln x)/x
    expect(formsAt(P('x-1+(1+ln(x))/x-(x-1)'), at('+inf'))).toEqual(['inf-inf', 'inf/inf']);
    expect(formAt(P('x-1+(1+ln(x))/x-(x-1)'), at('+inf'))).toBe('inf-inf');
    expect(formsAt(P('(e^x+1)/(e^x-1)-x-(1-x)'), at('+inf'))).toEqual(['inf-inf', 'inf/inf']);
    expect(formsAt(P('(e^x+1)/(e^x-1)-x'), at('+inf'))).toEqual(['inf/inf']);
    expect(formsAt(P('ln(x)/x'), at('+inf'))).toEqual(['inf/inf']);
    expect(formsAt(P('1-x+2/(e^x-1)'), at('+inf'))).toEqual([]);
  });

  it('needs work exactly when the rules are left with a form', () => {
    expect(needsWork(P('ln(x)-x+1'), at('+inf'))).toBe(true);
    expect(needsWork(P('ln(x)-x+1'), at(0, '+'))).toBe(false);
    expect(needsWork(P('(ln(x)-x+1)/(x-1)'), at(1))).toBe(true);
    expect(needsWork(P('e^x/(1+e^(2x))'), at('+inf'))).toBe(true);
    // the bac rewrites hold no form once the known limits are leaves
    expect(needsWork(P('x(ln(x)/x-1+1/x)'), at('+inf'))).toBe(false);
    expect(needsWork(P('ln(x)/(x-1)-1'), at(1))).toBe(false);
    expect(needsWork(P('x-1+1/x+ln(x)/x'), at('+inf'))).toBe(false);
    expect(needsWork(P('x(e^x/x-1-1/x)'), at('+inf'))).toBe(false);
    expect(needsWork(P('1-x+2/(e^x-1)'), at('+inf'))).toBe(false);
    expect(needsWork(P('(e^x-1)/x'), at(0))).toBe(false); // a known limit is no work
    expect(needsWork(P('x^2+1'), at(1))).toBe(false);
  });
});

describe('the ∞-table (evaluateExtended)', () => {
  const W: Record<string, ExtValue> = { w: { kind: 'infinity', sign: 1 } };
  const ext = (s: string): ExtValue => {
    const r = parseExpression(s, { variables: ['w'] });
    if (!r.ok) {
      throw new Error(s);
    }
    return evaluateExtended(r.ast, W);
  };
  const PINF = { kind: 'infinity', sign: 1 };
  const MINF = { kind: 'infinity', sign: -1 };
  const val = (value: number) => ({ kind: 'value', value });
  const form = (f: string) => ({ kind: 'form', form: f });
  const rows: [string, object][] = [
    // sums
    ['2+3', val(5)],
    ['2+w', PINF],
    ['-w+2', MINF],
    ['w+w', PINF],
    ['-w-w', MINF],
    ['w-w', form('inf-inf')],
    ['-w+w', form('inf-inf')],
    // products
    ['2*3', val(6)],
    ['2w', PINF],
    ['-2w', MINF],
    ['w*w', PINF],
    ['(-w)w', MINF],
    ['(-w)(-w)', PINF],
    ['0*w', form('0*inf')],
    ['0*(-w)', form('0*inf')],
    // quotients
    ['3/w', val(0)],
    ['-3/w', val(0)],
    ['w/3', PINF],
    ['w/(-3)', MINF],
    ['w/w', form('inf/inf')],
    ['(-w)/w', form('inf/inf')],
    ['0/0', form('0/0')],
    ['0/(0+1)', val(0)],
    ['1/(0+w)', val(0)],
    ['2/0', { kind: 'undefined' }],
    ['w/0', { kind: 'undefined' }],
    // powers and functions
    ['w^2', PINF],
    ['(-w)^2', PINF],
    ['(-w)^3', MINF],
    ['w^(-1)', val(0)],
    ['2^w', PINF],
    ['2^(-w)', val(0)],
    ['1^w', form('1^inf')],
    ['w^0', form('inf^0')],
    ['0^0', form('0^0')],
    ['e^w', PINF],
    ['e^(-w)', val(0)],
    ['1/e^(-w)', PINF], // e^(−∞) is 0⁺
    ['ln(w)', PINF],
    ['sqrt(w)', PINF],
    ['ln(-w)', { kind: 'undefined' }],
  ];
  it.each(rows)('%s', (expr, expected) => {
    expect(ext(expr)).toMatchObject(expected);
  });

  it('keeps exact values', () => {
    expect(ext('1/2+1/3')).toEqual({ kind: 'value', value: 5 / 6, exact: [5, 6] });
    expect(ext('ln(1)')).toEqual({ kind: 'value', value: 0, exact: [0, 1] });
    expect(ext('e^0')).toEqual({ kind: 'value', value: 1, exact: [1, 1] });
  });
});

describe('checkLimit: right values yes, wrong values no', () => {
  const yes: [string, LimitAt, string][] = [
    ['ln(x)-x+1', at(0, '+'), '-inf'],
    ['ln(x)-x+1', at('+inf'), '-inf'],
    ['(ln(x)-x+1)/(x-1)', at(1), '0'],
    ['x-1+(1+ln(x))/x-(x-1)', at('+inf'), '0'],
    ['e^x-x-1', at('+inf'), '+inf'],
    ['e^x/(1+e^(2x))', at('+inf'), '0'],
    ['sqrt(x^2+x)-x', at('+inf'), '1/2'],
    ['sqrt(x^2+x)-x', at('+inf'), '0,5'],
    ['(1-cos(x))/x^2', at(0), '1/2'],
    ['(x^3-8)/(x-2)', at(2), '12'],
    ['(1+1/x)^x', at('+inf'), 'e'],
    ['e^x', at(1), 'e'],
    ['ln(x)', at(2), 'ln(2)'],
  ];
  it.each(yes)('lim %s at %j = %s', (expr, point, w) => {
    const written = w === '+inf' || w === '-inf' ? w : P(w);
    expect(checkLimit(P(expr), point, written).verdict).toBe('yes');
  });

  const no: [string, LimitAt, string, string][] = [
    // the sign of ∞ swapped
    ['ln(x)-x+1', at(0, '+'), '+inf', 'inf_sign'],
    ['ln(x)-x+1', at('+inf'), '+inf', 'inf_sign'],
    ['e^x-x-1', at('-inf'), '-inf', 'inf_sign'],
    ['(e^x+1)/(e^x-1)-x', at(0, '-'), '+inf', 'inf_sign'],
    ['(e^x+1)/(e^x-1)-x', at(0, '+'), '-inf', 'inf_sign'],
    ['(e^x+1)/(e^x-1)-x', at('-inf'), '-inf', 'inf_sign'],
    ['x-1+(1+ln(x))/x', at('+inf'), '-inf', 'inf_sign'],
    // a finite value for ∞
    ['ln(x)-x+1', at('+inf'), '0', 'value_for_infinity'],
    ['ln(x)-x+1', at(0, '+'), '1', 'value_for_infinity'], // ln_domain_forgotten
    ['e^x-x-1', at('+inf'), '0', 'value_for_infinity'], // fi_as_value
    ['(e^x+1)/(e^x-1)-x', at('+inf'), '1', 'value_for_infinity'], // term_dropped
    // ∞ for a value
    ['1/x+ln(x)/x', at('+inf'), '+inf', 'infinity_for_value'],
    ['e^x/(1+e^(2x))', at('+inf'), '+inf', 'infinity_for_value'],
    // another value
    ['(ln(x)-x+1)/(x-1)', at(1), '1', 'other_value'], // known_limit_misused
    ['e^x/(1+e^(2x))', at('+inf'), '1/2', 'other_value'], // value_at_0_vs_limit
    ['x-1+(1+ln(x))/x-x', at('+inf'), '0', 'other_value'], // Δ written y = x: −1
    ['sqrt(x^2+x)-x', at('+inf'), '0,4999', 'other_value'],
    ['(1-cos(x))/x^2', at(0), '1', 'other_value'],
    // no limit
    ['1/(x-1)', at(1), '+inf', 'no_limit'],
    ['sin(x)', at('+inf'), '0', 'no_limit'],
  ];
  it.each(no)('lim %s at %j ≠ %s (%s)', (expr, point, w, why) => {
    const written = w === '+inf' || w === '-inf' ? w : P(w);
    expect(checkLimit(P(expr), point, written)).toMatchObject({ verdict: 'no', why });
  });

  it('unknown when the limit is unknown or the written value is not a number', () => {
    expect(checkLimit(P('(ln(x)^5+1)/x'), at('+inf'), P('0')).verdict).toBe('unknown');
    expect(checkLimit(P('x+1'), at(1), P('ln(-1)')).verdict).toBe('unknown');
    expect(checkLimit(P('x+1'), at(1), P('x')).verdict).toBe('unknown');
  });

  it('compares exactly when both values are rational', () => {
    expect(checkLimit(P('(x^2+1)/3'), at(1), P('2/3')).verdict).toBe('yes');
    expect(checkLimit(P('(x^2+1)/3'), at(1), P('0,6666666667')).verdict).toBe('no');
    expect(checkLimit(P('ln(x)-x+1'), at(1), P('0')).verdict).toBe('yes'); // ln 1 = 0 exactly
  });
});

describe('two layers together', () => {
  it('rules that the numbers clearly contradict give unknown (a hole in the table)', () => {
    // e^(−30) ≈ 9.4·10⁻¹⁴ is snapped to 0 by the rules; the numbers see x·9.4·10⁻¹⁴ grow.
    expect(limitOf(P('x e^(-30)'), at('+inf'))).toEqual({ kind: 'unknown', reason: 'disagree' });
  });

  it('a function not defined near the point', () => {
    expect(limitByRules(P('ln(x)'), at(-1))).toEqual({ kind: 'unknown', reason: 'undefined' });
    expect(limitOf(P('sqrt(x)'), at(0, '-'))).toEqual({ kind: 'unknown', reason: 'undefined' });
    // both sides asked, defined on one: the limit on the domain
    expectLimit(limitOf(P('ln(x)'), at(0)), '-inf', 'rules');
    expectLimit(limitOf(P('sqrt(x)'), at(0)), 0, 'rules');
  });

  it('no rule applies: the numbers decide only when clear', () => {
    expect(limitByRules(P('x sin(x)'), at('+inf'))).toEqual({
      kind: 'unknown',
      reason: 'unsupported',
    });
    expect(limitOf(P('x sin(x)'), at('+inf'))).toEqual({ kind: 'unknown', reason: 'unsupported' });
  });

  it('continuity gives exact values (ln 1 = 0, e⁰ = 1)', () => {
    expect(limitByRules(P('x^2+1'), at(1))).toMatchObject({ kind: 'value', exact: [2, 1] });
    expect(limitByRules(P('e^(x-1)+ln(x)'), at(1))).toMatchObject({ kind: 'value', exact: [1, 1] });
    expect(limitByRules(P('sqrt(x)'), at(4))).toMatchObject({ kind: 'value', exact: [2, 1] });
  });

  it('another variable is unsupported, a chosen variable works', () => {
    expect(limitByRules(P('x+1'), at(1), { variable: 'n' }).kind).toBe('unknown');
    const n = parseExpression('1/n', { variables: ['n'] });
    expect(n.ok && limitOf(n.ast, at('+inf'), { variable: 'n' })).toMatchObject({
      kind: 'value',
      value: 0,
    });
  });
});

describe('sameNear: equal near the point', () => {
  const same: [string, string, LimitAt][] = [
    ['ln(x)-x+1', 'x(ln(x)/x-1+1/x)', at('+inf')],
    ['(ln(x)-x+1)/(x-1)', 'ln(x)/(x-1)-1', at(1)],
    ['x-1+(1+ln(x))/x', 'x-1+1/x+ln(x)/x', at('+inf')],
    ['x-1+(1+ln(x))/x-(x-1)', '1/x+ln(x)/x', at('+inf')], // cancellation at 10⁶
    ['e^x-x-1', 'x(e^x/x-1-1/x)', at('+inf')],
    ['(e^x+1)/(e^x-1)-x', '1-x+2/(e^x-1)', at('+inf')],
    ['(e^x+1)/(e^x-1)-x', '1-x+2/(e^x-1)', at(0, '+')],
    ['(e^x+1)/(e^x-1)-x-(1-x)', '2/(e^x-1)', at('+inf')],
    ['(e^x+1)/(e^x-1)-x-(-x-1)', '2e^x/(e^x-1)', at('-inf')],
    ['e^x/(1+e^(2x))', 'e^(-x)/(e^(-2x)+1)', at('+inf')],
    ['abs(x-100)', '100-x', at(1)],
  ];
  it.each(same)('%s ≡ %s near %j', (a, b, point) => {
    expect(sameNear(P(a), P(b), point).verdict).toBe('same');
  });

  const different: [string, string, LimitAt][] = [
    ['e^x/(1+e^(2x))', 'e^x/e^(2x)', at('+inf')], // same limit, another function
    ['x-1+(1+ln(x))/x-x', 'x-1+(1+ln(x))/x-(x-1)', at('+inf')],
    ['abs(x-100)', '100-x', at('+inf')], // the kink is inside the samples
    ['(e^x+1)/(e^x-1)-x', '1-x+1/(e^x-1)', at(0, '-')],
  ];
  it.each(different)('%s ≢ %s near %j', (a, b, point) => {
    expect(sameNear(P(a), P(b), point).verdict).toBe('different');
  });

  it('honours exclude, never at the limit point itself', () => {
    const a = P('x-1');
    const b = P('(x^2-1)/(x+1)');
    const all = sameNear(a, b, at(1));
    const skipped = sameNear(a, b, at(1), { exclude: [1, 1.5] });
    expect(all).toMatchObject({ verdict: 'same', checkedPoints: 48 });
    expect(skipped).toMatchObject({ verdict: 'same', checkedPoints: 47 });
  });

  it('undetermined with too few defined points', () => {
    expect(sameNear(P('ln(-x)'), P('ln(-x)'), at('+inf')).verdict).toBe('undetermined');
  });
});

describe('limitAt (template arguments)', () => {
  it('reads +inf, -inf, numbers and sides', () => {
    expect(limitAt('+inf')).toEqual({ point: '+inf' });
    expect(limitAt('-inf', 'right')).toEqual({ point: '-inf' });
    expect(limitAt('0', 'right')).toEqual({ point: 0, side: '+' });
    expect(limitAt(1, 'left')).toEqual({ point: 1, side: '-' });
    expect(limitAt('0,5')).toEqual({ point: 0.5 });
    expect(() => limitAt('abc')).toThrow();
  });
});
