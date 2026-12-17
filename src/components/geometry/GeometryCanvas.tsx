/**
 * The plane figure (pack G1, `comp.GeometryCanvas`; the owner chose mockup
 * A «Figure épinglée», docs/content/mockups/geometry-canvas-mockups.html).
 *
 * - It draws the engine's model (src/engine/geo2d.ts): the paper's drawing
 *   is the first position, fitted to the width with one scale across and
 *   up. Names sit away from the segments that meet at a point; the marks
 *   are the paper's (a right angle as a small square, equal lengths as
 *   ticks, parallels as arrows, equal angles as arcs) and each one was
 *   checked true by the engine before the props were accepted.
 * - It folds into a strip (the top of the board): a tap opens it.
 * - `pick`: a tap on a point or a segment writes its name on the line he is
 *   typing (src/components/geometry/figureNames.ts).
 * - `place`: he taps the marked object; the point snaps to the nearest
 *   1/12 of the segment (15° on a circle). «Vérifier» sends one line
 *   (`P[BD]4/12`); with `check` (task mode) the engine judges each point
 *   against the model's own (✓ disc, ✗ square: never colour alone).
 * - `steps`: construction steps shown one by one.
 *
 * Nothing is computed while a finger moves: the figure once per props, a
 * tap once on release. Readonly and replay draw the recorded placement and
 * step (`placed`, or the snapshot's) with no touch and no event; the strip
 * still opens there (a view, not an answer).
 */
