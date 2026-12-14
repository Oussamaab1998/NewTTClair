/**
 * PointPlacer (pack G0, comp.PointPlacer): points on a graduated line (a
 * tap snaps to a graduation, the engine's verdict in task mode, the line
 * the board receives, replay), points in a repère (GridPlacer's grid with
 * no curve, events under PointPlacer's name), and the fallback.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { decodeAxisPlacement, encodeAxisPlacement, snapAxis } from '../../engine/placement';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { graduations, stripOf } from './PointPlacer';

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

// The line [−2, 3] in halves at the test width (320).
const AXIS = { from: -2, to: 3, step: 0.5 };
const strip = stripOf(AXIS, 320);
/** A touch near x on the line: it snaps to the graduation. */
const touch = async (x: number) =>
  fireEvent.press(screen.getByTestId('point-line'), { nativeEvent: { locationX: strip.px(x) + 2, locationY: 40 } });

const onLine: ComponentSpec = {
  component: 'PointPlacer',
  props: {
    axis: 'line',
    line: { from: -2, to: 3, step: 0.5 },
    points: [{ label: 'O', x: 0 }],
    objects: [
      { id: 'A', label: 'A' },
      { id: 'B', label: 'B' },
    ],
    targets: [
      { id: 'A', x: 2.5 },
      { id: 'B', x: -1.5 },
    ],
  },
};

describe('the graduated line in the engine', () => {
  it('snaps to a graduation, reads and writes the placement line', () => {
    expect(snapAxis(AXIS, 1.3)).toBe(1.5);
    expect(snapAxis(AXIS, 9)).toBe(3);
    expect(encodeAxisPlacement([{ id: 'A', x: 2.5 }, { id: 'B', x: -1 }])).toBe('A(2,5) B(-1)');
    expect(decodeAxisPlacement('A(2,5) B(−1)')).toEqual([
      { kind: 'point', id: 'A', at: { x: 2.5, y: 0 } },
      { kind: 'point', id: 'B', at: { x: -1, y: 0 } },
    ]);
    expect(decodeAxisPlacement('A(2;5)')).toBeNull();
    expect(decodeAxisPlacement('A(1) A(2)')).toBeNull();
    // About ten numbers under the graduations, the ends always.
    const g = graduations({ from: 0, to: 20, step: 1 });
    expect(g.filter(x => x.labelled).map(x => x.x)).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20]);
  });
});

