/**
 * LocusTracer (pack H3, comp.LocusTracer, mockup A «Je bouge, ça trace»):
 * the model (M's steps, N = f(M) from the engine, the missing point), the
 * drag along the path, the coverage, the view with its shapes, readonly and
 * replay with no event, and the fallback on bad props.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentSpec, JsonObject } from '../contract';
import { coverageOf, dragTo, locusModel, nearestStep, stepsBetween, type LocusSpec } from './locusModel';
import { LocusTracerPropsSchema } from './locusTracerSchema';

/** 3s-gp-rot-3 2b: 𝒞 of centre O and radius 2, r the rotation of centre A ∈ 𝒞 and angle π/3; M on 𝒞 privé de A. */
const ROT = {
  points: [
    { id: 'O', at: [0, 0] },
    { id: 'A', polar: { centre: 'O', r: 2, deg: 210 } },
  ],
  objects: [{ circle: { centre: 'O', through: 'A' } }],
  maps: { r: 'r(A; pi/3)' },
  mover: { id: 'M', on: { circle: { centre: 'O', through: 'A' } }, minus: ['A'] },
  image: { id: 'N', map: 'r' },
};
/** 2ème translations: M on [BC], N = t(M) with t of vector →AB. */
const TR = {
  points: [
    { id: 'A', at: [0, 0] },
    { id: 'B', at: [3, 1] },
    { id: 'C', at: [4, -2] },
  ],
  objects: [{ segment: ['B', 'C'] }, { segment: ['A', 'B'] }],
  maps: { t: 't(vec(AB))' },
  mover: { id: 'M', on: { segment: ['B', 'C'] } },
  image: { id: 'N', map: 't' },
};

async function host(spec: ComponentSpec, extra: Partial<ComponentHostProps> = {}) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost spec={spec} defaultInstanceId="t1" mode="interactive" onEvent={e => events.push(e)} onError={(...a) => errors.push(a)} handleRef={ref} {...extra} />,
  );
  return { events, errors, ref };
}
const spec = (props: object): ComponentSpec => ({ component: 'LocusTracer', props: props as unknown as JsonObject });
const near = (p: { x: number; y: number } | null | undefined, x: number, y: number) => {
  expect(p).toBeTruthy();
  expect(Math.hypot(p!.x - x, p!.y - y)).toBeLessThan(1e-9);
};

describe('the trace: steps from the engine', () => {
  const m = locusModel(LocusTracerPropsSchema.parse(ROT) as unknown as LocusSpec);
  it('M goes round 𝒞 in 60 steps of 6°; A is taken away and its image is the missing point', () => {
    expect(m.m).toHaveLength(60);
    expect(m.closed).toBe(true);
    expect(m.allowed).toBe(59);
    expect(m.m[35]).toBeNull();
    // r(A) = A: the missing point is A itself.
    near(m.missing[0]?.at, 2 * Math.cos((210 * Math.PI) / 180), 2 * Math.sin((210 * Math.PI) / 180));
  });
  it('N = r(M) lies on the circle of centre O′ = r(O), radius 2', () => {
    const a = { x: 2 * Math.cos((210 * Math.PI) / 180), y: 2 * Math.sin((210 * Math.PI) / 180) };
    const o2 = { x: a.x + (0 - a.x) * Math.cos(Math.PI / 3) - (0 - a.y) * Math.sin(Math.PI / 3), y: a.y + (0 - a.x) * Math.sin(Math.PI / 3) + (0 - a.y) * Math.cos(Math.PI / 3) };
    for (const n of m.n) {
      if (n) {
        expect(Math.hypot(n.x - o2.x, n.y - o2.y)).toBeCloseTo(2, 9);
      }
    }
  });
  it('a translation on a segment: 25 steps, N = M + →AB', () => {
    const t = locusModel(LocusTracerPropsSchema.parse(TR) as unknown as LocusSpec);
    expect(t.m).toHaveLength(25);
    expect(t.closed).toBe(false);
    near(t.n[0], 6, 2);
    near(t.n[24], 7, -1);
  });
});

describe('the drag along the path', () => {
  const m = locusModel(LocusTracerPropsSchema.parse(ROT) as unknown as LocusSpec);
  it('goes the shorter way round the circle and counts the steps crossed', () => {
    expect(stepsBetween(m, 58, 2)).toEqual([58, 59, 0, 1, 2]);
    const d = dragTo(m, 0, new Set([0]), 10);
    expect(d?.at).toBe(10);
    expect(coverageOf(m, d!.visited)).toBeCloseTo(11 / 59, 9);
  });
  it('stops before the missing point: he cannot drag M through A', () => {
    const d = dragTo(m, 30, new Set([30]), 40);
    expect(d?.at).toBe(34);
    expect(dragTo(m, 34, new Set([34]), 35)).toBeNull();
  });
  it('the nearest step to his finger', () => {
    expect(nearestStep(m, { x: 2.1, y: 0.05 })).toBe(0);
    expect(nearestStep(m, { x: 0, y: -2.2 })).toBe(45);
  });
});

