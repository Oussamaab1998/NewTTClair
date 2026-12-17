/**
 * The solid (pack I, `comp.SolidViewer`; the owner chose mockup A «Papier,
 * puis tourner par crans», docs/content/PACK_I_PLAN.md (d)).
 *
 * - It opens in the paper's view (perspective cavalière, hidden edges
 *   dashed: never shown by colour alone), folded into the board's strip; a
 *   tap opens it.
 * - A finger dragged sideways turns the solid by steps of 15° about its
 *   vertical axis; dragged up or down, it tilts between three heights. Only a
 *   whole step redraws the drawing (the 73 views are computed once per
 *   props); the turn is logged once, on release. «Comme sur la feuille» puts
 *   the paper's view back.
 * - `pick`: a tap on a point writes its letter on the line he is typing
 *   (src/components/geometry/figureNames.ts).
 * - After «Vérifier» (the board sets `vectors` and `stairs`): his vectors
 *   head to tail, plain when they match, dashed when not, with a legend in
 *   words; a point's coordinates as a staircase along the repère's three
 *   axes, each leg with its signed number.
 *
 * It never shows a value the question asks. Readonly and replay draw the
 * recorded view with no event; the strip still opens there (a view, not an
 * answer).
 */
import React, { useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, {
  Circle,
  G,
  Line,
  Polygon,
  Polyline,
  Text as SvgText,
} from 'react-native-svg';
import { z } from 'zod';

import {
  coordsIn,
  type SolidSpec,
  type SpacePointDef,
} from '../../engine/space';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import { sendFigureName } from '../geometry/figureNames';
import {
  allViews,
  fitProjected,
  hidden,
  labelOffset,
  pointHidden,
  solidModel,
  TILTS,
  viewIndex,
  YAW_STEPS,
  type Fit,
  type Projected,
  type SolidModel,
  type ViewKey,
} from './solidView';
import type { SolidViewerProps } from './solidViewerSchema';
import {
  conePatron,
  roundExtent,
  roundShape,
  type RoundShape,
  type RoundSpec,
} from './rounds';

const P = theme.plot;
const G0 = P.geo;
/** One turn step per this many pixels of the finger (15° each). */
const PX_PER_STEP = 22;
const PX_PER_TILT = 36;
const LINE_OK = '━━ ';
const LINE_OFF = '╍╍ ';
const LINE_HIDDEN = '┄┄ ';

const SnapshotSchema = z.object({
  view: z
    .union([
      z.literal('paper'),
      z.object({
        yaw: z.number().int(),
        tilt: z
          .number()
          .int()
          .min(0)
          .max(TILTS.length - 1),
      }),
    ])
    .optional(),
  folded: z.boolean().optional(),
});

/** The solid of the props, its 73 views (once per props). */
export function solidOf(props: SolidViewerProps) {
  const m = solidModel(
    props.solid as SolidSpec | undefined,
    props.points as unknown as SpacePointDef[],
  );
  const views = allViews(m);
  const lines = [
    ...m.edges.map(e => ({
      a: e[0],
      b: e[1],
      style: 'solid' as const,
      edge: true,
    })),
    ...props.segments.map(s => ({
      a: s.segment[0],
      b: s.segment[1],
      style: s.style ?? 'solid',
      edge: false,
    })),
  ];
  return { m, views, lines };
}
type Solid = ReturnType<typeof solidOf>;

export function SolidViewer(p: ViewProps<SolidViewerProps>) {
  const { t } = useTranslation();
  const props = p.props;
  const live = p.mode === 'interactive';
  const emit = useEmit('SolidViewer', p);
  const solid = useMemo(() => solidOf(props), [props]);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const snap = s.success ? s.data : {};
    return {
      view: (snap.view ?? 'paper') as ViewKey,
      folded: snap.folded ?? props.folded,
    };
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [view, setView] = useState<ViewKey>(initial.view);
  const [folded, setFolded] = useState(initial.folded);
  const [picked, setPicked] = useState<string | null>(null);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const [patron, setPatron] = useState(false);

  useImperativeHandle(
    p.ref,
    () => ({ getStateSnapshot: () => ({ view, folded }) }),
    [view, folded],
  );

  const v = solid.views[viewIndex(view)]!;
  // Pack I2: the round solids of this view (version A), once per view.
  const rounds = props.rounds as RoundSpec[];
  const shapes = useMemo(
    () => rounds.map(r => roundShape(solid.m, r, view)),
    [solid, rounds, view],
  );
  const cone = rounds.find(
    (r): r is Extract<RoundSpec, { kind: 'cone' }> =>
      r.kind === 'cone' && r.patron === true,
  );
  const height = folded
    ? G0.stripHeight
    : Math.round(
        Math.min(G0.maxHeight + 40, Math.max(G0.minHeight + 40, width * 0.78)),
      );
  // The fit is the paper's for every view of one size, so turning does not jump in size.
  const fit = useMemo(
    () => fitOf(solid, v, width, height, folded, roundExtent(shapes)),
    [solid, v, width, height, folded, shapes],
  );

  // Dragging: the start view and where the finger started; a step redraws only when crossed.
  const drag = useRef<{ start: ViewKey; moved: boolean } | null>(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) =>
          live && !folded && (Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6),
        onPanResponderGrant: () => {
          drag.current = { start: viewRef.current, moved: false };
        },
        onPanResponderMove: (_e, g) => {
          const d = drag.current;
          if (!d) {
            return;
          }
          const s = d.start === 'paper' ? { yaw: 0, tilt: 1 } : d.start;
          const yaw =
            (((s.yaw - Math.round(g.dx / PX_PER_STEP)) % YAW_STEPS) +
              YAW_STEPS) %
            YAW_STEPS;
          const tilt = Math.max(
            0,
            Math.min(TILTS.length - 1, s.tilt + Math.round(g.dy / PX_PER_TILT)),
          );
          const cur = viewRef.current;
          if (cur === 'paper' || cur.yaw !== yaw || cur.tilt !== tilt) {
            if (
              cur !== 'paper' ||
              Math.abs(g.dx) >= PX_PER_STEP / 2 ||
              Math.abs(g.dy) >= PX_PER_TILT / 2
            ) {
              d.moved = true;
              setView({ yaw, tilt });
            }
          }
        },
        onPanResponderRelease: () => {
          const d = drag.current;
          drag.current = null;
          const cur = viewRef.current;
          if (d?.moved && cur !== 'paper') {
            emit('view_turned', { yaw: cur.yaw * 15, tilt: cur.tilt });
          }
        },
        onPanResponderTerminate: () => {
          drag.current = null;
        },
      }),
    [live, folded, emit],
  );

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
    if (!live || !props.pick) {
      return;
    }
    const tap = { x: e.nativeEvent.locationX, y: e.nativeEvent.locationY };
    const name = hitPoint(tap, fit, v, solid.m);
    if (name) {
      setPicked(name);
      const sent = sendFigureName(name);
      emit('pick', { name, kind: 'point', sent });
    }
  };

  const togglePatron = () => {
    const next = !patron;
    setPatron(next);
    emit('patron_toggled', { open: next });
  };

  const toPaper = () => {
    setView('paper');
    emit('view_reset', {});
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) {
      setWidth(w);
    }
  };

  const a11y = t(
    live && props.pick ? 'analysis.space.a11y' : 'analysis.space.a11yView',
  );
  const vectors = (props.vectors ?? []).filter(
    x => solid.m.pos.has(x.from) && solid.m.pos.has(x.to),
  );
  const anyHidden =
    solid.lines.some(l => hidden(solid.m, v, l.a, l.b)) ||
    shapes.some(x => x.dashed.length > 0);

  return (
    <View style={[ui.panel, folded && styles.strip]} testID="solid-viewer">
      {live && !folded && (
        <Text style={ui.readoutLabel}>
          {t(
            props.pick
              ? 'analysis.space.turnHint'
              : 'analysis.space.turnHintView',
          )}
        </Text>
      )}
      <View onLayout={onLayout} style={styles.board} {...pan.panHandlers}>
        <Pressable
          onPress={onTap}
          disabled={!live && !folded}
          accessibilityLabel={a11y}
          testID="solid-board"
        >
          <Svg width={width} height={height}>
            <RoundDrawing shapes={shapes} fit={fit} />
            <SolidDrawing
              solid={solid}
              v={v}
              fit={fit}
              picked={picked}
              polygons={props.polygons}
            />
            {props.stairs && props.frame && (
              <Stairs
                solid={solid}
                v={v}
                fit={fit}
                frame={props.frame}
                point={props.stairs.point}
                tone={props.stairs.tone}
              />
            )}
            {vectors.map((x, i) => (
              <Arrow3
                key={`v${i}`}
                a={v.at.get(x.from)!}
                b={v.at.get(x.to)!}
                fit={fit}
                tone={x.tone}
                testID={`solid-vec-${x.from}${x.to}-${x.tone}`}
              />
            ))}
          </Svg>
        </Pressable>
        <Pressable
          onPress={toggleFold}
          accessibilityRole="button"
          style={styles.tag}
          testID="solid-fold"
        >
          <Text style={styles.tagText}>
            {t(folded ? 'analysis.geo.open' : 'analysis.geo.fold')}
          </Text>
        </Pressable>
      </View>
      {!folded && (anyHidden || vectors.length > 0 || props.stairs) && (
        <View style={styles.legend} testID="solid-legend">
          {anyHidden && (
            <Text style={styles.legendText}>
              {LINE_HIDDEN + t('analysis.space.hidden')}
            </Text>
          )}
          {vectors.some(x => x.tone === 'ok') && (
            <View style={styles.legendItem}>
              <Text style={[styles.legendText, styles.ok]}>
                {LINE_OK + t('analysis.geo.vecOk')}
              </Text>
              <Text style={[styles.legendText, styles.names]}>
                {vectors
                  .filter(x => x.tone === 'ok')
                  .map(x => `${x.from}${x.to}`)
                  .join('  ')}
              </Text>
            </View>
          )}
          {vectors.some(x => x.tone === 'off') && (
            <View style={styles.legendItem}>
              <Text style={[styles.legendText, styles.off]}>
                {LINE_OFF + t('analysis.geo.vecOff')}
              </Text>
              <Text style={[styles.legendText, styles.names]}>
                {vectors
                  .filter(x => x.tone === 'off')
                  .map(x => `${x.from}${x.to}`)
                  .join('  ')}
              </Text>
            </View>
          )}
          {props.stairs && (
            <Text
              style={[
                styles.legendText,
                props.stairs.tone === 'ok' ? styles.ok : styles.off,
              ]}
            >
              {(props.stairs.tone === 'ok' ? LINE_OK : LINE_OFF) +
                t('analysis.space.stairs', { name: props.stairs.point })}
            </Text>
          )}
        </View>
      )}
      {!folded && live && (view !== 'paper' || cone) && (
        <View style={styles.actions}>
          {view !== 'paper' && (
            <ActionButton
              label={t('analysis.space.paper')}
              onPress={toPaper}
              testID="solid-paper"
            />
          )}
          {cone && (
            <ActionButton
              label={t(
                patron ? 'analysis.space.patronHide' : 'analysis.space.patron',
              )}
              onPress={togglePatron}
              testID="solid-patron"
            />
          )}
        </View>
      )}
      {!folded && cone && patron && (
        <PatronDrawing m={solid.m} cone={cone} width={width} />
      )}
    </View>
  );
}

