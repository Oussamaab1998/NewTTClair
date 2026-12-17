/**
 * Pack I, slice I3 (docs/content/PACK_I_PLAN.md): the pilot 4s-ea-espace-2,
 * every designed line of its 10 questions through the board's judge, in a
 * repère with named vectors u, n and n′ (a primed name reads as the vector).
 */
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });
function play(g: Graph, card: string, lines: string[]): string[] {
  const table = mutationsFor(g);
  const accepted: string[] = [];
  const credited = new Set<string>();
  return lines.map(raw => {
    const o = evaluateLine({
      raw,
      graph: g,
      table,
      card,
      credited,
      accepted,
    }).outcome;
    if (o.kind === 'support' || o.kind === 'credit') accepted.push(raw);
    if (o.kind === 'credit') credited.add(o.node.id);
    const code =
      o.kind === 'mutation'
        ? o.id
        : o.kind === 'mismatch'
        ? String(o.at)
        : undefined;
    return code ? `${o.kind}:${code}` : o.kind;
  });
}
const R = {
  points: [
    { id: 'A', at: [1, -2, 0] },
    { id: 'B', at: [3, 0, 4] },
    { id: 'I', at: [0, -3, -2] },
    { id: 'K', at: [0, -3, 1] },
  ],
  named: { u: [1, 1, 2], n: [2, -1, 1], "n'": [1, 1, -1] },
};
it('plays every designed line of the 10 questions', () => {
  expect(
    play(
      build('sp_equations', {
        ...R,
        line: {
          through: 'A',
          dir: 'u',
          example: 'x = 1 + t ; y = -2 + t ; z = 2t',
        },
      }),
      'line',
      ['x = 1 + t ; y = -2 + t ; z = 2t'],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [
          {
            ref: 'x_B - x_A',
            goal: '2',
            nameless: true,
            given: true,
            label: 't',
            known: { t: '2' },
          },
        ],
      }),
      'coords',
      ['3 = 1 + t', 't = 2', '-2 + 2 = 0', '2*2 = 4'],
    ),
  ).toEqual(['support', 'credit', 'support', 'support']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [{ ref: 'n.u', goal: '3', nameless: true, label: 'n · u' }],
      }),
      'coords',
      ['n.u = 2*1 + (-1)*1 + 1*2 = 3'],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [{ ref: 'I', goal: '(0;-3;-2)', known: { t: '-1' } }],
      }),
      'coords',
      [
        '2(1 + t) - (-2 + t) + 2t - 1 = 0',
        '3 + 3t = 0',
        't = -1',
        'I(0 ; -3 ; -2)',
      ],
    ),
  ).toEqual(['support', 'support', 'support', 'credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [
          { ref: "n'.u", goal: '0', nameless: true, label: "n' · u" },
          {
            ref: 'x_A + y_A - z_A + 4',
            goal: '3',
            nameless: true,
            given: true,
            label: "A ∉ P'",
          },
        ],
      }),
      'coords',
      ["n'.u = 1 + 1 - 2 = 0"],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [
          { ref: "n'.u", goal: '0', nameless: true },
          {
            ref: 'x_A + y_A - z_A + 4',
            goal: '3',
            nameless: true,
            given: true,
          },
        ],
      }),
      'coords2',
      ['1 - 2 - 0 + 4 = 3'],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [
          {
            ref: 'abs(x_A + y_A - z_A + 4)/sqrt(3)',
            goal: 'sqrt(3)',
            nameless: true,
            given: true,
            label: "d(A, P')",
            knownWrong: [{ expr: '3', id: 'sp_no_root' }],
          },
        ],
      }),
      'coords',
      ['abs(1 - 2 - 0 + 4)/sqrt(1 + 1 + 1) = 3/sqrt(3) = sqrt(3)', '3'],
    ),
  ).toEqual(['credit', 'mutation:sp_no_root']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [{ ref: "n.n'", goal: '0', nameless: true }],
      }),
      'coords',
      ["n.n' = 2 - 1 - 1 = 0"],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [
          {
            ref: '2*(-1) - s + (3 + s) - 1',
            goal: '0',
            nameless: true,
            given: true,
            free: ['s'],
          },
          {
            ref: '-1 + s - (3 + s) + 4',
            goal: '0',
            nameless: true,
            given: true,
            free: ['s'],
          },
        ],
      }),
      'coords',
      ['2*(-1) - s + 3 + s - 1 = 0'],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_equations', {
        ...R,
        equations: [
          { equation: '(x-1)^2 + (y+2)^2 + z^2 = 9', form: 'sphere_centre' },
        ],
      }),
      'equation',
      [
        'x^2 + y^2 + z^2 - 2x + 4y - 4 = 0',
        '(x - 1)^2 - 1 + (y + 2)^2 - 4 + z^2 - 4 = 0',
        '(x - 1)^2 + (y + 2)^2 + z^2 = 9',
      ],
    ),
  ).toEqual(['support', 'support', 'credit']);
  expect(
    play(
      build('sp_values', { ...R, values: [{ ref: 'AB^2', goal: '24' }] }),
      'coords',
      ['AB^2 = 2^2 + 2^2 + 4^2 = 24'],
    ),
  ).toEqual(['credit']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [
          {
            ref: 'sqrt(9 - 3)',
            goal: 'sqrt(6)',
            nameless: true,
            given: true,
            label: 'r',
            known: { r: 'sqrt(9 - 3)' },
          },
        ],
      }),
      'coords',
      ['r = sqrt(9 - 3) = sqrt(6)', 'sqrt(3^2 - sqrt(3)^2) = sqrt(6)'],
    ),
  ).toEqual(['credit', 'repeat']);
  expect(
    play(
      build('sp_values', {
        ...R,
        values: [{ ref: 'K', goal: '(0;-3;1)', known: { k: '-1' } }],
      }),
      'coords',
      [
        '(1 + k) + (-2 + k) - (-k) + 4 = 0',
        '3 + 3k = 0',
        'k = -1',
        'K(0 ; -3 ; 1)',
      ],
    ),
  ).toEqual(['support', 'support', 'support', 'credit']);
});

