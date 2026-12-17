/**
 * Pack H, slice H4 (docs/content/PACK_H_PLAN.md (b) «Conics»): the template
 * `conic_values` on V2's repère lines. The engine places the focus and the
 * vertex, and proves the content's directrix and tangent before the board
 * judges his lines as repère lines.
 */
import type { PointDef } from '../engine/geo2d';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import './library';

const build = (args: object): Graph => buildGraphFor({ template: 'conic_values', args: args as never }, { inputs: {} });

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

/** The parabola 𝒫 : y² = 4x and its point A(4 ; 4). */
const FIG: PointDef[] = [
  { id: 'O', at: [0, 0] },
  { id: 'A', at: [4, 4] },
];

describe('conic_values: the parabola y² = 4x', () => {
  const g = build({
    conic: 'y^2 = 4x',
    figure: FIG,
    points: ['O', 'A', 'F'],
    elements: { F: 'focus', S: 'vertex' },
    values: [{ ref: 'F', goal: '(1;0)', knownWrong: [{ expr: '(2;0)', id: 'conic_focus_p' }] }],
    equations: [
      { equation: 'x = -1', form: 'line', is: 'directrix' },
      { equation: 'x - 2y + 4 = 0', form: 'cartesian', is: 'tangent', at: 'A' },
    ],
  });

  it('the focus: a repère point, placed by the engine', () => {
    expect(play(g, 'coords', ['F(1;0)'])).toEqual(['credit']);
    expect(play(g, 'coords', ['F(2;0)'])).toEqual(['mutation:conic_focus_p']);
  });
  it('the directrix and the tangent as sets of points', () => {
    expect(play(g, 'equation', ['x = -1'])).toEqual(['credit']);
    expect(play(g, 'equation', ['x + 1 = 0'])).toEqual(['credit']);
    expect(play(g, 'equation', ['x = 1'])[0]).not.toBe('credit');
    expect(play(g, 'equation2', ['x - 2y + 4 = 0'])).toEqual(['credit']);
    expect(play(g, 'equation2', ['2x - 4y + 8 = 0'])).toEqual(['credit']);
  });
  it('refuses what the engine does not find: a wrong directrix, a tangent at a point off the curve, a vertex of an ellipse', () => {
    expect(() => build({ conic: 'y^2 = 4x', figure: FIG, equations: [{ equation: 'x = -2', form: 'line', is: 'directrix' }] })).toThrow(/not the directrix/);
    expect(() =>
      build({ conic: 'y^2 = 4x', figure: [...FIG, { id: 'B', at: [1, 1] }], equations: [{ equation: 'x - y = 0', form: 'cartesian', is: 'tangent', at: 'B' }] }),
    ).toThrow(/not on the curve/);
    expect(() => build({ conic: 'x^2/4 + y^2 = 1', figure: FIG, elements: { S: 'vertex' }, values: [{ ref: 'S', goal: '(0;0)' }] })).toThrow(/centre/);
    expect(() => build({ conic: 'xy = 1', figure: FIG, values: [{ ref: 'A', goal: '(4;4)' }] })).toThrow(/no xy/);
  });
});

describe('conic_values: an ellipse and a hyperbola', () => {
  it('the foci of x²/25 + y²/9 = 1 are (±4 ; 0); its directrices x = ±25/4', () => {
    const g = build({
      conic: 'x^2/25 + y^2/9 = 1',
      figure: [{ id: 'O', at: [0, 0] }],
      elements: { F: 'focus', "F'": 'focus2' },
      values: [{ ref: 'F', goal: '(4;0)' }, { ref: "F'", goal: '(-4;0)' }],
      equations: [{ equation: 'x = 25/4', form: 'line', is: 'directrix' }],
    });
    expect(play(g, 'coords', ['F(4;0)'])).toEqual(['credit']);
    expect(play(g, 'coords2', ["F'(-4;0)"])).toEqual(['credit']);
    expect(play(g, 'equation', ['4x - 25 = 0'])).toEqual(['credit']);
  });
  it('an asymptote of x² − y²/3 = 1', () => {
    const g = build({
      conic: 'x^2 - y^2/3 = 1',
      figure: [{ id: 'O', at: [0, 0] }],
      equations: [{ equation: 'y = sqrt(3)x', form: 'reduced', is: 'asymptote' }],
    });
    expect(play(g, 'equation', ['y = sqrt(3)x'])).toEqual(['credit']);
    expect(() =>
      build({ conic: 'x^2 - y^2/3 = 1', figure: [{ id: 'O', at: [0, 0] }], equations: [{ equation: 'y = 3x', form: 'reduced', is: 'asymptote' }] }),
    ).toThrow(/not the asymptote/);
  });
});
