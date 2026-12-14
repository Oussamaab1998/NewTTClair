/**
 * Placing on the paper's grid (pack C, `tpl.curve_draw`; the owner chose
 * mockups A and C): he taps a crossing of the grid and the point snaps to
 * it (A); a line is a point, then «avance de r, monte de m» carreaux (C).
 * «Vérifier» sends the placement as one line (`A(3;3) (T):(2;0)(3;2)`,
 * src/engine/placement.ts): the board judges it (src/method/placeLine.ts);
 * with `targets` (task mode) the engine checks it here and the objects get
 * ✓ or ✗ (a shape and a word, never colour alone).
 *
 * Readonly and replay draw a recorded placement (`placed`, or the snapshot's)
 * with no touch and no event.
 */
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import type { FnId } from '../../engine/analysis';
import {
  coordText,
  decodePlacement,
  encodePlacement,
  judgePlacement,
  snap,
  type Grid,
  type ObjectVerdict,
  type PlaceTarget,
  type Placed,
  type Pt,
} from '../../engine/placement';
import type { ComponentName } from '../contract';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { PlotCanvas } from './PlotCanvas';
import { curvePath, lineAcross, sampleCurve, type View as PlotView } from './plot';
import type { GridPlacerProps } from './gridSchema';
import { theme } from '../../theme';

const P = theme.plot;
const SnapshotSchema = z.object({ placed: z.string() });
/** A line's step: at most this many squares forward, and up or down. */
const MAX_RUN = 6;
const MAX_RISE = 12;

/** The y of a pixel row (the plot's view maps x only). */
export const yOfPixel = (v: PlotView, py: number): number => {
  const [lo, hi] = v.range;
  return lo + ((v.py(lo) - py) * (hi - lo)) / (v.py(lo) - v.py(hi));
};

/** The plot height that keeps squares square, within the contract's band. */
export const gridHeight = (width: number, g: Grid): number => {
  const nx = (g.x[1] - g.x[0]) / g.stepX;
  const ny = (g.y[1] - g.y[0]) / g.stepY;
  return Math.round(Math.min(420, Math.max(200, ((width - 2 * P.pad) * ny) / nx + 2 * P.pad)));
};

type LineStep = { run: number; rise: number };

/** A crossing as the paper writes it: (2 ; 1,5). */
const pairText = (q: Pt): string => `(${coordText(q.x)} ; ${coordText(q.y)})`;
const MINUS = '\u2212';
const PLUS = '+';
/** The placement without one object. */
const without = (all: Record<string, Placed>, id: string): Record<string, Placed> =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k !== id));

/**
 * `emitAs`: PointPlacer (pack G0) shows its repère with this grid and sends
 * the events under its own name.
 */
