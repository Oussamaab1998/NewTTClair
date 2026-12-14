/**
 * The complex plane (pack J4, `comp.ComplexPlane`; the owner chose mockup A
 * «Repère + affixes», docs/content/PACK_J_PLAN.md (c) J4): a repère with its
 * Re and Im axes and its grid, the paper's points and the segments, lines,
 * half-lines and circles between them, and the points he places. He taps a
 * crossing and the point snaps to it; its affix is written under the plane
 * as the paper writes it (z_A = 2 + 3i, its own left-to-right line).
 *
 * «Vérifier» sends the placement as one line (`A(2;3) B(1;-2)`, the line of
 * comp.PointPlacer, src/engine/placement.ts): the board judges it
 * (src/method/placeLine.ts); with `targets` (task mode) the engine checks it
 * here and each point gets ✓ or ✗ (a shape and a word, never colour alone).
 *
 * Readonly and replay draw a recorded placement (`placed`, or the snapshot's)
 * with no touch and no event. Nothing is computed while a finger moves: a
 * tap is resolved once, on release.
 */
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Circle, Line, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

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
import { gridHeight, yOfPixel } from '../analysis/GridPlacer';
import { PlotCanvas } from '../analysis/PlotCanvas';
import type { View as PlotView } from '../analysis/plot';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import type { ComplexPlaneProps } from './complexPlaneSchema';

const P = theme.plot;
const SnapshotSchema = z.object({ placed: z.string() });
const MINUS = '\u2212';
const NO_POINT = { id: '' } as const;
/** The units on the axes, as on paper (math, not UI text). */
const UNIT_RE = '1';
const UNIT_IM = 'i';
/** The placement without one point. */
const without = (all: Record<string, Placed>, id: string): Record<string, Placed> =>
  Object.fromEntries(Object.entries(all).filter(([k]) => k !== id));

/** An affix as the paper writes it: 2 + 3i, −i, 1,5 − 2i, 0. */
export function affixText(re: number, im: number): string {
  const r = Math.round(re * 1e9) / 1e9;
  const m = Math.round(im * 1e9) / 1e9;
  const num = (v: number) => coordText(Math.abs(v));
  const imPart = (v: number) => (Math.abs(v) === 1 ? 'i' : `${num(v)}i`);
  if (m === 0) {
    return r < 0 ? `${MINUS}${num(r)}` : num(r);
  }
  if (r === 0) {
    return m < 0 ? `${MINUS}${imPart(m)}` : imPart(m);
  }
  return `${r < 0 ? MINUS : ''}${num(r)} ${m < 0 ? MINUS : '+'} ${imPart(m)}`;
}

/** What he sees under the plane for a point: z_A = 2 + 3i. */
export const affixLine = (label: string, at: Pt): string => `z_${label} = ${affixText(at.x, at.y)}`;

