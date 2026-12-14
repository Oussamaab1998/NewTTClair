/**
 * Pack B2.2 on the board (docs/content/PACK_B2_PLAN.md (b) 3-4):
 * `tpl.polynomial` (poly_roots, poly_other_root, poly_rewrite, poly_divide,
 * poly_set) and the table step (poly_sign, tbl_variation, tbl_values),
 * built and checked, their lines judged through `evaluateLine` as a lesson
 * judges them. Pilot: 2s-t1-ch02-1.
 */
import { encodeTable, tableAnswer } from '../engine/signTable';
import { evaluateLine, reviewLine } from './frame';
import { lettersOfNode, notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { setOfTable } from './templatesTable';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const onBoard = (g: Graph, card: string) => {
  const table = mutationsFor(g);
  return (raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
};

describe('poly_roots: 2x² − 5x − 3 = 0 (2s-t1-ch02-1 Q2a)', () => {
  const g = build('poly_roots', { expr: '2x^2-5x-3', expect: ['-1/2', '3'] });
  it('Δ as a line, with the letters a, b, c, and its slip', () => {
    const delta = onBoard(g, 'delta');
    expect(delta('Δ=b^2-4ac=(-5)^2-4*2*(-3)=49')).toMatchObject({ kind: 'credit' });
    expect(delta('Δ=25+24')).toMatchObject({ kind: 'support' });
    expect(delta('Δ=(-5)^2+4*2*(-3)=1')).toMatchObject({ kind: 'mutation', id: 'poly_delta_plus' });
    expect(delta('Δ=50')).toEqual({ kind: 'expr_wrong', where: 'whole' });
    expect(delta('D=49')).toMatchObject({ kind: 'unreadable' });
  });
  it('the roots: x₁ and x₂ lines, or the set; the slips', () => {
    const roots = onBoard(g, 'roots');
    expect(roots('x1=(5-7)/4=-1/2')).toMatchObject({ kind: 'support' });
    expect(roots('x2=(-b+√Δ)/(2a)=(5+7)/4=3', ['x1=(5-7)/4=-1/2'])).toMatchObject({ kind: 'credit' });
    expect(roots('x₂=3', ['x₁=-0,5'])).toMatchObject({ kind: 'credit' });
    expect(roots('S={-1/2;3}')).toMatchObject({ kind: 'credit' });
    // both roots on one line, joined by «et» (or «ou»)
    expect(roots('x1=-1/2 et x2=3')).toMatchObject({ kind: 'credit' });
    expect(roots('x1=-1/2 et x2=(5+7)/2')).toMatchObject({ kind: 'mutation', id: 'poly_root_two_a' });
    expect(roots('S={-1/2}')).toEqual({ kind: 'expr_wrong', where: 'whole' });
    expect(roots('x1=(5-49)/4')).toMatchObject({ kind: 'mutation', id: 'poly_root_no_sqrt' });
    expect(roots('x1=(-5-7)/4')).toMatchObject({ kind: 'mutation', id: 'poly_root_minus_b' });
    expect(roots('x2=(5+7)/2')).toMatchObject({ kind: 'mutation', id: 'poly_root_two_a' });
  });
  it('a content mistake throws; Δ < 0 leaves the roots card a pick', () => {
    expect(() => build('poly_roots', { expr: '2x^2-5x-3', expect: ['1/2', '3'] })).toThrow(/not the roots/);
    expect(() => build('poly_roots', { expr: '2x^2-5x-3', expect: 'none' })).toThrow(/expect none/);
    const none = build('poly_roots', { sum: 7, product: 13, variable: 'X', expect: 'none' });
    expect(none.nodes.map(n => n.id)).toEqual(['delta']);
    expect(onBoard(none, 'delta')('Δ=49-52=-3')).toMatchObject({ kind: 'credit' });
  });
  it('a double root may be written with the bare letter (sum 6, product 9)', () => {
    const dbl = build('poly_roots', { sum: 6, product: 9, variable: 'X', expect: ['3'] });
    const roots = onBoard(dbl, 'roots');
    expect(roots('X=3')).toMatchObject({ kind: 'credit' });
    expect(roots('X0=3')).toMatchObject({ kind: 'credit' });
    expect(roots('X=-3')).not.toMatchObject({ kind: 'credit' });
    const two = onBoard(g, 'roots');
    expect(two('x=3')).toMatchObject({ kind: 'unreadable' });
  });
  it('two reals of sum 7 and product 11 (Q5b): the set with √5', () => {
    const sp = build('poly_roots', { sum: 7, product: 11, variable: 'X', expect: ['(7-sqrt(5))/2', '(7+sqrt(5))/2'] });
    expect(sp.cards).toContain('equation');
    expect(onBoard(sp, 'delta')('Δ=7^2-4*11=5')).toMatchObject({ kind: 'credit' });
    const roots = onBoard(sp, 'roots');
    expect(roots('S={(7-√5)/2;(7+√5)/2}')).toMatchObject({ kind: 'credit' });
    expect(roots('S={7/2-√5/2;(7+sqrt(5))/2}')).toMatchObject({ kind: 'credit' });
    expect(roots('X1=(7-√(5))/2', [])).toMatchObject({ kind: 'support' });
  });
  it('the keys: x, Δ and a b c, the set keys', () => {
    const n = g.nodes.find(x => x.id === 'roots')!;
    expect(lettersOfNode(n)).toBe('x');
    expect(notationOf(n)).toEqual({ constants: ['Δ', 'a', 'b', 'c'], sets: true });
  });
  it('a similar question line is credited by the review', () => {
    expect(reviewLine(g, mutationsFor(g), 'Δ=49', new Set())).toMatchObject({ outcome: 'credit' });
  });
});

describe('poly_other_root: 3x² + 7x − 10 = 0, 1 is a root (Q5a)', () => {
  const g = build('poly_other_root', { expr: '3x^2+7x-10', known: 1, other: '-10/3' });
  it('the check line, then the other root by the product', () => {
    const check = onBoard(g, 'check');
    expect(check('3*1^2+7*1-10=0')).toMatchObject({ kind: 'credit' });
    expect(check('a+b+c=3+7-10=0')).toMatchObject({ kind: 'credit' });
    const other = onBoard(g, 'other');
    expect(other('x1*x2=c/a=-10/3')).toMatchObject({ kind: 'support' });
    expect(other("x''=-10/3")).toMatchObject({ kind: 'credit' });
    expect(other('x2=10/3')).toMatchObject({ kind: 'mutation', id: 'poly_product_sign' });
    expect(other('x1+x2=7/3')).toMatchObject({ kind: 'mutation', id: 'poly_sum_sign' });
  });
  it('a wrong known root or other root throws', () => {
    expect(() => build('poly_other_root', { expr: '3x^2+7x-10', known: 2 })).toThrow(/not a root/);
    expect(() => build('poly_other_root', { expr: '3x^2+7x-10', known: 1, other: '10/3' })).toThrow(/other root/);
  });
});

describe('poly_rewrite and poly_divide', () => {
  it('canonical form (Q1a) and factored form (Q2b), the engine’s goals', () => {
    const c = build('poly_rewrite', { expr: '2x^2-5x-3', to: 'canonical', name: 'f' });
    const line = onBoard(c, 'rewrite');
    expect(line('f(x)=2(x^2-5/2x)-3=2((x-5/4)^2-25/16)-3')).toMatchObject({ kind: 'support' });
    expect(line('f(x)=2(x-5/4)^2-49/8')).toMatchObject({ kind: 'credit' });
    const f = build('poly_rewrite', { expr: '2x^2-5x-3', to: 'factored', goals: ['2(x+1/2)(x-3)'] });
    expect(onBoard(f, 'rewrite')('f(x)=(2x+1)(x-3)')).toMatchObject({ kind: 'credit' });
    expect(() => build('poly_rewrite', { expr: '2x^2-5x-3', to: 'factored', goals: ['(2x-1)(x+3)'] })).toThrow(/is not/);
    expect(() => build('poly_rewrite', { expr: 'x^2+1', to: 'factored' })).toThrow(/no factored form/);
    // degree 3: the content's factored form, checked equal (1s-alg-2 2: x³ − 27)
    const cube = build('poly_rewrite', { expr: 'x^3-27', to: 'factored', goals: ['(x-3)(x^2+3x+9)'] });
    expect(onBoard(cube, 'rewrite')('x^3-27=(x-3)(x^2+3x+9)')).toMatchObject({ kind: 'credit' });
    expect(() => build('poly_rewrite', { expr: 'x^3-27', to: 'factored' })).toThrow(/needs goals/);
    expect(() => build('poly_rewrite', { expr: 'x^3-27', to: 'factored', goals: ['(x-3)(x^2+9)'] })).toThrow();
  });
  it('a known root: P(2) = 0, then P(x) = (x − 2)(x² + 3x − 2)', () => {
    const g = build('poly_divide', { expr: 'x^3+x^2-8x+4', root: 2, name: 'P', quotient: 'x^2+3x-2' });
    expect(onBoard(g, 'check')('P(2)=8+4-16+4=0')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'check')('P(2)=0')).toMatchObject({ kind: 'support' });
    expect(onBoard(g, 'factor')('P(x)=(x-2)(x^2+3x-2)')).toMatchObject({ kind: 'credit' });
    expect(() => build('poly_divide', { expr: 'x^3+x^2-8x+4', root: 1 })).toThrow(/not a root/);
    expect(() => build('poly_divide', { expr: 'x^3+x^2-8x+4', root: 2, quotient: 'x^2+3x+2' })).toThrow(/quotient/);
  });
});

describe('poly_sign: the table step and its set (Q3a, Q3b)', () => {
  const g = build('poly_sign', {
    factors: [{ expr: '2x^2-5x-3', label: '2x^2-5x-3' }, { expr: 'x-1', den: true }],
    label: '\\frac{2x^2-5x-3}{x-1}',
    start: '(2x^2-5x-3)/(x-1)>=0',
    exclude: [1],
  });
  it('the engine’s set, checked by fn_equiv', () => {
    const m = g.nodes[0]!.table!.board.model;
    if (m.kind !== 'sign') throw new Error('sign');
    expect(setOfTable(m, '>=')).toBe('S=[-1/2;1[∪[3;+∞[');
    expect(setOfTable(m, '<')).toBe('S=]-∞;-1/2[∪]1;3[');
  });
  it('his table on the board: on the way, finished, a row off', () => {
    const m = g.nodes[0]!.table!.board.model;
    const table = onBoard(g, 'table');
    expect(table(encodeTable(tableAnswer(m)))).toMatchObject({ kind: 'credit' });
    expect(table('tableau x: -1/2;1;3')).toMatchObject({ kind: 'support' });
    expect(table('tableau x: -1/2;3')).toMatchObject({
      kind: 'expr_wrong',
      place: { code: 'table_x_missing', label: 'x' },
    });
    expect(notationOf(g.nodes[0])).toHaveProperty('table');
  });
  it('the set line', () => {
    const solve = onBoard(g, 'solve');
    expect(solve('S=[-1/2;1[∪[3;+∞[')).toMatchObject({ kind: 'credit' });
    expect(solve('S=[-1/2;1]∪[3;+∞[')).toMatchObject({ kind: 'mutation' });
  });
  it('one factor (Q3a): f(x) ≤ 0', () => {
    const one = build('poly_sign', { factors: [{ expr: '2x^2-5x-3' }], label: 'f(x)', start: '2x^2-5x-3<=0' });
    expect(onBoard(one, 'solve')('S=[-1/2;3]')).toMatchObject({ kind: 'credit' });
    expect(onBoard(one, 'solve')('-1/2≤x≤3')).toMatchObject({ kind: 'credit' });
  });
  it('variation and values tables', () => {
    const v = build('tbl_variation', { expr: 'x^2-4x+1', points: ['2'], values: ['-3'] });
    expect(onBoard(v, 'table')('tableau x: 2 | f: ↘ -3 ↗')).toMatchObject({ kind: 'credit' });
    const t = build('tbl_values', { expr: 'x^2-1', xs: ['-1', '0', '2'] });
    expect(onBoard(t, 'table')('tableau x: -1;0;2 | f: 0 -1 3')).toMatchObject({ kind: 'credit' });
  });
});
