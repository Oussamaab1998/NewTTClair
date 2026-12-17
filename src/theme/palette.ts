/**
 * Raw color values. Internal to src/theme: components never import this file,
 * they read the semantic tokens in ./tokens.ts. A redesign changes values here
 * (and, if roles change, the mapping in tokens.ts).
 */
export const palette = {
  neutral0: '#ffffff',
  neutral50: '#fffdf5',
  neutral100: '#f5f5f7',
  neutral150: '#e9e9ee',
  neutral175: '#e8e8ed',
  neutral200: '#d2d2d7',
  neutral250: '#d0d0d8',
  neutral300: '#e6dcc0',
  neutral350: '#dddddd',
  neutral600: '#6e6e73',
  neutral800: '#3a3a3c',
  neutral900: '#1d1d1f',
  neutral950: '#111111',
  scrim: 'rgba(0,0,0,0.3)',

  brand500: '#0a66c2',
  brand50: '#e8f0fe',
  brand100: '#c6dbf7',
  violet500: '#7b5ea7',

  positive600: '#1e7d32',
  positive50: '#e8f5e9',
  caution600: '#9a5b00',
  caution50: '#fff4e0',
  critical600: '#b3261e',
  critical50: '#fdecea',
  notice600: '#24527a',
  notice50: '#eaf2fb',

  // Cahier direction (docs/DESIGN.md §2).
  paper: '#f2f5fb',
  paperGrid: '#dde5f3',
  paperBorder: '#c5d2ea',
  /** « Cahier vivant » (docs/REDESIGN_PLAN.md, stage 1): the softer, decorative card edge. */
  paperEdge: '#dfe5f1',
  /** A quiet surface sunk into the paper: segmented tracks, the keys' fill. */
  paperSunken: '#e3e9f5',
  /** A quiet tinted surface: secondary buttons and tiles (ink on it 11.6:1). */
  penWash: '#e6edfd',
  /** A key's fill (borderless keys; ink on it 12.3:1). */
  keyFill: '#eef2fa',
  /** Control edges: 3.65:1 on card, 3.34:1 on paper (WCAG 1.4.11 non-text). */
  controlBorder: '#7486ad',
  ink: '#1b2a57',
  inkMuted: '#55627f',
  /** Disabled primary fill: white on it is 4.59:1 (WCAG AA for text). */
  inkDisabled: '#6b7590',
  inkScrim: 'rgba(27,42,87,0.4)',
  /** The empty segments of a progress bar on an ink card (ink with 22 % white). */
  inkTrack: '#4a5579',
  pen: '#2f5bea',
  penTint: '#f4f8ff',
  highlighter: '#ffe680',
  highlighterSoft: '#fff4bf',
  green700: '#1e7a4c',
  green50: '#e6f4ec',
  green900: '#14532d',
  redPencil: '#b8243d',
  red50: '#fff1f3',
  red200: '#e9a3ae',
  red900: '#7a1428',
  amber50: '#fff6cc',
  amber500: '#e0b800',
  amber900: '#5a4500',
  teal700: '#1e7a7a',
  /** The probability subject's tint (home icon square; teal700 on it 4.9:1). */
  teal50: '#e3f1f1',
  /**
   * The bac Maths subjects (C2, docs/bac/maths/PHASE0_PLAN.md B3): tag fill
   * (white on it ≥ 5.9:1) and the icon square's tint (the fill on it ≥ 5:1).
   */
  violet700: '#6b4ba3',
  violet50: '#efe9f8',
  plum700: '#a3366f',
  plum50: '#f9e8f1',
  olive700: '#5c6a17',
  olive50: '#eef1dc',
  sea700: '#1d6a96',
  sea50: '#e2eff7',
  /** Pack L: the statistics subject (white on ochre700 6.8:1, ochre700 on ochre50 5.9:1). */
  ochre700: '#7d5210',
  ochre50: '#f6eedd',

  series1: '#1f5fbf',
  series2: '#b35900',
  series3: '#2e7d32',
  series4: '#8e24aa',
  series5: '#c62828',
  series6: '#00838f',

  /** Red / black urn balls (white letter 6.53:1; hue 26° from redPencil, not an error red). */
  ballRed: '#9c4221',
  ballBlack: '#22252b',
} as const;
