/**
 * Semantic design tokens. Components read these, never raw values: a visual
 * redesign is a change here, not a rewrite. Names say what a value is for,
 * not what it looks like. Two roles may share a value today and diverge later.
 */
import { Platform, StyleSheet } from 'react-native';

import { night } from './night';
import { nightPalette as n } from './nightPalette';
import { palette as p } from './palette';

/** The role's light value, or its night one (stage 8b; chosen once at launch). */
const v = <L extends string, N extends string>(light: L, dark: N): L | N =>
  night ? dark : light;

/** The night set is on (decided at launch, src/theme/night.ts). */
export const isNight = night;

/** The status bar's words: dark on the paper, light at night. */
export const statusBar = night ? 'light-content' : 'dark-content';

export const color = {
  // Re-pointed to the Cahier roles below (DESIGN.md §2).
  textPrimary: v(p.ink, n.text),
  textSecondary: v(p.inkMuted, n.textMuted),
  /** Text on actionPrimary / selected dark surfaces. */
  textOnAccent: p.neutral0,
  textOnInverse: p.neutral0,

  /**
   * The «Formules» feed's notebook page (FORMULAS_FEED_PLAN.md, F5): white
   * for new formulas, pale blue for the review, ruled lines and the margin.
   */
  formulaPage: {
    page: v(p.neutral0, n.surface),
    review: v(p.penTint, n.penTint),
    line: v(p.paperGrid, n.edge),
    margin: v(p.red200, n.redEdge),
  },
  /** Behind the feed and screens (Cahier: flat paper, no grid yet). */
  backgroundApp: v(p.paper, n.page),
  /** Outermost app container, incl. the status-bar area (same paper). */
  backgroundRoot: v(p.paper, n.page),
  surfaceCard: v(p.neutral0, n.surface),
  /** Quiet controls: dev tabs and buttons (Cahier pen tint). */
  surfaceMuted: v(p.penTint, n.penTint),
  surfaceKey: v(p.neutral0, n.raised),
  surfaceKeyPressed: v(p.highlighterSoft, n.markerSoft),
  /** Selected chip / cell / option (Cahier highlighter, with an ink border). */
  surfaceSelected: v(p.highlighter, n.marker),
  /** Selected dev tab. */
  surfaceInverse: p.neutral900,
  surfaceBadge: p.neutral800,
  /** The exam-paper writeup (Cahier card). */
  surfacePaper: v(p.neutral0, n.surface),
  borderPaper: v(p.paperEdge, n.edge),
  borderDefault: v(p.paperEdge, n.edge),

  actionPrimary: v(p.pen, n.pen),
  overlayScrim: v(p.inkScrim, n.scrim),

  devConsoleBackground: p.neutral950,
  devConsoleText: p.neutral350,

  // Cahier roles (docs/DESIGN.md §2). Not used by components yet (D0); the
  // older roles above are re-pointed or replaced phase by phase.
  /** Screen background. */
  paper: v(p.paper, n.page),
  /** The 22 pt grid on paper (only if measured free, DESIGN.md §6). */
  gridLine: v(p.paperGrid, n.pageGrid),
  /** Cards, chips, quiet buttons. */
  card: v(p.neutral0, n.surface),
  /** Card edges, ruling, dividers (decorative, softer since the « Cahier vivant » stage 1). */
  border: v(p.paperEdge, n.edge),
  /** Empty progress tracks and bars (a fill, not an edge). */
  track: v(p.paperEdge, n.edge),
  /** Quiet sunk surface: segmented-control tracks, key fills. */
  sunken: v(p.paperSunken, n.sunken),
  /** Quiet tinted surface: secondary buttons and tiles. */
  wash: v(p.penWash, n.raised),
  /** A key of the keypads (borderless since stage 3). */
  keyFill: v(p.keyFill, n.raised),
  /** Edges that identify a control (buttons, chips, keys, fields, slider track): 3.65:1. */
  borderControl: v(p.controlBorder, n.control),
  /**
   * Text and icons. Since the redesign's stage 8a (docs/REDESIGN_PLAN.md), a
   * colour is named by what it does, so a night set can give each role its own
   * value: text and icons here, the strong fill (primary buttons, the home's
   * card, a selected chip) in `inkFill`, a strong edge in `inkEdge`. Light
   * values are unchanged. __tests__/colorRoles.test.js keeps them apart.
   */
  ink: v(p.ink, n.text),
  /** Primary buttons, the ink card, selected segments: white text on it. */
  inkFill: v(p.ink, n.inkFill),
  /** A strong edge: the selected option, the active card. */
  inkEdge: v(p.ink, n.inkEdge),
  /** A disabled label on a card (4.59:1). */
  inkDisabled: v(p.inkDisabled, n.textDisabled),
  /** The primary button while it cannot act (white label on it: 4.59:1). */
  inkDisabledFill: v(p.inkDisabled, n.inkFillDisabled),
  /** Secondary text, labels, subtitles. */
  inkMuted: v(p.inkMuted, n.textMuted),
  /** Links, the cursor, pen-blue text and icons (the student's lines). */
  pen: v(p.pen, n.pen),
  /** Pen-blue fills: student bubbles, the send button, done marks (white on it). */
  penFill: v(p.pen, n.penFill),
  /** Pen-blue edges: the active field, the current line, a chosen candidate. */
  penEdge: v(p.pen, n.penEdge),
  /** Selected option or chip, current item. */
  highlighter: v(p.highlighter, n.marker),
  /** Current row in the sheet, highlighted sentence. */
  highlighterSoft: v(p.highlighterSoft, n.markerSoft),
  correct: {
    ink: v(p.green700, n.green),
    bg: v(p.green50, n.greenBg),
    text: v(p.green900, n.greenText),
    fill: v(p.green700, n.greenFill),
  },
  /** Red pencil: the mark (ink) and the error note. */
  error: {
    ink: v(p.redPencil, n.red),
    noteBg: v(p.red50, n.redBg),
    noteBorder: v(p.red200, n.redEdge),
    noteText: v(p.red900, n.redText),
  },
  /** On an ink card (the home's «كمّل» card): secondary text (9.8:1) and empty progress segments. */
  onInk: {
    muted: v(p.paperBorder, n.onInkMuted),
    track: v(p.inkTrack, n.onInkTrack),
  },
  /** Draft tag, unreadable-line warning, teacher-note card. */
  draft: {
    bg: v(p.amber50, n.amberBg),
    border: v(p.amber500, n.amberEdge),
    text: v(p.amber900, n.amberText),
  },
  /** Deep-dive sheet: tinted fill, dashed pen edge. */
  deepDive: { bg: v(p.penTint, n.penTint), edge: v(p.pen, n.penEdge) },
  /**
   * Coloured urn balls: the letter (R, N) carries the meaning, the fill is
   * secondary; never the error red (redBlack.test.tsx).
   */
  ball: {
    red: { fill: p.ballRed, text: p.neutral0, edge: p.ballRed },
    black: { fill: p.ballBlack, text: p.neutral0, edge: p.ballBlack },
    /** White on the white card: the ink outline draws the ball (its letter B carries the meaning). */
    white: { fill: p.neutral0, text: p.ink, edge: p.ink },
  },
  /** Subject tag on picker cards. */
  subject: {
    analysis: v(p.pen, n.penFill),
    probability: v(p.teal700, n.tealFill),
    arithmetic: v(p.violet700, n.violetFill),
    complex: v(p.plum700, n.plumFill),
    geometry: v(p.olive700, n.oliveFill),
    space: v(p.sea700, n.seaFill),
    statistics: v(p.ochre700, n.ochreFill),
  },
  /** Behind a subject's icon (home domain cards). */
  subjectTint: {
    analysis: v(p.penTint, n.penTint),
    probability: v(p.teal50, n.tealTint),
    arithmetic: v(p.violet50, n.violetTint),
    complex: v(p.plum50, n.plumTint),
    geometry: v(p.olive50, n.oliveTint),
    space: v(p.sea50, n.seaTint),
    statistics: v(p.ochre50, n.ochreTint),
  },
  /** Behind the sheet and menus. */
  scrim: v(p.inkScrim, n.scrim),
} as const;

