/**
 * Pack B2.1, the rest of `line.system` (docs/content/PACK_B2_PLAN.md (b) 1):
 * a parameter m (one case, and the general case checked at sample values),
 * Cramer's named lines D, Dx, Dy, and `sys_change` (a system in capitals X,
 * Y, then back to x and y).
 */
import { frac } from '../engine/rational';
import { rootsOf } from '../engine/separable';
import { polynomialOf, rootsAreAll } from '../engine/systemParam';
import { parseExpression } from '../engine/expression';
import { padLayers } from '../lesson/worksheet/keys';
import { notationOf, type Graph } from './graph';
import { lineLatex } from './lineChain';
import { judgeSystemLine, systemReveal } from './systemLine';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });
const sys = (args: object, id = 'system') =>
  build('sys_solve', args).nodes.find(n => n.id === id)!.system!;
const done = { kind: 'accepted', final: true };
const onWay = { kind: 'accepted', final: false };

describe('the engine: D(m) as a polynomial, its roots all named', () => {
  it('m² − 1 from its values; ±1 are all its roots; 1 alone is not', () => {
    const p = polynomialOf(q => [q[0] * q[0] - q[1] * q[1], q[1] * q[1]] as const);
    expect(p).toEqual([frac(-1), frac(0), frac(1)]);
    expect(rootsAreAll(p!, [frac(1), frac(-1)])).toBe(true);
    expect(rootsAreAll(p!, [frac(1)])).toBe(false);
    // m² + 1: no real root.
    expect(rootsAreAll([frac(1), frac(0), frac(1)], [])).toBe(true);
  });

  it('rootsOf undoes |u|, u², √u, k/u and affine pieces', () => {
    const g = (t: string, v = 'x') => {
      const p = parseExpression(t, { variables: [v] });
      if (!p.ok) {
        throw new Error(t);
      }
      return p.ast;
    };
    expect(rootsOf(g('abs(x)'), 'x', 2)).toEqual([-2, 2]);
    expect(rootsOf(g('y^2', 'y'), 'y', 3)).toEqual([-Math.sqrt(3), Math.sqrt(3)]);
    expect(rootsOf(g('sqrt(y)', 'y'), 'y', 3)).toEqual([9]);
    expect(rootsOf(g('sqrt(y)', 'y'), 'y', -1)).toEqual([]);
    expect(rootsOf(g('1/(x-1)'), 'x', 2)).toEqual([1.5]);
    expect(rootsOf(g('abs(2x-1)'), 'x', 3)).toEqual([-1, 2]);
    expect(rootsOf(g('x^2'), 'x', -1)).toEqual([]);
    expect(rootsOf(g('x^3'), 'x', 8)).toBeNull();
  });
});

