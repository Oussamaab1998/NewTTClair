/**
 * engine.geo2d, the figure model of pack G1 (docs/content/PACK_G_PLAN.md
 * (c) G1.1): points free on an object, the circle meetings, the helper
 * points; the canvas's objects and marks (a mark is a claim checked on
 * every position); placing a point on an object with its snap, the
 * engine's verdict, and the line it sends.
 */
import {
  angleIn,
  checkClaim,
  close,
  decodeOn,
  dist,
  encodeOn,
  figureIssues,
  judgeOn,
  lengthIn,
  makeModel,
  objectName,
  paramOn,
  pointOn,
  positionsOf,
  pt,
  snapOn,
  type FigObject,
  type Mark,
  type PointDef,
} from './geo2d';
import { EngineError } from './rational';

/** 1s-thales-2: the two poles and the two cables (docs/exercises/1s/CH02_THALES.md, exercise 2). */
const POLES: PointDef[] = [
  { id: 'A', at: [0, 0] },
  { id: 'D', at: [9, 0] },
  { id: 'B', at: [0, 6] },
  { id: 'C', at: [9, 3] },
  { id: 'O', inter: [['B', 'D'], ['A', 'C']] },
  { id: 'H', foot: { of: 'O', on: ['A', 'D'] } },
  { id: 'P', hidden: true, along: ['B', 'D'], k: 1 / 3 },
  { id: 'Q', hidden: true, along: ['A', 'B'], k: 4 / 6 },
];