/** Feedback tones. Color is never the only signal: each tone has an icon. */
export const feedback = {
  // Cahier pencils (DESIGN.md §2): green, red pencil, draft amber, highlighter.
  success: {
    text: v(p.green700, n.green),
    surface: v(p.green50, n.greenBg),
    icon: '✓',
  },
  warning: {
    text: v(p.amber900, n.amberText),
    surface: v(p.amber50, n.amberBg),
    icon: '!',
  },
  danger: {
    text: v(p.redPencil, n.red),
    surface: v(p.red50, n.redBg),
    icon: '✗',
  },
  info: {
    text: v(p.ink, n.text),
    surface: v(p.highlighterSoft, n.markerSoft),
    icon: 'i',
  },
} as const;
export type FeedbackTone = keyof typeof feedback;

/** Categorical colors for data (values of X); always shown with the value as text. */
export const dataSeries = [
  v(p.series1, n.series1),
  v(p.series2, n.series2),
  v(p.series3, n.series3),
  v(p.series4, n.series4),
  v(p.series5, n.series5),
  v(p.series6, n.series6),
] as const;

export const space = {
  xxxs: 2,
  xxs: 4,
  xs: 6,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
  xxl: 16,
  section: 24,
  sheetBottom: 32,
  /** Above a detour sheet: its tab rises 11 pt over the edge, 8 pt stay clear (round 1). */
  sheetTop: 20,
  scrollEnd: 40,
  /** Indentation per deep-dive level. */
  depthIndent: 14,
  /** Gap inside a table cell. */
  cellInset: 3,
  /** Gap between a chart marker and its label. */
  markerLabel: 3,
  /** Horizontal padding of a one-letter badge. */
  badgeX: 5,
} as const;

