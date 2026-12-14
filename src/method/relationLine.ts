/**
 * Relation lines on the board (docs/LIM_RELATION_LINES_PLAN.md 2.4): one
 * walk for four kinds of step.
 * - claim: « Montrer que pour tout x ∈ I, lhs rel rhs ». A chain of sides
 *   from lhs (or from his last accepted side) to the form of rhs; each "="
 *   holds on I, each inequality holds on I (`holdsOn`), and the chain shows
 *   the composed relation (`≥ = >` shows `>`). Proving `>` where `≥` is asked
 *   is fine; `≥` where `>` is asked is «Une inégalité trop faible». A true
 *   claim of another form (`ln(x) − x + 1 ≤ 0`) is a right line on the way.
 *   With `given`, the claim alone (copied) finishes nothing (D99).
 * - equiv: a chain of ⇔ from the start statement to a goal form (`x > e^(−1)`);
 *   each ⇔ keeps the truth set on D (`sameTruthSet`). Named failures: the
 *   direction kept (`complement`), strict for large (`boundary`), an
 *   implication only (`subset`), true for some x only (with the x).
 * - signs: the sign of g at the bounds of the encadrement (`f(0,47) < 0`,
 *   with the printed name), relations on numbers.
 * - alpha: the encadrement `a < α < b`, each bound decided by the sign of g
 *   there (`sideOfRoot`), finished when b − a is the asked amplitude.
 *
 * Nothing here grades and nothing is generated: every truth comes from
 * src/engine/relation.ts; where the engine cannot say, the verdict is
 * `undetermined` (another writing, never a mistake). The counterexample x
 * is an engine value.
 */
import {
  evaluateReal,
  parseExpression,
  sameForm,
  type Node,
} from '../engine/expression';
import { toRational } from '../engine/analysis';
import { exactValue } from '../engine/exactValue';
import { isAnyOf, partsOf, readSet, type Truth } from '../engine/intervals';
import { ratToDecimal } from '../engine/rationalFormat';
import type { Fraction } from '../engine/rational';
import {
  holdsOn,
  inInterval,
  numbersRelate,
  rootIn,
  sameTruthSet,
  sideOfRoot,
  type Chain,
  type Interval,
  type Rel,
  type Root,
} from '../engine/relation';
// Pack B2.4: a claim in two letters under an order, a curve's image.
import { judgeRegionLine, regionReveal, type RegionCore } from './regionLine';
import { imageReveal, judgeImageLine, type ImageCore } from './curveImageLine';
import {
  ALPHA,
  IFF,
  IMPLIES,
  NE,
  composed,
  directionOf,
  isStrict,
  mirrored,
  readSide,
  readStatement,
  splitLine,
  substituteNames,
  type LinkSym,
  type ReadOptions,
  type SideRead,
  type Statement,
} from './lineSides';
import { expandTerms, type TermSpec } from './sequenceTerms';
import { expandIntegrals } from './integralLine';
import { BOUND_LETTER, givenNode, hasBoundLetter, withLetter } from '../engine/bounds';
import {
  compareIntValues,
  gridOf,
  intValueAt,
  type IntLetter,
  type IntPoint,
  type IntValue,
} from './intLetters';

/** The slips this judge names (`mut.<id>` in the analysis library). */
export const RELATION_SLIPS = [
  'ineq_direction',
  'ineq_strict',
  'ineq_false_somewhere',
  'iff_only_implies',
  'strict_needed',
  'alpha_outside',
  'set_outside_domain',
] as const;
export type RelationSlip = (typeof RELATION_SLIPS)[number];

interface Common {
  /** The printed functions by name (`{ f: 'x-1+(1+ln(x))/x' }`): f(u) reads as its expression. */
  names?: Readonly<Record<string, string>>;
  /** Points near which samples are skipped. */
  exclude?: readonly number[];
  /**
   * The line's real letter when it is not x (pack B1, `line.letters`: a ⇔
   * chain in k, a claim for every t of I). The printed names stay in x.
   */
  variable?: string;
  /**
   * The exercise's constants by letter (pack B1, `line.relation_const`: α
   * with g(α) = 1, φ): read as numbers in every side.
   */
  constants?: Readonly<Record<string, number>>;
  /**
   * Pack E (`line.sequence`): the step's sequence terms, put in before his
   * line is read (src/method/sequenceTerms.ts, «free»: uₙ is x on the
   * claim's interval). The spec's own texts are already put in. Absent: off.
   */
  terms?: TermSpec;
  /**
   * Pack D (`line.integral`): the question's integrals by name (`{ J:
   * 'ln(4/3)' }`, single capitals I J K L), put in as their values before
   * his line is read. A numbers claim's own text is put in too. Absent: off.
   */
  integrals?: Readonly<Record<string, string>>;
}

export interface ClaimSpec extends Common {
  kind: 'claim';
  /** «pour tout x ∈ I, lhs rel rhs», in the engine's syntax (names allowed). */
  lhs: string;
  rel: Rel;
  rhs: string;
  on: Interval;
  /** The claim is printed: written alone it is a copy and finishes nothing (D99). */
  given?: boolean;
  /** Known wrong sides, by the slip they are. */
  knownWrong: readonly { expr: string; id: string }[];
}

export interface EquivSpec extends Common {
  kind: 'equiv';
  /** The statement the chain starts from (`(1+ln(x))/x>0`). */
  start: string;
  /** Statements that finish it (`x>e^(-1)`); the mirrored form counts too. */
  goals: readonly string[];
  on: Interval;
  /**
   * Whole-number letters instead of x (D126, src/method/intLetters.ts): the
   * statements are read in n (and m, k) and each ⇔ keeps the points of their
   * grid where it holds (`1-(4/5)^n>=99/100 ⇔ n>=21`), never a real
   * interval (`on` only describes the domain then).
   */
  letters?: readonly IntLetter[];
  /**
   * With `letters`: the chain is also finished when this letter stands alone
   * on one side and the other side is a number (`n ≥ ln(0,01)/ln(0,8)`,
   * written any way: the ⇔ links already hold).
   */
  isolated?: IntLetter['name'];
  /**
   * Pack B1 (`line.solution_set`): his statements may be written as sets
   * («x = 0 ou x = 6», «x ∈ [−3 ; 1]», «S = ]−∞ ; −3] ∪ [0 ; +∞[», «S = ∅»),
   * each ⇔ to a set checked like any ⇔; the chain is finished on a solved
   * form (a set, or the letter alone against numbers, «ou» allowed).
   */
  set?: true;
}

export interface SignsSpec extends Common {
  kind: 'signs';
  /** The constant's letter (α by default; β, pack B1 / Pack 0 item 0.7). */
  constant?: string;
  /** α's function, in x. */
  g: string;
  interval: readonly [number, number];
  /**
   * The bounds whose signs he shows (the printed encadrement, `0,47`,
   * `0,48`); absent: any two points with opposite signs.
   */
  bounds?: readonly [string, string];
}

export interface AlphaSpec extends Common {
  kind: 'alpha';
  /** The constant's letter (α by default; β, pack B1 / Pack 0 item 0.7). */
  constant?: string;
  g: string;
  interval: readonly [number, number];
  /** The asked amplitude b − a. */
  amplitude: Fraction;
}

