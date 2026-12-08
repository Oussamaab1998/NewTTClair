/**
 * Pack C, `curve_draw` (docs/content/C_PACK_PLAN.md section 6, mockups A
 * and C): the placement engine (src/engine/placement.ts), the template and
 * its steps played on the board, on the shapes of the map rows it serves.
 */
import {
  decodePlacement,
  encodePlacement,
  judgePlacement,
  snap,
  type Grid,
  type PlaceTarget,
} from '../engine/placement';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { replyForLine } from './replies';
import { buildGraphFor } from './templates';
import './library';

const build = (args: object): Graph => buildGraphFor({ template: 'curve_draw', args: args as never }, { inputs: {} });

const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted: [] }).outcome;
};

const G1: Grid = { x: [-3, 4], y: [-2, 5], stepX: 1, stepY: 1 };
const judge = (g: Grid, targets: PlaceTarget[], raw: string) => judgePlacement(g, targets, decodePlacement(raw)!);

describe('engine: placing on the grid (placement.ts)', () => {
  it('snaps a touch to the nearest crossing, inside the grid', () => {
    expect(snap(G1, 2.6, 0.4)).toEqual({ x: 3, y: 0 });
    expect(snap(G1, 9, -7)).toEqual({ x: 4, y: -2 });
    const half: Grid = { x: [0, 3], y: [-1, 1], stepX: 0.5, stepY: 0.25 };
    expect(snap(half, 1.3, 0.13)).toEqual({ x: 1.5, y: 0.25 });
  });

  it('writes a placement as one line and reads it back (a decimal comma, no eval)', () => {
    const line = encodePlacement([
      { kind: 'point', id: 'A', at: { x: 2, y: 1.5 } },
      { kind: 'line', id: 'T_A', at: { x: -1, y: 0 }, to: { x: 0, y: 2 } },
    ]);
    expect(line).toBe('A(2;1,5) (T_A):(-1;0)(0;2)');
    expect(decodePlacement(line)).toEqual([
      { kind: 'point', id: 'A', at: { x: 2, y: 1.5 } },
      { kind: 'line', id: 'T_A', at: { x: -1, y: 0 }, to: { x: 0, y: 2 } },
    ]);
    expect(decodePlacement('A(2.5 ; −1), B(0;0)')).toHaveLength(2);
    for (const junk of ['x+1', 'A(1;2) A(2;2)', 'A(1,2)', 'A(1;2) +', '', 'constructor(1;1)x']) {
      expect(decodePlacement(junk)).toBeNull();
    }
  });

  it('a point is right within half a square on each axis, and says which coordinate is off', () => {
    const A: PlaceTarget[] = [{ kind: 'point', id: 'A', x: 3, y: 3 }];
    expect(judge(G1, A, 'A(3;3)').ok).toBe(true);
    expect(judge(G1, A, 'A(3;4)').verdicts[0]).toEqual({ id: 'A', ok: false, why: 'y' });
    expect(judge(G1, A, 'A(2;3)').verdicts[0]).toEqual({ id: 'A', ok: false, why: 'x' });
    expect(judge(G1, A, 'A(2;2)').verdicts[0]).toEqual({ id: 'A', ok: false, why: 'both' });
    expect(judge(G1, A, 'B(3;3)').verdicts[0]).toEqual({ id: 'A', ok: false, why: 'missing' });
    // e²/4 ≈ 1.85 on a half-unit grid (2025 p4 II1a): the crossing 2 is right, 1.5 is not.
    const half: Grid = { x: [-1, 3], y: [-4, 3], stepX: 0.5, stepY: 0.5 };
    const E: PlaceTarget[] = [{ kind: 'point', id: 'A', x: 2, y: Math.E ** 2 / 4 }];
    expect(judge(half, E, 'A(2;2)').ok).toBe(true);
    expect(judge(half, E, 'A(2;1,5)').ok).toBe(false);
  });

  it('a line: its point, then its step «avance / monte» within half a square', () => {
    const T: PlaceTarget[] = [{ kind: 'line', id: 'T', slope: 2, through: { x: 2, y: 0 }, anchor: 'given' }];
    expect(judge(G1, T, '(T):(2;0)(3;2)').ok).toBe(true);
    expect(judge(G1, T, '(T):(2;0)(4;4)').ok).toBe(true);
    expect(judge(G1, T, '(T):(2;0)(3;1)').verdicts[0]).toMatchObject({ why: 'line_slope' });
    expect(judge(G1, T, '(T):(1;-2)(2;0)').verdicts[0]).toMatchObject({ why: 'line_point' });
    // Any point of the line (1ère: draw D: y = 2x − 4).
    const D: PlaceTarget[] = [{ kind: 'line', id: 'T', slope: 2, through: { x: 2, y: 0 }, anchor: 'any' }];
    expect(judge(G1, D, '(T):(0;-4)(1;-2)').ok).toBe(true);
    expect(judge(G1, D, '(T):(0;-3)(1;-1)').verdicts[0]).toMatchObject({ why: 'line_point' });
    // A vertical line (an asymptote x = 1) and a horizontal one (a horizontal tangent).
    const V: PlaceTarget[] = [{ kind: 'line', id: 'T', slope: 'vertical', through: { x: 1, y: 0 }, anchor: 'any' }];
    expect(judge(G1, V, '(T):(1;3)(1;4)').ok).toBe(true);
    expect(judge(G1, V, '(T):(1;3)(2;3)').verdicts[0]).toMatchObject({ why: 'line_slope' });
    const H: PlaceTarget[] = [{ kind: 'line', id: 'T', slope: 0, through: { x: 1, y: 2 / Math.E }, anchor: 'given' }];
    expect(judge({ ...G1, stepY: 0.25 }, H, '(T):(1;0,75)(2;0,75)').ok).toBe(true);
    expect(judge({ ...G1, stepY: 0.25 }, H, '(T):(1;0,75)(2;1)').verdicts[0]).toMatchObject({ why: 'line_slope' });
  });

  it('an irrational direction u(1 ; 1 + β): the steps that stay within half a square', () => {
    const m = 1 + (Math.sqrt(5) - 1) / 2; // β the zero of x² + x − 1 on [0, 1]
    const T: PlaceTarget[] = [{ kind: 'line', id: 'T', slope: m, through: { x: 0, y: 1 }, anchor: 'given' }];
    expect(judge(G1, T, '(T):(0;1)(1;3)').ok).toBe(true); // rise 2 for 1.62
    expect(judge(G1, T, '(T):(0;1)(1;2)').ok).toBe(false); // rise 1
    expect(judge(G1, T, '(T):(0;1)(5;9)').ok).toBe(true); // rise 8 for 8.09
  });
});

