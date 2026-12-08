/**
 * Pack 0, analysis part (docs/content/MISSING_PIECES.md, section 2): small
 * additions to the analysis templates that the B1 maps marked `extend`.
 * - 0.1: the derivative load check compares only where f is defined, and
 *   refuses when too few such points remain (it used to pass on NaN);
 * - 0.2 / 0.5: `on`, the interval where lines must hold (fn_rewrite,
 *   fn_derivative); `given: false` for a form he finds himself;
 * - 0.3: fn_relation's double inequality (`lower`, `lowerRel`, card `bound`);
 * - 0.4: fn_variation's second extremum (`top2`, `at2`, `expr2`);
 * - 0.6: fn_derivative's `derivative` name (f″, (f⁻¹)′);
 * - 0.9: `hidden: true`, a formula that checks his lines but is no chip.
 */
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

/** His line on a card of the graph, with his accepted lines before it. */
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

const LE = '≤';
const LT = '<';

describe('0.1 the derivative load check compares only where f is defined', () => {
  const ln = { expr: 'x*ln(x)', inner: '1', innerOf: 'x' };

  it('accepts the right derivative of x ln x and refuses a wrong one (it used to pass on NaN)', () => {
    expect(() =>
      build('fn_derivative', { ...ln, target: 'ln(x)+1' }),
    ).not.toThrow();
    // Wrong on x > 0; the old check compared at −2, −0.7, 0, 0.4, 1.3 and
    // passed at the three points where ln is not defined.
    expect(() => build('fn_derivative', { ...ln, target: 'ln(x)' })).toThrow(
      /not f'/,
    );
    expect(() =>
      build('fn_derivative', { ...ln, target: 'ln(x)+2' }),
    ).toThrow(/not f'/);
  });

  it('refuses a function defined at too few check points, and builds once `on` says where', () => {
    // √(1 − 25x²) lives on [−1/5, 1/5]: a handful of the spread points.
    const narrow = {
      expr: 'sqrt(1-25x^2)',
      target: '-25x/sqrt(1-25x^2)',
      inner: '-50x',
      innerOf: '1-25x^2',
    };
    expect(() => build('fn_derivative', narrow)).toThrow(/compared at only/);
    expect(() =>
      build('fn_derivative', {
        ...narrow,
        on: { from: -0.2, to: 0.2 },
      }),
    ).not.toThrow();
    expect(() =>
      build('fn_derivative', {
        ...narrow,
        target: '-50x/sqrt(1-25x^2)',
        on: { from: -0.2, to: 0.2 },
      }),
    ).toThrow(/not f'/);
  });

  it('fn_tangent refuses a wrong f′ of ln x', () => {
    const t = { expr: 'ln(x)', at: 1, target: 'x-1' };
    expect(() => build('fn_tangent', { ...t, deriv: '1/x' })).not.toThrow();
    expect(() => build('fn_tangent', { ...t, deriv: '1/x+x-1' })).toThrow(
      /not f'/,
    );
  });
});

describe('0.2 and 0.5: fn_rewrite on an interval, and a form he finds', () => {
  // 3s-aa-gen-5 2a: x|x| − 6x = x² − 6x only for x ≥ 0.
  const abs = { expr: 'x*abs(x)-6x', target: 'x^2-6x' };

  it('a form true only on the interval is refused without `on`, built with it', () => {
    expect(() => build('fn_rewrite', abs)).toThrow(/is not/);
    const g = build('fn_rewrite', { ...abs, on: { from: 0, to: '+inf', fromOpen: false } });
    const ev = onBoard(g);
    expect(ev('rewrite', 'x*x-6x=x^2-6x')).toMatchObject({ kind: 'credit' });
    // −x² − 6x is the form for x < 0: wrong on [0, +∞[.
    expect(ev('rewrite', '-x^2-6x')).not.toMatchObject({ kind: 'credit' });
  });

  it('a narrow interval is still sampled enough (3/2 ≤ x ≤ 7/4)', () => {
    const g = build('fn_rewrite', {
      expr: 'abs(x-1)+abs(x-2)',
      target: '1',
      on: { from: 1, to: 2 },
    });
    expect(onBoard(g)('rewrite', 'x-1+2-x=1')).toMatchObject({
      kind: 'credit',
    });
  });

  it('`given: false`: the forme canonique is his to find, and it is no chip', () => {
    const args = { expr: '2x^2-5x-3', target: '2(x-5/4)^2-49/8' };
    expect(build('fn_rewrite', args).printed).toEqual([
      '2x^2-5x-3',
      '2(x-5/4)^2-49/8',
    ]);
    const g = build('fn_rewrite', { ...args, given: false });
    expect(g.printed).toEqual(['2x^2-5x-3']);
    // Written at once, the form finishes the step: it was not printed.
    expect(onBoard(g)('rewrite', '2(x-5/4)^2-49/8')).toMatchObject({
      kind: 'credit',
    });
  });
});

describe('0.3 fn_relation: a double inequality, one half per card', () => {
  // 1s-num2-1 6b: 3/2 ≤ 5 − 2x ≤ 3 on [1, 7/4].
  const args = {
    lhs: '5-2x',
    rel: LE,
    rhs: '3',
    lower: '3/2',
    lowerRel: LE,
    on: { from: 1, to: 1.75, fromOpen: false, toOpen: false },
  };

  it('checks both halves when built', () => {
    expect(() => build('fn_relation', args)).not.toThrow();
    expect(() => build('fn_relation', { ...args, lower: '2' })).toThrow(
      /2 ≤ 5-2x is false/,
    );
    // At x = 7/4, 5 − 2x = 3/2: the strict half is false there.
    expect(() => build('fn_relation', { ...args, lowerRel: LT })).toThrow(
      /false at x = 1.75/,
    );
    expect(() =>
      build('fn_relation', { ...args, rhs: '5/2' }),
    ).toThrow(/false/);
  });

  it('plays each half on its card', () => {
    const g = build('fn_relation', args);
    expect(g.nodes.map(n => [n.id, n.planCard])).toEqual([
      ['relation', 'compare'],
      ['relation_lower', 'bound'],
    ]);
    const ev = onBoard(g);
    expect(ev('compare', `5-2x${LE}5-2${LE}3`)).toMatchObject({ kind: 'credit' });
    expect(ev('bound', `5-2x≥${'5-7/2'}=3/2`)).toMatchObject({
      kind: 'credit',
    });
  });

  it('without `lower` the graph is the one it was', () => {
    const one = { lhs: args.lhs, rel: args.rel, rhs: args.rhs, on: args.on };
    expect(build('fn_relation', one).nodes.map(n => n.id)).toEqual([
      'relation',
    ]);
  });
});

describe('0.4 fn_variation: a second extremum', () => {
  // 3sab-fd-3 2b: f(x) = x³ − 3x² − 9x + 3, local max f(−1) = 8, min f(3) = −24.
  const f = 'x^3-3x^2-9x+3';

  it('a top2 on its own card, checked against f', () => {
    const g = build('fn_variation', {
      expr: f,
      at: -1,
      top: [8, 1],
      at2: 3,
      top2: [-24, 1],
    });
    expect(g.nodes.map(n => [n.id, n.planCard, n.label])).toEqual([
      ['top', 'top', 'f(-1)'],
      ['top2', 'top2', 'f(3)'],
    ]);
    expect(() =>
      build('fn_variation', { expr: f, at: -1, top: [8, 1], at2: 3, top2: [-23, 1] }),
    ).toThrow(/top2 value is not f\(3\)/);
    expect(() =>
      build('fn_variation', { expr: f, at2: 3, top2: [-24, 1] }),
    ).toThrow(/top2 needs top/);
  });

  it('`expr2`: the second extremum on another piece (a function defined in pieces)', () => {
    // 4s-aa-lim-2 4c: f(1) = 3/2 on x > 0, the junction value f(0) = 2 on x ≤ 0.
    expect(() =>
      build('fn_variation', {
        expr: '(x^2+2)/(x+1)',
        at: 1,
        top: [3, 2],
        expr2: '2-x^2',
        at2: 0,
        top2: [2, 1],
      }),
    ).not.toThrow();
  });
});

describe('0.6 fn_derivative: the derivative is named', () => {
  // 4s-aa-der-1 5a.i: f″ from f′.
  const args = {
    expr: 'x^3-2x',
    target: '6x',
    inner: '3x^2',
    innerOf: 'x^3',
    goals: [],
  };

  it("f'' is read back as f''(x), f' stays the default", () => {
    expect(
      build('fn_derivative', { ...args, expr: '3x^2-2', inner: '6x', innerOf: '3x^2' })
        .nodes.find(n => n.id === 'deriv')?.label,
    ).toBe("f'(x)");
    const g = build('fn_derivative', {
      ...args,
      expr: '3x^2-2',
      inner: '6x',
      innerOf: '3x^2',
      derivative: "f''",
    });
    const d = g.nodes.find(n => n.id === 'deriv')!;
    expect(d.label).toBe("f''(x)");
    expect(d.expr?.goalNames).toEqual(["f''(x)"]);
    expect(() =>
      build('fn_derivative', { ...args, derivative: 'f3' }),
    ).toThrow(/derivative must be/);
    expect(() =>
      build('fn_derivative', {
        ...args,
        expr: '3x^2-2',
        inner: '6x',
        innerOf: '3x^2',
        derivative: "(f^-1)'",
      }),
    ).not.toThrow();
  });
});

describe('0.9 hidden: a formula that checks his lines but is no chip', () => {
  it('fn_tangent and fn_variation print nothing when hidden (fn_limit_lines too)', () => {
    const tangent = {
      expr: '5-2x',
      deriv: '-2',
      at: 1,
      target: '-2x+5',
      name: 'g',
    };
    expect(build('fn_tangent', tangent).printed).toEqual(['5-2x']);
    expect(build('fn_tangent', { ...tangent, hidden: true }).printed).toEqual([]);
    expect(
      build('fn_variation', { expr: 'x^2', at: 0, top: [0, 1], hidden: true })
        .printed,
    ).toEqual([]);
  });
});

describe('fn_equiv cases the maps marked «never tried»', () => {
  it('|…| on a chain of ⇔ (1s-num2-2 4a.i, 1s-eq-3 1a)', () => {
    const g = build('fn_equiv', {
      start: `abs(x-1)${LE}3`,
      goals: [`-2${LE}x${LE}4`],
    });
    const ev = onBoard(g);
    expect(
      ev('solve', `abs(x-1)${LE}3⇔-3${LE}x-1${LE}3⇔-2${LE}x${LE}4`),
    ).toMatchObject({ kind: 'credit' });
  });

  it('√2 as a coefficient (1s-lin-3 5c)', () => {
    const g = build('fn_equiv', {
      start: '(sqrt(2)+2/3)x=0',
      goals: ['x=0'],
    });
    expect(onBoard(g)('solve', '(sqrt(2)+2/3)x=0⇔x=0')).toMatchObject({
      kind: 'credit',
    });
  });
});

describe('fn_equiv: a goal with no x (an empty truth set, 2s-gen-1 q2)', () => {
  it('x² + 2 = 1 ⇔ x² = −1, then no solution', () => {
    const g = build('fn_equiv', { start: 'x^2+2=1', goals: ['x^2=-1'] });
    expect(onBoard(g)('solve', 'x^2+2=1⇔x^2=-1')).toMatchObject({
      kind: 'credit',
    });
  });

  it('a chain that ends on 0 = 2', () => {
    const g = build('fn_equiv', { start: '2x+2=2x', goals: ['2=0'] });
    expect(onBoard(g)('solve', '2x+2=2x⇔2=0')).toMatchObject({
      kind: 'credit',
    });
  });
});
