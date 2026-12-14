/**
 * An interval or a solution set drawn on a graduated line (pack B2-line,
 * `comp.IntervalBuilder`, mockup A «Poser les bornes», chosen by the owner on
 * 2026-12-11). It sits on G0's graduated line (src/components/geometry/
 * PointPlacer.tsx: the same strip and graduations): a tap puts an end on a
 * graduation, a second tap turns it from «fermé» to «ouvert», a third removes
 * it; the part between two ends is shaded; «← −∞» and «+∞ →» send an end off
 * the line; «+ morceau» starts the next piece of a union; ◀ ▶ move the chosen
 * end by one graduation. An end is a bracket turned in (fermé) or out
 * (ouvert) with the word under it: shape and text, never colour alone.
 *
 * «Vérifier» sends the drawing as one line in the books' set syntax
 * (`[1;7/4]`): the board judges it (src/method/intervalLine.ts); with
 * `target` (task mode) the engine checks it here. Readonly and replay draw a
 * recorded drawing (`placed`, or the snapshot's) with no touch and no event.
 * Nothing is computed while a finger moves: a tap is resolved once.
 */
import React, { useImperativeHandle, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Line, Polygon, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import {
  decodeDrawing,
  encodeDrawing,
  fracText,
  judgeDrawing,
  tickAt,
  type DrawVerdict,
} from '../../engine/intervalDrawing';
import { coordText } from '../../engine/placement';
import { useEmit, type ViewProps } from '../host';
import { graduations, stripOf } from '../geometry/PointPlacer';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { theme } from '../../theme';
import type { IntervalBuilderProps } from './intervalSchema';
import { graduatedOf } from './intervalGraduated';
import {
  addPiece,
  choosePiece,
  drawingOf,
  emptyModel,
  isComplete,
  modelOf,
  nudge,
  setInfinity,
  tapTick,
  type Change,
  type Mark,
  type Model,
} from './intervalModel';

// Marks beside an end's value: symbols, not words, so they stay out of i18n.
const MARK_WRONG = ' \u2717';
const MARK_CHOSEN = ' \u25B4';
const NO_MARK = '';

const P = theme.plot;
const I = theme.plot.interval;
const SnapshotSchema = z.object({ placed: z.string() });
/** A number as printed: the minus sign, not a hyphen. */
const minus = (s: string) => s.replace('-', '−');

export function IntervalBuilder(p: ViewProps<IntervalBuilderProps>) {
  const { t } = useTranslation();
  const { line, maxPieces, target } = p.props;
  const live = p.mode === 'interactive';
  const emit = useEmit('IntervalBuilder', p);
  const g = useMemo(() => graduatedOf(line), [line]);
  const value = (k: number) => {
    const f = tickAt(g, k);
    return f[0] / f[1];
  };
  const axis = useMemo(() => ({ from: value(0), to: value(g.count), step: value(1) - value(0) }), [g]); // eslint-disable-line react-hooks/exhaustive-deps

  const initial = useMemo<Model>(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const raw = s.success ? s.data.placed : p.props.placed;
    const pieces = raw ? decodeDrawing(raw) : null;
    return (pieces && modelOf(pieces, g)) ?? emptyModel();
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [model, setModel] = useState<Model>(initial);
  const [verdict, setVerdict] = useState<DrawVerdict | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const strip = stripOf(axis, width);
  const drawing = drawingOf(model, g);
  const encoded = drawing ? encodeDrawing(drawing) : '';

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ placed: encoded }) }), [encoded]);

  const apply = (c: Change) => {
    if (!live || !c.event) {
      return;
    }
    setModel(c.model);
    setVerdict(null);
    emit(c.event.name, c.event.payload);
  };

  const onTap = (e: GestureResponderEvent) => {
    const x = strip.xOf(e.nativeEvent.locationX);
    const k = Math.round((x - axis.from) / axis.step);
    if (k < 0 || k > g.count) {
      return;
    }
    apply(tapTick(model, k));
  };

  const clear = () => {
    if (!live) {
      return;
    }
    setModel(emptyModel());
    setVerdict(null);
    emit('clear', {});
  };

  const check = () => {
    if (!drawing) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const want = target ? decodeDrawing(target) : null;
    const v = want ? judgeDrawing(want, drawing) : null;
    setVerdict(v);
    emit('submitted', {
      set: encoded,
      attempt,
      ...(v && { isCorrect: v.ok, ...(!v.ok && { why: v.why, at: v.at }) }),
    });
    if (v && live) {
      p.onResult?.({ correct: v.ok, details: { set: encoded, ...(!v.ok && { why: v.why }) } });
    }
  };

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) {
      setWidth(w);
    }
  };

  const h = I.stripHeight;
  const y0 = h / 2 - P.labelSize / 2;
  const ticks = graduations(axis, line.labelEvery);
  const left = strip.px(axis.from) - P.pad;
  const right = strip.px(axis.to) + P.pad;
  const xOfMark = (m: Mark) => (m.kind === 'inf' ? (m.side < 0 ? left : right) : strip.px(value(m.k)));
  const curPiece = model.pieces[model.cur];
  const canAdd = live && addPiece(model, maxPieces).event !== null;
  const selMark = model.sel === null ? undefined : curPiece?.marks[model.sel];
  const wrongAt = verdict && !verdict.ok ? verdict.at : null;

  return (
    <View style={ui.panel} testID="interval-builder">
      {live && <Text style={ui.readoutLabel}>{t('analysis.interval.hint')}</Text>}
      <View onLayout={onLayout} style={styles.strip}>
        <Pressable onPress={onTap} disabled={!live} accessibilityLabel={t('analysis.interval.a11y')} testID="interval-line">
          <Svg width={width} height={h}>
            <Line x1={left} x2={right} y1={y0} y2={y0} stroke={P.color.axis} strokeWidth={P.axisWidth + 1} />
            {/* The shaded pieces, under the ends; a piece to ∞ runs to the edge with an arrow. */}
            {model.pieces.map((piece, i) => {
              if (piece.marks.length < 2) {
                return null;
              }
              const xs = piece.marks.map(xOfMark).sort((a, b) => a - b) as [number, number];
              const color = i === model.cur && live ? P.color.curve : P.color.secondCurve;
              return (
                <React.Fragment key={`piece${i}`}>
                  <Line x1={xs[0]} x2={xs[1]} y1={y0} y2={y0} stroke={color} strokeWidth={I.pieceWidth} opacity={P.shadeOpacity * 2} testID={`interval-piece-${i}`} />
                  {piece.marks.some(m => m.kind === 'inf' && m.side < 0) && (
                    <Polygon points={`${left - I.arrowSize},${y0} ${left},${y0 - I.arrowSize} ${left},${y0 + I.arrowSize}`} fill={color} />
                  )}
                  {piece.marks.some(m => m.kind === 'inf' && m.side > 0) && (
                    <Polygon points={`${right + I.arrowSize},${y0} ${right},${y0 - I.arrowSize} ${right},${y0 + I.arrowSize}`} fill={color} />
                  )}
                </React.Fragment>
              );
            })}
            {ticks.map(tk => (
              <React.Fragment key={`t${tk.x}`}>
                <Line
                  x1={strip.px(tk.x)}
                  x2={strip.px(tk.x)}
                  y1={y0 - (tk.labelled ? P.tickHalfLabelled : P.tickHalf)}
                  y2={y0 + (tk.labelled ? P.tickHalfLabelled : P.tickHalf)}
                  stroke={P.color.axis}
                  strokeWidth={P.axisWidth}
                />
                {tk.labelled && (
                  <SvgText x={strip.px(tk.x)} y={y0 - P.tickHalfLabelled - 4} fontSize={P.labelSize} fill={P.color.guide} textAnchor="middle">
                    {minus(coordText(tk.x))}
                  </SvgText>
                )}
              </React.Fragment>
            ))}
            {/* The ends: a bracket turned in (fermé) or out (ouvert), its value and its word. */}
            {model.pieces.flatMap((piece, i) => {
              const sortedMarks = [...piece.marks].sort((a, b) => xOfMark(a) - xOfMark(b));
              return sortedMarks.map((m, j) => {
                if (m.kind === 'inf') {
                  return null;
                }
                const lone = piece.marks.length === 1;
                const isLeft = lone || j === 0;
                // Closed: [ on the left end, ] on the right; open: the other way.
                const glyph = m.closed === isLeft ? '[' : ']';
                const cx = strip.px(value(m.k));
                const text = fracText(tickAt(g, m.k));
                const wrong = wrongAt === text;
                const color = wrong ? P.color.negative : i === model.cur && live ? P.color.tangent : P.color.marker;
                const chosen = live && i === model.cur && selMark === m;
                return (
                  <React.Fragment key={`end${i}-${m.k}`}>
                    <SvgText x={cx} y={y0 + I.bracketSize / 3} fontSize={I.bracketSize} fill={color} textAnchor="middle" testID={`interval-end-${m.k}`}>
                      {lone ? `[${']'}` : glyph}
                    </SvgText>
                    <SvgText x={cx} y={y0 + I.wordGap} fontSize={P.labelSize} fill={color} textAnchor="middle">
                      {minus(text) + (wrong ? MARK_WRONG : chosen ? MARK_CHOSEN : NO_MARK)}
                    </SvgText>
                    <SvgText x={cx} y={y0 + I.wordGap + I.wordSize + 3} fontSize={I.wordSize} fill={color} textAnchor="middle">
                      {t(m.closed ? 'analysis.interval.closed' : 'analysis.interval.open')}
                    </SvgText>
                  </React.Fragment>
                );
              });
            })}
          </Svg>
        </Pressable>
      </View>
      {/* His drawing as the paper writes it: its own LTR line. */}
      {encoded !== '' && (
        <Text style={styles.readout} testID="interval-readout">
          {minus(encoded).replace(/;/g, ' ; ')}
        </Text>
      )}
      {model.pieces.length > 1 && live && (
        <View style={styles.row}>
          {model.pieces.map((_, i) => (
            <Pressable
              key={`chip${i}`}
              onPress={() => apply(choosePiece(model, i))}
              accessibilityRole="button"
              accessibilityState={{ selected: i === model.cur }}
              style={[ui.chip, i === model.cur && styles.chipOn]}
              testID={`interval-chip-${i}`}
            >
              <Text style={styles.chipLabel}>{t('analysis.interval.piece', { n: i + 1 })}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {verdict &&
        (verdict.ok ? (
          <Note tone="success" text={t('analysis.interval.correct')} testID="interval-correct" />
        ) : (
          <Note tone="danger" text={t(`analysis.interval.why_${verdict.why}`, { at: minus(verdict.at) })} testID="interval-wrong" />
        ))}
      {live && (
        <>
          <View style={styles.row}>
            <ActionButton label={t('analysis.interval.minusInf')} onPress={() => apply(setInfinity(model, -1))} testID="interval-minus-inf" />
            <ActionButton label={t('analysis.interval.plusInf')} onPress={() => apply(setInfinity(model, 1))} testID="interval-plus-inf" />
            <ActionButton label={t('analysis.interval.addPiece')} onPress={() => apply(addPiece(model, maxPieces))} disabled={!canAdd} testID="interval-add-piece" />
          </View>
          <View style={styles.row}>
            <ActionButton label={'◀'} onPress={() => apply(nudge(model, -1, g.count))} disabled={selMark?.kind !== 'num'} testID="interval-left" />
            <ActionButton label={'▶'} onPress={() => apply(nudge(model, 1, g.count))} disabled={selMark?.kind !== 'num'} testID="interval-right" />
            <ActionButton label={t('analysis.interval.clear')} onPress={clear} testID="interval-clear" />
            <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!isComplete(model)} primary testID="interval-check" />
          </View>
          {!isComplete(model) && <Text style={ui.readoutLabel}>{t('analysis.interval.fillAll')}</Text>}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { direction: 'ltr' },
  readout: { textAlign: 'center', writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: theme.space.sm, direction: 'ltr' },
  chipOn: { borderColor: theme.plot.color.curve, borderWidth: P.chipOnBorder },
  chipLabel: { fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary },
});
