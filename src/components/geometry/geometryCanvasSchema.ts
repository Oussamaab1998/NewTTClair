/**
 * GeometryCanvas props (pack G1, `comp.GeometryCanvas`; the owner chose
 * mockup A «Figure épinglée», docs/content/mockups/geometry-canvas-mockups.html,
 * docs/content/PACK_G_PLAN.md (c) G1.6):
 * - `points`: the figure as a list of points (src/engine/geo2d.ts
 *   `PointDef`), the same list as the method block's `figure` argument;
 *   the engine computes every coordinate;
 * - `objects` and `marks`: what is drawn. Every mark is a claim the engine
 *   checks in the 6 positions: a right angle, equal ticks or parallel
 *   arrows that are not true make the props invalid (the neutral fallback);
 * - `place` (placing points on objects): the target of each point is the
 *   model's hidden point of the same id, computed by the engine, never
 *   written as a number; `check` (task mode) lets the canvas judge, else
 *   the board judges the line it sends;
 * - `steps`: construction steps shown one by one;
 * - `pick`: a tap on a point or a segment writes its name on his line.
 */
import { z } from 'zod';

import { conicOf } from '../../engine/conics';
import { figureIssues, type FigObject, type Mark, type PointDef } from '../../engine/geo2d';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
/** A point's name: A, B', O1, M_2 (geo2d's rule). */
const Id = z.string().regex(/^[A-Za-z][A-Za-z0-9_']{0,5}$/);
const Pair = z.tuple([Id, Id]);
const Triple = z.tuple([Id, Id, Id]);
const Label = z.string().min(1).max(16);

const CircleRef = z.union([
  z.strictObject({ centre: Id, through: Id }),
  z.strictObject({ centre: Id, radius: z.number().positive() }),
]);
export const CarrierSchema = z.union([
  z.strictObject({ segment: Pair }),
  z.strictObject({ line: Pair }),
  z.strictObject({ circle: CircleRef }),
]);

const base = { id: Id, hidden: z.boolean().optional() };
export const PointDefSchema = z.union([
  z.strictObject({ ...base, at: z.tuple([Num, Num]) }),
  z.strictObject({ ...base, free: z.literal(true), at: z.tuple([Num, Num]).optional() }),
  z.strictObject({ ...base, mid: Pair }),
  z.strictObject({ ...base, inter: z.tuple([Pair, Pair]) }),
  z.strictObject({ ...base, along: Pair, k: Num }),
  z.strictObject({ ...base, parallel: z.strictObject({ through: Id, to: Pair }), meets: Pair }),
  z.strictObject({ ...base, perpendicular: z.strictObject({ through: Id, to: Pair }), meets: Pair }),
  z.strictObject({ ...base, foot: z.strictObject({ of: Id, on: Pair }) }),
  z.strictObject({ ...base, translate: z.strictObject({ of: Id, by: Pair }) }),
  z.strictObject({ ...base, rotate: z.strictObject({ of: Id, about: Id, deg: Num, scale: Num.optional() }) }),
  z.strictObject({ ...base, polar: z.strictObject({ centre: Id, r: z.number().positive(), deg: Num }) }),
  z.strictObject({ ...base, second: z.strictObject({ from: Id, toward: Id, centre: Id }) }),
  z.strictObject({ ...base, centroid: z.array(Id).min(2).max(6) }),
  z.strictObject({ ...base, on: CarrierSchema, t: Num }),
  z.strictObject({ ...base, cut: z.strictObject({ line: Pair, circle: CircleRef }), pick: z.enum(['first', 'second']) }),
  z.strictObject({ ...base, circles: z.tuple([CircleRef, CircleRef]), side: z.enum(['left', 'right']) }),
  z.strictObject({ ...base, normal: z.strictObject({ through: Id, to: Pair }) }),
  z.strictObject({ ...base, bisect: Triple }),
]);

const Style = z.enum(['solid', 'dashed', 'thick', 'thin']).optional();
/** An object may carry an id, so a construction step can show it. */
const oid = { id: z.string().min(1).max(16).optional() };
export const ObjectSchema = z.union([
  z.strictObject({ ...oid, segment: Pair, style: Style }),
  z.strictObject({ ...oid, line: Pair, style: Style }),
  z.strictObject({ ...oid, ray: Pair, style: Style }),
  z.strictObject({ ...oid, circle: CircleRef, style: Style, label: Label.optional() }),
  z.strictObject({ ...oid, polygon: z.array(Id).min(3).max(8), fill: z.boolean().optional(), style: Style }),
]);

export const MarkSchema = z.union([
  z.strictObject({ right: Triple }),
  z.strictObject({ ticks: z.array(Pair).min(1).max(4), n: z.number().int().min(1).max(3) }),
  z.strictObject({ arrows: z.array(Pair).min(1).max(4), n: z.number().int().min(1).max(2) }),
  z.strictObject({ arc: z.array(Triple).min(1).max(4), n: z.number().int().min(1).max(3), label: Label.optional() }),
  z.strictObject({ text: Label, at: z.union([Pair, Id]) }),
]);

/** Where a point's name sits around it. */
export const DIRS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const;

export const GeometryCanvasPropsSchema = z
  .strictObject({
    points: z.array(PointDefSchema).min(1).max(24),
    objects: z.array(ObjectSchema).max(24).default([]),
    marks: z.array(MarkSchema).max(16).default([]),
    /** A name's place around its point when the automatic one is not the paper's. */
    labels: z.record(Id, z.enum(DIRS)).optional(),
    /** Points to place on objects, one after the other. */
    place: z
      .array(
        z.strictObject({
          /** A hidden point of `points`: the engine's target. */
          id: Id,
          label: Label.optional(),
          on: CarrierSchema,
          /** The snap: 1/n of a segment or a line (default 12), 360/n degrees on a circle (default 24). */
          n: z.number().int().min(2).max(36).optional(),
        }),
      )
      .max(4)
      .optional(),
    /** Task mode: the canvas judges the placement with the engine's targets. */
    check: z.boolean().default(false),
    /** Construction steps (French, as the copy writes them), shown one by one; `show`: the objects and points it draws. */
    steps: z
      .array(z.strictObject({ text: z.string().min(1).max(160), show: z.array(z.string().min(1).max(16)).min(1).max(8) }))
      .max(8)
      .optional(),
    /** A tap on a point or a segment writes its name on his line. */
    pick: z.boolean().default(false),
    /** Starts as the strip at the top of the board (a tap opens it). */
    folded: z.boolean().default(false),
    /** A placement to start from or to show (`P[BD]4/12`). */
    placed: z.string().max(200).optional(),
    /**
     * Pack V1 (mockup A «Flèche sur le pad»): the vectors of his last line,
     * drawn after «Vérifier» (src/method/vectorLine.ts `vectorArrowsOf`):
     * `ok` plain, `off` dashed (the side that does not match: never colour
     * alone). Never drawn while he types.
     */
    vectors: z
      .array(z.strictObject({ from: Id, to: Id, tone: z.enum(['ok', 'off']) }))
      .max(6)
      .optional(),
    /**
     * Pack V2 (mockup A): a repère, the unit grid from x[0] to x[1] and
     * y[0] to y[1] with its axes through (0 ; 0); the figure's coordinates
     * are the grid's. Each vector is then drawn with its staircase «+4 →,
     * +2 ↑» (its components along the grid).
     */
    grid: z
      .strictObject({
        x: z.tuple([z.number().int().min(-20).max(20), z.number().int().min(-20).max(20)]),
        y: z.tuple([z.number().int().min(-20).max(20), z.number().int().min(-20).max(20)]),
      })
      .refine(g => g.x[0] < 0 && g.x[1] > 0 && g.y[0] < 0 && g.y[1] > 0, 'the grid must contain the origin')
      .optional(),
    /** Pack H4 (mockup panel 5): a conic drawn on the grid from its equation (src/engine/conics.ts). */
    conic: z.strictObject({ equation: z.string().min(3).max(80), label: Label.optional() }).optional(),
  })
  .superRefine((p, ctx) => {
    const defs = p.points as unknown as PointDef[];
    for (const issue of figureIssues(defs, p.objects as unknown as FigObject[], p.marks as unknown as Mark[])) {
      ctx.addIssue({ code: 'custom', path: ['points'], message: issue });
    }
    const byId = new Map(p.points.map(d => [d.id, d]));
    for (const [i, x] of (p.place ?? []).entries()) {
      const d = byId.get(x.id);
      // Task mode judges with the model's hidden point; on the board the target is not in the props at all.
      if (p.check ? !d || d.hidden !== true : d !== undefined && d.hidden !== true) {
        ctx.addIssue({ code: 'custom', path: ['place', i], message: `${x.id} must be a hidden point of the figure` });
      }
      const c = x.on;
      const refs = 'segment' in c ? c.segment : 'line' in c ? c.line : 'through' in c.circle ? [c.circle.centre, c.circle.through] : [c.circle.centre];
      for (const r of refs) {
        if (!byId.has(r)) {
          ctx.addIssue({ code: 'custom', path: ['place', i], message: `no point ${r} for ${x.id}` });
        }
      }
    }
    if (p.conic) {
      if (!p.grid) {
        ctx.addIssue({ code: 'custom', path: ['conic'], message: 'a conic is drawn on a grid' });
      }
      try {
        conicOf(p.conic.equation);
      } catch (e) {
        ctx.addIssue({ code: 'custom', path: ['conic'], message: e instanceof Error ? e.message : 'the conic does not read' });
      }
    }
    for (const [i, v] of (p.vectors ?? []).entries()) {
      if (!byId.has(v.from) || !byId.has(v.to) || v.from === v.to) {
        ctx.addIssue({ code: 'custom', path: ['vectors', i], message: `no vector ${v.from}${v.to} on the figure` });
      }
    }
    const shown = new Set([...p.objects.flatMap(o => (o.id ? [o.id] : [])), ...p.points.map(d => d.id)]);
    for (const [i, s] of (p.steps ?? []).entries()) {
      for (const id of s.show) {
        if (!shown.has(id)) {
          ctx.addIssue({ code: 'custom', path: ['steps', i], message: `no object or point ${id}` });
        }
      }
    }
  });
export type GeometryCanvasProps = z.output<typeof GeometryCanvasPropsSchema>;
