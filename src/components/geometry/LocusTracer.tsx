/**
 * The moving point and its trace (pack H3, `comp.LocusTracer`; the owner
 * chose mockup A «Je bouge, ça trace», docs/content/PACK_H_PLAN.md (f) 1).
 *
 * - He drags M along its path with his finger (a circle, a segment, a line
 *   of the figure); M jumps from step to step (6° on a circle), and N = f(M)
 *   moves with it and leaves dots behind. Every step was computed once from
 *   the engine (locusModel.ts): nothing is computed while the finger moves
 *   but the nearest step.
 * - The bar says how much of the path he has gone over; past `cover` the
 *   board's cards ask him to name the set (`trace_completed`, once). A point
 *   taken away from the path («privé de A») is never reached, and its image
 *   is an empty ring with a line in words.
 * - Shapes carry the meaning, never colour alone: M a round handle, N a
 *   diamond, the trace dots, a missing point an empty ring.
 * - Events: `trace_moved` on release (coverage in %, M's step),
 *   `trace_completed`, `trace_reset`, `fold_toggled`.
 *
 * Readonly and replay draw the recorded trace (the snapshot) with no touch
 * and no event; the strip still opens there (a view, not an answer).
 */
import React, { useImperativeHandle, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, G, Polygon, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import type { P2 } from '../../engine/geo2d';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import { figureOf, FigureDrawing } from './GeometryCanvas';
import { fitView, heightFor, type GeoView } from './geoView';
import type { GeometryCanvasProps } from './geometryCanvasSchema';
import { coverageOf, dragTo, locusModel, nearestStep, type LocusModel, type LocusSpec } from './locusModel';
import type { LocusTracerProps } from './locusTracerSchema';

const P = theme.plot;
const G0 = P.geo;
const HANDLE = 9;
const DIAMOND = 7;
const DOT = 2.4;

const SnapshotSchema = z.object({
  visited: z.array(z.number().int().min(0)).optional(),
  at: z.number().int().min(0).optional(),
  done: z.boolean().optional(),
  folded: z.boolean().optional(),
});

/** The figure, the trace's steps and the box that holds both (once per props). */
export function locusOf(props: LocusTracerProps) {
  const model = locusModel(props as unknown as LocusSpec);
  const fig = figureOf({ ...(props as unknown as GeometryCanvasProps), place: undefined, steps: undefined, grid: undefined } as unknown as GeometryCanvasProps);
  const all = [...model.m, ...model.n, ...model.missing.map(x => x.at)].filter((p): p is P2 => p !== null);
  const box = {
    x0: Math.min(fig.box.x0, ...all.map(p => p.x)),
    x1: Math.max(fig.box.x1, ...all.map(p => p.x)),
    y0: Math.min(fig.box.y0, ...all.map(p => p.y)),
    y1: Math.max(fig.box.y1, ...all.map(p => p.y)),
  };
  return { model, fig: { ...fig, box }, box };
}

const firstStep = (m: LocusModel): number => Math.max(0, m.m.findIndex(p => p !== null));

export function LocusTracer(p: ViewProps<LocusTracerProps>) {
  const { t } = useTranslation();
  const props = p.props;
  const live = p.mode === 'interactive';
  const emit = useEmit('LocusTracer', p);
  const { model, fig, box } = useMemo(() => locusOf(props), [props]);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const snap = s.success ? s.data : {};
    const ok = (i: number) => i < model.m.length && model.m[i] !== null;
    const at = snap.at !== undefined && ok(snap.at) ? snap.at : firstStep(model);
    return { visited: new Set([at, ...(snap.visited ?? []).filter(ok)]), at, done: snap.done ?? false, folded: snap.folded ?? props.folded };
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [visited, setVisited] = useState<ReadonlySet<number>>(initial.visited);
  const [at, setAt] = useState(initial.at);
  const [done, setDone] = useState(initial.done);
  const [folded, setFolded] = useState(initial.folded);
  const [width, setWidth] = useState<number>(P.defaultWidth);

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ visited: [...visited].sort((a, b) => a - b), at, done, folded }) }), [visited, at, done, folded]);

  const height = folded ? G0.stripHeight : heightFor(box, width, G0.pad, G0.minHeight, G0.maxHeight);
  const view: GeoView = useMemo(() => fitView(box, width, height, folded ? G0.pad / 2 : G0.pad), [box, width, height, folded]);
  const coverage = coverageOf(model, visited);

  // The drag: the step under the finger, and the steps crossed since the last one.
  const state = useRef({ at, visited, done, view, moved: false });
  state.current = { ...state.current, at, visited, done, view };
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => live && !folded,
        onMoveShouldSetPanResponder: () => live && !folded,
        onPanResponderGrant: () => {
          state.current.moved = false;
        },
        onPanResponderMove: e => {
          const s = state.current;
          const q = s.view.model(e.nativeEvent.locationX, e.nativeEvent.locationY);
          const i = nearestStep(model, q);
          const step = i === null ? null : dragTo(model, s.at, s.visited, i);
          if (!step) {
            return;
          }
          const { at: end, visited: next } = step;
          // Kept here too: several moves may come before the next render.
          s.moved = true;
          s.at = end;
          s.visited = next;
          setVisited(next);
          setAt(end);
        },
        onPanResponderRelease: () => {
          const s = state.current;
          if (!s.moved) {
            return;
          }
          const c = coverageOf(model, s.visited);
          emit('trace_moved', { coverage: Math.round(c * 100), at: s.at });
          if (!s.done && c >= props.cover) {
            setDone(true);
            emit('trace_completed', { coverage: Math.round(c * 100) });
          }
        },
      }),
    [live, folded, model, emit, props.cover],
  );

  const reset = () => {
    const a = firstStep(model);
    setVisited(new Set([a]));
    setAt(a);
    emit('trace_reset', {});
  };
  const toggleFold = () => {
    const next = !folded;
    setFolded(next);
    emit('fold_toggled', { folded: next });
  };
  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) {
      setWidth(w);
    }
  };

  const names = { m: props.mover.id, n: props.image.id };
  const m = model.m[at];
  const n = model.n[at];
  return (
    <View style={[ui.panel, folded && styles.strip]} testID="locus-tracer">
      {!folded && <Text style={ui.readoutLabel}>{t(live ? 'analysis.locus.hint' : 'analysis.locus.hintView', names)}</Text>}
      <View onLayout={onLayout} style={styles.board} accessibilityLabel={t('analysis.locus.a11y', names)} {...pan.panHandlers}>
        <Pressable onPress={folded ? toggleFold : undefined} disabled={!folded} testID="locus-board">
          <Svg width={width} height={height}>
            <FigureDrawing fig={fig} view={view} visible={() => true} active={undefined} activeN={undefined} picked={null} />
            {model.m.map((q, i) => {
              const r = q && view.px(q);
              return r ? <Circle key={`pm${i}`} cx={r.x} cy={r.y} r={G0.snapDot} fill={P.color.guide} fillOpacity={0.5} /> : null;
            })}
            {model.n.map((q, i) => {
              const r = q && visited.has(i) ? view.px(q) : null;
              return r ? <Circle key={`tn${i}`} cx={r.x} cy={r.y} r={DOT} fill={P.color.secondCurve} testID={`locus-dot-${i}`} /> : null;
            })}
            {model.missing.map(x => {
              const r = view.px(x.at);
              return (
                <G key={`miss${x.id}`}>
                  <Circle cx={r.x} cy={r.y} r={HANDLE - 3} fill={P.color.surface} stroke={P.color.marker} strokeWidth={G0.stroke} testID={`locus-missing-${x.id}`} />
                </G>
              );
            })}
            {n && <Diamond at={view.px(n)} label={props.image.id} />}
            {m && <Handle at={view.px(m)} label={props.mover.id} />}
          </Svg>
        </Pressable>
      </View>
      {!folded && (
        <>
          <View style={styles.bar} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(coverage * 100) }}>
            <View style={[styles.fill, { width: `${Math.round(coverage * 100)}%` }]} />
          </View>
          <Text style={ui.readoutLabel} testID="locus-cover">
            {t('analysis.locus.cover', { p: Math.round(coverage * 100) })}
          </Text>
          <View style={styles.legendRow}>
            <Text style={styles.legend}>{t('analysis.locus.legendM', names)}</Text>
            <Text style={styles.legend}>{t('analysis.locus.legendN', names)}</Text>
            <Text style={styles.legend}>{t('analysis.locus.legendTrace', names)}</Text>
          </View>
          {done &&
            model.missing.map(x => (
              <Text key={x.id} style={styles.legend} testID={`locus-missing-line-${x.id}`}>
                {t('analysis.locus.missing', { id: x.id, m: props.mover.id })}
              </Text>
            ))}
          {done && (
            <Text style={ui.readoutLabel} testID="locus-done">
              {t('analysis.locus.done', names)}
            </Text>
          )}
          <View style={styles.row}>
            {live && <ActionButton label={t('analysis.locus.reset')} onPress={reset} testID="locus-reset" />}
            <ActionButton label={t('analysis.geo.fold')} onPress={toggleFold} testID="locus-fold" />
          </View>
        </>
      )}
    </View>
  );
}