export function ComplexPlane(p: ViewProps<ComplexPlaneProps>) {
  const { t } = useTranslation();
  const { place, points, objects, targets } = p.props;
  const grid = useMemo<Grid>(
    () => ({
      x: [p.props.grid.re[0]!, p.props.grid.re[1]!],
      y: [p.props.grid.im[0]!, p.props.grid.im[1]!],
      stepX: p.props.grid.step,
      stepY: p.props.grid.step,
    }),
    [p.props.grid],
  );
  const live = p.mode === 'interactive' && place.length > 0;
  const emit = useEmit('ComplexPlane', p);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const raw = s.success ? s.data.placed : p.props.placed;
    const list = raw ? decodePlacement(raw) ?? [] : [];
    return Object.fromEntries(list.filter(x => x.kind === 'point' && place.some(o => o.id === x.id)).map(x => [x.id, x]));
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [placed, setPlaced] = useState<Record<string, Placed>>(initial);
  const [sel, setSel] = useState(() => Math.max(0, place.findIndex(o => !initial[o.id])));
  const [verdicts, setVerdicts] = useState<ObjectVerdict[] | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const viewRef = useRef<PlotView | null>(null);
  const height = gridHeight(width, grid);
  // No point to place: a picture (help levels), drawn readonly.
  const current = place[sel] ?? place[0] ?? NO_POINT;
  const all = place.every(o => placed[o.id]);
  const encoded = encodePlacement(place.map(o => placed[o.id]).filter((x): x is Placed => x !== undefined));
  const labelOf = (id: string) => place.find(o => o.id === id)?.label ?? points.find(q => q.id === id)?.label ?? id;

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded }) }), [encoded]);

  const update = (next: Record<string, Placed>) => {
    setPlaced(next);
    setVerdicts(null);
  };

  const onTap = (e: GestureResponderEvent) => {
    const v = viewRef.current;
    if (!live || !v) {
      return;
    }
    const at = snap(grid, v.xOf(e.nativeEvent.locationX), yOfPixel(v, e.nativeEvent.locationY));
    const before = placed[current.id];
    if (before && before.at.x === at.x && before.at.y === at.y) {
      update(without(placed, current.id));
      emit('remove', { id: current.id });
      return;
    }
    update({ ...placed, [current.id]: { kind: 'point', id: current.id, at } });
    emit('place_point', { id: current.id, re: at.x, im: at.y });
    const next = place.findIndex((o, i) => i !== sel && !placed[o.id]);
    if (next >= 0) {
      setSel(next);
    }
  };

  const check = () => {
    if (!all) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const list = place.map(o => placed[o.id]!);
    const goal: PlaceTarget[] | null = targets ? targets.map(x => ({ kind: 'point', id: x.id, x: x.re, y: x.im })) : null;
    const v = goal ? judgePlacement(grid, goal, list) : null;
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
  const onView = useCallback((v: PlotView) => {
    viewRef.current = v;
  }, []);

  /** Where a point is: the paper's, or his once placed. */
  const at = (id: string): Pt | null => {
    const q = points.find(x => x.id === id);
    if (q) {
      return { x: q.re, y: q.im };
    }
    return placed[id]?.at ?? null;
  };
  const verdictOf = (id: string) => verdicts?.find(x => x.id === id);

  const overlay = (v: PlotView) => {
    const seg = (a: Pt, b: Pt, k: string, far: [number, number]) => {
      const [lo, hi] = far;
      const x1 = v.px(a.x + lo * (b.x - a.x));
      const y1 = v.py(a.y + lo * (b.y - a.y));
      const x2 = v.px(a.x + hi * (b.x - a.x));
      const y2 = v.py(a.y + hi * (b.y - a.y));
      return <Line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={P.color.guide} strokeWidth={P.guideWidth + 0.5} testID={`cplane-${k}`} />;
    };
    return (
      <>
        <GridLines v={v} g={grid} />
        {/* The axes' names and units, as on paper: Re, Im, 1 and i. */}
        <SvgText x={v.px(grid.x[1]) - 4} y={v.py(0) - 6} fontSize={P.labelSize} textAnchor="end" fill={P.color.marker}>
          {t('complexPlane.re')}
        </SvgText>
        <SvgText x={v.px(0) + 6} y={v.py(grid.y[1]) + 12} fontSize={P.labelSize} fill={P.color.marker}>
          {t('complexPlane.im')}
        </SvgText>
        <SvgText x={v.px(grid.stepX)} y={v.py(0) + 14} fontSize={P.labelSize} textAnchor="middle" fill={P.color.marker}>
          {UNIT_RE}
        </SvgText>
        <SvgText x={v.px(0) - 6} y={v.py(grid.stepY) + 4} fontSize={P.labelSize} textAnchor="end" fill={P.color.marker}>
          {UNIT_IM}
        </SvgText>
        {objects.map((o, i) => {
          if ('circle' in o) {
            const c = at(o.circle.centre);
            const q = at(o.circle.through);
            if (!c || !q) {
              return null;
            }
            const r = Math.abs(v.px(c.x + Math.hypot(q.x - c.x, q.y - c.y)) - v.px(c.x));
            return <Circle key={`o${i}`} cx={v.px(c.x)} cy={v.py(c.y)} r={r} fill="none" stroke={P.color.guide} strokeWidth={P.guideWidth + 0.5} testID={`cplane-o${i}`} />;
          }
          if ('polygon' in o) {
            const ps = o.polygon.map(at);
            if (ps.some(x => x === null)) {
              return null;
            }
            return (
              <Polygon
                key={`o${i}`}
                points={(ps as Pt[]).map(x => `${v.px(x.x)},${v.py(x.y)}`).join(' ')}
                fill="none"
                stroke={P.color.guide}
                strokeWidth={P.guideWidth + 0.5}
                strokeDasharray={P.dash}
                testID={`cplane-o${i}`}
              />
            );
          }
          const pair = 'segment' in o ? o.segment : 'line' in o ? o.line : o.ray;
          const a = at(pair[0]);
          const b = at(pair[1]);
          if (!a || !b) {
            return null;
          }
          return seg(a, b, `o${i}`, 'segment' in o ? [0, 1] : 'ray' in o ? [0, 60] : [-60, 60]);
        })}
        {points.map(q => (
          <React.Fragment key={`p${q.id}`}>
            <Circle cx={v.px(q.re)} cy={v.py(q.im)} r={P.markerRadius - 1} fill={P.color.marker} />
            <SvgText x={v.px(q.re) + 6} y={v.py(q.im) - 6} fontSize={P.labelSize} fill={P.color.marker}>
              {q.label ?? q.id}
            </SvgText>
          </React.Fragment>
        ))}
        {p.showSolution &&
          (targets ?? []).map(tg => (
            <Circle key={`s${tg.id}`} cx={v.px(tg.re)} cy={v.py(tg.im)} r={P.markerRadius + 3} fill="none" stroke={P.color.positive} strokeDasharray={P.dash} />
          ))}
        {place.map(o => {
          const x = placed[o.id];
          if (!x) {
            return null;
          }
          const verdict = verdictOf(o.id);
          const color = verdict ? (verdict.ok ? P.color.positive : P.color.negative) : P.color.tangent;
          const cx = v.px(x.at.x);
          const cy = v.py(x.at.y);
          const r = P.markerRadius;
          const mark = verdict && !verdict.ok ? '✗' : verdict ? '✓' : '';
          return (
            <React.Fragment key={o.id}>
              {/* A wrong point is a square, a right or unchecked one a disc: not colour alone. */}
              {verdict && !verdict.ok ? (
                <Rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={color} testID={`cplane-mark-${o.id}`} />
              ) : (
                <Circle cx={cx} cy={cy} r={r} fill={color} testID={`cplane-mark-${o.id}`} />
              )}
              <SvgText x={cx + 7} y={cy - 7} fontSize={P.labelSize + 1} fill={color}>
                {`${o.label ?? o.id} ${mark}`.trim()}
              </SvgText>
            </React.Fragment>
          );
        })}
      </>
    );
  };

  const wrongIds = (verdicts ?? []).filter(x => !x.ok).map(x => x.id);

  return (
    <View style={ui.panel} testID="complex-plane">
      {live && <Text style={ui.readoutLabel}>{t('analysis.grid.pointHint')}</Text>}
      <View style={styles.chips}>
        {place.map((o, i) => {
          const v = verdictOf(o.id);
          const x = placed[o.id];
          const status = v ? (v.ok ? `✓ ${t('analysis.grid.right')}` : `✗ ${t('analysis.grid.wrong')}`) : x ? `● ${t('analysis.grid.placed')}` : `○ ${t('analysis.grid.toPlace')}`;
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
              testID={`cplane-point-${o.id}`}
            >
              <Text style={styles.chipLabel}>{labelOf(o.id)}</Text>
              <Text style={styles.chipStatus}>{status}</Text>
            </Pressable>
          );
        })}
      </View>
      <View onLayout={onLayout}>
        <Pressable onPress={onTap} disabled={!live} accessibilityLabel={t('complexPlane.a11y')} testID="cplane-board">
          <PlotCanvas domain={grid.x} range={grid.y} curves={[]} height={height} overlay={overlay} onView={onView} />
        </Pressable>
      </View>
      {/* Each placed point's affix, as the paper writes it: its own LTR line. */}
      {place.some(o => placed[o.id]) && (
        <View style={styles.affixes}>
          {place.map(o => {
            const x = placed[o.id];
            return x ? (
              <Text key={o.id} style={styles.affix} testID={`cplane-affix-${o.id}`}>
                {affixLine(labelOf(o.id), x.at)}
              </Text>
            ) : null;
          })}
        </View>
      )}
      {verdicts &&
        (wrongIds.length === 0 ? (
          <Note tone="success" text={t('analysis.grid.correct')} testID="cplane-correct" />
        ) : (
          <Note tone="danger" text={t('analysis.grid.incorrect')} testID="cplane-wrong" />
        ))}
      {live && (
        <View style={styles.actions}>
          {placed[current.id] && (
            <ActionButton
              label={t('analysis.grid.restart')}
              onPress={() => {
                update(without(placed, current.id));
                emit('restart', { id: current.id });
              }}
              testID="cplane-restart"
            />
          )}
          <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!all} primary testID="cplane-check" />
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

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs, direction: 'ltr' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  chipOn: { borderColor: theme.plot.color.curve, borderWidth: P.chipOnBorder },
  chipLabel: { fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary, writingDirection: 'ltr' },
  chipStatus: { color: theme.color.textSecondary },
  affixes: { alignItems: 'center', gap: theme.space.xs, direction: 'ltr' },
  affix: { writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