describe('LocusTracer view', () => {
  it('draws M as a handle, N as a diamond and the missing point as a ring; no dot before he moves', async () => {
    const h = await host(spec(ROT));
    expect(h.errors).toEqual([]);
    expect(screen.getByTestId('locus-m')).toBeTruthy();
    expect(screen.getByTestId('locus-n')).toBeTruthy();
    expect(screen.getByTestId('locus-missing-A')).toBeTruthy();
    expect(screen.getByTestId('locus-cover')).toHaveTextContent(/2 %/);
    expect(screen.queryByTestId('locus-done')).toBeNull();
    expect(screen.queryAllByTestId(/^locus-dot-/)).toHaveLength(1);
  });
  it('replay draws the recorded trace and the done line, with no event', async () => {
    const visited = Array.from({ length: 50 }, (_, k) => (k < 35 ? k : k + 1));
    const h = await host(spec(ROT), { mode: 'replay', snapshot: { visited, at: 50, done: true, folded: false } });
    expect(screen.queryAllByTestId(/^locus-dot-/)).toHaveLength(50);
    expect(screen.getByTestId('locus-done')).toBeTruthy();
    expect(screen.getByTestId('locus-missing-line-A')).toBeTruthy();
    expect(screen.queryByTestId('locus-reset')).toBeNull();
    expect(h.events).toEqual([]);
    expect(h.ref.current?.getStateSnapshot()).toMatchObject({ at: 50, done: true });
  });
  it('«Recommencer» clears the trace and is logged', async () => {
    const h = await host(spec(ROT), { snapshot: { visited: [0, 1, 2, 3], at: 3 } });
    expect(screen.queryAllByTestId(/^locus-dot-/)).toHaveLength(4);
    await fireEvent.press(screen.getByTestId('locus-reset'));
    expect(screen.queryAllByTestId(/^locus-dot-/)).toHaveLength(1);
    expect(h.events.map(e => e.name)).toEqual(['trace_reset']);
  });
  it('folds into the strip and opens again', async () => {
    const h = await host(spec(ROT));
    await fireEvent.press(screen.getByTestId('locus-fold'));
    expect(screen.queryByTestId('locus-cover')).toBeNull();
    await fireEvent.press(screen.getByTestId('locus-board'));
    expect(screen.getByTestId('locus-cover')).toBeTruthy();
    expect(h.events.map(e => e.name)).toEqual(['fold_toggled', 'fold_toggled']);
  });
});

describe('LocusTracer props', () => {
  it('refuses a map the engine does not read, a mover that is a point of the figure, a taken-away point that does not exist', () => {
    expect(LocusTracerPropsSchema.safeParse({ ...ROT, image: { id: 'N', map: 'q' } }).success).toBe(false);
    expect(LocusTracerPropsSchema.safeParse({ ...ROT, mover: { ...ROT.mover, id: 'O' } }).success).toBe(false);
    expect(LocusTracerPropsSchema.safeParse({ ...ROT, mover: { ...ROT.mover, minus: ['Z'] } }).success).toBe(false);
    expect(LocusTracerPropsSchema.safeParse(ROT).success).toBe(true);
  });
  it('falls back on bad props, never crashes', async () => {
    const h = await host(spec({ ...ROT, image: { id: 'N', map: 'q' } }));
    expect(screen.queryByTestId('locus-tracer')).toBeNull();
    expect(h.errors.length).toBeGreaterThan(0);
  });
});

describe('GeometryCanvas: a conic on the grid (pack H4, mockup panel 5)', () => {
  const props = {
    points: [
      { id: 'O', at: [0, 0] },
      { id: 'F', at: [1, 0] },
    ],
    grid: { x: [-2, 5], y: [-4, 4] },
    conic: { equation: 'y^2 = 4x' },
  };
  it('draws the parabola from the engine', async () => {
    const h = await host({ component: 'GeometryCanvas', props: props as unknown as JsonObject });
    expect(h.errors).toEqual([]);
    expect(screen.getByTestId('geo-conic')).toBeTruthy();
  });
  it('refuses a conic with no grid, or one the engine does not read', () => {
    const { GeometryCanvasPropsSchema } = jest.requireActual('./geometryCanvasSchema');
    expect(GeometryCanvasPropsSchema.safeParse({ ...props, grid: undefined }).success).toBe(false);
    expect(GeometryCanvasPropsSchema.safeParse({ ...props, conic: { equation: 'xy = 1' } }).success).toBe(false);
    expect(GeometryCanvasPropsSchema.safeParse(props).success).toBe(true);
  });
});
