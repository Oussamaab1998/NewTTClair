/**
 * Pack J3 on the board (docs/content/PACK_J_PLAN.md, `tpl.complex_geometry`):
 * `cx_geometry` on the pilot 4s-ct-cpx-1 (A, B, C, the square ABCD, Γ the
 * médiatrice of [AB]), claims judged by pack G1 on the figure the affixes
 * draw, and set cards tested by sampling.
 */
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import './library';
import { mutationsFor } from './mutations';
import { isSetOf } from './templatesComplexGeo';
import { placeComponentOf } from './placeLine';
import { notationOf } from './graph';
import { apply, emptyEditor, serialize } from '../lesson/lines/editor';
import { complexNameTiles } from '../lesson/worksheet/complexTiles';
import { buildGraphFor } from './templates';

const build = (args: object): Graph =>
  buildGraphFor({ template: 'cx_geometry', args: args as never }, { inputs: {} });

const onBoard = (g: Graph, card: string) => {
  const table = mutationsFor(g);
  return (raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
};

const POINTS = { A: '2+3i', B: '1-2i', C: '-4-i' };

describe('cx_geometry: the pilot 4s-ct-cpx-1, questions 2 to 4', () => {
  it('2c: the product, then «ABC rectangle isocèle en B» judged by G1', () => {
    const g = build({
      points: POINTS,
      steps: [{ ref: '(z_C-z_B)*conj(z_A-z_B)', form: 'imaginary' }],
      claims: [{ claim: 'ABC rectangle isocèle en B', knownWrong: [{ claim: 'ABC équilatéral', id: 'geo_wrong_nature' }] }],
    });
    expect(g.cards).toEqual(['idea', 'step1', 'claim', 'conclude']);
    expect(onBoard(g, 'step1')('(z_C-z_B)conj(z_A-z_B)=(-5+i)(1-5i)=-5+25i+i-5i^2=26i')).toMatchObject({
      kind: 'credit',
    });
    expect(onBoard(g, 'claim')('ABC rectangle isocèle en B')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'claim')('ABC rectangle isocèle en A')).not.toMatchObject({ kind: 'credit' });
  });

  it('3: z_D = z_A + z_C − z_B = −3 + 4i, OD = 5; «ABCD carré» holds once D is a point', () => {
    const g = build({
      points: { ...POINTS, D: '-3+4i' },
      steps: [
        { ref: 'z_A+z_C-z_B', form: 'algebraic', labels: ['z_D'] },
        { ref: 'abs(z_D)', goals: ['5'], labels: ['OD'] },
      ],
      claims: [{ claim: 'ABCD carré' }],
    });
    expect(onBoard(g, 'step1')('z_D=z_A+z_C-z_B=2+3i-4-i-1+2i=-3+4i')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'step2')('OD=abs(-3+4i)=sqrt(9+16)=5')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'claim')('ABCD carré')).toMatchObject({ kind: 'credit' });
  });

  it('4a: the set of |z − z_A| = |z − z_B| is the médiatrice of [AB], tested by sampling', () => {
    const cond = 'abs(z-z_A)=abs(z-z_B)';
    expect(isSetOf(POINTS, cond, { bisector: ['A', 'B'] })).toBe(true);
    expect(isSetOf(POINTS, cond, { line: ['A', 'B'] })).toBe(false);
    expect(isSetOf(POINTS, cond, { circle: { centre: 'A', through: 'B' } })).toBe(false);
    const g = build({
      points: POINTS,
      sets: [
        {
          condition: cond,
          cards: [
            { text: 'la médiatrice de [AB]', set: { bisector: ['A', 'B'] }, truth: true },
            { text: 'le cercle de centre A passant par B', set: { circle: { centre: 'A', through: 'B' } }, truth: false },
          ],
        },
      ],
    });
    expect(g.cards).toEqual(['idea', 'set', 'conclude']);
  });

  it('4c: z_Ω = (z_A + z_C)/2 = −1 + i, and −1 + 5 × 1 − 4 = 0', () => {
    const g = build({
      points: { ...POINTS, W: '(z_A+z_C)/2' },
      steps: [
        { ref: '(z_A+z_C)/2', form: 'algebraic' },
        { ref: 'Re(z_W)+5Im(z_W)-4', goals: ['0'] },
      ],
    });
    expect(onBoard(g, 'step1')('(z_A+z_C)/2=(-2+2i)/2=-1+i')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'step2')('Re(z_W)+5Im(z_W)-4=-1+5-4=0')).toMatchObject({ kind: 'credit' });
  });
});

