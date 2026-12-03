/**
 * Each kind's picture (D125), decorative: a curve, a table, a sheet. Drawn
 * on the ladder's tabs and in the profile's «Ce qui t'aide».
 */
import type { ExplanationKind } from '../../../../content/help/schema';

export const KIND_ICON: Record<ExplanationKind, string> = {
  picture: 'M3 20h18 M4 20V4 M5 17c4 0 5-9 9-10s5 2 6 2',
  example: 'M4 5h16 M4 12h16 M4 19h16 M10 3v18',
  rule: 'M4 3h16v18H4z M8 8h8 M8 12h8 M8 16h5',
};
