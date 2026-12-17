/**
 * StatsDistribution (pack L, comp.StatsDistribution; mockup A «Je tape sur
 * la grille»), the scatter mode of slice L1: the cloud tapped point by
 * point, a mean point, the line by two taps; the engine's verdict in task
 * mode (shape and word), the line the board receives, readonly and replay
 * with no event, and the fallback on bad props.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { gridHeight } from '../analysis/GridPlacer';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { clipLine, labelEvery } from './StatsDistribution';
import { StatsDistributionPropsSchema } from './statsDistributionSchema';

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

// 4s-ps-stat-1: x in [0, 8] by 0,5, y in [0, 34] by 2, at the test width (320).
const W = 320;
const PAD = 12;
const G = { x: [0, 8] as const, y: [0, 34] as const, stepX: 0.5, stepY: 2 };
const H = gridHeight(W, G);
const px = (x: number) => PAD + (x / 8) * (W - 2 * PAD);
const py = (y: number) => PAD + ((34 - y) / 34) * (H - 2 * PAD);
const touch = async (x: number, y: number) =>
  fireEvent.press(screen.getByTestId('stats-board'), { nativeEvent: { locationX: px(x) + 1, locationY: py(y) - 1 } });

const CLOUD = [
  { x: 1, y: 12 },
  { x: 2, y: 15 },
  { x: 3, y: 17 },
  { x: 4, y: 21 },
  { x: 5, y: 24 },
  { x: 6, y: 27 },
];
const grid = { x: [0, 8], y: [0, 34], stepX: 0.5, stepY: 2 };
const cloudTask: ComponentSpec = {
  component: 'StatsDistribution',
  props: { mode: 'scatter', grid, task: { draw: 'cloud', id: 'M', label: 'M', count: 6 }, targets: { cloud: CLOUD } },
};

describe('StatsDistribution helpers', () => {
  it('numbers every square up to 10, then every 2nd, 4th', () => {
    expect([labelEvery(8), labelEvery(16), labelEvery(17), labelEvery(40)]).toEqual([1, 2, 2, 4]);
  });
  it('cuts a line to the grid', () => {
    expect(clipLine(G, 3.03, 8.73)).toEqual([{ x: 0, y: 8.73 }, { x: 8, y: 3.03 * 8 + 8.73 }]);
    expect(clipLine(G, 10, 0)![1]).toEqual({ x: 3.4, y: 34 });
    expect(clipLine(G, 1, 100)).toBeNull();
  });
});

describe('StatsDistribution: the cloud', () => {
  it('places by taps (M1, M2 …), removes by a tap, checks with the engine', async () => {
    const results: ComponentResult[] = [];
    const { events, ref } = await host(cloudTask, { onResult: r => results.push(r) });
    expect(screen.getByTestId('stats-count')).toHaveTextContent('0 / 6');
    for (const q of CLOUD.slice(0, 5)) {
      await touch(q.x, q.y);
    }
    // On this grid of 2s, 15 snaps to 16 (within half a square: right); the 6th point is put at 30, too high.
    await touch(6, 29);
    expect(screen.getByTestId('stats-count')).toHaveTextContent('6 / 6');
    await tap('stats-check');
    expect(screen.getByTestId('stats-wrong')).toBeOnTheScreen();
    expect(results[0]).toMatchObject({ correct: false });
    const sub = events.find(e => e.name === 'submitted')!;
    expect(sub.payload).toMatchObject({ placement: 'M1(1;12) M2(2;16) M3(3;18) M4(4;22) M5(5;24) M6(6;30)', attempt: 1, isCorrect: false, wrong: ['M6'] });
    expect(ref.current?.getStateSnapshot?.()).toEqual({ placed: 'M1(1;12) M2(2;16) M3(3;18) M4(4;22) M5(5;24) M6(6;30)' });
    await touch(6, 29);
    expect(events.at(-1)).toMatchObject({ name: 'remove', payload: { id: 'M6' } });
    await touch(6, 27);
    await tap('stats-check');
    expect(screen.getByTestId('stats-correct')).toBeOnTheScreen();
    expect(results[1]).toMatchObject({ correct: true });
  });

  it('readonly and replay draw the placement with no event', async () => {
    const { events } = await host({ ...cloudTask, props: { ...cloudTask.props, placed: 'M1(1;12) M2(2;15)' } }, { mode: 'readonly' });
    expect(screen.getByTestId('stats-mark-M2')).toBeTruthy();
    await touch(3, 17);
    expect(screen.queryByTestId('stats-check')).toBeNull();
    expect(events).toEqual([]);
    await host(cloudTask, { mode: 'replay', snapshot: { placed: 'M1(4;21)' } });
    expect(screen.getAllByTestId('stats-mark-M1').length).toBeGreaterThan(0);
  });
});

describe('StatsDistribution: G and the line', () => {
  it('G by one tap', async () => {
    const results: ComponentResult[] = [];
    const { events } = await host(
      {
        component: 'StatsDistribution',
        props: { mode: 'scatter', grid, cloud: CLOUD, task: { draw: 'point', id: 'G', label: 'G' }, targets: { point: { x: 3.5, y: 58 / 3 } } },
      },
      { onResult: r => results.push(r) },
    );
    await touch(3.5, 20);
    await tap('stats-check');
    expect(events.find(e => e.name === 'submitted')!.payload).toMatchObject({ placement: 'G(3,5;20)', isCorrect: true });
    expect(results[0]).toMatchObject({ correct: true });
  });

  it('the line by two taps; a third starts again', async () => {
    const results: ComponentResult[] = [];
    const { events } = await host(
      {
        component: 'StatsDistribution',
        props: {
          mode: 'scatter',
          grid,
          cloud: CLOUD,
          marks: [{ label: 'G', x: 3.5, y: 58 / 3 }],
          task: { draw: 'line', id: 'D', label: 'D' },
          targets: { line: { a: 3.03, b: 8.73 } },
        },
      },
      { onResult: r => results.push(r) },
    );
    await touch(0, 8);
    expect(screen.getByTestId('stats-first')).toBeTruthy();
    await touch(8, 20);
    await tap('stats-check');
    expect(results[0]).toMatchObject({ correct: false });
    await touch(0, 8);
    await touch(8, 32);
    await tap('stats-check');
    expect(results[1]).toMatchObject({ correct: true });
    expect(events.filter(e => e.name === 'submitted').map(e => (e.payload as { placement: string }).placement)).toEqual([
      '(D):(0;8)(8;20)',
      '(D):(0;8)(8;32)',
    ]);
  });

  it('a picture: no task, no button, no event', async () => {
    const { events } = await host({ component: 'StatsDistribution', props: { mode: 'scatter', grid, cloud: CLOUD, lines: [{ label: 'D', a: 3.03, b: 8.73 }] } });
    expect(screen.getByTestId('stats-line0')).toBeTruthy();
    expect(screen.queryByTestId('stats-check')).toBeNull();
    await touch(1, 12);
    expect(events).toEqual([]);
  });

  it('refuses bad props (a cloud task with no count, a point off the grid, too many squares)', async () => {
    expect(StatsDistributionPropsSchema.safeParse({ mode: 'scatter', grid, task: { draw: 'cloud', id: 'M', label: 'M' } }).success).toBe(false);
    expect(StatsDistributionPropsSchema.safeParse({ mode: 'scatter', grid, cloud: [{ x: 9, y: 1 }] }).success).toBe(false);
    expect(StatsDistributionPropsSchema.safeParse({ mode: 'scatter', grid: { x: [0, 100], y: [0, 1] } }).success).toBe(false);
    const { errors } = await host({ component: 'StatsDistribution', props: { mode: 'bars', grid } });
    expect(errors.length).toBeGreaterThan(0);
  });
});
