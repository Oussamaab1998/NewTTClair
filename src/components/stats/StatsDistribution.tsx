/**
 * A statistics chart (pack L, `comp.StatsDistribution`; the owner chose
 * mockup A «Je tape sur la grille», docs/content/PACK_L_PLAN.md (c)).
 * Slice L1: the scatter mode. A repère with the paper's graduations; the
 * cloud, mean points (G, G1, G2) and fitted lines already drawn; and one task:
 *
 * - `cloud`: he taps each point of the table on a crossing (M1, M2 … in the
 *   order he taps; a tap on one of his points takes it away);
 * - `point`: one tap places the mean point (a tap on it takes it away);
 * - `line`: two taps, two points of the line; a third starts again.
 *
 * «Vérifier» sends one line (src/engine/placement.ts: `M1(1;12) M2(2;15)`,
 * `G(3,5;20)`, `(D):(0;8)(8;32)`); the board judges it
 * (src/method/placeLine.ts). With `targets` (task mode) the engine checks it
 * here: ✓ or ✗, a shape and a word, never colour alone.
 *
 * Readonly and replay draw `placed` (or the snapshot's) with no touch and no
 * event. A tap is resolved once, on release.
 */
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import { coordText, decodePlacement, encodePlacement, judgePlacement, snap, type Grid, type Placed, type Pt } from '../../engine/placement';
import { judgeCloud } from '../../engine/stats';
import { gridHeight, yOfPixel } from '../analysis/GridPlacer';
import { PlotCanvas } from '../analysis/PlotCanvas';
import type { View as PlotView } from '../analysis/plot';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import type { StatsDistributionProps } from './statsDistributionSchema';

const P = theme.plot;
const SnapshotSchema = z.object({ placed: z.string() });

/** The graduations to number: every square up to 10, then every 2nd, 4th… */
export function labelEvery(squares: number): number {
  let k = 1;
  while (squares / k > 10) {
    k *= 2;
  }
  return k;
}

/** His placement read back for his task (points of the cloud, the mean point, the line). */
export function readPlaced(task: StatsDistributionProps['task'], raw: string | undefined): Placed[] {
  if (!task || !raw) {
    return [];
  }
  const list = decodePlacement(raw) ?? [];
  if (task.draw === 'line') {
    return list.filter(x => x.kind === 'line' && x.id === task.id).slice(0, 1);
  }
  if (task.draw === 'point') {
    return list.filter(x => x.kind === 'point' && x.id === task.id).slice(0, 1);
  }
  return list.filter(x => x.kind === 'point').slice(0, task.count ?? 0);
}

/** The verdict of his drawing against the engine's targets (task mode): null when no targets. */
export function checkDrawing(
  props: Pick<StatsDistributionProps, 'task' | 'targets'>,
  grid: Grid,
  placed: readonly Placed[],
): { ok: boolean; wrong: string[] } | null {
  const { task, targets } = props;
  if (!task || !targets) {
    return null;
  }
  if (task.draw === 'cloud' && targets.cloud) {
    const pts = placed.filter((x): x is Extract<Placed, { kind: 'point' }> => x.kind === 'point');
    const v = judgeCloud(grid, targets.cloud, pts);
    return { ok: v === null, wrong: v?.id ? [v.id] : v ? [task.id] : [] };
  }
  if (task.draw === 'point' && targets.point) {
    const v = judgePlacement(grid, [{ kind: 'point', id: task.id, ...targets.point }], placed);
    return { ok: v.ok, wrong: v.verdicts.filter(x => !x.ok).map(x => x.id) };
  }
  if (task.draw === 'line' && targets.line) {
    const t = { kind: 'line' as const, id: task.id, slope: targets.line.a, through: { x: 0, y: targets.line.b }, anchor: 'any' as const };
    const v = judgePlacement(grid, [t], placed);
    return { ok: v.ok, wrong: v.verdicts.filter(x => !x.ok).map(x => x.id) };
  }
  return null;
}

