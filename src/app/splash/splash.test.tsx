import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useReducedMotion, withTiming } from 'react-native-reanimated';

import '../../i18n';
import { LaunchSplash } from './LaunchSplash';
import {
  CURVE,
  CURVE_LENGTH,
  CURVE_SEGMENTS,
  DRAWN_AT,
  POINTS,
  POINT_TIMES,
  SEGMENT_LENGTHS,
  STILL_MS,
  T,
  cubicLength,
  easeInOut,
  popScale,
  progress,
} from './splashTimeline';

describe('the splash drawing', () => {
  it('is the app icon’s curve: two roots, two maxima, the minimum', () => {
    expect(CURVE).toBe(
      'M22 86 C26 60 30 30 36 30 C42 30 46 58 52 58 C58 58 62 30 68 30 C74 30 78 60 82 86',
    );
    expect(POINTS).toEqual([
      [22, 86],
      [36, 30],
      [52, 58],
      [68, 30],
      [82, 86],
    ]);
  });

  it('measures the curve (a straight cubic is its chord)', () => {
    expect(cubicLength([[0, 0], [1, 0], [2, 0], [3, 0]])).toBeCloseTo(3, 6);
    expect(SEGMENT_LENGTHS).toHaveLength(CURVE_SEGMENTS.length);
    // The outer arcs are mirror images, and so are the inner ones.
    expect(SEGMENT_LENGTHS[0]).toBeCloseTo(SEGMENT_LENGTHS[3]!, 6);
    expect(SEGMENT_LENGTHS[1]).toBeCloseTo(SEGMENT_LENGTHS[2]!, 6);
    expect(CURVE_LENGTH).toBeGreaterThan(150);
    expect(CURVE_LENGTH).toBeLessThan(220);
  });

  it('pops each point when the pen reaches it, in order, inside the curve’s phase', () => {
    expect(POINT_TIMES).toHaveLength(POINTS.length);
    expect(POINT_TIMES[0]).toBe(T.curve[0]);
    expect(POINT_TIMES.at(-1)).toBe(T.curve[1]);
    for (let i = 1; i < POINT_TIMES.length; i++) {
      expect(POINT_TIMES[i]!).toBeGreaterThan(POINT_TIMES[i - 1]!);
    }
    // Symmetric curve: the minimum is reached halfway.
    expect(POINT_TIMES[2]).toBe((T.curve[0] + T.curve[1]) / 2);
  });

  it('ends every phase by the time the logo is drawn', () => {
    for (const [from, to] of Object.values(T)) {
      expect(from).toBeLessThan(to);
      expect(to).toBeLessThanOrEqual(DRAWN_AT);
    }
  });
});

describe('the timeline helpers', () => {
  it('clamps progress to 0..1', () => {
    expect(progress(-5, 100, 200)).toBe(0);
    expect(progress(150, 100, 200)).toBe(0.5);
    expect(progress(900, 100, 200)).toBe(1);
  });

  it('eases from 0 to 1 through the middle', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(0.5)).toBeCloseTo(0.5, 6);
    expect(easeInOut(1)).toBe(1);
  });

  it('pops a point past its size, then settles at its size', () => {
    expect(popScale(0)).toBe(0);
    expect(popScale(0.5)).toBeCloseTo(1.35, 6);
    expect(popScale(1)).toBeCloseTo(1, 6);
  });
});

// The Jest stand-in ends every animation at once (jest.reanimatedMock.js).
const timing = withTiming as unknown as jest.Mock;

describe('LaunchSplash', () => {
  it('shows the name and the tagline, then fades out once drawn', async () => {
    const onDone = jest.fn();
    await render(<LaunchSplash onDone={onDone} />);
    expect(screen.getByTestId('launch-splash')).toBeOnTheScreen();
    expect(screen.getByText('Math')).toBeOnTheScreen();
    expect(screen.getByText('Clair')).toBeOnTheScreen();
    expect(screen.getByText('Les maths, enfin claires.')).toBeOnTheScreen();
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('waits for the app: no fade while it is not ready', async () => {
    const onDone = jest.fn();
    await render(<LaunchSplash onDone={onDone} ready={false} />);
    expect(onDone).not.toHaveBeenCalled();
    await screen.rerender(<LaunchSplash onDone={onDone} ready />);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('a tap while it draws skips to the end, once', async () => {
    // The drawing does not finish by itself this time.
    timing.mockImplementationOnce((to: number) => to);
    const onDone = jest.fn();
    const onSkip = jest.fn();
    await render(<LaunchSplash onDone={onDone} onSkip={onSkip} />);
    expect(onDone).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId('launch-splash-skip'));
    await fireEvent.press(screen.getByTestId('launch-splash-skip'));
    expect(onSkip).toHaveBeenCalledTimes(1);
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('with « Reduce motion » it shows the finished logo, still, then fades', async () => {
    const reduced = useReducedMotion as unknown as jest.Mock;
    jest.useFakeTimers();
    timing.mockClear();
    reduced.mockReturnValue(true);
    try {
      const onDone = jest.fn();
      await render(<LaunchSplash onDone={onDone} />);
      // No drawing animation: the logo is already complete.
      expect(timing).not.toHaveBeenCalledWith(
        DRAWN_AT,
        expect.anything(),
        expect.anything(),
      );
      expect(onDone).not.toHaveBeenCalled();
      await act(() => jest.advanceTimersByTime(STILL_MS));
      expect(onDone).toHaveBeenCalledTimes(1);
    } finally {
      reduced.mockReturnValue(false);
      jest.useRealTimers();
    }
  });
});