export const radius = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  // « Cahier vivant » (docs/REDESIGN_PLAN.md, stage 1): rounder shapes.
  card: 20,
  sheet: 20,
  pill: 22,
  /** Rounded bottom of the urn. */
  urnBase: 40,
  button: 16,
  chip: 12,
  tag: 8,
  /** Top corners of the bottom sheet. */
  sheetTop: 28,
  /** The home's «Continuer» card. */
  hero: 26,
  /** A home tile (bento). */
  tile: 22,
  /** The floating tab bar. */
  tabBar: 32,
} as const;

export const border = {
  hairline: StyleSheet.hairlineWidth,
  thin: 1,
  medium: 1.5,
  thick: 2,
  selected: 2.5,
  focus: 3,
  /** Cahier: cards, chips, buttons. */
  line: 1.5,
  /** Cahier: the active question card. */
  active: 2,
} as const;

/**
 * Bundled faces (assets/fonts, SIL OFL 1.1, listed in Info.plist UIAppFonts;
 * __tests__/fonts.test.ts checks names, files and the plist). Measured on iOS
 * (D0): Tajawal resolves by PostScript name, one static file per weight.
 * STIX Two Text ships as variable fonts whose instances have no PostScript
 * name: by family name, `font.style.italic` and `font.weight.bold` select its
 * real italic and bold instances; its PostScript names do not resolve.
 * A name that does not resolve falls back to the system font (no stack in RN).
 * Android: fontFamily is the file name, so copies sit in
 * android/app/src/main/assets/fonts (Tajawal-*.ttf, «STIX Two Text.ttf» and
 * «STIX Two Text_italic.ttf»; bold STIX is synthesized there). docs/ANDROID_APK.md.
 */
const family = {
  ui: {
    regular: 'Tajawal-Regular',
    medium: 'Tajawal-Medium',
    bold: 'Tajawal-Bold',
    extraBold: 'Tajawal-ExtraBold',
  },
  /** Family name: pair with font.style.italic / font.weight.bold. */
  math: { family: 'STIX Two Text' },
  /** Dev panels and raw text. */
  mono: Platform.select({ ios: 'Courier', default: 'monospace' }),
} as const;

/** Bundled files (relative to assets/), with the name the theme uses for each. */
export const fontFiles: readonly {
  file: string;
  name: string;
  by: 'postScript' | 'family';
}[] = [
  {
    file: 'fonts/tajawal/Tajawal-Regular.ttf',
    name: 'Tajawal-Regular',
    by: 'postScript',
  },
  {
    file: 'fonts/tajawal/Tajawal-Medium.ttf',
    name: 'Tajawal-Medium',
    by: 'postScript',
  },
  {
    file: 'fonts/tajawal/Tajawal-Bold.ttf',
    name: 'Tajawal-Bold',
    by: 'postScript',
  },
  {
    file: 'fonts/tajawal/Tajawal-ExtraBold.ttf',
    name: 'Tajawal-ExtraBold',
    by: 'postScript',
  },
  {
    file: 'fonts/stix-two-text/STIXTwoText[wght].ttf',
    name: 'STIX Two Text',
    by: 'family',
  },
  {
    file: 'fonts/stix-two-text/STIXTwoText-Italic[wght].ttf',
    name: 'STIX Two Text',
    by: 'family',
  },
];

