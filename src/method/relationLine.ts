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
import { ratToDecimal } from '../engine/rationalFormat';
import type { Fraction } from '../engine/rational';
import {
  holdsOn,
  numbersRelate,
  rootIn,
  sameTruthSet,
  sideOfRoot,
  type Chain,
  type Interval,
  type Rel,
  type Root,
} from '../engine/relation';
import {
  ALPHA,
  IFF,
  IMPLIES,
  NE,
  composed,
  directionOf,
  isStrict,
  mirrored,
  readStatement,
  splitLine,
  substituteNames,
  type LinkSym,
  type ReadOptions,
  type SideRead,
  type Statement,
} from './lineSides';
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
] as const;
export type RelationSlip = (typeof RELATION_SLIPS)[number];

interface Common {
  /** The printed functions by name (`{ f: 'x-1+(1+ln(x))/x' }`): f(u) reads as its expression. */
  names?: Readonly<Record<string, string>>;
  /** Points near which samples are skipped. */
  exclude?: readonly number[];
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
}

export interface SignsSpec extends Common {
  kind: 'signs';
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
  g: string;
  interval: readonly [number, number];
  /** The asked amplitude b − a. */
  amplitude: Fraction;
}

export type RelationSpec = ClaimSpec | EquivSpec | SignsSpec | AlphaSpec;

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
  c.letters ? c.letters.map(l => l.name) : ['x'];

function parseIn(
  expr: string,
  c: Common & { letters?: readonly IntLetter[] },
): Node {
  const text = c.names ? substituteNames(expr, c.names) ?? expr : expr;
  const p = c.letters
    ? parseExpression(text, { variables: variablesOf(c), constants: [] })
    : parseExpression(text, { variables: ['x'] });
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

const opts = (c: Common, alpha = false): ReadOptions => ({
  variable: 'x',
  ...(c.names && { names: c.names }),
  ...(alpha && { alpha: true }),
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
  const v = holdsOn(a, '=', b, I, { ...(c.exclude && { exclude: c.exclude }) });
  return v.kind === 'sampled' ? 'yes' : v.kind === 'false' ? 'no' : 'unknown';
}

const knownWrongOf = (side: Node, spec: ClaimSpec): string | undefined =>
  spec.knownWrong.find(w => {
    const p = parseExpression(
      spec.names ? substituteNames(w.expr, spec.names) ?? w.expr : w.expr,
      { variables: ['x'] },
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
    const v = holdsOn(nodes[i - 1]!, rel, nodes[i]!, spec.on, {
      ...(spec.exclude && { exclude: spec.exclude }),
    });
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
      {
        ...(spec.exclude && { exclude: spec.exclude }),
      },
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

/** The first link of a chain of statements that does not hold, as a verdict; null when all hold. */
function checkLinks(
  chains: readonly Chain[],
  links: readonly LinkSym[],
  D: Interval,
  c: Common,
): RelationVerdict | null {
  for (let i = 0; i < links.length; i++) {
    const v = sameTruthSet(chains[i]!, chains[i + 1]!, D, {
      ...(c.exclude && { exclude: c.exclude }),
    });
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
  last: Chain;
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

function isGoal(ch: Chain, spec: EquivSpec): boolean {
  if (spec.letters && spec.isolated && isolatedLetter(ch, spec.isolated)) {
    return true;
  }
  return spec.goals.some(text => {
    const g = chainOf(text, spec);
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
  const chains: Chain[] = [];
  for (const st of parts.statements) {
    const sides = spec.letters
      ? st.sides.map(x => intSideOf(x, spec))
      : readStatement(st, opts(spec))?.map(nodeOf);
    if (!sides || sides.some(s => s === null) || st.rels.length === 0) {
      return keep({ kind: 'unreadable' });
    }
    if (composed(st.rels) === 'mixed') {
      return keep({ kind: 'skipped', what: 'mixed' });
    }
    chains.push({ sides: sides as Node[], rels: st.rels });
  }
  // His line goes on from his last statement (or the start): that junction is a ⇔ too.
  const v = spec.letters
    ? intLinks([state.last, ...chains], [IFF, ...parts.links], spec.letters)
    : checkLinks([state.last, ...chains], [IFF, ...parts.links], spec.on, spec);
  if (v) {
    return keep(v);
  }
  const last = chains[chains.length - 1]!;
  const final = !parts.links.includes(IMPLIES) && isGoal(last, spec);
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
      let state: EquivState = { last: chainOf(spec.start, spec) };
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
    case 'alpha': {
      const root = rootOf(spec);
      const [p, q] = spec.amplitude;
      const k = Math.floor((root.alpha * q) / p);
      const show = (n: number) => ratToDecimal([n * p, q]) ?? `${n * p}/${q}`;
      return `${show(k)}<${ALPHA}<${show(k + 1)}`;
    }
  }
}

/** The content's own checks (the templates' build): does a statement hold, in the spec's words? */
export const relationContent = {
  chainOf,
  intLinks,
  parseIn,
  rootOf,
  equalOn,
  exactOf: exactValue,
};

/** α written as the editor writes it (for content and tests). */
export const ALPHA_SYMBOL = ALPHA;