describe('the figure model: points built from objects', () => {
  it('a point free on a segment moves along it in every position', () => {
    const model = makeModel([
      { id: 'A', free: true, at: [0, 0] },
      { id: 'B', free: true, at: [6, 0] },
      { id: 'C', free: true, at: [1, 4] },
      { id: 'M', on: { segment: ['B', 'C'] }, t: 0.25 },
    ]);
    expect(model.free).toBe(true);
    const ps = positionsOf(model);
    expect(ps).toHaveLength(6);
    const m0 = ps[0]!.get('M')!;
    expect(close(m0.x, 6 - 5 * 0.25) && close(m0.y, 1)).toBe(true);
    const ks = ps.map(pos => paramOn(pos, { segment: ['B', 'C'] }, pos.get('M')!));
    expect(ks.every(k => k > 0.1 && k < 0.9)).toBe(true);
    expect(new Set(ks.map(k => k.toFixed(3))).size).toBeGreaterThan(1);
    // M is on [BC] always, never the midpoint always.
    expect(checkClaim(model, { kind: 'on_segment', point: 'M', segment: ['B', 'C'] }, ps).holds).toBe('always');
    expect(checkClaim(model, { kind: 'midpoint', point: 'M', of: ['B', 'C'] }, ps).holds).toBe('never');
  });

  it('a point free on a circle stays on it; a figure with only it moving has 6 positions', () => {
    const model = makeModel([
      { id: 'O', at: [0, 0] },
      { id: 'A', at: [4, 0] },
      { id: 'B', along: ['A', 'O'], k: 2 },
      { id: 'M', on: { circle: { centre: 'O', through: 'A' } }, t: 60 },
    ]);
    const ps = positionsOf(model);
    expect(ps).toHaveLength(6);
    expect(close(ps[0]!.get('M')!.x, 2) && close(ps[0]!.get('M')!.y, 4 * Math.sin(Math.PI / 3))).toBe(true);
    // The inscribed angle on a diameter: AMB = 90° wherever M is.
    for (const pos of ps) {
      expect(close(angleIn(pos, 'A', 'M', 'B'), 90, 1e-9)).toBe(true);
      expect(close(lengthIn(pos, 'O', 'M'), 4)).toBe(true);
    }
  });

  it('a line meets a circle (first and second from A to B), two circles meet (left and right)', () => {
    const model = makeModel([
      { id: 'O', at: [0, 0] },
      { id: 'A', at: [-10, 3] },
      { id: 'B', at: [10, 3] },
      { id: 'E', cut: { line: ['A', 'B'], circle: { centre: 'O', radius: 5 } }, pick: 'first' },
      { id: 'F', cut: { line: ['A', 'B'], circle: { centre: 'O', radius: 5 } }, pick: 'second' },
      // The triangle with sides 5, 4, 6 drawn with a compass from [UV].
      { id: 'U', at: [0, -10] },
      { id: 'V', at: [6, -10] },
      { id: 'W', circles: [{ centre: 'U', radius: 5 }, { centre: 'V', radius: 4 }], side: 'left' },
      { id: 'W2', circles: [{ centre: 'U', radius: 5 }, { centre: 'V', radius: 4 }], side: 'right' },
    ]);
    const [pos] = positionsOf(model);
    expect(pos!.get('E')).toEqual(pt(-4, 3));
    expect(pos!.get('F')).toEqual(pt(4, 3));
    expect(close(lengthIn(pos!, 'U', 'W'), 5) && close(lengthIn(pos!, 'V', 'W'), 4)).toBe(true);
    expect(pos!.get('W')!.y).toBeGreaterThan(-10);
    expect(pos!.get('W2')!.y).toBeLessThan(-10);
  });

  it('helper points: the perpendicular through P and the bisector', () => {
    const model = makeModel([
      { id: 'A', free: true, at: [0, 0] },
      { id: 'B', free: true, at: [5, 1] },
      { id: 'C', free: true, at: [1, 4] },
      { id: 'n', hidden: true, normal: { through: 'C', to: ['A', 'B'] } },
      { id: 'K', inter: [['C', 'n'], ['A', 'B']] },
      { id: 'b', hidden: true, bisect: ['B', 'A', 'C'] },
      { id: 'L', inter: [['A', 'b'], ['B', 'C']] },
    ]);
    const ps = positionsOf(model);
    expect(checkClaim(model, { kind: 'perpendicular', a: ['C', 'K'], b: ['A', 'B'] }, ps).holds).toBe('always');
    expect(checkClaim(model, { kind: 'equal_angles', a: ['B', 'A', 'L'], b: ['L', 'A', 'C'] }, ps).holds).toBe('always');
    // The bisector's theorem: LB / LC = AB / AC.
    for (const pos of ps) {
      expect(close(lengthIn(pos, 'L', 'B') / lengthIn(pos, 'L', 'C'), lengthIn(pos, 'A', 'B') / lengthIn(pos, 'A', 'C'), 1e-9)).toBe(true);
    }
  });

  it('refuses a content mistake: an unknown carrier point, no meeting, a bad radius', () => {
    expect(() => makeModel([{ id: 'A', at: [0, 0] }, { id: 'M', on: { segment: ['A', 'B'] }, t: 0.5 }])).toThrow(EngineError);
    expect(() => makeModel([{ id: 'O', at: [0, 0] }, { id: 'M', on: { circle: { centre: 'O', radius: -1 } }, t: 0 }])).toThrow(EngineError);
    const far = makeModel([
      { id: 'O', at: [0, 0] },
      { id: 'A', at: [-10, 9] },
      { id: 'B', at: [10, 9] },
      { id: 'E', cut: { line: ['A', 'B'], circle: { centre: 'O', radius: 5 } }, pick: 'first' },
    ]);
    expect(() => positionsOf(far)).toThrow(EngineError);
  });
});