/**
 * A claim between numbers (pack B1, `line.relation_const`): «0 < 3/2 − √2 <
 * 0,1», with the exercise's constants allowed («ln β = −β»). His lines are
 * chains of numbers; each link is decided by `numbersRelate`; the step is
 * finished when his chains show every relation of the claim.
 */
export interface NumbersSpec extends Common {
  kind: 'numbers';
  /** The claim, in the engine's syntax (`0<3/2-sqrt(2)<0,1`). */
  claim: string;
  /**
   * Pack B2-line (`tpl.numbers`, src/engine/bounds.ts): an encadrement
   * deduced from a given one. Each writing of `of` (√5) in his sides is the
   * hidden letter; an inequality written with it must hold for every value
   * of `cases` (across the given interval), any other link at `at` (its true
   * value). Absent: off.
   */
  bounded?: { of: string; at: number; cases: readonly number[] };
}

/**
 * Pack B2.4 (src/method/regionLine.ts): «si a ≤ b dans I, alors f(a) ≤ f(b)»,
 * a claim in two letters sampled on the region.
 */
export interface RegionSpec extends Common, RegionCore {}

/** Pack B2.4 (src/method/curveImageLine.ts): a curve as the image of another. */
export interface ImageSpec extends Common, ImageCore {}

export type RelationSpec =
  | ClaimSpec
  | EquivSpec
  | SignsSpec
  | AlphaSpec
  | NumbersSpec
  | RegionSpec
  | ImageSpec;

export type RelationVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  /** The engine cannot say (too few points, a strict relation touching 0 at an irrational point). */
  | { kind: 'undetermined' }
  | { kind: 'accepted'; final: boolean }
  /**
   * Right but nothing finished, nothing counted: `start`, the printed claim
   * copied (D99); `wide`, an encadrement wider than asked; `mixed`, < and >
   * in one statement (it reads nothing).
   */
  | { kind: 'skipped'; what: 'start' | 'wide' | 'mixed' }
  /** An "=" of his chain that does not hold on I: `shown` is his line with ≠ there. */
  | { kind: 'mismatch'; at: number; shown: string }
  /** A relation between numbers that is false (a sign read wrong, reversed bounds). */
  | { kind: 'false' }
  | {
      kind: 'wrong';
      slip?: string;
      /** Where it fails (an engine value), for «جرّب بالعدد هذا». */
      x?: number;
      exact?: Fraction | null;
    };

const squash = (s: string): string => s.replace(/\s+/g, '');

/** The letters a spec's lines are written with: x, or its whole-number letters. */
const variablesOf = (c: Common & { letters?: readonly IntLetter[] }) =>
  c.letters ? c.letters.map(l => l.name) : [c.variable ?? 'x'];

/** The real letter and the constants a spec's lines are read with (pack B1). */
const realLetters = (c: Common): string[] => [
  c.variable ?? 'x',
  ...Object.keys(c.constants ?? {}),
];

/** The engine's options of a spec: its excluded points, its letter, its constants. */
const relOpts = (c: Common) => ({
  ...(c.exclude && { exclude: c.exclude }),
  ...(c.variable !== undefined && { variable: c.variable }),
  ...(c.constants && { constants: c.constants }),
});

function parseIn(
  expr: string,
  c: Common & { letters?: readonly IntLetter[] },
): Node {
  const text = c.names ? substituteNames(expr, c.names) ?? expr : expr;
  const p = c.letters
    ? parseExpression(text, { variables: variablesOf(c), constants: [] })
    : parseExpression(text, { variables: realLetters(c) });
  if (!p.ok) {
    throw new Error(`content expression does not read: ${expr}`);
  }
  return p.ast;
}

/** A content statement (`(1+ln(x))/x>0`) as an engine chain. */
function chainOf(
  text: string,
  c: Common & { letters?: readonly IntLetter[] },
): Chain {
  const parts = splitLine(text);
  const s = parts?.statements[0];
  if (!parts || parts.statements.length !== 1 || !s) {
    throw new Error(`content statement does not read: ${text}`);
  }
  return { sides: s.sides.map(x => parseIn(x, c)), rels: s.rels };
}

/** Does a node use the letter? */
function mentions(n: Node, name: string): boolean {
  switch (n.type) {
    case 'var':
      return n.name === name;
    case 'num':
    case 'const':
      return false;
    case 'unary':
    case 'call':
      return mentions(n.arg, name);
    case 'binary':
      return mentions(n.left, name) || mentions(n.right, name);
  }
}

/**
 * A statement as a truth of the ⇔ engine: its chain, or on a step that reads
 * sets (pack B1) the disjunction its set notation stands for. null: it does
 * not read; 'mixed': relations of both directions.
 */
function truthOf(
  st: Statement,
  side: (text: string) => Node | null,
  variable: string,
  sets: boolean,
): Truth | null | 'mixed' {
  const f = sets ? st.set : undefined;
  if (f) {
    if (f.kind === 'or') {
      const any: Chain[] = [];
      for (const p of f.parts) {
        const t = truthOf(p, side, variable, true);
        if (t === null || t === 'mixed') {
          return t;
        }
        any.push(...partsOf(t));
      }
      return { any };
    }
    if (f.kind === 'in' && f.letter !== variable) {
      return null;
    }
    const chains = readSet(f.set, { type: 'var', name: variable }, t => {
      const n = side(t);
      return n && !mentions(n, variable) ? n : null;
    });
    return chains ? { any: chains } : null;
  }
  const sides = st.sides.map(side);
  if (sides.some(x => x === null) || st.rels.length === 0) {
    return null;
  }
  if (composed(st.rels) === 'mixed') {
    return 'mixed';
  }
  return { sides: sides as Node[], rels: st.rels };
}

/** A content statement as a truth: set notation read on a `set` step. */
function truthOfContent(text: string, c: Common & { set?: true }): Truth {
  const parts = splitLine(text);
  const st = parts?.statements[0];
  if (!parts || parts.statements.length !== 1 || !st) {
    throw new Error(`content statement does not read: ${text}`);
  }
  const t = truthOf(
    st,
    x => {
      try {
        return parseIn(x, c);
      } catch {
        return null;
      }
    },
    c.variable ?? 'x',
    c.set === true,
  );
  if (t === null || t === 'mixed') {
    throw new Error(`content statement does not read: ${text}`);
  }
  return t;
}

const opts = (c: Common & { constant?: string }, alpha = false): ReadOptions => ({
  variable: c.variable ?? 'x',
  ...(c.names && { names: c.names }),
  ...(alpha && { alpha: true }),
  ...(c.constant !== undefined && { alphaName: c.constant }),
  ...(c.constants && { constants: c.constants }),
});

/** A side as a node of the engine: an expression in x or a value. */
const nodeOf = (s: SideRead): Node | null =>
  s.kind === 'expr' || (s.kind === 'value' && s.value.k === 'num')
    ? s.ast
    : null;

