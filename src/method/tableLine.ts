/**
 * A table step on the board (pack B2, `comp.TableBuilder`): the screen gets
 * the board (the engine's table, mockup A checks each row with the same
 * judge) and sends his finished table as one line
 * (src/engine/signTable.ts `encodeTable`), judged here row by row.
 */
import { judgeTable, type TableCode, type TableModel } from '../engine/signTable';
import type { TableBuilderProps } from '../components/algebra/tableSchema';

/** What the screen shows: the props of TableBuilder. */
export type TableBoard = Omit<TableBuilderProps, 'filled'>;

export interface TableSpec {
  board: TableBoard;
}

export type TableJudgementOnBoard =
  | { kind: 'unreadable' }
  | { kind: 'right'; done: boolean }
  /** The first row that is off, and the row's label as the paper writes it (`x`, `x-1`). */
  | { kind: 'wrong'; code: TableCode; label: string };

export function rowLabel(model: TableModel, row: string): string {
  if (row === 'x') {
    return 'x';
  }
  if (model.kind === 'sign') {
    const r = model.rows.find(x => x.id === row);
    return r?.expr ?? r?.label ?? row;
  }
  return model.label;
}

export function judgeTableLine(spec: TableSpec, raw: string): TableJudgementOnBoard {
  const v = judgeTable(spec.board.model, spec.board.typedX, raw);
  switch (v.kind) {
    case 'unreadable':
      return v;
    case 'right':
      return { kind: 'right', done: v.done };
    case 'wrong':
      return { kind: 'wrong', code: v.code, label: rowLabel(spec.board.model, v.row) };
  }
}
