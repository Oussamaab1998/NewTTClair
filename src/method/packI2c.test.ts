/**
 * Pack I2c (docs/content/PACK_I2_PLAN.md (d)): areas and volumes in a solid,
 * through the board's own judge. Every line of 1s-sect-1 («Sections d'un pavé
 * droit et d'une pyramide», docs/exercises/1s/CH08_SECTIONS_PLANES.md) is
 * played here without building that exercise, as pack I did for
 * 4s-ea-espace-2; then a cone (1s-sect-2's kind of line) and the named slips:
 * the 1/3 forgotten, the radius and the diameter, the slant height as the
 * height, the wrong power of k.
 *
 * No number here is a fact typed by hand: each goal is checked against the
 * solid when the graph is built (the template throws on a false one).
 */
import { buildGraphFor } from './templates';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { MisconceptionLibrarySchema } from '../content/schema';
import spaceLibrary from '../content/methodMutations.space.misconceptions.json';
import { SPACE_SLIPS } from '../engine/spaceRead';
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

/** The pavé of 1s-sect-1: AB = 12, AD = 9, AE = 8, and the points of its sections. */
const PAVE = {
  solid: { kind: 'pave', a: 12, b: 9, c: 8 },
  points: [
    { id: 'I', along: ['A', 'B'], k: 1 / 3 },
    { id: 'J', along: ['D', 'C'], k: 1 / 3 },
    { id: 'K', along: ['H', 'G'], k: 1 / 3 },
    { id: 'L', along: ['E', 'F'], k: 1 / 3 },
    { id: 'M', along: ['B', 'A'], k: 1 / 4 },
    { id: 'N', along: ['B', 'C'], k: 4 / 9 },
    { id: "M'", along: ['F', 'E'], k: 1 / 4 },
    { id: "N'", along: ['F', 'G'], k: 4 / 9 },
    { id: 'A1', mid: ['G', 'A'] },
    { id: 'B1', mid: ['G', 'B'] },
    { id: 'C1', mid: ['G', 'C'] },
    { id: 'D1', mid: ['G', 'D'] },
  ],
};
const value = (ref: string, goal: string, more: object = {}) => ({ ref, goal, nameless: true, ...more });
const pave = (values: object[]) => build('sp_values', { ...PAVE, values });

