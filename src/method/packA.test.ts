/**
 * Pack A, exact values (docs/content/MISSING_PIECES.md): `line.exact_real`
 * (an exact line with no x: 2 − 2 ln 2, 4√3, e − 1 − 1/e), `tpl.fn_value`,
 * `tpl.numbers` (`num_exact`), `line.rounded` (`round`), the pad of an
 * exact line, and fn_tangent at a constant point with an exact value (the
 * pilot 4sab-ln-2, B3b).
 */
import { evaluateReal, parseExpression, toLatex } from '../engine/expression';
import { limitOf } from '../engine/limit';
import { padLayers, EXACT_ROW, CALC_ROWS } from '../lesson/worksheet/keys';
import { evaluateLine } from './frame';
import {
  graphNotationOf,
  lettersOfNode,
  stepNotationOf,
  type Graph,
} from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { roundedValue } from './templatesValue';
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

// 4sab-ln-2, Partie B: f(x) = x − 1 − (ln x)/x.
const F = 'x-1-ln(x)/x';

describe('fn_value: f(a) written down to an exact form that is not a fraction', () => {
  const args = { expr: F, at: 'e', target: 'e-1-1/e' };

  it('is built only when the final form is f(a)', () => {
    expect(() => build('fn_value', args)).not.toThrow();
    expect(() => build('fn_value', { ...args, target: 'e-1' })).toThrow(
      /is not f\(e\)/,
    );
    expect(() => build('fn_value', { ...args, target: 'x-1' })).toThrow(/has an x/);
    expect(() => build('fn_value', { ...args, at: 'zz' })).toThrow(/not a number/);
    expect(() => build('fn_value', { ...args, at: '-1' })).toThrow(/not defined/);
  });

  it('plays: the substitution, a step, the exact form; a decimal is not the exact value', () => {
    const g = build('fn_value', args);
    expect(g.cards).toEqual(['replace', 'value', 'conclude']);
    const ev = onBoard(g);
    expect(ev('value', 'f(e)=e-1-ln(e)/e=e-1-1/e')).toMatchObject({
      kind: 'credit',
    });
    // A right step that is not the final form is accepted, not finished.
    expect(ev('value', 'e-1-ln(e)/e')).toMatchObject({ kind: 'support' });
    // 1,35 is f(e) rounded: wrong as an exact value.
    expect(ev('value', '1,35')).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('value', 'e-1+1/e')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('a radical and π: f(x) = x² at √3 is 3 (a fraction), 3x at π is 3π', () => {
    const g = build('fn_value', { expr: '3x', at: 'pi', target: '3pi' });
    expect(onBoard(g)('value', '3π')).toMatchObject({ kind: 'credit' });
    const h = build('fn_value', { expr: 'x^2+x', at: 'sqrt(3)', target: '3+sqrt(3)' });
    expect(onBoard(h)('value', '(sqrt(3))^2+sqrt(3)=3+sqrt(3)')).toMatchObject({
      kind: 'credit',
    });
  });

  it("f'(a) with a primed name; given: the printed form needs its calculation", () => {
    const g = build('fn_value', {
      expr: '1-(1-ln(x))/x^2',
      name: "f'",
      at: 'e',
      target: '1',
      given: true,
    });
    expect(g.nodes[0]!.label).toBe("f'(e)");
    expect(g.printed).toEqual(['1-(1-ln(x))/x^2', '1']);
    const ev = onBoard(g);
    expect(ev('value', '1')).toMatchObject({ kind: 'skipped' });
    expect(ev('value', '1-(1-ln(e))/e^2=1-0=1')).toMatchObject({ kind: 'credit' });
  });

  it('the pad: the calculator with √, π, e, powers and ln; no x', () => {
    const g = build('fn_value', args);
    const node = g.nodes[0]!;
    expect(lettersOfNode(node)).toBeNull();
    expect(stepNotationOf(g, 'value')).toEqual({ exact: true });
    expect(graphNotationOf(g)).toMatchObject({ exact: true });
    expect(padLayers({ notation: { exact: true } })).toEqual([
      { id: 'calc', rows: [...CALC_ROWS, EXACT_ROW] },
    ]);
    expect(EXACT_ROW).toEqual(['sqrt', 'π', 'e', 'pow', 'ln']);
  });
});

describe('num_exact: an exact number with no function (tpl.numbers)', () => {
  it('√2400 written down to 20√6; 20√6 alone finishes, a wrong radical does not', () => {
    const g = build('num_exact', {
      ref: 'sqrt(2400)',
      target: '20sqrt(6)',
      label: '\\sqrt{2400}',
    });
    const ev = onBoard(g);
    expect(ev('compute', 'sqrt(400*6)=20sqrt(6)')).toMatchObject({ kind: 'credit' });
    expect(ev('compute', '20sqrt(6)')).toMatchObject({ kind: 'credit' });
    // 10√24 is √2400 not yet in its simplest form: right, not finished.
    expect(ev('compute', '10sqrt(24)')).toMatchObject({ kind: 'support' });
    expect(ev('compute', '24sqrt(10)')).toMatchObject({ kind: 'expr_wrong' });
    expect(() =>
      build('num_exact', { ref: 'sqrt(2400)', target: '20sqrt(6)', knownWrong: [{ expr: '20sqrt(6)', id: 'x' }] }),
    ).toThrow(/is not wrong/);
    expect(() => build('num_exact', { ref: '2x', target: '2' })).toThrow(/has an x/);
  });
});

describe('round: a rounded value checked against the engine (line.rounded)', () => {
  it('rounds to the nearest, down (par défaut) and up (par excès)', () => {
    const v = Math.E - 1 - 1 / Math.E; // 1.35040…
    expect(roundedValue(v, { places: 2, by: 'nearest' })).toEqual({
      value: [27, 20],
      text: '1,35',
    });
    expect(roundedValue(v, { places: 3, by: 'down' }).text).toBe('1,350');
    expect(roundedValue(v, { places: 3, by: 'up' }).text).toBe('1,351');
    expect(roundedValue(-1 / Math.E, { places: 2, by: 'nearest' }).text).toBe('-0,37');
    expect(() => roundedValue(0.125, { places: 2, by: 'nearest' })).toThrow(
      /too close to a half/,
    );
    expect(roundedValue(0.25, { places: 2, by: 'down' }).text).toBe('0,25');
  });

  it('adds the approx card after the exact value', () => {
    const g = build('fn_value', {
      expr: F,
      at: 'e',
      target: 'e-1-1/e',
      round: { places: 2 },
    });
    expect(g.cards).toEqual(['replace', 'value', 'approx', 'conclude']);
    const approx = g.nodes.find(n => n.id === 'approx')!;
    expect(approx.value).toEqual([27, 20]);
    expect(approx.label).toBe('f(e) \\approx');
    const ev = onBoard(g);
    expect(ev('approx', '1,35')).toMatchObject({ kind: 'credit' });
    expect(ev('approx', '1,36')).not.toMatchObject({ kind: 'credit' });
    expect(ev('approx', '1,350')).toMatchObject({ kind: 'credit' });
    expect(() =>
      build('fn_value', { expr: F, at: 'e', target: 'e-1-1/e', round: { places: 9 } }),
    ).toThrow(/round must be/);
  });
});

describe('fn_tangent at a constant point with an exact value (4sab-ln-2 B3b)', () => {
  const args = {
    expr: F,
    deriv: '1-(1-ln(x))/x^2',
    at: 'e',
    valueExact: 'e-1-1/e',
    target: 'x-1-1/e',
  };

  it('is built and checked: f(e), the slope 1, the equation', () => {
    const g = build('fn_tangent', args);
    expect(g.nodes.map(n => [n.id, n.label])).toEqual([
      ['slope', "f'(e)"],
      ['value', 'f(e)'],
      ['line', 'y'],
    ]);
    expect(g.nodes.find(n => n.id === 'slope')!.value).toEqual([1, 1]);
    expect(() => build('fn_tangent', { ...args, valueExact: 'e-1' })).toThrow(
      /is not f\(e\)/,
    );
    expect(() => build('fn_tangent', { ...args, target: 'x-1' })).toThrow(/is not/);
    const ev = onBoard(g);
    expect(ev('value', 'e-1-ln(e)/e=e-1-1/e')).toMatchObject({ kind: 'credit' });
    expect(ev('line', '1(x-e)+e-1-1/e=x-1-1/e')).toMatchObject({ kind: 'credit' });
  });

  it('a slopeExact is an exact line too now (the calculator with √, not the x pad)', () => {
    const g = build('fn_tangent', {
      expr: '2sin(x)',
      deriv: '2cos(x)',
      at: 'pi/6',
      slopeExact: 'sqrt(3)',
      target: 'sqrt(3)(x-pi/6)+1',
    });
    const slope = g.nodes.find(n => n.id === 'slope')!;
    expect(slope.expr?.exact).toBe(true);
    expect(lettersOfNode(slope)).toBeNull();
    expect(onBoard(g)('slope', '2cos(pi/6)=2*sqrt(3)/2=sqrt(3)')).toMatchObject({
      kind: 'credit',
    });
  });
});

describe('fn_variation with a top value that is not a fraction (topExact)', () => {
  // 4sab-ln-1 2c: f(x) = x − 2 ln x has its minimum at 2, f(2) = 2 − 2 ln 2.
  const args = { expr: 'x-2ln(x)', at: 2, topExact: '2-2ln(2)', topForms: ['2(1-ln(2))'] };

  it('is built only when the exact value is f(at), and never with top too', () => {
    expect(() => build('fn_variation', args)).not.toThrow();
    expect(() => build('fn_variation', { ...args, topExact: '2-ln(2)' })).toThrow(
      /is not f\(2\)/,
    );
    expect(() => build('fn_variation', { ...args, top: 1 })).toThrow(/not both/);
    expect(() => build('fn_variation', { ...args, topForms: ['2-ln(4)+1'] })).toThrow(
      /is not 2-2ln\(2\)/,
    );
  });

  it('the top card is an exact line: either form finishes, a decimal is wrong', () => {
    const g = build('fn_variation', args);
    expect(g.cards).toEqual(['sign', 'top', 'ends', 'table']);
    const ev = onBoard(g);
    expect(ev('top', 'f(2)=2-2ln(2)')).toMatchObject({ kind: 'credit' });
    expect(ev('top', '2(1-ln(2))')).toMatchObject({ kind: 'credit' });
    expect(ev('top', '2-ln(4)')).toMatchObject({ kind: 'support' });
    expect(ev('top', '0,61')).toMatchObject({ kind: 'expr_wrong' });
    expect(stepNotationOf(g, 'top')).toMatchObject({ exact: true });
  });

  it('at a constant point: f(x) = x − 1 + 2e^(−x) at ln 2 is ln 2', () => {
    const g = build('fn_variation', {
      expr: 'x-1+2e^(-x)',
      at: 'ln(2)',
      topExact: 'ln(2)',
    });
    expect(onBoard(g)('top', 'ln(2)-1+2e^(-ln(2))=ln(2)-1+1=ln(2)')).toMatchObject({
      kind: 'credit',
    });
  });
});

describe('arctan, log and E(x): parser, values, LaTeX, limits, keys (key.more_functions, key.floor)', () => {
  const P = (s: string) => {
    const r = parseExpression(s);
    if (!r.ok) {
      throw new Error(s);
    }
    return r.ast;
  };

  it('reads and evaluates them; tan( inside arctan( stays arctan', () => {
    expect(evaluateReal(P('arctan(1)'))).toBeCloseTo(Math.PI / 4, 12);
    expect(evaluateReal(P('log(1000)'))).toBeCloseTo(3, 12);
    expect(evaluateReal(P('floor(-2.5)'))).toBe(-3);
    expect(evaluateReal(P('floor(x)+x'), { x: 1.5 })).toBe(2.5);
    // Tunisian Maths writes tan⁻¹, never « arctan ».
    expect(toLatex(P('arctan(x)'))).toBe('\\tan^{-1}\\left(x\\right)');
    expect(toLatex(P('floor(x)'))).toBe('\\operatorname{E}\\left(x\\right)');
  });

  it('limits: tan⁻¹ x → π/2 at +∞, log x → +∞, E(x) at 2 from each side; E(x)/x is never guessed', () => {
    const v = limitOf(P('arctan(x)'), { point: '+inf' });
    expect(v.kind === 'value' ? v.value : null).toBeCloseTo(Math.PI / 2, 9);
    expect(limitOf(P('log(x)'), { point: '+inf' })).toMatchObject({
      kind: 'infinity',
      sign: 1,
    });
    const right = limitOf(P('floor(x)'), { point: 2, side: '+' });
    const left = limitOf(P('floor(x)'), { point: 2, side: '-' });
    expect(right.kind === 'value' ? right.value : null).toBeCloseTo(2, 9);
    expect(left.kind === 'value' ? left.value : null).toBeCloseTo(1, 9);
    expect(limitOf(P('floor(x)'), { point: 2 }).kind).toBe('none');
    // Its limit comes from the encadrement x − 1 < E(x) ≤ x: the engine
    // says it does not know, it never guesses.
    expect(limitOf(P('floor(x)/x'), { point: '+inf' }).kind).toBe('unknown');
  });

  it('their keys show only on a step whose own function uses them', () => {
    const g = build('fn_value', {
      expr: 'x*arctan(x)',
      at: 1,
      target: 'pi/4',
    });
    expect(stepNotationOf(g, 'value')).toEqual({
      exact: true,
      functions: ['arctan'],
    });
    expect(padLayers({ notation: { exact: true, functions: ['arctan'] } })[0]!.rows).toEqual([
      ...CALC_ROWS,
      EXACT_ROW,
      ['arctan'],
    ]);
    expect(stepNotationOf(build('fn_value', { expr: F, at: 'e', target: 'e-1-1/e' }), 'value')).toEqual({ exact: true });
    const fn = padLayers({ letters: 'x', notation: { functions: ['floor'] } });
    expect(fn.find(l => l.id === 'fn')!.rows.at(-1)).toEqual(['floor']);
  });
});
