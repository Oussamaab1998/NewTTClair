import React, { memo, useEffect, useRef, useState } from 'react';
import {
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  type Cursor,
  type EditorState,
  type Fn,
  type Key,
  type LineIssue,
  type Node,
  type PathStep,
  type Selection,
  type Sym,
} from './editor';
import { theme } from '../../theme';
import { dragSteps, scrollForCursor } from './lineScroll';

/** A finger held this long on the line grabs the cursor; then it slides it. */
const HOLD_MS = 300;
/** A finger that moves more than this before the hold is a scroll or a tap. */
const HOLD_SLOP_PT = 6;

/**
 * Drag the cursor along the line (WRITING_KEYPAD_PLAN.md): hold the finger
 * still for HOLD_MS, then slide it; one place per DRAG_STEP_PT. A quick
 * swipe still scrolls a long line and a tap still places the cursor.
 */
function useCursorDrag(onDrag: ((dir: 'left' | 'right') => void) | undefined) {
  const [grabbed, setGrabbed] = useState(false);
  const armed = useRef(false);
  const done = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const drag = useRef(onDrag);
  drag.current = onDrag;
  const stop = () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    armed.current = false;
    done.current = 0;
    setGrabbed(false);
  };
  const responder = useRef(
    PanResponder.create({
      // The hold starts on touch down; the child (scroll, symbols) keeps the touch.
      onStartShouldSetPanResponderCapture: () => {
        if (drag.current) {
          timer.current = setTimeout(() => {
            armed.current = true;
            setGrabbed(true);
          }, HOLD_MS);
        }
        return false;
      },
      onMoveShouldSetPanResponderCapture: (_e, g) => {
        if (!armed.current && Math.abs(g.dx) > HOLD_SLOP_PT && timer.current) {
          // It moved before the hold: a scroll, not a drag.
          clearTimeout(timer.current);
          timer.current = null;
        }
        return armed.current;
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_e, g) => {
        const n = dragSteps(g.dx, done.current);
        for (let i = 0; i < Math.abs(n); i += 1) {
          drag.current?.(n > 0 ? 'right' : 'left');
        }
        done.current += n;
      },
      onPanResponderRelease: stop,
      onPanResponderTerminate: stop,
    }),
  ).current;
  useEffect(() => stop, []);
  // A touch that ends before the hold (a tap) disarms it.
  return { grabbed, handlers: responder.panHandlers, onTouchEnd: stop };
}

const E = theme.editor;
const sizeAt = (depth: number) =>
  E.fontSizes[Math.min(depth, E.fontSizes.length - 1)]!;

/** How a symbol is drawn (typed '*' and '-' are shown as × and −). */
const SHOW: Partial<Record<string, string>> = {
  '*': '×',
  '-': '−',
  // «ou» between two statements (pack B1): one symbol, written as the word.
  '\u2228': 'ou',
};
/** Letters are italic, as in the rendered formulas (x is never read as ×); α, β, λ (pack B1) too, never π. */
const LETTER = /^[a-z\u03B1-\u03BF\u03C1-\u03C9]$/;
/** Binary signs, "=" and the relations get space around them (× never touches x). */
const OPERATOR = /^[-+*=<>\u2264\u2265\u21D4\u21D2\u2228\u2208\u222A]$/;
/** C(n, r) is drawn as the letter C with r above and n below (C_n^r). */
const CHOOSE = 'C';
/** The arrangements A(n, r), drawn like C(n, r) (A_n^r in the CNP books). */
const ARRANGE = 'A';

/** A spot to mark: a whole slot, or one node of it. */
export type Mark = Pick<LineIssue, 'path' | 'index'>;

const samePath = (a: readonly PathStep[], b: readonly PathStep[]) =>
  a.length === b.length &&
  a.every((s, i) => s.i === b[i]!.i && s.slot === b[i]!.slot);

