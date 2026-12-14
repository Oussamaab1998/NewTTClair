/**
 * GeometryCanvas (pack G1, comp.GeometryCanvas, mockup A «Figure épinglée»):
 * the figure from the engine's model with its checked marks; folding into
 * the strip; a tap naming a point or a segment (sent to the line being
 * typed); placing points on objects with the snap and the engine's verdict
 * (task mode) or the line the board receives; construction steps one by
 * one; replay and readonly; the fallback on a false mark.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { pointOn, type P2 } from '../../engine/geo2d';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec, JsonObject } from '../contract';
import { listenFigureNames } from './figureNames';
import { figureOf, viewFor } from './GeometryCanvas';
import { GeometryCanvasPropsSchema } from './geometryCanvasSchema';

async function host(spec: ComponentSpec, extra: Partial<ComponentHostProps> = {}) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost
      spec={spec}
      defaultInstanceId="t1"
      mode="interactive"
      onEvent={e => events.push(e)}
      onError={(...a) => errors.push(a)}
      handleRef={ref}
      {...extra}
    />,
  );
  return { events, errors, ref };
}
const tap = (id: string) => fireEvent.press(screen.getByTestId(id));

/** 1s-thales-2: the two poles, the two cables, O and H; P and Q are the model's (hidden). */
const POLES = {
  points: [
    { id: 'A', at: [0, 0] },
    { id: 'D', at: [9, 0] },
    { id: 'B', at: [0, 6] },
    { id: 'C', at: [9, 3] },
    { id: 'O', inter: [['B', 'D'], ['A', 'C']] },
    { id: 'H', foot: { of: 'O', on: ['A', 'D'] } },
    { id: 'P', hidden: true, along: ['B', 'D'], k: 1 / 3 },
    { id: 'Q', hidden: true, along: ['A', 'B'], k: 4 / 6 },
  ],
  objects: [
    { segment: ['A', 'B'], style: 'thick' },
    { segment: ['D', 'C'], style: 'thick' },
    { segment: ['A', 'D'] },
    { segment: ['B', 'D'] },
    { segment: ['A', 'C'], style: 'dashed' },
    { segment: ['O', 'H'], style: 'thin' },
  ],
  marks: [
    { right: ['B', 'A', 'D'] },
    { right: ['A', 'D', 'C'] },
    { text: '6 m', at: ['A', 'B'] },
    { text: '3 m', at: ['D', 'C'] },
    { text: '9 m', at: ['A', 'D'] },
  ],
} as const;

const spec = (props: object): ComponentSpec => ({ component: 'GeometryCanvas', props: props as unknown as JsonObject });
const parsed = (props: object) => GeometryCanvasPropsSchema.parse(props);

/** A touch on the model point m (pixels of the test width, 320). */
function touchAt(props: object, m: P2, folded = false) {
  const view = viewFor(figureOf(parsed(props)), 320, folded);
  const q = view.px(m);
  return fireEvent.press(screen.getByTestId('geo-board'), { nativeEvent: { locationX: q.x, locationY: q.y } });
}

describe('GeometryCanvas draws the model', () => {
  it('the points, the objects and the marks of the paper; hidden points are not drawn', async () => {
    const h = await host(spec(POLES), { mode: 'readonly' });
    expect(h.errors).toEqual([]);
    for (const id of ['A', 'B', 'C', 'D', 'O', 'H']) {
      expect(screen.getByTestId(`geo-point-${id}`)).toBeOnTheScreen();
    }
    expect(screen.queryByTestId('geo-point-P')).toBeNull();
    expect(screen.getByTestId('geo-seg-BD')).toBeOnTheScreen();
    expect(screen.getByTestId('geo-right-BAD')).toBeOnTheScreen();
    expect(screen.getByTestId('geo-text-9 m')).toBeOnTheScreen();
    expect(screen.queryByTestId('geo-check')).toBeNull();
  });

  it('keeps one scale across and up: the 9 by 6 field is 3 : 2 on screen', () => {
    const fig = figureOf(parsed(POLES));
    const v = viewFor(fig, 320, false);
    const a = v.px(fig.pos.get('A')!);
    const d = v.px(fig.pos.get('D')!);
    const b = v.px(fig.pos.get('B')!);
    expect((d.x - a.x) / (a.y - b.y)).toBeCloseTo(1.5, 6);
    // y is up: B is above A on screen.
    expect(b.y).toBeLessThan(a.y);
    // The strip keeps the shape, smaller.
    const s = viewFor(fig, 320, true);
    expect(s.height).toBeLessThan(v.height);
  });

  it('a mark that is not true on the figure, or a placed point that is not hidden, falls back (never a crash)', async () => {
    const h = await host(spec({ ...POLES, marks: [{ right: ['B', 'O', 'A'] }] }));
    expect(String(h.errors[0]?.[2])).toMatch(/not true on the figure/);
    const h2 = await host(spec({ ...POLES, place: [{ id: 'O', on: { segment: ['B', 'D'] } }] }));
    expect(String(h2.errors[0]?.[2])).toMatch(/hidden point/);
  });
});