/** His line with "≠" at the link that does not hold (his own writing, nothing computed). */
function shownWith(raw: string, at: number): string {
  const parts = splitLine(raw);
  if (!parts) {
    return raw;
  }
  let k = 0;
  return parts.statements
    .map(st =>
      st.sides
        .map((side, i) => {
          if (i === 0) {
            return side;
          }
          const rel = st.rels[i - 1]!;
          const here = k++;
          return ` ${here === at && rel === '=' ? NE : rel} ${side}`;
        })
        .join(''),
    )
    .join(` ${IFF} `);
}

type Same = 'yes' | 'no' | 'unknown';

function equalOn(a: Node, b: Node, I: Interval, c: Common): Same {
  const v = holdsOn(a, '=', b, I, relOpts(c));
  return v.kind === 'sampled' ? 'yes' : v.kind === 'false' ? 'no' : 'unknown';
}

const knownWrongOf = (side: Node, spec: ClaimSpec): string | undefined =>
  spec.knownWrong.find(w => {
    const p = parseExpression(
      spec.names ? substituteNames(w.expr, spec.names) ?? w.expr : w.expr,
      { variables: realLetters(spec) },
    );
    return p.ok && equalOn(side, p.ast, spec.on, spec) === 'yes';
  })?.id;

/** x near a nice rational, as the engine found it. */
const exactOr = (x: number, exact: Fraction | null | undefined) =>
  exact ?? toRational(x, { maxDen: 100, tol: 1e-12 });

// ---------------------------------------------------------------------------
// Claim.

interface ClaimState {
  /** The last side he reached on a chain from lhs, and the relation it shows. */
  side: Node;
  rel: Rel | 'mixed';
  worked: boolean;
}

function stepClaim(
  spec: ClaimSpec,
  state: ClaimState,
  raw: string,
): { verdict: RelationVerdict; state: ClaimState } {
  const keep = (verdict: RelationVerdict) => ({ verdict, state });
  const parts = splitLine(raw);
  if (!parts) {
    return keep({ kind: 'unreadable' });
  }
  if (parts.statements.length > 1) {
    return claimByLinks(spec, state, parts.statements, parts.links);
  }
  const st = parts.statements[0]!;
  const read = readStatement(st, opts(spec));
  const sides = read?.map(nodeOf);
  if (!sides || sides.some(s => s === null) || st.rels.length === 0) {
    return keep({ kind: 'unreadable' });
  }
  const nodes = sides as Node[];
  const lineRel = composed(st.rels);
  if (lineRel === 'mixed') {
    return keep({ kind: 'skipped', what: 'mixed' });
  }
  const lhs = parseIn(spec.lhs, spec);
  const rhs = parseIn(spec.rhs, spec);
  const s0 = nodes[0]!;
  const fromPrev = equalOn(s0, state.side, spec.on, spec);
  const fromLhs = fromPrev === 'yes' ? 'no' : equalOn(s0, lhs, spec.on, spec);
  const start: 'prev' | 'lhs' | 'lemma' =
    fromPrev === 'yes' ? 'prev' : fromLhs === 'yes' ? 'lhs' : 'lemma';
  if (start === 'lemma') {
    const slip = knownWrongOf(s0, spec);
    if (slip) {
      return keep({ kind: 'wrong', slip });
    }
  }
  // Each link of his chain, on I.
  let undetermined =
    start === 'lemma' && (fromPrev === 'unknown' || fromLhs === 'unknown');
  for (let i = 1; i < nodes.length; i++) {
    const rel = st.rels[i - 1]!;
    const v = holdsOn(nodes[i - 1]!, rel, nodes[i]!, spec.on, relOpts(spec));
    if (v.kind === 'undetermined') {
      undetermined = true;
      continue;
    }
    if (v.kind === 'false') {
      if (rel === '=') {
        const slip = knownWrongOf(nodes[i]!, spec);
        return keep(
          slip
            ? { kind: 'wrong', slip }
            : { kind: 'mismatch', at: i - 1, shown: shownWith(raw, i - 1) },
        );
      }
      return keep({
        kind: 'wrong',
        slip: 'ineq_false_somewhere',
        x: v.x,
        exact: exactOr(v.x, v.exact),
      });
    }
  }
  if (undetermined) {
    return keep({ kind: 'undetermined' });
  }
  if (start === 'lemma') {
    // A true claim of another form: a right line on the way.
    return {
      verdict: { kind: 'accepted', final: false },
      state: { ...state, worked: true },
    };
  }
  const total =
    start === 'prev' && state.rel !== 'mixed'
      ? composed([state.rel, lineRel])
      : start === 'prev'
      ? 'mixed'
      : lineRel;
  const last = nodes[nodes.length - 1]!;
  const next: ClaimState = { side: last, rel: total, worked: true };
  const reached = sameForm(last, rhs) && total !== 'mixed';
  if (!reached) {
    return { verdict: { kind: 'accepted', final: false }, state: next };
  }
  const asked = directionOf(spec.rel);
  const shown = directionOf(total as Rel);
  const strongEnough =
    shown === 'none'
      ? !isStrict(spec.rel)
      : shown === asked && (!isStrict(spec.rel) || isStrict(total as Rel));
  if (shown !== 'none' && shown !== asked) {
    return { verdict: { kind: 'accepted', final: false }, state: next };
  }
  if (!strongEnough) {
    return keep({ kind: 'wrong', slip: 'strict_needed' });
  }
  // The printed claim copied: lhs rel rhs and nothing else (D99).
  const copied =
    nodes.length === 2 &&
    sameForm(s0, lhs) &&
    (start === 'lhs' || !state.worked);
  if (spec.given && copied && !state.worked) {
    return keep({ kind: 'skipped', what: 'start' });
  }
  return { verdict: { kind: 'accepted', final: true }, state: next };
}

/**
 * A claim shown through ⇔ (`f(x) − (2x − 1) > 0 ⇔ e^(−x) > 0`): each ⇔
 * keeps the truth set on I and the last statement holds on all of I, so the
 * first one does too; it finishes when the first one is the claim.
 */
function claimByLinks(
  spec: ClaimSpec,
  state: ClaimState,
  statements: readonly Statement[],
  links: readonly LinkSym[],
): { verdict: RelationVerdict; state: ClaimState } {
  const keep = (verdict: RelationVerdict) => ({ verdict, state });
  const chains: Chain[] = [];
  for (const st of statements) {
    const read = readStatement(st, opts(spec));
    const sides = read?.map(nodeOf);
    if (!sides || sides.some(s => s === null) || st.rels.length === 0) {
      return keep({ kind: 'unreadable' });
    }
    chains.push({ sides: sides as Node[], rels: st.rels });
  }
  const linkV = checkLinks(chains, links, spec.on, spec);
  if (linkV) {
    return keep(linkV);
  }
  const last = chains[chains.length - 1]!;
  for (let i = 0; i < last.rels.length; i++) {
    const v = holdsOn(
      last.sides[i]!,
      last.rels[i]!,
      last.sides[i + 1]!,
      spec.on,
      relOpts(spec),
    );
    if (v.kind === 'undetermined') {
      return keep({ kind: 'undetermined' });
    }
    if (v.kind === 'false') {
      return keep({
        kind: 'wrong',
        slip: 'ineq_false_somewhere',
        x: v.x,
        exact: exactOr(v.x, v.exact),
      });
    }
  }
  if (links.includes(IMPLIES)) {
    // Shown from the claim toward what is known: the claim follows only through ⇔.
    return {
      verdict: { kind: 'accepted', final: false },
      state: { ...state, worked: true },
    };
  }
  const first = chains[0]!;
  const lhs = parseIn(spec.lhs, spec);
  const rhs = parseIn(spec.rhs, spec);
  const isClaim =
    first.rels.length === 1 &&
    sameForm(first.sides[0]!, lhs) &&
    sameForm(first.sides[1]!, rhs);
  if (!isClaim) {
    return {
      verdict: { kind: 'accepted', final: false },
      state: { ...state, worked: true },
    };
  }
  const r = first.rels[0]!;
  if (
    directionOf(r) === directionOf(spec.rel) &&
    isStrict(spec.rel) &&
    !isStrict(r)
  ) {
    return keep({ kind: 'wrong', slip: 'strict_needed' });
  }
  return {
    verdict: {
      kind: 'accepted',
      final: directionOf(r) === directionOf(spec.rel),
    },
    state: { side: rhs, rel: r, worked: true },
  };
}