/** The fit of a view: the box of all its points, the same margin as the plane figure. */
function fitOf(
  solid: Solid,
  v: Projected,
  width: number,
  height: number,
  folded: boolean,
  extra: readonly { x: number; y: number }[] = [],
): Fit {
  const ids = [...solid.m.names];
  return fitProjected(
    v,
    ids,
    width,
    height,
    folded ? G0.pad / 2 : G0.pad + 6,
    extra,
  );
}

const ptsOf = (qs: readonly { x: number; y: number }[], fit: Fit) =>
  qs
    .map(fit.px)
    .map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`)
    .join(' ');

/** The round solids (pack I2, version A): sections shaded, back halves dashed, outlines plain. */
function RoundDrawing({
  shapes,
  fit,
}: {
  shapes: readonly RoundShape[];
  fit: Fit;
}) {
  const ink = P.color.marker;
  return (
    <G testID="solid-rounds">
      {shapes.map((s, i) => (
        <G key={`r${i}`}>
          {s.fills.map((f, k) => (
            <Polygon
              key={`f${k}`}
              points={ptsOf(f, fit)}
              fill={P.color.tangent}
              fillOpacity={0.16}
              testID={`solid-round-cut-${i}`}
            />
          ))}
          {s.dashed.map((l, k) => (
            <Polyline
              key={`d${k}`}
              points={ptsOf(l, fit)}
              fill="none"
              stroke={ink}
              strokeOpacity={0.7}
              strokeWidth={G0.thin + 0.2}
              strokeDasharray={G0.dash}
            />
          ))}
          {s.plain.map((l, k) => (
            <Polyline
              key={`p${k}`}
              points={ptsOf(l, fit)}
              fill="none"
              stroke={ink}
              strokeWidth={G0.stroke}
            />
          ))}
        </G>
      ))}
    </G>
  );
}

/** The cone's pattern: its sector, radius g and angle 360·r/g (the engine's), under the solid. */
function PatronDrawing({
  m,
  cone,
  width,
}: {
  m: SolidModel;
  cone: Extract<RoundSpec, { kind: 'cone' }>;
  width: number;
}) {
  const { t } = useTranslation();
  const { arc } = conePatron(m, cone);
  const qs = [{ x: 0, y: 0 }, ...arc];
  const xs = qs.map(q => q.x);
  const ys = qs.map(q => q.y);
  const w = Math.max(1e-6, Math.max(...xs) - Math.min(...xs));
  const h = Math.max(1e-6, Math.max(...ys) - Math.min(...ys));
  const size = Math.min(width, G0.minHeight + 40);
  const pad = G0.pad;
  const k = Math.min((size - 2 * pad) / w, (size - 2 * pad) / h);
  const px = (q: { x: number; y: number }) => ({
    x: pad + (q.x - Math.min(...xs)) * k + (size - 2 * pad - w * k) / 2,
    y: pad + (Math.max(...ys) - q.y) * k,
  });
  const pts = qs.map(px).map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  return (
    <View testID="solid-patron-drawing">
      <Text style={ui.readoutLabel}>{t('analysis.space.patronLegend')}</Text>
      <Svg width={size} height={h * k + 2 * pad}>
        <Polygon
          points={pts.join(' ')}
          fill={P.color.tangent}
          fillOpacity={0.16}
          stroke={P.color.marker}
          strokeWidth={G0.stroke}
        />
      </Svg>
    </View>
  );
}

/** The point a tap names (the nearest within reach), or null. */
function hitPoint(
  tap: { x: number; y: number },
  fit: Fit,
  v: Projected,
  m: SolidModel,
): string | null {
  let best: { id: string; d: number } | null = null;
  for (const id of m.shown) {
    const q = fit.px(v.at.get(id)!);
    const d = Math.hypot(q.x - tap.x, q.y - tap.y);
    if (d <= G0.hitPoint && (!best || d < best.d)) {
      best = { id, d };
    }
  }
  return best?.id ?? null;
}

function SolidDrawing({
  solid,
  v,
  fit,
  picked,
  polygons,
}: {
  solid: Solid;
  v: Projected;
  fit: Fit;
  picked: string | null;
  polygons: SolidViewerProps['polygons'];
}) {
  const { m, lines } = solid;
  const at = (id: string) => fit.px(v.at.get(id)!);
  const ink = P.color.marker;
  return (
    <G>
      {polygons.map((pg, i) => {
        const pts = pg.polygon.map(at);
        const c = {
          x: pts.reduce((s, q) => s + q.x, 0) / pts.length,
          y: pts.reduce((s, q) => s + q.y, 0) / pts.length,
        };
        return (
          <G key={`pg${i}`} testID={`solid-polygon-${i}`}>
            <Polygon
              points={pts
                .map(q => `${q.x.toFixed(1)},${q.y.toFixed(1)}`)
                .join(' ')}
              fill={P.color.tangent}
              fillOpacity={0.16}
              stroke={P.color.tangent}
              strokeWidth={G0.thin}
            />
            {pg.label && (
              <SvgText
                x={c.x}
                y={c.y}
                fontSize={G0.textSize + 1}
                fill={P.color.tangent}
                textAnchor="middle"
                fontStyle="italic"
              >
                {pg.label}
              </SvgText>
            )}
          </G>
        );
      })}
      {lines.map((l, i) => {
        const a = at(l.a);
        const b = at(l.b);
        const hid = hidden(m, v, l.a, l.b);
        const dashed = hid || l.style === 'dashed';
        return (
          <Line
            key={`l${i}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={ink}
            strokeOpacity={hid ? 0.7 : 1}
            strokeWidth={
              l.style === 'thick' ? G0.thick : hid ? G0.thin + 0.2 : G0.stroke
            }
            {...(dashed && { strokeDasharray: G0.dash })}
            testID={`solid-line-${l.a}${l.b}${hid ? '-hidden' : ''}`}
          />
        );
      })}
      {m.shown.map(id => {
        const q = at(id);
        const off = labelOffset(v, m, id, G0.nameGap);
        const hid = pointHidden(m, v, id);
        return (
          <G key={id} testID={`solid-point-${id}`}>
            <Circle
              cx={q.x}
              cy={q.y}
              r={picked === id ? G0.pointRadius + 2 : G0.pointRadius}
              fill={hid ? P.color.surface : ink}
              stroke={ink}
              strokeWidth={G0.thin}
            />
            <SvgText
              x={q.x + off.dx}
              y={q.y + off.dy + G0.nameSize / 3}
              fontSize={G0.nameSize}
              fill={ink}
              textAnchor="middle"
              fontStyle="italic"
              fontWeight={picked === id ? '700' : '400'}
            >
              {id}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
}

/** One of his vectors: an arrow from a to b, plain when it matches, dashed when not. */
function Arrow3({
  a: a0,
  b: b0,
  fit,
  tone,
  testID,
}: {
  a: { x: number; y: number };
  b: { x: number; y: number };
  fit: Fit;
  tone: 'ok' | 'off';
  testID: string;
}) {
  const a = fit.px(a0);
  const b = fit.px(b0);
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < G0.arrowSize * 3) {
    return null;
  }
  const u = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  const side = tone === 'off' ? -1 : 1;
  const n = {
    x: -u.y * side * G0.tickGap * 1.5,
    y: u.x * side * G0.tickGap * 1.5,
  };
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

/**
 * A point's coordinates as a staircase from the origin along the repère's
 * three axes (mockup A): each leg dashed with its signed number, so the
 * reading never rests on colour.
 */
function Stairs({
  solid,
  v,
  fit,
  frame,
  point,
  tone,
}: {
  solid: Solid;
  v: Projected;
  fit: Fit;
  frame: NonNullable<SolidViewerProps['frame']>;
  point: string;
  tone: 'ok' | 'off';
}) {
  const pos = solid.m.pos;
  const c = coordsIn(pos, frame, pos.get(point)!);
  // The corners in the repère: 0, then x along the first axis, then y, then z.
  const corners: [number, number, number][] = [
    [0, 0, 0],
    [c[0], 0, 0],
    [c[0], c[1], 0],
    [c[0], c[1], c[2]],
  ];
  // The view is affine: a point of coordinates k is O + k₁·leg₁ + k₂·leg₂ + k₃·leg₃ on the screen too.
  const oa = v.at.get(frame.origin)!;
  const legs = frame.axes.map(([a, b]) => {
    const pa = v.at.get(a)!;
    const pb = v.at.get(b)!;
    return { x: pb.x - pa.x, y: pb.y - pa.y };
  });
  const proj = (k: readonly [number, number, number]) =>
    fit.px({
      x: oa.x + k[0] * legs[0]!.x + k[1] * legs[1]!.x + k[2] * legs[2]!.x,
      y: oa.y + k[0] * legs[0]!.y + k[1] * legs[1]!.y + k[2] * legs[2]!.y,
    });
  const color = tone === 'ok' ? P.color.positive : P.color.negative;
  const signed = (x: number) => {
    const r = Math.round(x * 1000) / 1000;
    return `${r > 0 ? '+' : r < 0 ? '−' : ''}${String(Math.abs(r)).replace(
      '.',
      ',',
    )}`;
  };
  const t = G0.textSize + 1;
  return (
    <G testID={`solid-stairs-${point}`}>
      {[0, 1, 2].map(i => {
        if (Math.abs(c[i]!) < 1e-9) {
          return null;
        }
        const a = proj(corners[i]!);
        const b = proj(corners[i + 1]!);
        return (
          <G key={i}>
            <Line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={color}
              strokeWidth={G0.thin + 0.8}
              strokeDasharray={G0.dash}
            />
            <SvgText
              x={(a.x + b.x) / 2 + 4}
              y={(a.y + b.y) / 2 - 4}
              fontSize={t}
              fontWeight="700"
              fill={color}
            >
              {signed(c[i]!)}
            </SvgText>
          </G>
        );
      })}
    </G>
  );
}

const styles = StyleSheet.create({
  strip: { paddingVertical: theme.space.xxs },
  board: { position: 'relative' },
  tag: {
    position: 'absolute',
    top: theme.space.xxs,
    right: theme.space.xs,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxxs,
  },
  tagText: { fontSize: theme.font.size.caption, color: P.color.axis },
  legend: { marginTop: theme.space.xs, gap: theme.space.xxxs },
  legendItem: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm },
  legendText: { fontSize: theme.font.size.footnote, color: P.color.marker },
  ok: { color: P.color.positive },
  off: { color: P.color.negative },
  names: { writingDirection: 'ltr', fontStyle: theme.font.style.italic },
  actions: {
    flexDirection: 'row',
    gap: theme.space.sm,
    marginTop: theme.space.xs,
  },
});