describe('PointPlacer on a graduated line', () => {
  it('a tap snaps to a graduation, the next point is chosen, the engine checks (task mode)', async () => {
    const results: ComponentResult[] = [];
    const h = await host(onLine, { onResult: r => results.push(r) });
    expect(h.errors).toEqual([]);
    expect(screen.getByTestId('point-check')).toBeDisabled();
    await touch(2.5);
    expect(screen.getByTestId('point-readout')).toHaveTextContent('2,5');
    await touch(-1);
    expect(h.events.map(e => [e.name, e.payload])).toEqual([
      ['place_point', { id: 'A', x: 2.5 }],
      ['place_point', { id: 'B', x: -1 }],
    ]);
    await tap('point-check');
    expect(results[0]).toMatchObject({ correct: false, details: { placement: 'A(2,5) B(-1)' } });
    expect(screen.getByTestId('point-object-B')).toHaveTextContent(/✗/);
    expect(screen.getByTestId('point-object-A')).toHaveTextContent(/✓/);
    expect(screen.getByTestId('point-wrong')).toBeOnTheScreen();
    await tap('point-object-B');
    await touch(-1.5);
    expect(screen.queryByTestId('point-wrong')).toBeNull();
    await tap('point-check');
    expect(results[1]).toMatchObject({ correct: true });
    expect(h.events.at(-1)).toMatchObject({ name: 'submitted', payload: { isCorrect: true, attempt: 2, placement: 'A(2,5) B(-1,5)' } });
    expect(h.ref.current?.getStateSnapshot()).toEqual({ placed: 'A(2,5) B(-1,5)' });
  });

  it('a second tap on the same graduation takes the point away', async () => {
    const h = await host(onLine);
    await touch(1);
    await tap('point-object-A');
    await touch(1);
    expect(h.events.at(-1)).toMatchObject({ name: 'remove', payload: { id: 'A' } });
    expect(screen.getByTestId('point-object-A')).toHaveTextContent(/○/);
  });

  it('on the board (no targets): «check» sends the placement line, nothing is judged here', async () => {
    const h = await host({
      component: 'PointPlacer',
      props: { axis: 'line', line: { from: 0, to: 10 }, objects: [{ id: 'C', label: 'C' }] },
    });
    await fireEvent.press(screen.getByTestId('point-line'), {
      nativeEvent: { locationX: stripOf({ from: 0, to: 10, step: 1 }, 320).px(7), locationY: 40 },
    });
    await tap('point-check');
    expect(h.events.at(-1)).toMatchObject({ name: 'submitted', payload: { placement: 'C(7)', attempt: 1 } });
    expect(h.events.at(-1)?.payload).not.toHaveProperty('isCorrect');
  });

  it('replay draws a recorded placement, with no touch, no button and no event', async () => {
    const h = await host(onLine, { mode: 'replay', snapshot: { placed: 'A(2,5) B(-1)' } });
    expect(screen.queryByTestId('point-check')).toBeNull();
    expect(screen.getByTestId('point-object-B')).toHaveTextContent(/●/);
    await touch(0);
    expect(h.events).toEqual([]);
    expect(h.ref.current?.getStateSnapshot()).toEqual({ placed: 'A(2,5) B(-1)' });
  });

  it('readonly draws `placed`; the solution ring shows only with showSolution', async () => {
    await host(onLine, { mode: 'readonly', showSolution: true } as Partial<ComponentHostProps>);
    expect(screen.queryByTestId('point-check')).toBeNull();
    expect(screen.queryByTestId('point-readout')).toBeNull();
  });
});

describe('PointPlacer in a repère', () => {
  it('is the grid with points only; its events carry its own name', async () => {
    const results: ComponentResult[] = [];
    const h = await host(
      {
        component: 'PointPlacer',
        props: {
          axis: 'plane',
          grid: { x: [-1, 5], y: [0, 18] , stepY: 2 },
          objects: [
            { id: 'A0', label: 'A₀' },
            { id: 'A1', label: 'A₁' },
          ],
          targets: [
            { id: 'A0', x: 0, y: 5 },
            { id: 'A1', x: 1, y: 8 },
          ],
          placed: 'A0(0;6) A1(1;8)',
        },
      },
      { onResult: r => results.push(r) },
    );
    expect(h.errors).toEqual([]);
    expect(screen.queryByTestId('grid-curve-0')).toBeNull();
    await tap('grid-check');
    // 6 is within half a square (1) of 5 on a grid of 2: the drawing's tolerance.
    expect(results[0]).toMatchObject({ correct: true, details: { placement: 'A0(0;6) A1(1;8)' } });
    expect(h.events.at(-1)).toMatchObject({ component: 'PointPlacer', name: 'submitted' });
  });
});

describe('PointPlacer fallback', () => {
  it('invalid props fall back (too many graduations, a target with no point, from ≥ to), never a crash', async () => {
    const fine = await host({
      component: 'PointPlacer',
      props: { axis: 'line', line: { from: 0, to: 10, step: 0.1 }, objects: [{ id: 'A', label: 'A' }] },
    });
    expect(String(fine.errors[0]?.[2])).toMatch(/graduations/);
    const orphan = await host({
      component: 'PointPlacer',
      props: { axis: 'line', line: { from: 0, to: 4 }, objects: [{ id: 'A', label: 'A' }], targets: [{ id: 'B', x: 1 }] },
    });
    expect(String(orphan.errors[0]?.[2])).toMatch(/no point B/);
    const back = await host({
      component: 'PointPlacer',
      props: { axis: 'line', line: { from: 4, to: 0 }, objects: [{ id: 'A', label: 'A' }] },
    });
    expect(String(back.errors[0]?.[2])).toMatch(/from < to/);
  });
});