// ---------------------------------------------------------------------------
// ⇔ and ⇒.

/** Every relation of the statement is «=» (an equation, or «x = a ou x = b»). */
const onlyEquations = (t: Truth): boolean =>
  partsOf(t).every(c => c.rels.every(r => r === '='));

/** The first link of a chain of statements that does not hold, as a verdict; null when all hold. */
function checkLinks(
  chains: readonly Truth[],
  links: readonly LinkSym[],
  D: Interval,
  c: Common,
): RelationVerdict | null {
  for (let i = 0; i < links.length; i++) {
    const v = sameTruthSet(chains[i]!, chains[i + 1]!, D, relOpts(c));
    const implies = links[i] === IMPLIES;
    switch (v.kind) {
      case 'same':
        continue;
      case 'undetermined':
        return { kind: 'undetermined' };
      case 'complement':
        return { kind: 'wrong', slip: 'ineq_direction', x: v.x };
      case 'boundary':
        if (implies && !(v.p && !v.q)) {
          continue;
        }
        // Two equations differ only at points: a solution lost or added, not
        // a strict sign for a large one (`4m − 8 = 4 ⇔ m = −1`): a wrong step.
        if (onlyEquations(chains[i]!) && onlyEquations(chains[i + 1]!)) {
          return { kind: 'wrong', x: v.x, exact: v.exact };
        }
        return { kind: 'wrong', slip: 'ineq_strict', x: v.x, exact: v.exact };
      case 'subset':
        if (implies) {
          continue;
        }
        return { kind: 'wrong', slip: 'iff_only_implies', x: v.x };
      case 'superset':
      case 'different':
        return {
          kind: 'wrong',
          slip: 'ineq_false_somewhere',
          x: v.x,
          exact: exactOr(v.x, null),
        };
    }
  }
  return null;
}

interface EquivState {
  last: Truth;
}

/** Does a parsed side use a letter? */
function usesLetter(n: Node): boolean {
  switch (n.type) {
    case 'var':
      return true;
    case 'num':
    case 'const':
      return false;
    case 'unary':
    case 'call':
      return usesLetter(n.arg);
    case 'binary':
      return usesLetter(n.left) || usesLetter(n.right);
  }
}

/** One relation, the letter alone on one side, a number on the other. */
function isolatedLetter(ch: Chain, letter: string): boolean {
  if (ch.rels.length !== 1 || ch.rels[0] === '=') {
    return false;
  }
  const [a, b] = ch.sides as [Node, Node];
  const alone = (x: Node) => x.type === 'var' && x.name === letter;
  return (alone(a) && !usesLetter(b)) || (alone(b) && !usesLetter(a));
}

/**
 * A solved form (pack B1, a `set` step): a set, or the letter alone against
 * numbers in every part («x = 0 ou x = 6», «x ≤ −2 ou x ≥ 4», «−3 ≤ x ≤ 1»).
 */
function isSolved(t: Truth, variable: string): boolean {
  return partsOf(t).every(c => {
    if (c.sides.every(n => !mentions(n, variable))) {
      // ∅ and ℝ of a set.
      return isAnyOf(t);
    }
    const at = c.sides.findIndex(n => n.type === 'var' && n.name === variable);
    return (
      at >= 0 &&
      c.sides.every((n, i) => i === at || !mentions(n, variable)) &&
      (c.rels.length === 1 || at === 1)
    );
  });
}

/**
 * A point of a solved form outside the step's domain D, or on one of its
 * excluded points (pack B1, a `set` step): a solution he adds that the ⇔
 * engine, which compares truth sets inside D only, cannot see (S = {25 ; 3}
 * on ]4, +∞[). null: every point, interval and half-line of it is in D.
 */
function outsideD(t: Truth, spec: EquivSpec): number | null {
  const variable = spec.variable ?? 'x';
  const D = spec.on;
  const excluded = spec.exclude ?? [];
  const value = (n: Node): number => {
    try {
      return evaluateReal(n, spec.constants ?? {});
    } catch {
      return Number.NaN;
    }
  };
  const near = (a: number, b: number) =>
    Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
  const inD = (x: number) => inInterval(D, x) && !excluded.some(e => near(x, e));
  for (const c of partsOf(t)) {
    const at = c.sides.findIndex(n => n.type === 'var' && n.name === variable);
    if (at < 0) {
      // ∅ (false everywhere) adds nothing; ℝ (true everywhere) is all of ℝ.
      const ends = c.sides.map(value);
      if (c.rels.length === 1 && c.rels[0] === '=' && near(ends[0]!, ends[1]!)) {
        if (excluded.length > 0) {
          return excluded[0]!;
        }
        if (Number.isFinite(D.from) || !D.fromOpen) {
          return D.from - 1;
        }
        if (Number.isFinite(D.to) || !D.toOpen) {
          return D.to + 1;
        }
      }
      continue;
    }
    if (c.rels.length === 1 && c.rels[0] === '=') {
      const v = value(c.sides[1 - at]!);
      if (Number.isFinite(v) && !inD(v)) {
        return v;
      }
      continue;
    }
    // The interval of a part: lo < x < hi (each end open or not).
    let lo = -Infinity;
    let hi = Infinity;
    let loOpen = true;
    let hiOpen = true;
    const up = (r: Rel) => r === '<' || r === '\u2264';
    c.rels.forEach((r, i) => {
      const other = value(c.sides[i === at ? i + 1 : i]!);
      const xLeft = i === at;
      // «x r other» when x is on the left, «other r x» when on the right.
      const below = xLeft ? up(r) : !up(r);
      if (below) {
        hi = other;
        hiOpen = r === '<' || r === '>';
      } else {
        lo = other;
        loOpen = r === '<' || r === '>';
      }
    });
    if (Number.isNaN(lo) || Number.isNaN(hi)) {
      continue;
    }
    if (lo > hi || (lo === hi && (loOpen || hiOpen))) {
      continue;
    }
    const pick = (a: number, b: number) =>
      !Number.isFinite(a) ? b - 1 : !Number.isFinite(b) ? a + 1 : (a + b) / 2;
    if (lo < D.from || (lo === D.from && D.fromOpen && !loOpen && Number.isFinite(lo))) {
      return lo === D.from || !loOpen ? lo : pick(lo, Math.min(hi, D.from));
    }
    if (hi > D.to || (hi === D.to && D.toOpen && !hiOpen && Number.isFinite(hi))) {
      return hi === D.to || !hiOpen ? hi : pick(Math.max(lo, D.to), hi);
    }
    const e = excluded.find(
      x => (x > lo || (x === lo && !loOpen)) && (x < hi || (x === hi && !hiOpen)),
    );
    if (e !== undefined) {
      return e;
    }
  }
  return null;
}

