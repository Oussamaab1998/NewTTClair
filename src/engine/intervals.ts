/**
 * Solution sets as the Tunisian books write them (pack B1, `line.solution_set`,
 * docs/content/B1_PACK_PLAN.md section 3): `{−6 ; 0 ; 6}`, `[−3 ; 1]`,
 * `]−∞ ; −3] ∪ [0 ; +∞[`, `∅`, `ℝ`, `ℝ \ {−1 ; 1}`. Intervals and lists use
 * «;» (the comma is the decimal comma).
 *
 * A set is read into a statement «x ∈ S» the truth-set engine
 * (`sameTruthSet`, relation.ts) already judges: a disjunction of chains in
 * the line's letter, one per interval or point (`−3 ≤ x ≤ 1`, `x = 6`,
 * `x ≤ −3`). ∅ is a chain true nowhere (0 = 1), ℝ one true everywhere (0 = 0).
 * Nothing here decides a truth: it only rewrites notation.
 *
 * The ends are numbers read by the caller (`readNumber`: the exercise's
 * constants and printed values allowed, never the letter). An end that does
 * not read, a bracket that does not close, an unknown symbol: null (the line
 * does not read). Unicode symbols are written as escapes in this file.
 */
import { evaluateReal, type Node } from './expression';
import type { Chain, Rel } from './relation';

export const SET_EMPTY = '∅';
export const SET_REALS = 'ℝ';
export const SET_UNION = '∪';
export const SET_IN = '∈';
export const SET_MINUS = '\\';
/** «ou» between statements: one character in the editor, shown «ou». */
export const OR = '∨';

/** A disjunction: true where one of its chains is true. */
export interface AnyOf {
  any: readonly Chain[];
}

/** What a ⇔ chain links: one statement, or «P ou Q ou …». */
export type Truth = Chain | AnyOf;

export const isAnyOf = (t: Truth): t is AnyOf => 'any' in t;

/** The chains of a statement (one, or the parts of «ou»). */
export const partsOf = (t: Truth): readonly Chain[] => (isAnyOf(t) ? t.any : [t]);

const num = (v: number): Node => ({ type: 'num', value: v, text: String(v) });

/** A chain true nowhere (∅) or everywhere (ℝ), with no letter. */
export const NOWHERE: Chain = { sides: [num(0), num(1)], rels: ['='] };
export const EVERYWHERE: Chain = { sides: [num(0), num(0)], rels: ['='] };

/** An end of an interval: a number, or ±∞. */
type End = { inf: -1 | 1 } | { node: Node };

/** Splits on `sep` at depth 0 of ( ) and { } (brackets of intervals never nest). */
function splitFlat(text: string, sep: string): string[] | null {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === '(' || c === '{') {
      depth++;
    } else if (c === ')' || c === '}') {
      depth--;
      if (depth < 0) {
        return null;
      }
    } else if (depth === 0 && c === sep) {
      out.push(text.slice(start, i));
      start = i + 1;
    }
  }
  if (depth !== 0) {
    return null;
  }
  out.push(text.slice(start));
  return out.map(s => s.trim());
}

function endOf(text: string, readNumber: (t: string) => Node | null): End | null {
  const t = text.replace(/\s+/g, '');
  if (t === '+∞' || t === '∞') {
    return { inf: 1 };
  }
  if (t === '-∞' || t === '−∞') {
    return { inf: -1 };
  }
  if (t === '' || t.includes('∞')) {
    return null;
  }
  const node = readNumber(t);
  return node ? { node } : null;
}

function listOf(inner: string, readNumber: (t: string) => Node | null): Node[] | null {
  if (inner.trim() === '') {
    return [];
  }
  const items = splitFlat(inner, ';');
  if (!items || items.some(s => s === '')) {
    return null;
  }
  const out: Node[] = [];
  for (const s of items) {
    const n = readNumber(s);
    if (!n) {
      return null;
    }
    out.push(n);
  }
  return out;
}

/** One piece of a union: ∅, ℝ, {a ; b}, or an interval. */
function pieceOf(
  text: string,
  letter: Node,
  readNumber: (t: string) => Node | null,
): Chain[] | null {
  const t = text.trim();
  if (t === SET_EMPTY) {
    return [NOWHERE];
  }
  if (t === SET_REALS) {
    return [EVERYWHERE];
  }
  if (t.startsWith('{') && t.endsWith('}')) {
    const items = listOf(t.slice(1, -1), readNumber);
    if (!items) {
      return null;
    }
    return items.length === 0
      ? [NOWHERE]
      : items.map(n => ({ sides: [letter, n], rels: ['='] as Rel[] }));
  }
  const open = t[0];
  const close = t[t.length - 1];
  if ((open !== '[' && open !== ']') || (close !== '[' && close !== ']') || t.length < 3) {
    return null;
  }
  const ends = splitFlat(t.slice(1, -1), ';');
  if (!ends || ends.length !== 2) {
    return null;
  }
  const a = endOf(ends[0]!, readNumber);
  const b = endOf(ends[1]!, readNumber);
  if (!a || !b) {
    return null;
  }
  // ]−∞ and +∞[ only; [−∞ or a +∞ on the left is not an interval.
  if (('inf' in a && (a.inf !== -1 || open !== ']')) || ('inf' in b && (b.inf !== 1 || close !== '['))) {
    return null;
  }
  const lowRel: Rel = open === '[' ? '≤' : '<';
  const highRel: Rel = close === ']' ? '≤' : '<';
  if ('inf' in a && 'inf' in b) {
    return [EVERYWHERE];
  }
  if ('inf' in a) {
    return [{ sides: [letter, (b as { node: Node }).node], rels: [highRel] }];
  }
  if ('inf' in b) {
    return [{ sides: [a.node, letter], rels: [lowRel] }];
  }
  return [{ sides: [a.node, letter, b.node], rels: [lowRel, highRel] }];
}

