/**
 * Pack B2.4 on the board (docs/content/PACK_B2_PLAN.md (b) 7 to 9): the
 * templates `aff_function`, `fn_variation_def` and `ref_curve`, built and
 * checked, their lines judged through `evaluateLine` as a lesson judges
 * them, their keys and their «show me». Pilots: 1s-aff-1, 2s-fref-1.
 */
import { padLayers } from '../lesson/worksheet/keys';
import { evaluateLine, reviewLine } from './frame';
import { lettersOfNode, notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { relationReveal } from './relationLine';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string, accepted: string[] = [], credited: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(credited), accepted }).outcome;
};

// ---------------------------------------------------------------------------
// aff_function (1s-aff-1).

describe('aff_function: the content is checked at build', () => {
  it('builds from two values, from two points, from one value', () => {
    const g = build('aff_function', { values: [[-2, 7], [4, -2]], expect: { a: '-3/2', b: '4' } });
    expect(g.cards).toEqual(['slope', 'intercept', 'function']);
    expect(g.nodes.map(n => [n.id, n.value])).toEqual([
      ['slope', [-3, 2]],
      ['intercept', [4, 1]],
      ['function', [0, 1]],
    ]);
    expect(() => build('aff_function', { name: 'g', coef: ['c', 'd'], values: [[-2, -9], [4, 6]], expect: { a: '5/2', b: -4 } })).not.toThrow();
    const lin = build('aff_function', { linear: true, values: [[-4, 6]], expect: { a: '-3/2' } });
    expect(lin.cards).toEqual(['slope', 'function']);
  });
  it('refuses a content mistake', () => {
    expect(() => build('aff_function', { values: [[-2, 7], [4, -2]], expect: { a: '3/2' } })).toThrow(/expect.a/);
    expect(() => build('aff_function', { values: [[-2, 7], [4, -2]], expect: { b: 7 } })).toThrow(/expect.b/);
    expect(() => build('aff_function', { values: [[1, 7], [1, -2]] })).toThrow(/same x/);
    expect(() => build('aff_function', { values: [[-2, 7], [4, -2]], goals: ['-3/2x-4'] })).toThrow(/form/);
    expect(() => build('aff_function', { linear: true, values: [[0, 6]] })).toThrow(/value at 0/);
  });
});

describe('aff_function on the board (1s-aff-1 Q1a)', () => {
  const g = build('aff_function', { values: [[-2, 7], [4, -2]] });
  const line = onBoard(g);
  it('a, then b, then f(x)', () => {
    expect(line('slope', '(-2-7)/(4-(-2))=-9/6=-3/2')).toMatchObject({ kind: 'credit' });
    expect(line('intercept', '7-(-3/2)*(-2)=7-3=4')).toMatchObject({ kind: 'credit' });
    expect(line('function', '-3/2x+4')).toMatchObject({ kind: 'credit' });
    expect(line('function', '-1.5x+4')).toMatchObject({ kind: 'credit' });
  });
  it('names the slope upside down and the sign of b', () => {
    expect(line('slope', '(4-(-2))/(-2-7)=-2/3')).toMatchObject({ kind: 'mutation', id: 'affine_slope_inverted' });
    expect(line('intercept', '7+(-3/2)*(-2)=10')).toMatchObject({ kind: 'mutation', id: 'affine_intercept_sign' });
  });
  it('a wrong function line is wrong', () => {
    expect(line('function', '-3/2x-4')).not.toMatchObject({ kind: 'credit' });
  });
});

describe('aff_function, the difference (1s-aff-1 Q1d)', () => {
  const g = build('aff_function', { values: [[-2, 7], [4, -2]], difference: [103, 100] });
  const line = onBoard(g);
  it('cards and the value', () => {
    expect(g.cards).toEqual(['rule', 'difference']);
    expect(g.nodes[0]!.value).toEqual([-9, 2]);
    expect(g.nodes[0]!.label).toBe('f(103) - f(100)');
  });
  it('the calculation credits, the bare value does not, the order is named', () => {
    expect(line('difference', '-3/2*(103-100)=-9/2')).toMatchObject({ kind: 'credit' });
    expect(line('difference', '-9/2')).not.toMatchObject({ kind: 'credit' });
    expect(line('difference', '-3/2*(100-103)=9/2')).toMatchObject({ kind: 'mutation', id: 'affine_difference_order' });
  });
});

