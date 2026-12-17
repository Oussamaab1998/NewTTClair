/**
 * The EXPECTED SOLUTION GRAPH of an urn question (docs/METHOD_LESSON_PLAN.md
 * 2.2 and 8.4): the nodes a correct solution passes through, each with its
 * engine value, the derivations that are accepted, what it counts (unit) and
 * the plan card it belongs to. Nothing is typed in content: the graph is
 * computed from the urn and checked a second way by enumerating the draws
 * (the rule of `urnVariants.ts`).
 *
 * It is generic over the number of reds drawn `j` (0 and k included) and over
 * the number of colours that matter, so "exactly one red" and "no red" are
 * the same template with different arguments (addendum C1, rows Q2-1).
 * Event shapes beyond "exactly j" (for example "at least one") are added as
 * further builders behind the same node vocabulary.
 */
import { runEngineCall, type Experiment } from '../engine/calls';
import { MAX_ENUMERATION, factorial } from '../engine/combinatorics';
import {
  EngineError,
  choose,
  frac,
  mul,
  type Fraction,
} from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import type { Rich } from '../content/schema';
import type { ExprSpec } from './exprLine';
import { arithKeysOf, type ArithKeys } from './arithLine';
import type { ArithBoardsProps } from '../components/arith/arithBoardsSchema';
import type { LimitSpec } from './limitLine';
import type { RelationSpec } from './relationLine';
import type { AreaBoard, AreaSpec } from './areaLine';
import type { PlaceBoard, PlaceSpec } from './placeLine';
import type { SystemSpec } from './systemLine';
import type { PolySpec } from './polyLine';
import type { TableBoard, TableSpec } from './tableLine';
import type { IntervalBoard, IntervalSpec } from './intervalLine';
import type { CircleBoard, CircleSpec } from './circleLine';
import type { TrigSpec } from './trigLine';
import type { ComplexSpec } from './complexLine';
import { claimWordsOf, padPointsOf, type GeoClaimSpec } from './geoLine';
import { trNotationOf } from './transformLine';
import type { VectorSpec } from './vectorLine';

export type Order = 'unordered' | 'ordered';
/** A plan-card key of a template (the urn templates have total, fav, ratio). */
export type PlanCardKey = string;
/** Internal vocabulary only: these words are never shown to the student (D41). */
export type NodeRole = 'total' | 'part' | 'combine' | 'result' | 'support';
export type Unit = 'ordered' | 'groups' | 'count' | 'ratio';

export type Shape =
  | { kind: 'falling'; n: number; k: number }
  | { kind: 'factorial'; k: number }
  | { kind: 'choose'; n: number; k: number }
  | { kind: 'product'; of: string[] }
  | { kind: 'ratio'; num: string; den: string }
  /** `of[0]` minus `of[1]` (the complement counts: at least one = all draws minus none). */
  | { kind: 'difference'; of: [string, string] };

export interface GraphNode {
  id: string;
  planCard: PlanCardKey;
  role: NodeRole;
  unit: Unit;
  value: Fraction;
  /** Accepted derivations, safe-parser syntax; each evaluates exactly to `value`. */
  forms: string[];
  /** May the bare value be typed (the one-ball choice "4"). */
  bareOk: boolean;
  inputs: string[];
  shape: Shape;
  /** False for a supporting step (the ordered count, k!): accepted, but it does not complete its card. */
  main: boolean;
  /**
   * The value alone is not his work yet (a « Montrer que » result the
   * statement prints, a step whose road matters): a line that is only the
   * value is not credited, he is asked for the calculation.
   */
  proof?: boolean;
  /** A result that must be written in lowest terms (the rule of a `ratio` node, for another shape). */
  reduced?: boolean;
  /** How the exam writes what the node is (LaTeX: `p(\\overline{A} \\cap F)`). */
  label?: string;
  /**
   * What the node counts, in the exercise's own words (« les bureaux sans
   * garçon »): from the content's graph `names`, set by `buildGraphFor`.
   */
  name?: Rich;
  /**
   * The i18n key (under `method.`) of what the node counts when the content
   * gives no name: a counting question's nodes get `countNode.<id>`, never the
   * urn words of `method.node` (`buildGraphFor`).
   */
  nameKey?: string;
  /**
   * A step written with a letter (f(−x) down to f(x), a derivative, a formula
   * in n): his lines are judged by `judgeExprLine` (src/method/exprLine.ts),
   * never by value. `value` is then not a value of the question (it is 0)
   * and every reader of values skips the node.
   */
  expr?: ExprSpec;
  /**
   * A step written with relations (docs/LIM_RELATION_LINES_PLAN.md 2.4): a
   * claim for every x of I, a chain of ⇔, the signs at the bounds of an
   * encadrement or the encadrement of α. Judged by `judgeRelationLine`
   * (src/method/relationLine.ts), never by value: `value` is 0, as for `expr`.
   */
  relation?: RelationSpec;
  /**
   * A limit step (plan 2.3, `fn_limit_lines`): its lines are judged by
   * `judgeLimitLine` (src/method/limitLine.ts), never by value: `value` is
   * 0, as for `expr`. Its keys (lim, ∞) show only on a step whose node has
   * it (`notationOf`).
   */
  limit?: LimitSpec;
  /**
   * A placement step (pack C, `tpl.curve_draw`): he places points and lines
   * on the paper's grid; his line is the placement (src/method/placeLine.ts),
   * judged within half a grid step, never by value: `value` is 0.
   */
  place?: PlaceSpec;
  /**
   * An area step (pack D, `comp.AreaUnderCurve`): he closes the region by
   * its four borders, or taps inside it; his line is the region
   * (src/method/areaLine.ts), judged by its borders, never by value.
   */
  area?: AreaSpec;
  /**
   * A system step (pack B2, `line.system`): one equation per line, each a
   * consequence of the system, finished by its solution set
   * (src/method/systemLine.ts), never by value: `value` is 0.
   */
  system?: SystemSpec;
  /**
   * A trigonometry step (pack F): a measure of an angle with π (`line.angle`)
   * or a trig equation down to its solution set (`tpl.trig`), judged by
   * `judgeTrigLine` (src/method/trigLine.ts), never by value: `value` is 0.
   */
  trig?: TrigSpec;
  /**
   * A trinôme step (pack B2, `tpl.polynomial`): named quantities (Δ, x₁,
   * S = {…}) and their calculation, each side checked by value against the
   * engine (src/method/polyLine.ts): `value` is 0.
   */
  poly?: PolySpec;
  /**
   * A table step (pack B2, `comp.TableBuilder`): his table arrives as one
   * line, judged row by row (src/method/tableLine.ts): `value` is 0.
   */
  table?: TableSpec;
  /**
   * An interval step (pack B2-line, `comp.IntervalBuilder`): his drawing on
   * a graduated line arrives as one line (`[1;7/4]`), judged end by end
   * (src/method/intervalLine.ts): `value` is 0.
   */
  interval?: IntervalSpec;
  /**
   * A circle step (pack F2, `comp.TrigCircle`): his points on the
   * trigonometric circle arrive as one line (`A(-π/6) B(2π/3)`), judged point
   * by point modulo 2π (src/method/circleLine.ts): `value` is 0.
   */
  circle?: CircleSpec;
  /**
   * A complex step (pack J, `line.complex`): a chain in i, the step's names
   * and letters, judged by `judgeComplexLine` (src/method/complexLine.ts),
   * never by value: `value` is 0.
   */
  complex?: ComplexSpec;
  /**
   * A claim step about a figure (pack G1, `tpl.geo_claims`): «(PQ) // (AD)»,
   * «EBD isocèle en E», judged on the figure's positions
   * (src/method/geoLine.ts), never by value: `value` is 0.
   */
  geoClaim?: GeoClaimSpec;
  /**
   * A vector step (pack V1, `line.vector`): a chain «→a = →b» on a figure,
   * judged in each of its positions (src/method/vectorLine.ts), never by
   * value: `value` is 0.
   */
  vector?: VectorSpec;
}