/** What every slot of one editor line needs to draw itself. */
interface ViewCtx {
  cursor: Cursor;
  /** A tap: the cursor goes to `at` in that slot (default: its end). */
  onTap?: (path: PathStep[], at?: number) => void;
  /** The faulty spot (a localized wrong line, an unreadable one). */
  mark?: Mark;
  sel?: Selection;
  /** The node a wrap just made, while it is shown. */
  flash?: Mark;
  /** The cursor element, measured so a long line keeps it in view. */
  cursorRef?: React.RefObject<React.ComponentRef<typeof View> | null>;
}

/** A slot: its nodes with the cursor; empty slots show a box. Tap = cursor to its end. */
function Slot({
  nodes,
  path,
  depth,
  ctx,
  boxed = false,
}: {
  nodes: readonly Node[];
  path: PathStep[];
  depth: number;
  ctx: ViewCtx;
  /** The owner draws the box (a scaffold's blank): no dashed box of its own. */
  boxed?: boolean;
}) {
  const size = sizeAt(depth);
  const { cursor, mark, flash, onTap } = ctx;
  const active = samePath(path, cursor.path);
  const marked = mark !== undefined && samePath(path, mark.path);
  const faulty = marked && mark.index === undefined;
  const sel = ctx.sel && samePath(ctx.sel.path, path) ? ctx.sel : undefined;
  const flashAt = flash && samePath(flash.path, path) ? flash.index : undefined;
  const caret = (key: string) => (
    <View
      key={key}
      ref={ctx.cursorRef}
      style={[styles.cursor, { height: size * E.cursorRatio }]}
      testID="editor-cursor"
    />
  );
  const view = (i: number) => (
    <NodeView
      key={i}
      node={nodes[i]!}
      path={path}
      index={i}
      depth={depth}
      ctx={ctx}
    />
  );
  const decorated = (i: number) =>
    marked && mark.index === i ? (
      <View key={i} style={styles.faulty} testID="editor-faulty-node">
        {view(i)}
      </View>
    ) : flashAt === i ? (
      <View key={i} style={styles.flash} testID="editor-flash">
        {view(i)}
      </View>
    ) : (
      view(i)
    );
  const items: React.ReactNode[] = [];
  let i = 0;
  while (i < nodes.length) {
    if (active && cursor.at === i) {
      items.push(caret(`c${i}`));
    }
    if (sel && i === sel.from && sel.to > sel.from) {
      const inner: React.ReactNode[] = [];
      for (let k = sel.from; k < sel.to; k += 1) {
        inner.push(view(k));
      }
      items.push(
        <View key={`s${i}`} style={styles.selection} testID="editor-selection">
          {inner}
        </View>,
      );
      i = sel.to;
      continue;
    }
    items.push(decorated(i));
    i += 1;
  }
  if (active && cursor.at === nodes.length) {
    items.push(caret('end'));
  }
  const empty = nodes.length === 0;
  return (
    <Pressable
      onPress={onTap && (() => onTap(path))}
      disabled={!onTap}
      style={[
        styles.slot,
        empty && {
          minWidth: size * E.slotRatio,
          minHeight: size * E.slotRatio,
        },
        empty && !boxed && styles.empty,
        active && path.length > 0 && styles.activeSlot,
        empty && active && styles.activeEmpty,
        faulty && styles.faulty,
      ]}
      {...(active && path.length > 0 && { testID: 'editor-active-slot' })}
      {...(faulty && { testID: 'editor-faulty-slot' })}
    >
      {items}
    </Pressable>
  );
}