// ---------------------------------------------------------------------------
// fn_variation_def (2s-fref-1 A2a, B1a, 2s-gen-3 1b).

describe('fn_variation_def: the content is checked at build', () => {
  it('builds the parabola in two pieces with its top', () => {
    const g = build('fn_variation_def', {
      expr: '-2x^2+8x-6',
      pieces: [
        { on: { from: '-inf', to: 2, toOpen: false }, direction: 'increasing' },
        { on: { from: 2, to: '+inf', fromOpen: false }, direction: 'decreasing' },
      ],
      top: { at: 2, value: 2 },
    });
    expect(g.cards).toEqual(['sign', 'sign2', 'top', 'conclude']);
    expect(g.nodes.find(n => n.id === 'top')!.value).toEqual([2, 1]);
  });
  it('refuses a wrong direction, a wrong difference, a wrong top', () => {
    expect(() =>
      build('fn_variation_def', {
        expr: '-2x^2+8x-6',
        pieces: [{ on: { from: '-inf', to: 2, toOpen: false }, direction: 'decreasing' }],
      }),
    ).toThrow(/not decreasing/);
    expect(() =>
      build('fn_variation_def', {
        expr: 'x^2-4x',
        difference: { target: '(a-b)*(a+b+4)' },
        pieces: [{ on: { from: 2, to: '+inf', fromOpen: false }, direction: 'increasing' }],
      }),
    ).toThrow(/is not f\(a\)-f\(b\)/);
    expect(() =>
      build('fn_variation_def', {
        expr: '-2x^2+8x-6',
        pieces: [{ on: { from: 2, to: '+inf', fromOpen: false }, direction: 'decreasing' }],
        top: { at: 2, value: 3 },
      }),
    ).toThrow(/top.value/);
  });
});

describe('fn_variation_def on the board', () => {
  const g = build('fn_variation_def', {
    expr: 'x^2-4x',
    difference: { target: '(a-b)*(a+b-4)' },
    pieces: [
      { on: { from: '-inf', to: 2, toOpen: false }, direction: 'decreasing' },
      { on: { from: 2, to: '+inf', fromOpen: false }, direction: 'increasing' },
    ],
  });
  const line = onBoard(g);
  it('f(a) − f(b) factored, a line in a and b', () => {
    expect(line('difference', 'a^2-4a-(b^2-4b)=(a-b)(a+b)-4(a-b)=(a-b)(a+b-4)')).toMatchObject({ kind: 'credit' });
  });
  it('the signs on the region, then the claim (either form) credits', () => {
    expect(line('sign', 'a-b≤0')).toMatchObject({ kind: 'support' });
    expect(line('sign', 'a+b-4≤0')).toMatchObject({ kind: 'support' });
    expect(line('sign', '(a-b)(a+b-4)≥0')).toMatchObject({ kind: 'credit' });
    expect(line('sign', 'f(a)-f(b)≥0')).toMatchObject({ kind: 'credit' });
    expect(line('sign', 'f(a)≥f(b)')).toMatchObject({ kind: 'credit' });
    expect(line('sign2', 'f(a)≤f(b)')).toMatchObject({ kind: 'credit' });
  });
  it('a sign taken the wrong way is named; a false line too', () => {
    expect(line('sign', 'a-b≥0')).toMatchObject({ kind: 'mutation', id: 'ineq_direction' });
    expect(line('sign', 'f(a)≤f(b)')).toMatchObject({ kind: 'mutation', id: 'ineq_direction' });
    expect(line('sign', 'a+b-3≤0')).toMatchObject({ kind: 'mutation', id: 'ineq_false_somewhere' });
    expect(line('sign', 'a+b-4=a-b')).toMatchObject({ kind: 'mismatch' });
  });
  it('the keys: a and b, the relations, the name f', () => {
    const node = g.nodes.find(n => n.id === 'sign')!;
    expect(lettersOfNode(node)).toBe('x');
    expect(notationOf(node)).toMatchObject({ relations: true, realLetters: ['a', 'b'], names: ['f'] });
    expect(padLayers({ letters: 'x', notation: notationOf(node)! })[0]!.rows[0]).toContain('a');
    expect(relationReveal(node.relation!)).toBe('f(a)≥f(b)');
  });
  it('a similar question’s line is reviewed', () => {
    expect(reviewLine(g, mutationsFor(g), 'f(a)≥f(b)', new Set())).toMatchObject({ outcome: 'credit' });
  });
});