export const font = {
  family,
  style: { italic: 'italic' },
  // Cahier text roles (DESIGN.md §2): spread into a style.
  screenTitle: {
    fontFamily: family.ui.extraBold,
    fontSize: 26,
    lineHeight: 34,
  },
  /** The TTeClair wordmark on the onboarding's first screen. */
  wordmark: { fontFamily: family.ui.extraBold, fontSize: 36, lineHeight: 46 },
  header: { fontFamily: family.ui.bold, fontSize: 21, lineHeight: 30 },
  body: { fontFamily: family.ui.regular, fontSize: 16.5, lineHeight: 30 },
  small: { fontFamily: family.ui.regular, fontSize: 13.5, lineHeight: 22 },
  /** Exam wording (statement card, the sheet). */
  paper: { fontFamily: family.math.family, fontSize: 16.5, lineHeight: 28 },
  /** The exam paper screen (mockups 05 / 06): the exercise and part headings. */
  paperHeading: {
    fontFamily: family.math.family,
    fontSize: 21,
    lineHeight: 30,
  },
  /** Its source line: small, spaced capitals. */
  paperSource: {
    fontFamily: family.ui.regular,
    fontSize: 12,
    lineHeight: 20,
    letterSpacing: 0.6,
  },
  size: {
    micro: 10,
    tiny: 11,
    caption: 12,
    footnote: 13,
    small: 14,
    callout: 15,
    body: 16,
    bodyLarge: 17,
    reading: 18,
    title: 20,
  },
  lineHeight: { body: 26, relaxed: 28, reading: 30 },
  weight: { semibold: '600', bold: '700' },
  /** Line height of lesson paragraphs, as a ratio of the font size (Cahier body ≈ 1.8). */
  readingLineRatio: 1.8,
  /** A French line is one step smaller than the Arabic paragraph above it. */
  secondaryRunDelta: 1,
  /** A formula is one step larger than the text around it. */
  mathRunDelta: 1,
  /** Smallest scale a one-line button label may shrink to before it would clip. */
  minScale: 0.8,
} as const;

export const opacity = {
  dimmed: 0.35,
  disabled: 0.4,
  /**
   * Done / paused question cards, composited over paper: ink 9.70:1, muted
   * text 4.64:1 (0.75 gave 3.52:1). They also lose the tab and the pen border.
   */
  inactive: 0.88,
  pressed: 0.7,
} as const;

/** No shadows in the current design; a slot for a later redesign. */
export const shadow = { none: {} } as const;

