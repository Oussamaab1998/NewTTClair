/**
 * The small analysis additions the two 4ème Mathématiques exercises need
 * (docs/exercises/BAC-M-LN-EX1.md and BAC-M-EXP-EX1.md, owner's yes
 * 2026-11-23): `fn_derivative` with `exclude` (a pole among its fixed check
 * points), `fn_variation` without a top value, `fn_rewrite` (« Vérifier que
 * f(x) = … »), `fn_tangent`, and value lines that read ln and e as reals.
 * Exercise 4 keeps every graph it had.
 */
import exRaw from '../content/exercises/bac2022c-ex4.json';
import { padLayers, REAL_ROW, CALC_ROWS } from '../lesson/worksheet/keys';
import { evaluateLine } from './frame';
import { chainOpts, stepNotationOf, type Graph } from './graph';
import { evalChain } from './lineChain';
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

const EXP_F = '(e^x+1)/(e^x-1)-x';

describe('fn_derivative: exclude skips a pole among the check points', () => {
  const args = {
    expr: EXP_F,
    target: '-(e^(2x)+1)/(e^x-1)^2',
    inner: 'e^x',
    innerOf: 'e^x-1',
    knownWrong: [
      { expr: '2e^(2x)/(e^x-1)^2-1', id: 'quotient_sign' },
      { expr: '-2e^x/(e^x-1)-1', id: 'den_not_squared' },
      { expr: '-2e^x/(e^x-1)^2', id: 'linear_term_dropped' },
      { expr: '-2e^x/(e^x-1)^2+1', id: 'linear_term_sign' },
    ],
  };

  it('refused at the pole 0 without it, built with it; still refuses a wrong target', () => {
    expect(() => build('fn_derivative', args)).toThrow(/not f' at 0/);
    const g = build('fn_derivative', { ...args, exclude: [0] });
    expect(g.nodes.map(n => [n.id, n.expr?.exclude])).toEqual([
      ['inner_d', [0]],
      ['deriv', [0]],
    ]);
    expect(() =>
      build('fn_derivative', {
        ...args,
        exclude: [0],
        target: '-2e^x/(e^x-1)^2',
      }),
    ).toThrow(/not f'/);
  });

  it('exp B.3.a on the board: the chain to the printed form, the derivative of −x dropped named', () => {
    const ev = onBoard(build('fn_derivative', { ...args, exclude: [0] }));
    expect(ev('inner', 'e^x')).toMatchObject({ kind: 'credit' });
    expect(
      ev(
        'derive',
        '(e^x(e^x-1)-(e^x+1)e^x)/(e^x-1)^2-1=-2e^x/(e^x-1)^2-1=-(e^(2x)+1)/(e^x-1)^2',
      ),
    ).toMatchObject({ kind: 'credit' });
    expect(ev('derive', '-2e^x/(e^x-1)^2')).toMatchObject({
      kind: 'mutation',
      id: 'linear_term_dropped',
    });
    expect(ev('derive', '-(e^(2x)+1)/(e^x-1)^2')).toMatchObject({
      kind: 'skipped',
      what: 'start',
    });
  });

  it('Exercise 4 (no exclude) builds the graph it had', () => {
    const a3a = (
      exRaw.parts as {
        id: string;
        groups: { steps: { kind: string; graph?: unknown }[] }[];
      }[]
    )
      .find(p => p.id === 'A3a')!
      .groups[0]!.steps.find(s => s.kind === 'method')!.graph as {
      template: string;
      args: object;
    };
    const g = build(a3a.template, a3a.args);
    for (const n of g.nodes) {
      expect(n.expr && 'exclude' in n.expr).toBe(false);
    }
  });

  it('the ln exercise derivatives build (f defined for x > 0 only)', () => {
    expect(() =>
      build('fn_derivative', {
        expr: 'x-1+(1+ln(x))/x',
        target: '(x^2-ln(x))/x^2',
        goals: ['1-ln(x)/x^2'],
        inner: '1/x',
        innerOf: '1+ln(x)',
      }),
    ).not.toThrow();
    expect(() =>
      build('fn_derivative', {
        expr: 'ln(x)-x+1',
        target: '(1-x)/x',
        inner: '1/x',
        innerOf: 'ln(x)',
      }),
    ).not.toThrow();
  });
});

describe('fn_variation without a top value', () => {
  it('a monotone function: no node, the cards sign, ends and table are picks', () => {
    const g = build('fn_variation', { expr: 'x-1+(1+ln(x))/x' });
    expect(g.nodes).toEqual([]);
    expect(g.cards).toEqual(['sign', 'top', 'ends', 'table']);
    expect(g.printed).toEqual(['x-1+(1+ln(x))/x']);
    expect(mutationsFor(g).kept).toEqual([]);
    expect(build('fn_sketch', { expr: EXP_F }).nodes).toEqual([]);
  });

  it('with a top value as before, ln 1 = 0 also a form (exact)', () => {
    const g = build('fn_variation', {
      expr: 'ln(x)-x+1',
      at: 1,
      top: [0, 1],
      topForms: ['0-1+1', '0', 'ln(1)-1+1'],
      topSlips: [{ expr: '1-1+1', id: 'ln_one_is_one' }],
    });
    expect(g.nodes.map(n => n.id)).toEqual(['top']);
    const ev = onBoard(g);
    expect(ev('top', '0-1+1=0')).toMatchObject({ kind: 'credit' });
    // ln 1 written directly: read as a real, exact (exactValue).
    expect(ev('top', 'ln(1)-1+1=0')).toMatchObject({ kind: 'credit' });
    expect(ev('top', '1-1+1=1')).toMatchObject({
      kind: 'mutation',
      id: 'ln_one_is_one',
    });
    expect(() =>
      build('fn_variation', { expr: 'ln(x)-x+1', at: 1, top: [1, 1] }),
    ).toThrow(/not f\(1\)/);
  });
});

describe('fn_rewrite: « Vérifier que f(x) = 1 − x + 2/(eˣ − 1) »', () => {
  const args = {
    ref: EXP_F,
    name: 'f',
    target: '1-x+2/(e^x-1)',
    exclude: [0],
    knownWrong: [{ expr: '1-x+1/(e^x-1)', id: 'remainder_wrong' }],
  };

  it('checks its arguments when the graph is built', () => {
    const g = build('fn_rewrite', args);
    expect(g.cards).toEqual(['idea', 'rewrite', 'conclude']);
    expect(g.nodes.map(n => [n.id, n.planCard, n.label, n.nameKey])).toEqual([
      ['rewrite_line', 'rewrite', 'f(x)', 'relationNode.rewrite'],
    ]);
    expect(g.nodes[0]!.expr).toMatchObject({ given: true, exclude: [0] });
    expect(g.printed).toEqual([EXP_F, '1-x+2/(e^x-1)']);
    expect(() =>
      build('fn_rewrite', { ...args, target: '1-x+1/(e^x-1)' }),
    ).toThrow(/is not/);
    expect(() =>
      build('fn_rewrite', {
        ...args,
        knownWrong: [{ expr: '1+2/(e^x-1)-x', id: 'x' }],
      }),
    ).toThrow(/not wrong/);
    // No name: no label (the node is named by its words).
    expect(
      build('fn_rewrite', { expr: EXP_F, target: '1-x+2/(e^x-1)' }).nodes[0]!
        .label,
    ).toBeUndefined();
  });

  it('on the board: the calculation to the printed form; the form alone is a copy', () => {
    const ev = onBoard(build('fn_rewrite', args));
    expect(
      ev('rewrite', '(e^x-1+2)/(e^x-1)-x=1+2/(e^x-1)-x=1-x+2/(e^x-1)'),
    ).toMatchObject({ kind: 'credit', completes: true });
    expect(ev('rewrite', '1-x+2/(e^x-1)')).toMatchObject({ kind: 'skipped' });
    expect(ev('rewrite', '1-x+1/(e^x-1)')).toMatchObject({
      kind: 'mutation',
      id: 'remainder_wrong',
    });
    expect(ev('rewrite', '(e^x-1+2)/(e^x-1)-x')).toMatchObject({
      kind: 'support',
    });
  });
});

describe('fn_tangent: T at the point of abscissa 1, y = 1(x − 1) + 1 = x', () => {
  const args = {
    expr: 'x-1+(1+ln(x))/x',
    name: 'f',
    at: 1,
    deriv: '(x^2-ln(x))/x^2',
    target: 'x',
    slopeForms: ['(1-0)/1'],
    valueForms: ['1-1+(1+0)/1'],
    knownWrong: [{ expr: 'x-2', id: 'tangent_sign' }],
  };

  it('checks its arguments: f′ against the numeric derivative, the values exact, the line', () => {
    const g = build('fn_tangent', args);
    expect(g.cards).toEqual(['slope', 'parallel', 'value', 'line', 'conclude']);
    expect(g.nodes.map(n => [n.id, n.planCard, n.label, n.value])).toEqual([
      ['slope', 'slope', "f'(1)", [1, 1]],
      ['value', 'value', 'f(1)', [1, 1]],
      ['line', 'line', 'y', [0, 1]],
    ]);
    expect(g.nodes[2]!.expr).toMatchObject({ given: true, goals: ['x'] });
    expect(() =>
      build('fn_tangent', { ...args, deriv: '(x^2+ln(x))/x^2' }),
    ).toThrow(/not f'/);
    expect(() => build('fn_tangent', { ...args, target: 'x+1' })).toThrow(
      /is not/,
    );
    expect(() => build('fn_tangent', { ...args, slopeForms: ['2'] })).toThrow();
    expect(() =>
      build('fn_tangent', {
        ...args,
        knownWrong: [{ expr: '1(x-1)+1', id: 'x' }],
      }),
    ).toThrow(/not wrong/);
    // f′(2) = (4 − ln 2)/4 is no rational: refused, never a value line it cannot judge.
    expect(() => build('fn_tangent', { ...args, at: 2 })).toThrow(
      /not a rational/,
    );
  });

  it('on the board: the two values (ln 1 written or not), the line with the numbers, a line with y read as its right side', () => {
    const ev = onBoard(build('fn_tangent', args));
    expect(ev('slope', '(1-0)/1=1')).toMatchObject({ kind: 'credit' });
    expect(ev('slope', '(1^2-ln(1))/1^2=1')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '1-1+(1+0)/1=1')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '1-1+(1+ln(1))/1=1')).toMatchObject({ kind: 'credit' });
    expect(ev('line', '1(x-1)+1=x')).toMatchObject({ kind: 'credit' });
    expect(ev('line', 'x')).toMatchObject({ kind: 'skipped', what: 'start' });
    expect(ev('line', '1(x-1)-1=x-2')).toMatchObject({
      kind: 'mutation',
      id: 'tangent_sign',
    });
    // `y = …` is the equation written whole (2026-12-17): read as its right side.
    expect(ev('line', 'y=1(x-1)+1=x')).toMatchObject({ kind: 'credit' });
    expect(ev('line', 'y=x')).toMatchObject({ kind: 'skipped', what: 'start' });
    expect(ev('line', 'T : y=1(x-1)-1=x-2')).toMatchObject({
      kind: 'mutation',
      id: 'tangent_sign',
    });
  });
});

describe('value lines of an analysis question read ln and e as reals', () => {
  const reals = { reals: true };
  it('exact where exactValue reaches, a float within rounding of a fraction, else not a number', () => {
    expect(evalChain('ln(1)-1+1=0', reals)).toMatchObject({
      kind: 'chain',
      equal: true,
      value: [0, 1],
    });
    expect(evalChain('e^0-0-1=0', reals)).toMatchObject({
      kind: 'chain',
      equal: true,
    });
    expect(evalChain('(1^2-ln(1))/1^2=1', reals)).toMatchObject({
      kind: 'chain',
      equal: true,
    });
    expect(evalChain('e^(ln(3))=3', reals)).toMatchObject({
      kind: 'chain',
      equal: true,
    });
    expect(evalChain('ln(1)-1+1', reals)).toMatchObject({
      kind: 'unfinished',
      value: [0, 1],
    });
    expect(evalChain('ln(e)+1=2', reals)).toMatchObject({
      kind: 'chain',
      equal: true,
    });
    expect(evalChain('ln(1)-1+1=1', reals)).toMatchObject({
      kind: 'chain',
      equal: false,
      mismatchAt: 0,
    });
    // e and ln 2 are no fraction: not a number of the line, as before.
    expect(evalChain('ln(2)=1', reals)).toMatchObject({
      kind: 'unreadable',
      reason: 'not_a_number',
    });
    expect(evalChain('e', reals)).toMatchObject({ kind: 'unreadable' });
  });

  it('elsewhere nothing changes: no e, no ln, no powers', () => {
    expect(evalChain('ln(1)-1+1=0')).toMatchObject({ kind: 'unreadable' });
    expect(evalChain('e^0=1')).toMatchObject({ kind: 'unreadable' });
    expect(evalChain('1/(1+1)=1/2')).toMatchObject({
      kind: 'chain',
      equal: true,
    });
    expect(chainOpts({})).toEqual({ allowPow: false });
    expect(chainOpts({ domain: 'tree' })).toEqual({ allowPow: false });
    expect(chainOpts({ domain: 'analysis' })).toEqual({
      allowPow: false,
      reals: true,
    });
  });

  it('their pad: the calculator with e, □ⁿ and ln, on value steps of analysis questions only', () => {
    expect(REAL_ROW).toEqual(['e', 'pow', 'ln']);
    expect(padLayers({ notation: { reals: true } })).toEqual([
      { id: 'calc', rows: [...CALC_ROWS, REAL_ROW] },
    ]);
    const top = build('fn_variation', {
      expr: 'ln(x)-x+1',
      at: 1,
      top: [0, 1],
    });
    expect(stepNotationOf(top, 'top')).toEqual({ reals: true });
    expect(stepNotationOf(top, 'sign')).toBeNull();
    const parity = build('fn_parity', {
      expr: 'e^x/(1+e^(2x))',
      parity: 'even',
    });
    expect(stepNotationOf(parity, 'rewrite')).toBeNull();
    const lim = build('fn_limit_lines', {
      expr: 'e^x-x-1',
      at: '-inf',
      value: '+inf',
    });
    expect(stepNotationOf(lim, 'limit')).toEqual({ limits: true });
  });
});
