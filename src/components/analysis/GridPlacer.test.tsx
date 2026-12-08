/**
 * GridPlacer (pack C, tpl.curve_draw; mockups A and C): placing by taps on
 * the grid, a line by «avance / monte», the engine's verdict in task mode,
 * the placement line the board receives, replay, and the fallback.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { gridHeight } from './GridPlacer';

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

// The grid [-3, 4] × [-2, 5] at the test width (320): squares stay square.
const W = 320;
const PAD = 12;
const G = { x: [-3, 4] as const, y: [-2, 5] as const, stepX: 1, stepY: 1 };
const H = gridHeight(W, G);
const px = (x: number) => PAD + ((x + 3) / 7) * (W - 2 * PAD);
const py = (y: number) => PAD + ((5 - y) / 7) * (H - 2 * PAD);
/** A touch near (x, y): it snaps to the crossing. */
const touch = async (x: number, y: number) =>
  fireEvent.press(screen.getByTestId('grid-board'), {
    nativeEvent: { locationX: px(x) + 3, locationY: py(y) - 2 },
  });

const points: ComponentSpec = {
  component: 'GridPlacer',
  props: {
    grid: { x: [-3, 4], y: [-2, 5] },
    curves: [{ fn: 'expr:x^2-2*x', name: 'f' }],
    objects: [
      { id: 'A', label: 'A', kind: 'point' },
      { id: 'B', label: 'B', kind: 'point' },
    ],
    targets: [
      { kind: 'point', id: 'A', x: 3, y: 3 },
      { kind: 'point', id: 'B', x: -1, y: 3 },
    ],
  },
};

describe('GridPlacer', () => {
  it('works with only its required props; «check» waits until everything is placed', async () => {
    const h = await host({
      component: 'GridPlacer',
      props: { grid: { x: [-3, 4], y: [-2, 5] }, objects: [{ id: 'A', label: 'A', kind: 'point' }] },
    });
    expect(h.errors).toEqual([]);
    expect(screen.getByTestId('grid-check')).toBeDisabled();
    expect(screen.getByTestId('grid-object-A')).toHaveTextContent(/○/);
  });

  it('A: a tap snaps to a crossing, the next object is chosen, the engine checks (task mode)', async () => {
    const results: ComponentResult[] = [];
    const h = await host(points, { onResult: r => results.push(r) });
    await touch(3, 3);
    expect(screen.getByTestId('grid-readout')).toHaveTextContent('(3 ; 3)');
    await touch(-1, 1);
    expect(h.events.map(e => [e.name, e.payload])).toEqual([
      ['place_point', { id: 'A', x: 3, y: 3 }],
      ['place_point', { id: 'B', x: -1, y: 1 }],
    ]);
    await tap('grid-check');
    expect(results[0]).toMatchObject({ correct: false, details: { placement: 'A(3;3) B(-1;1)' } });
    expect(screen.getByTestId('grid-object-B')).toHaveTextContent(/✗/);
    expect(screen.getByTestId('grid-object-A')).toHaveTextContent(/✓/);
    expect(screen.getByTestId('grid-wrong')).toBeOnTheScreen();
    // He moves B: the verdict clears, then the check is right.
    await tap('grid-object-B');
    await touch(-1, 3);
    expect(screen.queryByTestId('grid-wrong')).toBeNull();
    await tap('grid-check');
    expect(results[1]).toMatchObject({ correct: true, details: { placement: 'A(3;3) B(-1;3)' } });
    expect(h.events.at(-1)).toMatchObject({ name: 'submitted', payload: { isCorrect: true, attempt: 2 } });
    expect(h.ref.current?.getStateSnapshot()).toEqual({ placed: 'A(3;3) B(-1;3)' });
  });

  it('a second tap on the same crossing takes the point away', async () => {
    const h = await host(points);
    await touch(3, 3);
    await tap('grid-object-A');
    await touch(3, 3);
    expect(h.events.at(-1)).toMatchObject({ name: 'remove', payload: { id: 'A' } });
    expect(screen.getByTestId('grid-object-A')).toHaveTextContent(/○/);
  });

  it('C: a line is its point, then «avance» and «monte»', async () => {
    const results: ComponentResult[] = [];
    const h = await host(
      {
        component: 'GridPlacer',
        props: {
          grid: { x: [-3, 4], y: [-2, 5] },
          curves: [{ fn: 'expr:x^2-2*x', name: 'f' }],
          objects: [{ id: 'T', label: '(T)', kind: 'line' }],
          targets: [{ kind: 'line', id: 'T', slope: 2, through: { x: 2, y: 0 } }],
        },
      },
      { onResult: r => results.push(r) },
    );
    expect(screen.queryByTestId('grid-run')).toBeNull();
    await touch(2, 0);
    expect(screen.getByTestId('grid-run-value')).toHaveTextContent('1');
    expect(screen.getByTestId('grid-rise-value')).toHaveTextContent('0');
    await tap('grid-rise-more');
    await tap('grid-rise-more');
    expect(h.events.at(-1)).toMatchObject({ name: 'set_step', payload: { id: 'T', run: 1, rise: 2 } });
    await tap('grid-check');
    expect(results[0]).toMatchObject({ correct: true, details: { placement: '(T):(2;0)(3;2)' } });
    // A vertical line: avance 0.
    await tap('grid-run-less');
    expect(h.ref.current?.getStateSnapshot()).toEqual({ placed: '(T):(2;0)(2;2)' });
  });

  it('on the board (no targets): «check» sends the placement line, nothing is judged here', async () => {
    const h = await host({
      component: 'GridPlacer',
      props: { grid: { x: [-3, 4], y: [-2, 5] }, objects: [{ id: 'A', label: 'A', kind: 'point' }] },
    });
    await touch(1, -1);
    await tap('grid-check');
    expect(h.events.at(-1)).toMatchObject({ name: 'submitted', payload: { placement: 'A(1;-1)', attempt: 1 } });
    expect(h.events.at(-1)?.payload).not.toHaveProperty('isCorrect');
    expect(screen.queryByTestId('grid-wrong')).toBeNull();
  });

  it('replay draws a recorded placement, with no touch, no button and no event', async () => {
    const h = await host(points, { mode: 'replay', snapshot: { placed: 'A(3;3) B(-1;1)' } });
    expect(screen.queryByTestId('grid-check')).toBeNull();
    expect(screen.getByTestId('grid-object-B')).toHaveTextContent(/●/);
    await touch(0, 0);
    expect(h.events).toEqual([]);
    expect(h.ref.current?.getStateSnapshot()).toEqual({ placed: 'A(3;3) B(-1;1)' });
  });

  it('invalid props fall back (a grid too fine, a target with no object), never a crash', async () => {
    const big = await host({
      component: 'GridPlacer',
      props: { grid: { x: [-30, 30], y: [0, 1] }, objects: [{ id: 'A', label: 'A', kind: 'point' }] },
    });
    expect(String(big.errors[0]?.[2])).toMatch(/squares/);
    const orphan = await host({
      component: 'GridPlacer',
      props: {
        grid: { x: [0, 4], y: [0, 4] },
        objects: [{ id: 'A', label: 'A', kind: 'point' }],
        targets: [{ kind: 'point', id: 'B', x: 1, y: 1 }],
      },
    });
    expect(String(orphan.errors[0]?.[2])).toMatch(/no point B/);
  });
});
