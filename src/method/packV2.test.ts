/**
 * Pack V, slice V2 «Dans un repère» (docs/content/PACK_V_PLAN.md (c)):
 * `tpl.repere_values` and `tpl.repere_equations` through the board's own
 * judge (`evaluateLine`), their build checks, the repère row of the pad
 * (the column key, «;», x and y), the editor's column and the readback.
 */
import type { PointDef } from '../engine/geo2d';
import { EngineError } from '../engine/rational';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { lineLatex } from './lineChain';
import { repArrowsOf } from './repLine';
import { withArrows } from '../hybrid/vectorArrows';
import { apply, emptyEditor, toLine, type Key } from '../lesson/lines/editor';
import { padLayers } from '../lesson/worksheet/keys';
import './library';

/** 1s-repere-3: A(−2 ; 1), B(2 ; 3), C(4 ; −1), K = A*C, D with →AD = →BC. */
const FIG: PointDef[] = [
  { id: 'O', at: [0, 0] },
  { id: 'A', at: [-2, 1] },
  { id: 'B', at: [2, 3] },
  { id: 'C', at: [4, -1] },
  { id: 'K', mid: ['A', 'C'] },
  { id: 'D', translate: { of: 'A', by: ['B', 'C'] } },
];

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

describe('tpl.repere_values: the components (1s-repere-3 Q2)', () => {
  const g = build('repere_values', {
    figure: FIG,
    points: ['A', 'B', 'C'],
    values: [
      { ref: 'vec(AB)', goal: '(4;2)' },
      { ref: 'vec(BC)', goal: '(2;-4)' },
      { ref: 'vec(AC)', goal: '(6;-2)' },
    ],
  });
  it('credits the column and the paper notation, step by step', () => {
    expect(play(g, 'coords', ['vec(AB) = col(2-(-2);3-1)', '= col(4;2)'])).toEqual(['support', 'credit']);
    expect(play(g, 'coords', ['vec(AB) = col(4;2)'])).toEqual(['credit']);
    expect(play(g, 'coords', ['vec(AB)(4;2)'])).toEqual(['credit']);
    expect(play(g, 'coords2', ['vec(BC) = (4-2 ; -1-3) = (2 ; -4)'])).toEqual(['credit']);
  });
  it('names the slip of mockup A: x_B − x_C for →BC', () => {
    expect(play(g, 'coords2', ['vec(BC) = col(2-4;3-(-1))'])).toEqual(['mutation:rep_order']);
    expect(play(g, 'coords2', ['vec(BC) = col(-4;2)'])).toEqual(['mutation:rep_swap']);
  });
  it('draws the step vector, dashed after a wrong line', () => {
    const spec = g.nodes.find(n => n.planCard === 'coords2')!.expr!;
    expect(repArrowsOf(spec, [], 'vec(BC) = col(2-4;3-(-1))')).toEqual([{ from: 'B', to: 'C', tone: 'off' }]);
    expect(repArrowsOf(spec, [], 'vec(BC) = col(2;-4)')).toEqual([{ from: 'B', to: 'C', tone: 'ok' }]);
  });
  it('gives the pad the column key, «;», the arrow and the points', () => {
    const n = notationOf(g.nodes.find(x => x.planCard === 'coords'));
    expect(n?.geo?.repere).toBe(true);
    const keys = padLayers({ notation: n! }).flatMap(l => l.rows.flat());
    expect(keys).toEqual(expect.arrayContaining(['col', ';', 'vec', 'A', 'B', 'C']));
  });
});

