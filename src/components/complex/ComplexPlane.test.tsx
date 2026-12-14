/**
 * ComplexPlane (pack J4, comp.ComplexPlane; mockup A «Repère + affixes»):
 * a tap snaps a point to a crossing and writes its affix, the engine's
 * verdict in task mode (shape and word), the line the board receives,
 * readonly and replay with no event, and the fallback on bad props.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { gridHeight } from '../analysis/GridPlacer';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { affixLine, affixText } from './ComplexPlane';
import { ComplexPlanePropsSchema } from './complexPlaneSchema';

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

// The plane [−5, 4] × [−3, 5] at the test width (320): squares stay square.
const W = 320;
const PAD = 12;
const G = { x: [-5, 4] as const, y: [-3, 5] as const, stepX: 1, stepY: 1 };
const H = gridHeight(W, G);
const px = (x: number) => PAD + ((x + 5) / 9) * (W - 2 * PAD);
const py = (y: number) => PAD + ((5 - y) / 8) * (H - 2 * PAD);
const touch = async (re: number, im: number) =>
  fireEvent.press(screen.getByTestId('cplane-board'), {
    nativeEvent: { locationX: px(re) + 3, locationY: py(im) - 2 },
  });

/** 4s-ct-cpx-1 2a: A(2 + 3i), B(1 − 2i), C(−4 − i). */
const pilot: ComponentSpec = {
  component: 'ComplexPlane',
  props: {
    grid: { re: [-5, 4], im: [-3, 5] },
    points: [{ id: 'O', re: 0, im: 0 }],
    place: [{ id: 'A' }, { id: 'B' }, { id: 'C' }],
    targets: [
      { id: 'A', re: 2, im: 3 },
      { id: 'B', re: 1, im: -2 },
      { id: 'C', re: -4, im: -1 },
    ],
  },
};

describe('affixes as the paper writes them', () => {
  it('2 + 3i, 1 − 2i, −i, 4, 1,5 + i', () => {
    expect(affixText(2, 3)).toBe('2 + 3i');
    expect(affixText(1, -2)).toBe('1 − 2i');
    expect(affixText(0, -1)).toBe('−i');
    expect(affixText(4, 0)).toBe('4');
    expect(affixText(1.5, 1)).toBe('1,5 + i');
    expect(affixLine('A', { x: -4, y: -1 })).toBe('z_A = −4 − i');
  });
});

describe('ComplexPlane', () => {
  it('places by taps, writes the affixes, checks with the engine', async () => {
    const results: ComponentResult[] = [];
    const { events, ref } = await host(pilot, { onResult: r => results.push(r) });
    expect(screen.getByTestId('complex-plane')).toBeOnTheScreen();
    await touch(2, 3);
    expect(screen.getByTestId('cplane-affix-A')).toHaveTextContent('z_A = 2 + 3i');
    await touch(1, -2);
    // C placed at −4 + i (the sign of Im forgotten)
    await touch(-4, 1);
    expect(events.filter(e => e.name === 'place_point').map(e => e.payload)).toEqual([
      { id: 'A', re: 2, im: 3 },
      { id: 'B', re: 1, im: -2 },
      { id: 'C', re: -4, im: 1 },
    ]);
    await tap('cplane-check');
    expect(screen.getByTestId('cplane-wrong')).toBeOnTheScreen();
    expect(results[0]).toMatchObject({ correct: false });
    const sub = events.find(e => e.name === 'submitted')!;
    expect(sub.payload).toMatchObject({ placement: 'A(2;3) B(1;-2) C(-4;1)', attempt: 1, isCorrect: false });
    expect(ref.current?.getStateSnapshot?.()).toEqual({ placed: 'A(2;3) B(1;-2) C(-4;1)' });
    // C again: a tap on its own crossing removes it, then the right one
    await tap('cplane-point-C');
    await touch(-4, 1);
    expect(events.at(-1)).toMatchObject({ name: 'remove', payload: { id: 'C' } });
    await touch(-4, -1);
    await tap('cplane-check');
    expect(screen.getByTestId('cplane-correct')).toBeOnTheScreen();
    expect(results[1]).toMatchObject({ correct: true });
  });

  it('readonly and replay draw the placement with no event', async () => {
    const { events } = await host(
      { ...pilot, props: { ...pilot.props, placed: 'A(2;3) B(1;-2)' } },
      { mode: 'readonly' },
    );
    expect(screen.getByTestId('cplane-affix-B')).toHaveTextContent('z_B = 1 − 2i');
    await touch(0, 0);
    expect(screen.queryByTestId('cplane-check')).toBeNull();
    expect(events).toEqual([]);
  });

  it('replay reads its snapshot', async () => {
    await host(pilot, { mode: 'replay', snapshot: { placed: 'C(-4;-1)' } });
    expect(screen.getByTestId('cplane-affix-C')).toHaveTextContent('z_C = −4 − i');
  });

  it('with nothing to place it is a picture: points and a circle, no button, no event', async () => {
    const { events } = await host({
      component: 'ComplexPlane',
      props: {
        grid: { re: [-3, 3], im: [-3, 3] },
        points: [{ id: 'A', re: 1, im: 1 }, { id: 'B', re: -1, im: 2 }],
        objects: [{ circle: { centre: 'A', through: 'B' } }],
      },
    });
    expect(screen.getByTestId('complex-plane')).toBeOnTheScreen();
    expect(screen.queryByTestId('cplane-point-A')).toBeNull();
    expect(screen.queryByTestId('cplane-check')).toBeNull();
    fireEvent.press(screen.getByTestId('cplane-board'), { nativeEvent: { locationX: 100, locationY: 100 } });
    expect(events).toEqual([]);
  });

  it('refuses bad props (unknown point in an object, too many squares)', async () => {
    expect(
      ComplexPlanePropsSchema.safeParse({ grid: { re: [-2, 2], im: [-2, 2] }, place: [{ id: 'A' }], objects: [{ segment: ['A', 'Z'] }] })
        .success,
    ).toBe(false);
    expect(ComplexPlanePropsSchema.safeParse({ grid: { re: [-50, 50], im: [-2, 2] }, place: [{ id: 'A' }] }).success).toBe(false);
    const { errors } = await host({ component: 'ComplexPlane', props: { grid: { re: [2, -2], im: [0, 1] }, place: [] } });
    expect(errors.length).toBeGreaterThan(0);
  });
});
