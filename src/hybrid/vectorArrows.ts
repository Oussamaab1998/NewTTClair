/**
 * Pack V1 (mockup A «Flèche sur le pad»): the arrows the pinned figure draws
 * after «Vérifier» on a vector step (and, pack V2, on a repère step: with
 * the figure's grid, each arrow gets its staircase; pack H, on a step about
 * maps: each point to the image he wrote). Pure: his last typed line on the step
 * (the card's exchanges, or the solo sheet's), judged again by
 * `vectorArrowsOf` with his right lines before it. Nothing is drawn while he
 * types: only a line he sent has arrows.
 */
import type { ComponentSpec, JsonObject } from '../components/contract';
import type { Graph } from '../method/graph';
import { vectorArrowsOf, type VecArrow } from '../method/vectorLine';
import { repArrowsOf } from '../method/repLine';
import { trArrowsOf } from '../method/transformLine';
import { spaceArrowsOf } from '../method/spaceLine';

/** An exchange as the board keeps it: his content and why the board answered. */
export interface SentLine {
  his: readonly { kind: string; raw?: string }[];
  reason: string;
}

/** Reasons of a line the board counted as right (credited, or right on the way). */
const RIGHT = new Set(['credit', 'line_note', 'solo_credit', 'solo_note']);

const typed = (x: SentLine): string | null => {
  const c = x.his.find(h => h.kind === 'typed' && typeof h.raw === 'string');
  return c?.raw ?? null;
};

/** The arrows of his last line on a vector step (null: no vector step, or no line sent yet). */
export function boardVectorArrows(
  graph: Graph | undefined,
  cardKey: string | null,
  exchanges: readonly SentLine[],
): VecArrow[] | null {
  if (!graph || cardKey === null) {
    return null;
  }
  const node = graph.nodes.find(
    n =>
      n.main &&
      (n.vector || n.expr?.geo?.rep || n.geoClaim?.tr || n.expr?.space) &&
      n.planCard === cardKey,
  );
  if (
    !node?.vector &&
    !node?.expr?.geo?.rep &&
    !node?.geoClaim?.tr &&
    !node?.expr?.space
  ) {
    return null;
  }
  const lines = exchanges
    .map(x => ({ raw: typed(x), right: RIGHT.has(x.reason) }))
    .filter((x): x is { raw: string; right: boolean } => x.raw !== null);
  const last = lines[lines.length - 1];
  if (!last) {
    return null;
  }
  const before = lines
    .slice(0, -1)
    .filter(x => x.right)
    .map(x => x.raw);
  try {
    // Pack V2: a repère step draws its vectors with their staircase on the grid.
    // Pack H: a step about maps draws each point's arrow to the image he wrote.
    const tr = node.geoClaim?.tr;
    // Pack I: a space step draws his vectors on the solid, and a point's coordinates as a staircase.
    const arrows = node.vector
      ? vectorArrowsOf(node.vector, before, last.raw)
      : node.expr?.space
      ? spaceArrowsOf(node.expr, before, last.raw)
      : tr
      ? trArrowsOf({ ...node.geoClaim!, tr }, last.raw)
      : repArrowsOf(node.expr!, before, last.raw);
    return arrows && arrows.length > 0 ? arrows : null;
  } catch {
    return null;
  }
}

/** The pinned figure with his arrows (the same spec when there are none). */
export function withArrows(
  spec: ComponentSpec,
  arrows: readonly VecArrow[] | null,
): ComponentSpec {
  if (!arrows) {
    return spec;
  }
  if (spec.component === 'SolidViewer') {
    // Pack I: the solid's own vertices are not in `points` (the viewer drops a
    // vector it cannot draw); a point's coordinates go to `stairs`.
    const st = arrows.find(a => (a as { stairs?: true }).stairs === true);
    const vs = arrows
      .filter(a => (a as { stairs?: true }).stairs !== true)
      .map(a => ({ from: a.from, to: a.to, tone: a.tone }))
      .slice(0, 6);
    return {
      ...spec,
      props: {
        ...spec.props,
        ...(vs.length > 0 && { vectors: vs }),
        ...(st &&
          (spec.props as { frame?: unknown }).frame !== undefined && {
            stairs: { point: st.to, tone: st.tone },
          }),
      } as unknown as JsonObject,
    };
  }
  // Pack V2: an arrow to a point the figure does not draw (the point he
  // looks for, hidden on this question) is left out.
  const pts = (spec.props as { points?: unknown }).points;
  const ids = Array.isArray(pts)
    ? new Set(pts.map(p => (p as { id?: unknown }).id))
    : null;
  const drawn = ids
    ? arrows.filter(a => ids.has(a.from) && ids.has(a.to))
    : arrows;
  if (drawn.length === 0) {
    return spec;
  }
  return {
    ...spec,
    props: {
      ...spec.props,
      vectors: drawn.map(a => ({ ...a })),
    } as unknown as JsonObject,
  };
}