function NodeView({
  node,
  path,
  index,
  depth,
  ctx,
}: {
  node: Node;
  path: PathStep[];
  index: number;
  depth: number;
  ctx: ViewCtx;
}) {
  const size = sizeAt(depth);
  const at = (slot: PathStep['slot']) => [...path, { i: index, slot }];
  switch (node.k) {
    case 'sym': {
      const text = (
        <Text
          style={[
            styles.sym,
            LETTER.test(node.v) && styles.letter,
            OPERATOR.test(node.v) && styles.operator,
            node.lock && styles.locked,
            { fontSize: size },
          ]}
        >
          {SHOW[node.v] ?? node.v}
        </Text>
      );
      const { onTap } = ctx;
      // A tap on a symbol puts the cursor right after it.
      return onTap ? (
        <Pressable
          onPress={() => onTap(path, index + 1)}
          hitSlop={E.tapSlop}
          testID="editor-sym"
        >
          {text}
        </Pressable>
      ) : (
        text
      );
    }
    case 'frac':
      return (
        <View style={styles.frac}>
          <Slot nodes={node.num} path={at('num')} depth={depth + 1} ctx={ctx} />
          <View style={styles.bar} />
          <Slot nodes={node.den} path={at('den')} depth={depth + 1} ctx={ctx} />
        </View>
      );
    case 'pow':
      return (
        <View style={{ marginBottom: size * E.liftRatio }}>
          <Slot nodes={node.exp} path={at('exp')} depth={depth + 1} ctx={ctx} />
        </View>
      );
    case 'group': {
      const glyph = (text: string) => (
        <Text
          style={[styles.sym, node.lock && styles.locked, { fontSize: size }]}
        >
          {text}
        </Text>
      );
      const body = (
        <Slot nodes={node.body} path={at('body')} depth={depth} ctx={ctx} />
      );
      if (node.fn === 'sqrt') {
        // √ with its bar over the radicand, as on paper.
        return (
          <View style={styles.group} testID="editor-fn-sqrt">
            {glyph(RADICAL)}
            <View style={[styles.radicand, node.lock && styles.radicandLocked]}>
              {body}
            </View>
          </View>
        );
      }
      if (node.fn === 'conj') {
        // z\u0304: the conjugate as a bar over its group, as on paper.
        return (
          <View style={styles.group} testID="editor-fn-conj">
            <View style={styles.conjBar}>{body}</View>
          </View>
        );
      }
      if (node.fn === 'vec') {
        // Pack V1: →AB, the arrow over its group, as on paper.
        return (
          <View style={styles.group} testID="editor-fn-vec">
            <View style={styles.conjBar}>
              {body}
              <View
                style={[styles.vecHead, node.lock && styles.vecHeadLocked]}
              />
            </View>
          </View>
        );
      }
      if (node.fn === 'norm') {
        // Pack V4: ‖u‖, the norm between double bars, as on paper.
        return (
          <View style={styles.group} testID="editor-fn-norm">
            {glyph('\u2016')}
            {body}
            {glyph('\u2016')}
          </View>
        );
      }
      if (node.fn === 'abs') {
        return (
          <View style={styles.group} testID="editor-fn-abs">
            {glyph('|')}
            {body}
            {glyph('|')}
          </View>
        );
      }
      // ln(…), sin(…): the name upright, as in the rendered formulas; a
      // printed function's name f(…) in italics, as a letter.
      return (
        <View
          style={styles.group}
          {...(node.fn && { testID: `editor-fn-${node.fn}` })}
          {...(node.name !== undefined && { testID: 'editor-name' })}
        >
          {node.fn && glyph(FN_GLYPH[node.fn] ?? node.fn)}
          {node.name !== undefined && (
            <Text
              style={[
                styles.sym,
                styles.letter,
                node.lock && styles.locked,
                { fontSize: size },
              ]}
            >
              {node.name}
            </Text>
          )}
          {glyph(PAREN.open)}
          {body}
          {glyph(PAREN.close)}
        </View>
      );
    }
    case 'lim': {
      // « lim » upright, « x → » and the point under it (smaller), as on paper.
      const small = sizeAt(depth + 1);
      return (
        <View style={styles.lim} testID="editor-lim">
          <Text
            style={[styles.sym, node.lock && styles.locked, { fontSize: size }]}
          >
            {LIM}
          </Text>
          <View style={styles.limUnder}>
            <Text
              style={[
                styles.sym,
                styles.letter,
                node.lock && styles.locked,
                { fontSize: small },
              ]}
            >
              {node.v ?? 'x'}
            </Text>
            <Text
              style={[
                styles.sym,
                node.lock && styles.locked,
                { fontSize: small },
              ]}
            >
              {ARROW}
            </Text>
            <Slot nodes={node.at} path={at('at')} depth={depth + 1} ctx={ctx} />
          </View>
        </View>
      );
    }
    case 'choose':
      if (node.f === 'V') {
        // Pack V2: a vector's components as a column between tall parentheses (x on top).
        const tall = { fontSize: size * 2, lineHeight: size * 2.4 };
        return (
          <View style={styles.group} testID="editor-col">
            <Text style={[styles.sym, node.lock && styles.locked, tall]}>{PAREN.open}</Text>
            <View style={styles.colArgs}>
              <Slot nodes={node.n} path={at('n')} depth={depth} ctx={ctx} />
              <Slot nodes={node.r} path={at('r')} depth={depth} ctx={ctx} />
            </View>
            <Text style={[styles.sym, node.lock && styles.locked, tall]}>{PAREN.close}</Text>
          </View>
        );
      }
      return (
        <View style={styles.group}>
          <Text
            style={[styles.sym, node.lock && styles.locked, { fontSize: size }]}
          >
            {node.f === 'A' ? ARRANGE : CHOOSE}
          </Text>
          <View style={styles.chooseArgs}>
            <Slot nodes={node.r} path={at('r')} depth={depth + 1} ctx={ctx} />
            <Slot nodes={node.n} path={at('n')} depth={depth + 1} ctx={ctx} />
          </View>
        </View>
      );
    case 'hole':
      // A blank of a scaffold: always boxed (dashed), filled or not.
      return (
        <View
          style={[styles.hole, { minWidth: size * E.slotRatio }]}
          testID="editor-hole"
        >
          <Slot
            nodes={node.fill}
            path={at('fill')}
            depth={depth}
            ctx={ctx}
            boxed
          />
        </View>
      );
  }
}