describe('cx_geometry: other sets and claims', () => {
  it('arg(z − z_A) ≡ π/4 [2π] is the half-line, not the line', () => {
    const pts = { A: '1+i', B: '2+2i' };
    expect(isSetOf(pts, 'arg(z-z_A)≡π/4[2π]', { ray: ['A', 'B'] })).toBe(true);
    expect(isSetOf(pts, 'arg(z-z_A)≡π/4[2π]', { line: ['A', 'B'] })).toBe(false);
  });

  it('|z − 2i| = 3 is the circle of centre A(2i) and radius 3; the diameter circle of a right angle', () => {
    expect(isSetOf({ A: '2i' }, 'abs(z-2i)=3', { circle: { centre: 'A', radius: '3' } })).toBe(true);
    expect(isSetOf({ A: '2i' }, 'abs(z-2i)=3', { circle: { centre: 'A', radius: '2' } })).toBe(false);
    // (z − z_A)/(z − z_B) imaginary pure: the circle of diameter [AB] (z ≠ z_B)
    expect(isSetOf({ A: '1', B: '-1' }, 'Re((z-z_A)/(z-z_B))=0', { diameter: ['A', 'B'] })).toBe(true);
  });

  it('A, B, C alignés and (AB) ⊥ (AC) from affixes (cpx-3 style)', () => {
    const g = build({
      points: { A: '1+i', B: '3+3i', C: '-1-i', D: '2' },
      claims: [{ claim: 'A, B, C alignés' }, { claim: '(AB) ⊥ (AD)' }],
    });
    expect(g.cards).toEqual(['idea', 'claim', 'claim2', 'conclude']);
    expect(onBoard(g, 'claim')('A, B, C alignés')).toMatchObject({ kind: 'credit' });
  });

  it('content mistakes do not load', () => {
    expect(() => build({ points: POINTS, claims: [{ claim: 'ABC équilatéral' }] })).toThrow(/false/);
    expect(() =>
      build({
        points: POINTS,
        sets: [{ condition: 'abs(z-z_A)=abs(z-z_B)', cards: [{ text: 'la droite (AB)', set: { line: ['A', 'B'] }, truth: true }] }],
      }),
    ).toThrow(/not the set/);
    expect(() => build({ points: POINTS, steps: [{ ref: 'abs(z_A-z_B)', goals: ['26'] }] })).toThrow(/not the ref/);
  });
});

describe('cx_geometry place: the complex plane on the board (J4)', () => {
  const g = build({
    points: POINTS,
    place: { grid: { re: [-5, 4], im: [-3, 5] }, points: ['A', 'B', 'C'], show: ['O'] },
    steps: [{ ref: 'abs(z_A-z_B)', goals: ['sqrt(26)'], labels: ['BA'] }],
  });

  it('puts the ComplexPlane in place of the pad; his line is judged by placeLine', () => {
    expect(g.cards).toEqual(['idea', 'place', 'step1', 'conclude']);
    const node = g.nodes.find(n => n.id === 'place')!;
    expect(placeComponentOf(node.place!.board)).toMatchObject({
      component: 'ComplexPlane',
      props: { grid: { re: [-5, 4], im: [-3, 5], step: 1 }, place: [{ id: 'A' }, { id: 'B' }, { id: 'C' }] },
    });
    expect(onBoard(g, 'place')('A(2;3) B(1;-2) C(-4;-1)')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'place')('A(2;3) B(1;-2) C(-4;1)')).not.toMatchObject({ kind: 'credit' });
  });

  it('a point off the grid does not load', () => {
    expect(() =>
      build({ points: { A: '1/2+i' }, place: { grid: { re: [-2, 2], im: [-2, 2] }, points: ['A'] } }),
    ).toThrow(/not a crossing/);
  });
});

describe('z_A chips (J4)', () => {
  const g = build({ points: POINTS, steps: [{ ref: 'z_A+z_C-z_B', form: 'algebraic' }] });

  it('the step offers z_A, z_B, z_C as chips that type zA', () => {
    const node = g.nodes[0]!;
    const notation = notationOf(node);
    expect(notation?.complexNames).toEqual(['z_A', 'z_B', 'z_C']);
    const tiles = complexNameTiles(notation?.complexNames ?? []);
    expect(tiles.map(t => t.text)).toEqual(['z_A', 'z_B', 'z_C']);
    let s = emptyEditor();
    s = apply(s, { insert: tiles[0]!.nodes });
    expect(serialize(s.root)).toBe('zA');
  });

  it('zA reads as z_A in his line', () => {
    expect(onBoard(g, 'step1')('zA+zC-zB=2+3i-4-i-1+2i=-3+4i')).toMatchObject({ kind: 'credit' });
  });
});

describe('a set of points in x and y: the ⟺ chain (pilot 4b)', () => {
  const g = build({
    points: POINTS,
    steps: [
      {
        ref: 'x+5*y-4',
        plane: { start: 'abs(z-2-3i)=abs(z-1+2i)', goal: 'x+5y-4=0' },
      },
    ],
  });
  const say = onBoard(g, 'step1');

  it('the full chain, from the moduli to x + 5y − 4 = 0', () => {
    expect(
      say('abs(z-2-3i)=abs(z-1+2i) ⟺ (x-2)^2+(y-3)^2=(x-1)^2+(y+2)^2 ⟺ -4x+4-6y+9=-2x+1+4y+4 ⟺ x+5y-4=0'),
    ).toMatchObject({ kind: 'credit' });
  });

  it('a slip in the constant breaks the link', () => {
    expect(say('(x-2)^2+(y-3)^2=(x-1)^2+(y+2)^2 ⟺ x+5y-3=0')).not.toMatchObject({ kind: 'credit' });
  });

  it('copying the start and the goal finishes nothing', () => {
    expect(say('abs(z-2-3i)=abs(z-1+2i) ⟺ x+5y-4=0')).not.toMatchObject({ kind: 'credit' });
  });

  it('a wrong goal does not load', () => {
    expect(() =>
      build({ points: POINTS, steps: [{ ref: 'x', plane: { start: 'abs(z-2-3i)=abs(z-1+2i)', goal: 'x+5y=0' } }] }),
    ).toThrow(/not the set/);
  });
});