export const size = {
  /** Minimum touch target (COMPONENTS_CONTRACT.md rule 7). */
  touch: 44,
  askChipMinHeight: 34,
  /** Ask chips row (fixed, so it never jumps): one-line chips, or two lines when a chip has a formula. */
  askChipRow: 40,
  askChipRowTall: 64,
  chipMinWidth: 84,
  keypadPreviewMinWidth: 40,
  urnBall: 52,
  checkBadge: 16,
  /** Circle around a feedback tone icon. */
  toneIcon: 24,
  complementBarMinHeight: 72,
  assignColumnMinHeight: 96,
  divider: 1,
  eventPanelMaxHeight: 220,
  /** Header progress bar (DESIGN.md §3). */
  progressBar: 6,
  /** Home: a domain card's icon square, its progress ring and the ring's stroke. */
  homeIcon: 42,
  homeRing: 44,
  homeRingStroke: 5,
  /** The warm-up's explanation screen: the circle around its target icon. */
  warmupBadge: 52,
  /** The warm-up's explanation screen: the dot before each line. */
  warmupBullet: 8,
  /** The number circle of a question row in the «الورقة» sheet. */
  paperNumber: 32,
  /** The paper screen's current-question dot (mockup 07). */
  paperDot: 12,
  /** The help ladder (student test 2026-11-18): a slot of the line to fill, its chips, the level mark, the level dots, the legend's symbol column. */
  fillSlotWidth: 56,
  fillSlotHeight: 52,
  ladderMark: 22,
  ladderDot: 10,
  /** A help level's picture tile (owner, 2026-11-22: help design A), and a method step's number. */
  ladderTile: 38,
  ladderStep: 24,
  legendSymbol: 44,
  /** Select any text (mockups 4a-4c): a handle's dot, and the magnifier above the finger. */
  selectDot: 14,
  selectLoupe: 110,
  /** The hand-over's step marks (✓ ● ○). */
  handoffMark: 20,
  /** Extra touch area around the small "..." button, each side. */
  blockMenuSlop: 8,
  reportInputMinHeight: 64,
  /** Dev screen: raw LLM outputs panel. */
  rawPanelMaxHeight: 420,
  /** Dev demo: height of a scripted lesson feed. */
  demoFeedHeight: 640,
  /** Dev demo: the phone widths the layout is checked at. */
  demoWidthWide: 390,
  demoWidthNarrow: 360,
  /** « Cahier vivant » (docs/REDESIGN_PLAN.md): the MathClair mark beside the wordmark, the floating tab bar and its pill, the hero's question road node, the hero's figure. */
  brandMark: 36,
  tabBar: 64,
  tabPill: 50,
  roadNode: 30,
  roadLine: 3,
  heroFigureWidth: 112,
  heroFigureHeight: 72,
  /** The teacher's tick on a finished question, and the band of maths glyphs above it. */
  stamp: 60,
  burst: 56,
  /** «Dis ta ligne» (docs/VOICE_PLAN.md). */
  voice: {
    micIcon: 22,
    /** The words heard so far (two lines). */
    wordsMinHeight: 56,
    /** The level bars: their row, one bar's width, and its height (lowest + step per bar, wrapping at the range). */
    barsRow: 28,
    bar: 4,
    barMin: 8,
    barStep: 5,
    barRange: 18,
    /** The A, B, C circle of a candidate. */
    letter: 26,
  },
} as const;

/**
 * probability2 components (docs/COMPONENTS_PROBABILITY_V2.md): balls inside a
 * box or a chip, the cells of the product picture. 26 pt balls keep three
 * boxes of three on a 308 pt panel (360 pt phone); 18 pt cells keep 15
 * columns plus gaps inside it.
 */
export const pv2 = {
  /** A ball in a box or a chip. */
  dot: 26,
  /** A ball in the list of orderings. */
  orderingDot: 22,
  /** A cell of the rows x columns picture; display only. */
  cell: 18,
  cellGap: 2,
  /** Minimum width of a slice of the slice bar (a touch target). */
  sliceMinWidth: size.touch,
  /** The drawn shape of a slot, inside its 44 pt hit area (SlotsPattern). */
  slotShape: 36,
  /** A ball label above a slot (SlotsPattern, bridge mode). */
  bridgeBall: 28,
  /** Height of the bar (PartWholeBar). */
  bar: 28,
  /** Space each side of the bar so it lines up with the stepped control (half its thumb). */
  barInset: 12,
  /** SpreadSlider: the side of the square of the largest possible distance (one scale for every position). */
  spreadSquare: 56,
  /** SpreadSlider: height of a distance bar and of the stacked bar. */
  spreadBar: 16,
  /** BinomialExplorer: height of the chart of bars. */
  barChart: 96,
  /** VariableTable: width of a column of the law (value, outcomes, probability). */
  tableCol: 72,
} as const;

/**
 * ProbabilityTree (probability2, react-native-svg): root at the left, leaves
 * at the right. Four leaves share 224 pt (56 pt rows; COMPONENTS_CONTRACT.md
 * rule 5: 180-260 pt) or, on a step card, 152 pt (38 pt rows: a stacked
 * fraction of 12 pt digits still fits between two branches of one node).
 */
