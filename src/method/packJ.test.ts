/**
 * Pack J on the board (docs/content/PACK_J_PLAN.md, J1): `cx_lines` steps
 * built from content args, judged through the board's frame, with the
 * complex row on the pad only where a step declares it. Lines from the
 * pilot 4s-ct-cpx-1 and from 3s-gp-cx-3.
 */
import { apply, emptyEditor, serialize } from '../lesson/lines/editor';
import { COMPLEX_ROW, padLayers } from '../lesson/worksheet/keys';
import { evaluateLine } from './frame';
import { lettersOfNode, notationOf, type Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { COMPLEX_SLIPS } from './complexLine';

const build = (args: object): Graph =>
  buildGraphFor({ template: 'cx_lines', args: args as never }, { inputs: {} });

const onBoard = (g: Graph, card: string) => {
  const table = mutationsFor(g);
  return (raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
};

/** 4s-ct-cpx-1: (E) z² − (1 + 5i)z … with Δ = (1 + 5i)², then A, B, C. */
const PILOT = {
  names: { z_A: '2+3i', z_B: '1-2i', z_C: '-4-i' },
  steps: [
    { ref: '(1+5i)^2', form: 'algebraic', given: true, goals: ['-24+10i'] },
    { ref: 'abs(z_A-z_B)', goals: ['sqrt(26)'], label: 'BA' },
    { ref: '(z_C-z_B)*conj(z_A-z_B)', form: 'imaginary' },
    { ref: 'z_A+z_C-z_B', form: 'algebraic' },
  ],
};

describe('cx_lines on the board (line.complex)', () => {
  const g = build(PILOT);

  it('builds one step per card, with idea and conclude as picks', () => {
    expect(g.cards).toEqual(['idea', 'step1', 'step2', 'step3', 'step4', 'conclude']);
    expect(g.nodes.every(n => n.complex !== undefined)).toBe(true);
  });

  it('(1 + 5i)² = −24 + 10i: the work is support, the algebraic form is the credit', () => {
    const line = onBoard(g, 'step1');
    expect(line('(1+5i)^2=1+10i+25i^2')).toMatchObject({ kind: 'support' });
    expect(line('(1+5i)^2=1+10i+25i^2=-24+10i')).toMatchObject({ kind: 'credit' });
    // the printed result alone is a copy (D99)
    expect(line('(1+5i)^2=-24+10i')).toMatchObject({ kind: 'skipped' });
    // i² = 1 is named
    expect(line('(1+5i)^2=1+10i+25i^2=26+10i')).toMatchObject({
      kind: 'mutation',
      id: 'cx_i_squared',
    });
  });

  it('BA = |z_A − z_B| = √26, z_D = −3 + 4i, the product 26i', () => {
    expect(onBoard(g, 'step2')('abs(z_A-z_B)=abs(1+5i)=sqrt(26)')).toMatchObject({ kind: 'credit' });
    expect(onBoard(g, 'step2')('abs(z_A-z_B)=1+25')).toMatchObject({
      kind: 'mutation',
      id: 'cx_modulus_no_root',
    });
    expect(onBoard(g, 'step3')('(z_C-z_B)conj(z_A-z_B)=(-5+i)(1-5i)=26i')).toMatchObject({
      kind: 'credit',
    });
    expect(onBoard(g, 'step4')('z_A+z_C-z_B=-3+4i')).toMatchObject({ kind: 'credit' });
  });

  it('a content mistake does not load', () => {
    expect(() => build({ steps: [{ ref: '(1+5i)^2', goals: ['24+10i'] }] })).toThrow(/not the ref/);
    expect(() =>
      build({ steps: [{ ref: '(1+5i)^2', form: 'algebraic', goals: ['1+10i+25i^2'] }] }),
    ).toThrow(/form/);
    expect(() =>
      build({
        steps: [{ ref: '0', letters: [{ name: 'z', kind: 'complex' }], equation: 'z^2+9=0', solutions: ['3i', '3'] }],
      }),
    ).toThrow(/not a solution/);
    expect(() => build({ steps: [{ ref: '1+' }] })).toThrow();
  });

  it('an equation step: S = {3i ; −3i} (3s-gp-cx-1 2a)', () => {
    const eq = build({
      steps: [
        {
          ref: '0',
          letters: [{ name: 'z', kind: 'complex' }],
          equation: 'z^2=-9',
          solutions: ['3i', '-3i'],
        },
      ],
    });
    const line = onBoard(eq, 'step1');
    expect(line('S={3i;-3i}')).toMatchObject({ kind: 'credit' });
    expect(line('z=3i ou z=-3i')).toMatchObject({ kind: 'credit' });
    expect(line('S={3i}')).toMatchObject({ kind: 'mutation', id: 'cx_missing_root' });
  });

  it('an argument modulo 2π and an exponential form (4s-ct-cpx-3 1)', () => {
    const e = build({
      names: { a: 'sqrt(3)+i' },
      steps: [
        { ref: 'arg(a)', angle: true, goals: ['π/6'] },
        { ref: 'a', form: 'exponential' },
      ],
    });
    expect(onBoard(e, 'step1')('arg(a)≡π/6[2π]')).toMatchObject({ kind: 'credit' });
    expect(onBoard(e, 'step1')('arg(a)≡-π/6[2π]')).toMatchObject({ kind: 'mutation', id: 'cx_arg_sign' });
    expect(onBoard(e, 'step2')('a=2(√3/2+i/2)=2e^(iπ/6)')).toMatchObject({ kind: 'credit' });
  });
});

describe('the pad: the complex row only where a step declares it', () => {
  it('a value step gets the calculator with i; a step in z gets the letters layer with it', () => {
    const g = build(PILOT);
    const n = g.nodes[0]!;
    expect(notationOf(n)).toMatchObject({ complex: true });
    const named = build({ names: { a: 'sqrt(3)+i' }, steps: [{ ref: 'a', form: 'exponential' }] }).nodes[0]!;
    expect(notationOf(named)).toMatchObject({ complex: true, realLetters: ['a'] });
    expect(lettersOfNode(named)).toBe('x');
    const calc = padLayers({ notation: notationOf(n) });
    expect(calc[0]!.rows).toContainEqual(COMPLEX_ROW);
    const fx = padLayers({ letters: 'x', notation: notationOf(named) });
    expect(fx[0]!.rows).toContainEqual(COMPLEX_ROW);
    // a real step never shows i
    expect(padLayers({ notation: { exact: true } })[0]!.rows).not.toContainEqual(COMPLEX_ROW);
  });

  it('the i key writes i, read by the complex reader', () => {
    let s = emptyEditor();
    for (const k of ['2', '+', '3', 'i'] as const) {
      s = apply(s, k as never);
    }
    expect(serialize(s.root)).toBe('2+3i');
  });
});

describe('the named slips have their words', () => {
  it('every cx_* slip is in the library, unreviewed', () => {
    const lib = mutationLibrary() as { id: string; trust: { reviewed: boolean } }[];
    for (const id of COMPLEX_SLIPS) {
      const m = lib.find(x => x.id === `mut.${id}`);
      expect(m).toBeDefined();
      expect(m!.trust.reviewed).toBe(false);
    }
  });
});