describe('the objects and marks the canvas draws', () => {
  const objects: FigObject[] = [
    { segment: ['A', 'B'], style: 'thick' },
    { segment: ['D', 'C'], style: 'thick' },
    { segment: ['B', 'D'] },
    { segment: ['A', 'C'], style: 'dashed' },
    { line: ['A', 'D'] },
    { circle: { centre: 'O', through: 'H' }, label: '(C)' },
  ];
  it('names an object as his line writes it', () => {
    expect(objects.map(objectName)).toEqual(['AB', 'DC', 'BD', 'AC', '(AD)', '(C)']);
    expect(objectName({ ray: ['A', 'B'] })).toBe('[AB)');
    expect(objectName({ polygon: ['A', 'B', 'C'] })).toBeNull();
  });

  it('true marks pass; a mark that is not true on the figure is refused', () => {
    const marks: Mark[] = [
      { right: ['B', 'A', 'D'] },
      { right: ['A', 'D', 'C'] },
      { right: ['A', 'H', 'O'] },
      { arrows: [['A', 'B'], ['D', 'C'], ['H', 'O']], n: 1 },
      { text: '6 m', at: ['A', 'B'] },
      { text: '9 m', at: ['A', 'D'] },
    ];
    expect(figureIssues(POLES, objects, marks)).toEqual([]);
    expect(figureIssues(POLES, objects, [{ right: ['B', 'O', 'A'] }])).toEqual(['mark 0: not true on the figure (never)']);
    expect(figureIssues(POLES, objects, [{ ticks: [['A', 'B'], ['D', 'C']], n: 1 }])[0]).toMatch(/not true/);
    expect(figureIssues(POLES, [{ segment: ['A', 'Z'] }], [])).toEqual(['object 0: no point Z']);
    expect(figureIssues(POLES, objects, [{ ticks: [['A', 'B']], n: 5 }])).toEqual(['mark 0: 1 to 3 ticks or arcs']);
  });

  it('a mark true only on the drawing of a free figure is refused («pas toujours vrai»)', () => {
    const tri: PointDef[] = [
      { id: 'A', free: true, at: [0, 0] },
      { id: 'B', free: true, at: [4, 0] },
      { id: 'C', free: true, at: [0, 3] },
      { id: 'I', mid: ['B', 'C'] },
    ];
    // Right at A on the paper's drawing only.
    expect(figureIssues(tri, [], [{ right: ['B', 'A', 'C'] }])[0]).toMatch(/position \d/);
    // IB = IC always.
    expect(figureIssues(tri, [], [{ ticks: [['I', 'B'], ['I', 'C']], n: 2 }])).toEqual([]);
  });
});

describe('placing a point on an object', () => {
  const pos = positionsOf(makeModel(POLES))[0]!;
  const cable = { segment: ['B', 'D'] as const };
  const pole = { segment: ['A', 'B'] as const };

  it('snaps to the nearest twelfth of the segment', () => {
    // A tap a little off the cable near its third.
    const near = pointOn(pos, cable, 0.34);
    expect(snapOn(pos, cable, pt(near.x + 0.1, near.y + 0.05))).toBeCloseTo(4 / 12, 12);
    // Past an end: kept on the segment.
    expect(snapOn(pos, cable, pt(-3, 9))).toBe(0);
    expect(snapOn(pos, pole, pt(0.2, 4.1))).toBeCloseTo(8 / 12, 12);
  });

  it('judges with the model: right, counted from the other end (O), elsewhere', () => {
    expect(judgeOn(pos, cable, 4 / 12, 'P')).toEqual({ id: 'P', ok: true });
    // P on O: BP = 2/3 BD, the third counted from D.
    expect(judgeOn(pos, cable, 8 / 12, 'P')).toEqual({ id: 'P', ok: false, why: 'from_other_end' });
    expect(judgeOn(pos, cable, 6 / 12, 'P')).toEqual({ id: 'P', ok: false, why: 'off' });
    expect(judgeOn(pos, pole, 8 / 12, 'Q')).toEqual({ id: 'Q', ok: true });
    expect(close(dist(pointOn(pos, cable, 4 / 12), pt(3, 4)), 0)).toBe(true);
  });

  it('on a circle: 15° steps, the gap measured round the circle', () => {
    const p2 = positionsOf(
      makeModel([
        { id: 'O', at: [0, 0] },
        { id: 'T', hidden: true, polar: { centre: 'O', r: 3, deg: 355 } },
      ]),
    )[0]!;
    const c = { circle: { centre: 'O', radius: 3 } };
    expect(snapOn(p2, c, pt(3, -0.2))).toBe(0);
    expect(judgeOn(p2, c, 0, 'T').ok).toBe(true);
    expect(judgeOn(p2, c, 30, 'T')).toEqual({ id: 'T', ok: false, why: 'off' });
  });

  it('sends one line and reads it back', () => {
    const line = encodeOn([
      { id: 'P', on: 'BD', t: 4 / 12, n: 12, circle: false },
      { id: 'M', on: 'CO', t: 90, n: 24, circle: true },
    ]);
    expect(line).toBe('P[BD]4/12 M[CO]90°');
    expect(decodeOn(line)).toEqual([
      { id: 'P', on: 'BD', t: 4 / 12 },
      { id: 'M', on: 'CO', t: 90 },
    ]);
    expect(decodeOn('P[BD]4/12 P[AB]1/2')).toBeNull();
    expect(decodeOn('P = 3')).toBeNull();
  });
});
