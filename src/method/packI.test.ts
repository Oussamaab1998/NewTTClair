/**
 * Pack I, space geometry (docs/content/PACK_I_PLAN.md (c)): `tpl.space`
 * (`sp_values`, `sp_equations`, `sp_claims`) through the board's own judge
 * (`evaluateLine`), and their build checks. The lines are those of the pilots
 * 3s-esp-vec-1 (a cube in (A, →AB, →AD, →AE)) and 4s-ea-espace-2 (a plane, a
 * line, a sphere), and 2s-par-1 (claims without a repère).
 */
import { EngineError } from '../engine/rational';
import { MisconceptionLibrarySchema } from '../content/schema';
import spaceLibrary from '../content/methodMutations.space.misconceptions.json';
import { boardVectorArrows, withArrows } from '../hybrid/vectorArrows';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph => buildGraphFor({ template, args: args as never }, { inputs: {} });

function play(g: Graph, card: string, lines: string[]): string[] {
  const table = mutationsFor(g);
  const accepted: string[] = [];
  const credited = new Set<string>();
  return lines.map(raw => {
    const o = evaluateLine({ raw, graph: g, table, card, credited, accepted }).outcome;
    if (o.kind === 'support' || o.kind === 'credit') {
      accepted.push(raw);
    }
    if (o.kind === 'credit') {
      credited.add(o.node.id);
    }
    const code = o.kind === 'mutation' ? o.id : o.kind === 'mismatch' ? String(o.at) : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}

const CUBE = {
  solid: { kind: 'cube' },
  points: [
    { id: 'O', mid: ['A', 'G'] },
    { id: 'K', mid: ['B', 'C'] },
    { id: 'J', mid: ['F', 'G'] },
  ],
  frame: { origin: 'A', axes: [['A', 'B'], ['A', 'D'], ['A', 'E']] },
};

describe('tpl.sp_values: vectors in the cube (3s-esp-vec-1)', () => {
  it('credits Chasles through the cube, link by link (1a)', () => {
    const g = build('sp_values', { ...CUBE, values: [{ ref: 'vec(AG)', goal: 'vec(AB) + vec(AD) + vec(AE)', given: true }] });
    expect(play(g, 'coords', ['vec(AG) = vec(AB) + vec(BC) + vec(CG)', '= vec(AB) + vec(AD) + vec(AE)'])).toEqual(['support', 'credit']);
  });

  it('refuses a wrong vector line', () => {
    const g = build('sp_values', { ...CUBE, values: [{ ref: 'vec(DF)', goal: 'vec(AB) - vec(AD) + vec(AE)' }] });
    expect(play(g, 'coords', ['vec(DF) = vec(AB) + vec(AD) + vec(AE)'])[0]).toMatch(/^(mutation|wrong|other|refuse)/);
    expect(play(g, 'coords', ['vec(DF) = vec(DA) + vec(AF) = vec(AB) - vec(AD) + vec(AE)'])).toEqual(['credit']);
  });

  it('reads coordinates in (A, →AB, →AD, →AE) and names the midpoint slip (2, 3a)', () => {
    const g = build('sp_values', {
      ...CUBE,
      values: [
        { ref: 'G', goal: '(1;1;1)' },
        { ref: 'O', goals: ['(1/2;1/2;1/2)'] },
        { ref: 'K', goal: '(1;1/2;0)' },
      ],
    });
    expect(play(g, 'coords', ['G(1 ; 1 ; 1)'])).toEqual(['credit']);
    expect(play(g, 'coords2', ['O((0+1)/2 ; (0+1)/2 ; (0+1)/2)', 'O(1/2 ; 1/2 ; 1/2)'])).toEqual(['support', 'credit']);
    expect(play(g, 'coords3', ['K(2 ; 1 ; 0)'])).toEqual(['mutation:sp_mid_half']);
  });

  it('solves for a, b and k: M(a ; 1 ; b) on (AO) (4)', () => {
    const g = build('sp_values', {
      ...CUBE,
      points: [...CUBE.points, { id: 'M', at: [1, 1, 1], hidden: true }],
      values: [{ ref: 'M', goal: '(1;1;1)', known: { a: 'x_M', b: 'z_M', k: '2' } }],
    });
    expect(play(g, 'coords', ['vec(AM) = k vec(AO)', '(a ; 1 ; b) = (k/2 ; k/2 ; k/2)', 'k = 2', 'M(1 ; 1 ; 1)'])).toEqual(['support', 'support', 'support', 'credit']);
    expect(play(g, 'coords', ['k = 1/2'])[0]).not.toBe('support');
  });

  it('gives the pad x, y, z, the triple and the space keys', () => {
    const g = build('sp_values', { ...CUBE, values: [{ ref: 'G', goal: '(1;1;1)' }] });
    const n = notationOf(g.nodes.find(x => x.id === 'coords'));
    expect(n?.geo?.points).toEqual(expect.arrayContaining(['A', 'G', 'O', 'K', 'J']));
    expect(n?.geo?.space).toBe(true);
  });

  it('refuses content whose goal is not the ref', () => {
    expect(() => build('sp_values', { ...CUBE, values: [{ ref: 'G', goal: '(1;1;0)' }] })).toThrow(EngineError);
  });
});

describe('tpl.sp_values: claims on the cube', () => {
  const g = build('sp_values', {
    ...CUBE,
    values: [{ ref: 'vec(KJ)', goal: '(0;0;1)' }],
    claims: [{ claim: 'AEJK parallélogramme' }, { claim: 'A, C, G et E sont coplanaires' }],
    cards: [
      { text: 'A, B, C et F sont coplanaires', truth: 'false' },
      { text: 'O milieu de [DF]', truth: 'true' },
    ],
  });
  it('credits the claims, in any order of the letters', () => {
    expect(play(g, 'claim', ['AKJE parallélogramme'])).toEqual(['credit']);
    expect(play(g, 'claim2', ['A, E, G et C coplanaires'])).toEqual(['credit']);
  });
  it('refuses a false claim', () => {
    expect(play(g, 'claim', ['AEJK carré'])[0]).not.toBe('credit');
  });
  it('checks the truth of the claim cards', () => {
    expect(() =>
      build('sp_values', { ...CUBE, values: [{ ref: 'G', goal: '(1;1;1)' }], cards: [{ text: 'A, B, C et F sont coplanaires', truth: 'true' }] }),
    ).toThrow(EngineError);
  });
});

const ESPACE2 = {
  points: [
    { id: 'A', at: [1, -2, 0] },
    { id: 'B', at: [2, -1, 2] },
    { id: 'I', at: [0, -3, -2] },
  ],
  named: { n: [2, -1, 1] },
};

describe('tpl.sp_equations: a plane, a line (4s-ea-espace-2)', () => {
  it('judges a plane as a set of points and names the wrong d', () => {
    const g = build('sp_equations', { ...ESPACE2, equations: [{ equation: '2x - y + z - 4 = 0', form: 'plane' }] });
    expect(play(g, 'equation', ['-4x + 2y - 2z + 8 = 0'])).toEqual(['credit']);
    expect(play(g, 'equation', ['2x - y + z - 1 = 0'])).toEqual(['mutation:sp_plane_d']);
  });

  it('judges a parametric line as a set, any letter', () => {
    const g = build('sp_equations', { ...ESPACE2, line: { through: 'A', to: 'B', example: 'x = 1 + t ; y = -2 + t ; z = 2t' } });
    expect(play(g, 'line', ['x = 2 + k ; y = -1 + k ; z = 2 + 2k'])).toEqual(['credit']);
    expect(play(g, 'line', ['x = 1 + t', 'y = -2 + t', 'z = 2t'])).toEqual(['support', 'support', 'credit']);
    expect(play(g, 'line', ['x = 1 + t ; y = -2 + t ; z = t'])[0]).not.toBe('credit');
  });

  it('judges a sphere, centre and radius or expanded', () => {
    const g = build('sp_equations', { ...ESPACE2, equations: [{ equation: '(x-1)^2 + (y+2)^2 + z^2 = 9', form: 'sphere' }] });
    expect(play(g, 'equation', ['x^2 + y^2 + z^2 - 2x + 4y - 4 = 0'])).toEqual(['credit']);
  });
});

describe('tpl.sp_claims: without a repère (2s-par-1)', () => {
  const g = build('sp_claims', {
    solid: { kind: 'cube' },
    points: [
      { id: 'I', mid: ['A', 'B'] },
      { id: 'J', mid: ['A', 'D'] },
      { id: 'K', mid: ['A', 'E'] },
    ],
    claims: [{ claim: '(IJK) ∥ (BDE)', knownWrong: [{ claim: '(IJ) ∥ (BC)', id: 'sp_par_wrong_line' }] }, { claim: '(AE) ⊥ (ABC)' }],
  });
  it('credits a plane claim written another way', () => {
    expect(play(g, 'claim', ['(BDE) // (KJI)'])).toEqual(['credit']);
    expect(play(g, 'claim2', ['(AE) ⟂ (ABD)'])).toEqual(['credit']);
  });
});

describe('the space slips library', () => {
  it('reads with the misconception schema (derja runs, French twins)', () => {
    expect(MisconceptionLibrarySchema.safeParse(spaceLibrary).success).toBe(true);
  });
});

describe('the arrows after «Vérifier» on the pinned solid', () => {
  const g = build('sp_values', { ...CUBE, values: [{ ref: 'vec(AG)', goal: 'vec(AB) + vec(AD) + vec(AE)' }, { ref: 'G', goal: '(1;1;1)' }] });
  const solid = { component: 'SolidViewer' as const, props: { solid: { kind: 'cube' }, frame: CUBE.frame, folded: true, pick: true } };
  const sent = (raw: string, reason = 'credit') => ({ his: [{ kind: 'typed', raw }], reason });
  it('draws his vectors head to tail', () => {
    const arrows = boardVectorArrows(g, 'coords', [sent('vec(AG) = vec(AB) + vec(BC) + vec(CG)')]);
    const out = withArrows(solid as never, arrows);
    expect((out.props as { vectors?: unknown }).vectors).toEqual([
      { from: 'A', to: 'G', tone: 'ok' },
      { from: 'A', to: 'B', tone: 'ok' },
      { from: 'B', to: 'C', tone: 'ok' },
      { from: 'C', to: 'G', tone: 'ok' },
    ]);
  });
  it('draws a point\'s coordinates as a staircase', () => {
    const arrows = boardVectorArrows(g, 'coords2', [sent('G(1 ; 1 ; 1)')]);
    const out = withArrows(solid as never, arrows);
    expect((out.props as { stairs?: unknown }).stairs).toEqual({ point: 'G', tone: 'ok' });
  });
});

/** The pilot 3s-esp-vec-1: every designed line of its 10 parts, through the board's judge. */
describe('the pilot 3s-esp-vec-1, part by part', () => {
  const FIG = {
    ...CUBE,
    points: [...CUBE.points, { id: "O'", mid: ['D', 'F'], hidden: true }, { id: 'M', along: ['A', 'O'], k: 2, hidden: true }],
    show: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'O', 'K', 'J'],
  };
  it('1a and 1b: Chasles in the cube', () => {
    const a = build('sp_values', { ...FIG, values: [{ ref: 'vec(AG)', goal: 'vec(AB) + vec(AD) + vec(AE)', given: true }] });
    expect(play(a, 'coords', ['vec(AG) = vec(AB) + vec(BC) + vec(CG) = vec(AB) + vec(AD) + vec(AE)'])).toEqual(['credit']);
    expect(play(a, 'coords', ['vec(AG) = vec(AB) + vec(AD) + vec(AE)'])).toEqual(['skipped']);
    const b = build('sp_values', { ...FIG, values: [{ ref: 'vec(DF)', goal: 'vec(AB) - vec(AD) + vec(AE)', given: true }] });
    expect(play(b, 'coords', ['vec(DF) = vec(DA) + vec(AF) = vec(DA) + vec(AB) + vec(AE)', '= vec(AB) - vec(AD) + vec(AE)'])).toEqual(['support', 'credit']);
    expect(play(b, 'coords', ['vec(DF) = vec(DA) + vec(AB) + vec(AE)', '= -vec(AD) + vec(AB) + vec(AE)'])).toEqual(['support', 'credit']);
  });
  it('1c and 1d: coplanar or not', () => {
    const c = build('sp_values', {
      ...FIG,
      values: [{ ref: 'vec(AE)', goal: 'vec(CG)' }],
      claims: [{ claim: 'ACGE parallélogramme' }, { claim: 'A, C, G, E coplanaires' }],
    });
    expect(play(c, 'coords', ['vec(AE) = vec(CG)'])).toEqual(['credit']);
    expect(play(c, 'claim', ['ACGE parallélogramme'])).toEqual(['credit']);
    expect(play(c, 'claim2', ['A, C, G, E coplanaires'])).toEqual(['credit']);
    const d = build('sp_values', {
      ...FIG,
      values: [{ ref: 'vec(AF)', goal: 'vec(AB) + vec(AE)' }],
      claims: [{ claim: 'A, B, C, F non coplanaires', knownWrong: [] }],
      cards: [
        { text: 'A, B, C, F coplanaires', truth: 'false' },
        { text: 'A, B, C, F non coplanaires', truth: 'true' },
      ],
    });
    expect(play(d, 'coords', ['vec(AF) = vec(AB) + vec(BF) = vec(AB) + vec(AE)'])).toEqual(['credit']);
    expect(play(d, 'claim', ['A, B, C, F non coplanaires'])).toEqual(['credit']);
    expect(play(d, 'claim', ['A, B, C, F coplanaires'])[0]).not.toBe('credit');
  });
  it('1e: O is also the midpoint of [DF]', () => {
    const e = build('sp_values', {
      ...FIG,
      values: [
        { ref: 'vec(AO)', goals: ['1/2(vec(AB) + vec(AD) + vec(AE))', '1/2vec(AB) + 1/2vec(AD) + 1/2vec(AE)'] },
        { ref: "vec(AO')", goals: ['1/2(vec(AB) + vec(AD) + vec(AE))', '1/2vec(AB) + 1/2vec(AD) + 1/2vec(AE)'] },
      ],
      claims: [{ claim: "O = O'" }],
    });
    expect(play(e, 'coords', ['vec(AO) = 1/2 vec(AG) = 1/2(vec(AB) + vec(AD) + vec(AE))'])).toEqual(['credit']);
    expect(play(e, 'coords2', ["vec(AO') = 1/2(vec(AD) + vec(AF)) = 1/2(vec(AD) + vec(AB) + vec(AE))"])).toEqual(['credit']);
    expect(play(e, 'claim', ["O = O'"])).toEqual(['credit']);
  });
  it('2 and 3a: coordinates, and the midpoint slip', () => {
    const q2 = build('sp_values', { ...FIG, values: [{ ref: 'C', goal: '(1;1;0)' }, { ref: 'F', goal: '(1;0;1)' }, { ref: 'G', goal: '(1;1;1)' }] });
    expect(play(q2, 'coords', ['vec(AC) = vec(AB) + vec(AD)', 'C(1 ; 1 ; 0)'])).toEqual(['support', 'credit']);
    expect(play(q2, 'coords3', ['G(1 ; 1 ; 1)'])).toEqual(['credit']);
    const q3 = build('sp_values', { ...FIG, values: [{ ref: 'K', goal: '(1;1/2;0)' }, { ref: 'J', goal: '(1;1/2;1)' }] });
    expect(play(q3, 'coords', ['K((1 + 1)/2 ; (0 + 1)/2 ; (0 + 0)/2) = K(1 ; 1/2 ; 0)'])).toEqual(['credit']);
    expect(play(q3, 'coords2', ['J(2 ; 1 ; 2)'])).toEqual(['mutation:sp_mid_half']);
  });
  it('3b: AEJK is a parallelogram', () => {
    const g = build('sp_values', { ...FIG, values: [{ ref: 'vec(AE)', goal: '(0;0;1)' }, { ref: 'vec(KJ)', goal: '(0;0;1)' }], claims: [{ claim: 'AEJK parallélogramme' }] });
    expect(play(g, 'coords2', ['vec(KJ) = (1 - 1 ; 1/2 - 1/2 ; 1 - 0) = (0 ; 0 ; 1)'])).toEqual(['credit']);
    expect(play(g, 'coords2', ['vec(KJ) = (0 ; 0 ; -1)'])).toEqual(['mutation:sp_order']);
    expect(play(g, 'claim', ['AEJK parallélogramme'])).toEqual(['credit']);
  });
  it('4: M(a ; 1 ; b) on (AO)', () => {
    const g = build('sp_values', {
      ...FIG,
      values: [{ ref: 'M', goal: '(1;1;1)', known: { a: 'x_M', b: 'z_M', k: 'AM/AO' } }],
      claims: [{ claim: 'M = G' }],
    });
    expect(
      play(g, 'coords', ['vec(AM) = k vec(AO)', '(a ; 1 ; b) = (k/2 ; k/2 ; k/2)', '1 = k/2', 'k = 2', 'a = 1', 'b = 1', 'M(1 ; 1 ; 1)']),
    ).toEqual(['support', 'support', 'support', 'support', 'support', 'support', 'credit']);
    expect(play(g, 'claim', ['M = G'])).toEqual(['credit']);
  });
});
