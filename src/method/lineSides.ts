/**
 * The shared line reader of the limit and relation lines
 * (docs/LIM_RELATION_LINES_PLAN.md 1.2, 1.3 and step 0). A line is a list
 * of statements joined by ⇔ (or ⇒); a statement is a list of sides joined
 * by = < ≤ > ≥; a side is one of:
 * - a lim side: `lim(x→AT)` and a body in x (`AT`: a number, `+∞`, `−∞`,
 *   with `⁺` or `⁻` after a number for one side);
 * - an expression side in x;
 * - a value side with no x (a number, `e`, `ln(2)`, `+∞`, `−∞`);
 * - a form side (`∞/∞`, `+∞ − ∞`, `0 × ∞`, `0/0`);
 * - α alone, on an encadrement step.
 *
 * The safe parser stays as strict as it was: it never reads a relation,
 * `∞`, `α`, `→`, `⁺` or `lim`. This reader takes them apart first (split at
 * depth 0, every lim head is parenthesized, so a splitter never cuts one),
 * holds ∞ aside as a letter, and gives each side to the parser. So a judge
 * that does not know the new notation still answers «unreadable», never
 * «right» (lineSides.test.ts proves it on the old judges).
 *
 * A printed function's name, `f(u)`, is read as its expression with x
 * replaced by (u) (open question 1 of the plan), only where the step gives
 * the name.
 *
 * Unicode is written as escapes in this file (as √ is elsewhere).
 */
import { PLACEHOLDERS, parseExpression, type Node } from '../engine/expression';
import {
  evaluateExtended,
  type Form,
  type XReal,
} from '../engine/extendedReal';
import { OR, SET_IN, hasSetNotation } from '../engine/intervals';
import type { Fraction } from '../engine/rational';
import type { Rel } from '../engine/relation';

export const LT = '<';
export const LE = '\u2264';
export const GT = '>';
export const GE = '\u2265';
export const IFF = '\u21D4';
export const IMPLIES = '\u21D2';
export const INF = '\u221E';
export const ALPHA = '\u03B1';
export const TO = '\u2192';
export const SUP_PLUS = '\u207A';
export const SUP_MINUS = '\u207B';
/** ≠, and the marks of a link that does not hold (lineLatex draws them). */
export const NE = '\u2260';

export type LinkSym = typeof IFF | typeof IMPLIES;
export const RELATIONS: readonly Rel[] = ['=', '<', '\u2264', '>', '\u2265'];
const LINKS: readonly string[] = [IFF, IMPLIES];

/** The letters the parser reads while ∞ is held aside (never typed by the pad). */
/** ∞ held aside for the parser: a private-use name no student types (pack B2: W, X, Y may be his letters). */
const INF_LETTER = PLACEHOLDERS[31]!;

/**
 * The line in one spelling: the minus and times signs, and the ASCII
 * relations a voice reading or a pasted line may hold (`<=`, `>=`, `<=>`,
 * `=>`, `->`).
 */
export function normalizeLine(raw: string): string {
  return raw
    .replace(/\u2212/g, '-')
    .replace(/[\u00D7\u00B7]/g, '*')
    .replace(/<=>|\u27FA/g, IFF)
    .replace(/[=]>|\u27F9/g, IMPLIES)
    .replace(/->/g, TO)
    .replace(/<=|\u2A7D/g, LE)
    .replace(/>=|\u2A7E/g, GE)
    // «ou» typed or spoken between two statements (pack B1): the ∨ symbol.
    .replace(/\s+ou\s+/g, ` ${OR} `);
}

/** Does the line use the new notation (a relation, ⇔, ∞, α, lim)? */
export function hasNewNotation(raw: string): boolean {
  const s = normalizeLine(raw);
  return (
    /[<>\u2264\u2265\u21D4\u21D2\u221E\u03B1\u2192\u207A\u207B]/.test(s) ||
    /(^|[^A-Za-z])lim\s*\(/.test(s)
  );
}

/** Splits at depth 0 on any of `seps` (one character each); null when the parentheses do not pair. */
export function splitTop(
  text: string,
  seps: readonly string[],
): { parts: string[]; seps: string[] } | null {
  const parts: string[] = [];
  const found: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === '(') {
      depth++;
    } else if (c === ')') {
      depth--;
      if (depth < 0) {
        return null;
      }
    } else if (depth === 0 && seps.includes(c)) {
      parts.push(text.slice(start, i));
      found.push(c);
      start = i + 1;
    }
  }
  if (depth !== 0) {
    return null;
  }
  parts.push(text.slice(start));
  return { parts, seps: found };
}