/** M: a round handle (he holds it). */
function Handle({ at, label }: { at: P2; label: string }) {
  return (
    <G testID="locus-m">
      <Circle cx={at.x} cy={at.y} r={HANDLE} fill={P.color.surface} stroke={P.color.curve} strokeWidth={G0.thick - 1} />
      <Circle cx={at.x} cy={at.y} r={G0.pointRadius} fill={P.color.curve} />
      <SvgText x={at.x + HANDLE + 3} y={at.y - HANDLE} fontSize={G0.nameSize} fontStyle="italic" fill={P.color.curve}>
        {label}
      </SvgText>
    </G>
  );
}

/** N: a diamond (it follows). */
function Diamond({ at, label }: { at: P2; label: string }) {
  const d = DIAMOND;
  const pts = `${at.x},${at.y - d} ${at.x + d},${at.y} ${at.x},${at.y + d} ${at.x - d},${at.y}`;
  return (
    <G testID="locus-n">
      <Polygon points={pts} fill={P.color.secondCurve} stroke={P.color.marker} strokeWidth={G0.thin} />
      <SvgText x={at.x + d + 3} y={at.y - d} fontSize={G0.nameSize} fontStyle="italic" fill={P.color.secondCurve}>
        {label}
      </SvgText>
    </G>
  );
}

const styles = StyleSheet.create({
  strip: { paddingVertical: theme.space.xs },
  board: { alignSelf: 'stretch' },
  bar: { height: theme.space.sm, borderRadius: theme.space.xxs, backgroundColor: P.color.surface, borderWidth: G0.thin, borderColor: P.color.guide, overflow: 'hidden', marginTop: theme.space.xs },
  fill: { height: '100%', backgroundColor: P.color.curve },
  legend: { ...theme.font.small, color: P.color.marker },
  row: { flexDirection: 'row', gap: theme.space.sm, marginTop: theme.space.xs },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', columnGap: theme.space.lg },
});
