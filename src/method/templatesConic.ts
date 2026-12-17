/**
 * The conic template (pack H4, docs/content/PACK_H_PLAN.md (b) «Conics»):
 * `conic_values`, the elements of a conic on V2's repère lines.
 *
 * - `conic`: its equation in x and y (src/engine/conics.ts computes the kind
 *   and every element; a degenerate or xy equation is refused).
 * - `elements`: the points the question names, placed by the engine on the
 *   figure: `{ F: 'focus', "F'": 'focus2', S: 'vertex', Ω: 'centre' }`. A
 *   value step then judges «F(1 ; 0)» as any repère point (V2).
 * - `equations`: the repère equation steps (V2's `repere_equations`), each
 *   with `is` saying what the engine checks it against: `directrix`,
 *   `directrix2`, `asymptote`, `asymptote2`, `tangent` (at the point `at`,
 *   which must be on the curve) or `curve` (the conic itself, «A ∈ 𝒫» as an
 *   equation of M). The content writes the equation; the engine proves it.
 * - `values`, `claims`, `cards`, `reasons`: as V2's repère templates.
 *
 * The graph is V2's (cards coords…, equation…), built on the figure with
 * the engine's points: the board judges every line exactly as a repère line.
 */
import { conicOf, onConic, tangentAt, type Conic, type Line2 } from '../engine/conics';
import { EngineError } from '../engine/rational';
import { readRepLine, repValue } from '../engine/repere';
import type { PointDef } from '../engine/geo2d';
import type { Graph } from './graph';
import { repScopeOf } from './repLine';
import { registerTemplate, templateOf, type Args, type GraphCtx, type Template } from './templates';
import { REPERE_CARDS } from './templatesRepere';

const ELEMENTS = ['focus', 'focus2', 'vertex', 'centre'] as const;
type Element = (typeof ELEMENTS)[number];
const IS = ['directrix', 'directrix2', 'asymptote', 'asymptote2', 'tangent', 'curve'] as const;
type Is = (typeof IS)[number];

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

function elementAt(k: Conic, e: Element): readonly [number, number] {
  switch (e) {
    case 'focus':
    case 'focus2': {
      const f = k.foci[e === 'focus' ? 0 : 1];
      if (!f || k.kind === 'circle') {
        throw new EngineError(`conic_values: a ${k.kind} has no ${e}`);
      }
      return f;
    }
    case 'vertex':
      if (k.kind !== 'parabola') {
        throw new EngineError(`conic_values: «vertex» is the parabola's (a ${k.kind} has a centre)`);
      }
      return k.centre;
    case 'centre':
      if (k.kind === 'parabola') {
        throw new EngineError('conic_values: a parabola has a vertex, not a centre');
      }
      return k.centre;
  }
}

/** Points of a line a·x + b·y + c = 0: two on it and one off it. */
function probesOf(l: Line2): { on: [number, number][]; off: [number, number][] } {
  const n2 = l.a * l.a + l.b * l.b;
  const p0: [number, number] = [(-l.a * l.c) / n2, (-l.b * l.c) / n2];
  const d: [number, number] = [-l.b, l.a];
  return {
    on: [p0, [p0[0] + d[0], p0[1] + d[1]], [p0[0] - 2.5 * d[0], p0[1] - 2.5 * d[1]]],
    off: [[p0[0] + l.a, p0[1] + l.b], [p0[0] + d[0] - 0.7 * l.a, p0[1] + d[1] - 0.7 * l.b]],
  };
}

/** Does the content's equation (in M(x ; y)) hold exactly at these points and fail at those? */
function equationSays(args: Args, figure: readonly PointDef[], eq: string, free: string, on: readonly [number, number][], off: readonly [number, number][]): boolean {
  const scope = repScopeOf({ ...(args as object), figure, rep: { free } } as never);
  const sides = readRepLine(eq, scope);
  if (!sides || sides.length !== 2) {
    throw new EngineError(`conic_values: the equation ${eq} does not read`);
  }
  const holds = ([x, y]: readonly [number, number]): boolean | null => {
    const a = repValue(sides[0]!, scope, { x, y });
    const b = repValue(sides[1]!, scope, { x, y });
    return typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-7 * (1 + Math.abs(a) + Math.abs(b)) : null;
  };
  return on.every(p => holds(p) === true) && off.every(p => holds(p) === false);
}

