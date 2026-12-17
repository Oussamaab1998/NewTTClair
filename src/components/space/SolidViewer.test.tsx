/**
 * SolidViewer (pack I, comp.SolidViewer, mockup A «Papier, puis tourner par
 * crans»): the cube in the paper's view with its hidden edges dashed; the
 * views turned by steps; folding into the strip; a tap naming a vertex; his
 * vectors and a coordinate staircase; replay; the fallback.
 */
import React, { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost, type ComponentHostProps } from '../ComponentHost';
import type { ComponentEvent, ComponentHandle, ComponentSpec, JsonObject } from '../contract';
import { listenFigureNames } from '../geometry/figureNames';
import { allViews, fitProjected, hidden, project, solidModel, viewIndex } from './solidView';
import { SolidViewerPropsSchema } from './solidViewerSchema';
import { theme } from '../../theme';

async function host(spec: ComponentSpec, extra: Partial<ComponentHostProps> = {}) {
  const events: ComponentEvent[] = [];
  const errors: unknown[][] = [];
  const ref = createRef<ComponentHandle>();
  await render(
    <ComponentHost spec={spec} defaultInstanceId="t1" mode="interactive" onEvent={e => events.push(e)} onError={(...a) => errors.push(a)} handleRef={ref} {...extra} />,
  );
  return { events, errors, ref };
}
const tap = (id: string) => fireEvent.press(screen.getByTestId(id));
const spec = (props: object): ComponentSpec => ({ component: 'SolidViewer', props: props as unknown as JsonObject });

/** 3s-esp-vec-1: the cube, O the centre, K and J midpoints. */
const CUBE = {
  solid: { kind: 'cube' },
  points: [
    { id: 'O', mid: ['A', 'G'] },
    { id: 'K', mid: ['B', 'C'] },
    { id: 'J', mid: ['F', 'G'] },
  ],
  segments: [{ segment: ['A', 'G'] }, { segment: ['D', 'F'] }],
  frame: { origin: 'A', axes: [['A', 'B'], ['A', 'D'], ['A', 'E']] },
};

describe('the views of the solid', () => {
  const m = solidModel({ kind: 'cube' }, []);
  it('hides the three edges at D in the paper view, as the textbooks do', () => {
    const v = project(m, 'paper');
    const hid = m.edges.filter(([a, b]) => hidden(m, v, a, b)).map(e => [...e].sort().join(''));
    expect(hid.sort()).toEqual(['AD', 'CD', 'DH'].sort());
  });
  it('turns: 73 views, each with three hidden edges (a vertex at the back), and a turn of 24 steps comes back', () => {
    const views = allViews(m);
    expect(views).toHaveLength(73);
    for (const v of views.slice(1)) {
      expect(m.edges.filter(([a, b]) => hidden(m, v, a, b))).toHaveLength(3);
    }
    expect(viewIndex({ yaw: 24, tilt: 1 })).toBe(viewIndex({ yaw: 0, tilt: 1 }));
  });
  it('fits a view in the width with one scale', () => {
    const v = project(m, { yaw: 3, tilt: 1 });
    const f = fitProjected(v, m.names, 320, 240, 20);
    for (const id of m.names) {
      const q = f.px(v.at.get(id)!);
      expect(q.x).toBeGreaterThanOrEqual(19.9);
      expect(q.x).toBeLessThanOrEqual(300.1);
      expect(q.y).toBeGreaterThanOrEqual(19.9);
      expect(q.y).toBeLessThanOrEqual(220.1);
    }
  });
});

describe('SolidViewer draws the cube', () => {
  it('the vertices, the built points and the segments; hidden edges dashed and named in the legend', async () => {
    const h = await host(spec(CUBE), { mode: 'readonly' });
    expect(h.errors).toEqual([]);
    for (const id of ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'O', 'K', 'J']) {
      expect(screen.getByTestId(`solid-point-${id}`)).toBeOnTheScreen();
    }
    expect(screen.getByTestId('solid-line-DA-hidden')).toBeOnTheScreen();
    expect(screen.getByTestId('solid-line-AB')).toBeOnTheScreen();
    expect(screen.getByTestId('solid-legend')).toHaveTextContent(/arêtes cachées/);
  });

  it('an unknown point in a segment or a vector falls back (never a crash)', async () => {
    const h = await host(spec({ ...CUBE, segments: [{ segment: ['A', 'Z'] }] }));
    expect(String(h.errors[0]?.[2])).toMatch(/no point Z/);
    const h2 = await host(spec({ ...CUBE, vectors: [{ from: 'A', to: 'Q', tone: 'ok' }] }));
    expect(String(h2.errors[0]?.[2])).toMatch(/no vector AQ/);
  });
});

describe('SolidViewer folds, turns and names', () => {
  it('starts folded; a tap opens it, the tag folds it again', async () => {
    const h = await host(spec({ ...CUBE, folded: true, pick: true }));
    await tap('solid-board');
    expect(h.events.map(e => [e.name, e.payload])).toEqual([['fold_toggled', { folded: false }]]);
    await tap('solid-fold');
    expect(h.ref.current?.getStateSnapshot()).toMatchObject({ folded: true });
  });

  it('a tap on a vertex writes its letter on the line', async () => {
    const names: string[] = [];
    const stop = listenFigureNames(n => names.push(n));
    const props = SolidViewerPropsSchema.parse({ ...CUBE, pick: true });
    const h = await host(spec({ ...CUBE, pick: true }));
    const m = solidModel(props.solid as never, props.points as never);
    const v = project(m, 'paper');
    // The board's own fit at the test width and height.
    const width = theme.plot.defaultWidth;
    const height = Math.round(Math.min(theme.plot.geo.maxHeight + 40, Math.max(theme.plot.geo.minHeight + 40, width * 0.78)));
    const f = fitProjected(v, m.names, width, height, theme.plot.geo.pad + 6);
    const q = f.px(v.at.get('G')!);
    await fireEvent.press(screen.getByTestId('solid-board'), { nativeEvent: { locationX: q.x, locationY: q.y } });
    stop();
    expect(names).toEqual(['G']);
    expect(h.events.at(-1)).toMatchObject({ name: 'pick', payload: { name: 'G', kind: 'point', sent: true } });
  });

  it('draws his vectors and the staircase of a point, with a legend in words', async () => {
    await host(
      spec({ ...CUBE, vectors: [{ from: 'A', to: 'B', tone: 'ok' }, { from: 'B', to: 'C', tone: 'ok' }, { from: 'C', to: 'G', tone: 'off' }], stairs: { point: 'G', tone: 'ok' } }),
      { mode: 'readonly' },
    );
    expect(screen.getByTestId('solid-vec-AB-ok')).toBeOnTheScreen();
    expect(screen.getByTestId('solid-vec-CG-off')).toBeOnTheScreen();
    expect(screen.getByTestId('solid-stairs-G')).toBeOnTheScreen();
    expect(screen.getByTestId('solid-legend')).toHaveTextContent(/CG/);
  });

  it('replays a recorded view, with no event and no button', async () => {
    const h = await host(spec(CUBE), { mode: 'replay', snapshot: { view: { yaw: 5, tilt: 2 }, folded: false } });
    expect(h.ref.current?.getStateSnapshot()).toMatchObject({ view: { yaw: 5, tilt: 2 } });
    expect(screen.queryByTestId('solid-paper')).toBeNull();
    expect(h.events).toEqual([]);
  });
});
