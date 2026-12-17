/**
 * The arithmetic boards (pack K, `comp.ArithBoards`; mockup A «Tableau et
 * échelle»): a residue table he fills, Euclid's ladder row by row with
 * «Remonter», and the cycle of the powers modulo n. Numbers are computed by
 * src/engine/arith.ts from the props; nothing in the props is an answer.
 *
 * Residues with `task`: he taps a cell, then a residue on the pad; «Vérifier»
 * marks each wrong cell with ✗ (a shape and a word, never colour alone);
 * once every cell is right the table is sent as his line (`submitted`).
 * Readonly and replay: no touch and no event; `filled` (or the snapshot) is
 * drawn, else the engine's row when `reveal`.
 */
import React, { useImperativeHandle, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { big, euclidSteps, powerCycle } from '../../engine/arith';
import { encodeResidueTable, residueRow } from '../../method/arithLine';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import type { ArithBoardsProps } from './arithBoardsSchema';

const SnapshotSchema = z.object({ cells: z.array(z.number().int().nullable()).optional(), shown: z.number().int().optional(), back: z.number().int().optional() });

/** His cells read back from a table line (`residues(x^(2);5)=0;1;?;4;1`). */
export function readCells(line: string | undefined, modulus: number): (number | null)[] {
  const m = line ? /[=](.*)$/.exec(line.replace(/\s+/g, '')) : null;
  const parts = m ? m[1]!.split(';') : [];
  return Array.from({ length: modulus }, (_, i) => {
    const c = parts[i];
    return c !== undefined && /^[0-9]+$/.test(c) && Number(c) < modulus ? Number(c) : null;
  });
}

/** How the expression is shown in the table's head (x^(2)+1 → x²+1 in the math face). */
export function exprText(expr: string): string {
  const sup: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  return expr
    .replace(/\^\(([0-9]+)\)|\^([0-9]+)/g, (_, a: string | undefined, b: string | undefined) => [...(a ?? b ?? '')].map(c => sup[c] ?? c).join(''))
    .replace(/\*/g, '×')
    .replace(/-/g, '−');
}

function Cell({ text, head, mark, selected, onPress, testID }: { text: string; head?: boolean; mark?: 'ok' | 'off' | 'ring'; selected?: boolean; onPress?: () => void; testID?: string }) {
  const body = (
    <View
      style={[
        styles.cell,
        head && styles.head,
        selected && ui.selected,
        mark === 'off' && styles.off,
        mark === 'ring' && styles.ring,
      ]}
    >
      <Text style={[styles.cellText, head && styles.headText]}>{text}</Text>
      {mark === 'off' ? <Text style={styles.markOff}>{theme.feedback.danger.icon}</Text> : null}
      {mark === 'ok' ? <Text style={styles.markOk}>{theme.feedback.success.icon}</Text> : null}
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button" testID={testID} style={({ pressed }) => pressed && ui.pressed}>
      {body}
    </Pressable>
  ) : (
    <View testID={testID}>{body}</View>
  );
}

function Residues(p: ViewProps<ArithBoardsProps> & { props: Extract<ArithBoardsProps, { board: 'residues' }> }) {
  const { t } = useTranslation();
  const { letter, expr, modulus, task } = p.props;
  const emit = useEmit('ArithBoards', p);
  const right = useMemo(() => residueRow(letter, expr, modulus), [letter, expr, modulus]);
  const live = p.mode === 'interactive' && task;
  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    if (s.success && s.data.cells) {
      return s.data.cells.slice(0, modulus);
    }
    if (p.props.filled) {
      return readCells(p.props.filled, modulus);
    }
    return Array.from({ length: modulus }, (_, i) => (!live && p.props.reveal ? right[i]! : null));
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [cells, setCells] = useState<(number | null)[]>(initial);
  const [at, setAt] = useState<number | null>(live ? 0 : null);
  const [wrong, setWrong] = useState<number[] | null>(null);
  const [attempt, setAttempt] = useState(0);
  const done = wrong !== null && wrong.length === 0;

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ cells }) }), [cells]);

  const put = (v: number) => {
    if (at === null) {
      return;
    }
    const next = cells.slice();
    next[at] = v;
    setCells(next);
    setWrong(null);
    emit('cell_set', { col: at, value: v });
    const empty = next.findIndex(c => c === null);
    setAt(empty >= 0 ? empty : at);
  };
  const check = () => {
    const off = cells.map((c, i) => (c === right[i] ? -1 : i)).filter(i => i >= 0);
    const n = attempt + 1;
    setAttempt(n);
    setWrong(off);
    emit('checked', { attempt: n, isCorrect: off.length === 0, wrong: off });
    if (off.length === 0) {
      emit('submitted', { table: encodeResidueTable(expr, modulus, cells), attempt: n, isCorrect: true });
    }
  };
  const head = exprText(expr);
  return (
    <View style={ui.panel} testID="arith-residues">
      <Text style={styles.caption}>{t('arith.residues.title', { m: modulus })}</Text>
      <View style={styles.table}>
        <View style={styles.row}>
          <Cell text={`${letter} ≡`} head />
          {right.map((_, i) => (
            <Cell key={i} text={String(i)} head />
          ))}
        </View>
        <View style={styles.row}>
          <Cell text={`${head} ≡`} head />
          {cells.map((c, i) => (
            <Cell
              key={i}
              text={c === null ? (at === i ? '?' : '…') : String(c)}
              selected={live && at === i && !done}
              {...(wrong?.includes(i) ? { mark: 'off' as const } : done ? { mark: 'ok' as const } : {})}
              {...(live && !done && { onPress: () => setAt(i) })}
              testID={`arith-cell-${i}`}
            />
          ))}
        </View>
      </View>
      {live && !done ? (
        <>
          <Text style={styles.caption}>{t('arith.residues.pad', { m: modulus })}</Text>
          <View style={styles.pad}>
            {Array.from({ length: modulus }, (_, v) => (
              <Pressable key={v} onPress={() => put(v)} accessibilityRole="button" accessibilityLabel={String(v)} testID={`arith-pad-${v}`} style={({ pressed }) => [ui.chip, pressed && ui.pressed]}>
                <Text style={ui.chipLabel}>{v}</Text>
              </Pressable>
            ))}
          </View>
          <ActionButton label={t('arith.check')} onPress={check} disabled={cells.some(c => c === null)} primary testID="arith-check" />
        </>
      ) : null}
      {wrong && wrong.length > 0 ? <Note tone="danger" text={t('arith.residues.wrong', { count: wrong.length })} testID="arith-note" /> : null}
      {done ? <Note tone="success" text={t('arith.residues.right')} testID="arith-note" /> : null}
    </View>
  );
}

