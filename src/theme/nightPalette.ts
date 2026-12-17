/**
 * The night colours (« Cahier vivant » stage 8b, mockup 2d «tableau»): a deep
 * navy page, raised navy surfaces, light ink, a pen blue lightened for text,
 * the highlighter as a dimmed gold that light text can sit on, pencils
 * (green, red, amber) as dark tints with light words. Internal to src/theme,
 * like palette.ts; tokens.ts pairs each role with its light value. Contrast
 * pairs: contrast.test.ts.
 */
export const nightPalette = {
  page: '#0f1630',
  pageGrid: '#1a2450',
  /** Cards, sheets, the dock. */
  surface: '#19224a',
  /** Raised quiet controls: secondary buttons, keys, tiles. */
  raised: '#232e5e',
  /** Sunk under the page: segmented-control tracks. */
  sunken: '#0a1027',
  edge: '#2c3768',
  /** Control edges: 3.8:1 on a surface. */
  control: '#6f7cb0',
  text: '#e8ecf8',
  textMuted: '#a9b3d1',
  textDisabled: '#8a93b3',
  /** Primary buttons, the home's card: white words on it. */
  inkFill: '#3b4b96',
  inkFillDisabled: '#3a4266',
  inkEdge: '#c3cce6',
  /** The pen on the page: links, his lines, the cursor. */
  pen: '#9db2ff',
  penFill: '#3d63e6',
  penEdge: '#8fa8ff',
  penTint: '#1e2a5e',
  /** The highlighter at night: dimmed gold, light words on it (5.5:1). */
  marker: '#6e5c16',
  markerSoft: '#352e16',
  onInkMuted: '#c5d2ea',
  onInkTrack: '#5a69a6',
  green: '#5fd39a',
  greenBg: '#163a2b',
  greenText: '#a6ecc8',
  greenFill: '#1e7a4c',
  red: '#ff8fa3',
  redBg: '#3a1724',
  redEdge: '#8a3a4c',
  redText: '#ffc2cd',
  amberBg: '#352e16',
  amberEdge: '#c9a400',
  amberText: '#f5dc7a',
  teal: '#5cc7c7',
  tealFill: '#1a7272',
  tealTint: '#163a3a',
  /** The bac Maths subjects (C2): fills (white on them ≥ 4.7:1) and tints. */
  violetFill: '#7d5fc0',
  violetTint: '#2c2342',
  plumFill: '#b4447f',
  plumTint: '#3d1f30',
  oliveFill: '#66761c',
  oliveTint: '#2b3014',
  seaFill: '#2479aa',
  seaTint: '#16303f',
  /** Pack L: the statistics subject (white on it 5.2:1). */
  ochreFill: '#8f6418',
  ochreTint: '#352b17',
  scrim: 'rgba(0,0,0,0.6)',
  series1: '#6f9cf2',
  series2: '#e8954a',
  series3: '#6cc472',
  series4: '#c98ae0',
  series5: '#f07a7a',
  series6: '#4cc3cf',
  /** The editor's slot, active slot and selection. */
  slot: '#4a5585',
  slotActive: '#8fa8ff',
  slotActiveBg: '#1e2a5e',
  selection: '#2f4699',
  faulty: '#4a3a16',
} as const;