const PAREN = { open: '(', close: ')' };
const RADICAL = '\u221A';
const LIM = 'lim';
const ARROW = ' \u2192 ';

/** The editor line (horizontal scroll for long lines); tap a slot or a symbol to move the cursor. */
export function EditorLine({
  state,
  onKey,
  mark,
  showFlash = false,
  onDrag,
  testID,
}: {
  state: EditorState;
  onKey?: (k: Key) => void;
  mark?: Mark;
  /** Show the node a wrap just made (the card times it). */
  showFlash?: boolean;
  /** Hold then slide on the line: one cursor place each step (useCursorDrag). */
  onDrag?: (dir: 'left' | 'right') => void;
  testID?: string;
}) {
  const cursorDrag = useCursorDrag(onDrag);
  // A line wider than the field scrolls: the cursor stays in view (typing at
  // the end, ← back to the start), with an inner margin on both sides.
  const scroll = useRef<ScrollViewInstance>(null);
  const content = useRef<React.ComponentRef<typeof View>>(null);
  const cursorRef = useRef<React.ComponentRef<typeof View>>(null);
  const scrollX = useRef(0);
  const viewWidth = useRef(0);
  /** Where the math starts in the field (a tap left of it goes to the line's start). */
  const rowX = useRef(0);
  /** Scroll so the cursor is in view (after an edit, a layout, a size change). */
  const follow = () => {
    const c = cursorRef.current;
    const host = content.current;
    if (!c || !host || typeof c.measureLayout !== 'function') {
      return;
    }
    c.measureLayout(host, x => {
      const next = scrollForCursor(
        x,
        scrollX.current,
        viewWidth.current,
        theme.space.lg,
      );
      if (next !== null) {
        scroll.current?.scrollTo({ x: next, animated: false });
        scrollX.current = next;
      }
    });
  };
  useEffect(follow);
  const ctx: ViewCtx = {
    cursor: state.cursor,
    cursorRef,
    ...(mark && { mark }),
    ...(state.sel && { sel: state.sel }),
    ...(showFlash && state.flash && { flash: state.flash }),
    ...(onKey && {
      onTap: (path: PathStep[], at?: number) =>
        onKey(at === undefined ? { focus: path } : { focus: path, at }),
    }),
  };
  return (
    <View
      style={[styles.line, cursorDrag.grabbed && styles.lineGrabbed]}
      {...cursorDrag.handlers}
      onTouchEnd={cursorDrag.onTouchEnd}
      onTouchCancel={cursorDrag.onTouchEnd}
    >
      <ScrollView
        ref={scroll}
        horizontal
        scrollEnabled={!cursorDrag.grabbed}
        onLayout={e => {
          viewWidth.current = e.nativeEvent.layout.width;
          follow();
        }}
        onContentSizeChange={follow}
        onScroll={e => {
          scrollX.current = e.nativeEvent.contentOffset.x;
        }}
        scrollEventThrottle={LINE_SCROLL_THROTTLE_MS}
        contentContainerStyle={[styles.lineContent, styles.lineFill]}
        testID={testID}
      >
        {/* A tap on the field outside the math (beside it, above, below)
            goes back to the main line: to its end, or to its start when it
            is left of the math (owner, 2026-11-21: out of an exponent or a
            denominator by a tap on the empty field). */}
        <Pressable
          onPress={
            onKey &&
            (e => {
              const left = e.nativeEvent?.locationX ?? Infinity;
              onKey({
                focus: [],
                at: left < rowX.current ? 0 : state.root.length,
              });
            })
          }
          disabled={!onKey}
          style={styles.lineTapArea}
          testID={testID && `${testID}-field`}
        >
          <View
            ref={content}
            style={styles.lineRow}
            onLayout={e => {
              rowX.current = e.nativeEvent.layout.x;
            }}
          >
            <Slot nodes={state.root} path={[]} depth={0} ctx={ctx} />
          </View>
        </Pressable>
      </ScrollView>
    </View>
  );
}

