/**
 * Pack G0 «Sans figure» (docs/content/PACK_G_PLAN.md section (c)): placing
 * points with no curve on the board (`curve_draw` with a graduated `axis`,
 * or the points (n ; uₙ) of a sequence, each term from engine.sequences),
 * played through the board's own judge; and the lower reason cards
 * (`proof.reasons_lower` part 1) in the reason library.
 */
import { reasonById, reasonsOf, searchReasons } from '../content/reasons';
import { lowerReasons } from '../content/reasons/lower';
import { RichSchema } from '../content/schema';
import { EngineError } from '../engine/rational';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { mutationsFor } from './mutations';
import { placeComponentOf } from './placeLine';
import { buildGraphFor } from './templates';
import './library';

const build = (args: object): Graph => buildGraphFor({ template: 'curve_draw', args: args as never }, { inputs: {} });
const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted: [] }).outcome;
};

describe('placing on a graduated line (curve_draw axis, PointPlacer on the board)', () => {
  // 1s-repere-1 1a.ii: place A, B, C of abscissas −3, 1/2 and 2 on the line.
  const g = build({
    axis: { from: -4, to: 4, step: 0.5 },
    points: [{ label: 'O', x: 0 }],
    place: [
      {
        objects: [
          { kind: 'point', id: 'A', x: -3 },
          { kind: 'point', id: 'B', x: '1/2' },
          { kind: 'point', id: 'C', x: 2 },
        ],
      },
    ],
  });
  const play = onBoard(g);

  it('the board shows PointPlacer on the line, never the targets', () => {
    const node = g.nodes.find(n => n.place)!;
    expect(node.place!.board.axis).toEqual({ from: -4, to: 4, step: 0.5 });
    const spec = placeComponentOf(node.place!.board);
    expect(spec).toEqual({
      component: 'PointPlacer',
      props: {
        axis: 'line',
        line: { from: -4, to: 4, step: 0.5 },
        points: [{ label: 'O', x: 0 }],
        objects: [
          { id: 'A', label: 'A' },
          { id: 'B', label: 'B' },
          { id: 'C', label: 'C' },
        ],
      },
    });
    expect(JSON.stringify(spec)).not.toContain('targets');
  });

  it('his line is right within half a graduation, and names the point that is off', () => {
    expect(play('place1', 'A(-3) B(0,5) C(2)').kind).toMatch(/^(credit|final)$/);
    expect(play('place1', 'A(−3) B(0,5) C(2,5)')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_x', label: 'C' } });
    expect(play('place1', 'A(-3;0) B(0,5;0) C(2;0)').kind).toBe('unreadable');
  });

  it('refuses content that a graduated line cannot hold', () => {
    expect(() => build({ axis: { from: 0, to: 4 }, expr: 'x', place: [{ objects: [{ kind: 'point', id: 'A', x: 1 }] }] })).toThrow(EngineError);
    expect(() => build({ axis: { from: 0, to: 4 }, place: [{ objects: [{ kind: 'point', id: 'A', x: 1, y: 2 }] }] })).toThrow(EngineError);
    expect(() => build({ axis: { from: 0, to: 4 }, place: [{ objects: [{ kind: 'line', id: 'T', vertical: 1 }] }] })).toThrow(/points only/);
    expect(() => build({ axis: { from: 0, to: 4 }, place: [{ objects: [{ kind: 'point', id: 'A', x: 9 }] }] })).toThrow(/outside/);
    expect(() => build({ axis: { from: 0, to: 100, step: 1 }, place: [{ objects: [{ kind: 'point', id: 'A', x: 9 }] }] })).toThrow(/graduations/);
  });
});

describe('the points (n ; uₙ) of a sequence (2s-suar-1 4a, 3sab-sui-1 A1b)', () => {
  // 2s-suar-1: (Uₙ) arithmetic with U₇ = 26 and U₁₉ = 62, so U₀ = 5 and r = 3.
  const args = {
    grid: { x: [-1, 5], y: [0, 18] },
    sequences: { u: { u0: '5', f: 'x+3' } },
    place: [
      {
        objects: [0, 1, 2, 3, 4].map(n => ({ kind: 'point', id: `A${n}`, label: `A${'₀₁₂₃₄'[n]}`, x: n, term: 'u' })),
      },
    ],
  };
  const g = build(args);
  const play = onBoard(g);

  it('each target is the engine\'s term, and the grid shows no curve', () => {
    const node = g.nodes.find(n => n.place)!;
    expect(node.place!.targets.map(t => (t.kind === 'point' ? [t.x, t.y] : null))).toEqual([
      [0, 5],
      [1, 8],
      [2, 11],
      [3, 14],
      [4, 17],
    ]);
    expect(node.place!.board.curves).toEqual([]);
    expect(placeComponentOf(node.place!.board).component).toBe('GridPlacer');
  });

  it('his placement is judged on the grid; a point put at (n ; n) or one step off is named', () => {
    expect(play('place1', 'A0(0;5) A1(1;8) A2(2;11) A3(3;14) A4(4;17)').kind).toMatch(/^(credit|final)$/);
    expect(play('place1', 'A0(0;5) A1(1;8) A2(2;12) A3(3;14) A4(4;17)')).toMatchObject({
      kind: 'expr_wrong',
      place: { code: 'place_y', label: 'A₂' },
    });
    expect(play('place1', 'A0(5;0) A1(1;8) A2(2;11) A3(3;14) A4(4;17)')).toMatchObject({
      place: { code: 'place_both', label: 'A₀' },
    });
  });

  it('a term and a y that disagree, or a term with no sequence, are refused at build', () => {
    expect(() =>
      build({ ...args, place: [{ objects: [{ kind: 'point', id: 'A', x: 2, term: 'u', y: 12 }] }] }),
    ).toThrow(/is not u\(2\)/);
    expect(() =>
      build({ grid: args.grid, place: [{ objects: [{ kind: 'point', id: 'A', x: 2, term: 'u' }] }] }),
    ).toThrow(/needs sequences/);
    expect(() => build({ ...args, place: [{ objects: [{ kind: 'point', id: 'A', x: 1.5, term: 'u' }] }] })).toThrow(
      /whole index/,
    );
  });
});

describe('proof.reasons_lower, part 1: the order and algebra cards', () => {
  it('are in the reason library, each with its derja and its French twin', () => {
    const cards = lowerReasons();
    expect(cards.length).toBeGreaterThanOrEqual(15);
    for (const c of cards) {
      expect(reasonById(c.id)).toBeDefined();
      expect(c.level).toBe('lower');
      expect(RichSchema.safeParse(c.say).success).toBe(true);
      expect(c.say.ar).toBeDefined();
      expect(c.say.simple).toBeDefined();
      expect(c.reviewed).toBe(false);
      expect(c.count).toBe(c.used.length);
    }
  });

  it('the algebra subject lists them, and a search finds them', () => {
    const algebra = reasonsOf('algebra');
    expect(algebra.length).toBeGreaterThanOrEqual(12);
    expect(algebra.every(c => c.subject === 'algebra')).toBe(true);
    expect(searchReasons('carre est positif', 'algebra').some(c => c.id === 'al.carre-positif')).toBe(true);
    expect(searchReasons('inverses', 'algebra').some(c => c.id === 'al.inverse-ordre')).toBe(true);
  });
});

describe('an explicit sequence with its curve (3sab-sui-1 A1b)', () => {
  // uₙ = f(n) with f(x) = (3x + 1)/(x + 2): the points A₀ … A₄ near the hyperbola.
  const g = build({
    expr: '(3x+1)/(x+2)',
    name: 'f',
    grid: { x: [-1, 5], y: [0, 3], stepX: 1, stepY: 0.5 },
    sequences: { u: { expr: '(3n+1)/(n+2)' } },
    place: [{ objects: [0, 1, 2, 3, 4].map(n => ({ kind: 'point', id: `A${n}`, x: n, term: 'u' })) }],
  });
  const play = onBoard(g);

  it('the targets are the exact terms 1/2, 4/3, 7/4, 2, 13/6', () => {
    const node = g.nodes.find(n => n.place)!;
    const ys = node.place!.targets.map(t => (t.kind === 'point' ? t.y : NaN));
    [1 / 2, 4 / 3, 7 / 4, 2, 13 / 6].forEach((y, i) => expect(ys[i]).toBeCloseTo(y, 12));
  });

  it('the nearest crossings are right; a point one half-step too high is named', () => {
    expect(play('place1', 'A0(0;0.5) A1(1;1.5) A2(2;2) A3(3;2) A4(4;2)').kind).toMatch(/^(credit|final)$/);
    expect(play('place1', 'A0(0;0.5) A1(1;1.5) A2(2;2) A3(3;2.5) A4(4;2)')).toMatchObject({
      place: { code: 'place_y' },
    });
  });
});