/**
 * A step written with a letter or a relation (expr, relation, limit): his
 * lines are judged by a line judge, never by value, and every reader of
 * values skips the node.
 */
export const isLineNode = (n: GraphNode): boolean =>
  n.expr !== undefined ||
  n.relation !== undefined ||
  n.limit !== undefined ||
  n.place !== undefined ||
  n.area !== undefined ||
  n.system !== undefined ||
  n.trig !== undefined ||
  n.poly !== undefined ||
  n.table !== undefined ||
  n.interval !== undefined ||
  n.circle !== undefined ||
  n.complex !== undefined ||
  n.geoClaim !== undefined ||
  n.vector !== undefined;

/** The keys a step's line needs beyond its letters (keys.ts `padLayers`). */
export interface StepNotation {
  /** < ≤ > ≥ (and ⇔ on a line with x): a relation step. */
  relations?: boolean;
  /** α: an encadrement step. */
  alpha?: boolean;
  /** lim and ∞: a limit step (its node has a limit judge). */
  limits?: boolean;
  /**
   * The finite points of a limit step, as the statement writes them (`1`,
   * `0`): the long press on lim offers x → a⁺, a⁻, a for each. The limit
   * judge's node gives them.
   */
  limitPoints?: readonly string[];
  /** The printed functions' names his lines may use (f(x), f(□) chips). */
  names?: readonly string[];
  /**
   * e, ln and powers on a value line of an analysis question, read as
   * reals (`ln(1)-1+1`, `chainOpts`): the calculator gets them.
   */
  reals?: boolean;
  /**
   * The whole-number letters of a line in n besides n itself (D126: k for
   * P(X = k), m for 2024 C Ex3 part 2): their keys join n on the pad.
   */
  intLetters?: readonly string[];
  /**
   * An exact value with no x (pack A, `ExprSpec.exact`): the calculator
   * with √, π, e, powers and ln.
   */
  exact?: boolean;
  /**
   * The rarer functions the step's own expressions use (pack A: arctan, log,
   * E(x) written `floor`): their keys join the pad only there.
   */
  functions?: readonly MoreFunction[];
  /**
   * The line's own letters when they are not x alone (pack B1, `line.letters`
   * and `line.param`: a and b, t, λ, x and m): the first takes the x key's
   * place, the others get their own row.
   */
  realLetters?: readonly string[];
  /** The exercise's constants (pack B1: α, β, φ, a and b): their keys join the pad. */
  constants?: readonly string[];
  /** An encadrement of a root not named α (β, pack B1): its key replaces α. */
  rootLetter?: string;
  /** A ⇔ chain that ends on a set (pack B1, `line.solution_set`): the set keys. */
  sets?: boolean;
  /**
   * Pack E (`line.sequence`): the sequence terms his lines may write, as
   * chips (`u(n)`, `u(n+1)`, `v(n)`, `u(0)`); n then takes the x key's place.
   */
  terms?: readonly string[];
  /** A placement step (pack C): the grid to place on, in place of the pad. */
  place?: PlaceBoard;
  /** An area step (pack D): the figure to close the region on, in place of the pad. */
  area?: AreaBoard;
  /** Pack F: sin, cos and tan on the exact calculator (cos(π/12), sin(2a)). */
  trig?: boolean;
  /** Pack F2: an angle line, ≡ and the brackets of [2π] on the calculator. */
  congruence?: boolean;
  /** Pack F2: an equation line in x and k, ℤ and π on « f(x) ». */
  integers?: boolean;
  /** Pack F2: the pairs of vectors an angle line may write, as chips ((u,v), (-u,2v)); at most three. */
  pairs?: readonly string[];
  /** A table step (pack B2): the table to build, in place of the pad. */
  table?: TableBoard;
  /** An interval step (pack B2-line): the graduated line to draw on, in place of the pad. */
  interval?: IntervalBoard;
  /** A circle step (pack F2): the trigonometric circle to place points on, in place of the pad. */
  circle?: CircleBoard;
  /** Pack J: i, |□|, √, π, e^□ (keys.ts COMPLEX_ROW), only on a complex step. */
  complex?: boolean;
  /** Pack J4: the step's names z_A, z_B … as chips (src/lesson/worksheet/complexTiles.ts). */
  complexNames?: readonly string[];
  /**
   * Pack G1: a line about a figure. Its point names as keys; on a value
   * line the angle hat and ° (`angles`), on a claim line //, ⟂, ∈, the
   * brackets and the nature words (`claims`).
   */
  geo?: { points: readonly string[]; angles?: boolean; claims?: boolean; words?: readonly string[]; vectors?: boolean; named?: readonly string[]; scalar?: boolean; greek?: readonly string[]; repere?: boolean; xy?: boolean; compose?: boolean; circles?: readonly string[]; space?: boolean; cross?: boolean; spaceLetters?: readonly string[] };
  /** Pack K: a whole-number line: its letters, ≡ [ ], PGCD/PPCM, ∣, { }, ℤ, «ou» (keys.ts ARITH rows). */
  arith?: ArithKeys;
  /** Pack K: a residue table (comp.ArithBoards) in place of the pad. */
  arithBoard?: ArithBoardsProps;
}

