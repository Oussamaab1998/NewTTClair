/**
 * A written line is a chain of sides separated by "=": `336 ÷ 6 = 56`
 * (docs/METHOD_LESSON_PLAN.md section 8.1). Every side goes through the safe
 * parser (no `eval`, no letters, no powers: the pad has no such keys) and is
 * evaluated EXACTLY (rationals; a value past the safe integers is "not a
 * number", never a float). The counting keys' notation, C(n,k) (the worksheet
 * writes `C((10),(3))`), A(n,k) and n!, is read as the product a student
 * writes for it (`expandCounting`), so `C(10,3) = 120` keeps the factors of
 * `10*9*8/(3*2*1)` (fix list B5). Nothing here grades a line: it only says
 * what the line is and whether its sides agree.
 */
import { arithLatex, isArithLine } from './arithLatex';
import { toRational } from '../engine/analysis';
import { isVectorLine, vectorLineLatex } from '../engine/vectors';
import { isPsLine, psLooseLatex } from '../engine/scalarProduct';
import { isRepLine, repLooseLatex } from '../engine/repere';
import { exactValue } from '../engine/exactValue';
import {
  GREEK_LETTERS,
  PLACEHOLDERS,
  evaluateExact,
  evaluateReal,
  parseExpression,
  toLatex,
  type Node,
} from '../engine/expression';
import {
  expandCounting,
  rewriteCounting,
} from '../engine/expression/counting';
import { isTableLine, tableLatex } from '../engine/signTable';
import { splitLabels } from './exprLine';
import { isCapital } from './lineLetters';
import {
  ALPHA,
  INF,
  SUP_MINUS,
  SUP_PLUS,
  hasNewNotation,
  normalizeLine,
} from './lineSides';
import type { Fraction } from '../engine/rational';
import { sameRat } from '../engine/rationalFormat';

/** Same limit as the lines editor (`LINE_MAX` in the lesson reducer). */
export const LINE_MAX = 200;

export type ChainFailure = 'empty' | 'syntax' | 'too_long' | 'not_a_number';

export interface Side {
  raw: string;
  ast: Node;
  value: Fraction;
}

export type ChainResult =
  | { kind: 'unreadable'; reason: ChainFailure; side?: number }
  /** One side that is a plain number (`120`, `0,5`, `-3`). */
  | { kind: 'bare'; side: Side; value: Fraction }
  /** One side with an operator and no "=" yet (`8+3`, `10×9×8÷(3×2×1)`). */
  | { kind: 'unfinished'; side: Side; value: Fraction }
  /** Two or more sides. `value` is the last side's. `mismatchAt` is the first i with side i != side i+1. */
  | {
      kind: 'chain';
      sides: Side[];
      equal: boolean;
      value: Fraction;
      mismatchAt?: number;
    };

const unreadable = (reason: ChainFailure, side?: number): ChainResult =>
  side === undefined
    ? { kind: 'unreadable', reason }
    : { kind: 'unreadable', reason, side };

const isPlainNumber = (n: Node): boolean =>
  n.type === 'num' || (n.type === 'unary' && n.arg.type === 'num');

/**
 * A lone `a/b` of two numbers whose value is NOT a whole number (`7/2`,
 * `1/128`) is a result in fraction form, not a computation waiting for its
 * "=": it is read as a value. `720/6` (a whole quotient) stays unfinished.
 */
/** `a/b` of two written numbers, or its opposite (`-1/10`, an expectation). */
const isWrittenFraction = (n: Node): boolean => {
  const inner = n.type === 'unary' && n.op === '-' ? n.arg : n;
  if (inner.type !== 'binary' || inner.op !== '/') {
    return false;
  }
  const left =
    inner.left.type === 'unary' && inner.left.op === '-'
      ? inner.left.arg
      : inner.left;
  return left.type === 'num' && inner.right.type === 'num';
};

const isFractionResult = (s: Side): boolean =>
  isWrittenFraction(s.ast) && s.value[1] !== 1;

