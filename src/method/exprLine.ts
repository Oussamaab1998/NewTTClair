/**
 * Lines with a letter on the board (plan, phase 2): f(−x) rewritten down to
 * f(x), a derivative down to a « Montrer que » form, P(Y = 1) as a formula
 * in n. A line may be a chain (`a = b = c`) and may start with its label
 * (`f(-x) =`, `f'(x) =`, `P(Y=1) =`). Each side must equal the side before
 * it; the first side must equal his last accepted line on this step, or the
 * quantity the step asks (`ref`) when he has none. The step is finished when
 * the last side is written in one of the goal's forms (a name such as
 * `f(x)` counts as its form), or, for a formula in n, as soon as a correct
 * formula is written. When he knows the goal before writing (a parity, a
 * « Montrer que »), the goal must come after a calculation, as on the exam
 * copy: written alone it is a copy of the question and finishes nothing.
 *
 * Nothing is evaluated by the language: x is compared by numeric samples
 * (`checkEquivalence`, the old lesson's lines checker), n exactly at the
 * whole numbers 2 to 12, or on the grid of its whole-number letters (n, k,
 * m: src/method/intLetters.ts; the counting notation read with numbers, as the
 * AI's formula check does). Nothing here grades: it says what the line is.
 */
import {
  checkEquivalence,
  type EquivalenceOptions,
  locateDifference,
  missingParentheses,
  parseExpression,
  sameForm,
  type Difference,
  type Node,
} from '../engine/expression';
import { normalizeCounting } from '../engine/expression/counting';
import { differByConstant } from '../engine/primitive';
import type { Fraction } from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';
import { inInterval, type Interval } from '../engine/relation';
import { substituteNames } from './lineSides';
import {
  expandTerms,
  innerSpec,
  judgeWithTerms,
  type TermSpec,
} from './sequenceTerms';
import { judgeWithIntegrals, plainIntegralSpec, expandIntegrals } from './integralLine';
import { geoEqualsRef, judgeGeoValueLine, type GeoFigureArg } from './geoLine';
import { judgePsLine, psEqualsRef } from './psLine';
import { judgeRepLine, repEqualsRef } from './repLine';
import { judgeSpaceLine, spaceEqualsRef, type SpaceLineArg } from './spaceLine';
import { judgeStatsLine, statsEqualsRef, type StatsLineArg } from './statsLine';
import { arithEqualsRef, judgeArithLine, type ArithLineArg } from './arithLine';
import {
  constantNames,
  letterRange,
  type ConstantCases,
  type LineLetter,
} from './lineLetters';
import {
  DEFAULT_LETTERS,
  gridOf,
  readIntSide,
  type IntLetter,
  type IntPoint,
} from './intLetters';