export function GridPlacer(p: ViewProps<GridPlacerProps> & { emitAs?: ComponentName }) {
  const { t } = useTranslation();
  const { objects, curves, lines, points, targets } = p.props;
  const grid = useMemo<Grid>(
    () => ({
      x: [p.props.grid.x[0]!, p.props.grid.x[1]!],
      y: [p.props.grid.y[0]!, p.props.grid.y[1]!],
      stepX: p.props.grid.stepX,
      stepY: p.props.grid.stepY,
    }),
    [p.props.grid],
  );
  const live = p.mode === 'interactive';
  const emit = useEmit(p.emitAs ?? 'GridPlacer', p);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const raw = s.success ? s.data.placed : p.props.placed;
    const list = raw ? decodePlacement(raw) ?? [] : [];
    return Object.fromEntries(list.filter(x => objects.some(o => o.id === x.id && o.kind === x.kind)).map(x => [x.id, x]));
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [placed, setPlaced] = useState<Record<string, Placed>>(initial);
  const [sel, setSel] = useState(() => Math.max(0, objects.findIndex(o => !initial[o.id])));
  const [last, setLast] = useState<Pt | null>(null);
  const [verdicts, setVerdicts] = useState<ObjectVerdict[] | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const viewRef = useRef<PlotView | null>(null);
  const height = gridHeight(width, grid);
  const current = objects[sel] ?? objects[0]!;
  const all = objects.every(o => placed[o.id]);
  const encoded = encodePlacement(objects.map(o => placed[o.id]).filter((x): x is Placed => x !== undefined));

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded }) }), [encoded]);

  const stepOf = (x: Placed | undefined): LineStep =>
    x?.kind === 'line'
      ? { run: Math.round((x.to.x - x.at.x) / grid.stepX), rise: Math.round((x.to.y - x.at.y) / grid.stepY) }
      : { run: 1, rise: 0 };
  const lineWith = (id: string, at: Pt, s: LineStep): Placed => ({
    kind: 'line',
    id,
    at,
    to: { x: at.x + s.run * grid.stepX, y: at.y + s.rise * grid.stepY },
  });

  const update = (next: Record<string, Placed>) => {
    setPlaced(next);
    setVerdicts(null);
  };

  const onTap = (e: GestureResponderEvent) => {
    const v = viewRef.current;
    if (!live || !v) {
      return;
    }
    const raw = { x: v.xOf(e.nativeEvent.locationX), y: yOfPixel(v, e.nativeEvent.locationY) };
    const at = snap(grid, raw.x, raw.y);
    setLast(at);
    const before = placed[current.id];
    if (current.kind === 'point') {
      if (before && before.at.x === at.x && before.at.y === at.y) {
        update(without(placed, current.id));
        emit('remove', { id: current.id });
        return;
      }
      update({ ...placed, [current.id]: { kind: 'point', id: current.id, at } });
      emit('place_point', { id: current.id, x: at.x, y: at.y });
      // The next object still to place is chosen for him.
      const next = objects.findIndex((o, i) => i !== sel && !placed[o.id]);
      if (next >= 0) {
        setSel(next);
      }
      return;
    }
    const s = stepOf(before);
    update({ ...placed, [current.id]: lineWith(current.id, at, s) });
    emit('place_line_point', { id: current.id, x: at.x, y: at.y });
  };

  const setStep = (d: Partial<LineStep>) => {
    const before = placed[current.id];
    if (!live || before?.kind !== 'line') {
      return;
    }
    const s = { ...stepOf(before), ...d };
    s.run = Math.max(0, Math.min(MAX_RUN, s.run));
    s.rise = Math.max(-MAX_RISE, Math.min(MAX_RISE, s.rise));
    if (s.run === 0 && s.rise === 0) {
      s.rise = 1;
    }
    update({ ...placed, [current.id]: lineWith(current.id, before.at, s) });
    emit('set_step', { id: current.id, run: s.run, rise: s.rise });
  };

  const restart = () => {
    update(without(placed, current.id));
    emit('restart', { id: current.id });
  };

  const check = () => {
    if (!all) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const list = objects.map(o => placed[o.id]!);
    const v = targets ? judgePlacement(grid, targets as PlaceTarget[], list) : null;
    setVerdicts(v?.verdicts ?? null);
    const json = (v?.verdicts ?? []).map(x => (x.ok ? { id: x.id, ok: true } : { id: x.id, ok: false, why: x.why }));
    emit('submitted', {
      placement: encoded,
      attempt,
      ...(v && { isCorrect: v.ok, verdicts: json }),
    });
    if (v && live) {
      p.onResult?.({ correct: v.ok, details: { placement: encoded, verdicts: json } });
    }
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) {
      setWidth(w);
    }
  };
  const onView = useCallback((v: PlotView) => {
    viewRef.current = v;
  }, []);

  const verdictOf = (id: string) => verdicts?.find(v => v.id === id);
  const overlay = (v: PlotView) => (
    <>
      <GridLines v={v} g={grid} />
      {curves.map((c, i) => {
        const from = Math.max(grid.x[0], c.from ?? -Infinity);
        const to = Math.min(grid.x[1], c.to ?? Infinity);
        return from < to ? (
          <Path
            key={`c${i}`}
            d={curvePath(sampleCurve(c.fn as FnId, [from, to], 240), v)}
            fill="none"
            stroke={i === 0 ? P.color.curve : P.color.secondCurve}
            strokeWidth={i === 0 ? P.curveWidth : P.secondCurveWidth}
            {...(i > 0 && { strokeDasharray: P.dash })}
            testID={`grid-curve-${i}`}
          />
        ) : null;
      })}
      {lines.map((l, i) => (
        <FullLine key={`l${i}`} v={v} through={{ x: l.x0, y: l.y0 }} slope={l.slope} color={P.color.guide} dashed testID={`grid-line-${i}`} />
      ))}
      {points.map((q, i) => (
        <React.Fragment key={`p${i}`}>
          <Circle cx={v.px(q.x)} cy={v.py(q.y)} r={P.markerRadius - 1} fill={P.color.marker} />
          <SvgText x={v.px(q.x) + 6} y={v.py(q.y) - 6} fontSize={P.labelSize} fill={P.color.marker}>
            {q.label}
          </SvgText>
        </React.Fragment>
      ))}
      {p.showSolution &&
        (targets ?? []).map(tg =>
          tg.kind === 'point' ? (
            <Circle key={`s${tg.id}`} cx={v.px(tg.x)} cy={v.py(tg.y)} r={P.markerRadius + 3} fill="none" stroke={P.color.positive} strokeDasharray={P.dash} />
          ) : (
            <FullLine key={`s${tg.id}`} v={v} through={tg.through} slope={tg.slope === 'vertical' ? null : tg.slope} color={P.color.positive} dashed />
          ),
        )}
      {objects.map(o => {
        const x = placed[o.id];
        return x ? <PlacedMark key={o.id} v={v} x={x} label={o.label} verdict={verdictOf(o.id)} /> : null;
      })}
    </>
  );

  const lineNow = placed[current.id]?.kind === 'line' ? stepOf(placed[current.id]) : null;
  const wrongIds = (verdicts ?? []).filter(x => !x.ok).map(x => x.id);

  return (
    <View style={ui.panel} testID="grid-placer">
      {live && (
        <Text style={ui.readoutLabel}>{current.kind === 'point' ? t('analysis.grid.pointHint') : placed[current.id] ? t('analysis.grid.stepHint') : t('analysis.grid.lineHint')}</Text>
      )}
      <View style={styles.chips}>
        {objects.map((o, i) => {
          const v = verdictOf(o.id);
          const status = v ? (v.ok ? `✓ ${t('analysis.grid.right')}` : `✗ ${t('analysis.grid.wrong')}`) : placed[o.id] ? `● ${t('analysis.grid.placed')}` : `○ ${t('analysis.grid.toPlace')}`;
          return (
            <Pressable
              key={o.id}
              onPress={() => {
                if (live) {
                  setSel(i);
                  emit('select', { id: o.id });
                }
              }}
              disabled={!live}
              accessibilityRole="button"
              accessibilityState={{ selected: i === sel }}
              style={[ui.chip, styles.chip, i === sel && live && styles.chipOn]}
              testID={`grid-object-${o.id}`}
            >
              <Text style={styles.chipLabel}>{o.label}</Text>
              <Text style={styles.chipStatus}>{status}</Text>
            </Pressable>
          );
        })}
      </View>
      <View onLayout={onLayout}>
        <Pressable onPress={onTap} disabled={!live} accessibilityLabel={t('analysis.grid.a11y')} testID="grid-board">
          <PlotCanvas domain={grid.x} range={grid.y} curves={[]} height={height} overlay={overlay} onView={onView} />
        </Pressable>
      </View>
      {/* The node he touched, as the paper writes it: its own LTR line. */}
      {live && last && (
        <Text style={styles.readout} testID="grid-readout">
          {pairText(last)}
        </Text>
      )}
      {live && lineNow && (
        <View style={styles.steps}>
          <Stepper label={t('analysis.grid.run')} value={lineNow.run} onLess={() => setStep({ run: lineNow.run - 1 })} onMore={() => setStep({ run: lineNow.run + 1 })} less={t('analysis.grid.less')} more={t('analysis.grid.more')} testID="grid-run" />
          <Stepper label={t('analysis.grid.rise')} value={lineNow.rise} onLess={() => setStep({ rise: lineNow.rise - 1 })} onMore={() => setStep({ rise: lineNow.rise + 1 })} less={t('analysis.grid.less')} more={t('analysis.grid.more')} testID="grid-rise" />
        </View>
      )}
      {verdicts && (wrongIds.length === 0 ? <Note tone="success" text={t('analysis.grid.correct')} testID="grid-correct" /> : <Note tone="danger" text={t('analysis.grid.incorrect')} testID="grid-wrong" />)}
      {live && (
        <View style={styles.actions}>
          {placed[current.id] && <ActionButton label={t('analysis.grid.restart')} onPress={restart} testID="grid-restart" />}
          <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!all} primary testID="grid-check" />
        </View>
      )}
      {live && !all && <Text style={ui.readoutLabel}>{t('analysis.grid.fillAll')}</Text>}
    </View>
  );
}