function isGoal(t: Truth, spec: EquivSpec): boolean {
  if (spec.set && isSolved(t, spec.variable ?? 'x')) {
    return true;
  }
  if (isAnyOf(t)) {
    return false;
  }
  const ch = t;
  if (spec.letters && spec.isolated && isolatedLetter(ch, spec.isolated)) {
    return true;
  }
  return spec.goals.some(text => {
    const g = truthOfContent(text, spec);
    if (isAnyOf(g)) {
      // A goal written as a set is reached by a solved form (above).
      return false;
    }
    const same = (a: Chain, b: Chain) =>
      a.rels.length === b.rels.length &&
      a.rels.every((r, i) => r === b.rels[i]) &&
      a.sides.every((s, i) => sameForm(s, b.sides[i]!));
    const back: Chain = {
      sides: [...g.sides].reverse(),
      rels: [...g.rels].reverse().map(mirrored),
    };
    return same(ch, g) || same(ch, back);
  });
}

function stepEquiv(
  spec: EquivSpec,
  state: EquivState,
  raw: string,
): { verdict: RelationVerdict; state: EquivState } {
  const keep = (verdict: RelationVerdict) => ({ verdict, state });
  const parts = splitLine(raw);
  if (!parts) {
    return keep({ kind: 'unreadable' });
  }
  const chains: Truth[] = [];
  for (const st of parts.statements) {
    const t = spec.letters
      ? truthOf(st, x => intSideOf(x, spec), '', false)
      : truthOf(
          st,
          x => {
            const r = readSide(x, opts(spec));
            return r ? nodeOf(r) : null;
          },
          spec.variable ?? 'x',
          spec.set === true,
        );
    if (t === null) {
      return keep({ kind: 'unreadable' });
    }
    if (t === 'mixed') {
      return keep({ kind: 'skipped', what: 'mixed' });
    }
    chains.push(t);
  }
  // His line goes on from his last statement (or the start): that junction is a ⇔ too.
  const v = spec.letters
    ? intLinks([state.last, ...chains] as Chain[], [IFF, ...parts.links], spec.letters)
    : checkLinks([state.last, ...chains], [IFF, ...parts.links], spec.on, spec);
  if (v) {
    return keep(v);
  }
  if (spec.set && !spec.letters) {
    // «S = …» or «x ∈ …» is his answer: a value outside D is a wrong
    // solution, though the ⇔ on D holds (D is where the chain lives).
    for (let i = 0; i < chains.length; i++) {
      const f = parts.statements[i]!.set;
      const x = f && f.kind !== 'or' ? outsideD(chains[i]!, spec) : null;
      if (x !== null) {
        return keep({ kind: 'wrong', slip: 'set_outside_domain', x, exact: exactOr(x, null) });
      }
    }
  }
  const last = chains[chains.length - 1]!;
  const final =
    !parts.links.includes(IMPLIES) &&
    isGoal(last, spec) &&
    // «x = 25 ou x = 3» on ]4, +∞[ holds on D but is not the answer yet.
    !(spec.set && outsideD(last, spec) !== null);
  return { verdict: { kind: 'accepted', final }, state: { last } };
}

// ---------------------------------------------------------------------------
// ⇔ on whole numbers (D126): the truth of each statement at the points of
// the letters' grid.

/** A side of his line in the spec's whole-number letters, or null. */
function intSideOf(text: string, spec: EquivSpec): Node | null {
  const named = spec.names ? substituteNames(text, spec.names) ?? text : text;
  const p = parseExpression(named, {
    variables: variablesOf(spec),
    constants: [],
  });
  return p.ok ? p.ast : null;
}

const GRIDS = new Map<string, IntPoint[]>();
function intGrid(letters: readonly IntLetter[]): IntPoint[] {
  const key = JSON.stringify(letters);
  let g = GRIDS.get(key);
  if (!g) {
    g = gridOf(letters);
    GRIDS.set(key, g);
  }
  return g;
}

interface IntTruth {
  /** Does the statement hold at the point (null: a side is undefined there). */
  holds: boolean | null;
  /** Two of its sides are equal there (the boundary of a strict relation). */
  touches: boolean;
}

function intTruthAt(ch: Chain, point: IntPoint): IntTruth {
  const values: IntValue[] = ch.sides.map(s => intValueAt(s, point));
  let holds: boolean | null = true;
  let touches = false;
  for (let i = 0; i < ch.rels.length; i++) {
    const c = compareIntValues(values[i]!, values[i + 1]!);
    if (c === null) {
      return { holds: null, touches };
    }
    touches ||= c === 0;
    const rel = ch.rels[i]!;
    const ok =
      rel === '='
        ? c === 0
        : rel === '<'
        ? c < 0
        : rel === '≤'
        ? c <= 0
        : rel === '>'
        ? c > 0
        : c >= 0;
    if (!ok) {
      holds = false;
    }
  }
  return { holds, touches };
}

/** Fewer compared points than this: the engine cannot say. */
const INT_MIN_POINTS = 5;

/**
 * The first link of a chain on whole numbers that does not hold, as a
 * verdict; null when all hold. Named as on reals: the other direction kept
 * (`ineq_direction`), strict for large at a point where two sides are equal
 * (`ineq_strict`), an implication only (`iff_only_implies`), otherwise
 * false somewhere.
 */
function intLinks(
  chains: readonly Chain[],
  links: readonly LinkSym[],
  letters: readonly IntLetter[],
): RelationVerdict | null {
  const grid = intGrid(letters);
  for (let i = 0; i < links.length; i++) {
    let compared = 0;
    let onlyP = 0;
    let onlyQ = 0;
    let differAway = 0;
    let agreeAway = 0;
    for (const point of grid) {
      const p = intTruthAt(chains[i]!, point);
      const q = intTruthAt(chains[i + 1]!, point);
      if (p.holds === null || q.holds === null) {
        continue;
      }
      compared++;
      const boundary = p.touches || q.touches;
      if (p.holds === q.holds) {
        if (!boundary) {
          agreeAway++;
        }
        continue;
      }
      if (p.holds) {
        onlyP++;
      } else {
        onlyQ++;
      }
      if (!boundary) {
        differAway++;
      }
    }
    if (compared < INT_MIN_POINTS) {
      return { kind: 'undetermined' };
    }
    if (onlyP + onlyQ === 0) {
      continue;
    }
    const implies = links[i] === IMPLIES;
    if (onlyP === 0 && implies) {
      // p ⇒ q: every point where p holds, q holds.
      continue;
    }
    if (differAway === 0) {
      return { kind: 'wrong', slip: 'ineq_strict' };
    }
    if (agreeAway === 0) {
      return { kind: 'wrong', slip: 'ineq_direction' };
    }
    if (onlyP === 0) {
      return { kind: 'wrong', slip: 'iff_only_implies' };
    }
    return { kind: 'wrong', slip: 'ineq_false_somewhere' };
  }
  return null;
}