function Ladder(p: ViewProps<ArithBoardsProps> & { props: Extract<ArithBoardsProps, { board: 'ladder' }> }) {
  const { t } = useTranslation();
  const emit = useEmit('ArithBoards', p);
  const rows = useMemo(() => euclidSteps(big(p.props.a), big(p.props.b)), [p.props.a, p.props.b]);
  const s = SnapshotSchema.safeParse(p.snapshot);
  const [shown, setShown] = useState(Math.min(rows.length, (s.success ? s.data.shown : undefined) ?? p.props.shown ?? rows.length));
  const [back, setBack] = useState((s.success ? s.data.back : undefined) ?? 0);
  const live = p.mode === 'interactive';
  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ shown, back }) }), [shown, back]);
  const all = shown >= rows.length;
  // The last non-zero remainder: the PGCD, ringed once the ladder is whole.
  const last = rows.length >= 2 ? rows.length - 2 : -1;
  const more = () => {
    setShown(shown + 1);
    emit('row_revealed', { k: shown + 1 });
  };
  const up = () => {
    const k = back >= rows.length - 1 ? 0 : back + 1;
    setBack(k);
    emit('ladder_back', { k });
  };
  // «Remonter»: the rows lit from the last useful one upwards.
  const lit = (i: number) => back > 0 && i <= last && i > last - back;
  return (
    <View style={ui.panel} testID="arith-ladder">
      <View style={styles.table}>
        <View style={styles.row}>
          {(['dividend', 'divisor', 'quotient', 'remainder'] as const).map(k => (
            <Cell key={k} text={t(`arith.ladder.${k}`)} head />
          ))}
        </View>
        {rows.slice(0, shown).map((r, i) => (
          <View key={i} style={[styles.row, lit(i) && styles.lit]} testID={`arith-row-${i}`}>
            <Cell text={r.a.toString()} />
            <Cell text={r.b.toString()} />
            <Cell text={r.q.toString()} />
            <Cell text={r.r.toString()} {...(all && i === last && { mark: 'ring' as const })} />
          </View>
        ))}
      </View>
      {all && last >= 0 ? <Text style={styles.caption}>{t('arith.ladder.gcd', { d: rows[last]!.r.toString() })}</Text> : null}
      {live && !all ? <ActionButton label={t('arith.ladder.next')} onPress={more} testID="arith-next" /> : null}
      {live && all && p.props.back && last >= 0 ? <ActionButton label={t('arith.ladder.back')} onPress={up} testID="arith-back" /> : null}
    </View>
  );
}