describe('1s-sect-1, every line on the board (pack I2c)', () => {
  it('1.a the volume of the pavé; 1.b AC, then AG', () => {
    expect(play(pave([value('volpave(ABCDEFGH)', '864')]), 'coords', ['AB × AD × AE = 12 × 9 × 8 = 864'])).toEqual(['credit']);
    const b = build('sp_values', { ...PAVE, values: [{ ref: 'AC', goal: '15' }, { ref: 'AG', goal: '17' }] });
    expect(play(b, 'coords', ['AC^2 = AB^2 + BC^2 = 144 + 81 = 225', 'AC = 15'])).toEqual(['support', 'credit']);
    expect(play(b, 'coords2', ['AG^2 = AC^2 + CG^2 = 225 + 64 = 289', 'AG = 17'])).toEqual(['support', 'credit']);
    expect(play(b, 'coords', ['AC = 225'])[0]).toBe('mutation:sp_no_root');
  });

  it('2.a the section IJKL parallel to a face, its area; 2.b the two pavés', () => {
    expect(play(pave([value('aire(IJKL)', '72')]), 'coords', ['IJ × JK = 9 × 8 = 72'])).toEqual(['credit']);
    const g = pave([value('volpave(AIJDELKH)', '288'), value('volpave(IBCJLFGK)', '576')]);
    expect(play(g, 'coords', ['4 × 9 × 8 = 288'])).toEqual(['credit']);
    expect(play(g, 'coords2', ['8 × 9 × 8 = 576'])).toEqual(['credit']);
  });

  it('3.a the section ACGE through an edge; 3.b the two prisms', () => {
    expect(play(pave([value('aire(ACGE)', '120')]), 'coords', ['AC × CG = 15 × 8 = 120'])).toEqual(['credit']);
    expect(play(pave([value('volprisme(ABCEFG)', '432')]), 'coords', ['(12 × 9)/2 × 8 = 432'])).toEqual(['credit']);
  });

  it("4.a MNN'M', its sides and its area; 4.b the prism at B", () => {
    const g = build('sp_values', { ...PAVE, values: [{ ref: 'MN', goal: '5' }, value("aire(MNN'M')", '40')] });
    expect(play(g, 'coords', ['MN^2 = BM^2 + BN^2 = 9 + 16 = 25', 'MN = 5'])).toEqual(['support', 'credit']);
    expect(play(g, 'coords2', ["MN × MM' = 5 × 8 = 40"])).toEqual(['credit']);
    expect(play(pave([value("volprisme(MBNM'FN')", '48')]), 'coords', ['(3 × 4)/2 × 8 = 48'])).toEqual(['credit']);
  });

  it('5.a the pyramid GABCD (height GC); the 1/3 forgotten is named', () => {
    const g = pave([value('vol(GABCD)', '288')]);
    expect(play(g, 'coords', ['1/3 × 12 × 9 × 8 = 288'])).toEqual(['credit']);
    expect(play(g, 'coords', ['12 × 9 × 8 = 864'])).toEqual(['mutation:sp_vol_tiers']);
  });

  it('5.c the section A1B1C1D1, its area and its part of ABCD; 5.d the small pyramid and the frustum', () => {
    const c = pave([value('aire(A1B1C1D1)', '27'), value('aire(A1B1C1D1)/aire(ABCD)', '1/4')]);
    expect(play(c, 'coords', ['6 × 9/2 = 27'])).toEqual(['credit']);
    expect(play(c, 'coords2', ['27/108 = 1/4'])).toEqual(['credit']);
    const d = pave([
      value('vol(GA1B1C1D1)', '36', { knownWrong: [{ expr: '72', id: 'sp_k_puissance' }] }),
      value('vol(GABCD) - vol(GA1B1C1D1)', '252'),
    ]);
    expect(play(d, 'coords', ['(1/2)^3 × 288 = 36'])).toEqual(['credit']);
    expect(play(d, 'coords', ['(1/2)^2 × 288 = 72'])).toEqual(['mutation:sp_k_puissance']);
    expect(play(d, 'coords2', ['288 - 36 = 252'])).toEqual(['credit']);
  });
});

describe('a cone by its points (1s-sect-2): the volume and its slips', () => {
  const CONE = {
    points: [
      { id: 'S', at: [0, 0, 4] },
      { id: 'O', at: [0, 0, 0] },
      { id: 'A', at: [3, 0, 0] },
    ],
  };
  const g = build('sp_values', { ...CONE, values: [value('vcone(S;O;A)', '12pi'), value('acone(S;O;A)', '15pi')] });
  it('credits the volume and the lateral area', () => {
    expect(play(g, 'coords', ['1/3 × pi × 3^2 × 4 = 12pi'])).toEqual(['credit']);
    expect(play(g, 'coords2', ['pi × 3 × 5 = 15pi'])).toEqual(['credit']);
  });
  it('names the 1/3 forgotten, the diameter and the slant height', () => {
    expect(play(g, 'coords', ['pi × 3^2 × 4 = 36pi'])).toEqual(['mutation:sp_vol_tiers']);
    expect(play(g, 'coords', ['1/3 × pi × 6^2 × 4 = 48pi'])).toEqual(['mutation:sp_rayon_diametre']);
    expect(play(g, 'coords', ['1/3 × pi × 3^2 × 5 = 15pi'])).toEqual(['mutation:sp_g_hauteur']);
    expect(play(g, 'coords2', ['pi × 3 × 4 = 12pi'])).toEqual(['mutation:sp_g_hauteur']);
  });
  it('refuses a cone whose axis is not perpendicular to its radius', () => {
    expect(() => build('sp_values', { points: [...CONE.points.slice(0, 2), { id: 'A', at: [3, 0, 1] }], values: [value('vcone(S;O;A)', '12pi')] })).toThrow();
  });
});

describe('the space slips library (pack I2)', () => {
  it('names every slip of the engine, with the misconception schema', () => {
    expect(MisconceptionLibrarySchema.safeParse(spaceLibrary).success).toBe(true);
    const ids = new Set((spaceLibrary as { id: string }[]).map(m => m.id));
    for (const s of SPACE_SLIPS) {
      expect(ids.has(`mut.${s}`)).toBe(true);
    }
  });
});