export interface Statement {
  /** As written (trimmed). */
  text: string;
  sides: string[];
  rels: Rel[];
  /**
   * Pack B1 (`line.solution_set`): the statement in set notation, «P ou Q»,
   * «x ∈ [−3 ; 1]», «S = {−6 ; 6}». Only a step that reads sets looks at it;
   * every other judge reads `sides` as before (where set notation does not read).
   */
  set?: SetForm;
}

export type SetForm =
  | { kind: 'or'; parts: Statement[] }
  /** «x ∈ set»: the letter as written, the set's text. */
  | { kind: 'in'; letter: string; set: string }
  /** «S = set». */
  | { kind: 'eq'; set: string };

/** The set form of a statement, when it is written in set notation. */
function setFormOf(part: string): SetForm | undefined {
  if (!hasSetNotation(part)) {
    return undefined;
  }
  const ors = splitTop(part, [OR]);
  if (ors && ors.parts.length > 1) {
    const parts: Statement[] = [];
    for (const p of ors.parts) {
      const st = statementOf(p);
      if (!st) {
        return undefined;
      }
      parts.push(st);
    }
    return { kind: 'or', parts };
  }
  const t = part.trim();
  const inAt = t.indexOf(SET_IN);
  if (inAt > 0) {
    return { kind: 'in', letter: t.slice(0, inAt).trim(), set: t.slice(inAt + 1).trim() };
  }
  const eq = /^S\s*=(.+)$/.exec(t);
  return eq ? { kind: 'eq', set: eq[1]!.trim() } : undefined;
}

/** One statement: its sides and relations (null when a side is empty or a parenthesis does not pair). */
function statementOf(part: string): Statement | null {
  const s = splitTop(part, RELATIONS);
  const set = setFormOf(part);
  if (!s) {
    return set ? { text: part.trim(), sides: [part.trim()], rels: [], set } : null;
  }
  const sides = s.parts.map(x => x.trim());
  if (sides.some(x => x === '')) {
    return set ? { text: part.trim(), sides: [part.trim()], rels: [], set } : null;
  }
  return {
    text: part.trim(),
    sides,
    rels: s.seps as Rel[],
    ...(set && { set }),
  };
}

export interface LineParts {
  statements: Statement[];
  links: LinkSym[];
}

/**
 * The statements of a line and the relations of each, or null when a side
 * is empty or the parentheses do not pair (nothing to read).
 */
export function splitLine(raw: string): LineParts | null {
  const top = splitTop(normalizeLine(raw), LINKS);
  if (!top) {
    return null;
  }
  const statements: Statement[] = [];
  for (const part of top.parts) {
    const st = statementOf(part);
    if (!st) {
      return null;
    }
    statements.push(st);
  }
  return { statements, links: top.seps as LinkSym[] };
}

// ---------------------------------------------------------------------------
// Sides.

export interface LimPoint {
  /** A finite point, or an infinite one. */
  at: number | '+inf' | '-inf';
  /** The finite point as a rational, when it is one. */
  exact: Fraction | null;
  side: 'both' | 'right' | 'left';
  /** ∞ written with no sign (read as +∞; the note asks which). */
  unsigned?: true;
  /** As written after the arrow. */
  text: string;
}

export type SideRead =
  | {
      kind: 'lim';
      /** The letter after `lim(` (x; later n for sequences). */
      variable: string;
      point: LimPoint;
      /** The body as written, and read (the printed names put in). */
      body: string;
      ast: Node;
    }
  /** In the line's variable. */
  | { kind: 'expr'; text: string; ast: Node }
  /** No variable: a number or ±∞ (`undef`: no value, `1/0`). */
  | { kind: 'value'; text: string; ast: Node; value: XReal }
  /** An indeterminate form (`∞/∞`). */
  | { kind: 'form'; text: string; ast: Node; form: Form }
  /** α alone (an encadrement step). */
  | { kind: 'alpha'; text: string };