import React, { useImperativeHandle, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, G, Line, Path, Polygon, Rect, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import {
  add,
  carrierKey,
  centroid,
  circleIn,
  decodeOn,
  distanceTo,
  encodeOn,
  judgeOn,
  makeModel,
  mul,
  objectName,
  pointOn,
  positionsOf,
  snapCount,
  snapOn,
  unit,
  vec,
  type Carrier,
  type FigObject,
  type LineStyle,
  type Mark,
  type P2,
  type PlaceVerdict,
  type PointDef,
} from '../../engine/geo2d';
import { conicOf, conicPolylines } from '../../engine/conics';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import { sendFigureName } from './figureNames';
import { clipLine, figureBox, fitView, heightFor, labelDir, neighbours, toLine, toSegment, type Dir, type GeoView } from './geoView';
import type { GeometryCanvasProps } from './geometryCanvasSchema';

// Symbols drawn on the figure (math and line samples, not words, so not in i18n).
const MARK_WRONG = ' \u2717';
const ORIGIN = 'O';
const UNIT = '1';
const LINE_OK = '\u2501\u2501 ';
const LINE_OFF = '\u254D\u254D ';

const P = theme.plot;
const G0 = P.geo;
const SnapshotSchema = z.object({ placed: z.string().optional(), step: z.number().int().optional(), folded: z.boolean().optional() });
const WHY_KEY = {
  from_other_end: 'analysis.geo.why.from_other_end',
  off: 'analysis.geo.why.off',
} as const;

type Placing = NonNullable<GeometryCanvasProps['place']>[number];
type Obj = FigObject & { id?: string };

/** The figure: the model's first position, what is drawn, where names go (once per props). */
export function figureOf(props: GeometryCanvasProps) {
  {
    const defs = props.points as unknown as PointDef[];
    const pos = positionsOf(makeModel(defs))[0]!;
    const objects = props.objects as unknown as Obj[];
    const marks = props.marks as unknown as Mark[];
    const shownPoints = defs.filter(d => d.hidden !== true).map(d => d.id);
    const drawnBox = figureBox(pos, [...shownPoints, ...(props.place ?? []).map(x => x.id).filter(id => pos.has(id))], objects);
    // Pack V2: a repère shows its whole grid.
    const g = props.grid;
    const box = g
      ? { x0: Math.min(drawnBox.x0, g.x[0]), x1: Math.max(drawnBox.x1, g.x[1]), y0: Math.min(drawnBox.y0, g.y[0]), y1: Math.max(drawnBox.y1, g.y[1]) }
      : drawnBox;
    const joined = neighbours(objects);
    const centre = centroid(shownPoints.map(id => pos.get(id)!));
    const dirs = new Map(
      shownPoints.map(id => [id, labelDir(id, pos, joined.get(id) ?? [], centre, props.labels?.[id] as Dir | undefined)]),
    );
    // A step shows its objects and points from then on; the others are there from the start.
    const stepOf = new Map<string, number>();
    (props.steps ?? []).forEach((s, i) => s.show.forEach(id => stepOf.has(id) || stepOf.set(id, i)));
    return { pos, objects, marks, shownPoints, box, dirs, stepOf };
  }
}

/** The figure fitted to the width: open (its own height) or folded into the strip. */
export function viewFor(fig: Fig, width: number, folded: boolean): GeoView {
  const height = folded ? G0.stripHeight : heightFor(fig.box, width, G0.pad, G0.minHeight, G0.maxHeight);
  return fitView(fig.box, width, height, folded ? G0.pad / 2 : G0.pad);
}

export function GeometryCanvas(p: ViewProps<GeometryCanvasProps>) {
  const { t } = useTranslation();
  const props = p.props;
  const live = p.mode === 'interactive';
  const emit = useEmit('GeometryCanvas', p);
  const fig = useMemo(() => figureOf(props), [props]);
  const placing = useMemo(() => props.place ?? [], [props.place]);
  const steps = props.steps ?? [];

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const snap = s.success ? s.data : {};
    const raw = snap.placed ?? props.placed;
    const list = raw ? decodeOn(raw) ?? [] : [];
    const placed = Object.fromEntries(list.filter(x => placing.some(o => o.id === x.id)).map(x => [x.id, x.t]));
    // Replay and readonly show the whole construction unless a step was recorded.
    const step = snap.step ?? (live ? 0 : Math.max(0, steps.length - 1));
    return { placed, step, folded: snap.folded ?? props.folded };
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [placed, setPlaced] = useState<Record<string, number>>(initial.placed);
  const [sel, setSel] = useState(() => Math.max(0, placing.findIndex(o => initial.placed[o.id] === undefined)));
  const [step, setStep] = useState(initial.step);
  const [folded, setFolded] = useState(initial.folded);
  const [verdicts, setVerdicts] = useState<PlaceVerdict[] | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [missed, setMissed] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [width, setWidth] = useState<number>(P.defaultWidth);

  const current: Placing | undefined = placing[sel];
  const all = placing.length > 0 && placing.every(o => placed[o.id] !== undefined);
  const lineOf = (o: Placing) => ({
    id: o.id,
    on: carrierKey(o.on as Carrier),
    t: placed[o.id]!,
    n: snapCount(o.on as Carrier, o.n),
    circle: 'circle' in o.on,
  });
  const encoded = encodeOn(placing.filter(o => placed[o.id] !== undefined).map(lineOf));

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded, step, folded }) }), [encoded, step, folded]);

  const view = useMemo(() => viewFor(fig, width, folded), [fig, width, folded]);
  const height = view.height;

  const toggleFold = () => {
    const next = !folded;
    setFolded(next);
    emit('fold_toggled', { folded: next });
  };

  const onTap = (e: GestureResponderEvent) => {
    if (folded) {
      toggleFold();
      return;
    }
    if (!live) {
      return;
    }
    const tap = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
    const m = view.model(tap.x, tap.y);
    if (current) {
      const c = current.on as Carrier;
      if (distanceTo(fig.pos, c, m) * view.scale > G0.hitCarrier) {
        setMissed(true);
        emit('tap_off', { id: current.id });
        return;
      }
      setMissed(false);
      setVerdicts(null);
      const tt = snapOn(fig.pos, c, m, snapCount(c, current.n));
      setPlaced(s => ({ ...s, [current.id]: tt }));
      emit('place_point', { id: current.id, on: carrierKey(c), t: tt });
      const next = placing.findIndex((o, i) => i !== sel && placed[o.id] === undefined);
      if (next >= 0) {
        setSel(next);
      }
      return;
    }
    if (props.pick) {
      const name = hitName(tap, view, fig, step);
      if (name) {
        setPicked(name.name);
        const sent = sendFigureName(name.name);
        emit('pick', { name: name.name, kind: name.kind, sent });
      }
    }
  };

  const restart = () => {
    if (!current) {
      return;
    }
    setPlaced(s => Object.fromEntries(Object.entries(s).filter(([k]) => k !== current.id)));
    setVerdicts(null);
    emit('restart', { id: current.id });
  };

  const check = () => {
    if (!all) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const v = props.check ? placing.map(o => judgeOn(fig.pos, o.on as Carrier, placed[o.id]!, o.id, snapCount(o.on as Carrier, o.n))) : null;
    setVerdicts(v);
    const json = (v ?? []).map(x => (x.ok ? { id: x.id, ok: true } : { id: x.id, ok: false, why: x.why }));
    const ok = v ? v.every(x => x.ok) : undefined;
    emit('submitted', { placement: encoded, attempt, ...(v && { isCorrect: ok!, verdicts: json }) });
    if (v && live) {
      p.onResult?.({ correct: ok!, details: { placement: encoded, verdicts: json } });
    }
  };

  const goStep = (to: number) => {
    const k = Math.max(0, Math.min(steps.length - 1, to));
    setStep(k);
    emit('step_shown', { index: k });
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) {
      setWidth(w);
    }
  };

  const verdictOf = (id: string) => verdicts?.find(v => v.id === id);
  const wrong = (verdicts ?? []).filter((v): v is Extract<PlaceVerdict, { ok: false }> => !v.ok);
  const a11y = t(current && live ? 'analysis.geo.a11yPlace' : props.pick && live ? 'analysis.geo.a11y' : 'analysis.geo.a11yView');
  const visible = (id: string | undefined) => id === undefined || (fig.stepOf.get(id) ?? -1) <= step;

  return (
    <View style={[ui.panel, folded && styles.strip]} testID="geometry-canvas">
      {live && !folded && current && <Text style={ui.readoutLabel}>{t('analysis.geo.placeHint')}</Text>}
      {live && !folded && !current && props.pick && <Text style={ui.readoutLabel}>{t('analysis.geo.pickHint')}</Text>}
      {!folded && placing.length > 0 && (
        <View style={styles.chips}>
          {placing.map((o, i) => {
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
                testID={`geo-object-${o.id}`}
              >
                <Text style={styles.chipLabel}>{o.label ?? o.id}</Text>
                <Text style={styles.chipStatus}>{status}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <View onLayout={onLayout} style={styles.board}>
        <Pressable onPress={onTap} disabled={!live && !folded} accessibilityLabel={a11y} testID="geo-board">
          <Svg width={width} height={height}>
            {props.grid && <GridLayer grid={props.grid} view={view} />}
            {props.grid && props.conic && !folded && <ConicLayer equation={props.conic.equation} view={view} />}
            <FigureDrawing fig={fig} view={view} visible={visible} active={!folded && live ? current?.on as Carrier | undefined : undefined} activeN={current?.n} picked={picked} />
            {props.grid &&
              (props.vectors ?? []).map((v, i) => (
                <Staircase key={`st${i}`} from={fig.pos.get(v.from)!} to={fig.pos.get(v.to)!} tone={v.tone} view={view} testID={`geo-stairs-${v.from}${v.to}`} />
              ))}
            {(props.vectors ?? []).map((v, i) => (
              <VectorArrow key={`v${i}`} from={fig.pos.get(v.from)!} to={fig.pos.get(v.to)!} tone={v.tone} view={view} side={v.tone === 'off' ? -1 : 1} testID={`geo-vec-${v.from}${v.to}-${v.tone}`} />
            ))}
            {p.showSolution &&
              props.check &&
              placing.map(o => {
                const q = view.px(fig.pos.get(o.id)!);
                return <Circle key={`s${o.id}`} cx={q.x} cy={q.y} r={G0.solutionRadius} fill="none" stroke={P.color.positive} strokeDasharray={P.dash} testID={`geo-solution-${o.id}`} />;
              })}
            {placing.map(o => {
              const tt = placed[o.id];
              if (tt === undefined) {
                return null;
              }
              const q = view.px(pointOn(fig.pos, o.on as Carrier, tt));
              const v = verdictOf(o.id);
              const color = v ? (v.ok ? P.color.positive : P.color.negative) : P.color.tangent;
              const r = G0.placedRadius;
              const mark = v ? (v.ok ? ' ✓' : ' ✗') : '';
              return (
                <G key={o.id}>
                  {/* A wrong point is a square, a right or unchecked one a disc: not colour alone. */}
                  {v && !v.ok ? (
                    <Rect x={q.x - r} y={q.y - r} width={r * 2} height={r * 2} fill={color} testID={`geo-mark-${o.id}`} />
                  ) : (
                    <Circle cx={q.x} cy={q.y} r={r} fill={color} testID={`geo-mark-${o.id}`} />
                  )}
                  <SvgText x={q.x + G0.nameGap} y={q.y - G0.nameGap / 2} fontSize={G0.nameSize - 1} fill={color} fontStyle="italic">
                    {(o.label ?? o.id) + mark}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </Pressable>
        <Pressable onPress={toggleFold} accessibilityRole="button" style={styles.tag} testID="geo-fold">
          <Text style={styles.tagText}>{t(folded ? 'analysis.geo.open' : 'analysis.geo.fold')}</Text>
        </Pressable>
      </View>
      {(props.vectors ?? []).length > 0 && <VectorLegend vectors={props.vectors!} />}
      {!folded && steps.length > 0 && (
        <View style={styles.steps} testID="geo-steps">
          <Text style={ui.readoutLabel}>{t('analysis.geo.step', { n: step + 1, total: steps.length })}</Text>
          <Text style={styles.stepText} testID="geo-step-text">
            {steps[step]!.text}
          </Text>
          {live && (
            <View style={styles.actions}>
              {step > 0 && <ActionButton label={t('analysis.geo.back')} onPress={() => goStep(step - 1)} testID="geo-step-back" />}
              {step < steps.length - 1 && <ActionButton label={t('analysis.geo.next')} onPress={() => goStep(step + 1)} primary testID="geo-step-next" />}
            </View>
          )}
        </View>
      )}
      {!folded && missed && <Note tone="danger" text={t('analysis.geo.offObject')} testID="geo-off" />}
      {!folded &&
        verdicts &&
        (wrong.length === 0 ? (
          <Note tone="success" text={t('analysis.grid.correct')} testID="geo-correct" />
        ) : (
          // The point's name on its own LTR run, the sentence apart (never Latin inside an Arabic sentence).
          wrong.map(w => (
            <View key={w.id} style={styles.why} testID={`geo-wrong-${w.id}`}>
              <Text style={styles.chipLabel}>{(placing.find(o => o.id === w.id)?.label ?? w.id) + MARK_WRONG}</Text>
              <Note tone="danger" text={t(WHY_KEY[w.why])} />
            </View>
          ))
        ))}
      {live && !folded && placing.length > 0 && (
        <View style={styles.actions}>
          {current && placed[current.id] !== undefined && (
            <ActionButton label={t('analysis.geo.clear', { name: current.label ?? current.id })} onPress={restart} testID="geo-restart" />
          )}
          <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!all} primary testID="geo-check" />
        </View>
      )}
    </View>
  );
}

export type Fig = ReturnType<typeof figureOf>;

/**
 * Pack V1: one of his vectors, beside its segment (shifted a little so the
 * figure stays readable), with its head: plain when it matches, dashed when
 * it does not.
 */
function VectorArrow({ from, to, tone, view, side, testID }: { from: P2; to: P2; tone: 'ok' | 'off'; view: GeoView; side: 1 | -1; testID: string }) {
  const a = view.px(from);
  const b = view.px(to);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < G0.arrowSize * 3) {
    return null;
  }
  const u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  const n = { x: -u.y * side * G0.tickGap * 2, y: u.x * side * G0.tickGap * 2 };
  const gap = G0.pointRadius * 2;
  const s = { x: a.x + n.x + u.x * gap, y: a.y + n.y + u.y * gap };
  const e = { x: b.x + n.x - u.x * gap, y: b.y + n.y - u.y * gap };
  const h = G0.arrowSize * 1.4;
  const head = [
    e,
    { x: e.x - u.x * h - u.y * h * 0.5, y: e.y - u.y * h + u.x * h * 0.5 },
    { x: e.x - u.x * h + u.y * h * 0.5, y: e.y - u.y * h - u.x * h * 0.5 },
  ]
    .map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`)
    .join(' ');
  const color = tone === 'ok' ? P.color.positive : P.color.negative;
  return (
    <G testID={testID}>
      <Line
        x1={s.x}
        y1={s.y}
        x2={e.x - u.x * h * 0.6}
        y2={e.y - u.y * h * 0.6}
        stroke={color}
        strokeWidth={G0.stroke + G0.markStroke}
        {...(tone === 'off' && { strokeDasharray: G0.dash })}
      />
      <Polygon points={head} fill={color} />
    </G>
  );
}

/** Pack V2: the repère's unit grid, its axes through O, and the units 1 on each axis. */
function GridLayer({ grid, view }: { grid: { x: readonly [number, number]; y: readonly [number, number] }; view: GeoView }) {
  const lines: React.ReactElement[] = [];
  for (let x = grid.x[0]; x <= grid.x[1]; x++) {
    const a = view.px({ x, y: grid.y[0] });
    const b = view.px({ x, y: grid.y[1] });
    lines.push(<Line key={`gx${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.color.guide} strokeOpacity={x === 0 ? 1 : 0.25} strokeWidth={x === 0 ? G0.stroke : G0.thin} />);
  }
  for (let y = grid.y[0]; y <= grid.y[1]; y++) {
    const a = view.px({ x: grid.x[0], y });
    const b = view.px({ x: grid.x[1], y });
    lines.push(<Line key={`gy${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.color.guide} strokeOpacity={y === 0 ? 1 : 0.25} strokeWidth={y === 0 ? G0.stroke : G0.thin} />);
  }
  const o = view.px({ x: 0, y: 0 });
  const i = view.px({ x: 1, y: 0 });
  const j = view.px({ x: 0, y: 1 });
  const t = G0.textSize;
  return (
    <G testID="geo-grid">
      {lines}
      <SvgText x={o.x - t} y={o.y + t} fontSize={t} fill={P.color.axis}>
        {ORIGIN}
      </SvgText>
      <SvgText x={i.x - t / 3} y={i.y + t} fontSize={t} fill={P.color.axis}>
        {UNIT}
      </SvgText>
      <SvgText x={j.x - t} y={j.y + t / 3} fontSize={t} fill={P.color.axis}>
        {UNIT}
      </SvgText>
    </G>
  );
}

/**
 * Pack V2 (mockup A): a vector's components along the grid, as a staircase:
 * across (x_B − x_A) then up or down (y_B − y_A), thin and dashed, each leg
 * with its signed number (shape and number, not colour alone).
 */
function Staircase({ from, to, tone, view, testID }: { from: P2; to: P2; tone: 'ok' | 'off'; view: GeoView; testID: string }) {
  const dx = Math.round((to.x - from.x) * 1000) / 1000;
  const dy = Math.round((to.y - from.y) * 1000) / 1000;
  const a = view.px(from);
  const c = view.px({ x: to.x, y: from.y });
  const b = view.px(to);
  const color = tone === 'ok' ? P.color.positive : P.color.negative;
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '\u2212' : ''}${String(Math.abs(v)).replace('.', ',')}`;
  const t = G0.textSize + 1;
  return (
    <G testID={testID}>
      {dx !== 0 && <Line x1={a.x} y1={a.y} x2={c.x} y2={c.y} stroke={color} strokeWidth={G0.thin + 0.6} strokeDasharray={G0.dash} />}
      {dy !== 0 && <Line x1={c.x} y1={c.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={G0.thin + 0.6} strokeDasharray={G0.dash} />}
      {dx !== 0 && (
        <SvgText x={(a.x + c.x) / 2} y={a.y + (dy > 0 ? t + 2 : -4)} fontSize={t} fontWeight="700" fill={color} textAnchor="middle">
          {signed(dx)}
        </SvgText>
      )}
      {dy !== 0 && (
        <SvgText x={c.x + (dx >= 0 ? 4 : -4)} y={(c.y + b.y) / 2 + t / 3} fontSize={t} fontWeight="700" fill={color} textAnchor={dx >= 0 ? 'start' : 'end'}>
          {signed(dy)}
        </SvgText>
      )}
    </G>
  );
}

/** Pack V1: what the arrows are, in words and with the dash (never colour alone); names in their own LTR run. */
function VectorLegend({ vectors }: { vectors: readonly { from: string; to: string; tone: 'ok' | 'off' }[] }) {
  const { t } = useTranslation();
  const ok = vectors.filter(v => v.tone === 'ok').map(v => `${v.from}${v.to}`);
  const off = vectors.filter(v => v.tone === 'off').map(v => `${v.from}${v.to}`);
  return (
    <View style={styles.legend} testID="geo-vec-legend">
      {ok.length > 0 && (
        <View style={styles.legendItem}>
          <Text style={[styles.legendText, styles.legendOk]}>{LINE_OK + t('analysis.geo.vecOk')}</Text>
          <Text style={[styles.legendText, styles.legendNames]}>{ok.join('  ')}</Text>
        </View>
      )}
      {off.length > 0 && (
        <View style={styles.legendItem}>
          <Text style={[styles.legendText, styles.legendOff]}>{LINE_OFF + t('analysis.geo.vecOff')}</Text>
          <Text style={[styles.legendText, styles.legendNames]}>{off.join('  ')}</Text>
        </View>
      )}
    </View>
  );
}

/** What a tap names: a point first (a larger slop), then the nearest segment or line, then a circle. */
function hitName(tap: P2, view: GeoView, fig: Fig, step: number): { name: string; kind: 'point' | 'object' } | null {
  const on = (id: string | undefined) => id === undefined || (fig.stepOf.get(id) ?? -1) <= step;
  let best: { name: string; kind: 'point' | 'object'; d: number } | null = null;
  for (const id of fig.shownPoints) {
    if (!on(id)) {
      continue;
    }
    const q = view.px(fig.pos.get(id)!);
    const d = Math.hypot(q.x - tap.x, q.y - tap.y);
    if (d <= G0.hitPoint && (!best || d < best.d)) {
      best = { name: id, kind: 'point', d };
    }
  }
  if (best) {
    return best;
  }
  for (const o of fig.objects) {
    const name = objectName(o);
    if (!name || !on(o.id)) {
      continue;
    }
    let d = Infinity;
    if ('segment' in o) {
      d = toSegment(tap, view.px(fig.pos.get(o.segment[0])!), view.px(fig.pos.get(o.segment[1])!));
    } else if ('line' in o || 'ray' in o) {
      const [a, b] = 'line' in o ? o.line : o.ray;
      d = toLine(tap, view.px(fig.pos.get(a)!), view.px(fig.pos.get(b)!));
    } else if ('circle' in o) {
      const { o: c, r } = circleIn(fig.pos, o.circle);
      const q = view.px(c);
      d = Math.abs(Math.hypot(q.x - tap.x, q.y - tap.y) - r * view.scale);
    }
    if (d <= G0.hitObject && (!best || d < best.d)) {
      best = { name, kind: 'object', d };
    }
  }
  return best;
}

const strokeOf = (s: LineStyle | undefined) =>
  s === 'thick' ? G0.thick : s === 'thin' ? G0.thin : G0.stroke;

/** The figure itself: objects, marks, points and their names. */
/** Pack H4: the conic of the grid, as polylines of the engine's points (once per view). */
function ConicLayer({ equation, view }: { equation: string; view: GeoView }) {
  const d = useMemo(
    () =>
      conicPolylines(conicOf(equation), view.box)
        .map(b => b.map(([x, y], i) => {
          const q = view.px({ x, y });
          return `${i === 0 ? 'M' : 'L'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
        }).join(' '))
        .join(' '),
    [equation, view],
  );
  return <Path d={d} fill="none" stroke={P.color.secondCurve} strokeWidth={G0.stroke} testID="geo-conic" />;
}

export function FigureDrawing({
  fig,
  view,
  visible,
  active,
  activeN,
  picked,
}: {
  fig: Fig;
  view: GeoView;
  visible: (id: string | undefined) => boolean;
  active: Carrier | undefined;
  activeN: number | undefined;
  picked: string | null;
}) {
  const at = (id: string) => view.px(fig.pos.get(id)!);
  const ink = P.color.marker;
  return (
    <>
      {fig.objects.map((o, i) => {
        if (!visible(o.id)) {
          return null;
        }
        const name = objectName(o);
        const on = name !== null && name === picked;
        const stroke = on ? P.color.curve : ink;
        const sw = strokeOf(o.style) + (on ? 1 : 0);
        const dash = o.style === 'dashed' ? { strokeDasharray: G0.dash } : {};
        const key = `o${i}`;
        if ('segment' in o) {
          const [a, b] = [at(o.segment[0]), at(o.segment[1])];
          return <Line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stroke} strokeWidth={sw} {...dash} testID={`geo-seg-${o.segment.join('')}`} />;
        }
        if ('line' in o || 'ray' in o) {
          const [a, b] = 'line' in o ? o.line : o.ray;
          const pa = fig.pos.get(a)!;
          const cut = clipLine(pa, vec(pa, fig.pos.get(b)!), view.box, 'ray' in o);
          if (!cut) {
            return null;
          }
          const [u, w] = [view.px(cut[0]), view.px(cut[1])];
          return <Line key={key} x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke={stroke} strokeWidth={sw} {...dash} testID={`geo-line-${a}${b}`} />;
        }
        if ('circle' in o) {
          const { o: c, r } = circleIn(fig.pos, o.circle);
          const q = view.px(c);
          return <Circle key={key} cx={q.x} cy={q.y} r={r * view.scale} fill="none" stroke={stroke} strokeWidth={sw} {...dash} testID={`geo-circle-${o.circle.centre}`} />;
        }
        const pts = o.polygon.map(at).map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ');
        return (
          <Polygon
            key={key}
            points={pts}
            fill={o.fill ? P.color.curve : 'none'}
            fillOpacity={G0.fillOpacity}
            stroke={stroke}
            strokeWidth={sw}
            {...dash}
          />
        );
      })}
      {active && <ActiveCarrier carrier={active} n={activeN} fig={fig} view={view} />}
      {fig.marks.map((m, i) => (
        <MarkView key={`m${i}`} mark={m} fig={fig} view={view} />
      ))}
      {fig.shownPoints.map(id => {
        if (!visible(id)) {
          return null;
        }
        const q = at(id);
        const d = fig.dirs.get(id)!;
        const on = id === picked;
        return (
          <G key={`p${id}`}>
            <Circle cx={q.x} cy={q.y} r={G0.pointRadius + (on ? 1.5 : 0)} fill={on ? P.color.curve : ink} testID={`geo-point-${id}`} />
            <SvgText
              x={q.x + d.x * G0.nameGap}
              y={q.y - d.y * G0.nameGap + G0.nameSize / 3}
              fontSize={G0.nameSize}
              fontStyle="italic"
              fill={on ? P.color.curve : ink}
              textAnchor={d.x > 0.3 ? 'start' : d.x < -0.3 ? 'end' : 'middle'}
            >
              {id}
            </SvgText>
          </G>
        );
      })}
    </>
  );
}

/** The object he places on: a light halo and its snap dots. */
function ActiveCarrier({ carrier, n, fig, view }: { carrier: Carrier; n: number | undefined; fig: Fig; view: GeoView }) {
  const count = snapCount(carrier, n);
  const dots = Array.from({ length: 'circle' in carrier ? count : count + 1 }, (_, k) =>
    view.px(pointOn(fig.pos, carrier, 'circle' in carrier ? (k * 360) / count : k / count)),
  );
  let halo: React.ReactNode = null;
  if ('circle' in carrier) {
    const { o, r } = circleIn(fig.pos, carrier.circle);
    const q = view.px(o);
    halo = <Circle cx={q.x} cy={q.y} r={r * view.scale} fill="none" stroke={P.color.curve} strokeWidth={G0.haloWidth} strokeOpacity={G0.haloOpacity} />;
  } else {
    const [a, b] = 'segment' in carrier ? carrier.segment : carrier.line;
    const [u, w] = [view.px(fig.pos.get(a)!), view.px(fig.pos.get(b)!)];
    halo = <Line x1={u.x} y1={u.y} x2={w.x} y2={w.y} stroke={P.color.curve} strokeWidth={G0.haloWidth} strokeOpacity={G0.haloOpacity} />;
  }
  return (
    <G testID="geo-active">
      {halo}
      {dots.map((q, k) => (
        <Circle key={k} cx={q.x} cy={q.y} r={G0.snapDot} fill={P.color.curve} />
      ))}
    </G>
  );
}

/** One mark of the paper, in pixels. */
function MarkView({ mark: m, fig, view }: { mark: Mark; fig: Fig; view: GeoView }) {
  const at = (id: string) => view.px(fig.pos.get(id)!);
  const ink = P.color.marker;
  const sw = G0.markStroke;
  if ('right' in m) {
    const [a, v, b] = m.right.map(at) as [P2, P2, P2];
    const u = mul(G0.rightSize, unit(vec(v, a)));
    const w = mul(G0.rightSize, unit(vec(v, b)));
    const c1 = add(v, u);
    const c2 = add(c1, w);
    const c3 = add(v, w);
    return <Path d={`M${c1.x} ${c1.y} L${c2.x} ${c2.y} L${c3.x} ${c3.y}`} fill="none" stroke={ink} strokeWidth={sw} testID={`geo-right-${m.right.join('')}`} />;
  }
  if ('ticks' in m || 'arrows' in m) {
    const segs = 'ticks' in m ? m.ticks : m.arrows;
    return (
      <G testID={`geo-${'ticks' in m ? 'ticks' : 'arrows'}-${segs.map(s => s.join('')).join('-')}`}>
        {segs.flatMap(([a, b], i) => {
          const [pa, pb] = [at(a), at(b)];
          const u = unit(vec(pa, pb));
          const nrm = { x: -u.y, y: u.x };
          const mid = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
          return Array.from({ length: m.n }, (_, k) => {
            const c = add(mid, mul((k - (m.n - 1) / 2) * G0.tickGap, u));
            if ('ticks' in m) {
              const e1 = add(c, mul(G0.tickHalf, nrm));
              const e2 = add(c, mul(-G0.tickHalf, nrm));
              return <Line key={`${i}-${k}`} x1={e1.x} y1={e1.y} x2={e2.x} y2={e2.y} stroke={ink} strokeWidth={sw} />;
            }
            // An arrow head pointing from the first point to the second.
            const tip = add(c, mul(G0.arrowSize / 2, u));
            const back = add(c, mul(-G0.arrowSize / 2, u));
            const l = add(back, mul(G0.arrowSize / 2, nrm));
            const r = add(back, mul(-G0.arrowSize / 2, nrm));
            return <Path key={`${i}-${k}`} d={`M${l.x} ${l.y} L${tip.x} ${tip.y} L${r.x} ${r.y}`} fill="none" stroke={ink} strokeWidth={sw} />;
          });
        })}
      </G>
    );
  }
  if ('arc' in m) {
    return (
      <G testID={`geo-arc-${m.arc.map(x => x.join('')).join('-')}`}>
        {m.arc.flatMap(([a, v, b], i) => {
          const pv = at(v);
          const ua = unit(vec(pv, at(a)));
          const ub = unit(vec(pv, at(b)));
          // Screen y is down: the sweep goes the short way from A's side to B's.
          const cross = ua.x * ub.y - ua.y * ub.x;
          const arcs = Array.from({ length: m.n }, (_, k) => {
            const r = G0.arcRadius + k * G0.arcGap;
            const s = add(pv, mul(r, ua));
            const e = add(pv, mul(r, ub));
            return <Path key={`${i}-${k}`} d={`M${s.x} ${s.y} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${e.x} ${e.y}`} fill="none" stroke={ink} strokeWidth={sw} />;
          });
          if (i === 0 && m.label) {
            const mid = unit(add(ua, ub));
            const q = add(pv, mul(G0.arcRadius + G0.arcGap * m.n + G0.textSize, mid));
            arcs.push(
              <SvgText key="label" x={q.x} y={q.y + G0.textSize / 3} fontSize={G0.textSize} fill={P.color.guide} textAnchor="middle">
                {m.label}
              </SvgText>,
            );
          }
          return arcs;
        })}
      </G>
    );
  }
  // A text by a segment (outside the figure's centre) or by a point.
  let q: P2;
  if (typeof m.at === 'string') {
    q = add(at(m.at), { x: G0.nameGap, y: G0.nameGap + G0.textSize });
  } else {
    const [pa, pb] = [at(m.at[0]), at(m.at[1])];
    const mid = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
    const u = unit(vec(pa, pb));
    let nrm = { x: -u.y, y: u.x };
    const c = view.px(centroid(fig.shownPoints.map(id => fig.pos.get(id)!)));
    if (nrm.x * (mid.x - c.x) + nrm.y * (mid.y - c.y) < 0) {
      nrm = mul(-1, nrm);
    }
    q = add(mid, mul(G0.nameGap, nrm));
  }
  return (
    <SvgText x={q.x} y={q.y + G0.textSize / 3} fontSize={G0.textSize} fill={P.color.guide} textAnchor="middle" testID={`geo-text-${m.text}`}>
      {m.text}
    </SvgText>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm, paddingHorizontal: theme.space.sm, paddingBottom: theme.space.xxs },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xxs },
  legendText: { fontSize: theme.font.size.caption, color: theme.color.inkMuted },
  legendOk: { color: P.color.positive },
  legendOff: { color: P.color.negative },
  legendNames: { writingDirection: 'ltr', fontStyle: theme.font.style.italic, color: theme.color.ink },
  strip: { paddingVertical: theme.space.xs },
  board: { direction: 'ltr' },
  tag: { position: 'absolute', top: theme.space.xs, right: theme.space.xs, minHeight: theme.size.touch, justifyContent: 'center', paddingHorizontal: theme.space.sm },
  tagText: { color: theme.color.textSecondary, fontSize: theme.font.size.caption, writingDirection: 'ltr' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs, direction: 'ltr' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs },
  chipOn: { borderColor: theme.plot.color.curve, borderWidth: P.chipOnBorder },
  chipLabel: { fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary, writingDirection: 'ltr' },
  chipStatus: { color: theme.color.textSecondary },
  steps: { gap: theme.space.xs },
  why: { gap: theme.space.xs },
  stepText: { color: theme.color.textPrimary, fontSize: theme.font.size.body, writingDirection: 'ltr', textAlign: 'left' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
