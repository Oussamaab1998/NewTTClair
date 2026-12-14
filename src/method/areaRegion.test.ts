/**
 * Pack D, `comp.AreaUnderCurve` (mockup A «Les quatre bords», B's tap as a
 * mode): the region engine (src/engine/area.ts), the `region` card of
 * `int_value` and the `area_region` template, played on the board, on the
 * shapes of the map rows they serve (4sab-int-5 3b: 𝒫 and D; 4sab-int-1 3b:
 * a curve and the axis; the «hachurer» rows).
 */
import {
  aboveOn,
  decodeRegion,
  encodeRegion,
  judgeRegion,
  positionOn,
  regionAt,
  unitSquareCm2,
  type AreaRegion,
} from '../engine/area';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { replyForLine } from './replies';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph => buildGraphFor({ template, args: args as never }, { inputs: {} });

const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string) => evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted: [] }).outcome;
};

/** 4sab-int-5 3: 𝒫 : y = −x² + 3x and D : y = x meet at x = 0 and x = 2; 𝒫 is above on [0, 2]. */
const P35 = {
  window: { x: [-1, 4], y: [-1.5, 3] },
  curves: [
    { id: 'P', label: '\u{1D4AB}', expr: '-x^2+3*x', print: '−x² + 3x' },
    { id: 'D', label: 'D', expr: 'x', print: 'x' },
  ],
  cuts: [0, 2, 3],
  top: 'P',
  bottom: 'D',
  from: 0,
  to: 2,
  unit: { x: 2, y: 2 },
};

describe('engine: the region of an area (area.ts)', () => {
  const T: AreaRegion = { top: 'P', bottom: 'D', from: '0', to: '2' };

  it('writes a region as one line and reads it back (no eval)', () => {
    const line = encodeRegion(T);
    expect(line).toBe('haut=P; bas=D; x=0..2');
    expect(decodeRegion(line)).toEqual(T);
    expect(decodeRegion(' haut = axe ; bas=C;x=π/2..0,5 ')).toEqual({ top: 'axe', bottom: 'C', from: 'π/2', to: '0,5' });
    expect(decodeRegion('haut=P; bas=D; x=-1..2.5')).toEqual({ top: 'P', bottom: 'D', from: '-1', to: '2.5' });
    for (const junk of ['', 'P D 0 2', 'haut=P; bas=D; x=0...2', 'haut=P; bas=D', 'haut=P;bas=D;x=0..2; y=1', 'haut=; bas=D; x=0..2']) {
      expect(decodeRegion(junk)).toBeNull();
    }
  });

  it('judges the borders first (swapped, top, bottom), then the lines in any order', () => {
    expect(judgeRegion(T, T)).toEqual({ ok: true });
    expect(judgeRegion(T, { ...T, from: '2', to: '0' })).toEqual({ ok: true });
    expect(judgeRegion(T, { ...T, top: 'D', bottom: 'P' })).toEqual({ ok: false, why: 'swapped' });
    expect(judgeRegion(T, { ...T, top: 'axe' })).toEqual({ ok: false, why: 'top' });
    expect(judgeRegion(T, { ...T, bottom: 'axe' })).toEqual({ ok: false, why: 'bottom' });
    expect(judgeRegion(T, { ...T, to: '3' })).toEqual({ ok: false, why: 'bounds' });
    expect(judgeRegion(T, { ...T, to: 'bord' })).toEqual({ ok: false, why: 'open' });
  });

  it('says where one border is against another on a segment (the sign of the difference)', () => {
    const p = (x: number) => -x * x + 3 * x;
    const d = (x: number) => x;
    expect(aboveOn(p, d, 0, 2)).toEqual({ ok: true });
    expect(aboveOn(d, p, 0, 2)).toMatchObject({ ok: false, why: 'below' });
    expect(aboveOn(p, p, 0, 2)).toMatchObject({ ok: false, why: 'equal' });
    expect(aboveOn(Math.sqrt, () => 0, -1, 1)).toMatchObject({ ok: false, why: 'undefined' });
    expect(positionOn(p, d, 0, 2)).toBe('above');
    expect(positionOn(d, p, 0, 2)).toBe('below');
    expect(positionOn(p, d, 0, 3)).toBe('cross');
  });

  it('finds the region around a tap (mockup B): the lines on each side, the borders under and over', () => {
    const borders = [
      { id: 'P', f: (x: number) => -x * x + 3 * x },
      { id: 'D', f: (x: number) => x },
      { id: 'axe', f: () => 0 },
    ];
    const cuts = [
      { id: '0', x: 0 },
      { id: '2', x: 2 },
      { id: '3', x: 3 },
    ];
    expect(regionAt(borders, cuts, 1, 1.5)).toEqual(T);
    // Under D, above the axis: another part.
    expect(regionAt(borders, cuts, 1, 0.5)).toEqual({ top: 'D', bottom: 'axe', from: '0', to: '2' });
    // Left of x = 0: open.
    expect(regionAt(borders, cuts, -0.5, 0.2)).toMatchObject({ from: 'bord', to: '0' });
    // Above every border: open on top.
    expect(regionAt(borders, cuts, 1, 2.9).top).toBe('bord');
  });

  it('1 u.a. in cm² from the paper’s unit', () => {
    expect(unitSquareCm2({ x: 2, y: 2 })).toBe(4);
    expect(unitSquareCm2({ x: 2, y: 1 })).toBe(2);
  });
});