/** onScroll of a long line at most this often (only the cursor follow uses it). */
const LINE_SCROLL_THROTTLE_MS = 50;

/** No slot is ever active: a line drawn without a caret. */
const NO_CURSOR: Cursor = { path: [{ i: -1, slot: 'body' }], at: -1 };

/**
 * A finished line, drawn as written (stacked fractions, blanks) without a
 * caret or taps; a wide line scrolls sideways. Memoized: a page of earlier
 * lines does not redraw while he types the next one.
 */
export const MathLine = memo(function MathLineImpl({
  nodes,
  testID,
}: {
  nodes: readonly Node[];
  testID?: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.lineContent}
      testID={testID}
    >
      <View style={styles.lineRow}>
        <Slot nodes={nodes} path={[]} depth={0} ctx={{ cursor: NO_CURSOR }} />
      </View>
    </ScrollView>
  );
});

/** Key labels (structure keys drawn as their shape, not as "^(" text). */
const LABEL: Record<string, string> = {
  frac: '▭⁄▭',
  pow: '□ⁿ',
  group: '( )',
  close: ')',
  left: '←',
  right: '→',
  up: '↑',
  down: '↓',
  undo: '↶',
  redo: '↷',
  back: '⌫',
  clear: 'C',
  '*': '×',
  '-': '−',
  div: '÷',
  choose: CHOOSE,
  arrange: ARRANGE,
  ln: 'ln',
  sqrt: '\u221A',
  abs: '|\u25A1|',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  // Written tan⁻¹ in Tunisian Maths, never « arctan » (RECIPROQUES.md).
  arctan: 'tan\u207B\u00B9',
  log: 'log',
  // The partie entière, written floor(x) for the parser, shown E(x).
  floor: 'E',
  // Pack J: the conjugate key, a box under a bar.
  conj: '\u25A1\u0305',
  // Pack V1: the vector key, a box under an arrow (the pad's → moves the cursor).
  vec: '\u25A1\u20D7',
  vec0: '0\u20D7',
  // Pack V4: the norm key, a box between double bars; cos⁻¹ as on the calculator.
  norm: '\u2016\u25A1\u2016',
  arccos: 'cos\u207B\u00B9',
  // Pack V2: the column of components (two boxes, one above the other) and det.
  col: '(\u22EE)',
  det: 'd\u00E9t',
  // Pack K: PGCD( ; ) and PPCM( ; ), as the copy writes them.
  pgcd: 'PGCD',
  ppcm: 'PPCM',
  lim: 'lim',
  // The pad's relation keys (keys.ts) and the symbols the line draws.
  lt: '<',
  le: '\u2264',
  gt: '>',
  ge: '\u2265',
  iff: '\u21D4',
  inf: '\u221E',
  alpha: '\u03B1',
  '\u2228': 'ou',
};