describe('tpl.repere_values: distance, midpoint, a point from a condition', () => {
  const g = build('repere_values', {
    figure: FIG,
    points: ['A', 'B', 'C', 'K'],
    values: [
      { ref: 'AB', goal: '2sqrt(5)' },
      { ref: 'K', goal: '(1;0)' },
      { ref: 'D', goal: '(0;-3)', unknown: 'D' },
    ],
  });
  it('a distance: the root of the squares, then simplified', () => {
    expect(play(g, 'coords', ['AB = sqrt((2-(-2))^(2)+(3-1)^(2))', '= sqrt(20)', '= 2sqrt(5)'])).toEqual(['support', 'support', 'credit']);
    expect(play(g, 'coords', ['AB = 4^(2)+2^(2) = 20'])).toEqual(['mutation:rep_no_root']);
  });
  it('the midpoint, by its coordinates or at once', () => {
    expect(play(g, 'coords2', ['K((-2+4)/2 ; (1+(-1))/2) = (1;0)'])).toEqual(['credit']);
    expect(play(g, 'coords2', ['x_K = (-2+4)/2 = 1', 'y_K = 0', 'K(1;0)'])).toEqual(['support', 'support', 'credit']);
    expect(play(g, 'coords2', ['K(-2+4 ; 1+(-1))'])).toEqual(['mutation:rep_mid_half']);
  });
  it('D(x ; y) with →AD = →BC: identities, then the equations at the point', () => {
    expect(play(g, 'coords3', ['vec(AD) = (x+2 ; y-1)', '(x+2 ; y-1) = (2 ; -4)', 'x + 2 = 2', 'x = 0', 'y = -3', 'D(0;-3)'])).toEqual([
      'support',
      'support',
      'support',
      'support',
      'support',
      'credit',
    ]);
    expect(play(g, 'coords3', ['vec(AD) = (x-2 ; y-1)'])[0]).not.toBe('support');
    expect(play(g, 'coords3', ['D(4 ; -3)'])[0]).not.toBe('credit');
  });
  it('refuses a figure with a free point, a goal that is not the ref, a known wrong that is right', () => {
    expect(() => build('repere_values', { figure: [{ id: 'A', free: true, at: [0, 0] }, { id: 'B', at: [1, 1] }], ref: 'AB', goal: 'sqrt(2)' })).toThrow(EngineError);
    expect(() => build('repere_values', { figure: FIG, ref: 'AB', goal: '3' })).toThrow(/not AB/);
    expect(() => build('repere_values', { figure: FIG, ref: 'AB', goal: '2sqrt(5)', knownWrong: [{ expr: 'sqrt(20)', id: 'x' }] })).toThrow(/not wrong/);
  });
});

describe('tpl.repere_equations: a line and a circle as sets of points', () => {
  const g = build('repere_equations', {
    figure: FIG,
    points: ['A', 'B', 'C'],
    equations: [
      { equation: 'x - 2y + 4 = 0', form: 'cartesian', knownWrong: [{ expr: 'x - 2y - 4 = 0', id: 'eq_sign' }] },
      { equation: '(x-1)^2 + y^2 = 10', form: 'circle' },
    ],
  });
  it('the line (AB): det, the expansion, then the cartesian form', () => {
    // Any cartesian equation of (AB) is one: 2x − 4y + 8 = 0 finishes the step.
    expect(play(g, 'equation', ['M ∈ (AB) ⟺ det(vec(AM), vec(AB)) = 0', '(x+2)*2 - (y-1)*4 = 0', '2x - 4y + 8 = 0'])).toEqual([
      'support',
      'support',
      'credit',
    ]);
    expect(play(g, 'equation', ['det(vec(AM), vec(AB)) = (x+2)*2 - (y-1)*4 = 2x - 4y + 8', '2x - 4y + 8 = 0'])).toEqual(['support', 'credit']);
    expect(play(g, 'equation', ['x - 2y + 4 = 0'])).toEqual(['credit']);
    expect(play(g, 'equation', ['y = 1/2x + 2'])).toEqual(['support']);
    expect(play(g, 'equation', ['x - 2y - 4 = 0'])).toEqual(['mutation:eq_sign']);
  });
  it('the circle of centre K through A: either form', () => {
    expect(play(g, 'equation2', ['(x-1)^2 + (y-0)^2 = 10'])).toEqual(['credit']);
    expect(play(g, 'equation2', ['x^2 + y^2 - 2x - 9 = 0'])).toEqual(['credit']);
    expect(play(g, 'equation2', ['(x-1)^2 + y^2 = 10^2'])[0]).not.toBe('credit');
  });
});