function checkEquation(args: Args, figure: readonly PointDef[], k: Conic, s: Record<string, unknown>, n: number): void {
  const what = `conic_values: equation ${n + 1}`;
  const is = s.is as Is | undefined;
  if (is === undefined) {
    return;
  }
  if (!IS.includes(is)) {
    throw new EngineError(`${what}: is must be one of ${IS.join(', ')}`);
  }
  if (typeof s.equation !== 'string') {
    throw new EngineError(`${what}: the equation must be a text`);
  }
  const free = typeof s.free === 'string' ? s.free : 'M';
  let line: Line2 | undefined;
  if (is === 'directrix' || is === 'directrix2') {
    line = k.directrices[is === 'directrix' ? 0 : 1];
  } else if (is === 'asymptote' || is === 'asymptote2') {
    line = k.asymptotes?.[is === 'asymptote' ? 0 : 1];
  } else if (is === 'tangent') {
    const p = figure.find(d => d.id === s.at);
    if (!p || !('at' in p) || !p.at) {
      throw new EngineError(`${what}: a tangent needs \`at\`, a point of the figure with coordinates`);
    }
    line = tangentAt(k, p.at[0], p.at[1]);
  } else {
    // The curve: points of it hold, points off it do not.
    const on: [number, number][] = [0.3, 1.1, 2.4, 4].map(t => pointOnConic(k, t));
    const [cx, cy] = k.centre;
    const off: [number, number][] = [
      [cx + 0.37, cy + 0.21],
      [cx - 3.3, cy + 2.9],
    ].filter(([x, y]) => !onConic(k, x!, y!, 1e-6)) as [number, number][];
    if (!equationSays(args, figure, s.equation, free, on, off)) {
      throw new EngineError(`${what}: ${s.equation} is not the curve's equation`);
    }
    return;
  }
  if (!line) {
    throw new EngineError(`${what}: a ${k.kind} has no ${is}`);
  }
  const p = probesOf(line);
  if (!equationSays(args, figure, s.equation, free, p.on, p.off)) {
    throw new EngineError(`${what}: ${s.equation} is not the ${is} the engine finds`);
  }
}

/** A point of the conic for a parameter t (to test the curve's equation). */
function pointOnConic(k: Conic, t: number): [number, number] {
  const [cx, cy] = k.centre;
  const swap = (u: number, v: number): [number, number] => (k.axis === 'x' ? [cx + u, cy + v] : [cx + v, cy + u]);
  if (k.kind === 'parabola') {
    return swap((k.opens! * t * t) / (2 * k.p!), t);
  }
  if (k.kind === 'hyperbola') {
    return swap(k.a! * Math.cosh(t), k.b! * Math.sinh(t));
  }
  return swap(k.a! * Math.cos(t), k.b! * Math.sin(t));
}

function buildConic(args: Args, ctx: GraphCtx): Graph {
  if (typeof args.conic !== 'string') {
    throw new EngineError('conic_values: conic must be its equation, «y^2 = 4x»');
  }
  const k = conicOf(args.conic);
  const figure = (Array.isArray(args.figure) ? args.figure : []) as PointDef[];
  const added: PointDef[] = [];
  if (args.elements !== undefined) {
    if (!isRecord(args.elements)) {
      throw new EngineError("conic_values: elements must be { F: 'focus', S: 'vertex', … }");
    }
    for (const [id, e] of Object.entries(args.elements)) {
      if (!ELEMENTS.includes(e as Element)) {
        throw new EngineError(`conic_values: ${id} must be one of ${ELEMENTS.join(', ')}`);
      }
      if (figure.some(d => d.id === id)) {
        throw new EngineError(`conic_values: ${id} is placed by the engine; leave it out of the figure`);
      }
      const [x, y] = elementAt(k, e as Element);
      added.push({ id, at: [x, y] } as PointDef);
    }
  }
  for (const d of figure) {
    if ('at' in d && d.at && d.id !== undefined && args.onCurve !== undefined && Array.isArray(args.onCurve) && args.onCurve.includes(d.id) && !onConic(k, d.at[0], d.at[1], 1e-7)) {
      throw new EngineError(`conic_values: ${d.id} is not on the curve`);
    }
  }
  const all = [...figure, ...added];
  if (all.length === 0) {
    throw new EngineError('conic_values: the figure needs a point (or an element)');
  }
  const equations = Array.isArray(args.equations) ? (args.equations as Record<string, unknown>[]) : [];
  equations.forEach((s, n) => checkEquation(args, all, k, s, n));
  const repArgs: Args = {
    ...Object.fromEntries(Object.entries(args).filter(([key]) => !['conic', 'elements', 'onCurve'].includes(key))),
    figure: all,
    ...(equations.length > 0 && { equations: equations.map(s => Object.fromEntries(Object.entries(s).filter(([key]) => key !== 'is' && key !== 'at'))) }),
  };
  const inner = templateOf(equations.length > 0 ? 'repere_equations' : 'repere_values');
  if (!inner) {
    throw new EngineError('conic_values: the repère templates are not loaded');
  }
  return inner.build(repArgs, ctx);
}

const CACHE = new Map<string, Graph>();

registerTemplate({
  id: 'conic_values',
  cardKeys: REPERE_CARDS,
  build(args, ctx) {
    const key = JSON.stringify(args);
    let g = CACHE.get(key);
    if (!g) {
      g = buildConic(args, ctx);
      CACHE.set(key, g);
    }
    return g;
  },
} satisfies Template);

export const CONIC_TEMPLATE_IDS = ['conic_values'] as const;
