/**
 * Pack J2 on the board (docs/content/PACK_J_PLAN.md, `tpl.complex_equation`):
 * `cx_equation` by the formula (Δ → δ → z₁, z₂ → S) and by a ⟺ chain,
 * judged through the board's frame. Lines from 4s-ct-cpx-1 1b and
 * 3s-gp-cx-3; the conjugate key and the √(−9) note (owner defaults 2, 3).
 */
import { apply, emptyEditor, serialize } from '../lesson/lines/editor';
import { COMPLEX_ROW } from '../lesson/worksheet/keys';
import { judgeComplexLine } from './complexLine';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';

const build = (args: object): Graph =>
  buildGraphFor({ template: 'cx_equation', args: args as never }, { inputs: {} });

const onBoard = (g: Graph, card: string) => {
  const table = mutationsFor(g);
  return (raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
};

/** 4s-ct-cpx-1 1b: z² − (3 + i)z + 8 − i = 0, Δ = −24 + 10i = (1 + 5i)². */
const E = {
  equation: 'z^2-(3+i)z+8-i=0',
  coefficients: ['1', '-(3+i)', '8-i'],
  deltaGoal: '-24+10i',
  sqrtGoal: '1+5i',
  solutions: ['2+3i', '1-2i'],
};

describe('cx_equation, the formula road', () => {
  const g = build(E);

  it('has the cards delta, sqrt, roots between the picks', () => {
    expect(g.cards).toEqual(['idea', 'delta', 'sqrt', 'roots', 'conclude']);
    expect(g.nodes.map(n => n.id)).toEqual(['cxdelta', 'cxsqrt', 'cxroots']);
  });

  it('Δ = (3 + i)² − 4(8 − i) = −24 + 10i, the label Δ dropped', () => {
    const line = onBoard(g, 'delta');
    expect(line('Δ=(3+i)^2-4(8-i)=9+6i-1-32+4i=-24+10i')).toMatchObject({ kind: 'credit' });
    expect(line('Δ=(3+i)^2-4(8-i)=9+6i+1-32+4i=-22+10i')).toMatchObject({
      kind: 'mutation',
      id: 'cx_i_squared',
    });
  });

  it('δ = 1 + 5i or −1 − 5i, or Δ = (1 + 5i)²', () => {
    const line = onBoard(g, 'sqrt');
    expect(line('δ=1+5i')).toMatchObject({ kind: 'credit' });
    expect(line('δ=-1-5i')).toMatchObject({ kind: 'credit' });
    expect(line('Δ=(1+5i)^2')).toMatchObject({ kind: 'credit' });
    // a check on the way: (1 + 5i)² = −24 + 10i is support
    expect(line('(1+5i)^2=1+10i-25=-24+10i')).toMatchObject({ kind: 'support' });
    expect(line('δ=5+i')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('z₁, z₂ by the formula; the step ends with both roots, or with S', () => {
    const line = onBoard(g, 'roots');
    expect(line('z_1=(3+i+1+5i)/2=2+3i')).toMatchObject({ kind: 'support' });
    expect(line('z₂=(3+i-1-5i)/2=1-2i', ['z_1=(3+i+1+5i)/2=2+3i'])).toMatchObject({
      kind: 'credit',
    });
    expect(line('S={2+3i;1-2i}')).toMatchObject({ kind: 'credit' });
    expect(line('S={2+3i}')).toMatchObject({ kind: 'mutation', id: 'cx_missing_root' });
    // every sign changed
    expect(line('z_1=-2-3i')).toMatchObject({ kind: 'mutation', id: 'cx_opposite' });
  });

  it('a content mistake does not load', () => {
    expect(() => build({ ...E, solutions: ['2+3i', '1+2i'] })).toThrow(/not the roots|not a solution/);
    expect(() => build({ ...E, coefficients: ['1', '3+i', '8-i'] })).toThrow(/coefficients/);
    expect(() => build({ ...E, sqrtGoal: '1-5i' })).toThrow(/is not Δ/);
  });
});

describe('cx_equation, the ⟺ chain road', () => {
  /** 3s-gp-cx-3 style: z² − 2z + 5 = 0 by the canonical form. */
  const g = build({ equation: 'z^2-2z+5=0', road: 'chain', solutions: ['1+2i', '1-2i'] });
  const line = onBoard(g, 'solve');

  it('a ⟺ chain down to « z = … ou z = … » is the credit', () => {
    expect(g.cards).toEqual(['idea', 'solve', 'conclude']);
    expect(
      line('z^2-2z+5=0⟺(z-1)^2=-4⟺(z-1)^2=(2i)^2⟺z=1+2i ou z=1-2i'),
    ).toMatchObject({ kind: 'credit' });
    // a statement on the way is support
    expect(line('z^2-2z+5=0⟺(z-1)^2+4=0')).toMatchObject({ kind: 'support' });
  });

  it('a lost root is named; a wrong statement is wrong', () => {
    expect(line('z^2-2z+5=0⟺(z-1)^2=-4⟺z-1=2i')).toMatchObject({
      kind: 'mutation',
      id: 'cx_missing_root',
    });
    expect(line('z^2-2z+5=0⟺(z-1)^2=4')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('√(−4) is refused with its own note (owner default 3)', () => {
    expect(line('z-1=sqrt(-4)')).toMatchObject({ kind: 'mutation', id: 'cx_sqrt_negative' });
    const lib = mutationLibrary() as { id: string; trust: { reviewed: boolean } }[];
    expect(lib.find(m => m.id === 'mut.cx_sqrt_negative')?.trust.reviewed).toBe(false);
  });

  it('a degree 3 with its roots, from the judge', () => {
    const spec = {
      ref: '2i',
      letters: [{ name: 'z', kind: 'complex' as const }],
      equation: '(z-2i)(z^2-2z+5)=0',
      solutions: ['2i', '1+2i', '1-2i'],
    };
    expect(
      judgeComplexLine(spec, [], '(z-2i)(z^2-2z+5)=0⟺z=2i ou z^2-2z+5=0'),
    ).toMatchObject({ kind: 'undetermined' });
    expect(
      judgeComplexLine(spec, [], '(z-2i)(z^2-2z+5)=0⟺z=2i ou z=1+2i ou z=1-2i'),
    ).toMatchObject({ kind: 'accepted', final: true });
  });
});

describe('the conjugate key (owner default 2)', () => {
  it('is on the complex row and writes conj(…)', () => {
    expect(COMPLEX_ROW).toContain('conj');
    let s = emptyEditor();
    for (const k of ['conj', '1', '-', '5', 'i'] as const) {
      s = apply(s, k as never);
    }
    expect(serialize(s.root)).toBe('conj(1-5i)');
  });
});

describe('cx_equation with a parameter θ (Bac ST 2025 I)', () => {
  const g = build({
    equation: 'z^2-2z+1-e^(-2iθ)=0',
    road: 'chain',
    params: [{ name: 'θ', kind: 'real', on: [0, 3.14] }],
    solutions: ['1+e^(-iθ)', '1-e^(-iθ)'],
  });
  const line = onBoard(g, 'solve');

  it('(z − 1)² = (e^(−iθ))², then a = b ou a = −b, at every θ', () => {
    expect(
      line('z^2-2z+1-e^(-2iθ)=0⟺(z-1)^2=(e^(-iθ))^2⟺z=1+e^(-iθ) ou z=1-e^(-iθ)'),
    ).toMatchObject({ kind: 'credit' });
    expect(line('z^2-2z+1-e^(-2iθ)=0⟺(z-1)^2=e^(-iθ)')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('wrong solutions do not load', () => {
    expect(() =>
      build({
        equation: 'z^2-2z+1-e^(-2iθ)=0',
        road: 'chain',
        params: [{ name: 'θ', kind: 'real', on: [0, 3.14] }],
        solutions: ['1+e^(iθ)', '1-e^(iθ)'],
      }),
    ).toThrow(/not the roots/);
  });
});
