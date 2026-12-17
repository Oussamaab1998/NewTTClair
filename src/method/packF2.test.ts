/**
 * Pack F2 (docs/content/PACK_E2F2_PLAN.md): trigonometry on a figure. F2.1:
 * cos, sin and tan of a figure read degrees (π in the argument: radians), tan⁻¹,
 * cos⁻¹ and sin⁻¹ give degrees, and an angle from the calculator is a rounded
 * card alone. Played on the pilot 1s-trigo-1's figure: ABC right in A, AB = 9,
 * AC = 12, BC = 15, H the foot from A, D on [AC] with ang(ABD) = 30.
 */
import type { PointDef } from '../engine/geo2d';
import { inverseTrig, readGeoSide, sideValues, figureOf } from '../engine/geoClaims';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import './library';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';

export const TRIGO1: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'B', at: [9, 0] },
  { id: 'C', at: [0, 12] },
  { id: 'H', foot: { of: 'A', on: ['B', 'C'] } },
  { id: 'W', hidden: true, polar: { centre: 'B', r: 1, deg: 150 } },
  { id: 'D', inter: [['B', 'W'], ['A', 'C']] },
];

export const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

export function play(g: Graph, card: string, lines: readonly string[]): string[] {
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
    return o.kind === 'mutation' ? `mutation:${o.id}` : o.kind;
  });
}

describe('F2.1 the reading: degrees on a figure', () => {
  const fig = figureOf(TRIGO1, {});
  const value = (t: string) => sideValues(fig, readGeoSide(t, fig)!)[0]!;

  test('cos, sin, tan of a number or an angle in degrees; π means radians', () => {
    expect(value('cos(60)')).toBeCloseTo(0.5, 12);
    expect(value('cos(60°)')).toBeCloseTo(0.5, 12);
    expect(value('cos(pi/3)')).toBeCloseTo(0.5, 12);
    expect(value('cos(2pi/3)')).toBeCloseTo(-0.5, 12);
    expect(value('cos(ang(ABC))')).toBeCloseTo(0.6, 12);
    expect(value('tan(ABD^)')).toBeCloseTo(Math.sqrt(3) / 3, 12);
    expect(value('sin(30)^2+cos(30)^2')).toBeCloseTo(1, 12);
  });

  test('tan⁻¹, cos⁻¹, sin⁻¹ give degrees', () => {
    expect(value('arctan(1)')).toBeCloseTo(45, 10);
    expect(value('arccos(0,6)')).toBeCloseTo(53.130102354, 8);
    expect(value('cos⁻¹(3/5)')).toBeCloseTo(53.130102354, 8);
    expect(value('sin^(-1)(1/2)')).toBeCloseTo(30, 10);
    expect(inverseTrig('2*arcsin(x)+1')).toBe('2*arctan((x)/sqrt(1-(x)^2))+1');
  });
});

describe('F2.1 on the pilot 1s-trigo-1', () => {
  test('3a cos ABC = AB/BC = 3/5, the ratio upside down named', () => {
    const g = build('geo_values', {
      figure: TRIGO1,
      ref: 'cos(ang(ABC))',
      target: '3/5',
      goals: ['0,6'],
      knownWrong: [{ expr: 'BC/AB', id: 'trig_ratio_upside_down' }, { expr: 'AC/BC', id: 'trig_opposite_for_adjacent' }],
    });
    expect(play(g, 'compute', ['cos(ang(ABC)) = AB/BC = 9/15 = 3/5'])).toEqual(['credit']);
    expect(play(g, 'compute', ['cos(ABC^) = AB/BC = 0,6'])).toEqual(['credit']);
    expect(play(g, 'compute', ['cos(ang(ABC)) = BC/AB = 15/9'])).toEqual(['mutation:trig_ratio_upside_down']);
    expect(play(g, 'compute', ['cos(ang(ABC)) = AC/BC = 12/15'])).toEqual(['mutation:trig_opposite_for_adjacent']);
  });

  test('3b the angle from the calculator: a rounded card alone, or cos⁻¹ written', () => {
    const g = build('geo_values', {
      figure: TRIGO1,
      values: [{ ref: 'ang(ABC)', roundOnly: true, round: { places: 2 } }],
    });
    expect(g.cards).toEqual(['idea', 'approx', 'conclude']);
    expect(g.nodes.find(n => n.id === 'approx')!.forms).toEqual(['53,13']);
    expect(play(g, 'approx', ['53,13'])).toEqual(['credit']);
    expect(play(g, 'approx', ['53,1'])).not.toEqual(['credit']);
    const w = build('geo_values', { figure: TRIGO1, ref: 'ang(ABC)', target: 'arccos(3/5)', goals: ['arccos(0,6)'] });
    expect(play(w, 'compute', ['ang(ABC) = cos⁻¹(0,6)'])).toEqual(['credit']);
    expect(play(w, 'compute', ['ang(ABC) = arccos(4/5)'])).toEqual(['mismatch']);
  });

  test('5a AD = AB × tan 30° = 3√3; 5c ang(DBC) = 53,13 − 30', () => {
    const g = build('geo_values', {
      figure: TRIGO1,
      values: [
        { ref: 'AD', target: '3*sqrt(3)', round: { places: 2 } },
        { ref: 'ang(DBC)', roundOnly: true, round: { places: 2 } },
      ],
    });
    expect(play(g, 'compute', ['AD = AB*tan(ang(ABD)) = 9*tan(30°) = 9*sqrt(3)/3 = 3*sqrt(3)'])).toEqual(['credit']);
    expect(play(g, 'compute', ['AD = 9*tan(30) = 9*sqrt(3)/2'])).toEqual(['mismatch']);
    expect(g.nodes.find(n => n.id === 'approx')!.forms).toEqual(['5,20']);
    expect(g.nodes.find(n => n.id === 'approx2')!.forms).toEqual(['23,13']);
  });
});

