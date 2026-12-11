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
import type { LimitSpec } from './limitLine';
import type { RelationSpec } from './relationLine';
import type { PlaceBoard, PlaceSpec } from './placeLine';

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
  n.place !== undefined;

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
  const fns = moreFunctionsOf(n);
  const base = notationOfJudge(n);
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
  if (n.limit !== undefined) {
    return 'x';
  }
  const r = n.relation;
  if (r?.kind === 'equiv' && r.letters) {
    // A ⇔ chain on whole numbers (D126): written in n (and k, m).
    return 'n';
  }
  return r && (r.kind === 'claim' || r.kind === 'equiv') ? 'x' : null;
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