export const MORE_FUNCTIONS = ['arctan', 'log', 'floor'] as const;
export type MoreFunction = (typeof MORE_FUNCTIONS)[number];

/** The rarer functions a node's judge reads (its expressions, as content wrote them). */
function moreFunctionsOf(n: GraphNode): MoreFunction[] {
  const text = JSON.stringify([n.expr ?? null, n.limit ?? null, n.relation ?? null]);
  return MORE_FUNCTIONS.filter(f => new RegExp(`(?<![A-Za-z])${f}\\(`).test(text));
}

/** The whole-number letters of a line node besides n (`[]` for none). */
function otherIntLetters(n: GraphNode): string[] {
  const letters = n.expr?.letters ?? (n.relation?.kind === 'equiv' ? n.relation.letters : undefined);
  return (letters ?? []).map(l => l.name).filter(x => x !== 'n');
}

/**
 * A step with sequence terms (pack E): its own judge's keys, n in the x
 * key's place, and the terms as chips; null for any other step.
 */
function sequenceNotation(n: GraphNode): StepNotation | null {
  const tiles = n.expr?.terms?.tiles ?? n.relation?.terms?.tiles ?? n.limit?.sequence?.terms.tiles;
  if (tiles === undefined) {
    return null;
  }
  if (n.limit !== undefined) {
    return { limits: true, realLetters: ['n'], terms: tiles };
  }
  if (n.expr?.exact === true) {
    return { exact: true, terms: tiles };
  }
  const r = n.relation;
  if (r?.kind === 'numbers') {
    return { relations: true, exact: true, terms: tiles };
  }
  return {
    ...(r && { relations: true }),
    realLetters: ['n'],
    terms: tiles,
  };
}

