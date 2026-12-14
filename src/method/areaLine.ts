/**
 * An area step on the board (`comp.AreaUnderCurve`, pack D): the figure the
 * screen shows and the region the engine expects. His region arrives as one
 * line (src/engine/area.ts `encodeRegion`: `haut=P; bas=D; x=0..2`) and is
 * judged here by its borders, never by value. The screen gets the board
 * only (`AreaBoard`), never the target.
 */
import { decodeRegion, judgeRegion, type AreaRegion, type AreaWhy } from '../engine/area';
import type { AreaUnderCurveProps } from '../components/analysis/areaSchema';

/** What the screen draws (its props with no target): the figure, the mode, the unit. */
export type AreaBoard = Omit<AreaUnderCurveProps, 'target' | 'region'>;

export interface AreaSpec {
  board: AreaBoard;
  target: AreaRegion;
}

export type AreaCode = 'area_swapped' | 'area_top' | 'area_bottom' | 'area_bounds' | 'area_open';

export type AreaJudgement =
  | { kind: 'unreadable' }
  | { kind: 'right' }
  /** What is off, and the border or the lines to look at again (`label`: as the paper names them; empty for an open part). */
  | { kind: 'wrong'; code: AreaCode; label: string };

const CODE: Record<AreaWhy, AreaCode> = {
  swapped: 'area_swapped',
  top: 'area_top',
  bottom: 'area_bottom',
  bounds: 'area_bounds',
  open: 'area_open',
};

/** A border's name as the paper writes it (the axis: `y = 0`). */
function borderLabel(board: AreaBoard, id: string): string {
  return board.curves.find(c => c.id === id)?.label ?? (id === 'axe' ? 'y = 0' : id);
}

function cutLabel(board: AreaBoard, id: string): string {
  return `x = ${board.cuts.find(c => c.id === id)?.label ?? id}`;
}

export function judgeAreaLine(spec: AreaSpec, raw: string): AreaJudgement {
  const got = decodeRegion(raw);
  if (!got) {
    return { kind: 'unreadable' };
  }
  const v = judgeRegion(spec.target, got);
  if (v.ok) {
    return { kind: 'right' };
  }
  const b = spec.board;
  const label =
    v.why === 'open'
      ? ''
      : v.why === 'bottom'
      ? borderLabel(b, got.bottom)
      : v.why === 'bounds'
      ? `${cutLabel(b, got.from)}, ${cutLabel(b, got.to)}`
      : borderLabel(b, got.top);
  return { kind: 'wrong', code: CODE[v.why], label };
}