/**
 * A side that is only a value, with no calculation in it: a number, a signed
 * number, or `a/b` of two written numbers (`1/4`, `3/12`, `-1/10`).
 */
export const isLiteralValue = (n: Node): boolean =>
  isPlainNumber(n) || isWrittenFraction(n);

/** C(…), A(…) or a "!": the counting keys' notation. */
const COUNTING = /[CA]\s*\(|!/;

/**
 * A side with ln or e read as a real (an analysis question's value line,
 * `ln(1)-1+1`, `(1^2-ln(1))/1^2`): exact where the identities of
 * src/engine/exactValue.ts reach (e⁰ = 1, ln 1 = 0, ln e = 1), else its
 * float when it lies within rounding (10⁻¹¹, relative) of a fraction with a
 * small denominator (`e^(ln(3))` is 3); anything else (e, ln 2) is not a
 * number of the line, as before.
 */
function realValue(ast: Node): Fraction | null {
  const exact = exactValue(ast);
  if (exact) {
    return exact;
  }
  let v: number;
  try {
    v = evaluateReal(ast);
  } catch {
    return null;
  }
  return Number.isFinite(v)
    ? toRational(v, { maxDen: 1000, tol: 1e-11 * Math.max(1, Math.abs(v)) })
    : null;
}

function parseSide(
  raw: string,
  index: number,
  reals = false,
): Side | ChainResult {
  let text = raw;
  if (COUNTING.test(raw)) {
    const n = expandCounting(raw);
    if (!n.ok) {
      return unreadable(
        n.reason === 'too_large' ? 'not_a_number' : 'syntax',
        index,
      );
    }
    text = n.text;
  }
  const p = parseExpression(text, {
    variables: [],
    // e and π read as reals on an analysis value line (f(π/6) = 2 cos 0).
    constants: reals ? ['e', 'pi'] : [],
  });
  if (!p.ok) {
    return unreadable(
      p.error.code === 'too_long' ? 'too_long' : 'syntax',
      index,
    );
  }
  const value = evaluateExact(p.ast) ?? (reals ? realValue(p.ast) : null);
  if (value === null) {
    return unreadable('not_a_number', index);
  }
  return { raw: raw.trim(), ast: p.ast, value };
}

/** A name with its point: `f(-1)`, `f'(0)`, `g′(π/6)`, `f(0,5)`. */
const NAMED_AT = /^\s*([A-Za-z]+(?:'|′)*)\s*\(((?:[^()]|\([^()]*\))*)\)\s*/;

const primes = (name: string): string => name.replace(/′/g, "'");

/** A label's point as a real (`-1`, `0,5`, `π/6`), or null. */
function pointValue(text: string): number | null {
  const p = parseExpression(
    text.replace(/,/g, '.').replace(/π/g, 'pi').trim(),
    { variables: [], constants: ['e', 'pi'] },
  );
  if (!p.ok) {
    return null;
  }
  try {
    const v = evaluateReal(p.ast);
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

/**
 * His line without a leading name that is the step's own (`f(-1) = 1` on the
 * step labelled `f(-1)`): the same function, primes included, at the same
 * point, written any way (`f(0.5)`, `f(1/2)` for `f(0,5)`). Any other name is
 * left in place, so the line reads as before (owner, 2026-12-17: students
 * write `f(-3) = -6`, `f'(0) = -3`; these lines read nothing before).
 */
export function withoutOwnLabel(
  raw: string,
  labels: readonly (string | undefined)[],
): string {
  const m = NAMED_AT.exec(raw);
  if (!m || raw.charAt(m[0].length) !== '=') {
    return raw;
  }
  const at = pointValue(m[2] ?? '');
  const own = labels.some(label => {
    const l = label === undefined ? null : NAMED_AT.exec(label);
    if (
      !l ||
      l[0].length !== label!.length ||
      primes(l[1]!) !== primes(m[1]!)
    ) {
      return false;
    }
    const want = pointValue(l[2] ?? '');
    return (
      at !== null &&
      want !== null &&
      Math.abs(at - want) <= 1e-12 * Math.max(1, Math.abs(want))
    );
  });
  return own ? raw.slice(m[0].length + 1) : raw;
}

/**
 * Parses and evaluates a whole line. Never throws. Powers are refused (the
 * pad has no such key) unless `allowPow` (a line typed as free text, AI tutor)
 * or `reals` (an analysis question's value line: e, ln and powers, read as
 * reals by `realValue`; owner, 2026-11-23).
 */
export function evalChain(
  raw: string,
  opts: { allowPow?: boolean; reals?: boolean } = {},
): ChainResult {
  if (raw.trim() === '') {
    return unreadable('empty');
  }
  if (raw.length > LINE_MAX) {
    return unreadable('too_long');
  }
  const reals = opts.reals === true;
  if (opts.allowPow !== true && !reals && raw.includes('^')) {
    return unreadable('syntax');
  }
  const parts = raw.split('=');
  const sides: Side[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    if (part.trim() === '') {
      return unreadable('syntax', i);
    }
    const s = parseSide(part, i, reals);
    if ('kind' in s) {
      return s;
    }
    sides.push(s);
  }
  if (sides.length === 1) {
    const side = sides[0]!;
    return isPlainNumber(side.ast) || isFractionResult(side)
      ? { kind: 'bare', side, value: side.value }
      : { kind: 'unfinished', side, value: side.value };
  }
  let mismatchAt: number | undefined;
  for (let i = 0; i + 1 < sides.length; i++) {
    if (!sameRat(sides[i]!.value, sides[i + 1]!.value)) {
      mismatchAt = i;
      break;
    }
  }
  const last = sides[sides.length - 1]!;
  return {
    kind: 'chain',
    sides,
    equal: mismatchAt === undefined,
    value: last.value,
    ...(mismatchAt !== undefined && { mismatchAt }),
  };
}

/**
 * The student's own line with "≠" where two sides disagree. It repeats only
 * what he typed: a side's value may be the expected one, so none is computed
 * for display (plan 4.4, rule 2).
 */
export function mismatchLine(raw: string, mismatchAt: number): string {
  const parts = raw.split('=').map(p => p.trim());
  return parts
    .map((p, i) =>
      i === 0 ? p : `${i - 1 === mismatchAt ? ' ≠ ' : ' = '}${p}`,
    )
    .join('');
}

/**
 * The one-letter names a side may hold (pack B1): lowercase letters but e
 * and i, and the Greek letters the parser reads (never π). The function
 * names (ln, sqrt) still win: the parser reads the longest name first.
 */
function lettersIn(text: string): string[] {
  const found = text.match(/[a-df-hj-z]|[\u03B1-\u03BF\u03C1-\u03C9]/g) ?? [];
  // Pack B2 (`line.capital_letters`): the capitals a step may declare (X, Y,
  // L), never before «(» (a printed name) and never the readers' own (S, I, C).
  const capitals = (text.match(/[A-Z](?!\s*\()/g) ?? []).filter(isCapital);
  const small = [...new Set(found)].filter(
    c => /^[a-z]$/.test(c) || (GREEK_LETTERS as readonly string[]).includes(c),
  );
  return [...small, ...new Set(capitals)];
}

/**
 * Names the parser reads as variables while a C( ), an A( ) or a "!" is
 * held aside: private-use characters no student types (pack B2: X, Y, Z
 * may be his own letters).
 */
const HELD = PLACEHOLDERS.slice(0, 12);
/** The held names, to put back after the LaTeX is made. */
const HELD_CHAR = /[\uE000-\uE01F]/g;

/** The Tunisian writing: C_{n}^{p}, A_{n}^{p}, n!. */
const countingTex = (kind: 'C' | 'A' | '!', a: number, b: number): string =>
  kind === '!' ? `${a}!` : `${kind}_{${a}}^{${b}}`;

/** One side as LaTeX; its counting notation stays notation (never its value). */
function sideLatex(part: string): string {
  const plain = parseExpression(part, { variables: [], constants: [] });
  if (plain.ok) {
    return toLatex(plain.ast);
  }
  // A line with a letter (f(−x), a formula in n, k or m): x, n, k, m and e are read.
  if (/[xnekm]/.test(part) && !/[CA]\s*\(/.test(part)) {
    const lettered = parseExpression(part, { variables: ['x', 'n', 'k', 'm'] });
    if (lettered.ok) {
      return toLatex(lettered.ast);
    }
  }
  // Pack B1: a line in the paper's letters (a, b, t, λ) or on constants (α, φ).
  if (!/[CA]\s*\(/.test(part)) {
    const own = lettersIn(part);
    if (own.length > 0) {
      const lettered = parseExpression(part, { variables: own });
      if (lettered.ok) {
        return toLatex(lettered.ast);
      }
    }
  }
  if (!COUNTING.test(part)) {
    return part.trim();
  }
  const held = new Map<string, string>();
  const r = rewriteCounting(part, (kind, a, b) => {
    const name = HELD[held.size];
    if (name === undefined) {
      throw new Error('too many counting terms');
    }
    held.set(name, countingTex(kind, a, b));
    return name;
  });
  if (!r.ok) {
    return part.trim();
  }
  const p = parseExpression(r.text, {
    variables: [...held.keys(), 'n', 'x', 'k', 'm'],
    constants: [],
  });
  if (!p.ok) {
    return part.trim();
  }
  return toLatex(p.ast).replace(HELD_CHAR, c => held.get(c) ?? c);
}

/** The relations and links of a line, as LaTeX (≠ marks an "=" that does not hold). */
const REL_TEX: Readonly<Record<string, string>> = {
  '=': '=',
  '<': '<',
  '>': '>',
  '\u2264': '\\leq',
  '\u2265': '\\geq',
  '\u2260': '\\neq',
  '\u21D4': '\\Leftrightarrow',
  '\u21D2': '\\Rightarrow',
};
/** A printed function's name before its parentheses (f(x), g(1,2)): never x, n, e, t. */
const NAME = /^[fghuv\u03C6\u03C8]$/;
const NAME_HELD = PLACEHOLDERS.slice(12, 22);
/** ∞ and α held aside on a relation side (never W and Y: pack B2 capitals). */
const INF_HELD = PLACEHOLDERS[30]!;
const ALPHA_HELD = PLACEHOLDERS[31]!;

/**
 * The body after a lim head: his brackets around the whole body are kept
 * (`lim(x→+∞)(ln(x)-x+1)` is « lim (ln x − x + 1) », as on paper; the
 * parser alone would drop them).
 */
function limBodyLatex(body: string): string {
  const b = body.trim();
  if (b.startsWith('(')) {
    let depth = 0;
    for (let k = 0; k < b.length; k++) {
      depth += b[k] === '(' ? 1 : b[k] === ')' ? -1 : 0;
      if (depth === 0) {
        if (k === b.length - 1) {
          return `\\left(${relationSideLatex(b.slice(1, -1))}\\right)`;
        }
        break;
      }
    }
  }
  return relationSideLatex(b);
}

/** One side of a relation line as LaTeX: ∞, α and the printed names held aside for the parser. */
function relationSideLatex(side: string): string {
  const t = side.trim();
  if (/^lim\s*\(/.test(t)) {
    const open = t.indexOf('(');
    let close = -1;
    for (let k = open, depth = 0; k < t.length; k++) {
      depth += t[k] === '(' ? 1 : t[k] === ')' ? -1 : 0;
      if (depth === 0) {
        close = k;
        break;
      }
    }
    const head = /^\s*([a-z])\s*\u2192(.*)$/.exec(t.slice(open + 1, Math.max(close, open)));
    if (close > 0 && head) {
      const point = head[2]!.trim();
      const one = point.endsWith(SUP_PLUS) ? '^{+}' : point.endsWith(SUP_MINUS) ? '^{-}' : '';
      const at = relationSideLatex(one ? point.slice(0, -1) : point);
      return `\\lim_{${head[1]} \\to ${at}${one}} ${limBodyLatex(t.slice(close + 1))}`;
    }
  }
  const held = new Map<string, string>();
  let text = '';
  for (let i = 0; i < t.length; i++) {
    const c = t[i]!;
    const prev = i > 0 ? t[i - 1]! : '';
    if (NAME.test(c) && t[i + 1] === '(' && !/[A-Za-z]/.test(prev)) {
      let depth = 0;
      let close = -1;
      for (let k = i + 1; k < t.length; k++) {
        depth += t[k] === '(' ? 1 : t[k] === ')' ? -1 : 0;
        if (depth === 0) {
          close = k;
          break;
        }
      }
      const name = NAME_HELD[held.size];
      if (close < 0 || name === undefined) {
        return t;
      }
      held.set(name, `${c}(${relationSideLatex(t.slice(i + 2, close))})`);
      text += name;
      i = close;
    } else {
      text += c;
    }
  }
  text = text.split(INF).join(INF_HELD).split(ALPHA).join(ALPHA_HELD);
  const p = parseExpression(text, {
    variables: [
      ...new Set(['x', 'n', 'k', 'm', ...lettersIn(text)]),
      INF_HELD,
      ALPHA_HELD,
      ...held.keys(),
    ],
  });
  if (!p.ok) {
    return t;
  }
  return toLatex(p.ast)
    .split(INF_HELD)
    .join('\\infty ')
    .split(ALPHA_HELD)
    .join('\\alpha ')
    .replace(HELD_CHAR, c => held.get(c) ?? c)
    .trim();
}

/** A line with relations, ⇔, lim, ∞ or α (docs/LIM_RELATION_LINES_PLAN.md), side by side. */
function relationLatex(raw: string): string {
  const s = normalizeLine(raw);
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i]!;
    depth += c === '(' ? 1 : c === ')' ? -1 : 0;
    const tex = REL_TEX[c];
    if (depth === 0 && tex !== undefined) {
      out.push(relationSideLatex(s.slice(start, i)), tex);
      start = i + 1;
    }
  }
  out.push(relationSideLatex(s.slice(start)));
  return out.join(' ');
}

/** LaTeX of what he typed, side by side with "=": his own writing, never recomputed. */
export function lineLatex(raw: string): string {
  // A table built on TableBuilder (pack B2): drawn as the table.
  if (isTableLine(raw)) {
    return tableLatex(raw) ?? raw.trim();
  }
  // A repère line (pack V2): the components as a column, K(1 ; 0), det.
  if (isRepLine(raw)) {
    const rep = repLooseLatex(raw);
    if (rep !== null) {
      return rep;
    }
  }
  // A scalar-product line (pack V4): →AB · →AC, ‖u‖, cos⁻¹, as on paper.
  if (isPsLine(raw)) {
    const ps = psLooseLatex(raw);
    if (ps !== null) {
      return ps;
    }
  }
  // A whole-number line (pack K): ≡ … [7], ∣, PGCD(a ; b), a ∧ b, sets.
  if (isArithLine(raw)) {
    const ar = arithLatex(raw);
    if (ar !== null) {
      return ar;
    }
  }
  // A vector line (pack V1): →AB drawn with its arrow.
  if (isVectorLine(raw)) {
    return vectorLineLatex(raw);
  }
  if (hasNewNotation(raw)) {
    try {
      return relationLatex(raw);
    } catch {
      return raw.trim();
    }
  }
  // A leading label keeps its own "=" (`P(Y=1) = ...`).
  const { labels, body } = splitLabels(raw);
  return [...labels, ...body.split('=')]
    .map(part => {
      // A set as he wrote it (`{(2;-1)}`, packs B1 and B2): the parser does
      // not read it; its braces are drawn, not taken as a LaTeX group.
      if (/[{}]/.test(part)) {
        return part.trim().replace(/[{}]/g, c => `\\${c}`);
      }
      try {
        return sideLatex(part);
      } catch {
        return part.trim();
      }
    })
    .join(' = ');
}