/** The part of y = a·x + b inside the grid's box (Liang–Barsky), or null. */
export function clipLine(g: Grid, a: number, b: number): [Pt, Pt] | null {
  let t0 = g.x[0];
  let t1 = g.x[1];
  if (a === 0) {
    return b >= g.y[0] && b <= g.y[1] ? [{ x: t0, y: b }, { x: t1, y: b }] : null;
  }
  // x where the line meets the bottom and the top.
  const xa = (g.y[0] - b) / a;
  const xb = (g.y[1] - b) / a;
  t0 = Math.max(t0, Math.min(xa, xb));
  t1 = Math.min(t1, Math.max(xa, xb));
  return t0 < t1 ? [{ x: t0, y: a * t0 + b }, { x: t1, y: a * t1 + b }] : null;
}

export function StatsDistribution(p: ViewProps<StatsDistributionProps>) {
  const { t } = useTranslation();
  const { task, cloud, marks, lines } = p.props;
  const grid = useMemo<Grid>(
    () => ({ x: [p.props.grid.x[0]!, p.props.grid.x[1]!], y: [p.props.grid.y[0]!, p.props.grid.y[1]!], stepX: p.props.grid.stepX, stepY: p.props.grid.stepY }),
    [p.props.grid],
  );
  const live = p.mode === 'interactive' && task !== undefined;
  const emit = useEmit('StatsDistribution', p);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    return readPlaced(task, s.success ? s.data.placed : p.props.placed);
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [placed, setPlaced] = useState<Placed[]>(initial);
  /** A line's first tap, waiting for the second. */
  const [first, setFirst] = useState<Pt | null>(null);
  const [verdict, setVerdict] = useState<{ ok: boolean; wrong: string[] } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const viewRef = useRef<PlotView | null>(null);
  const height = gridHeight(width, grid);
  const encoded = encodePlacement(placed);
  const need = task?.draw === 'cloud' ? task.count ?? 0 : 1;
  const all = placed.length >= need;

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded }) }), [encoded]);

  const update = (next: Placed[]) => {
    setPlaced(next);
    setVerdict(null);
  };

  const onTap = (e: GestureResponderEvent) => {
    const v = viewRef.current;
    if (!live || !v || !task) {
      return;
    }
    const at = snap(grid, v.xOf(e.nativeEvent.locationX), yOfPixel(v, e.nativeEvent.locationY));
    const same = (q: Pt) => q.x === at.x && q.y === at.y;
    if (task.draw === 'line') {
      if (!first) {
        setFirst(at);
        update([]);
        emit('line_point', { id: task.id, k: 1, x: at.x, y: at.y });
        return;
      }
      if (same(first)) {
        setFirst(null);
        emit('remove', { id: task.id });
        return;
      }
      update([{ kind: 'line', id: task.id, at: first, to: at }]);
      setFirst(null);
      emit('line_point', { id: task.id, k: 2, x: at.x, y: at.y });
      return;
    }
    const hit = placed.find(x => x.kind === 'point' && same(x.at));
    if (hit) {
      update(placed.filter(x => x !== hit));
      emit('remove', { id: hit.id });
      return;
    }
    if (task.draw === 'point') {
      update([{ kind: 'point', id: task.id, at }]);
      emit('place_point', { id: task.id, x: at.x, y: at.y });
      return;
    }
    if (placed.length >= need) {
      return;
    }
    // The first free name M1, M2 … (a removed point frees its name).
    let k = 1;
    while (placed.some(x => x.id === `${task.id}${k}`)) {
      k++;
    }
    const id = `${task.id}${k}`;
    update([...placed, { kind: 'point', id, at }]);
    emit('place_point', { id, x: at.x, y: at.y });
  };

  const check = () => {
    if (!all) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const v = checkDrawing(p.props, grid, placed);
    setVerdict(v);
    emit('submitted', { placement: encoded, attempt, ...(v && { isCorrect: v.ok, wrong: v.wrong }) });
    if (v && live) {
      p.onResult?.({ correct: v.ok, details: { placement: encoded } });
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

  /** A line y = a x + b cut to the grid. */
  const fitLine = (v: PlotView, a: number, b: number, k: string, color: string, dash?: string) => {
    const c = clipLine(grid, a, b);
    return c ? (
      <Line
        key={k}
        x1={v.px(c[0].x)}
        y1={v.py(c[0].y)}
        x2={v.px(c[1].x)}
        y2={v.py(c[1].y)}
        stroke={color}
        strokeWidth={P.curveWidth}
        {...(dash !== undefined && { strokeDasharray: dash })}
        testID={`stats-${k}`}
      />
    ) : null;
  };

  const overlay = (v: PlotView) => {
    const sx = labelEvery((grid.x[1] - grid.x[0]) / grid.stepX);
    const sy = labelEvery((grid.y[1] - grid.y[0]) / grid.stepY);
    const xs: number[] = [];
    for (let k = 0; grid.x[0] + k * grid.stepX <= grid.x[1] + 1e-9; k++) {
      xs.push(grid.x[0] + k * grid.stepX);
    }
    const ys: number[] = [];
    for (let k = 0; grid.y[0] + k * grid.stepY <= grid.y[1] + 1e-9; k++) {
      ys.push(grid.y[0] + k * grid.stepY);
    }
    const top = v.py(grid.y[1]);
    const bottom = v.py(grid.y[0]);
    const left = v.px(grid.x[0]);
    const right = v.px(grid.x[1]);
    const his = verdict?.wrong ?? [];
    const lineHis = placed.find((x): x is Extract<Placed, { kind: 'line' }> => x.kind === 'line');
    return (
      <>
        {xs.map(x => (
          <Line key={`gx${x}`} x1={v.px(x)} x2={v.px(x)} y1={top} y2={bottom} stroke={theme.color.gridLine} strokeWidth={P.guideWidth} />
        ))}
        {ys.map(y => (
          <Line key={`gy${y}`} x1={left} x2={right} y1={v.py(y)} y2={v.py(y)} stroke={theme.color.gridLine} strokeWidth={P.guideWidth} />
        ))}
        {/* The axes at the grid's bottom and left, numbered as on paper. */}
        <Line x1={left} x2={right} y1={bottom} y2={bottom} stroke={P.color.marker} strokeWidth={P.axisWidth} />
        <Line x1={left} x2={left} y1={top} y2={bottom} stroke={P.color.marker} strokeWidth={P.axisWidth} />
        {xs.filter((_, i) => i % sx === 0).map(x => (
          <SvgText key={`lx${x}`} x={v.px(x)} y={bottom + 12} fontSize={P.labelSize - 2} textAnchor="middle" fill={P.color.marker}>
            {coordText(x)}
          </SvgText>
        ))}
        {ys.filter((_, i) => i % sy === 0).map(y => (
          <SvgText key={`ly${y}`} x={left - 3} y={v.py(y) + 4} fontSize={P.labelSize - 2} textAnchor="end" fill={P.color.marker}>
            {coordText(y)}
          </SvgText>
        ))}
        {lines.map((l, i) => fitLine(v, l.a, l.b, `line${i}`, P.color.guide))}
        {lines.map((l, i) => {
          const c = clipLine(grid, l.a, l.b);
          return c ? (
            <SvgText key={`ll${i}`} x={v.px(c[1].x) - 4} y={v.py(c[1].y) + 14} fontSize={P.labelSize} textAnchor="end" fill={P.color.guide}>
              {l.label}
            </SvgText>
          ) : null;
        })}
        {cloud.map((q, i) => (
          <Circle key={`c${i}`} cx={v.px(q.x)} cy={v.py(q.y)} r={P.markerRadius - 1} fill={P.color.marker} testID={`stats-cloud-${i}`} />
        ))}
        {marks.map(m => (
          <React.Fragment key={`m${m.label}`}>
            <Rect x={v.px(m.x) - P.markerRadius} y={v.py(m.y) - P.markerRadius} width={P.markerRadius * 2} height={P.markerRadius * 2} fill={P.color.marker} />
            <SvgText x={v.px(m.x) + 7} y={v.py(m.y) - 7} fontSize={P.labelSize} fill={P.color.marker}>
              {m.label}
            </SvgText>
          </React.Fragment>
        ))}
        {p.showSolution && p.props.targets?.line && fitLine(v, p.props.targets.line.a, p.props.targets.line.b, 'solution', P.color.positive, P.dash)}
        {first && <Circle cx={v.px(first.x)} cy={v.py(first.y)} r={P.markerRadius} fill={P.color.tangent} testID="stats-first" />}
        {lineHis &&
          fitLineThrough(v, grid, lineHis.at, lineHis.to, his.length > 0 ? P.color.negative : verdict ? P.color.positive : P.color.tangent, his.length > 0 ? P.dash : undefined)}
        {lineHis &&
          [lineHis.at, lineHis.to].map((q, i) => <Circle key={`lp${i}`} cx={v.px(q.x)} cy={v.py(q.y)} r={P.markerRadius} fill={P.color.tangent} />)}
        {placed
          .filter((x): x is Extract<Placed, { kind: 'point' }> => x.kind === 'point')
          .map(x => {
            const bad = his.includes(x.id) || (verdict !== null && !verdict.ok && task?.draw !== 'cloud');
            const color = verdict ? (bad ? P.color.negative : P.color.positive) : P.color.tangent;
            const cx = v.px(x.at.x);
            const cy = v.py(x.at.y);
            const r = P.markerRadius;
            return (
              <React.Fragment key={x.id}>
                {/* A wrong point is a square, a right or unchecked one a disc: not colour alone. */}
                {bad ? (
                  <Rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={color} testID={`stats-mark-${x.id}`} />
                ) : (
                  <Circle cx={cx} cy={cy} r={r} fill={color} testID={`stats-mark-${x.id}`} />
                )}
                {task?.draw === 'point' && (
                  <SvgText x={cx + 7} y={cy - 7} fontSize={P.labelSize + 1} fill={color}>
                    {`${task.label} ${verdict ? (bad ? '✗' : '✓') : ''}`.trim()}
                  </SvgText>
                )}
              </React.Fragment>
            );
          })}
      </>
    );
  };

  const hint = !task
    ? null
    : task.draw === 'cloud'
      ? t('statsDistribution.cloudHint')
      : task.draw === 'point'
        ? t('statsDistribution.pointHint', { name: task.label })
        : t(first ? 'statsDistribution.lineSecond' : 'statsDistribution.lineHint', { name: task.label });

  return (
    <View style={ui.panel} testID="stats-distribution">
      {live && hint && <Text style={ui.readoutLabel}>{hint}</Text>}
      {task?.draw === 'cloud' && (
        <Text style={styles.count} testID="stats-count">
          {t('statsDistribution.count', { n: placed.length, count: task.count ?? 0 })}
        </Text>
      )}
      {(p.props.yLabel !== undefined || p.props.xLabel !== undefined) && (
        <Text style={styles.axisName}>{[p.props.yLabel, p.props.xLabel].filter(Boolean).join('   ·   ')}</Text>
      )}
      <View onLayout={onLayout}>
        <Pressable onPress={onTap} disabled={!live} accessibilityLabel={t('statsDistribution.a11y')} testID="stats-board">
          <PlotCanvas domain={grid.x} range={grid.y} curves={[]} height={height} overlay={overlay} onView={onView} />
        </Pressable>
      </View>
      {verdict &&
        (verdict.ok ? (
          <Note tone="success" text={t('analysis.grid.correct')} testID="stats-correct" />
        ) : (
          <Note tone="danger" text={t('analysis.grid.incorrect')} testID="stats-wrong" />
        ))}
      {live && (
        <View style={styles.actions}>
          {(placed.length > 0 || first) && (
            <ActionButton
              label={t('analysis.grid.restart')}
              onPress={() => {
                update([]);
                setFirst(null);
                emit('restart', { id: task!.id });
              }}
              testID="stats-restart"
            />
          )}
          <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!all} primary testID="stats-check" />
        </View>
      )}
      {live && !all && <Text style={ui.readoutLabel}>{t('analysis.grid.fillAll')}</Text>}
    </View>
  );
}

/** His line through his two taps, cut to the grid (vertical: up the grid). */
function fitLineThrough(v: PlotView, g: Grid, a: Pt, b: Pt, color: string, dash?: string) {
  const common = { stroke: color, strokeWidth: P.curveWidth, testID: 'stats-his-line', ...(dash !== undefined && { strokeDasharray: dash }) };
  if (a.x === b.x) {
    return <Line x1={v.px(a.x)} x2={v.px(a.x)} y1={v.py(g.y[0])} y2={v.py(g.y[1])} {...common} />;
  }
  const s = (b.y - a.y) / (b.x - a.x);
  const c = clipLine(g, s, a.y - s * a.x);
  return c ? <Line x1={v.px(c[0].x)} y1={v.py(c[0].y)} x2={v.px(c[1].x)} y2={v.py(c[1].y)} {...common} /> : null;
}

const styles = StyleSheet.create({
  count: { color: theme.color.textSecondary, writingDirection: 'ltr', textAlign: 'center' },
  axisName: { color: theme.color.textSecondary, fontSize: theme.font.size.caption, writingDirection: 'ltr', textAlign: 'center' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
