/**
 * Limit lines on the board (docs/LIM_RELATION_LINES_PLAN.md 2.3, D109):
 * `lim(x→a) A = lim(x→a) B = … = value`, judged side by side.
 *
 * - A lim side at the step's point whose body equals his last body near the
 *   point (`sameNear`, from the printed function when he has none) goes on
 *   rewriting it. A lim side at another point is «Le mauvais point».
 * - A lim side whose body is not his function near the point is a part's
 *   limit (a lemma, `lim e^(−x) = 0`): judged on its own, a right line on
 *   the way, never the end. A known wrong rewriting (content) is its slip.
 * - A form side (`∞/∞`, `+∞ − ∞`, `0 × ∞`, `0/0`) after a lim side is a right
 *   step named «forme indéterminée» when it is one of the engine's forms of
 *   that body (`formsAt`); where the operation rules give the limit, writing
 *   a form is «Une forme déterminée». A value after a form: a form has no
 *   value (a note).
 * - A value side after a lim side is checked by `checkLimit` (the sign of ∞
 *   swapped is «Le signe de l'infini»; a content value slip names its own
 *   road); value sides chained by "=" must be equal in the extended reals
 *   (`0/(0 + 1) = 0`, `1/(0 + ∞) = 0`). ∞ with no sign as a value is a note.
 * - An expression side after a lim side, equal near the point, is «La
 *   limite oubliée»; so is an expression followed by its limit with no lim
 *   (`ln(x) − x + 1 = −∞`). A line of expressions only is algebra on the
 *   way (`ln(x) − x + 1 = x(ln(x)/x − 1 + 1/x)`).
 * - Two lim bodies that differ near the point but have the same limit: not
 *   a rewriting, a note (the function changed), no slip.
 *
 * When the step finishes (D99): its rewriting card ends at the first lim
 * body (of his function) whose operation rules give no forme indéterminée;
 * its value card ends on the value, and when the statement prints the value
 * (`given`) or the rules find a forme indéterminée (`needsWork`), only after
 * some work on this line or an earlier one of the step: a rewriting (a lim
 * body not in the form of the function), a right form line, a substitution
 * side (`0/(0 + 1)`). Writing the question back finishes nothing.
 *
 * Nothing here grades and nothing is generated: every limit, form and
 * equality comes from src/engine/limit.ts; where the engine cannot say, the
 * verdict is `undetermined` (another writing, never a mistake).
 */
import {
  parseExpression,
  sameForm,
  toString,
  type Node,
} from '../engine/expression';
import type { XReal } from '../engine/extendedReal';
import {
  checkLimit,
  formsAt,
  limitOf,
  needsWork,
  sameNear,
  type LimitAt,
  type LimitCheck,
  type LimitResult,
  type WrittenLimit,
} from '../engine/limit';
import * as Q from '../engine/rational';
import { judgeSequenceLimit, type SeqLimitSpec } from './sequenceLimit';
import {
  INF,
  NE,
  SUP_MINUS,
  SUP_PLUS,
  TO,
  normalizeLine,
  readSide,
  readStatement,
  splitLine,
  splitTop,
  substituteNames,
  type LimPoint,
  type ReadOptions,
  type SideRead,
} from './lineSides';

/** The slips this judge names on its own (`mut.<id>` in the analysis library). */
export const LIMIT_SLIPS = [
  'lim_dropped',
  'lim_wrong_point',
  'inf_sign',
  'not_indeterminate',
] as const;
export type LimitSlip = (typeof LIMIT_SLIPS)[number];

/** A value as content writes it: `+inf`, `-inf`, or a number expression (`0`, `1/2`, `e`). */
export type ValueText = string;