describe('fn_variation_def: composition with √ (2s-fref-1 B1a)', () => {
  const g = build('fn_variation_def', {
    name: 'g',
    expr: 'sqrt(x+4)',
    pieces: [{ on: { from: -4, to: '+inf', fromOpen: false }, direction: 'increasing' }],
  });
  const line = onBoard(g);
  it('a + 4 ≤ b + 4, then √(a + 4) ≤ √(b + 4)', () => {
    expect(line('sign', '0≤a+4≤b+4')).toMatchObject({ kind: 'support' });
    expect(line('sign', 'sqrt(a+4)≤sqrt(b+4)')).toMatchObject({ kind: 'credit' });
    expect(line('sign', 'g(a)≤g(b)')).toMatchObject({ kind: 'credit' });
  });
});

// ---------------------------------------------------------------------------
// ref_curve (2s-fref-1 A1, A2c, B1b; 2s-fref-3 1c).

describe('ref_curve: the content is checked at build', () => {
  it('a parabola: the canonical form, the vertex, the axis', () => {
    const g = build('ref_curve', {
      expr: '-2x^2+8x-6',
      kind: 'parabola',
      canonical: { target: '-2(x-2)^2+2' },
    });
    expect(g.cards).toEqual(['form', 'vertex', 'axis', 'conclude']);
    const v = Object.fromEntries(g.nodes.map(n => [n.id, n.value]));
    expect(v.vertexX).toEqual([2, 1]);
    expect(v.vertexY).toEqual([2, 1]);
    expect(v.axis).toEqual([2, 1]);
  });
  it('a hyperbola: the centre and the asymptotes', () => {
    const g = build('ref_curve', { expr: '(2x-1)/(x-1)', kind: 'hyperbola', centre: [1, 2] });
    expect(g.cards).toEqual(['centre', 'asymptotes', 'conclude']);
    expect(() => build('ref_curve', { expr: '(2x-1)/(x-1)', kind: 'hyperbola', centre: [1, 1] })).toThrow(/centre/);
  });
  it('refuses a wrong canonical form, a non-trinôme, a wrong image', () => {
    expect(() =>
      build('ref_curve', { expr: '-2x^2+8x-6', kind: 'parabola', canonical: { target: '-2(x+2)^2+2' } }),
    ).toThrow(/canonical/);
    expect(() => build('ref_curve', { expr: 'x^3', kind: 'parabola' })).toThrow(/trinôme/);
    expect(() =>
      build('ref_curve', {
        expr: '-2x^2+8x-6',
        image: { from: '-2x^2', to: '-2x^2+8x-6', transform: { translation: [2, -2] } },
      }),
    ).toThrow(/image/);
  });
});

describe('ref_curve on the board', () => {
  const g = build('ref_curve', { expr: '-2x^2+8x-6', kind: 'parabola', canonical: { target: '-2(x-2)^2+2' } });
  const line = onBoard(g);
  it('the canonical form as lines in x', () => {
    expect(line('form', '-2(x^2-4x+3)=-2((x-2)^2-1)=-2(x-2)^2+2')).toMatchObject({ kind: 'credit' });
  });
  it('the vertex coordinates and the axis, the sign slip', () => {
    expect(line('vertex', '2')).toMatchObject({ kind: 'credit' });
    expect(line('axis', '2')).toMatchObject({ kind: 'credit' });
    expect(line('axis', '-2')).toMatchObject({ kind: 'mutation', id: 'vertex_sign' });
  });
});