// ---------------------------------------------------------------------------
// The encadrement of α.

const rootCache = new Map<string, Root>();
function rootOf(spec: SignsSpec | AlphaSpec): Root {
  const key = `${spec.g}|${spec.interval.join(',')}`;
  let r = rootCache.get(key);
  if (!r) {
    r = rootIn(parseIn(spec.g, spec), spec.interval);
    rootCache.set(key, r);
  }
  return r;
}

/** Number sides only (no x, no α): the relations of a line on numbers, or a verdict. */
function numberLinks(
  nodes: readonly Node[],
  rels: readonly Rel[],
): RelationVerdict | null {
  let undetermined = false;
  for (let i = 1; i < nodes.length; i++) {
    const v = numbersRelate(nodes[i - 1]!, rels[i - 1]!, nodes[i]!);
    if (v === 'undetermined') {
      undetermined = true;
    } else if (!v) {
      return { kind: 'false' };
    }
  }
  return undetermined ? { kind: 'undetermined' } : null;
}

/** The point c of a side that is g at c: `f(c)` with the printed name, or g's value at a bound. */
function pointOf(text: string, value: number, spec: SignsSpec): number | null {
  const name = Object.keys(spec.names ?? {})[0];
  if (name) {
    const m = new RegExp(`^${name}\\((.+)\\)$`).exec(squash(text));
    if (m) {
      const p = parseExpression(m[1]!, { variables: [] });
      if (p.ok) {
        const c = numberValue(p.ast);
        return Number.isFinite(c) ? c : null;
      }
    }
  }
  const g = parseIn(spec.g, spec);
  for (const b of spec.bounds ?? []) {
    const p = parseExpression(b, { variables: [] });
    const c = p.ok ? numberValue(p.ast) : NaN;
    const gc = numberValue(g, c);
    if (
      Number.isFinite(gc) &&
      Math.abs(gc - value) <= 1e-12 * Math.max(1, Math.abs(gc))
    ) {
      return c;
    }
  }
  return null;
}

const numberValue = (n: Node, x?: number): number =>
  evaluateReal(n, x === undefined ? {} : { x });

/** The signs of g he has shown, by point (from his accepted lines and this one). */
type Signs = Map<number, 1 | -1>;

function signsShown(
  spec: SignsSpec,
  st: Statement,
  read: readonly SideRead[],
  nodes: readonly Node[],
): Signs {
  const out: Signs = new Map();
  const zero = read.findIndex(
    s => s.kind === 'value' && s.value.k === 'num' && s.value.v === 0,
  );
  if (zero < 0) {
    return out;
  }
  read.forEach((s, i) => {
    if (i === zero || s.kind !== 'value' || s.value.k !== 'num') {
      return;
    }
    const c = pointOf(s.text, evalNum(nodes[i]!, {}), spec);
    if (c === null) {
      return;
    }
    const [a, b] = i < zero ? [i, zero] : [zero, i];
    const rel = composed(st.rels.slice(a, b));
    if (rel === 'mixed' || !isStrict(rel)) {
      return;
    }
    // g(c) rel 0 read from the side of g(c).
    const r = i < zero ? rel : mirrored(rel);
    out.set(c, r === '>' ? 1 : -1);
  });
  return out;
}

function stepSigns(
  spec: SignsSpec,
  shown: Signs,
  raw: string,
): { verdict: RelationVerdict; shown: Signs } {
  const keep = (verdict: RelationVerdict) => ({ verdict, shown });
  const parts = splitLine(raw);
  if (!parts || parts.statements.length !== 1) {
    return keep({ kind: 'unreadable' });
  }
  const st = parts.statements[0]!;
  const read = readStatement(st, opts(spec));
  if (
    !read ||
    st.rels.length === 0 ||
    read.some(s => s.kind !== 'value' || s.value.k !== 'num')
  ) {
    return keep({ kind: 'unreadable' });
  }
  if (composed(st.rels) === 'mixed') {
    return keep({ kind: 'skipped', what: 'mixed' });
  }
  const nodes = read.map(s => (s as { ast: Node }).ast);
  const v = numberLinks(nodes, st.rels);
  if (v) {
    return keep(v);
  }
  const next: Signs = new Map([...shown, ...signsShown(spec, st, read, nodes)]);
  return {
    verdict: { kind: 'accepted', final: signsDone(spec, next) },
    shown: next,
  };
}

function signsDone(spec: SignsSpec, shown: Signs): boolean {
  if (spec.bounds) {
    const at = spec.bounds.map(b => {
      const p = parseExpression(b, { variables: [] });
      return p.ok ? evalNum(p.ast, {}) : NaN;
    });
    const s = at.map(
      c => [...shown].find(([x]) => Math.abs(x - c) <= 1e-12)?.[1],
    );
    return s[0] !== undefined && s[1] !== undefined && s[0] !== s[1];
  }
  const values = [...shown.values()];
  return values.includes(1) && values.includes(-1);
}

