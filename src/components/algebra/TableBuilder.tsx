/**
 * A sign, variation or values table, built one row at a time (pack B2,
 * `comp.TableBuilder`; the owner chose mockup A «Ligne par ligne»,
 * docs/content/mockups/table-builder-mockups.html).
 *
 * The row of x first (typed, in order: + adds the value on the small pad, a
 * tap on a value takes it back), unless the paper prints it; then each row:
 * a tap cycles a cell (between two values: + → − → empty; under a value:
 * 0 → ‖ → empty; an arrow: ↗ → ↘ → empty), a value cell is typed on the
 * pad. «Vérifier la ligne» checks the open row with the engine's judge
 * (src/engine/signTable.ts `judgeTable`): a right row locks and the next one
 * opens; a wrong one marks its cells (a solid border and a ✗, never colour
 * alone) and says what to look at, never the right cell. When the last row
 * is right, the whole table is sent as one line (`submitted { table }`),
 * judged again by the board (src/method/tableLine.ts).
 *
 * Nothing is computed while a finger moves. Readonly and replay draw a
 * recorded table (`filled`, or the snapshot) with no touch and no event;
 * `reveal` (or `showSolution`) draws the engine's table.
 */
import React, { useImperativeHandle, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import {
  BAR,
  decodeTable,
  encodeTable,
  judgeTable,
  rowOrder,
  tableAnswer,
  type FilledTable,
  type TableCode,
  type TableModel,
} from '../../engine/signTable';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import type { TableBuilderProps } from './tableSchema';
import { theme } from '../../theme';

// The variable's name on the first row: math, not a word.
const X_ROW = 'x';

const SnapshotSchema = z.object({
  xs: z.array(z.string()),
  rows: z.record(z.string(), z.array(z.string())),
  active: z.number().int().min(0),
});
type Snapshot = z.infer<typeof SnapshotSchema>;

const UP = '↗';
const DOWN = '↘';
const MINUS = '−';
const WRONG = '✗';
const RIGHT = '✓';
/** The small pad of a typed value (mockup A). */
const PAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', MINUS, '/', '√', ','] as const;

/** A number or an expression as shown: −1/2, √3, x² − 1. */
export function shown(text: string): string {
  return text
    .replace(/sqrt\(([^()]*)\)/g, '√$1')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/\*/g, '')
    .replace(/-/g, MINUS)
    .replace(/\\infty/g, '∞')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/[{}\\]/g, '');
}

/** A typed value in the parser's spelling. */
const parsed = (text: string): string =>
  text.replace(new RegExp(MINUS, 'g'), '-').replace(/√(\d+)/g, 'sqrt($1)');

/** The label of a row (its expression when the paper's label is LaTeX). */
function labelOf(model: TableModel, id: string): string {
  if (id === 'x') {
    return 'x';
  }
  if (model.kind === 'sign') {
    const r = model.rows.find(x => x.id === id);
    if (!r) {
      return id;
    }
    return shown(/\\/.test(r.label) && r.expr ? r.expr : r.label);
  }
  return shown(model.label);
}

type CellKind = 'sign' | 'mark' | 'arrow' | 'typed';

/** The kind of each cell of a row (n values of x). */
function cellKinds(model: TableModel): CellKind[] {
  const n = model.points.length;
  if (model.kind === 'values') {
    return Array.from({ length: n }, () => 'typed');
  }
  const out: CellKind[] = [];
  for (let i = 0; i <= n; i++) {
    out.push(model.kind === 'sign' ? 'sign' : 'arrow');
    if (i < n) {
      out.push(model.kind === 'sign' ? 'mark' : model.values[i] ? 'typed' : 'mark');
    }
  }
  return out;
}

const CYCLES: Record<Exclude<CellKind, 'typed'>, readonly string[]> = {
  sign: ['', '+', '-'],
  mark: ['', '0', BAR],
  arrow: ['', UP, DOWN],
};

const cellText = (v: string): string => (v === '-' ? MINUS : v);

