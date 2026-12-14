/**
 * AreaUnderCurve (pack D, mockup A «Les quatre bords», B's tap-to-hatch as
 * a mode): the four picks and the region that fills, the sign of the
 * difference, the integral set up from his choices, the unit square, the
 * tap that hatches, the line the board receives, task mode, replay, and the
 * fallback.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentResult, ComponentSpec } from '../contract';
import { areaHeight } from './AreaUnderCurve';

async function host(spec: ComponentSpec, extra: Partial<ComponentHostProps> = {}) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost
      spec={spec}
      defaultInstanceId="a1"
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
const names = (events: ComponentEvent[]) => events.map(e => e.name);

// 4sab-int-5 3b: 𝒫 : y = −x² + 3x and D : y = x, the window [-1, 4] × [-1.5, 3].
const WIN = { x: [-1, 4], y: [-1.5, 3] };
const props = {
  window: WIN,
  curves: [
    { id: 'P', label: '\u{1D4AB}', fn: 'expr:-x^2+3*x', print: '−x² + 3x' },
    { id: 'D', label: 'D', fn: 'expr:x', print: 'x' },
  ],
  cuts: [
    { id: '0', label: '0', x: 0 },
    { id: '2', label: '2', x: 2 },
    { id: '3', label: '3', x: 3 },
  ],
  unit: { x: 2, y: 2 },
};
const borders: ComponentSpec = { component: 'AreaUnderCurve', props };

const W = 320;
const PAD = 12;
const H = areaHeight(W, WIN);
const px = (x: number) => PAD + ((x + 1) / 5) * (W - 2 * PAD);
const py = (y: number) => PAD + ((3 - y) / 4.5) * (H - 2 * PAD);
const touch = async (x: number, y: number) =>
  fireEvent.press(screen.getByTestId('area-board'), { nativeEvent: { locationX: px(x), locationY: py(y) } });

describe('AreaUnderCurve, mode A «Les quatre bords»', () => {
  it('fills the region only once the four borders close it, then shows the sign and the integral', async () => {
    const { events, errors } = await host(borders);
    expect(errors).toEqual([]);
    expect(screen.queryByTestId('area-region')).toBeNull();
    await tap('area-top-P');
    await tap('area-bottom-D');
    await tap('area-cut-0');
    expect(screen.queryByTestId('area-region')).toBeNull();
    expect(screen.getByTestId('area-check')).toBeDisabled();
    await tap('area-cut-2');
    expect(screen.getByTestId('area-region')).toBeTruthy();
    expect(screen.getByTestId('area-above')).toBeTruthy();
    expect(screen.getByTestId('area-sign')).toHaveTextContent('x ∈ [0 ; 2] : (−x² + 3x) − x ≥ 0');
    expect(screen.getByTestId('area-integral')).toHaveTextContent(/∫/);
    expect(screen.getByTestId('area-integral')).toHaveTextContent(/\(\(−x² \+ 3x\) − x\) dx/);
    expect(names(events)).toEqual(['pick_top', 'pick_bottom', 'pick_cut', 'pick_cut']);
  });

  it('says when the chosen top is below, and when the borders cross between the lines', async () => {
    await host(borders);
    await tap('area-top-D');
    await tap('area-bottom-P');
    await tap('area-cut-0');
    await tap('area-cut-2');
    expect(screen.getByTestId('area-below')).toBeTruthy();
    expect(screen.getByTestId('area-sign')).toHaveTextContent(/≤ 0$/);
    expect(screen.queryByTestId('area-integral')).toBeNull();
    // A third line replaces the older one: on [2, 3], D is above 𝒫.
    await tap('area-cut-3');
    expect(screen.getByTestId('area-above')).toBeTruthy();
  });

  it('sends his region as one line on «Vérifier» (the board judges it), with no verdict here', async () => {
    const { events } = await host(borders);
    for (const id of ['area-top-P', 'area-bottom-D', 'area-cut-2', 'area-cut-0']) {
      await tap(id);
    }
    await tap('area-check');
    const sent = events.find(e => e.name === 'submitted')!;
    expect(sent.payload).toEqual({ region: 'haut=P; bas=D; x=2..0', attempt: 1 });
    expect(screen.queryByTestId('area-correct')).toBeNull();
  });

  it('shows the unit square and 1 u.a. in cm²', async () => {
    await host(borders);
    expect(screen.getByTestId('area-unit-square')).toBeTruthy();
    expect(screen.getByTestId('area-unit')).toHaveTextContent(/1 u\.a\. = 2 cm × 2 cm = 4 cm²$/);
  });

  it('task mode: the engine checks the region here and gives the reason (a shape and a word)', async () => {
    const results: ComponentResult[] = [];
    const spec = { component: 'AreaUnderCurve', props: { ...props, target: { top: 'P', bottom: 'D', from: '0', to: '2' } } } as ComponentSpec;
    const { events } = await host(spec, { onResult: r => results.push(r) });
    for (const id of ['area-top-D', 'area-bottom-P', 'area-cut-0', 'area-cut-2']) {
      await tap(id);
    }
    await tap('area-check');
    expect(screen.getByTestId('area-wrong')).toHaveTextContent(/✗/);
    expect(results.at(-1)).toEqual({ correct: false, details: { region: 'haut=D; bas=P; x=0..2', why: 'swapped' } });
    await tap('area-top-P');
    await tap('area-bottom-D');
    await tap('area-check');
    expect(screen.getByTestId('area-correct')).toBeTruthy();
    expect(results.at(-1)?.correct).toBe(true);
    expect(events.filter(e => e.name === 'submitted').map(e => e.payload.isCorrect)).toEqual([false, true]);
  });
});

describe('AreaUnderCurve, mode B (tap to hatch)', () => {
  const hatch: ComponentSpec = { component: 'AreaUnderCurve', props: { ...props, mode: 'hatch' } };

  it('a tap hatches the part around the finger (found once, on release) and sends it', async () => {
    const { events } = await host(hatch);
    expect(screen.queryByTestId('area-top-P')).toBeNull();
    await touch(1, 1.6);
    expect(screen.getByTestId('area-region')).toBeTruthy();
    const t = events.find(e => e.name === 'tap')!;
    expect(t.payload.region).toBe('haut=P; bas=D; x=0..2');
    await tap('area-check');
    expect(events.at(-1)?.payload.region).toBe('haut=P; bas=D; x=0..2');
  });

  it('a tap in an open part says so and hatches nothing', async () => {
    const { events } = await host(hatch);
    await touch(-0.5, 0.5);
    expect(screen.getByTestId('area-open')).toBeTruthy();
    expect(screen.queryByTestId('area-region')).toBeNull();
    expect(String(events.at(-1)?.payload.region)).toContain('bord');
  });
});

describe('AreaUnderCurve, replay and fallback', () => {
  it('replay draws a recorded region with no chip press and no event', async () => {
    const { events, ref } = await host(borders, { mode: 'replay', snapshot: { region: 'haut=P; bas=D; x=0..2' } });
    expect(screen.getByTestId('area-region')).toBeTruthy();
    expect(screen.queryByTestId('area-check')).toBeNull();
    await tap('area-top-D');
    expect(events).toEqual([]);
    expect(ref.current?.getStateSnapshot?.()).toEqual({ region: 'haut=P; bas=D; x=0..2' });
  });

  it('readonly shows the engine’s region at the end of the ladder (solution), dashed', async () => {
    const spec = { component: 'AreaUnderCurve', props: { ...props, target: { top: 'P', bottom: 'D', from: '0', to: '2' } } } as ComponentSpec;
    await host(spec, { mode: 'readonly', showSolution: true });
    expect(screen.getByTestId('area-solution')).toBeTruthy();
  });

  it('invalid props fall back, never crash', async () => {
    const bad: ComponentSpec[] = [
      { component: 'AreaUnderCurve', props: { ...props, cuts: [{ id: '0', label: '0', x: 0 }] } },
      { component: 'AreaUnderCurve', props: { ...props, curves: [] } },
      { component: 'AreaUnderCurve', props: { ...props, target: { top: 'Q', bottom: 'D', from: '0', to: '2' } } },
      { component: 'AreaUnderCurve', props: { ...props, cuts: [...props.cuts, { id: '9', label: '9', x: 9 }] } },
    ];
    for (const spec of bad) {
      const { errors } = await host(spec);
      expect(errors.length).toBeGreaterThan(0);
      expect(screen.queryByTestId('area-under-curve')).toBeNull();
    }
  });
});
