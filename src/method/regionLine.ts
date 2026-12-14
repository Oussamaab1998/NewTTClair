/**
 * A claim in two letters under an order (pack B2.4, `tpl.variation_no_derivative`,
 * docs/content/PACK_B2_PLAN.md (b) 8; B1's open `line.letters_constraint`
 * for this case): «si a ≤ b ≤ 2, alors f(a) ≤ f(b)».
 *
 * His lines are statements in the step's two letters (a and b by default),
 * the printed function applied to them (f(a), √(a + 4)): «a − 2 ≤ b − 2 ≤ 0»,
 * «(a − 2)² ≥ (b − 2)²», «f(a) − f(b) = (a − b)(a + b − 4) ≥ 0». Every link of
 * every statement must hold on the region (both letters in I, a ≤ b), sampled
 * at points of that region: a right line on the way is accepted, a false one
 * is named (the direction reversed, or false somewhere). The step is finished
 * by a statement whose first side minus its last side is ±(lhs − rhs) of the
 * claim, with the claim's direction: «f(a) ≤ f(b)» and «f(a) − f(b) ≤ 0»
 * both finish «f(a) ≤ f(b)».
 *
 * Sampled, not a proof, like every line judge of the board. Nothing here is
 * shown: the verdicts only.
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import { rng } from '../engine/expression/equivalence';
import { inInterval, type Interval, type Rel } from '../engine/relation';
import { letterRange } from './lineLetters';
import {
  composed,
  directionOf,
  isStrict,
  mirrored,
  normalizeLine,
  splitLine,
  substituteNames,
  NE,
} from './lineSides';
import type { RelationVerdict } from './relationLine';

/** The slips this judge names (`mut.<id>` in the libraries). */
export const REGION_SLIPS = ['ineq_direction', 'ineq_false_somewhere', 'strict_needed'] as const;

export interface RegionCore {
  kind: 'region';
  /** The two letters, in the order of the constraint: `["a", "b"]` is a ≤ b. */
  pair: readonly [string, string];
  /** a < b (a «strictement» monotony); absent: a ≤ b. */
  strictOrder?: boolean;
  /** Where both letters live (the interval of the monotony). */
  on: Interval;
  /** The claim: lhs rel rhs, in the two letters (names allowed: `f(a)`). */
  lhs: string;
  rel: Rel;
  rhs: string;
  /** Known wrong sides, by the slip they are. */
  knownWrong: readonly { expr: string; id: string }[];
  /** The printed functions by name, each in x (`{ f: "-2x^2+8x-6" }`). */
  names?: Readonly<Record<string, string>>;
  /** Points (of x) near which a letter is never sampled: a pole. */
  exclude?: readonly number[];
}

type Point = Readonly<Record<string, number>>;

const SAMPLES = 80;
const MIN_POINTS = 12;

/** Points of the region: both letters in I (away from `exclude`), in order. */
export function regionPoints(spec: RegionCore): Point[] {
  const [p, q] = spec.pair;
  const [lo, hi] = letterRange(spec.on);
  const next = rng(9173);
  const far = (v: number) => !(spec.exclude ?? []).some(e => Math.abs(v - e) < 1e-3);
  const out: Point[] = [];
  for (let i = 0; i < SAMPLES * 3 && out.length < SAMPLES; i++) {
    // Some points near the ends and near each other, where slips show.
    const u = next();
    const v = next();
    let a = lo + (hi - lo) * u;
    let b = i % 4 === 0 ? a + (hi - a) * v * 0.05 : lo + (hi - lo) * v;
    if (a > b) {
      [a, b] = [b, a];
    }
    if (b - a < 1e-6 || !inInterval(spec.on, a) || !inInterval(spec.on, b) || !far(a) || !far(b)) {
      continue;
    }
    out.push({ [p]: a, [q]: b });
  }
  return out;
}

/** A side read in the two letters (names put in), or null. */
export function readIn(text: string, spec: Pick<RegionCore, 'pair' | 'names'>): Node | null {
  const plain = spec.names ? substituteNames(text, spec.names, 'x') : text;
  if (plain === null) {
    return null;
  }
  const p = parseExpression(plain, { variables: [...spec.pair] });
  return p.ok ? p.ast : null;
}

const valueAt = (n: Node, pt: Point): number => {
  try {
    return evaluateReal(n, pt);
  } catch {
    return Number.NaN;
  }
};

const tol = (a: number, b: number) => 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

type Holds = 'yes' | 'no' | 'unknown';

/** Does `l rel r` hold at every point (within rounding)? */
export function holdsAt(l: Node, rel: Rel, r: Node, pts: readonly Point[]): Holds {
  let seen = 0;
  for (const pt of pts) {
    const a = valueAt(l, pt);
    const b = valueAt(r, pt);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      continue;
    }
    seen++;
    const d = a - b;
    const e = tol(a, b);
    const ok =
      rel === '='
        ? Math.abs(d) <= e
        : directionOf(rel) === 'up'
        ? d <= e
        : d >= -e;
    if (!ok) {
      return 'no';
    }
  }
  return seen >= MIN_POINTS ? 'yes' : 'unknown';
}