function GridLines({ v, g }: { v: PlotView; g: Grid }) {
  const xs: number[] = [];
  for (let k = 0; g.x[0] + k * g.stepX <= g.x[1] + 1e-9; k++) {
    xs.push(g.x[0] + k * g.stepX);
  }
  const ys: number[] = [];
  for (let k = 0; g.y[0] + k * g.stepY <= g.y[1] + 1e-9; k++) {
    ys.push(g.y[0] + k * g.stepY);
  }
  const top = v.py(g.y[1]);
  const bottom = v.py(g.y[0]);
  const left = v.px(g.x[0]);
  const right = v.px(g.x[1]);
  return (
    <>
      {xs.map(x => (
        <Line key={`gx${x}`} x1={v.px(x)} x2={v.px(x)} y1={top} y2={bottom} stroke={theme.color.gridLine} strokeWidth={P.guideWidth} />
      ))}
      {ys.map(y => (
        <Line key={`gy${y}`} x1={left} x2={right} y1={v.py(y)} y2={v.py(y)} stroke={theme.color.gridLine} strokeWidth={P.guideWidth} />
      ))}
    </>
  );
}

function FullLine(o: { v: PlotView; through: Pt; slope: number | null; color: string; dashed?: boolean; testID?: string }) {
  const seg =
    o.slope === null
      ? { x1: o.v.px(o.through.x), x2: o.v.px(o.through.x), y1: 0, y2: o.v.height }
      : lineAcross(o.v, o.through.x, o.through.y, o.slope);
  return <Line {...seg} stroke={o.color} strokeWidth={P.guideWidth + 0.5} {...(o.dashed && { strokeDasharray: P.dash })} {...(o.testID && { testID: o.testID })} />;
}