function stepAlpha(spec: AlphaSpec, raw: string): RelationVerdict {
  const parts = splitLine(raw);
  if (!parts || parts.statements.length !== 1) {
    return { kind: 'unreadable' };
  }
  const st = parts.statements[0]!;
  const read = readStatement(st, opts(spec, true));
  if (
    !read ||
    st.rels.length === 0 ||
    read.some(
      s => s.kind !== 'alpha' && !(s.kind === 'value' && s.value.k === 'num'),
    )
  ) {
    return { kind: 'unreadable' };
  }
  if (composed(st.rels) === 'mixed') {
    return { kind: 'skipped', what: 'mixed' };
  }
  const alphaAt = read.map(s => s.kind === 'alpha');
  const numbers = read.flatMap((s, i) =>
    s.kind === 'value' ? [{ i, ast: s.ast }] : [],
  );
  // The numbers among themselves first: reversed bounds are false by themselves.
  for (let a = 0; a < numbers.length; a++) {
    for (let b = a + 1; b < numbers.length; b++) {
      const rel = composed(st.rels.slice(numbers[a]!.i, numbers[b]!.i));
      if (rel === 'mixed') {
        continue;
      }
      const v = numbersRelate(numbers[a]!.ast, rel, numbers[b]!.ast);
      if (v === false) {
        return { kind: 'false' };
      }
    }
  }
  if (!alphaAt.includes(true)) {
    const v = numberLinks(
      numbers.map(n => n.ast),
      st.rels,
    );
    return v ?? { kind: 'accepted', final: false };
  }
  if (alphaAt.filter(Boolean).length > 1) {
    return { kind: 'unreadable' };
  }
  const root = rootOf(spec);
  const k = alphaAt.indexOf(true);
  let undetermined = false;
  let below: Node | null = null;
  let above: Node | null = null;
  for (const n of numbers) {
    const [a, b] = n.i < k ? [n.i, k] : [k, n.i];
    const rel = composed(st.rels.slice(a, b)) as Rel;
    // c rel α, read from the side of c.
    const r = n.i < k ? rel : mirrored(rel);
    const pos = sideOfRoot(root, n.ast);
    if (pos === 'undetermined') {
      undetermined = true;
      continue;
    }
    const holds =
      r === '='
        ? pos === 0
        : r === '<'
        ? pos === -1
        : r === '≤'
        ? pos <= 0
        : r === '>'
        ? pos === 1
        : pos >= 0;
    if (!holds) {
      return { kind: 'wrong', slip: 'alpha_outside' };
    }
    if (r === '<' || r === '≤') {
      below = n.ast;
    } else if (r === '>' || r === '≥') {
      above = n.ast;
    }
  }
  if (undetermined) {
    return { kind: 'undetermined' };
  }
  if (!below || !above) {
    return { kind: 'accepted', final: false };
  }
  // The amplitude b − a, exactly when the bounds are rationals.
  const lo = exactValue(below);
  const hi = exactValue(above);
  const want = spec.amplitude[0] / spec.amplitude[1];
  let same: boolean;
  if (lo && hi) {
    const num = hi[0] * lo[1] - lo[0] * hi[1];
    const den = hi[1] * lo[1];
    same = num * spec.amplitude[1] === spec.amplitude[0] * den;
    if (!same && num * spec.amplitude[1] > spec.amplitude[0] * den) {
      return { kind: 'skipped', what: 'wide' };
    }
  } else {
    const w = evalNum(above, {}) - evalNum(below, {});
    same = Math.abs(w - want) <= 1e-9 * Math.max(1, want);
    if (!same && w > want) {
      return { kind: 'skipped', what: 'wide' };
    }
  }
  return { kind: 'accepted', final: same };
}

// ---------------------------------------------------------------------------
// A claim between numbers (pack B1, `line.relation_const`).

/** «a rel b», shown by one of his chains (both ways are kept). */
interface Fact {
  a: Node;
  b: Node;
  rel: Rel;
}

interface NumbersState {
  facts: Fact[];
  /** A line before that was not the claim copied. */
  worked: boolean;
}

/** The same number: written the same way, or the same rational. */
function sameNumber(a: Node, b: Node): boolean {
  if (sameForm(a, b)) {
    return true;
  }
  const qa = exactValue(a);
  const qb = exactValue(b);
  return qa !== null && qb !== null && qa[0] * qb[1] === qb[0] * qa[1];
}

/** A statement's sides as numbers (no letter but the constants), or null. */
function numberSides(st: Statement, spec: NumbersSpec): Node[] | null {
  const read = readStatement(st, opts(spec));
  if (!read) {
    return null;
  }
  const out: Node[] = [];
  const of = spec.bounded ? givenNode(spec.bounded.of) : null;
  for (const r of read) {
    if (r.kind !== 'value' || r.value.k !== 'num') {
      return null;
    }
    out.push(of ? withLetter(r.ast, of) : r.ast);
  }
  return out;
}

/**
 * A link of a numbers step. A bounded claim (src/engine/bounds.ts): an
 * inequality written with the given number holds for every value of it in
 * the given interval; any other link is read at the true values.
 */
function numbersLink(spec: NumbersSpec, a: Node, rel: Rel, b: Node): boolean | 'undetermined' {
  const bd = spec.bounded;
  if (!bd) {
    return linkHolds(a, rel, b, spec.constants ?? {});
  }
  const own = { ...spec.constants, [BOUND_LETTER]: bd.at };
  if (rel === '=' || !(hasBoundLetter(a) || hasBoundLetter(b))) {
    return linkHolds(a, rel, b, own);
  }
  let out: boolean | 'undetermined' = true;
  for (const s of bd.cases) {
    const v = linkHolds(a, rel, b, { ...own, [BOUND_LETTER]: s });
    if (v === false) {
      return false;
    }
    if (v === 'undetermined') {
      out = 'undetermined';
    }
  }
  return out;
}

const MAX_FACTS = 240;

/** The facts of a chain (every pair of its sides), both ways, then joined through equal numbers. */
function withFacts(known: readonly Fact[], sides: readonly Node[], rels: readonly Rel[]): Fact[] {
  const out = [...known];
  const add = (f: Fact) => {
    if (out.length < MAX_FACTS) {
      out.push(f, { a: f.b, b: f.a, rel: mirrored(f.rel) });
    }
  };
  for (let i = 0; i < sides.length; i++) {
    for (let j = i + 1; j < sides.length; j++) {
      const rel = composed(rels.slice(i, j));
      if (rel !== 'mixed') {
        add({ a: sides[i]!, b: sides[j]!, rel });
      }
    }
  }
  // a rel b and b rel' c give a (rel then rel') c: a few rounds, bounded.
  for (let round = 0; round < 3; round++) {
    const n = out.length;
    for (let i = 0; i < n && out.length < MAX_FACTS; i++) {
      for (let j = 0; j < n && out.length < MAX_FACTS; j++) {
        const f = out[i]!;
        const g = out[j]!;
        if (i === j || !sameNumber(f.b, g.a) || sameNumber(f.a, g.b)) {
          continue;
        }
        const rel = composed([f.rel, g.rel]);
        if (rel === 'mixed') {
          continue;
        }
        const known2 = out.some(
          h => h.rel === rel && sameNumber(h.a, f.a) && sameNumber(h.b, g.b),
        );
        if (!known2) {
          add({ a: f.a, b: g.b, rel });
        }
      }
    }
    if (out.length === n) {
      break;
    }
  }
  return out;
}

/** The claim's chain, read as the student's lines are. */
function claimSides(spec: NumbersSpec): { sides: Node[]; rels: Rel[] } {
  const parts = splitLine(spec.claim);
  const st = parts?.statements[0];
  const sides = st && parts!.statements.length === 1 ? numberSides(st, spec) : null;
  if (!st || !sides || st.rels.length === 0) {
    throw new Error(`content claim does not read: ${spec.claim}`);
  }
  return { sides, rels: [...st.rels] };
}

/** Does a fact show «a rel b» (as strong as asked)? */
function shows(facts: readonly Fact[], a: Node, rel: Rel, b: Node): boolean {
  return facts.some(
    f =>
      sameNumber(f.a, a) &&
      sameNumber(f.b, b) &&
      (rel === '='
        ? f.rel === '='
        : directionOf(f.rel) === directionOf(rel) &&
          (!isStrict(rel) || isStrict(f.rel))),
  );
}

/**
 * One link of a chain of numbers. Two numbers whose floats agree to 10⁻⁹ are
 * the same number here (3/2 − √2 = 1/(6 + 4√2), ln β = −β): «=», «≤» and «≥»
 * hold, a strict relation is too close to call. Everything else is
 * `numbersRelate`.
 */
