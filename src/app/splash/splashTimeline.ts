/**
 * The launch splash's drawing and timeline (D108; canvas « Splash · storyboard »):
 * the curved-M logo draws itself like a function in a notebook.
 *
 *   0.00 – 0.24 s  the squared paper fades in
 *   0.16 – 0.56 s  the two axes draw out from the origin, then their arrows
 *   0.60 – 1.60 s  the pen traces the curve (the M) at an even speed; each of
 *                  its five points pops as the pen reaches it
 *   1.60 – 1.92 s  the highlighter band swipes in under the M
 *   1.84 – 2.64 s  «MathClair» rises in, «Clair» is highlighted, the tagline
 *
 * Coordinates are in the logo's 100-unit box (the app icon's own drawing,
 * D101). The progress helpers are worklets: they run on the UI thread inside
 * Reanimated's animated props, and as plain functions in tests.
 */

export type Pt = readonly [number, number];
export type Cubic = readonly [Pt, Pt, Pt, Pt];

/** Both axes, each drawn from the origin outwards (y first, then x). */
export const AXES = 'M12 86 V10 M12 86 H92';
export const AXES_LENGTH = 76 + 80;
/** The axes' arrow tips, shown once both lines are drawn. */
export const ARROWS = 'M8 16 L12 10 L16 16 M86 82 L92 86 L86 90';

/** The M: a function with two roots, two maxima and a minimum between them. */
export const CURVE_SEGMENTS: readonly Cubic[] = [
  [[22, 86], [26, 60], [30, 30], [36, 30]],
  [[36, 30], [42, 30], [46, 58], [52, 58]],
  [[52, 58], [58, 58], [62, 30], [68, 30]],
  [[68, 30], [74, 30], [78, 60], [82, 86]],
];

/** The five marked points in drawing order: a root, a maximum, the minimum, a maximum, a root. */
export const POINTS: readonly Pt[] = [
  CURVE_SEGMENTS[0]![0],
  ...CURVE_SEGMENTS.map(s => s[3]),
];
export const POINT_RADIUS = 6.5;

/** The highlighter band under the M, tilted like a real stroke. */
export const BAND = { x: 24, y: 58, long: 56, thick: 16, corner: 3, tilt: 'rotate(-5 52 66)' } as const;

export function curvePath(segments: readonly Cubic[]): string {
  const [first] = segments;
  if (!first) {
    return '';
  }
  const pt = (p: Pt) => `${p[0]} ${p[1]}`;
  return `M${pt(first[0])} ${segments.map(s => `C${pt(s[1])} ${pt(s[2])} ${pt(s[3])}`).join(' ')}`;
}

export const CURVE = curvePath(CURVE_SEGMENTS);

function at(c: Cubic, t: number): Pt {
  const u = 1 - t;
  const [a, b, d, e] = c;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t] as const;
  return [
    w[0] * a[0] + w[1] * b[0] + w[2] * d[0] + w[3] * e[0],
    w[0] * a[1] + w[1] * b[1] + w[2] * d[1] + w[3] * e[1],
  ];
}

/** A cubic's length, summed over short chords (exact enough for a dash). */
export function cubicLength(c: Cubic, steps = 64): number {
  let total = 0;
  let prev = at(c, 0);
  for (let i = 1; i <= steps; i++) {
    const next = at(c, i / steps);
    total += Math.hypot(next[0] - prev[0], next[1] - prev[1]);
    prev = next;
  }
  return total;
}

export const SEGMENT_LENGTHS = CURVE_SEGMENTS.map(s => cubicLength(s));
export const CURVE_LENGTH = SEGMENT_LENGTHS.reduce((a, b) => a + b, 0);

/** Each phase: [start, end] in milliseconds from the first frame. */
export const T = {
  grid: [0, 240],
  axes: [160, 560],
  arrows: [520, 640],
  curve: [600, 1600],
  band: [1600, 1920],
  word: [1840, 2160],
  highlight: [2080, 2400],
  tagline: [2320, 2640],
} as const;
/** The logo is complete: from here it waits for the app, then fades out. */
export const DRAWN_AT = 2640;
/** A point's pop: grows past its size, then settles. */
export const POP_MS = 160;
/** The fade into the app. */
export const FADE_MS = 350;
/** With « Reduce motion » on: the finished logo, still, this long. */
export const STILL_MS = 700;

/** When the pen reaches each point (the curve is drawn at an even speed). */
export const POINT_TIMES: readonly number[] = (() => {
  const [from, to] = T.curve;
  let run = 0;
  const fractions = [0, ...SEGMENT_LENGTHS.map(l => (run += l) / CURVE_LENGTH)];
  return fractions.map(f => Math.round(from + f * (to - from)));
})();

/** 0 before `from`, 1 after `to`, linear between. */
export function progress(t: number, from: number, to: number): number {
  'worklet';
  if (t <= from) {
    return 0;
  }
  if (t >= to) {
    return 1;
  }
  return (t - from) / (to - from);
}

export function easeInOut(p: number): number {
  'worklet';
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

export function easeOut(p: number): number {
  'worklet';
  return 1 - Math.pow(1 - p, 3);
}

/** A point's scale during its pop: 0, up to 1.35 halfway, back to 1. */
export function popScale(p: number): number {
  'worklet';
  if (p <= 0) {
    return 0;
  }
  return p < 0.5 ? 2.7 * p : 1.35 - 0.7 * (p - 0.5);
}