describe('a parameter m', () => {
  // 3s-discret-sys-5 shape: mx + y = 2, x + my = 2; D = m² − 1.
  const eqs = ['m*x+y=2', 'x+m*y=2'];

  it('the general case: lines in m judged at every sample value', () => {
    const spec = sys({ equations: eqs, param: { name: 'm', except: ['1', '-1'] }, cramer: true });
    expect(judgeSystemLine(spec, [], 'D=m^2-1')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'D=m^2-1=(m-1)(m+1)')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'D=m^2+1')).toMatchObject({ kind: 'wrong' });
    expect(judgeSystemLine(spec, [], 'Dx=2m-2')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], '(m+1)x=2')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'x=2/(m+1)')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'x=Dx/D')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'x=2/(m-1)')).toMatchObject({ kind: 'wrong' });
    expect(judgeSystemLine(spec, [], 'S={(2/(m+1);2/(m+1))}')).toEqual(done);
    expect(judgeSystemLine(spec, [], 'S={(2/(m+1);2/(m-1))}')).toMatchObject({ kind: 'wrong' });
    // The pad: x, y, m and D.
    const n = notationOf(build('sys_solve', { equations: eqs, param: { name: 'm', except: ['1', '-1'] }, cramer: true }).nodes[0]);
    expect(n?.realLetters).toEqual(['x', 'y', 'm', 'D']);
    expect(padLayers({ letters: 'x', notation: n })[0]!.rows.flat()).toEqual(
      expect.arrayContaining(['y', 'm', 'D']),
    );
  });

  it('the content must name every value where D(m) = 0', () => {
    expect(() => sys({ equations: eqs, param: { name: 'm', except: ['1'] } })).toThrow(
      /except is not exactly/,
    );
    expect(() => sys({ equations: eqs, param: { name: 'm', except: ['1', '-1'] }, expect: ['2/(m+1)', '2/(m+1)'] })).not.toThrow();
    expect(() => sys({ equations: eqs, param: { name: 'm', except: ['1', '-1'] }, expect: ['2/(m+1)', '2/(m-1)'] })).toThrow(
      /not the solution for every m/,
    );
    expect(() => sys({ equations: eqs, param: { name: 'x', except: [] } })).toThrow(/param.name/);
  });

  it('one case: m = 1 (a family), m = −1 (no solution)', () => {
    const one = sys({ equations: eqs, param: { name: 'm', at: '1' }, expect: 'infinite' });
    expect(judgeSystemLine(one, [], 'x+y=2')).toEqual(onWay);
    expect(judgeSystemLine(one, [], 'S={(x;2-x),x∈ℝ}')).toEqual(done);
    const minus = sys({ equations: eqs, param: { name: 'm', at: '-1' }, expect: 'none' });
    expect(judgeSystemLine(minus, [], '-x+y=2')).toEqual(onWay);
    expect(judgeSystemLine(minus, [], 'S=∅')).toEqual(done);
    expect(() => sys({ equations: eqs, param: { name: 'm', at: '1' }, expect: 'none' })).toThrow();
  });

  it('1s-sys-3 Q3: (Tm) equivalent to y = (m/2)x and (m/2 + 2/3)x = 13/3, for every m', () => {
    const spec = sys({
      equations: ['2x+3y=13', 'm*x-2y=0'],
      equivalentTo: ['y=(m/2)x', '(m/2+2/3)x=13/3'],
      param: { name: 'm', except: ['-4/3'] },
    });
    expect(judgeSystemLine(spec, [], '2x+3(m/2)x=13')).toEqual(onWay);
    expect(judgeSystemLine(spec, ['2x+3(m/2)x=13'], 'y=(m/2)x ⇔ (m/2+2/3)x=13/3')).toEqual(done);
    // The case m = −4/3: no solution.
    const none = sys({ equations: ['2x+3y=13', 'm*x-2y=0'], param: { name: 'm', at: '-4/3' }, expect: 'none' });
    expect(judgeSystemLine(none, [], '0x=13/3')).toEqual(onWay);
    expect(judgeSystemLine(none, [], 'S=∅')).toEqual(done);
  });
});

describe('Cramer: D, Dx, Dy as named lines', () => {
  // 3x − y = 7, 5x + 2y = 8: D = 11, Dx = 22, Dy = −11.
  const spec = sys({ equations: ['3x-y=7', '5x+2y=8'], cramer: true });

  it('each named line is the engine’s determinant', () => {
    expect(judgeSystemLine(spec, [], 'D=3*2-(-1)*5=11')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'Dx=7*2-(-1)*8=22')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'Dy=3*8-7*5=-11')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'x=Dx/D=22/11=2')).toEqual(onWay);
    expect(judgeSystemLine(spec, [], 'S={(2;-1)}')).toEqual(done);
    expect(lineLatex('Dx=22')).toContain('22');
  });

  it('names the slips: a sum for the difference, the wrong column', () => {
    expect(judgeSystemLine(spec, [], 'D=3*2+(-1)*5')).toEqual({ kind: 'wrong', slip: 'sys_det_plus' });
    expect(judgeSystemLine(spec, [], 'Dx=-11')).toEqual({ kind: 'wrong', slip: 'sys_cramer_column' });
    expect(judgeSystemLine(spec, [], 'Dy=11')).toEqual({ kind: 'wrong', slip: 'sys_cramer_column' });
    expect(judgeSystemLine(spec, [], 'D=12')).toEqual({ kind: 'wrong' });
  });

  it('Cramer asks for a square system in small letters', () => {
    expect(() => sys({ equations: ['3x-y=7'], cramer: true })).toThrow(/as many equations/);
  });
});