export interface ExprSpec {
  /** x: a real variable, compared by samples; n: whole-number letters, compared exactly. */
  variable: 'x' | 'n';
  /**
   * 'n' only: the whole-number letters of the line and their bounds (D126,
   * src/method/intLetters.ts): `[{ name: 'n', min: 1 }, { name: 'k', min: 0,
   * max: 'n' }]` for P(X = k) in n and k. Absent: n alone, from 2 to 12.
   */
  letters?: readonly IntLetter[];
  /** What the step asks, written in the variable (f(−x), f′(x), P(Y = 1)): his first line equals it. */
  ref: string;
  /**
   * Written forms that finish the step. 'n': any right formula does (see
   * `finalWithout`), unless goals are given: then the last side must be
   * written as one of them (« Montrer que P(Y = k) = 8 (1/9)^k »; spaces and
   * × do not count).
   */
  goals: readonly string[];
  /**
   * 'n' only: a right side finishes the step only when none of these is in
   * it (« simplifier (n + 2)!/n! »: `['!', '/']`, so the question written
   * back is a step, not the end). Absent: any right formula finishes.
   */
  finalWithout?: readonly string[];
  /** Names that stand for the goal at the end of a chain (`f(x)`). */
  goalNames?: readonly string[];
  /** Known wrong lines, by the slip they are (`mut.<id>` in the library). */
  knownWrong: readonly { expr: string; id: string }[];
  /** Points near which samples are skipped. */
  exclude?: readonly number[];
  /**
   * 'x' only: the interval where the line must hold («pour x ≥ 0, x|x| − 6x
   * = x² − 6x», Pack 0): samples are drawn there and nowhere else. Absent:
   * every sample of [−10, 10] counts, as before.
   */
  on?: Interval;
  /**
   * 'x' only: an exact value with no x (pack A, `line.exact_real`: 2 − 2 ln 2,
   * 4√3, 27π). Each side is read with no letter and compared at a tighter
   * tolerance (10⁻¹², relative); his pad is the calculator with √, π, e,
   * powers and ln (graph.ts `notationOf`). Absent: a line in x.
   */
  exact?: boolean;
  /**
   * 'x' only (pack B2-line, `tpl.numbers`): sides too large for a float
   * (a²⁰²⁶ × b²⁰²⁵) are compared on a log scale (src/engine/logScale.ts).
   * Absent: off.
   */
  logScale?: boolean;
  /**
   * 'x' only (pack B1, `line.letters` and `line.param`): the line's letters
   * as the paper writes them (`[{ name: 'a' }, { name: 'b' }]`, x and a
   * parameter m, a whole s), each sampled on its own interval or whole
   * values. Absent: x alone, as before. Empty: no letter (constants only).
   */
  vars?: readonly LineLetter[];
  /**
   * The printed functions by name (`{ f: 'x^2/(x^2+1)' }`): `f(a) − f(b)`
   * reads as the expression with x replaced (pack B1).
   */
  names?: Readonly<Record<string, string>>;
  /**
   * 'x' only: the exercise's constants by letter, one record per case (pack
   * B1, `line.relation_const`: α the zero of g, a and b known by their sum
   * and product). A side holds only when it holds in every case.
   */
  constants?: ConstantCases;
  /**
   * He knows the goal before he writes (f(x) for a parity, the « Montrer
   * que » form of a derivative): a line that reaches it finishes the step
   * only with the calculation before it, on an earlier line or earlier in
   * the chain, and with the goal written in its form (not only its name).
   */
  given?: boolean;
  /**
   * 'x' only (pack C, `tpl.primitive`): the step asks for A primitive. His
   * first line on the step is compared to `ref` up to a constant (the
   * difference takes one value at every sample of the moving letter, the
   * first of `vars` or x: src/engine/primitive.ts `differByConstant`); a
   * constant letter he may write (k) is one of `vars`. The sides of one
   * line, and a line after an accepted one, must still be equal. Every
   * accepted line finishes the step: any primitive answers it. Absent: off.
   */
  upToConstant?: boolean;
  /**
   * Pack E (`line.sequence`): the step's sequence terms (`u(n)`, `u(n+1)`,
   * `v(n)`, `u(0)`) and how they read (src/method/sequenceTerms.ts). `ref`,
   * `goals` and `knownWrong` are then written with the terms; his line is
   * judged with them put in. Absent: off.
   */
  terms?: TermSpec;
  /**
   * Pack D (`line.integral`): the question's integrals by name (`{ K:
   * 'pi/2-1' }`, single capitals I J K L), put in as their values before his
   * line, and the spec's own texts, are read (src/method/integralLine.ts).
   * Absent: off.
   */
  integrals?: Readonly<Record<string, string>>;
  /**
   * Pack G1 (`tpl.geo_values`, `tpl.areas`): a value line about a figure.
   * `ref` names the asked quantity with point names (`BD`, `ang(BAC)`,
   * `aire(ABC)`); each side is read with the point-name reader and each « = »
   * must hold in every position of the figure (src/method/geoLine.ts).
   * Absent: off.
   */
  geo?: GeoFigureArg;
  /**
   * Pack I (`tpl.space`): a line about a solid or a 3-D repère (vectors,
   * coordinates, ·, ∧, a plane, a sphere, a parametric line), judged on the
   * solid's model (src/method/spaceLine.ts). Absent: off.
   */
  space?: SpaceLineArg;
  /**
   * Pack L (`tpl.stats_two`): a statistics point «G(3,5 ; 58/3)» or a fitted
   * line «y = 3,03x + 8,73», judged against the engine's values
   * (src/method/statsLine.ts). Absent: off.
   */
  stats?: StatsLineArg;
  /** Pack L: a statistics value step; its `knownWrong` ids are named slips (methodMutations.stats). */
  statsSlips?: true;
  /**
   * Pack K (`tpl.integers_basic`, `tpl.residues`, `tpl.euclid_bezout`): a
   * whole-number line, a division, Euclid's ladder, a congruence chain, a
   * set of residues or of solutions (src/method/arithLine.ts). Absent: off.
   */
  arith?: ArithLineArg;
}