function PlacedMark({ v, x, label, verdict }: { v: PlotView; x: Placed; label: string; verdict: ObjectVerdict | undefined }) {
  const color = verdict ? (verdict.ok ? P.color.positive : P.color.negative) : P.color.tangent;
  const cx = v.px(x.at.x);
  const cy = v.py(x.at.y);
  const r = P.markerRadius;
  const mark = verdict && !verdict.ok ? '✗' : verdict ? '✓' : '';
  return (
    <>
      {x.kind === 'line' && (
        <>
          <FullLine v={v} through={x.at} slope={x.to.x === x.at.x ? null : (x.to.y - x.at.y) / (x.to.x - x.at.x)} color={color} />
          {/* The step he counted: «avance» then «monte». */}
          <Line x1={cx} y1={cy} x2={v.px(x.to.x)} y2={cy} stroke={P.color.guide} strokeWidth={P.placeGuideWidth} strokeDasharray={P.placeDash} />
          <Line x1={v.px(x.to.x)} y1={cy} x2={v.px(x.to.x)} y2={v.py(x.to.y)} stroke={P.color.guide} strokeWidth={P.placeGuideWidth} strokeDasharray={P.placeDash} />
          <Circle cx={v.px(x.to.x)} cy={v.py(x.to.y)} r={r - 1} fill={P.color.surface} stroke={P.color.guide} strokeWidth={P.placeGuideWidth} />
        </>
      )}
      {/* A wrong object is a square, a right or unchecked one a disc: not colour alone. */}
      {verdict && !verdict.ok ? (
        <Rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={color} testID={`grid-mark-${x.id}`} />
      ) : (
        <Circle cx={cx} cy={cy} r={r} fill={color} testID={`grid-mark-${x.id}`} />
      )}
      <SvgText x={cx + 7} y={cy - 7} fontSize={P.labelSize + 1} fill={color}>
        {`${label} ${mark}`.trim()}
      </SvgText>
    </>
  );
}

function Stepper(o: { label: string; value: number; onLess: () => void; onMore: () => void; less: string; more: string; testID: string }) {
  return (
    <View style={styles.stepper} testID={o.testID}>
      <Text style={styles.stepLabel}>{o.label}</Text>
      <Pressable onPress={o.onLess} accessibilityRole="button" accessibilityLabel={`${o.label} ${o.less}`} style={styles.stepButton} testID={`${o.testID}-less`}>
        <Text style={styles.stepSign}>{MINUS}</Text>
      </Pressable>
      <Text style={styles.stepValue} testID={`${o.testID}-value`}>
        {o.value}
      </Text>
      <Pressable onPress={o.onMore} accessibilityRole="button" accessibilityLabel={`${o.label} ${o.more}`} style={styles.stepButton} testID={`${o.testID}-more`}>
        <Text style={styles.stepSign}>{PLUS}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs, direction: 'ltr' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  chipOn: { borderColor: theme.plot.color.curve, borderWidth: P.chipOnBorder },
  chipLabel: { fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary, writingDirection: 'ltr' },
  chipStatus: { color: theme.color.textSecondary },
  readout: { textAlign: 'center', writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  steps: { flexDirection: 'row', justifyContent: 'center', gap: theme.space.md, direction: 'ltr', flexWrap: 'wrap' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  stepLabel: { color: theme.color.textPrimary, writingDirection: 'ltr' },
  stepButton: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderDefault,
  },
  stepSign: { fontSize: theme.font.size.title, color: theme.color.textPrimary },
  stepValue: { minWidth: P.stepValueMinWidth, textAlign: 'center', fontSize: theme.font.size.body, color: theme.color.textPrimary },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