export interface LimitSpec {
  /** What is under lim, as the content writes it (the printed name allowed: `f(x)-(x-1)`). */
  body: string;
  /** The same in the engine's syntax, the printed names put in. */
  ref: string;
  /** The printed functions by name (`{ f: 'x-1+(1+ln(x))/x' }`): f(u) reads as its expression. */
  names?: Readonly<Record<string, string>>;
  /** Where x goes: a number, +∞ or −∞; a finite point on both sides, or one. */
  point: number | '+inf' | '-inf';
  /** The finite point as printed when content writes it with π or e (`π/2`, `e`); else the number. */
  pointName?: string;
  side: 'both' | 'right' | 'left';
  /** The limit, confirmed by the engine when the graph is built. */
  value: ValueText;
  /** The statement prints the value (« Montrer que … = 0 »): the value alone is a copy (D99). */
  given?: boolean;
  /** Computed when the graph is built: the operation rules give a forme indéterminée at the point. */
  needsWork: boolean;
  /** The card of this node: the rewriting, or the value. */
  stage: 'rewrite' | 'value';
  /** Rewritten forms (content, each checked equal near the point with no forme indéterminée). */
  goals: readonly string[];
  /** Known wrong rewritings (a lim body equal to one near the point is that slip). */
  knownWrong: readonly { expr: string; id: string }[];
  /** Known wrong values of the limit, by the slip they are. */
  valueSlips: readonly { value: ValueText; id: string }[];
  /** Parts whose limit he may write on the way, with their known wrong values. */
  lemmas: readonly {
    expr: string;
    slips: readonly { value: ValueText; id: string }[];
  }[];
  /** Points near which samples are skipped. */
  exclude?: readonly number[];
  /** Nodes whose accepted lines are work for this one (the value after its rewriting). */
  workFrom?: readonly string[];
  /**
   * Pack B1 (`line.param`): a parameter in the limit (`lim(x→4⁻) (mx − 8) =
   * 4m − 8`). `body`, `goals` and `value` are then as printed, with the
   * letter; `cases` are the same spec at each value of the letter, each
   * confirmed by the limit engine when the graph was built. His line is
   * judged in every case with the letter replaced by the value: right only
   * when right in all of them.
   */
  param?: {
    name: string;
    values: readonly string[];
    cases: readonly LimitSpec[];
  };
  /**
   * Pack B1 (`line.letters`): the paper's letter under lim when it is not x
   * (`lim(λ→+∞) A(λ)`, `lim(h→0)`). `body` and `goals` are then as printed,
   * in the letter; `spec` is the same limit in x, confirmed by the engine.
   * His line is read with the letter renamed x (a line that writes x is not
   * his letter's line).
   */
  letter?: { name: string; spec: LimitSpec };
  /**
   * Pack E (`line.limit_n`): a limit of a sequence as n → +∞, judged by the
   * sequence judge (src/method/sequenceLimit.ts) on the engine's terms; the
   * other fields only describe it (the reveal, the pad). Absent: off.
   */
  sequence?: SeqLimitSpec;
}

/** Words of a line that are never letters multiplied (lim, the functions). */
const WORDS = new Set([
  'lim',
  'ln',
  'log',
  'exp',
  'sqrt',
  'abs',
  'sin',
  'cos',
  'tan',
  'arctan',
  'floor',
]);

