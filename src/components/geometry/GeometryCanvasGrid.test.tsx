/**
 * GeometryCanvas as a repère (pack V2, mockup A): the `grid` prop draws the
 * unit grid and its axes; each vector of `vectors` gets its staircase with
 * its signed components; the schema refuses a grid without the origin.
 */
import React, { createRef } from 'react';
import { render, screen } from '@testing-library/react-native';

import '../../i18n';
import { ComponentHost } from '../ComponentHost';
import type { ComponentHandle, ComponentSpec } from '../contract';
import { GeometryCanvasPropsSchema } from './geometryCanvasSchema';

const REPERE = {
  points: [
    { id: 'A', at: [-2, 1] },
    { id: 'B', at: [2, 3] },
    { id: 'C', at: [4, -1] },
  ],
  objects: [],
  grid: { x: [-3, 5], y: [-2, 4] },
  vectors: [
    { from: 'A', to: 'B', tone: 'ok' },
    { from: 'B', to: 'C', tone: 'off' },
  ],
  folded: false,
};

describe('GeometryCanvas with a grid (pack V2)', () => {
  it('draws the grid and each vector with its staircase and signed legs', async () => {
    const errors: unknown[][] = [];
    await render(
      <ComponentHost
        spec={{ component: 'GeometryCanvas', props: REPERE } as unknown as ComponentSpec}
        defaultInstanceId="g1"
        mode="readonly"
        onEvent={() => undefined}
        onError={(...a) => errors.push(a)}
        handleRef={createRef<ComponentHandle>()}
      />,
    );
    expect(errors).toEqual([]);
    expect(screen.getByTestId('geo-grid')).toBeTruthy();
    expect(screen.getByTestId('geo-stairs-AB')).toBeTruthy();
    expect(screen.getByTestId('geo-stairs-BC')).toBeTruthy();
    // The legs' numbers, signed (−4: down): in the drawing's text runs.
    const text = JSON.stringify(screen.toJSON());
    expect(text).toContain('"+4"');
    expect(text).toContain('"+2"');
    expect(text).toContain('"\u22124"');
  });
  it('refuses a grid that does not contain the origin', () => {
    expect(GeometryCanvasPropsSchema.safeParse(REPERE).success).toBe(true);
    expect(GeometryCanvasPropsSchema.safeParse({ ...REPERE, grid: { x: [1, 5], y: [-2, 4] } }).success).toBe(false);
  });
});