export interface ReadOptions {
  /** The line's variable (default x). */
  variable?: string;
  /**
   * The printed functions by name, in the engine's syntax (`{ f:
   * 'x-1+(1+ln(x))/x' }`): `f(u)` is read as that expression with x
   * replaced by (u). Absent: a name does not read.
   */
  names?: Readonly<Record<string, string>>;
  /** α may be written alone as a side (an encadrement step). */
  alpha?: boolean;
  /**
   * The encadrement's letter when it is not α (pack B1: β, Pack 0 item 0.7):
   * with `alpha`, that letter alone is the side.
   */
  alphaName?: string;
  /**
   * The exercise's constants by letter (pack B1, `line.relation_const`): a
   * side that uses them and no variable is a value, read with them.
   */
  constants?: Readonly<Record<string, number>>;
}

/** The Greek letters a line may hold (parse.ts GREEK_LETTERS), as one class. */
const GREEK = /[\u03B1-\u03C9]/;

const squash = (s: string): string => s.replace(/\s+/g, '');

/** Index of the ")" closing the "(" at `open`, or -1. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    depth += s[i] === '(' ? 1 : s[i] === ')' ? -1 : 0;
    if (depth === 0) {
      return i;
    }
  }
  return -1;
}

/** `expr` with the variable replaced by (u), as the student writes f(u). */
export const substituted = (
  expr: string,
  variable: string,
  u: string,
): string =>
  expr.replace(
    new RegExp(`(?<![A-Za-z])${variable}(?![A-Za-z])`, 'g'),
    `(${u})`,
  );

/**
 * Every `f(u)` of a printed name read as its expression (inside out: f(f(x))
 * too); null when a name's parentheses do not close.
 */
export function substituteNames(
  text: string,
  names: Readonly<Record<string, string>>,
  variable = 'x',
): string | null {
  let out = '';
  let i = 0;
  while (i < text.length) {
    const name = Object.keys(names).find(
      n =>
        text.startsWith(`${n}(`, i) &&
        (i === 0 || !/[A-Za-z\u0370-\u03FF]/.test(text[i - 1]!)),
    );
    if (name === undefined) {
      out += text[i];
      i++;
      continue;
    }
    const open = i + name.length;
    const close = closing(text, open);
    if (close < 0) {
      return null;
    }
    const inner = substituteNames(text.slice(open + 1, close), names, variable);
    if (inner === null || inner.trim() === '') {
      return null;
    }
    out += `(${substituted(names[name]!, variable, inner)})`;
    i = close + 1;
  }
  return out;
}

const INF_SCOPE = { [INF_LETTER]: { k: 'inf', sign: 0 } as XReal };

/** A side with no lim: an expression in x, a value or a form, or null. */
function readPlain(text: string, opts: ReadOptions): SideRead | null {
  const variable = opts.variable ?? 'x';
  const capitals = (text.match(/[A-Z]/g) ?? []).filter(
    c => c !== variable && !Object.hasOwn(opts.constants ?? {}, c),
  );
  if (capitals.length > 0 || text.includes(TO)) {
    // A capital the step does not declare (pack B2: X, Y on a step in X);
    // an arrow outside a lim head.
    return null;
  }
  // A printed name's expression is in x, whatever the line's letter (pack B1).
  const named = opts.names ? substituteNames(text, opts.names, 'x') : text;
  if (named === null) {
    return null;
  }
  const held = named.split(INF).join(INF_LETTER);
  const constants = opts.constants ?? {};
  const p = parseExpression(held, {
    variables: [variable, INF_LETTER, ...Object.keys(constants)],
  });
  if (!p.ok) {
    return null;
  }
  const usesX = p.variables.includes(variable);
  const usesInf = p.variables.includes(INF_LETTER);
  if (usesX) {
    return usesInf ? null : { kind: 'expr', text, ast: p.ast };
  }
  const scope: Record<string, XReal> = usesInf ? { ...INF_SCOPE } : {};
  for (const [k, v] of Object.entries(constants)) {
    scope[k] = { k: 'num', v, exact: null };
  }
  const value = evaluateExtended(p.ast, scope);
  return value.k === 'form'
    ? { kind: 'form', text, ast: p.ast, form: value.form }
    : { kind: 'value', text, ast: p.ast, value };
}