/** l − r equal to s at every point. */
function sameDifference(l: Node, r: Node, s: Node, pts: readonly Point[]): Holds {
  let seen = 0;
  for (const pt of pts) {
    const d = valueAt(l, pt) - valueAt(r, pt);
    const w = valueAt(s, pt);
    if (!Number.isFinite(d) || !Number.isFinite(w)) {
      continue;
    }
    seen++;
    if (Math.abs(d - w) > tol(d, w)) {
      return 'no';
    }
  }
  return seen >= MIN_POINTS ? 'yes' : 'unknown';
}

/** His line with "≠" at the at-th "=" (his own writing, nothing computed). */
function shownWith(raw: string, at: number): string {
  let k = -1;
  return normalizeLine(raw).replace(/[=]/g, m => {
    k++;
    return k === at ? NE : m;
  });
}

const squash = (s: string): string => s.replace(/\s+/g, '');

/** The claim's lhs − rhs, as one node. */
function claimDifference(spec: RegionCore): Node | null {
  const l = readIn(spec.lhs, spec);
  const r = readIn(spec.rhs, spec);
  return l && r ? { type: 'binary', op: '-', left: l, right: r } as Node : null;
}

/** The content's own check: does the claim hold on the region? */
export function regionClaimHolds(spec: RegionCore): Holds {
  const l = readIn(spec.lhs, spec);
  const r = readIn(spec.rhs, spec);
  if (!l || !r) {
    return 'no';
  }
  return holdsAt(l, spec.rel, r, regionPoints(spec));
}

export function judgeRegionLine(
  spec: RegionCore,
  accepted: readonly string[],
  raw: string,
): RelationVerdict {
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const parts = splitLine(raw);
  if (!parts) {
    return { kind: 'unreadable' };
  }
  const pts = regionPoints(spec);
  const want = claimDifference(spec);
  if (!want) {
    return { kind: 'unreadable' };
  }
  let eqIndex = 0;
  let final = false;
  let undetermined = false;
  for (const st of parts.statements) {
    if (st.rels.length === 0 || st.set) {
      return { kind: 'unreadable' };
    }
    const nodes = st.sides.map(s => readIn(s, spec));
    if (nodes.some(n => n === null)) {
      return { kind: 'unreadable' };
    }
    const ns = nodes as Node[];
    for (let i = 1; i < ns.length; i++) {
      const rel = st.rels[i - 1]!;
      const h = holdsAt(ns[i - 1]!, rel, ns[i]!, pts);
      if (h === 'unknown') {
        undetermined = true;
      } else if (h === 'no') {
        if (rel === '=') {
          const slip = knownWrongOf(ns[i]!, spec, pts);
          return slip
            ? { kind: 'wrong', slip }
            : { kind: 'mismatch', at: eqIndex, shown: shownWith(raw, eqIndex) };
        }
        const reversed = holdsAt(ns[i - 1]!, mirrored(rel), ns[i]!, pts) === 'yes';
        return { kind: 'wrong', slip: reversed ? 'ineq_direction' : 'ineq_false_somewhere' };
      }
      if (rel === '=') {
        eqIndex++;
      }
    }
    if (undetermined) {
      continue;
    }
    // Finished: first − last is ±(lhs − rhs), in the claim's direction.
    const total = composed(st.rels);
    if (total === 'mixed' || total === '=') {
      continue;
    }
    const first = ns[0]!;
    const lastSide = ns[ns.length - 1]!;
    const plus = sameDifference(first, lastSide, want, pts) === 'yes';
    const minus =
      !plus &&
      sameDifference(lastSide, first, want, pts) === 'yes';
    const shown = plus ? total : minus ? mirrored(total) : null;
    if (shown === null || directionOf(shown) !== directionOf(spec.rel)) {
      continue;
    }
    if (isStrict(spec.rel) && !isStrict(shown)) {
      return { kind: 'wrong', slip: 'strict_needed' };
    }
    final = true;
  }
  if (undetermined && !final) {
    return { kind: 'undetermined' };
  }
  return { kind: 'accepted', final };
}

function knownWrongOf(side: Node, spec: RegionCore, pts: readonly Point[]): string | undefined {
  return spec.knownWrong.find(w => {
    const n = readIn(w.expr, spec);
    return n !== null && holdsAt(side, '=', n, pts) === 'yes';
  })?.id;
}

/** «Show me» at the end of the ladder: the claim, as the engine checked it. */
export function regionReveal(spec: RegionCore): string {
  return `${spec.lhs}${spec.rel}${spec.rhs}`;
}