export function linkHolds(
  a: Node,
  rel: Rel,
  b: Node,
  constants: Readonly<Record<string, number>>,
): boolean | 'undetermined' {
  const v = numbersRelate(a, rel, b, constants);
  if (v !== 'undetermined' || isStrict(rel)) {
    return v;
  }
  let va: number;
  let vb: number;
  try {
    va = evaluateReal(a, constants);
    vb = evaluateReal(b, constants);
  } catch {
    return 'undetermined';
  }
  if (!Number.isFinite(va) || !Number.isFinite(vb)) {
    return 'undetermined';
  }
  return Math.abs(va - vb) <= 1e-9 * Math.max(1, Math.abs(va), Math.abs(vb))
    ? true
    : 'undetermined';
}

function stepNumbers(
  spec: NumbersSpec,
  state: NumbersState,
  raw: string,
): { verdict: RelationVerdict; state: NumbersState } {
  const keep = (verdict: RelationVerdict) => ({ verdict, state });
  const parts = splitLine(raw);
  if (!parts || parts.links.length > 0) {
    return keep({ kind: 'unreadable' });
  }
  const claim = claimSides(spec);
  let facts = state.facts;
  let copy = true;
  let k = 0;
  for (const st of parts.statements) {
    const sides = numberSides(st, spec);
    if (!sides || st.rels.length === 0) {
      return keep({ kind: 'unreadable' });
    }
    let undetermined = false;
    for (let i = 0; i < st.rels.length; i++, k++) {
      const rel = st.rels[i]!;
      const v = numbersLink(spec, sides[i]!, rel, sides[i + 1]!);
      if (v === 'undetermined') {
        undetermined = true;
      } else if (!v) {
        return keep(
          rel === '='
            ? { kind: 'mismatch', at: k, shown: shownWith(raw, k) }
            : { kind: 'false' },
        );
      }
    }
    if (undetermined) {
      return keep({ kind: 'undetermined' });
    }
    copy &&=
      sides.length === claim.sides.length &&
      st.rels.every((r, i) => r === claim.rels[i]) &&
      sides.every((x, i) => sameForm(x, claim.sides[i]!));
    facts = withFacts(facts, sides, st.rels);
  }
  if (copy && !state.worked) {
    // The claim copied from the question, with nothing before it (D99).
    return keep({ kind: 'skipped', what: 'start' });
  }
  const next: NumbersState = { facts, worked: state.worked || !copy };
  const final = claim.rels.every((rel, i) =>
    shows(facts, claim.sides[i]!, rel, claim.sides[i + 1]!),
  );
  return { verdict: { kind: 'accepted', final }, state: next };
}

// ---------------------------------------------------------------------------

const evalNum = (n: Node, scope: Record<string, number>): number =>
  evaluateReal(n, scope);

/**
 * His line on a relation step: what it is, from his accepted lines on this
 * step (oldest first) and the spec.
 */
export function judgeRelationLine(
  spec: RelationSpec,
  accepted: readonly string[],
  raw: string,
): RelationVerdict {
  if (spec.integrals) {
    // Pack D: the question's integrals by name, put in as their values.
    const v = spec.integrals;
    const plain = { ...spec };
    delete plain.integrals;
    if (plain.kind === 'numbers') {
      plain.claim = expandIntegrals(plain.claim, v);
    }
    return judgeRelationLine(
      plain,
      accepted.map(a => expandIntegrals(a, v)),
      expandIntegrals(raw, v),
    );
  }
  if (spec.terms) {
    // Pack E: his sequence terms put in; then an ordinary relation line.
    const t = spec.terms;
    const line = expandTerms(raw, t);
    if (line === null) {
      return { kind: 'unreadable' };
    }
    const plain = { ...spec };
    delete plain.terms;
    return judgeRelationLine(
      plain,
      accepted.map(a => expandTerms(a, t) ?? a),
      line,
    );
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  if (splitLine(raw) === null) {
    return { kind: 'unreadable' };
  }
  switch (spec.kind) {
    case 'claim': {
      let state: ClaimState = {
        side: parseIn(spec.lhs, spec),
        rel: '=',
        worked: false,
      };
      for (const a of accepted) {
        const s = stepClaim(spec, state, a);
        if (s.verdict.kind === 'accepted') {
          state = s.state;
        }
      }
      return stepClaim(spec, state, raw).verdict;
    }
    case 'equiv': {
      let state: EquivState = { last: truthOfContent(spec.start, spec) };
      for (const a of accepted) {
        const s = stepEquiv(spec, state, a);
        if (s.verdict.kind === 'accepted') {
          state = s.state;
        }
      }
      return stepEquiv(spec, state, raw).verdict;
    }
    case 'signs': {
      let shown: Signs = new Map();
      for (const a of accepted) {
        const s = stepSigns(spec, shown, a);
        if (s.verdict.kind === 'accepted') {
          shown = s.shown;
        }
      }
      return stepSigns(spec, shown, raw).verdict;
    }
    case 'alpha':
      return stepAlpha(spec, raw);
    case 'numbers': {
      let state: NumbersState = { facts: [], worked: false };
      for (const a of accepted) {
        const s = stepNumbers(spec, state, a);
        if (s.verdict.kind === 'accepted') {
          state = s.state;
        }
      }
      return stepNumbers(spec, state, raw).verdict;
    }
    case 'region':
      return judgeRegionLine(spec, accepted, raw);
    case 'image':
      return judgeImageLine(spec, accepted, raw);
  }
}

/**
 * What «show me» gives at the end of the help ladder (hard rule 6), as a
 * line in the engine's syntax: the claim, the goal of the chain, the signs
 * at the bounds, the encadrement, each computed by the engine, never a
 * chain of work it does not have.
 */
export function relationReveal(spec: RelationSpec): string {
  switch (spec.kind) {
    case 'claim':
      return `${spec.lhs}${spec.rel}${spec.rhs}`;
    case 'equiv':
      return `${spec.start}${IFF}${spec.goals[0] ?? spec.start}`;
    case 'signs': {
      const root = rootOf(spec);
      const name = Object.keys(spec.names ?? {})[0];
      const [a, b] = spec.bounds ?? [String(root.a), String(root.b)];
      const at = (c: string) =>
        name
          ? `${name}(${c})`
          : `(${spec.g.replace(/(?<![A-Za-z])x(?![A-Za-z])/g, `(${c})`)})`;
      // g has the sign of g(a) before α, the other one after.
      return root.signAtA < 0 ? `${at(a)}<0<${at(b)}` : `${at(a)}>0>${at(b)}`;
    }
    case 'numbers':
      return spec.claim;
    case 'alpha': {
      const root = rootOf(spec);
      const [p, q] = spec.amplitude;
      const k = Math.floor((root.alpha * q) / p);
      const show = (n: number) => ratToDecimal([n * p, q]) ?? `${n * p}/${q}`;
      return `${show(k)}<${spec.constant ?? ALPHA}<${show(k + 1)}`;
    }
    case 'region':
      return regionReveal(spec);
    case 'image':
      return imageReveal(spec);
  }
}

/** The content's own checks (the templates' build): does a statement hold, in the spec's words? */
export const relationContent = {
  chainOf,
  truthOfContent,
  claimSides,
  intLinks,
  parseIn,
  rootOf,
  equalOn,
  exactOf: exactValue,
};

/** α written as the editor writes it (for content and tests). */
export const ALPHA_SYMBOL = ALPHA;
