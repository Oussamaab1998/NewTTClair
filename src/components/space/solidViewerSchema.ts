/**
 * SolidViewer props (pack I, `comp.SolidViewer`; the owner chose mockup A
 * «Papier, puis tourner par crans», docs/content/mockups/solid-viewer-mockups.html,
 * docs/content/PACK_I_PLAN.md (d)):
 * - `solid`: a preset solid with the paper's letters (cube, pavé,
 *   tetrahedron, pyramid), the same as the method block's `solid` argument;
 * - `points`: the points built from it (a midpoint, a centre, k of a
 *   segment, a combination of vectors, a foot, where a line meets a plane),
 *   or points with coordinates; the engine computes every one;
 * - `segments`, `polygons`: what the content adds (a diagonal, a section);
 * - `frame`: the repère (A, →AB, →AD, →AE), for the coordinate staircase;
 * - `pick`: a tap on a vertex writes its letter on his line;
 * - `vectors` and `stairs`: his checked line, drawn after «Vérifier»;
 * - `rounds` (pack I2, the owner's version A of
 *   docs/content/mockups/solid-viewer-round-mockups.html): a cone, a cylinder
 *   or a sphere named by its points, drawn as in the textbook (rounds.ts),
 *   with a section disk and, for a cone, its pattern behind a button.
 */
import { z } from 'zod';

import { solidModel } from './solidView';
import type { SolidSpec, SpacePointDef } from '../../engine/space';

const Num = z.number().refine(Number.isFinite, { message: 'a finite number' });
const Id = z.string().regex(/^[A-Z][A-Za-z0-9_']{0,4}$/);
const Pair = z.tuple([Id, Id]);
const Triple = z.tuple([Id, Id, Id]);
const P3 = z.tuple([Num, Num, Num]);
const Label = z.string().min(1).max(16);
const Names = z.string().regex(/^[A-Z]+$/);

const SolidSchema = z.union([
  z.strictObject({ kind: z.literal('cube'), a: z.number().positive().optional(), names: Names.length(8).optional() }),
  z.strictObject({ kind: z.literal('pave'), a: z.number().positive(), b: z.number().positive(), c: z.number().positive(), names: Names.length(8).optional() }),
  z.strictObject({ kind: z.literal('tetra'), at: z.tuple([P3, P3, P3, P3]), names: Names.length(4).optional(), free: z.boolean().optional() }),
  z.strictObject({ kind: z.literal('pyramid'), a: z.number().positive(), h: z.number().positive(), names: Names.length(5).optional() }),
]);

const base = { id: Id, hidden: z.boolean().optional() };
const PointSchema = z.union([
  z.strictObject({ ...base, at: P3 }),
  z.strictObject({ ...base, free: z.literal(true), at: P3 }),
  z.strictObject({ ...base, mid: Pair }),
  z.strictObject({ ...base, along: Pair, k: Num }),
  z.strictObject({ ...base, centre: z.array(Id).min(2).max(8) }),
  z.strictObject({ ...base, combo: z.strictObject({ from: Id, terms: z.array(z.tuple([Num, Id, Id])).min(1).max(4) }) }),
  z.strictObject({ ...base, foot: z.union([z.strictObject({ of: Id, plane: Triple }), z.strictObject({ of: Id, line: Pair })]) }),
  z.strictObject({ ...base, meet: z.strictObject({ line: Pair, plane: Triple }) }),
]);

const Style = z.enum(['solid', 'dashed', 'thick']).optional();

const Cut = z.strictObject({ centre: Id, rim: Id }).optional();
const RoundSchema = z.union([
  z.strictObject({ kind: z.literal('cone'), apex: Id, centre: Id, rim: Id, cut: Cut, patron: z.boolean().optional() }),
  z.strictObject({ kind: z.literal('cylindre'), centre: Id, top: Id, rim: Id, cut: Cut }),
  z.strictObject({ kind: z.literal('boule'), centre: Id, rim: Id, cut: Cut }),
]);

export const SolidViewerPropsSchema = z
  .strictObject({
    solid: SolidSchema.optional(),
    points: z.array(PointSchema).max(20).default([]),
    segments: z.array(z.strictObject({ segment: Pair, style: Style })).max(16).default([]),
    /** A shaded polygon (a plane cut by the solid, a section), with its name. */
    polygons: z.array(z.strictObject({ polygon: z.array(Id).min(3).max(6), label: Label.optional() })).max(3).default([]),
    /** The repère the coordinates are read in. */
    frame: z.strictObject({ origin: Id, axes: z.tuple([Pair, Pair, Pair]) }).optional(),
    /** A tap on a point writes its letter on his line. */
    pick: z.boolean().default(false),
    /** Starts as the strip at the top of the board (a tap opens it). */
    folded: z.boolean().default(false),
    /** His vectors, drawn after «Vérifier» (`ok` plain, `off` dashed: never colour alone). */
    vectors: z
      .array(z.strictObject({ from: Id, to: Id, tone: z.enum(['ok', 'off']) }))
      .max(6)
      .optional(),
    /** A point's coordinates drawn as a staircase along the frame's three axes (needs `frame`). */
    stairs: z.strictObject({ point: Id, tone: z.enum(['ok', 'off']) }).optional(),
    /** Pack I2: round solids named by their points. */
    rounds: z.array(RoundSchema).max(2).default([]),
  })
  .superRefine((p, ctx) => {
    if (!p.solid && p.points.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['points'], message: 'a solid or points are needed' });
      return;
    }
    let names: readonly string[];
    try {
      names = solidModel(p.solid as SolidSpec | undefined, p.points as unknown as SpacePointDef[]).names;
    } catch (e) {
      ctx.addIssue({ code: 'custom', path: ['points'], message: e instanceof Error ? e.message : 'the solid does not build' });
      return;
    }
    const has = (id: string) => names.includes(id);
    p.segments.forEach((s, i) => s.segment.forEach(id => has(id) || ctx.addIssue({ code: 'custom', path: ['segments', i], message: `no point ${id}` })));
    p.polygons.forEach((s, i) => s.polygon.forEach(id => has(id) || ctx.addIssue({ code: 'custom', path: ['polygons', i], message: `no point ${id}` })));
    if (p.frame) {
      [p.frame.origin, ...p.frame.axes.flat()].forEach(id => has(id) || ctx.addIssue({ code: 'custom', path: ['frame'], message: `no point ${id}` }));
    }
    for (const [i, v] of (p.vectors ?? []).entries()) {
      if (!has(v.from) || !has(v.to) || v.from === v.to) {
        ctx.addIssue({ code: 'custom', path: ['vectors', i], message: `no vector ${v.from}${v.to} on the solid` });
      }
    }
    p.rounds.forEach((r, i) => {
      const ids = [r.centre, r.rim, ...(r.kind === 'cone' ? [r.apex] : r.kind === 'cylindre' ? [r.top] : []), ...(r.cut ? [r.cut.centre, r.cut.rim] : [])];
      ids.forEach(id => has(id) || ctx.addIssue({ code: 'custom', path: ['rounds', i], message: `no point ${id}` }));
    });
    if (p.stairs && (!p.frame || !has(p.stairs.point))) {
      ctx.addIssue({ code: 'custom', path: ['stairs'], message: 'stairs need the frame and a point of the solid' });
    }
  });
export type SolidViewerProps = z.output<typeof SolidViewerPropsSchema>;
