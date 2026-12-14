/**
 * The canvas's drawing helpers (pack G1, comp.GeometryCanvas), pure: the
 * figure's first position (the paper's drawing) fitted to the width with
 * the same scale across and up (a right angle looks right), the y axis up;
 * where each name sits; which point or object a tap meant. Everything here
 * runs once per figure or once per tap (on release), never while a finger
 * moves.
 */
import {
  add,
  circleIn,
  dist,
  foot,
  mul,
  unit,
  vec,
  type FigObject,
  type P2,
  type Position,
} from '../../engine/geo2d';

export interface GeoView {
  width: number;
  height: number;
  /** Model → pixels. */
  px: (p: P2) => P2;
  /** Pixels → model. */
  model: (x: number, y: number) => P2;
  /** Pixels per unit. */
  scale: number;
  /** The model's box seen on screen (to cut whole lines and rays). */
  box: { x0: number; x1: number; y0: number; y1: number };
}

/** The points and circles that make the figure's box. */
export function figureBox(pos: Position, drawn: readonly string[], objects: readonly FigObject[]): { x0: number; x1: number; y0: number; y1: number } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const id of drawn) {
    const p = pos.get(id);
    if (p) {
      xs.push(p.x);
      ys.push(p.y);
    }
  }
  for (const o of objects) {
    if ('circle' in o) {
      const { o: c, r } = circleIn(pos, o.circle);
      xs.push(c.x - r, c.x + r);
      ys.push(c.y - r, c.y + r);
    }
  }
  if (xs.length === 0) {
    return { x0: -1, x1: 1, y0: -1, y1: 1 };
  }
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** The height that keeps the figure's shape at this width, within [min, max]. */
export function heightFor(box: { x0: number; x1: number; y0: number; y1: number }, width: number, pad: number, min: number, max: number): number {
  const bw = Math.max(box.x1 - box.x0, 1e-6);
  const bh = Math.max(box.y1 - box.y0, 1e-6);
  return Math.round(Math.min(max, Math.max(min, ((width - 2 * pad) * bh) / bw + 2 * pad)));
}

/** The box fitted in width × height with a margin `pad` for the names, centred, one scale. */
export function fitView(box: { x0: number; x1: number; y0: number; y1: number }, width: number, height: number, pad: number): GeoView {
  const bw = Math.max(box.x1 - box.x0, 1e-6);
  const bh = Math.max(box.y1 - box.y0, 1e-6);
  const scale = Math.max(1e-6, Math.min((width - 2 * pad) / bw, (height - 2 * pad) / bh));
  const ox = (width - bw * scale) / 2 - box.x0 * scale;
  const oy = (height - bh * scale) / 2 + box.y1 * scale;
  const model = (x: number, y: number): P2 => ({ x: (x - ox) / scale, y: (oy - y) / scale });
  const a = model(0, height);
  const b = model(width, 0);
  return {
    width,
    height,
    scale,
    px: p => ({ x: ox + p.x * scale, y: oy - p.y * scale }),
    model,
    box: { x0: a.x, x1: b.x, y0: a.y, y1: b.y },
  };
}

/** The line through P directed by u, cut at the box (a ray: from P only). Null when it misses the box. */
export function clipLine(p: P2, u: P2, box: GeoView['box'], ray = false): [P2, P2] | null {
  let lo = ray ? 0 : -Infinity;
  let hi = Infinity;
  const axes: [number, number, number, number][] = [
    [p.x, u.x, box.x0, box.x1],
    [p.y, u.y, box.y0, box.y1],
  ];
  for (const [s, d, a, b] of axes) {
    if (Math.abs(d) < 1e-12) {
      if (s < a || s > b) {
        return null;
      }
      continue;
    }
    const t1 = (a - s) / d;
    const t2 = (b - s) / d;
    lo = Math.max(lo, Math.min(t1, t2));
    hi = Math.min(hi, Math.max(t1, t2));
  }
  return lo <= hi ? [add(p, mul(lo, u)), add(p, mul(hi, u))] : null;
}

export type Dir = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw';
const DIR_VEC: Record<Dir, P2> = {
  n: { x: 0, y: 1 },
  ne: { x: 0.71, y: 0.71 },
  e: { x: 1, y: 0 },
  se: { x: 0.71, y: -0.71 },
  s: { x: 0, y: -1 },
  sw: { x: -0.71, y: -0.71 },
  w: { x: -1, y: 0 },
  nw: { x: -0.71, y: 0.71 },
};

/**
 * Where a point's name goes (a unit direction in the model, y up): the
 * paper's when given; else away from the points it is joined to (the
 * average of the directions to them, turned back), or away from the
 * figure's centre for a lone point.
 */
export function labelDir(id: string, pos: Position, joined: readonly string[], centre: P2, given?: Dir): P2 {
  if (given) {
    return DIR_VEC[given];
  }
  const p = pos.get(id)!;
  let sx = 0;
  let sy = 0;
  for (const q of joined) {
    const o = pos.get(q);
    if (o && dist(o, p) > 1e-9) {
      const u = unit(vec(p, o));
      sx += u.x;
      sy += u.y;
    }
  }
  const away = Math.hypot(sx, sy) > 0.3 ? { x: -sx, y: -sy } : vec(centre, p);
  return Math.hypot(away.x, away.y) > 1e-9 ? unit(away) : DIR_VEC.ne;
}

/** The points each point is joined to by a segment, a line, a ray or a polygon side. */
export function neighbours(objects: readonly FigObject[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const join = (a: string, b: string) => {
    out.set(a, [...(out.get(a) ?? []), b]);
    out.set(b, [...(out.get(b) ?? []), a]);
  };
  for (const o of objects) {
    if ('segment' in o) {
      join(...o.segment);
    } else if ('line' in o) {
      join(...o.line);
    } else if ('ray' in o) {
      join(...o.ray);
    } else if ('polygon' in o) {
      o.polygon.forEach((a, i) => join(a, o.polygon[(i + 1) % o.polygon.length]!));
    }
  }
  return out;
}

/** The distance in pixels from a tap to a segment [PQ] on screen. */
export function toSegment(m: P2, p: P2, q: P2): number {
  const u = vec(p, q);
  const l2 = u.x * u.x + u.y * u.y;
  if (l2 === 0) {
    return dist(m, p);
  }
  const k = Math.max(0, Math.min(1, ((m.x - p.x) * u.x + (m.y - p.y) * u.y) / l2));
  return dist(m, add(p, mul(k, u)));
}

/** The distance in pixels from a tap to the whole line (PQ) on screen. */
export const toLine = (m: P2, p: P2, q: P2): number => dist(m, foot(m, p, q));