export const tree = {
  /** Width used until the first layout pass (and in tests). */
  defaultWidth: 320,
  /** Height the rows share; a row is never tighter than rowMin nor looser than rowMax. */
  height: 224,
  rowMin: 44,
  rowMax: 64,
  /** The same three for the step-card size. */
  compactHeight: 152,
  compactRowMin: 38,
  compactRowMax: 44,
  /**
   * A tree of three levels on a step card (8 paths: 216 pt): only the marked
   * branches write a value, so a row needs room for a label, not a fraction.
   */
  compactDeepRow: 26,
  /** Between the label at the end of a path and the name of the path (GGG). */
  nameGap: 12,
  padX: 6,
  padY: 4,
  /** A branch is never shorter than this, however wide the labels are. */
  minSpan: 48,
  /** Between the end of a branch and its label, a label and its count. */
  gap: 4,
  /** Where a value sits along its branch (0: the node it leaves, 1: its end). */
  valueAt: 0.62,
  /**
   * Tight rows: the values of the branches of one node sit by turns far and
   * near, when two fractions one above the other would have less than
   * valueRoom between them.
   */
  valueAtFar: 0.74,
  valueAtNear: 0.46,
  valueRoom: 8,
  /** A branch stops this far from the value written on it. */
  valueClear: 3,
  /** Between a fraction bar and its digits; between a label and its overline. */
  barGap: 2.5,
  branchWidth: 1.5,
  /** The branch of the current step (it also carries an arrowhead). */
  markedWidth: 3,
  /** Fraction bar, overline, the edge of a "?" box. */
  ruleWidth: 1,
  /** The edge of the "?" box the student is asked for now. */
  askWidth: 2.5,
  rootDot: 2.5,
  /** The filled arrowhead at the end of a marked branch: its length and half its width. */
  headLength: 9,
  headHalf: 4.5,
  /** The tick beside a value the student found: its width and its stroke. */
  tick: 8,
  tickWidth: 1.5,
  /** Interactive: room kept under the tree for the expression of a path (a tap moves nothing). */
  pathSlot: 76,
} as const;

/** Screen layout (Cahier). */
export const layout = {
  /** Side gutter of screens. */
  gutter: 16,
  /** Cahier squared paper (DESIGN.md §6, mockups 01, 02, 04, 09): 22 pt cells. */
  grid: 22,
  /** Its lines: 1 pt (2 px in the 2× mockups), colour `color.gridLine`. */
  gridLine: 1,
  /** Ruled paper: horizontal lines only, this far apart. */
  ruled: 28,
  /**
   * Background of the feed, picker and «الورقة» sheet (DESIGN.md §6): the
   * Cahier grid. 'flat' is the fallback if a measurement shows a problem
   * (`-devPaper` compares in debug builds).
   */
  paperStyle: 'grid' as PaperStyle,
} as const;
export type PaperStyle = 'flat' | 'grid' | 'ruled';

/** Small position offsets of marks and badges. */
export const offset = {
  chipMarkTop: 2,
  chipMarkEnd: 4,
  cellMarkTop: 1,
  cellMarkEnd: 3,
  /** The urn ball check badge sits slightly outside the ball. */
  ballBadgeOutset: -2,
  /** A selected urn ball rises. */
  ballLift: -6,
  /** The «السؤال» tab sits on the active card's top border (half its height). */
  cardTab: -11,
} as const;

export const chart = {
  plotHeight: 140,
  barWidth: 30,
  barRadius: 4,
  minBarHeight: 4,
  padX: 24,
  /** Room above the plot for the p labels. */
  valueLabelBand: 24,
  axisLabelGap: 6,
  axisLabelWidth: 40,
  axisThickness: 1.5,
  footerHeight: 56,
} as const;