describe('sys_change: a system in X and Y, then back (1s-sys-3 Q2)', () => {
  const base = { equations: ['2X+3Y=13', '3X-2Y=0'], capitals: ['X', 'Y'] };

  it('(Σ1) X = |x|, Y = y²: the system in X, Y, then four couples', () => {
    const g = build('sys_change', {
      ...base,
      defs: ['abs(x)', 'y^2'],
      back: 'S={(2;sqrt(3));(2;-sqrt(3));(-2;sqrt(3));(-2;-sqrt(3))}',
    });
    const top = g.nodes.find(n => n.id === 'system')!.system!;
    expect(judgeSystemLine(top, [], '(X;Y)=(2;3)')).toEqual(done);
    expect(judgeSystemLine(top, [], 'S={(3;2)}')).toEqual({ kind: 'wrong', slip: 'sys_couple_swapped' });
    const back = g.nodes.find(n => n.id === 'back')!.system!;
    expect(judgeSystemLine(back, [], 'X=abs(x)')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'abs(x)=2')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'x=2 ou x=-2')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'y^2=3 ⇔ y=sqrt(3) ou y=-sqrt(3)')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'y=sqrt(3)')).toEqual({ kind: 'wrong', slip: 'sys_root_lost' });
    expect(judgeSystemLine(back, [], 'x=2 ou x=-2 ou x=5')).toMatchObject({ kind: 'wrong' });
    expect(judgeSystemLine(back, [], '2abs(x)+3y^2=13')).toEqual(onWay);
    expect(judgeSystemLine(back, [], '(2;sqrt(3))')).toEqual(onWay);
    expect(
      judgeSystemLine(back, [], 'S={(-2;-sqrt(3));(2;sqrt(3));(-2;sqrt(3));(2;-sqrt(3))}'),
    ).toEqual(done);
    expect(judgeSystemLine(back, [], 'S={(2;sqrt(3));(-2;-sqrt(3))}')).toMatchObject({ kind: 'wrong' });
    expect(systemReveal(back)).toBe('S={(2;sqrt(3));(2;-sqrt(3));(-2;sqrt(3));(-2;-sqrt(3))}');
    // The pad: x, y, and the capitals X, Y beside them.
    expect(notationOf(g.nodes[1])?.realLetters).toEqual(['x', 'y', 'X', 'Y']);
  });

  it('(Σ2) X = 1/(x − 1), Y = √y: (3/2 ; 9)', () => {
    const g = build('sys_change', { ...base, defs: ['1/(x-1)', 'sqrt(y)'], back: 'S={(3/2;9)}' });
    const back = g.nodes.find(n => n.id === 'back')!.system!;
    expect(judgeSystemLine(back, [], '1/(x-1)=2')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'x-1=1/2')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'y=9')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'y=3')).toMatchObject({ kind: 'wrong' });
    expect(judgeSystemLine(back, [], 'S={(3/2;9)}')).toEqual(done);
  });

  it('(Σ3) X = x + y, Y = x − y: a linear system again', () => {
    const g = build('sys_change', { ...base, defs: ['x+y', 'x-y'], back: 'S={(5/2;-1/2)}' });
    const back = g.nodes.find(n => n.id === 'back')!.system!;
    expect(back.separable).toBeUndefined();
    expect(judgeSystemLine(back, [], 'X=x+y')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'x+y=2')).toEqual(onWay);
    expect(judgeSystemLine(back, [], '2x=5')).toEqual(onWay);
    expect(judgeSystemLine(back, [], '2x=6')).toMatchObject({ kind: 'wrong' });
    expect(judgeSystemLine(back, [], 'S={(5/2;-1/2)}')).toEqual(done);
  });

  it('new unknowns in small letters: x = a², y = b, z = 1/c, three letters, two triples', () => {
    const g = build('sys_change', {
      capitals: ['x', 'y', 'z'],
      unknowns: ['a', 'b', 'c'],
      equations: ['x+y+z=6', 'x-y=-1', 'y+z=5'],
      defs: ['a^2', 'b', '1/c'],
      back: 'S={(1;2;1/3);(-1;2;1/3)}',
    });
    const back = g.nodes.find(n => n.id === 'back')!.system!;
    expect(judgeSystemLine(back, [], 'a^2=1')).toEqual(onWay);
    expect(judgeSystemLine(back, [], 'a=1')).toEqual({ kind: 'wrong', slip: 'sys_root_lost' });
    expect(judgeSystemLine(back, [], 'S={(-1;2;1/3);(1;2;1/3)}')).toEqual(done);
  });

  it('refuses a wrong back set, a form it cannot undo, an undeclared capital', () => {
    expect(() =>
      build('sys_change', { ...base, defs: ['abs(x)', 'y^2'], back: 'S={(2;sqrt(3));(-2;sqrt(3))}' }),
    ).toThrow(/not the engine/);
    expect(() =>
      build('sys_change', { ...base, defs: ['x^3', 'y^2'], back: 'S={(1;1)}' }),
    ).toThrow();
    expect(() =>
      build('sys_change', { ...base, capitals: ['S', 'Y'], defs: ['x', 'y'], back: 'S={(2;3)}' }),
    ).toThrow(/capitals/);
  });
});