function Cycle(p: ViewProps<ArithBoardsProps> & { props: Extract<ArithBoardsProps, { board: 'cycle' }> }) {
  const { t } = useTranslation();
  const emit = useEmit('ArithBoards', p);
  const { base, modulus } = p.props;
  const cyc = useMemo(() => powerCycle(big(base), big(modulus)), [base, modulus]);
  const s = SnapshotSchema.safeParse(p.snapshot);
  const [count, setCount] = useState((s.success ? s.data.shown : undefined) ?? p.props.count);
  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ shown: count }) }), [count]);
  const residueAt = (k: number) => cyc.residues[k < cyc.residues.length ? k : cyc.start + ((k - cyc.start) % cyc.period)]!;
  const ks = Array.from({ length: count }, (_, k) => k);
  // The bracket: the first full period, once it is on the screen.
  const inPeriod = (k: number) => count >= cyc.start + cyc.period && k >= cyc.start && k < cyc.start + cyc.period;
  return (
    <View style={ui.panel} testID="arith-cycle">
      <View style={styles.table}>
        <View style={styles.row}>
          <Cell text="k" head />
          {ks.map(k => (
            <Cell key={k} text={String(k)} head />
          ))}
        </View>
        <View style={styles.row}>
          <Cell text={`${base}ᵏ ≡`} head />
          {ks.map(k => (
            <Cell key={k} text={residueAt(k).toString()} {...(inPeriod(k) && { mark: 'ring' as const })} testID={`arith-pow-${k}`} />
          ))}
        </View>
      </View>
      <Text style={styles.caption}>{t('arith.cycle.mod', { m: modulus })}</Text>
      {count >= cyc.start + cyc.period ? <Text style={styles.caption}>{t('arith.cycle.period', { p: cyc.period })}</Text> : null}
      {p.mode === 'interactive' && count < 12 ? (
        <ActionButton
          label={t('arith.cycle.next')}
          onPress={() => {
            setCount(count + 1);
            emit('row_revealed', { k: count + 1 });
          }}
          testID="arith-next"
        />
      ) : null}
    </View>
  );
}

export function ArithBoards(p: ViewProps<ArithBoardsProps>) {
  const props = p.props;
  switch (props.board) {
    case 'residues':
      return <Residues {...p} props={props} />;
    case 'ladder':
      return <Ladder {...p} props={props} />;
    case 'cycle':
      return <Cycle {...p} props={props} />;
  }
}

const styles = StyleSheet.create({
  table: { direction: 'ltr', gap: theme.space.xxs },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xxs, borderRadius: theme.radius.chip },
  lit: { backgroundColor: theme.color.surfaceSelected },
  cell: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.xs,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderDefault,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.surfaceCard,
    alignItems: 'center',
    justifyContent: 'center',
  },
  head: { backgroundColor: theme.color.surfaceMuted },
  off: { borderColor: theme.feedback.danger.text, borderWidth: theme.border.thick },
  ring: { borderColor: theme.color.inkEdge, borderWidth: theme.border.focus, borderRadius: theme.radius.pill },
  cellText: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.body,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  headText: { color: theme.color.textSecondary },
  markOff: { color: theme.feedback.danger.text, fontSize: theme.font.size.footnote },
  markOk: { color: theme.feedback.success.text, fontSize: theme.font.size.footnote },
  caption: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.footnote,
    color: theme.color.textSecondary,
  },
  pad: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm, direction: 'ltr' },
});