export type ExprVerdict =
  | { kind: 'unreadable' }
  /** The same line as his last one: not a new step. */
  | { kind: 'unchanged' }
  /** No sample could compare it (all undefined): ask for another writing. */
  | { kind: 'undetermined' }
  | { kind: 'accepted'; final: boolean; jumped: boolean }
  /**
   * A given goal reached with no calculation shown (`spec.given`): `start`,
   * the goal is all he wrote (copied from the question); `simplify`, the
   * start then the goal's name, with no simplified form between them. Right,
   * but nothing is finished and nothing counts against him.
   */
  | { kind: 'skipped'; what: 'start' | 'simplify' }
  /** Two sides of his own line that differ (`at`: the first "=" that does not hold). */
  | { kind: 'mismatch'; at: number }
  | {
      kind: 'wrong';
      slip?: string;
      where?: Difference['where'];
      parentheses?: 'numerator' | 'denominator';
    };

const LABEL = /^\s*([A-Za-z][A-Za-z']*)\s*\((?:[^()]|\([^()]*\))*\)\s*=/;

/**
 * Functions a side may start with: `sqrt(x² + 5) = …` is a calculation, not
 * a name like `f(x) =` (batch report, 3s-se-asymptotes-ex2, 2026-11-29).
 */
const FUNCTIONS = new Set([
  'sqrt',
  'ln',
  'log',
  'exp',
  'abs',
  'sin',
  'cos',
  'tan',
  // Pack G1: an angle and an area of a figure are values, not labels.
  'ang',
  'aire',
]);

/**
 * The leading labels of a line (`f(-x)`, `P(Y=1)`) and what follows them.
 * `letters`: the line's own letters, never a label (`a(a + b) = …` is a
 * product in a, pack B1).
 */
export function splitLabels(
  raw: string,
  letters: readonly string[] = [],
): { labels: string[]; body: string } {
  const labels: string[] = [];
  let body = raw;
  for (let m = LABEL.exec(body); m; m = LABEL.exec(body)) {
    if (FUNCTIONS.has((m[1] ?? '').toLowerCase())) break;
    if (letters.includes(m[1] ?? '')) break;
    labels.push(m[0].replace(/[=]\s*$/, '').trim());
    body = body.slice(m[0].length);
  }
  return { labels, body };
}

/** A leading `y =`, `T : y =`, `(T) : y =` or `(D): y =`. */
const EQUATION_OF = /^\s*(?:\(?[A-Za-z][A-Za-z0-9_']*\)?\s*:\s*)?y\s*=/;

/** His line without its leading labels (`f(-x) =`, `P(Y=1) =`), split at its "=". */
export function exprSides(raw: string, letters: readonly string[] = []): string[] {
  const { body } = splitLabels(
    raw.replace(/[×·]/g, '*').replace(/\u2212/g, '-'),
    letters,
  );
  // `y = …` (or `T : y = …`) on a line where y is not a letter: the equation
  // of a line or a tangent, written whole (owner, 2026-12-17: `y = -3x + 3`
  // read nothing before; the paper's skeleton prints «T : y =»).
  const plain = letters.includes('y') ? body : body.replace(EQUATION_OF, '');
  return plain.split('=').map(x => x.trim());
}

const squash = (s: string): string => s.replace(/\s+/g, '');

// ---------------------------------------------------------------------------
// Reading a side.

interface Side {
  text: string;
  /** x: the parsed expression; n: values at the points of the whole-number grid. */
  ast?: Node;
  values?: (Fraction | null)[];
}

/** C(…), A(…) or a "!": the counting keys' notation. */
const COUNTING = /[CA]\s*\(|!/;

const lettersOf = (spec: ExprSpec): readonly IntLetter[] =>
  spec.letters ?? DEFAULT_LETTERS;

/** The letters sampled on an 'x' line: its `vars`, or x (none on an exact line). */
const sampledOf = (spec: ExprSpec): string[] =>
  spec.exact === true ? [] : spec.vars ? spec.vars.map(l => l.name) : ['x'];

/** Every letter an 'x' line may be written with: its sampled letters and its constants. */
export const exprLetters = (spec: ExprSpec): string[] =>
  spec.variable === 'n'
    ? lettersOf(spec).map(l => l.name)
    : [...sampledOf(spec), ...constantNames(spec.constants)];

/** An 'x' side as the parser reads it: the printed names put in. */
function parseX(text: string, spec: ExprSpec) {
  const named = spec.names ? substituteNames(text, spec.names) ?? text : text;
  return parseExpression(named, { variables: exprLetters(spec) });
}

/** The grid of a spec, built once per letters. */
const GRIDS = new Map<string, IntPoint[]>();
function gridFor(spec: ExprSpec): IntPoint[] {
  const letters = lettersOf(spec);
  const key = JSON.stringify(letters);
  let g = GRIDS.get(key);
  if (!g) {
    g = gridOf(letters);
    GRIDS.set(key, g);
  }
  return g;
}

function readSide(text: string, spec: ExprSpec): Side | null {
  if (text === '') {
    return null;
  }
  if (spec.variable === 'x') {
    // C(4,1)x^3 × 2 (a binomial expansion written with the C key): the
    // notation becomes its whole number first; such a side read nothing before.
    let plain = text;
    if (COUNTING.test(text)) {
      const c = normalizeCounting(text);
      if (!c.ok) {
        return null;
      }
      plain = c.text;
    }
    const p = parseX(plain, spec);
    return p.ok ? { text, ast: p.ast } : null;
  }
  // Only the question's whole-number letters (and C / A starting counting
  // notation), read exactly at the points of the grid.
  const read = readIntSide(text, lettersOf(spec), gridFor(spec));
  return read ? { text, values: read.values.map(v => v.exact) } : null;
}

/**
 * Where the random samples of an interval are drawn: the interval itself
 * when it is bounded, else 20 units from its finite end ([−10, 10] for ℝ).
 */
export function sampleRange(I: Interval): readonly [number, number] {
  const lo = Number.isFinite(I.from) ? I.from : Number.isFinite(I.to) ? I.to - 20 : -10;
  const hi = Number.isFinite(I.to) ? I.to : lo + 20;
  return [lo, hi];
}

const options = (spec: ExprSpec): EquivalenceOptions => {
  const exclude = spec.exclude ?? [];
  const on = spec.on;
  const vars = spec.vars;
  const constants = spec.constants;
  // A constant found by bisection (α) is exact to the floats, not beyond.
  const relTol =
    constants && constants.length > 0 ? 1e-10 : spec.exact === true ? 1e-12 : undefined;
  if (vars && spec.exact !== true) {
    // Each letter on its own interval (pack B1); `exclude` applies to all.
    const own = new Map(vars.map(l => [l.name, l]));
    const ranges: Record<string, readonly [number, number]> = {};
    const whole: Record<string, readonly [number, number]> = {};
    for (const l of vars) {
      if (l.on) {
        ranges[l.name] = letterRange(l.on);
      }
      if (l.whole) {
        whole[l.name] = [l.whole.min, l.whole.max];
      }
    }
    return {
      variables: vars.map(l => l.name),
      skip: (scope: Record<string, number>) =>
        Object.entries(scope).some(([k, v]) => {
          const l = own.get(k);
          return (
            (l?.whole === undefined && exclude.some(e => Math.abs(v - e) < 1e-3)) ||
            (l?.on !== undefined && !inInterval(l.on, v))
          );
        }),
      ...(on !== undefined && { range: sampleRange(on) }),
      ranges,
      whole,
      ...(constants && constants.length > 0 && { cases: constants }),
      ...(relTol !== undefined && { relTol }),
    };
  }
  return {
    variables: sampledOf(spec),
    skip: (scope: Record<string, number>) =>
      Object.values(scope).some(
        v =>
          exclude.some(e => Math.abs(v - e) < 1e-3) ||
          (on !== undefined && !inInterval(on, v)),
      ),
    ...(on !== undefined && { range: sampleRange(on) }),
    ...(constants && constants.length > 0 && { cases: constants }),
    // Two exact values: equal to the floats' own error, not a sample's.
    ...(relTol !== undefined && { relTol }),
  };
};

type Same = 'yes' | 'no' | 'unknown';

/** Equal up to an additive constant in the moving letter (a primitive, `upToConstant`). */
function sameUpToConstant(a: Side, b: Side, spec: ExprSpec): Same {
  const o = options(spec);
  const vars = o.variables ?? ['x'];
  const moving = vars[0] ?? 'x';
  const others: Record<string, readonly [number, number]> = {};
  for (const v of vars.slice(1)) {
    others[v] = o.ranges?.[v] ?? [-6, 6];
  }
  const r = differByConstant(a.ast!, b.ast!, {
    variable: moving,
    range: o.ranges?.[moving] ?? o.range ?? [-10, 10],
    others,
    ...(o.cases && { cases: o.cases }),
    ...(o.skip && { skip: o.skip }),
  });
  return r.verdict;
}

function same(a: Side, b: Side, spec: ExprSpec, loose = false): Same {
  if (loose && spec.upToConstant === true && spec.variable === 'x') {
    return sameUpToConstant(a, b, spec);
  }
  if (spec.variable === 'x') {
    const o = options(spec);
    const r = checkEquivalence(
      a.ast!,
      b.ast!,
      spec.logScale === true ? { ...o, logScale: true } : o,
    );
    return r.verdict === 'equivalent'
      ? 'yes'
      : r.verdict === 'different'
      ? 'no'
      : 'unknown';
  }
  let compared = 0;
  for (let i = 0; i < a.values!.length; i++) {
    const x = a.values![i];
    const y = b.values![i];
    if (x === null || x === undefined || y === null || y === undefined) {
      continue;
    }
    if (!sameRat(x, y)) {
      return 'no';
    }
    compared++;
  }
  return compared >= 5 ? 'yes' : 'unknown';
}

const isName = (text: string, spec: ExprSpec): boolean =>
  (spec.goalNames ?? []).some(g => squash(g) === squash(text));

/** A writing without spaces and × (`8*(1/9)^k` is `8(1/9)^k`). */
const bare = (s: string): string => s.replace(/[\s*×·]/g, '');

function isGoalForm(side: Side, spec: ExprSpec): boolean {
  if (spec.variable === 'n') {
    if (spec.goals.length > 0) {
      return spec.goals.some(g => bare(g) === bare(side.text));
    }
    return !(spec.finalWithout ?? []).some(t => side.text.includes(t));
  }
  return spec.goals.some(g => {
    const p = parseX(g, spec);
    return p.ok && sameForm(side.ast!, p.ast);
  });
}

// ---------------------------------------------------------------------------

/** The last side of an accepted line: where the next line starts. */
function lastSideOf(raw: string, spec: ExprSpec): Side | null {
  const sides = exprSides(raw, exprLetters(spec)).filter(s => !isName(s, spec));
  const last = sides[sides.length - 1];
  return last === undefined ? null : readSide(last, spec);
}

export function judgeExprLine(
  spec: ExprSpec,
  accepted: readonly string[],
  raw: string,
): ExprVerdict {
  if (spec.arith) {
    // Pack K: a whole-number line (arithLine.ts).
    return judgeArithLine(spec, accepted, raw);
  }
  if (spec.stats) {
    // Pack L: a statistics point or fitted line (statsLine.ts).
    return judgeStatsLine(spec, accepted, raw);
  }
  if (spec.space) {
    // Pack I: a space line (spaceLine.ts).
    return judgeSpaceLine(spec, accepted, raw);
  }
  if (spec.geo?.rep) {
    // Pack V2: a repère line, coordinates or an equation (repLine.ts).
    return judgeRepLine(spec, accepted, raw);
  }
  if (spec.geo?.ps) {
    // Pack V4: a scalar-product line on the figure (psLine.ts).
    return judgePsLine(spec, accepted, raw);
  }
  if (spec.geo) {
    // Pack G1: a value line about a figure, judged on its positions.
    return judgeGeoValueLine(spec, accepted, raw);
  }
  if (spec.integrals) {
    // Pack D: the question's integrals by name, put in as their values.
    return judgeWithIntegrals(spec, accepted, raw, judgeExprLine);
  }
  if (spec.terms) {
    // Pack E: a line with sequence terms, read with them put in.
    return judgeWithTerms(spec, accepted, raw, judgeExprLine);
  }
  const texts = exprSides(raw, exprLetters(spec));
  if (texts.length === 0 || texts.some(t => t === '')) {
    return { kind: 'unreadable' };
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  const prev =
    (last !== undefined ? lastSideOf(last, spec) : null) ??
    readSide(spec.ref, spec);
  if (!prev) {
    throw new Error(`content expression does not read: ${spec.ref}`);
  }
  // A name at the end of the chain (`= f(x)`) is the goal written by name.
  const named = texts.length > 1 && isName(texts[texts.length - 1]!, spec);
  const written = named ? texts.slice(0, -1) : texts;
  const sides: Side[] = [];
  for (const t of written) {
    const sd = readSide(t, spec);
    if (!sd) {
      return { kind: 'unreadable' };
    }
    sides.push(sd);
  }
  let undetermined = false;
  for (let i = 0; i < sides.length; i++) {
    const before = i === 0 ? prev : sides[i - 1]!;
    // A primitive (pack C): his first side against the question, up to a constant.
    const r = same(sides[i]!, before, spec, i === 0 && accepted.length === 0);
    if (r === 'unknown') {
      undetermined = true;
      continue;
    }
    if (r === 'no') {
      if (i > 0) {
        return { kind: 'mismatch', at: i - 1 };
      }
      return wrongLine(sides[0]!, prev, spec, accepted);
    }
  }
  if (undetermined) {
    return { kind: 'undetermined' };
  }
  if (named) {
    // The name stands for the goal: the side before it must be the goal.
    const goal = readSide(spec.goals[0] ?? spec.ref, spec);
    if (goal && same(sides[sides.length - 1]!, goal, spec) === 'no') {
      return { kind: 'mismatch', at: sides.length - 1 };
    }
  }
  // Any accepted primitive answers « Déterminer une primitive » (pack C).
  const reached =
    spec.upToConstant === true || isGoalForm(sides[sides.length - 1]!, spec);
  const final = named || reached;
  if (final && spec.given) {
    // The goal is known: its name right after the start is no calculation,
    // and the goal alone is a copy, unless a form on the way came first.
    if (!reached) {
      return { kind: 'skipped', what: 'simplify' };
    }
    const worked =
      accepted.length > 0 ||
      sides.slice(0, -1).some(sd => !isGoalForm(sd, spec));
    if (!worked) {
      return { kind: 'skipped', what: 'start' };
    }
  }
  return {
    kind: 'accepted',
    final,
    jumped: final && accepted.length === 0 && sides.length === 1 && !named,
  };
}

function wrongLine(
  line: Side,
  prev: Side,
  spec: ExprSpec,
  accepted: readonly string[],
): ExprVerdict {
  const slip = spec.knownWrong.find(w => {
    const k = readSide(w.expr, spec);
    return k !== null && same(line, k, spec, true) === 'yes';
  })?.id;
  if (spec.variable === 'n') {
    return { kind: 'wrong', ...(slip && { slip }) };
  }
  const opts = options(spec);
  const parens = missingParentheses(line.ast!, prev.ast!, opts);
  // Localized against the closest written form: his earlier lines, the
  // question, the goal (all equal); the first one-part difference wins.
  const refs = [
    ...[...accepted].reverse().flatMap(a => {
      const s = lastSideOf(a, spec);
      return s?.ast ? [s.ast] : [];
    }),
    prev.ast!,
    ...spec.goals.flatMap(g => {
      const p = parseX(g, spec);
      return p.ok ? [p.ast] : [];
    }),
  ];
  const diffs = refs.map(r => locateDifference(line.ast!, r, opts));
  const diff =
    diffs.find(d => d.where === 'numerator' || d.where === 'denominator') ??
    diffs[0];
  return {
    kind: 'wrong',
    ...(slip && { slip }),
    ...(diff && { where: diff.where }),
    ...(parens && { parentheses: parens }),
  };
}

/** Does a written expression equal the spec's question at every sample (content checks)? */
export function equalsRef(spec: ExprSpec, expr: string): boolean {
  if (spec.arith) {
    return arithEqualsRef(spec, expr);
  }
  if (spec.stats) {
    return statsEqualsRef(spec, expr);
  }
  if (spec.space) {
    return spaceEqualsRef(spec, expr);
  }
  if (spec.geo?.rep) {
    return repEqualsRef(spec, expr);
  }
  if (spec.geo?.ps) {
    return psEqualsRef(spec, expr);
  }
  if (spec.geo) {
    return geoEqualsRef(spec, expr);
  }
  if (spec.integrals) {
    return equalsRef(plainIntegralSpec(spec), expandIntegrals(expr, spec.integrals));
  }
  if (spec.terms) {
    const t = spec.terms;
    const e = expandTerms(expr, t);
    return e !== null && equalsRef(innerSpec(spec, t), e);
  }
  const a = readSide(expr, spec);
  const b = readSide(spec.ref, spec);
  return a !== null && b !== null && same(a, b, spec, true) === 'yes';
}
