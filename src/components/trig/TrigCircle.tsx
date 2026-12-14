/**
 * Points on the trigonometric circle (pack F2, `comp.TrigCircle`, mockup A
 * «Toucher les graduations», chosen by the owner on 2026-12-12). The circle
 * carries fixed graduations (every π/12 by default, the multiples of π/6
 * and π/4 longer and labelled); a tap on a graduation puts the next point
 * there (it names itself: A, B, C in the question's order), a tap on a
 * point takes it away. A point is a dot, its name and its radius: shape and
 * text, never colour alone.
 *
 * «Vérifier» sends the placement as one line (`A(-π/6) B(2π/3)`): the board
 * judges it (src/method/circleLine.ts); with `target` (task mode) the engine
 * checks it here. Readonly and replay draw a recorded placement (`placed`,
 * or the snapshot's) with no touch and no event. The circle is a static
 * SVG: nothing is computed while a finger moves, a tap is read once.
 */
import React, { useImperativeHandle, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import {
  angleText,
  decodePlacement,
  encodePlacement,
  isLabelled,
  judgePlacement,
  tickAngle,
  tickCount,
  type CircleVerdict,
} from '../../engine/trigCircle';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import type { TrigCircleProps } from './trigCircleSchema';
import { circlePointsOf, isComplete, placedOf, tapTick, type Change, type Placed } from './trigCircleModel';

const P = theme.plot;
/** The circle's own sizes (mockup A): the widest it gets, the room for the labels, a point, a graduation. */
const C = {
  maxSize: 340,
  rim: 38,
  labelGap: 16,
  dot: 7,
  nameGap: 20,
  tick: 5,
  tickLabelled: 9,
  /** A tap counts from this fraction of the radius, out to the labels. */
  innerSlop: 0.5,
} as const;
const SnapshotSchema = z.object({ placed: z.string() });
/** The axes' words, as the books write them (math, not UI text). */
const AXIS_COS = 'cos';
const AXIS_SIN = 'sin';
/** An angle as printed: the minus sign, not a hyphen. */
const minus = (s: string) => s.replace('-', '−');

export function TrigCircle(p: ViewProps<TrigCircleProps>) {
  const { t } = useTranslation();
  const { division: d, names, maxPoints, target } = p.props;
  const room = useMemo(() => ({ ...(names && { names }), maxPoints }), [names, maxPoints]);
  const live = p.mode === 'interactive';
  const emit = useEmit('TrigCircle', p);

  const initial = useMemo<Placed[]>(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const raw = s.success ? s.data.placed : p.props.placed;
    const pts = raw ? decodePlacement(raw) : null;
    return pts ? placedOf(pts, d) : [];
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [points, setPoints] = useState<Placed[]>(initial);
  const [verdict, setVerdict] = useState<CircleVerdict | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const size = Math.min(width, C.maxSize);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - C.rim;
  const placement = useMemo(() => circlePointsOf(points, d, room), [points, d, room]);
  const encoded = placement.length > 0 ? encodePlacement(placement) : '';

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded }) }), [encoded]);

  const apply = (c: Change) => {
    if (!live || !c.event) {
      return;
    }
    setPoints(c.points);
    setVerdict(null);
    const at = angleText(tickAngle(c.event.payload.k, d));
    emit(c.event.name, { ...c.event.payload, at });
  };

  const onTap = (e: GestureResponderEvent) => {
    const dx = e.nativeEvent.locationX - cx;
    const dy = cy - e.nativeEvent.locationY;
    const dist = Math.hypot(dx, dy);
    if (dist < r * C.innerSlop || dist > r + C.rim) {
      return;
    }
    const n = tickCount(d);
    const k = ((Math.round(Math.atan2(dy, dx) / (Math.PI / d)) % n) + n) % n;
    apply(tapTick(points, k, room));
  };

  const clear = () => {
    if (!live) {
      return;
    }
    setPoints([]);
    setVerdict(null);
    emit('clear', {});
  };

  const check = () => {
    if (placement.length === 0) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const want = target ? decodePlacement(target) : null;
    const v = want ? judgePlacement(want, placement) : null;
    setVerdict(v);
    emit('submitted', {
      placement: encoded,
      attempt,
      ...(v && { isCorrect: v.ok, ...(!v.ok && { why: v.why, at: v.at }) }),
    });
    if (v && live) {
      p.onResult?.({ correct: v.ok, details: { placement: encoded, ...(!v.ok && { why: v.why }) } });
    }
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) {
      setWidth(w);
    }
  };

  const at = (k: number, radius: number) => {
    const q = tickAngle(k, d);
    const a = (Math.PI * q[0]) / q[1];
    return { x: cx + radius * Math.cos(a), y: cy - radius * Math.sin(a), cos: Math.cos(a), sin: Math.sin(a) };
  };
  const wrongAt = verdict && !verdict.ok ? verdict.at : null;
  const ticks = Array.from({ length: tickCount(d) }, (_, k) => k);

  return (
    <View style={ui.panel} testID="trig-circle">
      {live && <Text style={ui.readoutLabel}>{t('analysis.circle.hint')}</Text>}
      <View onLayout={onLayout} style={styles.box}>
        <Pressable onPress={onTap} disabled={!live} accessibilityLabel={t('analysis.circle.a11y')} testID="trig-circle-touch">
          <Svg width={size} height={size}>
            {/* The axes: cos across, sin up, each with its word. */}
            <Line x1={cx - r - C.rim / 2} x2={cx + r + C.rim / 2} y1={cy} y2={cy} stroke={P.color.axis} strokeWidth={P.axisWidth} />
            <Line x1={cx} x2={cx} y1={cy + r + C.rim / 2} y2={cy - r - C.rim / 2} stroke={P.color.axis} strokeWidth={P.axisWidth} />
            <SvgText x={cx + r + C.rim / 2} y={cy + P.labelSize + 2} fontSize={P.labelSize} fill={P.color.guide} textAnchor="end">
              {AXIS_COS}
            </SvgText>
            <SvgText x={cx + 4} y={cy - r - C.rim / 2 + P.labelSize} fontSize={P.labelSize} fill={P.color.guide} textAnchor="start">
              {AXIS_SIN}
            </SvgText>
            <Circle cx={cx} cy={cy} r={r} stroke={P.color.axis} strokeWidth={P.axisWidth + 1} fill="none" />
            {ticks.map(k => {
              const strong = isLabelled(k, d);
              const len = strong ? C.tickLabelled : C.tick;
              const a = at(k, r - len);
              const b = at(k, r + len);
              const lab = at(k, r + C.labelGap);
              return (
                <React.Fragment key={`t${k}`}>
                  <Line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={P.color.axis} strokeWidth={P.axisWidth} />
                  {strong && (
                    <SvgText
                      x={lab.x + (lab.cos * C.labelGap) / 2}
                      y={lab.y - (lab.sin * C.labelGap) / 2 + P.labelSize / 3}
                      fontSize={P.labelSize - 1}
                      fill={P.color.guide}
                      textAnchor="middle"
                    >
                      {minus(angleText(tickAngle(k, d)))}
                    </SvgText>
                  )}
                </React.Fragment>
              );
            })}
            {/* The points: the radius, the dot and the name inside the circle. */}
            {points.map(pt => {
              const o = at(pt.k, r);
              const nm = at(pt.k, r - C.nameGap);
              const key = pt.name ?? angleText(tickAngle(pt.k, d));
              const wrong = wrongAt !== null && wrongAt === key;
              const color = wrong ? P.color.negative : P.color.curve;
              const nameText = `${pt.name ?? ''}${wrong ? ' ✗' : ''}`;
              return (
                <React.Fragment key={`p${pt.k}`}>
                  <Line x1={cx} y1={cy} x2={o.x} y2={o.y} stroke={color} strokeWidth={P.axisWidth} strokeDasharray="4 3" />
                  <Circle cx={o.x} cy={o.y} r={C.dot} fill={color} testID={`trig-circle-point-${pt.k}`} />
                  {pt.name !== null && (
                    <SvgText x={nm.x} y={nm.y + P.labelSize / 3} fontSize={P.labelSize + 2} fontWeight="bold" fill={color} textAnchor="middle">
                      {nameText}
                    </SvgText>
                  )}
                </React.Fragment>
              );
            })}
          </Svg>
        </Pressable>
      </View>
      {/* His placement as the paper writes it: its own LTR line. */}
      {placement.length > 0 && (
        <Text style={styles.readout} testID="trig-circle-readout">
          {placement.map(x => (x.name !== null ? `${x.name} = ${minus(angleText(x.at))}` : minus(angleText(x.at)))).join('    ')}
        </Text>
      )}
      {verdict &&
        (verdict.ok ? (
          <Note tone="success" text={t('analysis.circle.correct')} testID="trig-circle-correct" />
        ) : (
          <Note tone="danger" text={t(`analysis.circle.why_${verdict.why}`, { at: minus(verdict.at) })} testID="trig-circle-wrong" />
        ))}
      {live && (
        <>
          <View style={styles.row}>
            <ActionButton label={t('analysis.circle.clear')} onPress={clear} testID="trig-circle-clear" />
            <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!isComplete(points, room)} primary testID="trig-circle-check" />
          </View>
          {!isComplete(points, room) && <Text style={ui.readoutLabel}>{t('analysis.circle.fillAll')}</Text>}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { direction: 'ltr', alignItems: 'center' },
  readout: { textAlign: 'center', writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: theme.space.sm, direction: 'ltr' },
});
