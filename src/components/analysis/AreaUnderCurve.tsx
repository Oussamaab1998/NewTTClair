/**
 * The region of an area (pack D, `comp.AreaUnderCurve`; the owner chose
 * mockup A «Les quatre bords», with B's tap-to-hatch as a mode,
 * docs/content/mockups/area-under-curve-mockups.html).
 *
 * - `borders` (A): he picks the curve on top, the curve or the axis below,
 *   and two vertical lines. The region fills once the four borders close
 *   it; the engine then says where the top is against the bottom on that
 *   segment (the sign of the difference, as math), and the integral is set
 *   up from his own choices.
 * - `hatch` (B): he taps inside the region; the engine finds the borders
 *   around his finger once, on release (src/engine/area.ts `regionAt`), and
 *   the part is hatched.
 *
 * Either way «Vérifier» sends his region as one line (`haut=P; bas=D;
 * x=0..2`): the board judges it (src/method/areaLine.ts); with `target`
 * (task mode) the engine checks it here. The unit square is drawn, and
 * 1 u.a. in cm² is shown when the paper gives its unit. Nothing is computed
 * while a finger moves. Readonly and replay draw a recorded region
 * (`region`, or the snapshot's) with no touch and no event.
 */
import React, { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Circle, ClipPath, Defs, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { z } from 'zod';

import { evalFn, type FnId } from '../../engine/analysis';
import {
  AXIS_ID,
  EDGE_ID,
  decodeRegion,
  encodeRegion,
  judgeRegion,
  positionOn,
  regionAt,
  unitSquareCm2,
  type AreaBorder,
  type AreaRegion,
  type AreaVerdict,
} from '../../engine/area';
import { useEmit, type ViewProps } from '../host';
import { ActionButton, Note, styles as ui } from '../probability/ui';
import { PlotCanvas } from './PlotCanvas';
import { curvePath, plainNumber, sampleCurve, type View as PlotView } from './plot';
import { yOfPixel } from './GridPlacer';
import type { AreaUnderCurveProps } from './areaSchema';
import { theme } from '../../theme';

const P = theme.plot;
const SnapshotSchema = z.object({ region: z.string() });
const WHY_KEY = {
  swapped: 'analysis.area.why.swapped',
  top: 'analysis.area.why.top',
  bottom: 'analysis.area.why.bottom',
  bounds: 'analysis.area.why.bounds',
  open: 'analysis.area.why.open',
} as const;
const MINUS = '−';
const ON = '● ';
const UNIT_LABEL = '1 u.a.';
const AREA_NAME = '\u{1D49C} = ';
const INTEGRAL = '∫';
/** A chip's text: a dot when it is chosen (a shape, not colour alone). */
const chipText = (on: boolean, label: string): string => `${on ? ON : ''}${label}`;
const cutText = (label: string): string => `x = ${label}`;
/** 1 u.a. in cm², as math. */
export const unitText = (u: { x: number; y: number }): string =>
  `${UNIT_LABEL} = ${plainNumber(u.x)} cm × ${plainNumber(u.y)} cm = ${plainNumber(unitSquareCm2(u))} cm²`;
/** Samples of a border across the region (drawn once per region, not per frame). */
const REGION_SAMPLES = 80;

/** The plot height that keeps one unit square square, within the contract's band. */
export const areaHeight = (width: number, w: { x: readonly number[]; y: readonly number[] }): number => {
  const nx = w.x[1]! - w.x[0]!;
  const ny = w.y[1]! - w.y[0]!;
  return Math.round(Math.min(380, Math.max(200, ((width - 2 * P.pad) * ny) / nx + 2 * P.pad)));
};

/** A border's value, NaN where it is not defined (never throws). */
const safe = (fn: FnId) => (x: number): number => {
  try {
    return evalFn(fn, x);
  } catch {
    return Number.NaN;
  }
};

type Pick = { top: string | null; bottom: string | null; cuts: string[] };

const pickOf = (r: AreaRegion | null): Pick =>
  r ? { top: r.top, bottom: r.bottom, cuts: [r.from, r.to] } : { top: null, bottom: null, cuts: [] };

export function AreaUnderCurve(p: ViewProps<AreaUnderCurveProps>) {
  const { t } = useTranslation();
  const { curves, cuts, axis, unit, target, mode, window: win } = p.props;
  const live = p.mode === 'interactive';
  const emit = useEmit('AreaUnderCurve', p);
  const hatchMode = mode === 'hatch';

  // The borders for the engine: the curves (on their own interval), then the axis.
  const borders = useMemo<(AreaBorder & { label: string; print: string })[]>(
    () => [
      ...curves.map(c => {
        const f = safe(c.fn as FnId);
        const from = c.from ?? -Infinity;
        const to = c.to ?? Infinity;
        return { id: c.id, label: c.label, print: c.print ?? c.label, f: (x: number) => (x >= from && x <= to ? f(x) : Number.NaN) };
      }),
      ...(axis ? [{ id: AXIS_ID, label: t('analysis.area.axis'), print: '0', f: () => 0 }] : []),
    ],
    [curves, axis, t],
  );
  const borderOf = (id: string | null) => borders.find(b => b.id === id);
  const cutOf = (id: string | null) => cuts.find(c => c.id === id);

  const initial = useMemo(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    const raw = s.success ? s.data.region : p.props.region;
    return raw ? decodeRegion(raw) : null;
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [pick, setPick] = useState<Pick>(() => (hatchMode ? pickOf(null) : pickOf(initial)));
  const [tapped, setTapped] = useState<{ region: AreaRegion; x: number; y: number } | null>(() =>
    hatchMode && initial ? { region: initial, x: Number.NaN, y: Number.NaN } : null,
  );
  const [verdict, setVerdict] = useState<AreaVerdict | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [width, setWidth] = useState<number>(P.defaultWidth);
  const viewRef = useRef<PlotView | null>(null);
  const height = areaHeight(width, win);

  /** His region: the four picks (A), or the part he tapped (B). */
  const region: AreaRegion | null = hatchMode
    ? tapped?.region ?? null
    : pick.top !== null && pick.bottom !== null && pick.cuts.length === 2
    ? { top: pick.top, bottom: pick.bottom, from: pick.cuts[0]!, to: pick.cuts[1]! }
    : null;
  const encoded = region ? encodeRegion(region) : '';
  const closed = region !== null && ![region.top, region.bottom, region.from, region.to].includes(EDGE_ID);

  useImperativeHandle(p.ref, () => ({ getStateSnapshot: () => ({ region: encoded }) }), [encoded]);

  // The segment, left to right, and where the top is against the bottom there
  // (computed once per region, never while a finger moves).
  const segment = useMemo(() => {
    if (!region || !closed) {
      return null;
    }
    const a = cutOf(region.from);
    const b = cutOf(region.to);
    const top = borderOf(region.top);
    const bottom = borderOf(region.bottom);
    if (!a || !b || !top || !bottom || a.x === b.x) {
      return null;
    }
    const [left, right] = a.x < b.x ? [a, b] : [b, a];
    const position = top.id === bottom.id ? 'undefined' : positionOn(top.f, bottom.f, left.x, right.x);
    return { left, right, top, bottom, position };
    // borderOf / cutOf read the memoised lists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [encoded, closed, borders, cuts]);

  const reset = () => {
    setVerdict(null);
  };

  const choose = (side: 'top' | 'bottom', id: string) => {
    if (!live) {
      return;
    }
    setPick(s => ({ ...s, [side]: s[side] === id ? null : id }));
    reset();
    emit(side === 'top' ? 'pick_top' : 'pick_bottom', { id });
  };

  const toggleCut = (id: string) => {
    if (!live) {
      return;
    }
    setPick(s => {
      const on = s.cuts.includes(id);
      // A third line replaces the older of the two.
      const next = on ? s.cuts.filter(c => c !== id) : [...s.cuts, id].slice(-2);
      emit('pick_cut', { id, on: !on });
      return { ...s, cuts: next };
    });
    reset();
  };

  const onTap = (e: GestureResponderEvent) => {
    const v = viewRef.current;
    if (!live || !hatchMode || !v) {
      return;
    }
    const x = v.xOf(e.nativeEvent.locationX);
    const y = yOfPixel(v, e.nativeEvent.locationY);
    const r = regionAt(borders, cuts, x, y);
    setTapped({ region: r, x, y });
    reset();
    emit('tap', { x, y, region: encodeRegion(r) });
  };

  const clear = () => {
    setPick(pickOf(null));
    setTapped(null);
    reset();
    emit('clear', {});
  };

  const check = () => {
    if (!region) {
      return;
    }
    const attempt = attempts + 1;
    setAttempts(attempt);
    const v = target ? judgeRegion(target, region) : null;
    setVerdict(v);
    emit('submitted', {
      region: encoded,
      attempt,
      ...(v && { isCorrect: v.ok, ...(!v.ok && { why: v.why }) }),
    });
    if (v && live) {
      p.onResult?.({ correct: v.ok, details: { region: encoded, ...(!v.ok && { why: v.why }) } });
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

  const solution = p.showSolution && target ? target : null;
  const drawn: AreaRegion | null = segment ? region : null;

  const overlay = (v: PlotView) => (
    <>
      <UnitSquare v={v} />
      {drawn && segment && segment.position !== 'undefined' && (
        <Region v={v} top={segment.top.f} bottom={segment.bottom.f} a={segment.left.x} b={segment.right.x} id="his" testID="area-region" />
      )}
      {solution && <SolutionRegion v={v} borders={borders} cuts={cuts} target={solution} />}
      {curves.map((c, i) => {
        const from = Math.max(win.x[0]!, c.from ?? -Infinity);
        const to = Math.min(win.x[1]!, c.to ?? Infinity);
        if (!(from < to)) {
          return null;
        }
        const pts = sampleCurve(c.fn as FnId, [from, to], 200);
        const last = [...pts].reverse().find(q => q.y !== null && q.y >= win.y[0]! && q.y <= win.y[1]!);
        return (
          <React.Fragment key={`c${c.id}`}>
            <Path
              d={curvePath(pts, v)}
              fill="none"
              stroke={i === 0 ? P.color.curve : P.color.secondCurve}
              strokeWidth={i === 0 ? P.curveWidth : P.secondCurveWidth}
              {...(i > 0 && { strokeDasharray: P.dash })}
              testID={`area-curve-${c.id}`}
            />
            {last && (
              <SvgText x={v.px(last.x) - 4} y={v.py(last.y!) - 6} fontSize={P.labelSize + 1} fill={i === 0 ? P.color.curve : P.color.secondCurve} textAnchor="end">
                {c.label}
              </SvgText>
            )}
          </React.Fragment>
        );
      })}
      {cuts.map(c => {
        const on = !hatchMode && pick.cuts.includes(c.id);
        return (
          <React.Fragment key={`x${c.id}`}>
            <Line
              x1={v.px(c.x)}
              x2={v.px(c.x)}
              y1={0}
              y2={v.height}
              stroke={on ? P.color.tangent : P.color.guide}
              strokeWidth={on ? P.placeGuideWidth : P.guideWidth}
              strokeDasharray={P.dash}
              testID={`area-cut-line-${c.id}`}
            />
            <SvgText x={v.px(c.x) + 3} y={v.height - 4} fontSize={P.labelSize} fill={P.color.guide}>
              {c.label}
            </SvgText>
          </React.Fragment>
        );
      })}
      {tapped && Number.isFinite(tapped.x) && <Circle cx={v.px(tapped.x)} cy={v.py(tapped.y)} r={P.markerRadius - 1} fill={P.color.tangent} />}
    </>
  );

  const borderChips = (side: 'top' | 'bottom') => (
    <View style={styles.pickRow}>
      <Text style={styles.pickLabel}>{t(side === 'top' ? 'analysis.area.top' : 'analysis.area.bottom')}</Text>
      <View style={styles.chips}>
        {borders.map(b => {
          const on = pick[side] === b.id;
          return (
            <Pressable
              key={b.id}
              onPress={() => choose(side, b.id)}
              disabled={!live}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={[ui.chip, styles.chip, on && styles.chipOn]}
              testID={`area-${side}-${b.id}`}
            >
              <Text style={styles.chipText}>{chipText(on, b.label)}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const position = segment?.position ?? null;
  const signMath = segment ? signLine(segment) : null;

  return (
    <View style={ui.panel} testID="area-under-curve">
      {live && <Text style={ui.readoutLabel}>{t(hatchMode ? 'analysis.area.hatchHint' : 'analysis.area.bordersHint')}</Text>}
      <View onLayout={onLayout}>
        <Pressable onPress={onTap} disabled={!live || !hatchMode} accessibilityLabel={t(hatchMode ? 'analysis.area.a11yHatch' : 'analysis.area.a11y')} testID="area-board">
          <PlotCanvas domain={[win.x[0]!, win.x[1]!]} range={[win.y[0]!, win.y[1]!]} curves={[]} height={height} overlay={overlay} onView={onView} />
        </Pressable>
      </View>
      {!hatchMode && (
        <>
          {borderChips('top')}
          {borderChips('bottom')}
          <View style={styles.pickRow}>
            <Text style={styles.pickLabel}>{t('analysis.area.between')}</Text>
            <View style={styles.chips}>
              {cuts.map(c => {
                const on = pick.cuts.includes(c.id);
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => toggleCut(c.id)}
                    disabled={!live}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    style={[ui.chip, styles.chip, on && styles.chipOn]}
                    testID={`area-cut-${c.id}`}
                  >
                    <Text style={styles.chipText}>{chipText(on, cutText(c.label))}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      )}
      {/* Where the top is against the bottom on his segment: a sentence, then its math on its own LTR line. */}
      {region && !closed && <Note tone="danger" text={t('analysis.area.open')} testID="area-open" />}
      {position === 'above' && <Note tone="success" text={t('analysis.area.above')} testID="area-above" />}
      {position === 'below' && <Note tone="danger" text={t('analysis.area.below')} testID="area-below" />}
      {position === 'cross' && <Note tone="danger" text={t('analysis.area.cross')} testID="area-cross" />}
      {position === 'undefined' && <Note tone="danger" text={t('analysis.area.undefined')} testID="area-undefined" />}
      {signMath && (position === 'above' || position === 'below') && (
        <Text style={styles.math} testID="area-sign">
          {signMath(position)}
        </Text>
      )}
      {segment && position === 'above' && <IntegralLine segment={segment} />}
      {unit && (
        <View testID="area-unit">
          <Text style={ui.readoutLabel}>{t('analysis.area.unit')}</Text>
          <Text style={styles.math}>{unitText(unit)}</Text>
        </View>
      )}
      {verdict &&
        (verdict.ok ? (
          <Note tone="success" text={t('analysis.area.correct')} testID="area-correct" />
        ) : (
          <Note tone="danger" text={t(WHY_KEY[verdict.why])} testID="area-wrong" />
        ))}
      {live && (
        <View style={styles.actions}>
          {region && <ActionButton label={t('analysis.area.clear')} onPress={clear} testID="area-clear" />}
          <ActionButton label={t('proba.picker.check')} onPress={check} disabled={!region} primary testID="area-check" />
        </View>
      )}
      {live && !region && <Text style={ui.readoutLabel}>{t(hatchMode ? 'analysis.area.tapFirst' : 'analysis.area.fillAll')}</Text>}
    </View>
  );
}

type Segment = {
  left: { label: string; x: number };
  right: { label: string; x: number };
  top: { print: string };
  bottom: { print: string };
};

const wrap = (s: string) => (/^[\wΑ-ω\u{1D400}-\u{1D7FF}()]+$/u.test(s) ? s : `(${s})`);

/** top − bottom ≥ 0 (or ≤ 0) on his segment: the sign, as math. */
function signLine(s: Segment) {
  const diff = s.bottom.print === '0' ? s.top.print : `${wrap(s.top.print)} ${MINUS} ${wrap(s.bottom.print)}`;
  return (position: 'above' | 'below') =>
    `x ∈ [${s.left.label} ; ${s.right.label}] : ${diff} ${position === 'above' ? '≥' : '≤'} 0`;
}

const integrandText = (diff: string): string => ` ${diff} dx  u.a.`;

/** 𝒜 = ∫ from a to b of (top − bottom) dx, set up from his choices: its own LTR block. */
function IntegralLine({ segment: s }: { segment: Segment }) {
  const diff = s.bottom.print === '0' ? wrap(s.top.print) : `(${wrap(s.top.print)} ${MINUS} ${wrap(s.bottom.print)})`;
  return (
    <View style={styles.integral} testID="area-integral">
      <Text style={styles.mathInline}>{AREA_NAME}</Text>
      <View style={styles.sign}>
        <Text style={styles.bound}>{s.right.label}</Text>
        <Text style={styles.integralSign}>{INTEGRAL}</Text>
        <Text style={styles.bound}>{s.left.label}</Text>
      </View>
      <Text style={styles.mathInline}>{integrandText(diff)}</Text>
    </View>
  );
}

/** The part between two borders on [a, b]: filled and hatched (a shape, not colour alone). */
function Region(o: { v: PlotView; top: (x: number) => number; bottom: (x: number) => number; a: number; b: number; id: string; testID?: string; dashed?: boolean }) {
  const { v } = o;
  const [lo, hi] = v.range;
  const clamp = (y: number) => Math.max(lo, Math.min(hi, y));
  const xs = Array.from({ length: REGION_SAMPLES + 1 }, (_, i) => o.a + ((o.b - o.a) * i) / REGION_SAMPLES);
  const up = xs.map(x => `${v.px(x).toFixed(2)},${v.py(clamp(o.top(x) || 0)).toFixed(2)}`);
  const down = [...xs].reverse().map(x => `${v.px(x).toFixed(2)},${v.py(clamp(o.bottom(x) || 0)).toFixed(2)}`);
  const d = `M${up.join('L')}L${down.join('L')}Z`;
  const left = v.px(o.a);
  const right = v.px(o.b);
  const lines: number[] = [];
  for (let k = left - v.height; k < right; k += P.hatchGap) {
    lines.push(k);
  }
  const clip = `area-clip-${o.id}`;
  return (
    <G testID={o.testID}>
      <Defs>
        <ClipPath id={clip}>
          <Path d={d} />
        </ClipPath>
      </Defs>
      <Path d={d} fill={P.color.shadePositive} fillOpacity={P.regionOpacity} stroke={o.dashed ? P.color.positive : 'none'} {...(o.dashed && { strokeDasharray: P.dash })} />
      <G clipPath={`url(#${clip})`}>
        {lines.map(k => (
          <Line key={k} x1={k} y1={v.height} x2={k + v.height} y2={0} stroke={P.color.shadePositive} strokeWidth={P.hatchWidth} />
        ))}
      </G>
    </G>
  );
}

/** The engine's region (end of the hint ladder), outlined in dashes. */
function SolutionRegion({ v, borders, cuts, target }: { v: PlotView; borders: readonly AreaBorder[]; cuts: readonly { id: string; x: number }[]; target: AreaRegion }) {
  const top = borders.find(b => b.id === target.top);
  const bottom = borders.find(b => b.id === target.bottom);
  const a = cuts.find(c => c.id === target.from);
  const b = cuts.find(c => c.id === target.to);
  return top && bottom && a && b ? (
    <Region v={v} top={top.f} bottom={bottom.f} a={Math.min(a.x, b.x)} b={Math.max(a.x, b.x)} id="solution" dashed testID="area-solution" />
  ) : null;
}

/** The unit square: from O, one unit across and one up. */
function UnitSquare({ v }: { v: PlotView }) {
  const x0 = v.px(0);
  const y0 = v.py(0);
  const w = v.px(1) - x0;
  const h = y0 - v.py(1);
  return (
    <G testID="area-unit-square">
      <Rect x={x0} y={y0 - h} width={w} height={h} fill="none" stroke={P.color.guide} strokeWidth={P.guideWidth} strokeDasharray={P.placeDash} />
      <SvgText x={x0 + 2} y={y0 - h - 3} fontSize={P.labelSize - 2} fill={P.color.guide}>
        {UNIT_LABEL}
      </SvgText>
    </G>
  );
}

const styles = StyleSheet.create({
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: theme.space.xs, flexWrap: 'wrap' },
  pickLabel: { color: theme.color.textSecondary, minWidth: theme.size.touch * 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.xs, direction: 'ltr' },
  chip: { minHeight: theme.size.touch, justifyContent: 'center' },
  chipOn: { borderColor: theme.plot.color.curve, borderWidth: P.chipOnBorder },
  chipText: { fontFamily: theme.font.family.ui.bold, color: theme.color.textPrimary, writingDirection: 'ltr' },
  math: { textAlign: 'center', writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  integral: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', direction: 'ltr' },
  mathInline: { writingDirection: 'ltr', color: theme.color.textPrimary, fontSize: theme.font.size.body },
  sign: { alignItems: 'center' },
  integralSign: { fontSize: P.integralSignSize, color: theme.color.textPrimary, lineHeight: P.integralSignSize + theme.space.xs },
  bound: { fontSize: P.boundLabelSize, color: theme.color.textPrimary, writingDirection: 'ltr' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: theme.space.sm },
});