/** Function plots (analysis components, react-native-svg). */
export const plot = {
  /** Collapsed height of a plot (COMPONENTS_CONTRACT.md rule 5: 180-260 pt). */
  height: 200,
  /** Width used until the first layout pass (and in tests). */
  defaultWidth: 320,
  /** Collapsed component: plot height, and plot : readouts width ratio. */
  compactHeight: 150,
  compactPlotFlex: 3,
  compactReadoutFlex: 2,
  /** Full-screen (expanded) plot height. */
  expandedHeight: 300,
  /** Collapsed readouts shrink down to this scale instead of wrapping. */
  readoutMinScale: 0.75,
  pad: 12,
  curveWidth: 2.5,
  secondCurveWidth: 2,
  axisWidth: 1,
  guideWidth: 1,
  markerRadius: 5,
  /** Grid placer (curve_draw): dashed guides to a placed point, the chosen chip's edge, the step value's width. */
  placeGuideWidth: 2,
  placeDash: '3 3',
  chipOnBorder: 2,
  stepValueMinWidth: 24,
  /** Point placer on a graduated line (pack G0): the strip's height, a tick's half-height, a labelled tick's. */
  axisStripHeight: 96,
  tickHalf: 5,
  tickHalfLabelled: 8,
  /** Area (AreaUnderCurve): the hatching of the region (gap and line), its fill, the integral sign. */
  hatchGap: 7,
  hatchWidth: 1,
  regionOpacity: 0.16,
  integralSignSize: 30,
  boundLabelSize: 13,
  labelSize: 12,
  /** Dash pattern of guides and of the negative part of a sign-colored curve. */
  dash: '6 4',
  shadeOpacity: 0.35,
  /**
   * Interval builder on a graduated line (pack B2-line, mockup A): the
   * strip's height, the shaded piece's width, a bracket's size, the word
   * «fermé / ouvert» under an end, the gap from the line to the word.
   */
  interval: {
    stripHeight: 112,
    pieceWidth: 6,
    bracketSize: 24,
    wordSize: 10,
    wordGap: 22,
    arrowSize: 7,
  },
  /**
   * Geometry canvas (pack G1, mockup A): the strip's height, the open
   * figure's height band, a point, its name, the marks (right-angle square,
   * ticks, arrows, arcs), the touch slop of a point / an object / a carrier,
   * the strokes and the active carrier's halo.
   */
  geo: {
    stripHeight: 104,
    minHeight: 180,
    maxHeight: 300,
    pad: 22,
    pointRadius: 3,
    nameSize: 15,
    nameGap: 11,
    textSize: 11,
    rightSize: 9,
    tickHalf: 5,
    tickGap: 4,
    arrowSize: 6,
    arcRadius: 16,
    arcGap: 4,
    hitPoint: 22,
    hitObject: 14,
    hitCarrier: 30,
    snapDot: 1.6,
    stroke: 1.8,
    thick: 3.5,
    thin: 1,
    markStroke: 1.2,
    dash: '7 4',
    haloWidth: 6,
    haloOpacity: 0.18,
    fillOpacity: 0.08,
    placedRadius: 5.5,
    solutionRadius: 9,
  },
  color: {
    curve: v(p.pen, n.pen),
    secondCurve: v(p.series2, n.series2),
    tangent: v(p.series4, n.series4),
    axis: v(p.inkMuted, n.textMuted),
    guide: v(p.inkMuted, n.textMuted),
    marker: v(p.ink, n.text),
    /** Inside of a hollow marker (the mirror point). */
    surface: v(p.neutral0, n.surface),
    positive: v(p.green700, n.green),
    negative: v(p.redPencil, n.red),
    shadePositive: v(p.green700, n.green),
    shadeNegative: v(p.redPencil, n.red),
  },
} as const;

/** Slider of the analysis components (local state, snapped to steps). */
export const slider = {
  trackHeight: 4,
  thumb: 24,
  /** Touch height of the whole slider (rule 7: >= 44 pt). */
  touchHeight: 44,
  // A plain slider (no gradient): control-edge track, pen fill and thumb.
  color: {
    track: v(p.controlBorder, n.control),
    fill: v(p.pen, n.penEdge),
    thumb: v(p.pen, n.penEdge),
  },
} as const;

