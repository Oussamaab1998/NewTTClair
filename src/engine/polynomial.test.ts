import {
  canonicalText,
  coefficientsOf,
  dividePoly,
  factoredTexts,
  polyOf,
  polyText,
  rationalRoots,
  sqrtFraction,
  sumProductTrinomial,
  surdForms,
  surdLatex,
  trinomialOf,
} from './polynomial';
import { encodeTable, judgeTable, signTableOf, tableAnswer, tableLatex, valuesTableOf, variationTableOf } from './signTable';

describe('polynomial: coefficients read exactly', () => {
  it('reads expanded, factored and canonical writings', () => {
    expect(coefficientsOf('2x^2-5x-3')).toEqual([
      [-3, 1],
      [-5, 1],
      [2, 1],
    ]);
    expect(polyText(polyOf('(x-2)(x^2+3x-2)'))).toBe('x^3+x^2-8x+4');
    expect(polyText(polyOf('2(x-5/4)^2-49/8'))).toBe('2x^2-5x-3');
    expect(polyText(polyOf('x^2/2-x'))).toBe('x^2/2-x');
  });
  it('refuses what is not a polynomial', () => {
    expect(coefficientsOf('1/(x-1)')).toBeNull();
    expect(coefficientsOf('sqrt(x)')).toBeNull();
    expect(coefficientsOf('sqrt(2)x')).toBeNull();
    expect(() => polyOf('x^2+1/x')).toThrow(/not a polynomial/);
  });
});

describe('the trinôme', () => {
  it('2x² − 5x − 3: Δ = 49, roots −1/2 and 3, canonical and factored forms', () => {
    const t = trinomialOf(polyOf('2x^2-5x-3'));
    expect(t.delta).toEqual([49, 1]);
    expect(t.roots.map(r => surdForms(r)[0])).toEqual(['-1/2', '3']);
    expect(canonicalText(t)).toBe('2(x-5/4)^2-49/8');
    expect(factoredTexts(t)).toContain('2(x+1/2)(x-3)');
    expect(factoredTexts(t)).toContain('(2x+1)(x-3)');
  });
  it('irrational roots: X² − 7X + 11, and x² − 3', () => {
    const t = sumProductTrinomial([7, 1], [11, 1]);
    expect(t.delta).toEqual([5, 1]);
    expect(t.roots.map(surdLatex)).toEqual(['\\frac{7-\\sqrt{5}}{2}', '\\frac{7+\\sqrt{5}}{2}']);
    expect(surdForms(t.roots[0]!)).toContain('7/2-sqrt(5)/2');
    expect(factoredTexts(trinomialOf(polyOf('x^2-3')))).toContain('(x+sqrt(3))(x-sqrt(3))');
  });
  it('a double root, no root, Δ′', () => {
    const d = trinomialOf(polyOf('x^2-6x+9'));
    expect(d.roots.map(r => surdForms(r)[0])).toEqual(['3']);
    expect(factoredTexts(d)).toEqual(['(x-3)^2']);
    expect(sumProductTrinomial([7, 1], [13, 1]).roots).toEqual([]);
    expect(trinomialOf(polyOf('x^2-6x+5')).reducedDelta).toEqual([4, 1]);
  });
  it('√ of a fraction, division, rational roots', () => {
    expect(surdLatex(sqrtFraction([12, 1]))).toBe('2\\sqrt{3}');
    expect(surdLatex(sqrtFraction([49, 16]))).toBe('\\frac{7}{4}');
    const { quotient, remainder } = dividePoly(polyOf('x^3+x^2-8x+4'), polyOf('x-2'));
    expect(polyText(quotient)).toBe('x^2+3x-2');
    expect(remainder).toEqual([[0, 1]]);
    expect(rationalRoots(polyOf('3x^2+7x-10'))).toEqual([
      [-10, 3],
      [1, 1],
    ]);
  });
});

describe('sign tables (TableBuilder, mockup A)', () => {
  const quotient = signTableOf({
    factors: [{ expr: '2x^2-5x-3', label: '2x^2-5x-3' }, { expr: 'x-1', den: true }],
    label: 'q(x)',
  });
  it('the engine builds 2ème Ex1 Q3b: values, signs, 0 and ‖', () => {
    expect(quotient.points.map(p => p.forms[0])).toEqual(['-1/2', '1', '3']);
    expect(quotient.rows.map(r => r.signs.join(''))).toEqual(['+--+', '--++', '-+-+']);
    expect(quotient.rows.map(r => r.marks)).toEqual([
      ['0', '', '0'],
      ['', '0', ''],
      ['0', '‖', '0'],
    ]);
  });
  it('his right table is judged right, row by row', () => {
    const line = encodeTable(tableAnswer(quotient));
    expect(line).toBe('tableau x: -1/2;1;3 | r1: + 0 - . - 0 + | r2: - . - 0 + . + | p: - 0 + ‖ - 0 +');
    expect(judgeTable(quotient, true, line)).toEqual({ kind: 'right', done: true, rows: 4 });
    expect(judgeTable(quotient, true, 'tableau x: -0,5;1;3')).toEqual({ kind: 'right', done: false, rows: 1 });
    expect(tableLatex(line)).toContain('\\begin{array}');
  });
  it('names the slips of the mockup', () => {
    expect(judgeTable(quotient, true, 'tableau x: -1/2;3')).toMatchObject({ kind: 'wrong', row: 'x', code: 'table_x_missing' });
    expect(judgeTable(quotient, true, 'tableau x: 3;-1/2;1')).toMatchObject({ code: 'table_x_order' });
    expect(judgeTable(quotient, true, 'tableau x: -1/2;1;3 | r1: + 0 - . - 0 + | r2: + . + 0 - . -')).toMatchObject({
      row: 'r2',
      code: 'table_sign_reversed',
    });
    expect(
      judgeTable(quotient, true, 'tableau x: -1/2;1;3 | r1: + 0 - . - 0 + | r2: - . - 0 + . + | p: - 0 + 0 - 0 +'),
    ).toMatchObject({ row: 'p', code: 'table_bar', cells: [3] });
    expect(
      judgeTable(quotient, true, 'tableau x: -1/2;1;3 | r1: + 0 - . - 0 + | r2: - . - 0 + . + | p: + 0 - ‖ + 0 -'),
    ).toMatchObject({ row: 'p', code: 'table_rule' });
    expect(judgeTable(quotient, true, 'x: 1')).toEqual({ kind: 'unreadable' });
  });
  it('one factor, a domain, a variation and a values table', () => {
    const one = signTableOf({ factors: [{ expr: '2x^2-5x-3' }], label: 'f(x)' });
    expect(one.rows).toHaveLength(1);
    expect(one.rows[0]!.signs.join('')).toBe('+-+');
    const v = variationTableOf({ expr: 'x^2-4x+1', points: ['2'], values: ['-3'] });
    expect(v.arrows).toEqual(['down', 'up']);
    expect(judgeTable(v, false, 'tableau x: 2 | f: ↘ -3 ↗')).toMatchObject({ kind: 'right', done: true });
    expect(() => variationTableOf({ expr: 'x^2-4x+1', points: ['2'], values: ['-2'] })).toThrow(/is not/);
    const t = valuesTableOf('x^2-1', ['-1', '1/2', '3']);
    expect(t.values.map(p => p.forms[0])).toEqual(['0', '-3/4', '8']);
  });
});
