/**
 * Pack D, the region of an area (`comp.AreaUnderCurve`; the owner chose
 * mockup A «Les quatre bords», with B's tap-to-hatch as a mode,
 * docs/content/mockups/area-under-curve-mockups.html).
 *
 * - `regionOf` reads a `region` argument: the figure (curves, the axis, the
 *   vertical lines), the region asked (`top`, `bottom`, `from`, `to`) and
 *   the unit. Every fact is checked by src/engine when the graph is built:
 *   the top is above the bottom on [from, to] (and not the same curve), the
 *   lines are on the figure, the screen accepts the board, and in `hatch`
 *   mode a tap in the middle of the region finds that region. A content
 *   mistake throws; the screen gets the board, never the target.
 * - `int_value` takes `region` as its first card (`region`): he closes the
 *   region, then computes it (templatesIntegral.ts checks that the integrand
 *   is top − bottom and the bounds are the region's).
 * - `area_region` (cards `look`, `region1` … `region3`, `conclude`): the
 *   region alone, for «hachurer» questions (one card per region).
 */
import { aboveOn, AXIS_ID, regionAt, type AreaBorder, type AreaRegion } from '../engine/area';
import { fnOf } from '../engine/curve';
import { EngineError } from '../engine/rational';
import { AreaUnderCurvePropsSchema } from '../components/analysis/areaSchema';
import type { AreaBoard, AreaSpec } from './areaLine';
import type { Graph, GraphNode } from './graph';
import { astOf, cachedTemplate, constantsOf, pointOf, pointText, usedCards, type Constants } from './packCArgs';
import { registerTemplate, type Args } from './templates';
import { graphOf } from './templatesFunction';

const rec = (v: unknown, what: string): Record<string, unknown> => {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) {
    throw new EngineError(`${what} must be an object`);
  }
  return v as Record<string, unknown>;
};

const pair = (v: unknown, what: string): [number, number] => {
  if (!Array.isArray(v) || v.length !== 2 || !v.every(n => typeof n === 'number' && Number.isFinite(n)) || v[0] >= v[1]) {
    throw new EngineError(`${what} must be [a, b] with a < b`);
  }
  return [v[0], v[1]];
};

/** A region read and checked: its spec for the board, and its two borders and bounds for the engine. */
export interface CheckedRegion {
  spec: AreaSpec;
  top: (x: number) => number;
  bottom: (x: number) => number;
  /** The bounds, left to right. */
  a: number;
  b: number;
}

/**
 * The `region` argument:
 * `{ mode?, window: {x, y}, curves: [{id, label?, expr, print?, on?}], axis?,
 *    cuts: [0, 2, "pi/2", {at, label?, id?}], top, bottom, from, to, unit?: {x, y} }`.
 */