describe('curve_draw on the board', () => {
  // f(x) = x² − 2x: A(3, f(3)), B(−1, f(−1)), then the tangent at 2 (mockups A and C).
  const args = {
    expr: 'x^2-2x',
    grid: { x: [-3, 4], y: [-2, 5] },
    place: [
      { objects: [{ kind: 'point', id: 'A', x: 3 }, { kind: 'point', id: 'B', x: -1 }] },
      { objects: [{ kind: 'line', id: 'T', tangentAt: 2, slope: '2' }] },
    ],
    reads: [{ kind: 'value', at: 0, value: '0' }],
  };

  it('has one card per placement step, then the reads', () => {
    const g = build(args);
    expect(g.cards).toEqual(['look', 'place1', 'place2', 'read1', 'conclude']);
  });

  it('plays: the placement is credited, a point off names the coordinate and the object', () => {
    const g = build(args);
    const ev = onBoard(g);
    expect(ev('place1', 'A(3;3) B(-1;3)')).toMatchObject({ kind: 'credit' });
    expect(ev('place1', 'A(3;3) B(-1;1)')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_y', label: 'B' } });
    expect(ev('place1', 'A(4;3) B(-1;3)')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_x', label: 'A' } });
    expect(ev('place1', 'A(3;3)')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_missing', label: 'B' } });
    expect(ev('place1', 'x^2-2x')).toMatchObject({ kind: 'unreadable' });
    expect(ev('place2', '(T):(2;0)(3;2)')).toMatchObject({ kind: 'credit' });
    expect(ev('place2', '(T):(2;0)(3;1)')).toMatchObject({ place: { code: 'place_line_slope', label: '(T)' } });
    expect(ev('place2', '(T):(1;-1)(2;1)')).toMatchObject({ place: { code: 'place_line_point' } });
    expect(ev('read1', '0')).toMatchObject({ kind: 'credit' });
  });

  it('the reply names what is off, never the target', () => {
    const g = build(args);
    const o = onBoard(g)('place1', 'A(3;3) B(-1;1)');
    const r = replyForLine(o, {
      raw: 'A(3;3) B(-1;1)',
      misconceptions: {} as never,
      shown: [],
      target: null,
      recap: () => ({ kind: 'neutral', code: 'generic' }),
    });
    expect(JSON.stringify(r.parts)).toContain('"code":"place_y","line":"B"');
    expect(JSON.stringify(r.parts)).not.toContain('(-1;3)');
  });

  it('the screen gets the board only: the grid, the curve, the objects, never the targets', () => {
    const g = build(args);
    const n = g.nodes.find(x => x.id === 'place1')!;
    const board = notationOf(n)?.place;
    expect(board?.objects).toEqual([
      { id: 'A', label: 'A', kind: 'point' },
      { id: 'B', label: 'B', kind: 'point' },
    ]);
    expect(board?.curves).toEqual([{ fn: 'expr:x^2-2x', name: 'f' }]);
    expect(JSON.stringify(board)).not.toMatch(/targets|"y":3/);
  });

  it('1ère (1s-sys-1 5a): two lines from any of their points, then their intersection K', () => {
    const g = build({
      grid: { x: [-1, 6], y: [-1, 5] },
      place: [
        {
          objects: [
            { kind: 'line', id: 'D1', through: { x: 0, y: 0 }, slope: '1', anchor: 'any' },
            { kind: 'line', id: 'D2', through: { x: 0, y: 3 }, slope: '-1/2', anchor: 'any' },
          ],
        },
        { objects: [{ kind: 'point', id: 'K', x: 2, y: '2' }] },
      ],
    });
    const ev = onBoard(g);
    expect(ev('place1', '(D1):(1;1)(2;2) (D2):(0;3)(2;2)')).toMatchObject({ kind: 'credit' });
    expect(ev('place1', '(D1):(1;1)(2;2) (D2):(0;3)(1;2)')).toMatchObject({ place: { code: 'place_line_slope', label: '(D2)' } });
    expect(ev('place2', 'K(2;2)')).toMatchObject({ kind: 'credit' });
  });

  it('1ère (1s-aff-2 2c): two lines drawn, then f(x) ≥ g(x) read on the drawing', () => {
    const g = build({
      expr: '-x+3',
      name: 'f',
      grid: { x: [-2, 5], y: [-2, 5] },
      place: [
        {
          objects: [
            { kind: 'line', id: 'D', through: { x: 0, y: '3' }, slope: '-1', anchor: 'any' },
            { kind: 'line', id: 'Δ', label: '(Δ)', through: { x: 0, y: '-1' }, slope: '1', anchor: 'any' },
          ],
        },
      ],
      reads: [{ kind: 'solutions', start: '-x+3>=x-1', goals: ['S=]-∞;2]'] }],
    });
    const ev = onBoard(g);
    expect(ev('place1', '(D):(0;3)(1;2) (Δ):(1;0)(2;1)')).toMatchObject({ kind: 'credit' });
    expect(ev('read1', 'S=]-∞;2]')).toMatchObject({ kind: 'credit' });
    expect(ev('read1', 'S=[2;+∞[')).not.toMatchObject({ kind: 'credit' });
  });

  it('bac (2026 p4 7, 2025 si p4 5): a horizontal tangent, a direction u(1 ; 1 + β)', () => {
    const h = build({
      expr: '2x*e^(-x)',
      grid: { x: [-1, 4], y: [-1, 2], stepY: 0.25 },
      place: [{ objects: [{ kind: 'line', id: 'T', tangentAt: 1 }] }],
    });
    expect(onBoard(h)('place1', '(T):(1;0,75)(2;0,75)')).toMatchObject({ kind: 'credit' });
    const u = build({
      constants: { 'β': { g: 'x^2+x-1', interval: [0, 1] } },
      grid: { x: [-2, 4], y: [-2, 6] },
      place: [{ objects: [{ kind: 'line', id: 'T', through: { x: 0, y: '1' }, slope: '1+β' }] }],
    });
    expect(onBoard(u)('place1', '(T):(0;1)(1;3)')).toMatchObject({ kind: 'credit' });
    // A point of the paper read on the curve: y = e²/4 is checked against f(2).
    const pts = build({
      expr: 'e^x/2',
      grid: { x: [-1, 3], y: [-1, 4], step: 0.5 },
      place: [{ objects: [{ kind: 'point', id: 'A', x: 2, y: 'e^2/2' }] }],
    });
    expect(onBoard(pts)('place1', 'A(2;3,5)')).toMatchObject({ kind: 'credit' });
  });

  it('refuses what the engine contradicts, and boards the grid cannot draw', () => {
    expect(() => build({ ...args, place: [{ objects: [{ kind: 'point', id: 'A', x: 3, y: '4', on: 'f' }] }] })).toThrow(/is not f\(3\)/);
    expect(() => build({ ...args, place: [{ objects: [{ kind: 'line', id: 'T', tangentAt: 2, slope: '3' }] }] })).toThrow(/is not f'/);
    expect(() => build({ ...args, place: [{ objects: [{ kind: 'point', id: 'A', x: 5 }] }] })).toThrow(/outside the grid/);
    expect(() => build({ ...args, grid: { x: [-30, 30], y: [-2, 5] } })).toThrow(/the grid refuses/);
    expect(() => build({ ...args, place: [{ objects: [{ kind: 'circle', id: 'A' }] }] })).toThrow(/point or line/);
    expect(() => build({ grid: args.grid, place: [{ objects: [{ kind: 'point', id: 'A', x: 1 }] }] })).toThrow(/no curve/);
    expect(() => build({ ...args, place: [{ objects: [{ kind: 'line', id: 'T', tangentAt: 2, slope: '2' }] }], grid: { x: [-3, 4], y: [-2, 5], stepY: 0.1 } })).toThrow(/too steep/);
  });
});