describe('GeometryCanvas folds into a strip', () => {
  it('starts folded when asked; a tap opens it, the tag folds it again', async () => {
    const h = await host(spec({ ...POLES, folded: true, pick: true }));
    expect(screen.getByTestId('geo-fold')).toHaveTextContent(/Figure/);
    await tap('geo-board');
    expect(h.events.map(e => [e.name, e.payload])).toEqual([['fold_toggled', { folded: false }]]);
    await tap('geo-fold');
    expect(h.events.at(-1)).toMatchObject({ name: 'fold_toggled', payload: { folded: true } });
    expect(h.ref.current?.getStateSnapshot()).toMatchObject({ folded: true });
  });

  it('opens in readonly too (a view), with no event', async () => {
    const h = await host(spec({ ...POLES, folded: true }), { mode: 'readonly' });
    await tap('geo-board');
    expect(h.events).toEqual([]);
    expect(screen.getByTestId('geo-fold')).toHaveTextContent(/Replier/);
  });
});

describe('a tap names a point or a segment', () => {
  it('writes the name on the line being typed (a point first, then the segment)', async () => {
    const names: string[] = [];
    const stop = listenFigureNames(n => names.push(n));
    const props = { ...POLES, pick: true };
    const h = await host(spec(props));
    await touchAt(props, { x: 6.05, y: 2.05 });
    await touchAt(props, { x: 1.5, y: 5 });
    await touchAt(props, { x: 4.5, y: 0.1 });
    // Far from everything: nothing.
    await touchAt(props, { x: 1, y: 1.9 });
    stop();
    expect(names).toEqual(['O', 'BD', 'AD']);
    expect(h.events.map(e => [e.name, e.payload])).toEqual([
      ['pick', { name: 'O', kind: 'point', sent: true }],
      ['pick', { name: 'BD', kind: 'object', sent: true }],
      ['pick', { name: 'AD', kind: 'object', sent: true }],
    ]);
  });

  it('without `pick`, a tap names nothing', async () => {
    const h = await host(spec(POLES));
    await touchAt(POLES, { x: 6, y: 2 });
    expect(h.events).toEqual([]);
  });
});