/** How a function group is shown when its name is not its parser name. */
const FN_GLYPH: Partial<Record<string, string>> = {
  arctan: 'tan\u207B\u00B9',
  // Pack V4: written cos⁻¹ like tan⁻¹ (the calculator's name in Tunisian books).
  arccos: 'cos\u207B\u00B9',
  floor: 'E',
  det: 'd\u00E9t',
  pgcd: 'PGCD',
  ppcm: 'PPCM',
};

export type KeyId =
  | Sym
  | Fn
  | 'frac'
  | 'div'
  | 'pow'
  | 'group'
  | 'choose'
  | 'arrange'
  | 'col'
  | 'lim'
  | 'close';

/** Default keys for A1-A3 lines; content can narrow them (contextual keys). */
export const DEFAULT_KEYS: readonly KeyId[] = [
  'x',
  'e',
  'frac',
  'pow',
  'group',
  'close',
  '+',
  '-',
  '*',
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
];

/** Contextual keys, folded with ▾ so the question stays visible. */
export function EditorKeys({
  keys,
  collapsed,
  onKey,
  testID,
}: {
  keys: readonly KeyId[];
  collapsed: boolean;
  onKey: (k: Key) => void;
  testID: string;
}) {
  const { t } = useTranslation();
  // As many 44 pt keys per row as the card width holds (fewer rows).
  const [cols, setCols] = useState<number>(E.keysPerRow);
  if (collapsed) {
    return null;
  }
  // ")" comes with the parentheses key.
  const shown = keys.flatMap(k =>
    k === 'group' && !keys.includes('close')
      ? ['group' as const, 'close' as const]
      : [k],
  );
  const rows: KeyId[][] = [];
  shown.forEach((k, i) => {
    if (i % cols === 0) {
      rows.push([]);
    }
    rows[rows.length - 1]!.push(k);
  });
  return (
    <View
      style={styles.keys}
      onLayout={e => {
        const w = e.nativeEvent.layout.width;
        const fit = Math.floor((w + E.keyGap) / (theme.size.touch + E.keyGap));
        setCols(Math.max(1, fit));
      }}
      testID={`${testID}-keys`}
    >
      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map(k => (
            <KeyButton
              // Rows with fewer keys keep the key width of full rows.
              grow={row.length === cols}
              key={k}
              k={k}
              onKey={onKey}
              label={LABEL[k] ?? k}
              {...(k === 'frac' && { icon: <FracIcon /> })}
              // Structure keys stand out (DESIGN.md §3).
              emphasis={k === 'frac' || k === 'pow'}
              a11y={t(`lines.key.${k}`, { defaultValue: k })}
              testID={`${testID}-key-${k}`}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

/** A long press on a key with variants (shorter than the system's 500 ms). */
const LONG_PRESS_MS = 350;

export function KeyButton<K>({
  k,
  onKey,
  onLongPress,
  hint,
  label,
  a11y,
  testID,
  wide = false,
  grow = true,
  disabled = false,
  small = false,
  weight = 1,
  tool = false,
  emphasis = false,
  icon,
}: {
  k: K;
  onKey: (k: K) => void;
  label: string;
  a11y: string;
  testID: string;
  wide?: boolean;
  /** Share the row's width (false: keep a full row's key width). */
  grow?: boolean;
  disabled?: boolean;
  /** A text label (smaller type). */
  small?: boolean;
  /** Share of the row (flex). */
  weight?: number;
  /** Arrow / tool keys: a light pen tint, apart from the symbol keys. */
  tool?: boolean;
  /** A structure key (fraction, power): pen border. */
  emphasis?: boolean;
  /** A drawn glyph instead of the text label (the label stays for tests / a11y). */
  icon?: React.ReactNode;
  /** A long press (the key's variants), and what it does, for screen readers. */
  onLongPress?: () => void;
  hint?: string;
}) {
  return (
    <Pressable
      onPress={() => onKey(k)}
      {...(onLongPress && { onLongPress, delayLongPress: LONG_PRESS_MS })}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      {...(hint && { accessibilityHint: hint })}
      accessibilityState={{ disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.key,
        weight !== 1 && { flex: weight },
        !grow && styles.fixed,
        wide && styles.wide,
        tool && styles.tool,
        emphasis && styles.emphasis,
        pressed && styles.pressed,
        disabled && styles.keyDisabled,
      ]}
    >
      {icon ?? (
        <Text
          style={[
            styles.keyText,
            small && styles.keySmall,
            typeof k === 'string' && LETTER.test(k) && styles.keyLetter,
            disabled && styles.keyTextDisabled,
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

/** The fraction key: a box over a bar over a box (from the mockups). */
export function FracIcon() {
  return (
    <View style={styles.fracIcon} accessible={false}>
      <View style={styles.fracBox} />
      <View style={styles.fracBar} />
      <View style={styles.fracBox} />
    </View>
  );
}

export const KEY_LABEL = LABEL;

/** Gap between keys (2 pt: six 44 pt keys fit a 280 pt card). */
export const KEY_GAP = E.keyGap;

const styles = StyleSheet.create({
  // The line being written: 2 pt pen border (DESIGN.md §3).
  // The border sits outside the scroll: a scrolled line keeps an inner margin
  // (it never runs under the border).
  line: {
    minHeight: E.minHeight,
    borderWidth: theme.border.active,
    borderColor: theme.color.penEdge,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.card,
    paddingHorizontal: theme.space.sm,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // The cursor is grabbed (a held finger slides it): highlighter fill.
  lineGrabbed: { backgroundColor: theme.color.highlighterSoft },
  lineContent: {
    alignItems: 'center',
    paddingHorizontal: theme.space.xxs,
    paddingVertical: theme.space.xs,
    direction: 'ltr',
  },
  lineRow: { flexDirection: 'row', alignItems: 'center', direction: 'ltr' },
  // The line's content fills the field, so every tap in it lands somewhere.
  lineFill: { flexGrow: 1 },
  lineTapArea: {
    flexGrow: 1,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  slot: { flexDirection: 'row', alignItems: 'flex-end', direction: 'ltr' },
  empty: {
    borderWidth: theme.border.thin,
    borderStyle: 'dashed',
    borderColor: E.color.slot,
    borderRadius: theme.radius.xs,
  },
  activeSlot: {
    backgroundColor: E.color.activeSlotBackground,
    borderRadius: theme.radius.xs,
  },
  activeEmpty: { borderColor: E.color.activeSlot },
  faulty: {
    backgroundColor: E.color.faultySlot,
    borderRadius: theme.radius.xs,
  },
  cursor: { width: E.cursorWidth, backgroundColor: E.color.cursor },
  sym: {
    color: theme.color.textPrimary,
    fontFamily: theme.font.family.math.family,
    writingDirection: 'ltr',
  },
  letter: { fontStyle: theme.font.style.italic },
  operator: { marginHorizontal: E.operatorSpace },
  selection: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: E.color.selection,
    borderRadius: theme.radius.xs,
  },
  flash: {
    borderWidth: theme.border.medium,
    borderColor: E.color.activeSlot,
    backgroundColor: E.color.activeSlotBackground,
    borderRadius: theme.radius.xs,
  },
  frac: { alignItems: 'center', marginHorizontal: theme.space.xxxs },
  bar: {
    alignSelf: 'stretch',
    height: E.barHeight,
    backgroundColor: theme.color.inkFill,
  },
  group: { flexDirection: 'row', alignItems: 'center' },
  // The radicand of √: the bar over it is its top border.
  // Pack J: z\u0304, the conjugate's bar over its group.
  conjBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: E.barHeight,
    borderTopColor: theme.color.inkEdge,
  },
  // Pack V1: the head of the vector's arrow, at the right end of its bar.
  vecHead: {
    position: 'absolute',
    ...theme.mathSide.endEdge(-theme.space.xxxs),
    top: -(theme.space.xxxs + E.barHeight),
    ...theme.mathSide.endPointer(theme.space.xxs, theme.space.xxxs, theme.color.inkEdge),
  },
  vecHeadLocked: theme.mathSide.endPointer(theme.space.xxs, theme.space.xxxs, theme.color.inkMuted),
  radicand: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderTopWidth: E.barHeight,
    borderTopColor: theme.color.inkEdge,
    paddingHorizontal: theme.space.xxxs,
  },
  radicandLocked: { borderTopColor: theme.color.inkMuted },
  // A scaffold's given parts: muted ink (its blanks are boxed, not colour alone).
  locked: { color: theme.color.inkMuted },
  hole: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    borderWidth: theme.border.thin,
    borderStyle: 'dashed',
    borderColor: theme.color.penEdge,
    borderRadius: theme.radius.xs,
    paddingHorizontal: theme.space.xxxs,
    marginHorizontal: theme.space.xxxs,
  },
  chooseArgs: { alignItems: 'flex-start', gap: theme.space.xxxs },
  // Pack V2: the column's two components, centred one above the other.
  colArgs: { alignItems: 'center', gap: theme.space.xxxs, direction: 'ltr' },
  // lim over « x → point », as on paper.
  lim: {
    alignItems: 'center',
    marginHorizontal: theme.space.xxxs,
    direction: 'ltr',
  },
  limUnder: { flexDirection: 'row', alignItems: 'center', direction: 'ltr' },
  keys: { gap: E.keyGap, direction: 'ltr' },
  row: { flexDirection: 'row', gap: E.keyGap },
  // « Cahier vivant » keys (docs/REDESIGN_PLAN.md stage 3, writing mockups 1a-1b):
  // borderless, on a light fill; the label says what the key is.
  key: {
    flex: 1,
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.keyFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fixed: { flex: 0, width: theme.size.touch },
  wide: { flex: 0, paddingHorizontal: theme.space.md },
  tool: { backgroundColor: E.color.toolKey },
  // The structure key in use (fraction, power): a pen edge, not colour alone.
  emphasis: {
    borderWidth: theme.border.line,
    borderColor: theme.color.penEdge,
  },
  pressed: { backgroundColor: theme.color.highlighterSoft },
  // Solid colours, not opacity: the label stays readable (4.59:1 on white).
  keyDisabled: { backgroundColor: theme.color.card },
  keyTextDisabled: { color: theme.color.inkDisabled },
  keyText: { fontSize: theme.font.size.title, color: theme.color.ink },
  fracIcon: { alignItems: 'center', gap: E.fracIcon.gap },
  fracBox: {
    width: E.fracIcon.boxWidth,
    height: E.fracIcon.boxHeight,
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
    borderRadius: theme.radius.xs,
  },
  fracBar: {
    width: E.fracIcon.barWidth,
    height: theme.border.line,
    backgroundColor: theme.color.inkFill,
  },
  keyLetter: {
    fontFamily: theme.font.family.math.family,
    fontStyle: theme.font.style.italic,
  },
  keySmall: { fontSize: theme.font.size.callout },
});
