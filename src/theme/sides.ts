/**
 * Named sides (DESIGN.md §8). The app is laid out LTR (no forced RTL,
 * DECISIONS.md), so React Native's start/end mean left/right; Arabic reading
 * starts at the right. Wherever a side carries meaning (rails, tabs, the jump
 * button, bubble sides, header and bar order), use these roles instead of
 * left/right. LTR math and data (tables, charts, the slider) and decorative
 * corners keep physical sides. If the app ever switches to native RTL, only
 * this file changes.
 *
 * Text direction (D114, 2026-11-28): an app text (`t(...)`) forces no
 * `writingDirection`. It reads from its first letter, derja right to left and
 * its French left to right (src/i18n/direction.test.ts). Only derja content
 * that can start with a French run (the exercise's sentences, his own words,
 * the AI's text) keeps `writingDirection: 'rtl'`.
 */
import type { ViewStyle } from 'react-native';

type Edge = (v: number) => ViewStyle;

/** The Arabic reading direction: starts at the right. */
export const reading = {
  /** A row whose children are listed in reading order (first = rightmost). */
  row: 'row-reverse',
  /** alignSelf / alignItems at the reading start (right) / end (left). */
  startAlign: 'flex-end',
  endAlign: 'flex-start',
  textAlign: 'right',
  startEdge: (v => ({ right: v })) as Edge,
  endEdge: (v => ({ left: v })) as Edge,
} as const;

/**
 * The French frame of the tab screens (Accueil, Formules, Mes erreurs,
 * Chapitres): read left to right, like the French they are written in
 * (docs/REDESIGN_PLAN.md, owner's default 1, 2026-11-22). The lesson keeps
 * `reading`.
 */
export const frame = {
  row: 'row',
  startAlign: 'flex-start',
  endAlign: 'flex-end',
  textAlign: 'left',
  startEdge: (v => ({ left: v })) as Edge,
  endEdge: (v => ({ right: v })) as Edge,
} as const;

/**
 * The side of a lesson view whose app texts switch language with the
 * explanations (D114): derja starts at the right (`reading`), its French at
 * the left, read left to right (`frame`). The text reads from its first
 * letter; this sets where it is aligned and where a row starts (the warm-up's
 * intro and its bullets, the start card's note). `rtl`: i18next's
 * `i18n.dir() === 'rtl'`.
 */
export const textSide = (rtl: boolean) => (rtl ? reading : frame);

/** Math and exam-paper lines: always LTR, they start at the left. */
export const mathSide = {
  row: 'row',
  startEdge: (v => ({ left: v })) as Edge,
  endEdge: (v => ({ right: v })) as Edge,
  /**
   * A triangle pointing to the end of the math line (pack V1: the head of a
   * vector's arrow): `long` from its base to its tip, `half` its half-height.
   */
  endPointer: (long: number, half: number, color: string): ViewStyle => ({
    borderTopWidth: half,
    borderBottomWidth: half,
    borderLeftWidth: long,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    borderLeftColor: color,
  }),
} as const;