describe('ref_curve: a curve’s image', () => {
  const homothety = build('ref_curve', {
    expr: '-2x^2',
    image: { from: 'x^2', to: '-2x^2', transform: { homothety: { ratio: '-1/2' } } },
  });
  const h = onBoard(homothety);
  it('the homothety of ratio −1/2 (2s-fref-1 A1b)', () => {
    expect(homothety.cards).toEqual(['map', 'image', 'conclude']);
    expect(h('image', "x=-2x'")).toMatchObject({ kind: 'support' });
    expect(h('image', 'y=-2Y')).toMatchObject({ kind: 'support' });
    expect(h('image', 'y=x^2⇔-2Y=(-2X)^2=4X^2⇔Y=-2X^2')).toMatchObject({ kind: 'credit' });
    expect(h('image', "y'=-2x'^2")).toMatchObject({ kind: 'credit' });
    expect(h('image', 'x=-X/2')).toMatchObject({ kind: 'mutation', id: 'curve_ratio_inverted' });
    expect(h('image', 'Y=2X^2')).toMatchObject({ kind: 'mismatch' });
  });
  const translation = build('ref_curve', {
    expr: '-2x^2+8x-6',
    image: { from: '-2x^2', to: '-2x^2+8x-6', transform: { translation: [2, 2] } },
  });
  const t = onBoard(translation);
  it('the translation of vector OS (2s-fref-1 A1c)', () => {
    expect(t('image', 'X=x+2')).toMatchObject({ kind: 'support' });
    expect(t('image', 'Y-2=-2(X-2)^2')).toMatchObject({ kind: 'support' });
    expect(t('image', 'Y=f(X)')).toMatchObject({ kind: 'credit' });
    expect(t('image', 'Y+2=-2(X+2)^2')).toMatchObject({ kind: 'mutation', id: 'curve_opposite_vector' });
  });
  const sym = build('ref_curve', {
    expr: '2x^2-8x+6',
    name: 'g',
    kind: 'parabola',
    point: "S'",
    image: { from: '-2x^2+8x-6', to: '2x^2-8x+6', transform: { symmetry: 'x' } },
  });
  it('the symmetric about the x-axis and its vertex (2s-fref-1 A2c)', () => {
    expect(sym.cards).toEqual(['map', 'image', 'vertex', 'axis', 'conclude']);
    const v = Object.fromEntries(sym.nodes.map(n => [n.id, n.value]));
    expect([v.vertexX, v.vertexY]).toEqual([[2, 1], [-2, 1]]);
  });
  const sqrt = build('ref_curve', {
    expr: 'sqrt(x+4)',
    name: 'g',
    image: {
      from: 'sqrt(x)',
      fromOn: { from: 0, to: '+inf', fromOpen: false },
      to: 'sqrt(x+4)',
      toOn: { from: -4, to: '+inf', fromOpen: false },
      transform: { translation: [-4, 0] },
    },
  });
  it('the translation of vector −4i (2s-fref-1 B1b)', () => {
    const s = onBoard(sqrt);
    expect(s('image', 'X=x-4')).toMatchObject({ kind: 'support' });
    expect(s('image', 'y=sqrt(x)⇔Y=sqrt(X+4)')).toMatchObject({ kind: 'credit' });
    expect(s('image', 'Y=sqrt(X-4)')).toMatchObject({ kind: 'mutation', id: 'curve_opposite_vector' });
    const node = sqrt.nodes.find(n => n.id === 'image')!;
    expect(notationOf(node)).toMatchObject({ realLetters: ['x', 'y', 'X', 'Y'] });
    expect(relationReveal(node.relation!)).toBe('Y=sqrt(X+4)');
  });
});

describe('fn_variation_def: a table in pieces, checked only (2s-gen-3 3b)', () => {
  it('four pieces of |f|, none written: the content is checked, the cards are picks', () => {
    const g = build('fn_variation_def', {
      name: 'h',
      expr: 'abs(x^2-4x+3)',
      pieces: [
        { on: { from: '-inf', to: 1, toOpen: false }, direction: 'decreasing', write: false },
        { on: { from: 1, to: 2, fromOpen: false, toOpen: false }, direction: 'increasing', write: false },
        { on: { from: 2, to: 3, fromOpen: false, toOpen: false }, direction: 'decreasing', write: false },
        { on: { from: 3, to: '+inf', fromOpen: false }, direction: 'increasing', write: false },
      ],
    });
    expect(g.cards).toEqual(['conclude']);
    expect(() =>
      build('fn_variation_def', {
        expr: 'abs(x^2-4x+3)',
        pieces: [{ on: { from: 1, to: 2, fromOpen: false, toOpen: false }, direction: 'decreasing', write: false }],
      }),
    ).toThrow(/not decreasing/);
  });
});