/** Each letter of a text mapped, the words before «(» (lim, sqrt, tan…) kept whole. */
function mapLetters(text: string, f: (letter: string) => string): string {
  return text.replace(
    /(lim|ln|log|exp|sqrt|abs|sin|cos|tan|arctan|floor)(?=\()|[A-Za-z\u03B1-\u03C9]/g,
    t => (WORDS.has(t) ? t : f(t)),
  );
}

/**
 * A text with the parameter's letter replaced by a value, in brackets
 * (`4m` → `4(3)`, `mx` → `(3)x`); lim and the function names are kept.
 */
export function substituteParam(text: string, name: string, value: string): string {
  return mapLetters(text, c => (c === name ? `(${value})` : c));
}

/** A text with one letter renamed (`λln(λ)` → `xln(x)`); the words are kept. */
export function renameLetter(text: string, from: string, to: string): string {
  return mapLetters(text, c => (c === from ? to : c));
}

/** Does the text use the letter outside the words (a line in λ that writes x)? */
export const usesLetter = (text: string, name: string): boolean => {
  let found = false;
  mapLetters(text, c => {
    found ||= c === name;
    return c;
  });
  return found;
};

/**
 * The verdicts of a line at each value of the parameter, as one: the same
 * verdict everywhere is that verdict; otherwise an unreadable line is
 * unreadable, then the first wrong one (right for some values only is wrong),
 * then the first other one; lines accepted everywhere end the step only when
 * they end it in every case.
 */
function oneVerdict(vs: readonly LimitVerdict[]): LimitVerdict {
  const first = vs[0]!;
  if (vs.every(v => JSON.stringify(v) === JSON.stringify(first))) {
    return first;
  }
  const by = (k: LimitVerdict['kind']) => vs.find(v => v.kind === k);
  const other = by('unreadable') ?? by('wrong') ?? vs.find(v => v.kind !== 'accepted');
  if (other) {
    return other;
  }
  const accepted = vs as readonly Extract<LimitVerdict, { kind: 'accepted' }>[];
  return { ...accepted[0]!, final: accepted.every(v => v.final) };
}

export type LimitNoteCode = 'same_limit' | 'fi_value' | 'inf_unsigned';

export type LimitVerdict =
  | { kind: 'unreadable' }
  | { kind: 'unchanged' }
  /** The engine cannot say (too few points, a slow limit): another writing, never a mistake. */
  | { kind: 'undetermined' }
  /**
   * A right line: `final` ends the step; `form` is the forme indéterminée he
   * named on the way, as he wrote it; `lemma`, a part's limit.
   */
  | { kind: 'accepted'; final: boolean; form?: string; lemma?: boolean }
  /** The value with no work shown where work is needed (D99): right, nothing finished, nothing counted. */
  | { kind: 'skipped' }
  /**
   * Neither right nor a mistake: `same_limit`, a lim body that is another
   * function with the same limit; `fi_value`, a value given to a form;
   * `inf_unsigned`, ∞ with no sign.
   */
  | { kind: 'note'; code: LimitNoteCode }
  /** An "=" of his line that does not hold: `shown` is his line with ≠ there. */
  | { kind: 'mismatch'; at: number; shown: string }
  | { kind: 'wrong'; slip?: string; why?: LimitCheck['why'] };

// ---------------------------------------------------------------------------
// The spec, read.

const squash = (s: string): string => s.replace(/\s+/g, '');

export function limitAtOf(spec: Pick<LimitSpec, 'point' | 'side'>): LimitAt {
  return typeof spec.point === 'number' && spec.side !== 'both'
    ? { point: spec.point, side: spec.side === 'right' ? '+' : '-' }
    : { point: spec.point };
}

const astCache = new Map<string, Node>();
/** A content expression in x (the printed names put in). */
function contentAst(
  expr: string,
  names: Readonly<Record<string, string>> | undefined,
): Node {
  const key = `${expr}|${JSON.stringify(names ?? {})}`;
  let a = astCache.get(key);
  if (!a) {
    const text = names ? substituteNames(expr, names) ?? expr : expr;
    const p = parseExpression(text, { variables: ['x'] });
    if (!p.ok) {
      throw new Error(`content expression does not read: ${expr}`);
    }
    a = p.ast;
    astCache.set(key, a);
  }
  return a;
}

/** A content value (`+inf`, `-inf`, `1/2`) in the reader's extended reals. */
export function valueOf(text: ValueText): XReal | null {
  if (text === '+inf' || text === '-inf') {
    return { k: 'inf', sign: text === '+inf' ? 1 : -1 };
  }
  const r = readSide(text.replace(/\+?inf/g, INF));
  return r?.kind === 'value' ? r.value : null;
}

/** A value read in the extended reals, as the limit engine checks it. */
export function writtenOf(v: XReal): WrittenLimit | null {
  if (v.k === 'inf' && v.sign !== 0) {
    return v.sign > 0 ? '+inf' : '-inf';
  }
  return v.k === 'num' ? { value: v.v, exact: v.exact } : null;
}

/** Two values equal in the extended reals (exactly when both are rationals). */
export function sameValue(a: XReal, b: XReal): boolean {
  if (a.k === 'num' && b.k === 'num') {
    if (a.exact && b.exact) {
      return Q.equals(a.exact, b.exact);
    }
    return (
      Math.abs(a.v - b.v) <= 1e-9 * Math.max(1, Math.abs(a.v), Math.abs(b.v))
    );
  }
  return a.k === 'inf' && b.k === 'inf' && a.sign === b.sign && a.sign !== 0;
}

/** The engine's limits, memoized per body and point (lines are judged again on every act). */
const limitCache = new Map<string, LimitResult>();
function limitCached(ast: Node, at: LimitAt): LimitResult {
  const key = `${toString(ast)}|${String(at.point)}|${at.side ?? ''}`;
  let r = limitCache.get(key);
  if (!r) {
    if (limitCache.size > 500) {
      limitCache.clear();
    }
    r = limitOf(ast, at);
    limitCache.set(key, r);
  }
  return r;
}

const sameLimit = (a: LimitResult, b: LimitResult): boolean => {
  if (a.kind === 'infinity' && b.kind === 'infinity') {
    return a.sign === b.sign;
  }
  if (a.kind === 'value' && b.kind === 'value') {
    if (a.exact && b.exact) {
      return Q.equals(a.exact, b.exact);
    }
    return (
      Math.abs(a.value - b.value) <=
      a.err + b.err + 1e-9 * Math.max(1, Math.abs(a.value))
    );
  }
  return false;
};

function samePoint(p: LimPoint, spec: LimitSpec): boolean {
  if (typeof spec.point !== 'number') {
    return p.at === spec.point;
  }
  return (
    typeof p.at === 'number' &&
    Math.abs(p.at - spec.point) <= 1e-12 * Math.max(1, Math.abs(spec.point)) &&
    p.side === spec.side
  );
}

const readOpts = (spec: LimitSpec): ReadOptions => ({
  variable: 'x',
  ...(spec.names && { names: spec.names }),
});

const nearOpts = (spec: LimitSpec) => ({
  ...(spec.exclude && { exclude: spec.exclude }),
});

type Same = 'yes' | 'no' | 'unknown';
function equalNear(a: Node, b: Node, spec: LimitSpec): Same {
  const r = sameNear(a, b, limitAtOf(spec), nearOpts(spec));
  return r.verdict === 'same'
    ? 'yes'
    : r.verdict === 'different'
    ? 'no'
    : 'unknown';
}

const knownWrongOf = (body: Node, spec: LimitSpec): string | undefined =>
  spec.knownWrong.find(
    w => equalNear(body, contentAst(w.expr, spec.names), spec) === 'yes',
  )?.id;

/** A side with an operation in it (`0/(0+1)`, `1/(0+∞)`): the parts' limits put in by hand. */
const isSubstitution = (s: SideRead): boolean => {
  if (s.kind !== 'value') {
    return false;
  }
  let a = s.ast;
  while (a.type === 'unary') {
    a = a.arg;
  }
  return a.type === 'binary' || a.type === 'call';
};

/** His line with "≠" at the link that does not hold (his own writing, nothing computed). */
function shownWith(raw: string, at: number): string {
  const parts = splitTop(normalizeLine(raw), ['=']);
  if (!parts) {
    return raw;
  }
  return parts.parts
    .map((p, i) =>
      i === 0 ? p.trim() : `${i - 1 === at ? ` ${NE} ` : ' = '}${p.trim()}`,
    )
    .join('');
}

// ---------------------------------------------------------------------------
// One line.

interface State {
  /** His last body of the function (a lim body or an expression), the printed one at first. */
  prev: Node;
  /** Some work shown on the step (D99). */
  worked: boolean;
}

type Subject =
  | { kind: 'lim'; body: Node; about: 'f' | 'lemma' }
  | { kind: 'expr'; ast: Node }
  | { kind: 'value'; v: XReal }
  | { kind: 'form'; body: Node | null; about: 'f' | 'lemma' | 'plain' };

interface Walk {
  verdict: LimitVerdict;
  state: State;
}

/** A wrong value of a limit: the content's slip for it, the sign of ∞, or unnamed. */
function wrongValue(
  v: XReal,
  check: LimitCheck,
  slips: readonly { value: ValueText; id: string }[],
): LimitVerdict {
  const slip = slips.find(s => {
    const sv = valueOf(s.value);
    return sv !== null && sameValue(sv, v);
  })?.id;
  if (slip) {
    return { kind: 'wrong', slip };
  }
  if (check.why === 'inf_sign') {
    return { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' };
  }
  return { kind: 'wrong', ...(check.why && { why: check.why }) };
}

/** The content's slips for a part's limit (the lemma whose body this is). */
function lemmaSlipsOf(
  body: Node,
  spec: LimitSpec,
): readonly { value: ValueText; id: string }[] {
  return (
    spec.lemmas.find(
      l => equalNear(body, contentAst(l.expr, spec.names), spec) === 'yes',
    )?.slips ?? []
  );
}

function stepLine(spec: LimitSpec, state: State, raw: string): Walk {
  const keep = (verdict: LimitVerdict): Walk => ({ verdict, state });
  const parts = splitLine(raw);
  if (!parts || parts.statements.length !== 1) {
    return keep({ kind: 'unreadable' });
  }
  const st = parts.statements[0]!;
  // A limit line uses "=" only (version 1).
  if (st.rels.some(r => r !== '=')) {
    return keep({ kind: 'unreadable' });
  }
  const sides = readStatement(st, readOpts(spec));
  if (!sides) {
    return keep({ kind: 'unreadable' });
  }
  const at = limitAtOf(spec);
  const ref = contentAst(spec.ref, spec.names);
  let prev = state.prev;
  let worked = state.worked;
  /** A lim body of his function with no forme indéterminée, on this line (the rewriting's end). */
  let rewritten = false;
  /** His function's value reached on this line, checked. */
  let reached = false;
  let lemma = false;
  let form: string | undefined;
  let cur: Subject | null = null;
  const mismatch = (i: number): Walk =>
    keep({ kind: 'mismatch', at: i, shown: shownWith(raw, i) });

  /** A lim side: its point, then its body against `against` (his function, or a part). */
  const limSide = (
    s: Extract<SideRead, { kind: 'lim' }>,
  ): LimitVerdict | null => {
    if (s.point.unsigned) {
      return { kind: 'note', code: 'inf_unsigned' };
    }
    if (!samePoint(s.point, spec)) {
      return { kind: 'wrong', slip: 'lim_wrong_point' };
    }
    return null;
  };
  /** A body of his function on this line: the rewriting goes on. */
  const onFunction = (body: Node) => {
    prev = body;
    if (!sameForm(body, ref)) {
      worked = true;
    }
  };

  for (let i = 0; i < sides.length; i++) {
    const s = sides[i]!;
    if (s.kind === 'alpha') {
      return keep({ kind: 'unreadable' });
    }
    if (cur === null) {
      // The first side says what the line is about.
      if (s.kind === 'lim') {
        const bad = limSide(s);
        if (bad) {
          return keep(bad);
        }
        const same = equalNear(s.ast, prev, spec);
        if (same === 'unknown') {
          return keep({ kind: 'undetermined' });
        }
        if (same === 'yes') {
          onFunction(s.ast);
          rewritten ||= !needsWork(s.ast, at);
          cur = { kind: 'lim', body: s.ast, about: 'f' };
        } else {
          const slip = knownWrongOf(s.ast, spec);
          if (slip) {
            return keep({ kind: 'wrong', slip });
          }
          if (sides.length === 1) {
            return keep({ kind: 'wrong' });
          }
          lemma = true;
          cur = { kind: 'lim', body: s.ast, about: 'lemma' };
        }
      } else if (s.kind === 'expr') {
        const same = equalNear(s.ast, prev, spec);
        if (same === 'unknown') {
          return keep({ kind: 'undetermined' });
        }
        if (same === 'no') {
          const slip = knownWrongOf(s.ast, spec);
          return keep(slip ? { kind: 'wrong', slip } : { kind: 'wrong' });
        }
        onFunction(s.ast);
        cur = { kind: 'expr', ast: s.ast };
      } else if (s.kind === 'value') {
        if (s.value.k === 'inf' && s.value.sign === 0) {
          return keep({ kind: 'note', code: 'inf_unsigned' });
        }
        if (s.value.k === 'undef') {
          return keep({ kind: 'wrong' });
        }
        worked ||= isSubstitution(s);
        cur = { kind: 'value', v: s.value };
      } else {
        // A form alone: the form of his function here.
        const forms = formsAt(prev, at);
        if (forms.length === 0) {
          return keep({ kind: 'wrong', slip: 'not_indeterminate' });
        }
        if (!forms.includes(s.form)) {
          return keep({ kind: 'wrong' });
        }
        worked = true;
        form = s.text;
        cur = { kind: 'form', body: prev, about: 'f' };
      }
      continue;
    }
    // A link "=" between `cur` and this side.
    const link = i - 1;
    switch (cur.kind) {
      case 'lim': {
        const about: 'f' | 'lemma' = cur.about;
        if (s.kind === 'lim') {
          const bad = limSide(s);
          if (bad) {
            return keep(bad);
          }
          const same = equalNear(s.ast, cur.body, spec);
          if (same === 'unknown') {
            return keep({ kind: 'undetermined' });
          }
          if (same === 'no') {
            if (sameLimit(limitCached(s.ast, at), limitCached(cur.body, at))) {
              return keep({ kind: 'note', code: 'same_limit' });
            }
            const slip = about === 'f' ? knownWrongOf(s.ast, spec) : undefined;
            return slip ? keep({ kind: 'wrong', slip }) : mismatch(link);
          }
          if (about === 'f') {
            onFunction(s.ast);
            rewritten ||= !needsWork(s.ast, at);
          }
          cur = { kind: 'lim', body: s.ast, about };
        } else if (s.kind === 'expr') {
          const same = equalNear(s.ast, cur.body, spec);
          if (same === 'unknown') {
            return keep({ kind: 'undetermined' });
          }
          if (same === 'yes') {
            return keep({ kind: 'wrong', slip: 'lim_dropped' });
          }
          const slip = about === 'f' ? knownWrongOf(s.ast, spec) : undefined;
          return slip ? keep({ kind: 'wrong', slip }) : mismatch(link);
        } else if (s.kind === 'form') {
          const forms = formsAt(cur.body, at);
          if (forms.length === 0) {
            return keep({ kind: 'wrong', slip: 'not_indeterminate' });
          }
          if (!forms.includes(s.form)) {
            return mismatch(link);
          }
          if (about === 'f') {
            worked = true;
          }
          form = s.text;
          cur = { kind: 'form', body: cur.body, about };
        } else {
          if (s.value.k === 'inf' && s.value.sign === 0) {
            return keep({ kind: 'note', code: 'inf_unsigned' });
          }
          const w = writtenOf(s.value);
          if (w === null) {
            return mismatch(link);
          }
          const check = checkLimit(cur.body, at, w);
          if (check.verdict === 'unknown') {
            return keep({ kind: 'undetermined' });
          }
          if (check.verdict === 'no') {
            return keep(
              wrongValue(
                s.value,
                check,
                about === 'f' ? spec.valueSlips : lemmaSlipsOf(cur.body, spec),
              ),
            );
          }
          if (about === 'f') {
            reached = true;
          }
          worked ||= about === 'f' && isSubstitution(s);
          cur = { kind: 'value', v: s.value };
        }
        break;
      }
      case 'expr': {
        if (s.kind === 'expr') {
          const same = equalNear(s.ast, cur.ast, spec);
          if (same === 'unknown') {
            return keep({ kind: 'undetermined' });
          }
          if (same === 'no') {
            const slip = knownWrongOf(s.ast, spec);
            return slip ? keep({ kind: 'wrong', slip }) : mismatch(link);
          }
          onFunction(s.ast);
          cur = { kind: 'expr', ast: s.ast };
        } else if (s.kind === 'value' || s.kind === 'form') {
          // The expression's limit written with no lim before it.
          return keep({ kind: 'wrong', slip: 'lim_dropped' });
        } else {
          return mismatch(link);
        }
        break;
      }
      case 'value': {
        if (s.kind !== 'value') {
          return mismatch(link);
        }
        if (s.value.k === 'inf' && s.value.sign === 0) {
          return keep({ kind: 'note', code: 'inf_unsigned' });
        }
        if (!sameValue(cur.v, s.value)) {
          return mismatch(link);
        }
        cur = { kind: 'value', v: s.value };
        break;
      }
      case 'form': {
        if (s.kind === 'value') {
          return keep({ kind: 'note', code: 'fi_value' });
        }
        if (s.kind !== 'lim' || cur.body === null) {
          return mismatch(link);
        }
        // `lim A = ∞/∞ = lim B`: the form noted on the way, the rewriting goes on from A.
        const bad = limSide(s);
        if (bad) {
          return keep(bad);
        }
        const same = equalNear(s.ast, cur.body, spec);
        if (same === 'unknown') {
          return keep({ kind: 'undetermined' });
        }
        if (same === 'no') {
          return mismatch(link);
        }
        const about: 'f' | 'lemma' = cur.about === 'lemma' ? 'lemma' : 'f';
        if (about === 'f') {
          onFunction(s.ast);
          rewritten ||= !needsWork(s.ast, at);
        }
        cur = { kind: 'lim', body: s.ast, about };
        break;
      }
    }
  }

  // A line of values about his function (`0/(0+1) = 0`, `-∞`): its last value is the limit.
  if (sides[0]!.kind === 'value' && cur?.kind === 'value') {
    const w = writtenOf(cur.v);
    if (w === null) {
      return keep({ kind: 'wrong' });
    }
    const check = checkLimit(ref, at, w);
    if (check.verdict === 'unknown') {
      return keep({ kind: 'undetermined' });
    }
    if (check.verdict === 'no') {
      return keep(wrongValue(cur.v, check, spec.valueSlips));
    }
    reached = true;
  }
  if (lemma) {
    // A part's limit: right, on the way; it changes nothing of his rewriting.
    return keep({ kind: 'accepted', final: false, lemma: true });
  }
  const next: State = { prev, worked };
  const needs = spec.given === true || spec.needsWork;
  if (reached && needs && !worked) {
    return keep({ kind: 'skipped' });
  }
  const final = spec.stage === 'rewrite' ? rewritten : reached;
  return {
    verdict: {
      kind: 'accepted',
      final,
      ...(form !== undefined && !final && { form }),
    },
    state: next,
  };
}

/**
 * His line on a limit step: what it is, from his accepted lines on this step
 * (oldest first), the accepted lines of the steps whose work counts for this
 * one (`spec.workFrom`: the rewriting before the value), and the spec.
 */
export function judgeLimitLine(
  spec: LimitSpec,
  accepted: readonly string[],
  raw: string,
  earlier: readonly string[] = [],
): LimitVerdict {
  if (spec.sequence) {
    return judgeSequenceLimit(spec.sequence, accepted, raw);
  }
  const last = accepted[accepted.length - 1];
  if (last !== undefined && squash(last) === squash(raw)) {
    return { kind: 'unchanged' };
  }
  if (splitLine(raw) === null) {
    return { kind: 'unreadable' };
  }
  const letter = spec.letter;
  if (letter) {
    if (usesLetter(raw, 'x')) {
      return { kind: 'unreadable' };
    }
    const inX = (t: string) => renameLetter(t, letter.name, 'x');
    return judgeLimitLine(letter.spec, accepted.map(inX), inX(raw), earlier.map(inX));
  }
  const param = spec.param;
  if (param) {
    return oneVerdict(
      param.cases.map((c, i) => {
        const at = (t: string) => substituteParam(t, param.name, param.values[i]!);
        return judgeLimitLine(c, accepted.map(at), at(raw), earlier.map(at));
      }),
    );
  }
  let state: State = {
    prev: contentAst(spec.ref, spec.names),
    worked: false,
  };
  for (const a of [...earlier, ...accepted]) {
    const s = stepLine(spec, state, a);
    if (s.verdict.kind === 'accepted') {
      state = s.state;
    }
  }
  const verdict = stepLine(spec, state, raw).verdict;
  if (verdict.kind !== 'wrong' || verdict.slip !== 'lim_wrong_point') {
    return verdict;
  }
  // The point under lim is not the question's. The wrong point's message
  // says « the calculation works »: true only when the same line at the
  // asked point is right. A slip there (lim_{x→0} φ(x) = 1: ln 0 taken as
  // 0) is the error he needs first (UX test 2026-11-24, B2).
  const fixed = atAskedPoint(raw, spec);
  if (fixed === null) {
    return verdict;
  }
  const again = stepLine(spec, state, fixed).verdict;
  return again.kind === 'wrong' ||
    again.kind === 'mismatch' ||
    again.kind === 'note'
    ? again
    : verdict;
}

/** His line with every lim head at the question's point, or null when it has none. */
function atAskedPoint(raw: string, spec: LimitSpec): string | null {
  const head = new RegExp(`lim\\(([a-z])${TO}[^)]*\\)`, 'g');
  const line = normalizeLine(raw);
  if (!head.test(line)) {
    return null;
  }
  const at = pointText(spec);
  return line.replace(head, (_m, v: string) => `lim(${v}${TO}${at})`);
}

// ---------------------------------------------------------------------------
// Content and the end of the help ladder.

/** The point of a lim head, as the editor writes it (`+∞`, `1⁺`). */
export function pointText(
  spec: Pick<LimitSpec, 'point' | 'side' | 'pointName'>,
): string {
  if (spec.point === '+inf') {
    return `+${INF}`;
  }
  if (spec.point === '-inf') {
    return `-${INF}`;
  }
  const a = spec.pointName ?? String(spec.point).replace('.', ',');
  return spec.side === 'right'
    ? `${a}${SUP_PLUS}`
    : spec.side === 'left'
    ? `${a}${SUP_MINUS}`
    : a;
}

/** A content value as a side of a line (`+∞`, `0`). */
export const valueText = (v: ValueText): string =>
  v === '+inf' ? `+${INF}` : v === '-inf' ? `-${INF}` : v;

/** The lim head of the step (`lim(x→+∞)`). */
export const limHead = (
  spec: Pick<LimitSpec, 'point' | 'side' | 'pointName'> & { letter?: { name: string } },
): string =>
  `lim(${spec.letter?.name ?? 'x'}${TO}${pointText(spec)})`;

/** A sign at depth 0: the body is a sum (or a negation) as written. */
export function isSumText(e: string): boolean {
  let depth = 0;
  for (const c of e) {
    depth += c === '(' ? 1 : c === ')' ? -1 : 0;
    if (depth === 0 && (c === '+' || c === '-' || c === '\u2212')) {
      return true;
    }
  }
  return false;
}

/** A body after its lim head: in brackets when it is a sum (`lim(x→+∞)(ln(x)-x+1)`), as on paper. */
export const wrapped = (e: string): string => (isSumText(e) ? `(${e})` : e);

/**
 * What «show me» gives at the end of the help ladder (hard rule 6), as a
 * line in the engine's syntax: the content's rewritten form (or the form
 * the engine names) for the rewriting, then the engine-confirmed value.
 * Never a chain of work the engine does not have.
 */
export function limitReveal(spec: LimitSpec): string {
  const head = limHead(spec);
  const start = `${head}${wrapped(spec.body)}`;
  const goal = spec.goals[0];
  const rewritten = goal !== undefined ? `=${head}${wrapped(goal)}` : '';
  return spec.stage === 'rewrite'
    ? `${start}${rewritten}`
    : `${start}${rewritten}=${valueText(spec.value)}`;
}

/** The content's own checks (the template's build). */
export const limitContent = {
  contentAst,
  valueOf,
  writtenOf,
  sameValue,
  equalNear,
};