export function regionOf(raw: unknown, constants: Constants, what: string): CheckedRegion {
  const o = rec(raw, what);
  const w = rec(o.window, `${what} window`);
  const window = { x: pair(w.x, `${what} window.x`), y: pair(w.y, `${what} window.y`) };
  const mode = o.mode === 'hatch' ? 'hatch' : 'borders';
  if (o.mode !== undefined && o.mode !== 'hatch' && o.mode !== 'borders') {
    throw new EngineError(`${what} mode must be borders or hatch`);
  }
  if (!Array.isArray(o.curves) || o.curves.length === 0) {
    throw new EngineError(`${what} curves must be a list`);
  }
  const borders: (AreaBorder & { from: number; to: number })[] = [];
  const curves = (o.curves as unknown[]).map((rawCurve, i) => {
    const c = rec(rawCurve, `${what} curves[${i}]`);
    const id = String(c.id);
    const expr = String(c.expr);
    const f = fnOf(astOf(expr, `${what} curves[${i}].expr`));
    const on = c.on === undefined ? null : pair(c.on, `${what} curves[${i}].on`);
    borders.push({ id, f: x => (on && (x < on[0] || x > on[1]) ? Number.NaN : f(x)), from: on?.[0] ?? -Infinity, to: on?.[1] ?? Infinity });
    return {
      id,
      label: typeof c.label === 'string' ? c.label : id,
      fn: `expr:${expr}` as const,
      ...(typeof c.print === 'string' && { print: c.print }),
      ...(on && { from: on[0], to: on[1] }),
    };
  });
  const axis = o.axis !== false;
  if (axis) {
    borders.push({ id: AXIS_ID, f: () => 0, from: -Infinity, to: Infinity });
  }
  if (!Array.isArray(o.cuts)) {
    throw new EngineError(`${what} cuts must be a list`);
  }
  const cuts = (o.cuts as unknown[]).map((c, i) => {
    const one = typeof c === 'object' && c !== null ? rec(c, `${what} cuts[${i}]`) : { at: c };
    const x = pointOf(one.at, constants, `${what} cuts[${i}]`);
    const label = typeof one.label === 'string' ? one.label : pointText(one.at);
    return { id: typeof one.id === 'string' ? one.id : label, label, x };
  });
  /** A vertical line named by its id, or by its value. */
  const cutOf = (v: unknown, key: string) => {
    const byId = cuts.find(c => c.id === v);
    if (byId) {
      return byId;
    }
    const x = pointOf(v, constants, `${what} ${key}`);
    const byValue = cuts.find(c => Math.abs(c.x - x) <= 1e-12 * Math.max(1, Math.abs(x)));
    if (!byValue) {
      throw new EngineError(`${what} ${key}: no vertical line x = ${String(v)} on the figure`);
    }
    return byValue;
  };
  const from = cutOf(o.from, 'from');
  const to = cutOf(o.to, 'to');
  const top = borders.find(b => b.id === o.top);
  const bottom = borders.find(b => b.id === o.bottom);
  if (!top || !bottom) {
    throw new EngineError(`${what}: top and bottom must be curves of the figure or ${AXIS_ID}`);
  }
  const [a, b] = from.x < to.x ? [from.x, to.x] : [to.x, from.x];
  // The engine's fact: the top is above the bottom on the whole segment.
  const above = aboveOn(top.f, bottom.f, a, b);
  if (!above.ok) {
    throw new EngineError(
      above.why === 'below'
        ? `${what}: ${top.id} is below ${bottom.id} at x = ${above.x}`
        : above.why === 'undefined'
        ? `${what}: a border is not defined at x = ${above.x}`
        : `${what}: ${top.id} and ${bottom.id} close no region on [${a}, ${b}]`,
    );
  }
  const target: AreaRegion = { top: top.id, bottom: bottom.id, from: from.id, to: to.id };
  const unit = o.unit === undefined ? undefined : rec(o.unit, `${what} unit`);
  const board: AreaBoard = {
    mode,
    window,
    curves,
    axis,
    cuts,
    ...(unit && { unit: { x: Number(unit.x), y: Number(unit.y ?? unit.x) } }),
  };
  // The screen validates the same props: a board it would refuse is refused here.
  const ok = AreaUnderCurvePropsSchema.safeParse({ ...board, target });
  if (!ok.success) {
    throw new EngineError(`${what}: the screen refuses this figure (${ok.error.issues[0]?.message ?? ''})`);
  }
  if (mode === 'hatch') {
    // A tap in the middle of the region finds it (no other border inside).
    const mx = (a + b) / 2;
    const my = (top.f(mx) + bottom.f(mx)) / 2;
    const found = regionAt(borders, cuts, mx, my);
    const same =
      found.top === target.top &&
      found.bottom === target.bottom &&
      new Set([found.from, found.to, target.from, target.to]).size === 2;
    if (!same) {
      throw new EngineError(`${what}: a tap inside the region finds another part (${JSON.stringify(found)})`);
    }
  }
  return { spec: { board, target }, top: top.f, bottom: bottom.f, a, b };
}

export function regionNode(id: string, card: string, region: CheckedRegion): GraphNode {
  const { board, target } = region.spec;
  const name = (bid: string) => board.curves.find(c => c.id === bid)?.label ?? 'y = 0';
  return {
    id,
    planCard: card,
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: `${name(target.top)}, ${name(target.bottom)}`,
    nameKey: 'integralNode.region',
    area: region.spec,
  };
}

// ---------------------------------------------------------------------------
// area_region: the region alone (a «hachurer» question).

const REGION_CARDS = ['region1', 'region2', 'region3'];
export const AREA_REGION_CARDS = ['look', ...REGION_CARDS, 'conclude'] as const;

function buildRegion(args: Args): Graph {
  const constants = constantsOf(args);
  const list = Array.isArray(args.regions) ? (args.regions as unknown[]) : args.region !== undefined ? [args.region] : [];
  if (list.length === 0 || list.length > REGION_CARDS.length) {
    throw new EngineError(`area_region needs region, or regions (1 to ${REGION_CARDS.length})`);
  }
  const nodes = list.map((r, i) => {
    const card = REGION_CARDS[i]!;
    return regionNode(card, card, regionOf(r, constants, `area_region ${card}`));
  });
  return graphOf('area_region', usedCards(AREA_REGION_CARDS, nodes, ['look', 'conclude']), nodes);
}

export const AREA_TEMPLATE_IDS = ['area_region'] as const;

registerTemplate(cachedTemplate('area_region', AREA_REGION_CARDS, buildRegion, () => []));
