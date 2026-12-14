/**
 * Placing points only (pack G0, `comp.PointPlacer`, docs/content/PACK_G_PLAN.md
 * section (c)): in a repère, it is pack C's GridPlacer with points and no
 * curve; on a graduated line (one axis), he taps a graduation and the point
 * snaps to it. «Vérifier» sends the placement as one line (`A(2,5) B(−1)` on
 * a line, `A(3;3)` in a repère, src/engine/placement.ts): the board judges it
 * (src/method/placeLine.ts); with `targets` (task mode) the engine checks it
 * here and each point gets ✓ or ✗ (a shape and a word, never colour alone).
 *
 * Readonly and replay draw a recorded placement (`placed`, or the snapshot's)
 * with no touch and no event. Nothing is computed while a finger moves: a
 * tap is resolved once, on release.
 */
import React, { useImperativeHandle, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import {
  axisGrid,
  coordText,
  decodeAxisPlacement,
  encodeAxisPlacement,
  judgePlacement,
  snapAxis,
  type Axis,
  type ObjectVerdict,
} from '../../engine/placement';
import { GridPlacer } from '../analysis/GridPlacer';
import type { GridPlacerProps } from '../analysis/gridSchema';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import type { LinePlacerProps, PointPlacerProps } from './pointPlacerSchema';

const P = theme.plot;
const SnapshotSchema = z.object({ placed: z.string() });
/** A number as printed: the minus sign, not a hyphen. */
const minus = (s: string) => s.replace('-', '\u2212');

export function PointPlacer(p: ViewProps<PointPlacerProps>) {
  const props = p.props;
  if (props.axis === 'plane') {
    const grid: GridPlacerProps = {
      grid: props.grid,
      curves: [],
      lines: [],
      points: props.points,
      objects: props.objects.map(o => ({ ...o, kind: 'point' as const })),
      ...(props.targets && { targets: props.targets.map(t => ({ kind: 'point' as const, ...t })) }),
      ...(props.placed !== undefined && { placed: props.placed }),
    };
    return <GridPlacer {...p} props={grid} emitAs="PointPlacer" />;
  }
  return <LinePlacer {...p} props={props} />;
}

/** The x of a pixel on the strip, and back. */
export interface Strip {
  px: (x: number) => number;
  xOf: (px: number) => number;
}
export const stripOf = (a: Axis, width: number): Strip => {
  const lo = P.pad * 2;
  const span = Math.max(1, width - 4 * P.pad);
  return {
    px: x => lo + ((x - a.from) / (a.to - a.from)) * span,
    xOf: px => a.from + ((px - lo) / span) * (a.to - a.from),
  };
};

/** The graduations, and which ones carry a number (about ten numbers). */
export function graduations(a: Axis, labelEvery?: number): { x: number; labelled: boolean }[] {
  const n = Math.round((a.to - a.from) / a.step);
  const every = labelEvery ?? Math.max(1, Math.ceil(n / 10));
  return Array.from({ length: n + 1 }, (_, k) => ({
    x: Math.round((a.from + k * a.step) * 1e9) / 1e9,
    labelled: k % every === 0 || k === n,
  }));
}

function LinePlacer(p: ViewProps<LinePlacerProps>) {
  const { t } = useTranslation();
  const { objects, points, targets, line } = p.props;
  const axis = useMemo<Axis>(() => ({ from: line.from, to: line.to, step: line.step }), [line]);
  const live = p.mode === 'interactive';
  const emit = useEmit('PointPlacer', p);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const raw = s.success ? s.data.placed : p.props.placed;
    const list = raw ? decodeAxisPlacement(raw) ?? [] : [];
    return Object.fromEntries(list.filter(x => objects.some(o => o.id === x.id)).map(x => [x.id, x.at.x]));
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [placed, setPlaced] = useState<Record<string, number>>(initial);
  const [sel, setSel] = useState(() => Math.max(0, objects.findIndex(o => initial[o.id] === undefined)));
  const [last, setLast] = useState<number | null>(null);
  const [verdicts, setVerdicts] = useState<ObjectVerdict[] | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const strip = stripOf(axis, width);
  const current = objects[sel] ?? objects[0]!;
  const all = objects.every(o => placed[o.id] !== undefined);
  const encoded = encodeAxisPlacement(
    objects.filter(o => placed[o.id] !== undefined).map(o => ({ id: o.id, x: placed[o.id]! })),
  );

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded }) }), [encoded]);

  const update = (next: Record<string, number>) => {
    setPlaced(next);
    setVerdicts(null);
  };

  const onTap = (e: GestureResponderEvent) => {
    if (!live) {
      return;
    }
    const x = snapAxis(axis, strip.xOf(e.nativeEvent.locationX));
    setLast(x);
    if (placed[current.id] === x) {
      update(Object.fromEntries(Object.entries(placed).filter(([k]) => k !== current.id)));
      emit('remove', { id: current.id });
      return;
    }
    update({ ...placed, [current.id]: x });
    emit('place_point', { id: current.id, x });
    const next = objects.findIndex((o, i) => i !== sel && placed[o.id] === undefined);
    if (next >= 0) {
      setSel(next);
    }
  };

  const restart = () => {
    update(Object.fromEntries(Object.entries(placed).filter(([k]) => k !== current.id)));
    emit('restart', { id: current.id });
  };

  const check = () => {
    if (!all) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const v = targets
      ? judgePlacement(
          axisGrid(axis),
          targets.map(tg => ({ kind: 'point' as const, id: tg.id, x: tg.x, y: 0 })),
          objects.map(o => ({ kind: 'point' as const, id: o.id, at: { x: placed[o.id]!, y: 0 } })),
        )
      : null;
    setVerdicts(v?.verdicts ?? null);
    const json = (v?.verdicts ?? []).map(x => (x.ok ? { id: x.id, ok: true } : { id: x.id, ok: false, why: x.why }));
    emit('submitted', { placement: encoded, attempt, ...(v && { isCorrect: v.ok, verdicts: json }) });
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

  const verdictOf = (id: string) => verdicts?.find(v => v.id === id);
  const wrongIds = (verdicts ?? []).filter(x => !x.ok).map(x => x.id);
  const h = P.axisStripHeight;
  const y0 = h / 2;
  const ticks = graduations(axis, line.labelEvery);

  return (
    <View style={ui.panel} testID="point-placer">
      {live && <Text style={ui.readoutLabel}>{t('analysis.grid.axisHint')}</Text>}
      <View style={styles.chips}>
        {objects.map((o, i) => {
          const v = verdictOf(o.id);
          const status = v
            ? v.ok
              ? `✓ ${t('analysis.grid.right')}`
              : `✗ ${t('analysis.grid.wrong')}`
            : placed[o.id] !== undefined
              ? `● ${t('analysis.grid.placed')}`
              : `○ ${t('analysis.grid.toPlace')}`;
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
              testID={`point-object-${o.id}`}
            >
              <Text style={styles.chipLabel}>{o.label}</Text>
              <Text style={styles.chipStatus}>{status}</Text>
            </Pressable>
          );
        })}
      </View>
      <View onLayout={onLayout} style={styles.strip}>
        <Pressable onPress={onTap} disabled={!live} accessibilityLabel={t('analysis.grid.axisA11y')} testID="point-line">
          <Svg width={width} height={h}>
            <Line x1={strip.px(axis.from) - P.pad} x2={strip.px(axis.to) + P.pad} y1={y0} y2={y0} stroke={P.color.axis} strokeWidth={P.axisWidth + 1} />
            {ticks.map(g => (
              <React.Fragment key={`t${g.x}`}>
                <Line
                  x1={strip.px(g.x)}
                  x2={strip.px(g.x)}
                  y1={y0 - (g.labelled ? P.tickHalfLabelled : P.tickHalf)}
                  y2={y0 + (g.labelled ? P.tickHalfLabelled : P.tickHalf)}
                  stroke={P.color.axis}
                  strokeWidth={P.axisWidth}
                />
                {g.labelled && (
                  <SvgText x={strip.px(g.x)} y={y0 + P.tickHalfLabelled + P.labelSize + 2} fontSize={P.labelSize} fill={P.color.guide} textAnchor="middle">
                    {minus(coordText(g.x))}
                  </SvgText>
                )}
              </React.Fragment>
            ))}
            {points.map((q, i) => (
              <React.Fragment key={`p${i}`}>
                <Circle cx={strip.px(q.x)} cy={y0} r={P.markerRadius - 1} fill={P.color.marker} />
                <SvgText x={strip.px(q.x)} y={y0 - P.tickHalfLabelled - 4} fontSize={P.labelSize} fill={P.color.marker} textAnchor="middle">
                  {q.label}
                </SvgText>
              </React.Fragment>
            ))}
            {p.showSolution &&
              (targets ?? []).map(tg => (
                <Circle key={`s${tg.id}`} cx={strip.px(tg.x)} cy={y0} r={P.markerRadius + 3} fill="none" stroke={P.color.positive} strokeDasharray={P.dash} />
              ))}
            {objects.map(o => {
              const x = placed[o.id];
              if (x === undefined) {
                return null;
              }
              const v = verdictOf(o.id);
              const color = v ? (v.ok ? P.color.positive : P.color.negative) : P.color.tangent;
              const cx = strip.px(x);
              const r = P.markerRadius;
              const mark = v && !v.ok ? '✗' : v ? '✓' : '';
              return (
                <React.Fragment key={o.id}>
                  {/* A wrong point is a square, a right or unchecked one a disc: not colour alone. */}
                  {v && !v.ok ? (
                    <Rect x={cx - r} y={y0 - r} width={r * 2} height={r * 2} fill={color} testID={`point-mark-${o.id}`} />
                  ) : (
                    <Circle cx={cx} cy={y0} r={r} fill={color} testID={`point-mark-${o.id}`} />
                  )}
                  <SvgText x={cx} y={y0 - P.tickHalfLabelled - P.labelSize} fontSize={P.labelSize + 1} fill={color} textAnchor="middle">
                    {`${o.label} ${mark}`.trim()}
                  </SvgText>
                </React.Fragment>
              );
            })}
          </Svg>
        </Pressable>
      </View>
      {/* The graduation he touched, as the paper writes it: its own LTR line. */}
      {live && last !== null && (
        <Text style={styles.readout} testID="point-readout">
          {minus(coordText(last))}
        </Text>
      )}
      {verdicts &&
        (wrongIds.length === 0 ? (
          <Note tone="success" text={t('analysis.grid.correct')} testID="point-correct" />
        ) : (
          <Note tone="danger" text={t('analysis.grid.incorrect')} testID="point-wrong" />
        ))}
      {live && (
        <View style={styles.actions}>
          {placed[current.id] !== undefined && <ActionButton label={t('analysis.grid.restart')} onPress={restart} testID="point-restart" />}
          <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!all} primary testID="point-check" />
        </View>
      )}
      {live && !all && <Text style={ui.readoutLabel}>{t('analysis.grid.fillAll')}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs, direction: 'ltr' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  chipOn: { borderColor: theme.plot.color.curve, borderWidth: P.chipOnBorder },
  chipLabel: { fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary, writingDirection: 'ltr' },
  chipStatus: { color: theme.color.textSecondary },
  strip: { direction: 'ltr' },
  readout: { textAlign: 'center', writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