describe('placing points on objects', () => {
  const task = {
    ...POLES,
    place: [
      { id: 'P', on: { segment: ['B', 'D'] } },
      { id: 'Q', on: { segment: ['A', 'B'] } },
    ],
    check: true,
  };
  const fig = figureOf(parsed(task));
  const onCable = (k: number) => pointOn(fig.pos, { segment: ['B', 'D'] }, k);
  const onPole = (k: number) => pointOn(fig.pos, { segment: ['A', 'B'] }, k);

  it('snaps to a twelfth, the engine judges: P on O is counted from the other end, then right', async () => {
    const results: ComponentResult[] = [];
    const h = await host(spec(task), { onResult: r => results.push(r) });
    expect(h.errors).toEqual([]);
    expect(screen.getByTestId('geo-active')).toBeOnTheScreen();
    expect(screen.getByTestId('geo-check')).toBeDisabled();
    // P where the cables cross (2/3 of BD), a little off the cable.
    const o = onCable(0.66);
    await touchAt(task, { x: o.x + 0.05, y: o.y + 0.05 });
    await touchAt(task, onPole(0.68));
    expect(h.events.map(e => [e.name, e.payload])).toEqual([
      ['place_point', { id: 'P', on: 'BD', t: 8 / 12 }],
      ['place_point', { id: 'Q', on: 'AB', t: 8 / 12 }],
    ]);
    await tap('geo-check');
    expect(results[0]).toMatchObject({ correct: false, details: { placement: 'P[BD]8/12 Q[AB]8/12' } });
    expect(screen.getByTestId('geo-object-P')).toHaveTextContent(/✗/);
    expect(screen.getByTestId('geo-object-Q')).toHaveTextContent(/✓/);
    expect(screen.getByTestId('geo-wrong-P')).toHaveTextContent(/P ✗/);
    await tap('geo-object-P');
    await touchAt(task, onCable(0.33));
    expect(screen.queryByTestId('geo-wrong-P')).toBeNull();
    await tap('geo-check');
    expect(results[1]).toMatchObject({ correct: true });
    expect(h.events.at(-1)).toMatchObject({ name: 'submitted', payload: { isCorrect: true, attempt: 2, placement: 'P[BD]4/12 Q[AB]8/12' } });
    expect(h.ref.current?.getStateSnapshot()).toMatchObject({ placed: 'P[BD]4/12 Q[AB]8/12' });
  });

  it('a tap away from the marked object places nothing and says where to tap', async () => {
    const h = await host(spec(task));
    await touchAt(task, { x: 8, y: 5.5 });
    expect(h.events.map(e => e.name)).toEqual(['tap_off']);
    expect(screen.getByTestId('geo-off')).toBeOnTheScreen();
  });

  it('on the board (no check): «Vérifier» sends the line, nothing is judged here', async () => {
    const board = { ...task, check: false };
    const h = await host(spec(board));
    await touchAt(board, onCable(1 / 3));
    await touchAt(board, onPole(2 / 3));
    await tap('geo-check');
    expect(h.events.at(-1)).toMatchObject({ name: 'submitted', payload: { placement: 'P[BD]4/12 Q[AB]8/12', attempt: 1 } });
    expect(h.events.at(-1)?.payload).not.toHaveProperty('isCorrect');
  });

  it('replay draws a recorded placement with no touch and no event; the solution ring with showSolution', async () => {
    const h = await host(spec(task), { mode: 'replay', snapshot: { placed: 'P[BD]4/12' }, showSolution: true } as Partial<ComponentHostProps>);
    expect(screen.queryByTestId('geo-check')).toBeNull();
    expect(screen.getByTestId('geo-mark-P')).toBeOnTheScreen();
    expect(screen.getByTestId('geo-solution-Q')).toBeOnTheScreen();
    await touchAt(task, onPole(0.5));
    expect(h.events).toEqual([]);
  });
});

describe('construction steps one by one', () => {
  const build = {
    points: [
      { id: 'A', at: [0, 0] },
      { id: 'B', at: [6, 0] },
      { id: 'C', circles: [{ centre: 'A', radius: 5 }, { centre: 'B', radius: 4 }], side: 'left' },
    ],
    objects: [
      { id: 'ab', segment: ['A', 'B'] },
      { id: 'c1', circle: { centre: 'A', radius: 5 }, style: 'dashed' },
      { id: 'c2', circle: { centre: 'B', radius: 4 }, style: 'dashed' },
      { id: 'tri', polygon: ['A', 'B', 'C'] },
    ],
    steps: [
      { text: 'Tracer [AB] avec AB = 6 cm.', show: ['ab', 'A', 'B'] },
      { text: 'Tracer le cercle de centre A et de rayon 5 cm.', show: ['c1'] },
      { text: 'Tracer le cercle de centre B et de rayon 4 cm.', show: ['c2'] },
      { text: 'C est un point commun aux deux cercles : tracer ABC.', show: ['C', 'tri'] },
    ],
  };

  it('shows one step at a time; each step draws its objects', async () => {
    const h = await host(spec(build));
    expect(h.errors).toEqual([]);
    expect(screen.getByTestId('geo-step-text')).toHaveTextContent('Tracer [AB] avec AB = 6 cm.');
    expect(screen.queryByTestId('geo-circle-A')).toBeNull();
    expect(screen.queryByTestId('geo-point-C')).toBeNull();
    await tap('geo-step-next');
    expect(screen.getByTestId('geo-circle-A')).toBeOnTheScreen();
    await tap('geo-step-next');
    await tap('geo-step-next');
    expect(screen.getByTestId('geo-point-C')).toBeOnTheScreen();
    expect(screen.queryByTestId('geo-step-next')).toBeNull();
    await tap('geo-step-back');
    expect(screen.queryByTestId('geo-point-C')).toBeNull();
    expect(h.events.map(e => e.payload.index)).toEqual([1, 2, 3, 2]);
  });

  it('readonly shows the whole construction', async () => {
    await host(spec(build), { mode: 'readonly' });
    expect(screen.getByTestId('geo-point-C')).toBeOnTheScreen();
    expect(screen.queryByTestId('geo-step-next')).toBeNull();
  });

  it('a step that shows an unknown object falls back', async () => {
    const h = await host(spec({ ...build, steps: [{ text: 'x', show: ['zz'] }] }));
    expect(String(h.errors[0]?.[2])).toMatch(/no object or point zz/);
  });
});
