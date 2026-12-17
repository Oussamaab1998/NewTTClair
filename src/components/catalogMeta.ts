/**
 * Prompt-side descriptions of registered components (AI tutor v2): when a
 * tutor would use each one and what the student does with it. English, for
 * the model only (never shown to students, so not i18n). Sources:
 * docs/COMPONENT_CATALOG.md, COMPONENTS_PROBABILITY.md, COMPONENTS_ANALYSIS.md.
 * A test keeps this in step with the registry (one entry per registered
 * component, none for unregistered names).
 */
import type { ComponentName } from './contract';

export interface CatalogMeta {
  whenToUse: string;
  studentAction: string;
  /** How to fill the props the model gets wrong (simulation 2026-10-22). */
  propsNote?: string;
  /**
   * probability2 components: what they put on screen by construction, in
   * plain words (the machine rule is `reveals` in the registry). An empty
   * list says the component reveals nothing.
   */
  reveals?: readonly string[];
}

/** Rich text inside props ("insight", "label"): the RTL rule, said once per component. */
const RICH_PROP_NOTE =
  'Arabic runs in Arabic script only; a letter, a number or a formula is its own "fr" run; no LaTeX.';

export const CATALOG_META: Partial<Record<ComponentName, CatalogMeta>> = {
  Urn: {
    whenToUse:
      'The student is unsure what is drawn or what one outcome is: show the balls with their values (duplicates marked).',
    studentAction: 'Taps balls to select a draw.',
    propsNote: `For drawing balls only (probability), never for functions. insight: ${RICH_PROP_NOTE}`,
  },
  OutcomeSpace: {
    whenToUse:
      'Counting outcomes or listing the values of X is wrong (ordered vs unordered pairs, a missed pair, values of the balls instead of products): show every outcome, optionally coloured by value or by an event.',
    studentAction: 'Scans and taps outcomes; reads the count.',
    propsNote: `Set showCount false when the count is what the student must find. colorBy "value" needs valueFn; colorBy "event" needs event. insight: ${RICH_PROP_NOTE}`,
  },
  EventPicker: {
    whenToUse:
      'Graded task: the student picks the outcomes of an event. Lesson path only.',
    studentAction: 'Taps every favourable outcome.',
  },
  ComplementView: {
    whenToUse:
      '"au moins un" or a complement is confused: show P(E) and P(not E) as one split bar with 1 - P on its own line.',
    studentAction: 'Toggles between the event and its complement.',
  },
  LawBuilder: {
    whenToUse: 'Graded task: the student fills the law of X. Lesson path only.',
    studentAction: 'Fills probability cells.',
  },
  LawChart: {
    whenToUse:
      'After the law is known: see it as bars, check the sum is 1, then E(X), E(X²), V(X) step by step.',
    studentAction: 'Reveals each step.',
  },
  GroupBoxes: {
    whenToUse:
      'Dividing an ordered count by the wrong number (720 / 3 instead of 720 / 6): ordered draws grouped in boxes, one box per set of balls, each holding its orderings; opened one at a time.',
    studentAction: 'Opens a box (or a slice) and reads how many orderings it holds.',
    propsNote:
      'Use a small twin urn (4 to 6 balls, k = 3 or 4), never the exercise urn when its count is the step answer. k = 2 is refused (k = k!).',
    reveals: [
      'the number of boxes when they are all listed',
      'boxes, orderings per box and ordered draws, written after the first box is opened',
      'the size of each slice in slice mode',
    ],
  },
  ChoiceProduct: {
    whenToUse:
      'Adding instead of multiplying (4 + 15 for 4 x 15), or reading C(6,2) as 6 x 2: two stages of choice shown as rows x columns (AND) or end to end (OR); a stage that picks 2 of n lists its pairs.',
    studentAction: 'Picks one option in each stage and sees the cell they make.',
    propsNote:
      'Two stages. Use a twin whose count is not the step answer. Two stages of 2 options are refused (2 + 2 = 2 x 2).',
    reveals: [
      'the number of options of each stage (they are listed)',
      'the product and the sum, written after both picks',
    ],
  },
  SlotsPattern: {
    whenToUse:
      'C(n,k) read as a product, or a list of choices with items missing: the student marks k of n slots, adds the pattern to a list and is told when one repeats; bridge mode draws the same slots over n labelled balls and flips chosen / left.',
    studentAction:
      'Marks slots, adds patterns, presses "that is all"; asks for help (three levels) when the list is short.',
    propsNote:
      'Use a twin: n 4 to 7, 1 <= k <= n - 1. k = 2 is refused unless meantToDistinguish is false (C(5,2) = 5 x 2, C(4,2) = 4 + 2). Never use the exercise urn when its C(n,k) is the step answer.',
    reveals: [
      'n, k and n - k (the slots and the marks to place)',
      'the number of patterns C(n,k), written after the student confirms a complete list of their own (or reaches the end of the ladder)',
      'build_pascal: each count of the Pascal row, once its list is confirmed',
    ],
  },
  PartWholeBar: {
    whenToUse:
      'A probability or a part written above 1 ("12 of 6", 120 / 60 = 2), or 1/6 of a quantity not understood: a bar from 0 to the whole where the value is placed; past the whole it is flagged.',
    studentAction:
      'Drags a stepped handle to place a value (place, fraction_of_quantity); feedback mode only shows the value the student wrote.',
    propsNote:
      'feedback needs the part and the whole and nothing else (no right value). fraction_of_quantity: the quantity is a whole number from 2 to 120 and the fraction must land on a tick.',
    reveals: [
      'the whole (written at the end of the bar)',
      'feedback mode: the value the student wrote and its ratio to the whole, nothing about the right value',
      'fraction_of_quantity: the fraction of the quantity (1/6 of 36 = 6), written after a value is placed',
    ],
  },
  SpreadSlider: {
    whenToUse:
      'Variance not understood ("distance from the mean"): a Bernoulli slider (or laws with the same mean) shows the distance of each value, its square at one fixed scale, its contribution p x distance squared, and a stacked bar; the total is written only after enough distinct positions.',
    studentAction:
      'Moves a stepped handle (or picks a scenario, or steps through the values); answers an optional checkpoint (which p gives the larger spread, which formula is 0 at p = 0 and p = 1 and largest at 1/2).',
    propsNote:
      'Write totalLockedUntil explicitly. Checkpoints are for the Bernoulli family: p and 1 - p tie, so a larger_spread question lists one of them; exactly one expression must have the property.',
    reveals: [
      'p, the mean, and the distance, square and contribution of each value at the starting position',
      'the total spread (variance) at each position, written after the student visited enough distinct positions',
    ],
  },
  RepeatedRuns: {
    whenToUse:
      '36 / (1/6) read as 36 x 6, or "average per round" not understood: N runs as N cells; a fraction of the runs shaded, a second stage inside the first (36, 6, 1), or the tally of a law (runs x value, the total S, S / N = E(X)).',
    studentAction:
      'Shades the cells and confirms (fraction_of_total, N <= 36), or presses "next" to light the next stage or read the next line of the tally.',
    propsNote:
      'N and every stage must give whole numbers of runs (N = 36, p = 1/5 is refused). Use a twin whose counts are not the step answer.',
    reveals: [
      'N (one cell per run)',
      'the count of runs at each stage (6, then 1), written after a confirmed shading or a step',
      'tally: the runs of each value from the start; the total S and the average S / N after the steps',
    ],
  },
  VariableTable: {
    whenToUse:
      'The law of a variable on patterns of S and F (or the draws of a small urn): missing outcomes, a sum that is not 1, a law that is not symmetric, or the right number of outcomes with the wrong values (1, 8, 4, 2, 1).',
    studentAction:
      'Chooses a value, taps the outcomes that give it, and presses the checks (all used, sum, symmetric, the law); nothing runs by itself.',
    propsNote:
      'Trials: 2 to 5; an urn of at most 48 draws. The symmetry check only for a symmetric law (uniform trials, p = 1/2, or an urn with as many reds as blacks).',
    reveals: [
      'the outcomes (one row each)',
      'the number of outcomes of each value and its probability: the table is the student\'s own and equals the true law only once they are right',
    ],
  },
  BinomialExplorer: {
    whenToUse:
      'The binomial law not seen: bars of P(X = k) for the n and p on two controls, a tap (or a stepper from 6 trials) writes C(n,k) p^k q^(n-k) with the real numbers, and the mean and variance as the terms np and npq.',
    studentAction:
      'Moves n and p, looks at two or more bars, switches the mean and the variance on.',
    propsNote:
      'n at most 15 and every (n, p) of the grid must be exact (the loader proves it: tenths up to 15, 1/6 up to 20). Never ask for a variance as a sum of the terms.',
    reveals: [
      'the term and its value of a bar, once it is tapped',
      'np and npq, once switched on',
      'the general formula, after two distinct bars',
    ],
  },
  EventAreaModel: {
    whenToUse:
      'The complement trap (1 - P(A) is 1/2 but P(B) is 1/6), or an intersection, a union, a conditional not seen: a sample space as one bar whose slices follow their counts (the 4R6N urn by the number of reds: 20, 60, 36, 4 of 120), events as sets of slices, and four views of them.',
    studentAction:
      'Picks one or two events, then a view (complement, intersection, union, conditional) and reads the engine lines.',
    propsNote:
      'An urn of at most 12 balls (the slices are the draws by number of reds), or authored slices (at most 8). Intersection and union need two events; every event needs at least one draw.',
    reveals: [
      'the count and the probability of each slice and the total, on the bar from the start',
      'the count and probability of a complement, an intersection, a union or a conditional, written after the view is switched on',
    ],
  },
  UrnTemplate: {
    whenToUse:
      'After a student was shown an answer: a worked example of the same method on a fresh urn (exactly j reds among k drawn, or P(X = j) of n trials), seeded and checked by the engine, never giving the answer of the parent step nor one of its known wrong values.',
    studentAction: 'Reads the example and asks for another one.',
    propsNote:
      'Give `parent` the answer and the known wrong values of the step it is for, so the examples avoid them.',
    reveals: [
      'the urn, the draw, the engine solution lines and the answer of the example (a different urn from the step)',
    ],
  },
  ProbabilityTree: {
    whenToUse:
      'Lesson path only. A probability tree of two events (A or not A, then F or not F) drawn as the exam prints it, with the given values, the values the student found, a "?" for the rest and the branch of the current step marked; or the same tree in whole counts for a small example.',
    studentAction:
      'Reads it; in interactive mode taps the end of a path to see it marked and its written values as a product, never the result.',
    propsNote:
      'The lesson computes the props: each branch has an id, a label and a rational string p, shown as given, found, hidden ("?") or blank. Counts mode: rootCount and a count on every branch.',
    reveals: [
      'only the values passed in its props and shown as given or found (in counts mode: the counts shown); a hidden or blank branch writes nothing, and no product or sum is ever computed on screen',
    ],
  },
  FunctionPlot: {
    whenToUse:
      'A picture of the curve helps (shape, symmetry, behaviour at infinity) before any computation.',
    studentAction: 'Looks, then answers the next question.',
    propsNote:
      'fn is a function id from the exercise (never a formula); domain inside where fn is defined. No markers.',
  },
  PointOnCurve: {
    whenToUse:
      'Parity is not seen: compare f(x) and f(-x) live for chosen x values, optionally against a non-even function.',
    studentAction: 'Drags x and compares the two values.',
  },
  FoldSymmetry: {
    whenToUse:
      'Parity as a picture: fold the left half of the curve over the y-axis and see whether it matches.',
    studentAction: 'Drags the fold slider.',
  },
  LimitExplorer: {
    whenToUse:
      'A limit at infinity is wrong (value at 0 used instead, sign of e^-x, forme indéterminée): show numerator, denominator and f(x) as x grows.',
    studentAction: 'Drags x towards infinity and reads the values.',
  },
  SecantToTangent: {
    whenToUse:
      "The meaning of f' is unclear: a secant whose second point slides to the first.",
    studentAction: 'Steps h down and compares slopes.',
  },
  TangentSlope: {
    whenToUse:
      "Link the sign of f' to increasing / decreasing: a tangent with its slope as x moves.",
    studentAction: 'Drags x and watches the slope sign.',
  },
  VariationTableBuilder: {
    whenToUse: 'Graded task: build the tableau de variation. Lesson path only.',
    studentAction: 'Chooses signs and arrows.',
  },
  GridPlacer: {
    whenToUse: 'Graded task: place points and lines on the paper grid (tpl.curve_draw). Lesson path only.',
    studentAction: 'Taps grid crossings; sets a line by avance / monte.',
  },
  PointPlacer: {
    whenToUse: 'Graded task: place points in a repère or on a graduated line (pack G0). Lesson path only.',
    studentAction: 'Taps a grid crossing or a graduation; the point snaps to it.',
  },
  TableBuilder: {
    whenToUse:
      'A sign table (a product or a quotient, ‖ at a forbidden value), a variation table or a table of values (pack B2), built one row at a time and checked row by row. Lesson path only; read-only (with `filled` or `reveal`) as a picture.',
    studentAction: 'Types the values of x in order, then taps + / − in each interval and 0 / ‖ under each value, row by row.',
  },
  IntervalBuilder: {
    whenToUse:
      'Graded task: represent an interval or a solution set (a union) on a graduated line (pack B2-line): the ends on their graduations, each closed or open, ±∞ off the line. Lesson path only.',
    studentAction: 'Taps a graduation to put an end, taps it again for fermé / ouvert, adds −∞ / +∞ or a second piece, then checks.',
  },
  TrigCircle: {
    whenToUse:
      'Graded task: place points on the trigonometric circle (pack F2), each on a graduation (every π/12): the images of reals by their principal measures, or the points of a given sine or cosine. Lesson path only.',
    studentAction: 'Taps a graduation to put the next point (it names itself A, B, C), taps a point to take it away, then checks.',
  },
  SolidViewer: {
    whenToUse:
      "The exercise's solid (pack I): a cube, a pavé, a tetrahedron or a pyramid with the paper's letters and the points built from it, drawn in the paper's perspective with hidden edges dashed; a finger turns it by steps of 15° and tilts it between three heights; a tap writes a vertex's letter on the line; on a space step it draws the student's checked vectors (`vectors`) and a point's coordinates as a staircase along the repère (`stairs`). Lesson path only.",
    studentAction: 'Drags to turn the solid, taps «Comme sur la feuille» to go back, taps a vertex to write its letter.',
  },
  LocusTracer: {
    whenToUse:
      "A set of points as a trace (pack H3): the student drags M along a circle, a segment or a line of the figure and its image N by the exercise's map (a translation, a rotation, a homothety, a composition) leaves dots; past 80 % of the path the board's cards ask him to name the set; a point taken away from the path («privé de A») shows its image as an empty ring. It never names the set. Lesson path only.",
    studentAction: 'Drags M along its path, watches N leave its trace, taps «Recommencer» to clear it.',
  },
  StatsDistribution: {
    whenToUse:
      "A statistics chart (pack L): in the scatter mode, a repère with the paper's graduations where the student draws the cloud point by point, places a mean point (G, G1, G2) or draws the fitted line by two taps; the cloud, the mean points and the line already found are drawn. Graded on the lesson path (the board judges the line); read-only as a picture.",
    studentAction: 'Taps a crossing for each point of the table (a tap on his point takes it away), or one crossing for G, or two crossings of the line; then checks.',
  },
  ArithBoards: {
    whenToUse:
      "Arithmetic boards (pack K): a table of residues modulo n that the student fills from a pad of residues (the engine marks each wrong cell), Euclid's ladder of two numbers one row at a time with the last non-zero remainder ringed and «Remonter» lighting the rows back up for Bézout, or the cycle of the powers of a number modulo n with its period bracketed. Lesson path only; read-only as a picture.",
    studentAction: 'Taps a cell then a residue, and checks; or taps «Ligne suivante» and «Remonter» on the ladder; or reveals the next power.',
  },
  ComplexPlane: {
    whenToUse:
      'Graded task: place points of given affixes in the complex plane (pack J4), on the crossings of a repère with Re and Im axes; the paper\'s points, segments and circles drawn. Lesson path only.',
    studentAction: 'Taps a crossing to place each point; its affix (z_A = 2 + 3i) is written under the plane; then checks.',
  },
  GeometryCanvas: {
    whenToUse:
      "The exercise's plane figure (pack G1), drawn from the engine's model with the paper's marks; a tap names a point or a segment, or places a point on a segment, a line or a circle; construction steps one by one; on a vector step (pack V1) it draws the student's checked vectors (`vectors`: plain when they match, dashed when not); with `grid` (pack V2) it is a repère, and each vector is drawn with its components as a staircase along the grid. Lesson path only.",
    studentAction: 'Taps a point or a segment to write its name (after the → key: a vector), or taps the marked object to place a point; steps through a construction.',
  },
  AreaUnderCurve: {
    whenToUse:
      'The region of an area (between a curve and the axis, or two curves, and two vertical lines): which border is on top, on which segment, and the unit square in cm². Graded on the lesson path; read-only (with `region`) as a picture.',
    studentAction: 'Picks the top and bottom borders and the two vertical lines, or taps inside the region to hatch it.',
  },
  PredictReveal: {
    whenToUse:
      'Ask before telling: the student predicts first, then the inner component reveals the answer. Wraps one other component.',
    studentAction: 'Makes a prediction (or taps "show me"), then explores.',
  },
  CompareTwo: {
    whenToUse:
      'Two cases side by side (even vs not even, ordered vs unordered): the difference is the lesson. Wraps two components.',
    studentAction: 'Explores both sides and compares.',
  },
  ExampleGenerator: {
    whenToUse:
      'Another example of the same rule, generated and checked by the engine (quotient rule, parity).',
    studentAction: 'Asks for a new example and tries it.',
  },
  NumericTwin: {
    whenToUse:
      'First choice for an unknown algebra error: replace the symbol with numbers and let the student test the rule (numeric twin before abstract explanation).',
    studentAction: 'Picks numbers and compares both sides.',
    propsNote: `symbol: one lowercase letter, not e or i. template and compare: expressions in that letter only, written as on a calculator: digits, + - * / ^ ( ) and the letter, e.g. "a^2*a^3" or "1/a"; never LaTeX (no backslash, no braces), never words or sentences. values: 1 to 6 numbers where both expressions are defined. label: ${RICH_PROP_NOTE}`,
  },
  StepThrough: {
    whenToUse:
      'A computation in small steps with the reason for each; use after other forms did not help.',
    studentAction: 'Reveals one step at a time.',
  },
};
