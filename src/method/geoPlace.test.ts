/**
 * Pack G1, `geo_place`: placing points on a plane figure, on the board. The
 * target is the model's point (never a number); the screen's figure leaves
 * out the points still to place; his line is judged with the model (right,
 * counted from the other end, off, missing); a point that is not hidden or
 * not on its object is refused when the graph is built.
 */
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { placeComponentOf } from './placeLine';
import { replyForLine } from './replies';
import { buildGraphFor } from './templates';
import './library';

const build = (args: object): Graph => buildGraphFor({ template: 'geo_place', args: args as never }, { inputs: {} });
const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string) => evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted: [] }).outcome;
};

/** 1s-thales-2 Q4: the ring P on the cable [BD] with BP = BD/3, Q on the pole with AQ = 4. */
const POLES = [
  { id: 'A', at: [0, 0] },
  { id: 'D', at: [9, 0] },
  { id: 'B', at: [0, 6] },
  { id: 'C', at: [9, 3] },
  { id: 'O', inter: [['B', 'D'], ['A', 'C']] },
  { id: 'P', hidden: true, along: ['B', 'D'], k: 1 / 3 },
  { id: 'Q', hidden: true, along: ['A', 'B'], k: 4 / 6 },
];
const ARGS = {
  figure: POLES,
  objects: [
    { segment: ['A', 'B'], style: 'thick' },
    { segment: ['D', 'C'], style: 'thick' },
    { segment: ['A', 'D'] },
    { segment: ['B', 'D'] },
    { segment: ['A', 'C'], style: 'dashed' },
    { segment: ['P', 'Q'] },
  ],
  marks: [{ right: ['B', 'A', 'D'] }, { text: '6 m', at: ['A', 'B'] }],
  place: [{ points: [{ id: 'P', on: { segment: ['B', 'D'] } }] }, { points: [{ id: 'Q', on: { segment: ['A', 'B'] } }] }],
};

describe('geo_place on the board', () => {
  const g = build(ARGS);
  const ev = onBoard(g);

  it('one card per step; the screen gets the figure without the points still to place', () => {
    expect(g.nodes.map(n => n.id)).toEqual(['place1', 'place2']);
    const b1 = notationOf(g.nodes.find(n => n.id === 'place1'))!.place!;
    const c1 = placeComponentOf(b1);
    expect(c1.component).toBe('GeometryCanvas');
    const ids = (c1.props as { points: { id: string }[] }).points.map(p => p.id);
    expect(ids).toEqual(['A', 'D', 'B', 'C', 'O']);
    // [PQ] needs P and Q: not drawn yet.
    expect(JSON.stringify(c1.props)).not.toContain('"P","Q"');
    // On the second card P is placed and shown; Q is still out.
    const c2 = placeComponentOf(notationOf(g.nodes.find(n => n.id === 'place2'))!.place!).props as { points: { id: string; hidden?: boolean }[] };
    expect(c2.points.find(p => p.id === 'P')).toMatchObject({ hidden: false });
    expect(c2.points.some(p => p.id === 'Q')).toBe(false);
  });

  it('judges his line with the model: right, counted from the other end, off, missing, unreadable', () => {
    expect(ev('place1', 'P[BD]4/12')).toMatchObject({ kind: 'credit' });
    expect(ev('place1', 'P[BD]8/12')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_other_end', label: 'P' } });
    expect(ev('place1', 'P[BD]6/12')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_off', label: 'P' } });
    expect(ev('place1', 'P[AB]4/12')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_missing' } });
    expect(ev('place1', 'P = 3')).toMatchObject({ kind: 'unreadable' });
    expect(ev('place2', 'Q[AB]8/12')).toMatchObject({ kind: 'credit' });
  });

  it('the note names the point, in words', () => {
    const r = replyForLine(ev('place1', 'P[BD]8/12'), { graph: g } as never);
    expect(JSON.stringify(r)).toContain('place_other_end');
  });

  it('refuses a point that is not hidden or not on its object; a circle has 15° steps', () => {
    expect(() => build({ ...ARGS, place: [{ points: [{ id: 'O', on: { segment: ['B', 'D'] } }] }] })).toThrow(/hidden point/);
    expect(() => build({ ...ARGS, place: [{ points: [{ id: 'P', on: { segment: ['A', 'C'] } }] }] })).toThrow(/not on AC/);
    // A circle: 15° steps.
    const round = build({
      figure: [
        { id: 'O', at: [0, 0] },
        { id: 'A', at: [3, 0] },
        { id: 'M', hidden: true, rotate: { of: 'A', about: 'O', deg: 60 } },
      ],
      objects: [{ circle: { centre: 'O', through: 'A' }, label: '(C)' }],
      place: [{ points: [{ id: 'M', on: { circle: { centre: 'O', through: 'A' } } }] }],
    });
    expect(onBoard(round)('place1', 'M[CO]60°')).toMatchObject({ kind: 'credit' });
    expect(onBoard(round)('place1', 'M[CO]300°')).toMatchObject({ kind: 'expr_wrong', place: { code: 'place_off' } });
  });
});