/** The points of `ℝ \ {…}`, sorted by value (null when one has no value). */
function sortedPoints(points: readonly Node[]): Node[] | null {
  const valued: [number, Node][] = [];
  for (const p of points) {
    let v: number;
    try {
      v = evaluateReal(p);
    } catch {
      return null;
    }
    if (!Number.isFinite(v)) {
      return null;
    }
    valued.push([v, p]);
  }
  return valued.sort((x, y) => x[0] - y[0]).map(([, p]) => p);
}

/**
 * A set in the letter (the node of the letter, `{ type: 'var' }`) as the
 * chains it is the union of; null when it does not read. `readNumber` reads
 * one end (null: not a number of this step). Numbers with constants are
 * read by the caller, so `ℝ \ {…}` needs ends with a value of their own.
 */
export function readSet(
  text: string,
  letter: Node,
  readNumber: (t: string) => Node | null,
): Chain[] | null {
  const t = text.trim();
  if (t === '') {
    return null;
  }
  const minus = t.indexOf(SET_MINUS);
  if (minus >= 0) {
    if (t.slice(0, minus).trim() !== SET_REALS) {
      return null;
    }
    const rest = t.slice(minus + 1).trim();
    if (!rest.startsWith('{') || !rest.endsWith('}')) {
      return null;
    }
    const items = listOf(rest.slice(1, -1), readNumber);
    const pts = items && sortedPoints(items);
    if (!pts) {
      return null;
    }
    if (pts.length === 0) {
      return [EVERYWHERE];
    }
    const out: Chain[] = [{ sides: [letter, pts[0]!], rels: ['<'] }];
    for (let i = 1; i < pts.length; i++) {
      out.push({ sides: [pts[i - 1]!, letter, pts[i]!], rels: ['<', '<'] });
    }
    out.push({ sides: [pts[pts.length - 1]!, letter], rels: ['<'] });
    return out;
  }
  const pieces = splitFlat(t, SET_UNION);
  if (!pieces) {
    return null;
  }
  const out: Chain[] = [];
  for (const p of pieces) {
    const c = pieceOf(p, letter, readNumber);
    if (!c) {
      return null;
    }
    out.push(...c);
  }
  return out;
}

/** Does the text hold set notation (a set, «ou», ∈)? Lines without it read as before. */
export const hasSetNotation = (text: string): boolean =>
  /[∅ℝ∪∈∨{}]/.test(text) || /[[\]]/.test(text);

/**
 * A set of couples or triples as the books write them (pack B2, systems):
 * `{(2 ; √3) ; (−2 ; √3)}`, `{(3/2 ; 9)}`, `∅`, `{}`. Each tuple has `size`
 * entries separated by «;» (or by «,» when no entry has a decimal comma:
 * exactly `size` parts). Returns the tuples' entries as read by `readNumber`,
 * or null when the text is not such a set. Nothing here decides a truth.
 */
export function readTupleSet(
  text: string,
  size: number,
  readNumber: (t: string) => Node | null,
): Node[][] | null {
  const t = text.trim();
  if (t === SET_EMPTY || t.replace(/\s+/g, '') === '{}') {
    return [];
  }
  if (!t.startsWith('{') || !t.endsWith('}')) {
    return null;
  }
  const items = splitFlat(t.slice(1, -1), ';');
  if (!items || items.length === 0) {
    return null;
  }
  const out: Node[][] = [];
  for (const item of items) {
    const tuple = tupleOf(item, size, readNumber);
    if (!tuple) {
      return null;
    }
    out.push(tuple);
  }
  return out;
}

/** One tuple «(a ; b)» (or «(a, b)» when that gives exactly `size` parts). */
export function tupleOf(
  text: string,
  size: number,
  readNumber: (t: string) => Node | null,
): Node[] | null {
  const t = text.trim();
  if (!t.startsWith('(') || !t.endsWith(')')) {
    return null;
  }
  const inner = t.slice(1, -1);
  // The tuple's own parentheses removed, its parts never nest «(».
  let parts = splitFlat(inner, ';');
  if (!parts || parts.length !== size) {
    const commas = inner.includes(';') ? null : splitFlat(inner, ',');
    parts = commas && commas.length === size ? commas : null;
  }
  if (!parts || parts.some(p => p === '')) {
    return null;
  }
  const out: Node[] = [];
  for (const p of parts) {
    const n = readNumber(p);
    if (!n) {
      return null;
    }
    out.push(n);
  }
  return out;
}