describe('int_value with a region (4sab-int-5 3b)', () => {
  const g = build('int_value', {
    expr: '-x^2+2*x',
    from: 0,
    to: 2,
    primitive: '-x^3/3+x^2',
    value: '4/3',
    area: true,
    unit: { cm2: 4 },
    areaValue: '16/3',
    region: P35,
  });
  const play = onBoard(g);

  it('puts the region card first, with the figure for the screen and never the target', () => {
    expect(g.cards).toEqual(['region', 'form', 'primitive', 'value', 'area', 'conclude']);
    const n = g.nodes.find(x => x.id === 'region')!;
    const board = notationOf(n)?.area;
    expect(board).toMatchObject({ mode: 'borders', axis: true, unit: { x: 2, y: 2 } });
    expect(board?.cuts.map(c => c.id)).toEqual(['0', '2', '3']);
    expect(JSON.stringify(board)).not.toContain('"top"');
  });

  it('credits the right region (the lines in any order) and names what is off', () => {
    expect(play('region', 'haut=P; bas=D; x=0..2').kind).toBe('credit');
    expect(play('region', 'haut=P; bas=D; x=2..0').kind).toBe('credit');
    expect(play('region', 'haut=D; bas=P; x=0..2')).toEqual({
      kind: 'expr_wrong',
      where: 'whole',
      place: { code: 'area_swapped', label: 'D' },
    });
    expect(play('region', 'haut=P; bas=axe; x=0..2')).toMatchObject({ place: { code: 'area_bottom', label: 'y = 0' } });
    expect(play('region', 'haut=P; bas=D; x=0..3')).toMatchObject({ place: { code: 'area_bounds', label: 'x = 0, x = 3' } });
    expect(play('region', 'P D 0 2')).toEqual({ kind: 'unreadable', reason: 'syntax' });
  });

  it('the reply names the border as its own line, and an open part with no line', () => {
    const table = mutationsFor(g);
    const reply = (raw: string) =>
      replyForLine(evaluateLine({ raw, graph: g, table, card: 'region', credited: new Set(), accepted: [] }).outcome, {
        raw,
        misconceptions: {},
        shown: [],
        target: null,
      } as never);
    expect(JSON.stringify(reply('haut=D; bas=P; x=0..2'))).toContain('"code":"area_swapped","line":"D"');
    expect(JSON.stringify(reply('haut=P; bas=D; x=0..bord'))).toContain('"code":"area_open"}');
  });

  it('then the computation plays as before (primitive, value, cm²)', () => {
    expect(play('primitive', 'F(x)=-x^3/3+x^2').kind).toBe('credit');
    expect(play('area', '4/3*4=16/3').kind).toBe('credit');
  });

  it('refuses a content mistake at build', () => {
    const base = { expr: '-x^2+2*x', from: 0, to: 2, primitive: '-x^3/3+x^2', value: '4/3' };
    // D is not above 𝒫 on [0, 2].
    expect(() => build('int_value', { ...base, region: { ...P35, top: 'D', bottom: 'P' } })).toThrow(/below/);
    // The lines are not the integral's bounds.
    expect(() => build('int_value', { ...base, region: { ...P35, to: 3 } })).toThrow();
    // The integrand is not top − bottom.
    expect(() => build('int_value', { ...base, expr: '-x^2+3*x', primitive: '-x^3/3+3*x^2/2', value: '10/3', region: P35 })).toThrow(/top − bottom/);
    // A line not on the figure.
    expect(() => build('int_value', { ...base, region: { ...P35, cuts: [0, 3] } })).toThrow(/no vertical line/);
  });
});

describe('area_region (the «hachurer» rows)', () => {
  // 4sab-int-1 3b shape: (C) : y = (1 − x)eˣ, the axis, x = 0 and x = 1.
  const C = {
    mode: 'hatch',
    window: { x: [-1, 2], y: [-1, 1.5] },
    curves: [{ id: 'C', label: '(C)', expr: '(1-x)*e^x' }],
    cuts: [0, 1],
    top: 'C',
    bottom: 'axe',
    from: 0,
    to: 1,
    unit: { x: 2, y: 2 },
  };

  it('builds one region card per region, in hatch mode, and a tap line plays', () => {
    const g = build('area_region', { regions: [C] });
    expect(g.cards).toEqual(['look', 'region1', 'conclude']);
    expect(notationOf(g.nodes[0])?.area?.mode).toBe('hatch');
    const play = onBoard(g);
    expect(play('region1', 'haut=C; bas=axe; x=0..1').kind).toBe('credit');
    expect(play('region1', 'haut=axe; bas=C; x=1..bord')).toMatchObject({ place: { code: 'area_open' } });
  });

  it('refuses a hatch region that a tap cannot find (another border inside it)', () => {
    expect(() =>
      build('area_region', {
        region: { ...C, curves: [...C.curves, { id: 'H', expr: '0.5' }] },
      }),
    ).toThrow(/another part/);
  });
});