describe('the column key and the readback', () => {
  it('the column is two boxes, written col(a;b), drawn as the textbook column', () => {
    let s = emptyEditor();
    for (const k of ['col', '4', 'down', '2'] as Key[]) {
      s = apply(s, k);
    }
    expect(toLine(s.root)).toBe('col(4;2)');
    expect(lineLatex('vec(AB) = col(4;2)')).toBe('\\overrightarrow{AB} = \\binom{4}{2}');
    expect(lineLatex('K(1;0)')).toContain('K');
  });
});

describe('1s-repere-3 Q4 and Q6b: squares of distances, a nameless midpoint, the claims', () => {
  const g4 = build('repere_values', {
    figure: FIG,
    points: ['A', 'B', 'C'],
    values: [
      { ref: 'AB^2+BC^2', goal: '40' },
      { ref: 'AC^2', goal: '40' },
    ],
    claims: [{ claim: 'ABC rectangle isocèle en B', knownWrong: [{ claim: 'ABC rectangle isocèle en A', id: 'rp3_angle_droit_sommet' }] }],
  });
  it('the squares, from the distances or from the components', () => {
    expect(play(g4, 'coords', ['AB^(2) + BC^(2) = 20 + 20 = 40'])).toEqual(['credit']);
    expect(play(g4, 'coords', ['AB^(2) + BC^(2) = (2sqrt(5))^(2) + (2sqrt(5))^(2)', '= 40'])).toEqual(['support', 'credit']);
    expect(play(g4, 'coords2', ['AC^(2) = 6^(2) + (-2)^(2) = 40'])).toEqual(['credit']);
    expect(play(g4, 'coords2', ['AC^(2) = 2sqrt(10)'])[0]).not.toBe('credit');
  });
  it('the claim is checked on the figure', () => {
    expect(play(g4, 'claim', ['ABC rectangle isocèle en B'])).toEqual(['credit']);
    expect(play(g4, 'claim', ['ABC rectangle isocèle en A'])[0]).not.toBe('credit');
  });
  const g6 = build('repere_values', {
    figure: FIG,
    points: ['A', 'B', 'C', 'D', 'K'],
    values: [{ ref: 'K', goal: '(1;0)', nameless: true, given: true }],
    claims: [{ claim: 'ABCD parallélogramme' }, { claim: 'ABCD carré' }],
  });
  it('the midpoint of [BD]: any start, but the work is shown', () => {
    expect(play(g6, 'coords', ['((2+0)/2 ; (3+(-3))/2) = (1;0)'])).toEqual(['credit']);
    expect(play(g6, 'coords', ['(1;0)'])[0]).not.toBe('credit');
    expect(play(g6, 'claim2', ['ABCD carré'])).toEqual(['credit']);
  });
});