/** Slice I2: the claims of the pilot 2s-par-1 (a cube, no repère) through the board's claim judge. */
describe('the claims of 2s-par-1', () => {
  const PAR = {
    solid: { kind: 'cube' },
    points: [
      { id: 'I', mid: ['A', 'B'] },
      { id: 'J', mid: ['A', 'D'] },
      { id: 'K', mid: ['A', 'E'] },
      { id: 'X', along: ['A', 'B'], k: 2 },
      { id: 'U', centre: ['A', 'D', 'H', 'E'] },
      { id: 'V', centre: ['B', 'C', 'G', 'F'] },
    ],
  };
  const claims: [string, string][] = [
    ['claim', '(IJ) // (BD)'],
    ['claim', '(IK) ∥ (BE)'],
    ['claim', '(IJK) // (BDE)'],
    ['claim', 'BFHD parallélogramme'],
    ['claim', '(BD) // (FH)'],
    ['claim', 'BCHE parallélogramme'],
    ['claim', '(BDE) // (CFH)'],
    ['claim', '(IJK) // (CFH)'],
    ['claim', '(JK) // (CFH)'],
    ['claim', 'B milieu de [AX]'],
    ['claim', 'X ∈ (CFH)'],
    ['claim', 'A, B, G, H coplanaires'],
    ['claim', 'U ∈ (ABG)'],
    ['claim', 'V ∈ (CDE)'],
    ['claim', '(UV) // (AB)'],
  ];
  it.each(claims)('credits %s %s', (card, c) => {
    const g = build('sp_claims', { ...PAR, claims: [{ claim: c }] });
    expect(play(g, card, [c])).toEqual(['credit']);
  });
});