/** The point after the arrow of a lim head (`+∞`, `−∞`, `1`, `0⁺`, `1⁻`). */
function readPoint(text: string): LimPoint | null {
  let at = text.trim();
  let side: LimPoint['side'] = 'both';
  if (at.endsWith(SUP_PLUS) || at.endsWith(SUP_MINUS)) {
    side = at.endsWith(SUP_PLUS) ? 'right' : 'left';
    at = at.slice(0, -1);
  }
  if (at === '' || at.includes(SUP_PLUS) || at.includes(SUP_MINUS)) {
    return null;
  }
  const v = readPlain(at, { variable: 'x' });
  if (v?.kind !== 'value') {
    return null;
  }
  if (v.value.k === 'inf') {
    if (side !== 'both') {
      return null;
    }
    return {
      at: v.value.sign < 0 ? '-inf' : '+inf',
      exact: null,
      side,
      ...(v.value.sign === 0 && { unsigned: true as const }),
      text: text.trim(),
    };
  }
  if (v.value.k !== 'num') {
    return null;
  }
  return { at: v.value.v, exact: v.value.exact, side, text: text.trim() };
}

/** One side of a statement, or null when it does not read. */
export function readSide(
  text: string,
  opts: ReadOptions = {},
): SideRead | null {
  const t = text.trim();
  if (t === '') {
    return null;
  }
  const alphaName = opts.alphaName ?? ALPHA;
  const isConstant = Object.hasOwn(opts.constants ?? {}, squash(t));
  if (!isConstant && (squash(t) === alphaName || squash(t) === ALPHA)) {
    return opts.alpha && squash(t) === alphaName ? { kind: 'alpha', text: t } : null;
  }
  if (t.includes(alphaName) && !Object.hasOwn(opts.constants ?? {}, alphaName)) {
    return null;
  }
  if (
    GREEK.test(t) &&
    [...t].some(
      c =>
        GREEK.test(c) &&
        c !== '\u03C0' &&
        c !== opts.variable &&
        !Object.hasOwn(opts.constants ?? {}, c) &&
        !Object.hasOwn(opts.names ?? {}, c),
    )
  ) {
    // A Greek letter the step does not name: nothing to read (never «right»).
    return null;
  }
  const lim = /^lim\s*\(/.exec(t);
  if (lim) {
    const open = lim[0].length - 1;
    const close = closing(t, open);
    if (close < 0) {
      return null;
    }
    const head = /^\s*([a-z])\s*\u2192(.*)$/.exec(t.slice(open + 1, close));
    const variable = opts.variable ?? 'x';
    if (!head || head[1] !== variable) {
      return null;
    }
    const point = readPoint(head[2]!);
    const body = t.slice(close + 1).trim();
    if (!point || body === '') {
      return null;
    }
    const b = readPlain(body, opts);
    if (!b || (b.kind !== 'expr' && b.kind !== 'value')) {
      return null;
    }
    return { kind: 'lim', variable, point, body, ast: b.ast };
  }
  // «lim» anywhere else (`2 lim f(x)`): not a readable side (lim_not_at_start).
  if (/lim/.test(t)) {
    return null;
  }
  return readPlain(t, opts);
}

/** A statement's sides, read; null when one does not read. */
export function readStatement(
  s: Statement,
  opts: ReadOptions = {},
): SideRead[] | null {
  const out: SideRead[] = [];
  for (const side of s.sides) {
    const r = readSide(side, opts);
    if (!r) {
      return null;
    }
    out.push(r);
  }
  return out;
}

/** The direction of a relation: up (< ≤), down (> ≥) or none (=). */
export const directionOf = (rel: Rel): 'up' | 'down' | 'none' =>
  rel === '<' || rel === '\u2264'
    ? 'up'
    : rel === '>' || rel === '\u2265'
    ? 'down'
    : 'none';

export const isStrict = (rel: Rel): boolean => rel === '<' || rel === '>';

/** The same relation read from the other side (a < b is b > a). */
export const mirrored = (rel: Rel): Rel =>
  rel === '<'
    ? '>'
    : rel === '>'
    ? '<'
    : rel === '\u2264'
    ? '\u2265'
    : rel === '\u2265'
    ? '\u2264'
    : '=';

/**
 * The relation a chain of links shows between its first and last sides
 * (`≥ = >` shows `>`), or 'mixed' when its directions do not agree
 * (`a < b > c` shows nothing).
 */
export function composed(rels: readonly Rel[]): Rel | 'mixed' {
  let dir: 'up' | 'down' | 'none' = 'none';
  let strict = false;
  for (const r of rels) {
    const d = directionOf(r);
    if (d !== 'none') {
      if (dir !== 'none' && dir !== d) {
        return 'mixed';
      }
      dir = d;
    }
    strict ||= isStrict(r);
  }
  return dir === 'none'
    ? '='
    : dir === 'up'
    ? strict
      ? '<'
      : '\u2264'
    : strict
    ? '>'
    : '\u2265';
}