export function TableBuilder(p: ViewProps<TableBuilderProps>) {
  const { t } = useTranslation();
  const { model, typedX } = p.props;
  const emit = useEmit('TableBuilder', p);
  const order = useMemo(() => rowOrder(model, typedX), [model, typedX]);
  const kinds = useMemo(() => cellKinds(model), [model]);
  const answer = useMemo(() => tableAnswer(model), [model]);

  const initial = useMemo<Snapshot>(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    if (s.success) {
      return s.data;
    }
    const raw = p.props.filled;
    const d: FilledTable | null = raw ? decodeTable(raw) : null;
    if (d) {
      return { xs: d.xs, rows: d.rows, active: order.length };
    }
    return { xs: typedX ? [] : answer.xs, rows: {}, active: 0 };
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [xs, setXs] = useState<string[]>(initial.xs);
  const [rows, setRows] = useState<Record<string, string[]>>(initial.rows);
  const [active, setActive] = useState(initial.active);
  const [typing, setTyping] = useState('');
  /** The typed cell he is filling (row id, index). */
  const [focus, setFocus] = useState<{ row: string; index: number } | null>(null);
  const [wrong, setWrong] = useState<{ row: string; code: TableCode; cells: number[] } | null>(null);
  const [attempts, setAttempts] = useState(0);

  const solution = p.showSolution === true || (p.mode !== 'interactive' && p.props.reveal && !p.props.filled && !p.snapshot);
  const done = active >= order.length;
  const live = p.mode === 'interactive' && !done && !solution;
  const activeId = done ? null : order[active]!;
  const shownXs = solution ? answer.xs : xs;
  const shownRows = solution ? answer.rows : rows;
  // The columns are known once the row of x is right (or printed).
  const columns = !typedX || active > 0 || solution || done;

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ xs, rows, active }) }), [xs, rows, active]);

  const clearWrong = () => setWrong(null);

  const cellsOf = (id: string): string[] => {
    const c = [...(shownRows[id] ?? [])];
    while (c.length < kinds.length) c.push('');
    return c;
  };

  const setCell = (id: string, index: number, value: string) => {
    setRows(r => {
      const c = [...(r[id] ?? [])];
      while (c.length < kinds.length) c.push('');
      c[index] = value;
      return { ...r, [id]: c };
    });
    clearWrong();
    emit('cell_set', { row: id, index, value });
  };

  const tapCell = (id: string, index: number) => {
    if (!live || id !== activeId) {
      return;
    }
    const kind = kinds[index]!;
    if (kind === 'typed') {
      setFocus({ row: id, index });
      setTyping(cellsOf(id)[index] ?? '');
      return;
    }
    const cycle = CYCLES[kind];
    const now = cellsOf(id)[index] ?? '';
    setCell(id, index, cycle[(cycle.indexOf(now) + 1) % cycle.length]!);
  };

  const press = (k: string) => {
    if (!live) {
      return;
    }
    setTyping(s => (k === '⌫' ? s.slice(0, -1) : s.length >= 12 ? s : s + k));
  };

  const ok = () => {
    const v = parsed(typing.trim());
    if (!live || v === '') {
      return;
    }
    if (activeId === 'x') {
      setXs(list => [...list, v]);
      emit('x_value_added', { value: v });
    } else if (focus && focus.row === activeId) {
      setCell(focus.row, focus.index, v);
      setFocus(null);
    }
    setTyping('');
    clearWrong();
  };

  const removeX = (i: number) => {
    if (!live || activeId !== 'x') {
      return;
    }
    setXs(list => list.filter((_, k) => k !== i));
    clearWrong();
    emit('x_value_removed', { index: i });
  };

  const checkRow = () => {
    if (!live || activeId === null) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    // The rows already right and the open one, as his line so far.
    const upTo = order.slice(0, active + 1).filter(id => id !== 'x');
    const filled: FilledTable = {
      xs: typedX ? xs : answer.xs,
      rows: Object.fromEntries(upTo.map(id => [id, cellsOf(id)])),
    };
    const line = encodeTable(filled);
    const v = judgeTable(model, typedX, line);
    if (v.kind === 'wrong') {
      setWrong({ row: v.row, code: v.code, cells: v.cells });
      emit('row_checked', { row: activeId, ok: false, code: v.code, cells: v.cells, attempt });
      return;
    }
    if (v.kind !== 'right' || v.rows <= active) {
      // A row left empty: nothing to judge yet.
      setWrong({ row: activeId, code: activeId === 'x' ? 'table_x_missing' : 'table_sign', cells: [] });
      emit('row_checked', { row: activeId, ok: false, code: 'empty', cells: [], attempt });
      return;
    }
    setWrong(null);
    setFocus(null);
    setTyping('');
    emit('row_checked', { row: activeId, ok: true, attempt });
    setActive(active + 1);
    if (v.done) {
      emit('submitted', { table: line, attempt });
      p.onResult?.({ correct: true, details: { table: line } });
    }
  };

  const isWrong = (id: string, index: number) => wrong?.row === id && wrong.cells.includes(index);

  const xRow = (
    <View style={styles.row} testID="tb-row-x">
      <View style={styles.label}>
        <Text style={styles.labelText}>{X_ROW}</Text>
        {typedX && <RowTag state={active > 0 || done ? 'ok' : wrong?.row === 'x' ? 'no' : 'wait'} />}
      </View>
      {model.kind !== 'values' && <Text style={styles.end}>{shown(model.ends[0])}</Text>}
      {shownXs.map((x, i) => (
        <Pressable
          key={`x${i}`}
          onPress={() => removeX(i)}
          disabled={!live || activeId !== 'x'}
          accessibilityRole="button"
          accessibilityLabel={t('algebra.table.removeValue', { value: shown(x) })}
          style={[styles.xValue, isWrong('x', i) && styles.cellWrong]}
          testID={`tb-x-${i}`}
        >
          <Text style={styles.xText}>{shown(x)}</Text>
          {isWrong('x', i) && <Text style={styles.badge}>{WRONG}</Text>}
        </Pressable>
      ))}
      {live && activeId === 'x' && (
        <View style={[styles.xValue, styles.xEmpty]} testID="tb-x-typing">
          <Text style={styles.xText}>{typing === '' ? '+' : typing}</Text>
        </View>
      )}
      {model.kind !== 'values' && <Text style={styles.end}>{shown(model.ends[1])}</Text>}
    </View>
  );

  const rowView = (id: string, i: number) => {
    const open = id === activeId;
    const past = done || solution || i < active;
    const state = past ? 'ok' : wrong?.row === id ? 'no' : open ? 'open' : 'wait';
    const cells = cellsOf(id);
    return (
      <View key={id} style={[styles.row, !open && !past && styles.rowWait]} testID={`tb-row-${id}`}>
        <View style={styles.label}>
          <Text style={styles.labelText} numberOfLines={2}>
            {labelOf(model, id)}
          </Text>
          <RowTag state={state === 'open' ? 'wait' : state} />
        </View>
        {model.kind !== 'values' && <View style={styles.endCell} />}
        {kinds.map((k, j) => {
          const value = cells[j] ?? '';
          const focused = focus?.row === id && focus.index === j;
          return (
            <Pressable
              key={j}
              onPress={() => tapCell(id, j)}
              disabled={!live || !open}
              accessibilityRole="button"
              accessibilityLabel={t('algebra.table.cell', { row: labelOf(model, id), n: j + 1 })}
              style={[
                k === 'mark' || (k === 'typed' && model.kind !== 'values') ? styles.markCell : styles.cell,
                open && styles.cellOpen,
                value !== '' && styles.cellFilled,
                focused && styles.cellFocus,
                isWrong(id, j) && styles.cellWrong,
              ]}
              testID={`tb-cell-${id}-${j}`}
            >
              <Text style={styles.cellText}>{k === 'typed' ? shown(value) : cellText(value)}</Text>
              {isWrong(id, j) && <Text style={styles.badge}>{WRONG}</Text>}
            </Pressable>
          );
        })}
        {model.kind !== 'values' && <View style={styles.endCell} />}
      </View>
    );
  };

  const total = order.length;
  const typingRow = activeId === 'x' || (focus !== null && focus.row === activeId);

  return (
    <View style={ui.panel} testID="table-builder">
      {live && (
        <Text style={ui.readoutLabel} testID="tb-progress">
          {t('algebra.table.progress', { n: active + 1, total })}
        </Text>
      )}
      <ScrollView horizontal contentContainerStyle={styles.table} testID="tb-table">
        <View>
          {xRow}
          {columns
            ? order.filter(id => id !== 'x').map((id, i) => rowView(id, typedX ? i + 1 : i))
            : order
                .filter(id => id !== 'x')
                .map(id => (
                  <View key={id} style={[styles.row, styles.rowWait]} testID={`tb-row-${id}`}>
                    <View style={styles.label}>
                      <Text style={styles.labelText}>{labelOf(model, id)}</Text>
                    </View>
                    <Text style={styles.after}>{t('algebra.table.after')}</Text>
                  </View>
                ))}
        </View>
      </ScrollView>
      {wrong && (
        <Note tone="danger" text={t(`algebra.table.why.${wrong.code}`)} testID="tb-wrong" />
      )}
      {done && !solution && p.mode === 'interactive' && (
        <Note tone="success" text={t('algebra.table.correct')} testID="tb-correct" />
      )}
      {live && (
        <>
          <Text style={ui.readoutLabel}>
            {t(activeId === 'x' ? 'algebra.table.xHint' : kinds.includes('typed') ? 'algebra.table.typedHint' : 'algebra.table.cycleHint')}
          </Text>
          {typingRow && (
            <View style={styles.pad} testID="tb-pad">
              {[...PAD, '⌫'].map(k => (
                <Pressable
                  key={k}
                  onPress={() => press(k)}
                  accessibilityRole="button"
                  style={styles.key}
                  testID={`tb-key-${k}`}
                >
                  <Text style={styles.keyText}>{k}</Text>
                </Pressable>
              ))}
              <Pressable onPress={ok} accessibilityRole="button" style={[styles.key, styles.keyOk]} testID="tb-key-ok">
                <Text style={styles.keyText}>{t('algebra.table.add')}</Text>
              </Pressable>
            </View>
          )}
          <View style={styles.actions}>
            <ActionButton label={t('algebra.table.checkRow')} onPress={checkRow} primary testID="tb-check" />
          </View>
        </>
      )}
    </View>
  );
}