describe('F2.4 figure angles and areas in scalar-product lines (2ème)', () => {
  // 2s-trig-2: AB = 50, AC = 30, ang(BAC) = 2π/3, so BC = 70.
  const T2: PointDef[] = [
    { id: 'A', at: [0, 0] },
    { id: 'B', at: [50, 0] },
    { id: 'C', at: [30 * Math.cos((2 * Math.PI) / 3), 30 * Math.sin((2 * Math.PI) / 3)] },
  ];
  // 2s-trig-3 5: AB = 4, AC = 6, ang(BAC) = π/3.
  const T3: PointDef[] = [
    { id: 'A', at: [0, 0] },
    { id: 'B', at: [4, 0] },
    { id: 'C', at: [3, 3 * Math.sqrt(3)] },
  ];

  test('2a cos ABC by Al-Kashi, 3a the law of sines', () => {
    const g = build('ps_values', {
      figure: T2,
      points: ['A', 'B', 'C'],
      values: [
        { ref: 'cos(ang(ABC))', target: '13/14' },
        { ref: 'BC/sin(ang(BAC))', target: '140/sqrt(3)' },
      ],
    });
    expect(play(g, 'compute', ['cos(ABC^) = (AB²+BC²-AC²)/(2×AB×BC) = (2500+4900-900)/7000 = 13/14'])).toEqual(['credit']);
    expect(play(g, 'compute', ['cos(ang(ABC)) = (AB²+AC²-BC²)/(2×AB×BC) = 13/14'])).not.toEqual(['credit']);
    expect(play(g, 'compute2', ['BC/sin(ang(BAC)) = 70/sin(2pi/3) = 70/(sqrt(3)/2) = 140/sqrt(3)'])).toEqual(['credit']);
  });

  test('5b the area ½ × AB × AC × sin BAC', () => {
    const g = build('ps_values', {
      figure: T3,
      points: ['A', 'B', 'C'],
      values: [{ ref: 'aire(ABC)', target: '6*sqrt(3)' }],
    });
    expect(play(g, 'compute', ['\u{1D49C}(ABC) = 1/2×AB×AC×sin(ang(BAC)) = 1/2×4×6×sin(pi/3) = 6√3'])).toEqual(['credit']);
    expect(play(g, 'compute', ['aire(ABC) = AB×AC×sin(ang(BAC)) = 12√3'])).not.toEqual(['credit']);
    expect(g.nodes[0]!.nameKey).toBe('geoNode.area');
  });
});

describe('F2.3 identities in x, the angle x, a named constant', () => {
  test('1s-trigo-3 A1: 1 + tan²x = 1/cos²x for x in ]0°, 90°[', () => {
    const g = build('trig_identity', {
      ref: '1+tan(x)^2',
      goals: ['1/cos(x)^2'],
      on: { from: '0°', to: '90°' },
      knownWrong: [{ expr: '1/sin(x)^2', id: 'trig_sin_for_cos' }],
      reason: true,
    });
    expect(g.cards).toEqual(['reason', 'compute']);
    expect(play(g, 'compute', ['1+tan(x)^2 = 1+sin(x)^2/cos(x)^2 = (cos(x)^2+sin(x)^2)/cos(x)^2 = 1/cos(x)^2'])).toEqual(['credit']);
    // The goal is given: written alone it is a copy.
    expect(play(g, 'compute', ['1/cos(x)^2'])).toEqual(['skipped']);
    expect(play(g, 'compute', ['1/sin(x)^2'])).toEqual(['mutation:trig_sin_for_cos']);
    expect(() => build('trig_identity', { ref: '1+tan(x)^2', goals: ['1/sin(x)^2'], on: { from: '0°', to: '90°' } })).toThrow(/is not/);
  });

  test('3sab-sui-3 3a: 2 + 2cos θ = 4cos²(θ/2)', () => {
    const g = build('trig_identity', { letter: 'θ', ref: '2+2cos(θ)', goals: ['4cos(θ/2)^2'], on: { from: '0', to: 'pi' } });
    expect(play(g, 'compute', ['2+2cos(θ) = 2+2(2cos(θ/2)^2-1) = 4cos(θ/2)^2'])).toEqual(['credit']);
  });

  test('1s-trigo-3: cos x = 2√2/3, x acute, so sin x = 1/3', () => {
    const g = build('trig_exact', {
      angle: { letter: 'x', fn: 'cos', value: '2sqrt(2)/3', from: '0°', to: '90°' },
      ref: 'sin(x)',
      target: '1/3',
      knownWrong: [{ expr: '-1/3', id: 'trig_sign_forgotten' }],
    });
    expect(play(g, 'compute', ['sin(x) = sqrt(1-cos(x)^2) = sqrt(1-8/9) = 1/3'])).toEqual(['credit']);
    expect(play(g, 'compute', ['-1/3'])).toEqual(['mutation:trig_sign_forgotten']);
  });

  test('3s-gp-tr-5 2c: s = sin(π/10) is a root of 8s⁴ − 8s² − s + 1', () => {
    const g = build('trig_exact', { constants: { s: 'sin(pi/10)' }, ref: '8s^4-8s^2-s+1', target: '0' });
    expect(play(g, 'compute', ['8s^4-8s^2-s+1 = 0'])).toEqual(['credit']);
  });
});