/** Structured math editor (typed lines). */
export const editor = {
  /** Font size by nesting depth (root, first slot level, deeper). */
  fontSizes: [20, 16, 13] as readonly number[],
  cursorWidth: 2,
  /** Cursor height as a ratio of the font size. */
  cursorRatio: 1.2,
  /** Empty slot box, as a ratio of the font size. */
  slotRatio: 0.9,
  barHeight: 1.5,
  /** Exponent lift, as a ratio of the base font size. */
  liftRatio: 0.45,
  minHeight: 56,
  /** Keys per row before the card width is measured. */
  keysPerRow: 6,
  /** Between keys: six 44 pt keys + gaps fit a 280 pt card. */
  keyGap: 2,
  /** Space each side of + − × in the line. */
  operatorSpace: 3,
  /** Extra touch area around a symbol of the line (tap = cursor after it). */
  tapSlop: { top: 8, bottom: 8, left: 3, right: 3 },
  /** How long a wrapped part stays outlined (ms); kept until the next key with reduce motion. */
  flashMs: 800,
  /** How long the "<change> · تراجع" chip stays after a structural change (ms). */
  undoChipMs: 4000,
  color: {
    cursor: v(p.brand500, n.pen),
    slot: v(p.neutral200, n.slot),
    activeSlot: v(p.brand500, n.slotActive),
    /** The slot the cursor is in (exponent, numerator...). */
    activeSlotBackground: v(p.brand50, n.slotActiveBg),
    /** The atoms selected by widen. */
    selection: v(p.brand100, n.selection),
    /** The numerator / denominator a wrong line is localized to. */
    faultySlot: v(p.caution50, n.faulty),
    /** Arrow / tool keys (a light pen tint, apart from the symbol keys). */
    toolKey: v(p.penTint, n.penTint),
  },
  /** Notebook page (Cahier): the margin column with each line's ✓ / × (marks, not buttons). */
  markColumn: 28,
  mark: 20,
  /** The drawn fraction key icon: box, bar, box. */
  fracIcon: { boxWidth: 12, boxHeight: 8, barWidth: 16, gap: 2 },
} as const;

/** The «Formules» feed (FORMULAS_FEED_PLAN.md, F5): the page, the left rail, the formula sizes. */
export const formulaFeed = {
  /**
   * The margin line, just right of the rail's column (so the rail sits in
   * the margin and the line never crosses its words), and its width.
   */
  marginAt: 54,
  marginWidth: 1.5,
  /** The column kept free on the left of every card, for the rail. */
  railColumn: 52,
  /** A rail button's circle, and the gap between buttons. */
  railButton: 38,
  railGap: 12,
  /** A new card's formula, and the smallest it shrinks to before it breaks at "=" (then scrolls). */
  formula: 26,
  formulaMin: 16,
  /** A review question's formula. */
  question: 22,
  questionMin: 15,
  /** Off-screen room to measure a formula's natural width (wider than any phone). */
  measureWidth: 4000,
  /** The rhythm bar's segments. */
  segment: 4,
  /** The note «Réponds d’abord pour continuer»: how long it stays (ms). */
  toastMs: 1600,
  /** The help sheet's largest height, as a share of the feed. */
  sheetMaxShare: 0.7,
} as const;

/** Lesson feed timing. */
export const feed = {
  /** The current card must be out of view this long (ms) before "back to the question" shows. */
  jumpDelayMs: 2000,
  /** The end card's burst of glyphs (« Question finie »): how long they rise (ms). */
  burstMs: 600,
} as const;

/** Inline KaTeX page (WebView fallback renderer). */
export const katex = {
  paddingY: 2,
  /** Height guess (in font sizes) until the WebView reports its size. */
  initialHeightRatio: 2,
  /** A bac paper's wording (C4): its line height and a sub-question's indent (em). */
  wordingLineHeight: 1.5,
  wordingIndentEm: 1.4,
  /** The gap a blank line leaves between paragraphs (em). */
  wordingGapEm: 0.6,
} as const;

/**
 * The launch splash (D108): the curved-M logo drawing itself. Its drawing
 * (paths, in a 100-unit box) and timeline live in src/app/splash/splashTimeline.ts.
 */
export const splash = {
  /** The logo's side, in points. */
  logo: 176,
  /** Logo strokes, in the logo's 100-unit box. */
  axisStroke: 3.5,
  curveStroke: 10,
  /** «MathClair» under the logo. */
  wordmark: { fontFamily: family.ui.extraBold, fontSize: 44, lineHeight: 52 },
  /** The tagline under the name. */
  tagline: { fontFamily: family.ui.regular, fontSize: 17, lineHeight: 24 },
  /** Space between the logo, the name and the tagline. */
  gap: 18,
  /** The column sits a little above the middle. */
  lift: 40,
  /** The name rises this far as it fades in. */
  rise: 10,
  /** The highlighter under «Clair»: from this fraction of the line's height, this tall. */
  markTop: '55%',
  markHeight: '35%',
} as const;
