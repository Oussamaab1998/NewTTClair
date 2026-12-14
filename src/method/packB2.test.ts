/**
 * Pack B2 on the board (docs/content/PACK_B2_PLAN.md): the `sys_solve`
 * template, built and checked, its lines judged through `evaluateLine` as a
 * lesson judges them, its keys, its «show me». Pilot: 1s-sys-1.
 */
import { padLayers } from '../lesson/worksheet/keys';
import { evaluateLine, reviewLine } from './frame';
import { lettersOfNode, notationOf, type Graph } from './graph';
import { lineLatex } from './lineChain';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const build = (args: object): Graph =>
  buildGraphFor({ template: 'sys_solve', args: args as never }, { inputs: {} });

const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card: 'solve', credited: new Set(), accepted }).outcome;
};

describe('sys_solve: the content is checked at build', () => {
  it('builds the pilot systems with their claims', () => {
    expect(() => build({ equations: ['3x-y=7', '5x+2y=8'], expect: ['2', '-1'] })).not.toThrow();
    expect(() => build({ equations: ['4x+3y=1', '6x-5y=30'], expect: ['5/2', '-3'] })).not.toThrow();
    expect(() => build({ equations: ['2x-y=3', '-4x+2y=1'], expect: 'none' })).not.toThrow();
    expect(() => build({ equations: ['x+2y=4', '3x+6y=12'], expect: 'infinite' })).not.toThrow();
    expect(() =>
      build({
        equations: ['x/2+y/3=2', '(x+1)/3-(y-1)/2=0'],
        equivalentTo: ['3x+2y=12', '2x-3y=-5'],
        expect: ['2', '3'],
      }),
    ).not.toThrow();
  });
  it('refuses a content mistake', () => {
    expect(() => build({ equations: ['3x-y=7', '5x+2y=8'], expect: ['2', '1'] })).toThrow(/not the solution/);
    expect(() => build({ equations: ['2x-y=3', '-4x+2y=1'], expect: 'infinite' })).toThrow(/none/);
    expect(() => build({ equations: ['xy=7', '5x+2y=8'] })).toThrow(/not linear/);
    expect(() => build({ equations: ['x/2+y/3=2', '(x+1)/3-(y-1)/2=0'], equivalentTo: ['3x+2y=12', '2x-3y=5'] })).toThrow(
      /equivalentTo/,
    );
    expect(() => build({ unknowns: ['x', 'I'], equations: ['x+I=1', 'x-I=0'] })).toThrow(/line letter/);
  });
});

describe('sys_solve on the board (1s-sys-1 Q1)', () => {
  const g = build({ equations: ['3x-y=7', '5x+2y=8'], expect: ['2', '-1'] });
  const line = onBoard(g);
  it('a right line on the way, the set credits, a slip is named', () => {
    expect(line('y=3x-7')).toMatchObject({ kind: 'support' });
    expect(line('S={(2;-1)}', ['y=3x-7', 'x=2', 'y=-1'])).toMatchObject({ kind: 'credit' });
    expect(line('y=3x+7')).toMatchObject({ kind: 'mutation', id: 'sys_sign_moved', misconceptionId: 'mut.sys_sign_moved' });
    expect(line('S={(2;1)}')).toEqual({ kind: 'expr_wrong', where: 'whole' });
    expect(line('xy=')).toMatchObject({ kind: 'unreadable' });
  });
  it('the keys: x and y, and the set keys', () => {
    const node = g.nodes[0]!;
    expect(lettersOfNode(node)).toBe('x');
    expect(notationOf(node)).toEqual({ realLetters: ['x', 'y'], sets: true });
    const keys = padLayers({ letters: 'x', notation: notationOf(node) }).flatMap(l => l.rows.flat());
    expect(keys).toEqual(expect.arrayContaining(['x', 'y', 'S', '{', '}', ';', '∅']));
  });
  it('his lines are drawn as math', () => {
    expect(lineLatex('3x-y=7')).toContain('y');
    expect(lineLatex('S={(2;-1)}')).toBe('S = \\{(2;-1)\\}');
  });
});

describe('sys_solve in a similar question (reviewLine)', () => {
  it('a right line on the way counts with no step, the set settles the step, a slip is named', () => {
    const g = build({ equations: ['3x-y=7', '5x+2y=8'], expect: ['2', '-1'] });
    const table = mutationsFor(g);
    const onTheWay = new Map<string, string[]>();
    const review = (raw: string) => reviewLine(g, table, raw, new Set(), onTheWay);
    expect(review('y=3x-7')).toEqual({ outcome: 'credit' });
    expect(review('x=2')).toEqual({ outcome: 'credit' });
    expect(review('S={(2;-1)}')).toEqual({ outcome: 'credit', nodeId: g.nodes[0]!.id });
    expect(review('y=3x+7')).toMatchObject({ outcome: 'slip', id: 'sys_sign_moved' });
    expect(review('x=5')).toEqual({ outcome: 'other' });
  });
});

describe('three unknowns (identification)', () => {
  it('a, b, c', () => {
    const g = build({ unknowns: ['a', 'b', 'c'], equations: ['a+b+c=6', 'a-b+2c=5', '2a+b-c=1'], expect: ['1', '2', '3'] });
    expect(notationOf(g.nodes[0])).toEqual({ realLetters: ['a', 'b', 'c'], sets: true });
    expect(onBoard(g)('S={(1;2;3)}')).toMatchObject({ kind: 'credit' });
  });
});