/** The notation a node's lines are written with, or null (no new keys). */
export function notationOf(n: GraphNode | undefined): StepNotation | null {
  if (!n) {
    return null;
  }
  if (n.place) {
    return { place: n.place.board };
  }
  if (n.area) {
    return { area: n.area.board };
  }
  if (n.table) {
    return { table: n.table.board };
  }
  if (n.interval) {
    return { interval: n.interval.board };
  }
  if (n.circle) {
    return { circle: n.circle.board };
  }
  if (n.geoClaim) {
    // Pack G1: a claim about the figure, with its points and the claim keys.
    const words = claimWordsOf(n.geoClaim);
    if (n.geoClaim.tr) {
      // Pack H: a line about the step's maps: the maps as chips t(□), r(□), the
      // constructors its claims use, ∘, «;» and the figure's circles.
      const tr = trNotationOf(n.geoClaim);
      return {
        names: tr.names,
        ...(tr.angle && { exact: true, congruence: true }),
        geo: { points: padPointsOf(n.geoClaim), claims: true, compose: true, circles: tr.circles, ...(tr.vectors && { vectors: true }), ...(words.length > 0 && { words }) },
      };
    }
    return { geo: { points: padPointsOf(n.geoClaim), claims: true, ...(words.length > 0 && { words }) } };
  }
  if (n.vector) {
    // Pack V1: a vector line about the figure: its points, the → key, →0
    // and the exercise's named vectors (mockup A «Flèche sur le pad»).
    return {
      geo: {
        points: padPointsOf(n.vector),
        vectors: true,
        ...(n.vector.named && { named: Object.keys(n.vector.named) }),
      },
    };
  }
  if (n.expr?.arith) {
    // Pack K: a residue table on ArithBoards in place of the pad; else a
    // whole-number line, with the keys its judge reads (arithLine.ts).
    const a = n.expr.arith;
    return a.kind === 'table'
      ? { arithBoard: { board: 'residues', letter: a.letter, expr: a.expr, modulus: a.modulus, task: true, reveal: false } }
      : { arith: arithKeysOf(a) };
  }
  if (n.expr?.stats) {
    // Pack L: a mean point «G(3,5 ; 58/3)» (its name, «;») or a fitted line
    // «y = 3,03x + 8,73» (x and y, or the paper's letters).
    const st = n.expr.stats;
    if (st.kind === 'point') {
      return { exact: true, geo: { points: [st.name], repere: true } };
    }
    return st.letters
      ? { exact: true, realLetters: [st.letters.x, st.letters.y], geo: { points: [], repere: true } }
      : { exact: true, geo: { points: [], repere: true, xy: true } };
  }
  if (n.expr?.space) {
    // Pack I: a space line: the solid's letters, → and the named vectors, then
    // «;», ·, ∧ (where the exercise uses it), ‖□‖, det, √, the power, and x, y, z
    // with the step's own letters (a, b, k, t, m).
    const sp = n.expr.space;
    const own = [...Object.keys(sp.known ?? {}), ...(sp.free ?? []), ...(sp.mode === 'line' ? ['t'] : [])].filter(l => !'xyz'.includes(l));
    return {
      exact: true,
      geo: {
        points: [...(sp.pad ?? [])],
        vectors: true,
        space: true,
        ...(sp.cross === true && { cross: true }),
        ...(own.length > 0 && { spaceLetters: [...new Set(own)] }),
        ...(sp.named && { named: Object.keys(sp.named) }),
      },
    };
  }
  if (n.expr?.geo?.rep) {
    // Pack V2: a repère line: the points, → and the named vectors, then the
    // column key, «;», x and y (an unknown point or an equation), √ and the power.
    const rep = n.expr.geo.rep;
    return {
      exact: true,
      geo: {
        points: padPointsOf(n.expr.geo),
        vectors: true,
        repere: true,
        ...((rep.unknown !== undefined || rep.free !== undefined) && { xy: true }),
        ...(rep.named && { named: Object.keys(rep.named) }),
      },
    };
  }
  if (n.expr?.geo?.ps) {
    // Pack V4: a scalar-product line: the points, → and →0, the named
    // vectors and angles (θ), then ·, ‖□‖, cos, cos⁻¹, √, the power and π.
    const ps = n.expr.geo.ps;
    return {
      exact: true,
      geo: {
        points: padPointsOf(n.expr.geo),
        vectors: true,
        scalar: true,
        ...(ps.named && { named: Object.keys(ps.named) }),
        ...(ps.angles && { greek: Object.keys(ps.angles) }),
      },
    };
  }
  if (n.expr?.geo) {
    // Pack G1: a value line about the figure: the exact calculator, the
    // points, the angle hat and °.
    return { exact: true, geo: { points: padPointsOf(n.expr.geo), angles: true } };
  }
  if (n.poly) {
    // Pack B2: Δ, a, b, c beside x (x₁ is x then 1), √ on « Fonctions »,
    // the set keys for « S = {−1/2 ; 3} ».
    return {
      constants: ['Δ', ...Object.keys(n.poly.scope).filter(k => /^[abc]$/.test(k))],
      ...(n.poly.setLabel && { sets: true }),
    };
  }
  if (n.system) {
    // Pack B2: the paper's unknowns (x and y, a b c, X and Y), the set keys
    // for « S = {(2 ; −1)} ».
    // Pack B2.1 (2026-12-12): the known capitals (X = |x|), the parameter m
    // and Cramer's D get a key beside them.
    const u = [
      ...n.system.unknowns,
      ...Object.keys(n.system.known ?? {}).filter(k => /^[A-Z]$/.test(k)),
      ...(n.system.param ? [n.system.param.name] : []),
      ...(n.system.cramer ? ['D'] : []),
    ];
    return {
      ...(!(u.length === 1 && u[0] === 'x') && { realLetters: u }),
      sets: true,
    };
  }
  if (n.complex) {
    // Pack J: the complex row; the step's one-letter names and letters (z, a,
    // x, y, θ) take x's place.
    const own = [
      ...(n.complex.letters ?? []).map(l => l.name),
      ...Object.keys(n.complex.names ?? {}),
    ].filter(k => [...k].length === 1);
    // z_A, z_B …: chips on the pad (complexTiles.ts), not one-letter keys.
    const chips = Object.keys(n.complex.names ?? {}).filter(k => /^[a-z]_[A-Z0-9]$/.test(k));
    return {
      complex: true,
      ...(own.length > 0 && { realLetters: own }),
      ...(chips.length > 0 && { complexNames: chips }),
    };
  }
  if (n.trig) {
    // Pack F: an angle line on the calculator with π; an equation in x with
    // k and the set keys (x = π/6 + 2kπ ∨ …, S = {…}).
    return n.trig.kind === 'angle'
      ? { exact: true, congruence: true, ...(n.trig.pairs && n.trig.pairs.length > 0 && { pairs: n.trig.pairs }) }
      : { realLetters: ['x', 'k'], sets: true, integers: true };
  }
  const fns = moreFunctionsOf(n);
  const judged = notationOfJudge(n);
  // Pack F: an exact value or a sign with cos, sin or tan gets their keys.
  const base =
    judged?.exact === true &&
    /(?<![A-Za-z])(sin|cos|tan)\(/.test(JSON.stringify([n.expr ?? null, n.relation ?? null]))
      ? { ...judged, trig: true }
      : judged;
  return fns.length === 0 ? base : { ...(base ?? {}), functions: fns };
}

function notationOfJudge(n: GraphNode): StepNotation | null {
  const seq = sequenceNotation(n);
  if (seq) {
    return seq;
  }
  if (n.limit !== undefined) {
    const l = n.limit;
    const names = Object.keys(l.names ?? {});
    return {
      limits: true,
      // The long press on lim offers the statement's finite point (x → a⁺, a⁻, a).
      ...(typeof l.point === 'number' && {
        limitPoints: [String(l.point).replace('.', ',')],
      }),
      ...(names.length > 0 && { names }),
      // The paper's letter under lim (pack B1, `line.letters`) takes x's
      // key; a parameter (`line.param`) gets its key beside it.
      ...((l.param || l.letter) && {
        realLetters: [l.letter?.name ?? 'x', ...(l.param ? [l.param.name] : [])],
      }),
    };
  }
  const e = n.expr;
  const consts = [
    ...new Set([
      ...(e?.constants ?? []).flatMap(c => Object.keys(c)),
      ...Object.keys(n.relation?.constants ?? {}),
      // Pack D: the question's integrals by name (I, J, K, L) are keys too.
      ...Object.keys(e?.integrals ?? {}),
      ...Object.keys(n.relation?.integrals ?? {}),
    ]),
  ];
  const withConsts = consts.length > 0 ? { constants: consts } : {};
  if (e?.exact === true) {
    // Pack D: a printed primitive (F) or the parts u, v as chips: F(2) − F(0)
    // (only on an integral step: other exact lines keep their pad).
    const printed = e.integrals !== undefined ? Object.keys(e.names ?? {}) : [];
    return { exact: true, ...withConsts, ...(printed.length > 0 && { names: printed }) };
  }
  if (e?.vars) {
    // Pack B1: the paper's letters (a, b, t, λ; x and m) take x's place.
    const names = e.vars.map(l => l.name);
    return {
      ...(names.length > 0 && !(names.length === 1 && names[0] === 'x') && {
        realLetters: names,
      }),
      ...withConsts,
    };
  }
  const others = otherIntLetters(n);
  const r = n.relation;
  if (!r) {
    return others.length > 0
      ? { intLetters: others, ...withConsts }
      : consts.length > 0
      ? withConsts
      : null;
  }
  const names = Object.keys(r.names ?? {});
  const rootLetter =
    (r.kind === 'alpha' || r.kind === 'signs') && r.constant !== undefined
      ? r.constant
      : undefined;
  return {
    relations: true,
    ...(r.kind === 'alpha' && { alpha: true }),
    ...(rootLetter !== undefined && r.kind === 'alpha' && { rootLetter }),
    // A claim between numbers (pack B1): √, π, e, ln on the calculator too.
    ...(r.kind === 'numbers' && { exact: true }),
    ...(r.kind === 'equiv' && r.set === true && { sets: true }),
    ...(r.variable !== undefined && { realLetters: [r.variable] }),
    // Pack B2.4: a claim in a and b (regionLine.ts), a curve's image in x, y, X, Y.
    ...(r.kind === 'region' && { realLetters: [...r.pair] }),
    ...(r.kind === 'image' && { realLetters: ['x', 'y', 'X', 'Y'] }),
    ...(names.length > 0 && { names }),
    ...(others.length > 0 && { intLetters: others }),
    ...withConsts,
  };
}

/**
 * The notation of a card's step: its line node's (`notationOf`), else, for a
 * value line of an analysis question, e, ln and powers read as reals.
 */
export function stepNotationOf(
  g: Graph | undefined,
  cardKey: string | null,
): StepNotation | null {
  if (!g || cardKey === null) {
    return null;
  }
  const mains = g.nodes.filter(n => n.planCard === cardKey && n.main);
  const line = mains.find(isLineNode);
  if (line) {
    return notationOf(line);
  }
  return g.domain === 'analysis' && mains.length > 0 ? { reals: true } : null;
}

/**
 * The notation of a whole question written on one sheet (a similar
 * question, UX retest 2026-11-25, K1): the keys of all its line nodes
 * together (lim and ∞, relations, α, the printed names, the lim points),
 * else e, ln and powers on an analysis question's value lines.
 */
export function graphNotationOf(g: Graph | undefined): StepNotation | null {
  if (!g) {
    return null;
  }
  const all = g.nodes
    .filter(isLineNode)
    .map(notationOf)
    .filter((n): n is StepNotation => n !== null);
  if (all.length === 0) {
    return g.domain === 'analysis' && g.nodes.some(n => n.main)
      ? { reals: true }
      : null;
  }
  const union = (
    k: 'limitPoints' | 'names' | 'intLetters' | 'realLetters' | 'constants',
  ) => [...new Set(all.flatMap(n => n[k] ?? []))];
  const limitPoints = union('limitPoints');
  const names = union('names');
  const intLetters = union('intLetters');
  const realLetters = union('realLetters');
  const constants = union('constants');
  const rootLetter = all.find(n => n.rootLetter !== undefined)?.rootLetter;
  const functions = MORE_FUNCTIONS.filter(f =>
    all.some(n => n.functions?.includes(f)),
  );
  return {
    ...(functions.length > 0 && { functions }),
    ...(intLetters.length > 0 && { intLetters }),
    ...(all.some(n => n.limits) && { limits: true }),
    ...(all.some(n => n.relations) && { relations: true }),
    ...(all.some(n => n.alpha) && { alpha: true }),
    ...(all.some(n => n.exact) && { exact: true }),
    ...(limitPoints.length > 0 && { limitPoints }),
    ...(names.length > 0 && { names }),
    ...(realLetters.length > 0 && { realLetters }),
    ...(constants.length > 0 && { constants }),
    ...(rootLetter !== undefined && { rootLetter }),
    ...(all.some(n => n.sets) && { sets: true }),
    ...(all.some(n => n.trig) && { trig: true }),
    ...(all.some(n => n.complex) && { complex: true }),
    // Pack K: every whole-number key the question's lines use.
    ...(all.some(n => n.arith) && {
      arith: {
        letters: [...new Set(all.flatMap(n => n.arith?.letters ?? []))],
        ...(all.some(n => n.arith?.congruence) && { congruence: true }),
        ...(all.some(n => n.arith?.gcd) && { gcd: all.some(n => n.arith?.gcd === 'infix') ? ('infix' as const) : true }),
        ...(all.some(n => n.arith?.divides) && { divides: true }),
        ...(all.some(n => n.arith?.sets) && { sets: true }),
        ...(all.some(n => n.arith?.integers) && { integers: true }),
        ...(all.some(n => n.arith?.or) && { or: true }),
      },
    }),
    // Pack G1: the figure's points, the angle and claim keys of its lines.
    ...(all.some(n => n.geo) && {
      geo: {
        points: [...new Set(all.flatMap(n => n.geo?.points ?? []))],
        ...(all.some(n => n.geo?.angles) && { angles: true }),
        ...(all.some(n => n.geo?.claims) && { claims: true }),
        // Packs V1 and V4: the → key, the named vectors and angles, the scalar-product row.
        ...(all.some(n => n.geo?.vectors) && { vectors: true }),
        ...(all.some(n => n.geo?.scalar) && { scalar: true }),
        ...(all.some(n => n.geo?.repere) && { repere: true }),
        ...(all.some(n => n.geo?.xy) && { xy: true }),
        ...(all.some(n => n.geo?.named) && { named: [...new Set(all.flatMap(n => n.geo?.named ?? []))] }),
        ...(all.some(n => n.geo?.greek) && { greek: [...new Set(all.flatMap(n => n.geo?.greek ?? []))] }),
        ...(all.some(n => n.geo?.words) && {
          words: [...new Set(all.flatMap(n => n.geo?.words ?? []))],
        }),
      },
    }),
  };
}

/** The letter a node's lines are written with (x, n), or null (numbers only). */
export function lettersOfNode(n: GraphNode | undefined): 'x' | 'n' | null {
  if (!n) {
    return null;
  }
  if (n.expr) {
    // An exact value has no letter: the calculator, with its own keys; so
    // has a line on constants only (pack B1: `vars: []`).
    return n.expr.exact === true || n.expr.vars?.length === 0
      ? null
      : n.expr.variable;
  }
  if (n.limit !== undefined || n.system !== undefined || n.trig?.kind === 'solve' || n.poly !== undefined) {
    return 'x';
  }
  if (n.complex) {
    // Pack J: a line in z, x, y or θ gets the letters' layer; a value line the calculator.
    const named = [
      ...(n.complex.letters ?? []).map(l => l.name),
      ...Object.keys(n.complex.names ?? {}),
    ];
    return named.length > 0 ? 'x' : null;
  }
  const r = n.relation;
  if (r?.kind === 'equiv' && r.letters) {
    // A ⇔ chain on whole numbers (D126): written in n (and k, m).
    return 'n';
  }
  return r &&
    (r.kind === 'claim' || r.kind === 'equiv' || r.kind === 'region' || r.kind === 'image')
    ? 'x'
    : null;
}

export interface UrnSpec {
  reds: number;
  blacks: number;
  k: number;
  /** Reds among the k balls drawn. */
  j: number;
}

/** A slip as an expression, before its value is computed by the engine (mutations.ts). */
export interface RawMutation {
  id: string;
  nodeId: string;
  expr: string;
  unit?: Unit;
}

export interface Graph {
  spec: UrnSpec;
  order: Order;
  nodes: GraphNode[];
  /** The template that made it (src/method/templates.ts). */
  template?: string;
  /** The plan-card keys of the template, in the order of the route. */
  cards?: readonly string[];
  /** A template's own slips; absent: the urn slips of mutations.ts. */
  mutate?: (node: GraphNode) => RawMutation[];
  /** Slips added to the default ones (a question that knows an earlier question's numbers). */
  extraMutate?: (node: GraphNode) => RawMutation[];
  /** Named values a card's claim can use (single letters, like `t` total, `a` another event's count). */
  vars?: Readonly<Record<string, Fraction>>;
  /**
   * Wrong roads that reach a node's RIGHT value on this question's numbers
   * (a coincidence): a line written that way is that slip, not a credit.
   * Only the ones whose value equals the node's are kept (mutations.ts).
   */
  traps?: (node: GraphNode) => RawMutation[];
  /** The kind of question, when it is not an urn (the AI pack, the small cases). */
  domain?: 'tree' | 'analysis';
  /**
   * A tree question: the side its branches are on and the paper's letters
   * (Pack 0, 0.10), so the AI's pack names the events as the paper does.
   */
  tree?: {
    swap: boolean;
    letters: { a: string; na: string; f: string; nf: string };
  };
  /** Numbers the statement gives that are not in its text (the branches printed on a figure). */
  givens?: readonly Fraction[];
  /**
   * Expressions the statement prints (a function's definition), in the
   * engine's syntax: the worksheet's piece chips come only from these and
   * from his own lines (src/lesson/worksheet/pieces.ts, hard rule 6).
   */
  printed?: readonly string[];
  /**
   * His lines may hold powers of whole numbers (`3^10 = 59049`, a vote of
   * 10 members among 3 books): the board reads `^` on this question only
   * (`evalChain`'s `allowPow`). Absent: a `^` is unreadable, as before.
   */
  powers?: boolean;
  /**
   * The question asks a count (« combien de bureaux »): every line step of it
   * gets the dénombrement keys (!, C(n, k), A(n, k), powers; numbers only).
   * Absent: the keys come from the step's card key, as before.
   */
  countingKeys?: boolean;
}

/**
 * How the board reads a line of this graph's question: powers or not, and on
 * an analysis question e, ln and powers read as reals (`ln(1)-1+1`, owner
 * 2026-11-23: «ln and e read as reals in value lines»).
 */
export const chainOpts = (
  g: Pick<Graph, 'powers'> & Partial<Pick<Graph, 'domain'>>,
): { allowPow: boolean; reals?: boolean } => ({
  allowPow: g.powers === true,
  ...(g.domain === 'analysis' && { reals: true }),
});

export const nodeOf = (g: Graph, id: string): GraphNode => {
  const n = g.nodes.find(x => x.id === id);
  if (!n) {
    throw new EngineError(`no node ${id}`);
  }
  return n;
};

const falling = (n: number, m: number): number => {
  let p = 1;
  for (let i = 0; i < m; i++) {
    p *= n - i;
  }
  return p;
};
const fallingStr = (n: number, m: number): string =>
  Array.from({ length: m }, (_, i) => String(n - i)).join('*');
const factStr = (m: number): string =>
  Array.from({ length: m }, (_, i) => String(m - i)).join('*');
const unique = (xs: string[]): string[] => [...new Set(xs)];
const plain = (e: string): boolean => /^\d+$/.test(e);
const wrap = (e: string): string => (plain(e) ? e : `(${e})`);

/** C(n, k) written as a quotient, as a student on paper does it. */
export function chooseForms(n: number, k: number): string[] {
  if (k === 1) {
    return [String(n)];
  }
  const a = fallingStr(n, k);
  const b = factStr(k);
  const shortB = b.replace(/\*1$/, '');
  const va = String(falling(n, k));
  const vb = String(factorial(k));
  return unique([
    `${a}/(${b})`,
    `${a}/(${shortB})`,
    `${va}/(${b})`,
    `${va}/${vb}`,
    `${a}/${vb}`,
  ]);
}

/** `60/120` and its lowest terms `1/2` (both are accepted values; the unreduced one is flagged by the simplify check). */
function ratioForms(num: Fraction, den: Fraction): string[] {
  const raw = `${num[0]}/${den[0]}`;
  const r = frac(num[0], den[0]);
  const reduced = r[1] === 1 ? String(r[0]) : `${r[0]}/${r[1]}`;
  return unique([raw, reduced]);
}

function validate(spec: UrnSpec): void {
  const { reds, blacks, k, j } = spec;
  const ints = [reds, blacks, k, j].every(x => Number.isInteger(x) && x >= 0);
  if (!ints || k < 1) {
    throw new EngineError('an urn question needs whole numbers and k >= 1');
  }
  if (reds + blacks < k) {
    throw new EngineError('cannot draw more balls than the urn holds');
  }
  if (j > reds || k - j > blacks || j > k) {
    throw new EngineError('that many reds (or blacks) are not in the urn');
  }
}

export function buildUrnGraph(
  spec: UrnSpec,
  order: Order = 'unordered',
): Graph {
  validate(spec);
  const { reds, blacks, k, j } = spec;
  const n = reds + blacks;
  const nodes: GraphNode[] = [];
  const kb = k - j;
  const unit: Unit = order === 'ordered' ? 'ordered' : 'groups';

  // ---- the card "count all the draws"
  if (order === 'unordered') {
    if (k >= 2) {
      nodes.push({
        id: 'ord',
        planCard: 'total',
        role: 'support',
        unit: 'ordered',
        value: frac(falling(n, k)),
        forms: [fallingStr(n, k)],
        bareOk: false,
        inputs: [],
        shape: { kind: 'falling', n, k },
        main: false,
      });
      nodes.push({
        id: 'orderings',
        planCard: 'total',
        role: 'support',
        unit: 'count',
        value: frac(factorial(k)),
        forms: unique([factStr(k), factStr(k).replace(/\*1$/, '')]),
        bareOk: false,
        inputs: [],
        shape: { kind: 'factorial', k },
        main: false,
      });
    }
    nodes.push({
      id: 'total',
      planCard: 'total',
      role: 'total',
      unit: 'groups',
      value: frac(choose(n, k)),
      forms: chooseForms(n, k),
      bareOk: false,
      inputs: k >= 2 ? ['ord', 'orderings'] : [],
      shape: { kind: 'choose', n, k },
      main: true,
    });
  } else {
    nodes.push({
      id: 'total',
      planCard: 'total',
      role: 'total',
      unit: 'ordered',
      value: frac(falling(n, k)),
      forms: [fallingStr(n, k)],
      bareOk: false,
      inputs: [],
      shape: { kind: 'falling', n, k },
      main: true,
    });
  }

  // ---- the card "count the wanted draws"
  const partNode = (
    id: string,
    count: number,
    drawn: number,
    ordered: boolean,
    single: boolean,
  ): GraphNode => {
    const forms = ordered
      ? [fallingStr(count, drawn)]
      : chooseForms(count, drawn);
    return {
      id,
      planCard: 'fav',
      role: 'part',
      unit,
      value: frac(ordered ? falling(count, drawn) : choose(count, drawn)),
      forms,
      bareOk: drawn === 1,
      inputs: [],
      shape: ordered
        ? { kind: 'falling', n: count, k: drawn }
        : { kind: 'choose', n: count, k: drawn },
      main: single,
    };
  };
  const ordered = order === 'ordered';
  const both = j >= 1 && kb >= 1;
  let fav: Fraction;
  if (both) {
    const red = partNode('fav_red', reds, j, ordered, false);
    const black = partNode('fav_black', blacks, kb, ordered, false);
    const redE = red.forms[0]!;
    const blackE = black.forms[0]!;
    if (ordered) {
      const pos = frac(choose(k, j));
      nodes.push({
        id: 'positions',
        planCard: 'fav',
        role: 'support',
        unit: 'count',
        value: pos,
        forms: chooseForms(k, j),
        bareOk: chooseForms(k, j).every(plain),
        inputs: [],
        shape: { kind: 'choose', n: k, k: j },
        main: false,
      });
      nodes.push(red, black);
      fav = mul(mul(pos, red.value), black.value);
      const posE = chooseForms(k, j)[0]!;
      nodes.push({
        id: 'fav',
        planCard: 'fav',
        role: 'combine',
        unit,
        value: fav,
        forms: unique([
          `${wrap(posE)}*${red.value[0]}*${black.value[0]}`,
          `${wrap(posE)}*${redE}*${blackE}`,
          `${pos[0]}*${redE}*${blackE}`,
          `${pos[0]}*${red.value[0]}*${black.value[0]}`,
        ]),
        bareOk: false,
        inputs: ['positions', 'fav_red', 'fav_black'],
        shape: { kind: 'product', of: ['positions', 'fav_red', 'fav_black'] },
        main: true,
      });
    } else {
      nodes.push(red, black);
      fav = mul(red.value, black.value);
      nodes.push({
        id: 'fav',
        planCard: 'fav',
        role: 'combine',
        unit,
        value: fav,
        forms: unique([
          `${red.value[0]}*${black.value[0]}`,
          `${wrap(redE)}*${wrap(blackE)}`,
          `${red.value[0]}*${wrap(blackE)}`,
          `${wrap(redE)}*${black.value[0]}`,
          ...(plain(redE) ? [`${redE}*${blackE}`] : []),
        ]),
        bareOk: false,
        inputs: ['fav_red', 'fav_black'],
        shape: { kind: 'product', of: ['fav_red', 'fav_black'] },
        main: true,
      });
    }
  } else {
    // one choice only (no red, or only reds): that choice IS the favourable count
    const count = kb >= 1 ? blacks : reds;
    const drawn = kb >= 1 ? kb : j;
    const single = partNode('fav', count, drawn, ordered, true);
    nodes.push(single);
    fav = single.value;
  }

  // ---- the card "divide"
  const total = nodeOf({ spec, order, nodes }, 'total').value;
  const result = frac(fav[0] * total[1], fav[1] * total[0]);
  nodes.push({
    id: 'result',
    planCard: 'ratio',
    role: 'result',
    unit: 'ratio',
    value: result,
    forms: ratioForms(fav, total),
    bareOk: false,
    inputs: ['fav', 'total'],
    shape: { kind: 'ratio', num: 'fav', den: 'total' },
    main: true,
  });

  const graph: Graph = { spec, order, nodes };
  const check = verifyByEnumeration(graph);
  if (check.ok === false) {
    throw new EngineError(`graph and enumeration disagree: ${check.error}`);
  }
  return graph;
}

export type Verification =
  | { ok: true }
  | { ok: 'skipped' }
  | { ok: false; error: string };

const eventExactly = (j: number) => ({
  id: 'value_eq',
  args: { valueFn: { id: 'count_value', args: { value: 1 } }, value: j },
});

/** Enumerates the draws with the engine and compares total, favourable count and probability. */
export function verifyByEnumeration(g: Graph): Verification {
  const { reds, blacks, k, j } = g.spec;
  const n = reds + blacks;
  const size = g.order === 'ordered' ? falling(n, k) : choose(n, k);
  if (size > MAX_ENUMERATION) {
    return { ok: 'skipped' };
  }
  const experiment: Experiment = {
    urn: [
      ...Array.from({ length: reds }, (_, i) => ({
        id: `r${i + 1}`,
        value: 1,
      })),
      ...Array.from({ length: blacks }, (_, i) => ({
        id: `n${i + 1}`,
        value: 0,
      })),
    ],
    draw: g.order === 'ordered' ? 'ordered' : 'simultaneous',
    k,
  };
  const ctx = { experiment };
  const event = eventExactly(j);
  const asked: [string, { fn: string; args: unknown }, Fraction][] = [
    ['total', { fn: 'outcomeCount', args: {} }, nodeOf(g, 'total').value],
    ['fav', { fn: 'count', args: { event } }, nodeOf(g, 'fav').value],
    [
      'result',
      { fn: 'probability', args: { event } },
      nodeOf(g, 'result').value,
    ],
  ];
  for (const [id, call, expected] of asked) {
    const r = runEngineCall(call, ctx);
    if (!r.ok) {
      return { ok: false, error: `${id}: ${r.error}` };
    }
    if (!sameRat(r.value, expected)) {
      return {
        ok: false,
        error: `${id}: formula ${expected[0]}/${expected[1]}, enumeration ${r.value[0]}/${r.value[1]}`,
      };
    }
  }
  return { ok: true };
}
