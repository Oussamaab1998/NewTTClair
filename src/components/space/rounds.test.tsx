/**
 * SolidViewer's round solids (pack I2, the owner's version A of
 * docs/content/mockups/solid-viewer-round-mockups.html): a cone, a cylinder
 * and a sphere named by their points; back halves dashed, the outline plain,
 * a section shaded; the cone's pattern behind a button, with its event.
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost } from '../ComponentHost';
import type { ComponentEvent, ComponentSpec, JsonObject } from '../contract';
import { solidModel, TILTS, YAW_STEPS } from './solidView';
import { SolidViewerPropsSchema } from './solidViewerSchema';
import { conePatron, roundShape, type RoundSpec } from './rounds';
import type { SpacePointDef } from '../../engine/space';

/** A cone of radius 3 and height 4 (g = 5), and a section at mid-height. */
const CONE_POINTS: SpacePointDef[] = [
  { id: 'S', at: [0, 0, 4] },
  { id: 'O', at: [0, 0, 0] },
  { id: 'A', at: [3, 0, 0] },
  { id: 'P', mid: ['S', 'O'] },
  { id: 'Q', mid: ['S', 'A'] },
];
const CONE: RoundSpec = { kind: 'cone', apex: 'S', centre: 'O', rim: 'A', cut: { centre: 'P', rim: 'Q' }, patron: true };
const CYL_POINTS: SpacePointDef[] = [
  { id: 'O', at: [0, 0, 0] },
  { id: 'T', at: [0, 0, 5] },
  { id: 'A', at: [2, 0, 0] },
];
const BALL_POINTS: SpacePointDef[] = [
  { id: 'O', at: [0, 0, 0] },
  { id: 'A', at: [0, 3, 0] },
  { id: 'H', at: [0, 0, 1] },
  { id: 'M', at: [Math.sqrt(8), 0, 1] },
];

const views = () => ['paper' as const, ...TILTS.flatMap((_, tilt) => Array.from({ length: YAW_STEPS }, (_x, yaw) => ({ yaw, tilt })))];

describe('the round solids, view by view', () => {
  it('a cone: two generatrices, the base half dashed, the axis dashed, its section shaded', () => {
    const m = solidModel(undefined, CONE_POINTS);
    for (const key of views()) {
      const s = roundShape(m, CONE, key);
      expect(s.fills).toHaveLength(1);
      // Two generatrices, except from high above, where the apex falls inside the base and the outline is the base.
      expect(s.plain.filter(l => l.length === 2)).toHaveLength(key !== 'paper' && key.tilt === 2 ? 0 : 2);
      expect(s.dashed.some(l => l.length === 2)).toBe(true);
      expect(s.dashed.some(l => l.length > 2)).toBe(true);
    }
  });

  it('a cylinder seen from above: its top circle all plain, two sides, the bottom half dashed', () => {
    const m = solidModel(undefined, CYL_POINTS);
    const s = roundShape(m, { kind: 'cylindre', centre: 'O', top: 'T', rim: 'A' }, { yaw: 3, tilt: 1 });
    const closed = s.plain.filter(l => l.length > 2 && Math.hypot(l[0]!.x - l[l.length - 1]!.x, l[0]!.y - l[l.length - 1]!.y) < 1e-9);
    expect(closed).toHaveLength(1);
    expect(s.plain.filter(l => l.length === 2)).toHaveLength(2);
    expect(s.dashed.length).toBeGreaterThan(0);
  });

  it('a sphere: its outline a circle of radius r on the screen, a section perpendicular to (OH)', () => {
    const m = solidModel(undefined, BALL_POINTS);
    const s = roundShape(m, { kind: 'boule', centre: 'O', rim: 'A', cut: { centre: 'H', rim: 'M' } }, { yaw: 0, tilt: 2 });
    const outline = s.plain[0]!;
    const o = { x: outline.reduce((a, q) => a + q.x, 0) / outline.length, y: outline.reduce((a, q) => a + q.y, 0) / outline.length };
    for (const q of outline) {
      expect(Math.hypot(q.x - o.x, q.y - o.y)).toBeCloseTo(3, 1);
    }
    expect(s.fills).toHaveLength(1);
  });

  it("the cone's pattern: a sector of angle 360 × r/g", () => {
    const m = solidModel(undefined, CONE_POINTS);
    const p = conePatron(m, CONE as Extract<RoundSpec, { kind: 'cone' }>);
    expect(p.g).toBeCloseTo(5, 12);
    expect(p.degrees).toBeCloseTo((360 * 3) / 5, 9);
    for (const q of p.arc) {
      expect(Math.hypot(q.x, q.y)).toBeCloseTo(5, 9);
    }
  });
});

describe('SolidViewer with round solids', () => {
  const spec = (props: object): ComponentSpec => ({ component: 'SolidViewer', props: props as unknown as JsonObject });
  it('reads rounds named by points, and refuses a point it does not have', () => {
    expect(SolidViewerPropsSchema.safeParse({ points: CONE_POINTS, rounds: [CONE] }).success).toBe(true);
    expect(SolidViewerPropsSchema.safeParse({ points: CONE_POINTS, rounds: [{ ...CONE, rim: 'Z' }] }).success).toBe(false);
  });

  it('draws them, and «Patron» shows the sector and is logged', async () => {
    const events: ComponentEvent[] = [];
    await render(
      <ComponentHost
        spec={spec({ points: CONE_POINTS, rounds: [CONE] })}
        defaultInstanceId="t1"
        mode="interactive"
        onEvent={e => events.push(e)}
        onError={() => {}}
      />,
    );
    expect(screen.getByTestId('solid-rounds')).toBeTruthy();
    expect(screen.getByTestId('solid-round-cut-0')).toBeTruthy();
    expect(screen.queryByTestId('solid-patron-drawing')).toBeNull();
    await fireEvent.press(screen.getByTestId('solid-patron'));
    expect(screen.getByTestId('solid-patron-drawing')).toBeTruthy();
    expect(events.map(e => [e.name, e.payload])).toContainEqual(['patron_toggled', { open: true }]);
  });
});