describe('2s-gan-1: where two lines meet, a distance from a point to a line', () => {
  // Δ′: 3x − y − 3 = 0 and (AB): x − 2y + 4 = 0 meet at L(2 ; 3) (= B).
  const FIG2: PointDef[] = [...FIG, { id: 'L', at: [2, 3] }];
  const meet = (on: boolean): Graph =>
    build('repere_values', {
      figure: FIG2,
      points: ['A', 'B', 'C', 'L'],
      values: [{ ref: 'L', goal: 'L(2;3)', unknown: 'L', ...(on && { meet: true }) }],
      claims: [{ claim: 'L = B' }],
    });
  it('meet: a linear equation true at the point is a step of the system', () => {
    expect(play(meet(true), 'coords', ['3x - y - 3 = 0', 'y = 3x - 3', 'x - 2(3x - 3) + 4 = 0', '-5x + 10 = 0', 'x = 2', 'y = 3*2 - 3 = 3', 'L(2;3)'])).toEqual([
      'support',
      'support',
      'support',
      'support',
      'support',
      'support',
      'credit',
    ]);
  });
  it('meet: an equation not true at the point, or not linear, is refused', () => {
    expect(play(meet(true), 'coords', ['y = 3x'])[0]).not.toBe('support');
    expect(play(meet(true), 'coords', ['xy = 3x'])[0]).not.toBe('support');
    expect(play(meet(true), 'coords', ['L(3;2)'])[0]).not.toBe('credit');
  });
  it('meet on a pair: E(x ; 0) on the axis, A, B, E aligned (1.c)', () => {
    const g = build('repere_values', {
      figure: [...FIG, { id: 'E', at: [-4, 0] }],
      points: ['A', 'B', 'E'],
      values: [{ ref: 'E', goal: 'E(-4;0)', unknown: 'E', meet: true }],
    });
    expect(
      play(g, 'coords', ['vec(AE) = (x+2 ; -1)', 'det(vec(AB), vec(AE)) = 4*(-1) - (x+2)*2 = -2x - 8', '-2x - 8 = 0', 'x = -4', 'E(-4;0)']),
    ).toEqual(['support', 'support', 'support', 'support', 'credit']);
    expect(play(g, 'coords', ['vec(AE) = (x-2 ; -1)'])[0]).not.toBe('support');
  });
  it('without meet, x and y on both sides must be an identity (a point from a condition)', () => {
    expect(play(meet(false), 'coords', ['y = 3x - 3'])[0]).not.toBe('support');
  });
  it('the content needs the unknown point for meet', () => {
    expect(() => build('repere_values', { figure: FIG2, points: ['A', 'L'], values: [{ ref: 'L', goal: 'L(2;3)', meet: true }] })).toThrow(/meet/);
  });
  it('the claim L = B', () => {
    expect(play(meet(true), 'claim', ['L = B'])).toEqual(['credit']);
    expect(play(meet(true), 'claim', ['L = C'])[0]).not.toBe('credit');
  });
  it('d(C, (AB)) as a nameless value: |ax + by + c| / √(a² + b²)', () => {
    const g = build('repere_values', {
      figure: FIG,
      points: ['A', 'B', 'C'],
      values: [{ ref: 'abs(det(vec(AB), vec(AC)))/AB', goal: '2sqrt(5)', nameless: true, given: true, knownWrong: [{ expr: '2', id: 'no_root' }] }],
    });
    expect(play(g, 'coords', ['abs(4 - 2*(-1) + 4)/sqrt(1^(2) + (-2)^(2)) = 10/sqrt(5) = 2sqrt(5)'])).toEqual(['credit']);
    expect(play(g, 'coords', ['abs(4 - 2*(-1) + 4)/(1^(2) + (-2)^(2)) = 10/5 = 2'])).toEqual(['mutation:no_root']);
    expect(play(g, 'coords', ['2sqrt(5)'])[0]).not.toBe('credit');
  });
});

describe('withArrows: a hidden point draws no arrow', () => {
  it('keeps the arrows between drawn points only', () => {
    const spec = { component: 'GeometryCanvas', props: { points: [{ id: 'A', at: [0, 0] }, { id: 'B', at: [1, 1] }] } } as never;
    expect(withArrows(spec, [{ from: 'A', to: 'D', tone: 'ok' }])).toBe(spec);
    const out = withArrows(spec, [{ from: 'A', to: 'D', tone: 'ok' }, { from: 'A', to: 'B', tone: 'off' }]);
    expect((out.props as { vectors: unknown }).vectors).toEqual([{ from: 'A', to: 'B', tone: 'off' }]);
  });
});