/** ✓ under a row that is right, ✗ under a wrong one, «après» under the next. */
function RowTag({ state }: { state: 'ok' | 'no' | 'wait' }) {
  const { t } = useTranslation();
  if (state === 'wait') {
    return null;
  }
  return (
    <Text style={[styles.tag, state === 'no' && styles.tagNo]}>
      {state === 'ok' ? `${RIGHT} ${t('algebra.table.rowOk')}` : `${WRONG} ${t('algebra.table.rowNo')}`}
    </Text>
  );
}

const CELL = theme.size.touch;

const styles = StyleSheet.create({
  table: { direction: 'ltr', paddingVertical: theme.space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: CELL + theme.space.xs,
    borderBottomWidth: theme.border.line,
    borderColor: theme.color.borderControl,
  },
  rowWait: { opacity: theme.opacity.disabled },
  label: {
    width: CELL * 2,
    paddingHorizontal: theme.space.xs,
    borderRightWidth: theme.border.thick,
    borderColor: theme.color.inkEdge,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  labelText: { color: theme.color.textPrimary, writingDirection: 'ltr', fontSize: theme.font.size.body },
  tag: { color: theme.feedback.success.text, fontSize: theme.font.size.small, writingDirection: 'ltr' },
  tagNo: { color: theme.feedback.danger.text },
  end: { minWidth: CELL * 0.7, textAlign: 'center', color: theme.color.textPrimary, writingDirection: 'ltr' },
  endCell: { width: CELL * 0.7 },
  after: { color: theme.color.textSecondary, paddingHorizontal: theme.space.sm },
  xValue: {
    minWidth: CELL,
    minHeight: CELL * 0.8,
    marginHorizontal: theme.space.xs / 2,
    borderRadius: theme.radius.sm,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xEmpty: { borderStyle: 'dashed' },
  xText: { color: theme.color.textPrimary, writingDirection: 'ltr' },
  cell: {
    width: CELL,
    height: CELL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.sm,
    borderWidth: theme.border.line,
    borderColor: 'transparent',
  },
  markCell: {
    width: CELL * 0.8,
    height: CELL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.sm,
    borderWidth: theme.border.line,
    borderColor: 'transparent',
  },
  cellOpen: { borderColor: theme.color.borderControl, borderStyle: 'dashed', backgroundColor: theme.color.surfaceCard },
  cellFilled: { borderStyle: 'solid' },
  cellFocus: { borderWidth: theme.border.thick, borderColor: theme.color.inkEdge },
  cellWrong: { borderWidth: theme.border.thick, borderStyle: 'solid', borderColor: theme.feedback.danger.text, backgroundColor: theme.feedback.danger.surface },
  cellText: { color: theme.color.textPrimary, fontSize: theme.font.size.body, fontFamily: theme.font.family.ui.bold, writingDirection: 'ltr' },
  badge: { position: 'absolute', top: 0, right: 0, color: theme.feedback.danger.text, fontSize: theme.font.size.small },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs, direction: 'ltr' },
  key: {
    minWidth: CELL,
    minHeight: CELL,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.sm,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.surfaceCard,
  },
  keyOk: { paddingHorizontal: theme.space.sm },
  keyText: { color: theme.color.textPrimary, fontSize: theme.font.size.body },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
