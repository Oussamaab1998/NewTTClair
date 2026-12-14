/**
 * An interval drawn on a graduated line (pack B2-line, `comp.IntervalBuilder`,
 * mockup A «Poser les bornes», docs/content/mockups/interval-builder-mockups.html).
 *
 * His drawing is pieces between two ends; an end is a graduation, closed
 * (bracket turned to the inside) or open (turned outside), or ±∞ off the
 * line. It travels as one line in the books' set syntax (`[1;7/4]`,
 * `]-∞;-3[∪]1;+∞[`, `{2}` for a lone point), the syntax the set lines read
 * (src/engine/intervals.ts), and is compared here exactly with the engine's
 * set, end by end, so a wrong drawing gets its reason: a piece missing or too
 * many, an end on the wrong graduation, a bracket the wrong way, ∞ where an
 * end should be (or the reverse).
 */
import { add, compare, frac, mul, type Fraction } from './rational';

export const INF = '∞';
export const UNION = '∪';

/** An end: a number, closed or open, or ∞ (its side is the piece's side). */
export type DrawEnd = { at: Fraction; closed: boolean } | { inf: true };

export interface DrawPiece {
  from: DrawEnd;
  to: DrawEnd;
}

export const isInf = (e: DrawEnd): e is { inf: true } => 'inf' in e;

/** A fraction as the line writes it (`7/4`, `-2`). */
export const fracText = ([n, d]: Fraction): string => (d === 1 ? String(n) : `${n}/${d}`);

/** A number of the line: `7/4`, `-2`, `1,5` or `1.5`; null otherwise. */
export function readFraction(text: string): Fraction | null {
  const t = text.trim().replace('−', '-').replace(',', '.');
  let m = /^(-?\d+)\/(\d+)$/.exec(t);
  if (m) {
    return Number(m[2]) === 0 ? null : frac(Number(m[1]), Number(m[2]));
  }
  m = /^(-?)(\d+)(?:\.(\d{1,6}))?$/.exec(t);
  if (m) {
    const dec = m[3] ?? '';
    return frac(Number(m[2]! + dec) * (m[1] === '-' ? -1 : 1), 10 ** dec.length);
  }
  return null;
}

/** The drawing as one line (pieces sorted from the left). */
export function encodeDrawing(pieces: readonly DrawPiece[]): string {
  return sortPieces(pieces)
    .map(p => {
      if (!isInf(p.from) && !isInf(p.to) && compare(p.from.at, p.to.at) === 0) {
        return `{${fracText(p.from.at)}}`;
      }
      const a = isInf(p.from) ? `]-${INF}` : `${p.from.closed ? '[' : ']'}${fracText(p.from.at)}`;
      const b = isInf(p.to) ? `+${INF}[` : `${fracText(p.to.at)}${p.to.closed ? ']' : '['}`;
      return `${a};${b}`;
    })
    .join(UNION);
}

const leftKey = (p: DrawPiece): number =>
  isInf(p.from) ? -Infinity : p.from.at[0] / p.from.at[1];

function sortPieces(pieces: readonly DrawPiece[]): DrawPiece[] {
  return [...pieces].sort((x, y) => leftKey(x) - leftKey(y));
}

/** A line back into pieces (`S=` or `x∈` before it allowed); null when it does not read. */
export function decodeDrawing(raw: string): DrawPiece[] | null {
  let t = raw.replace(/\s/g, '');
  t = t.replace(/^S=/, '').replace(/^x∈/, '');
  if (t === '∅') {
    return [];
  }
  if (t === 'ℝ') {
    return [{ from: { inf: true }, to: { inf: true } }];
  }
  const out: DrawPiece[] = [];
  for (const part of t.split(UNION)) {
    if (part.startsWith('{') && part.endsWith('}')) {
      const v = readFraction(part.slice(1, -1));
      if (!v) {
        return null;
      }
      out.push({ from: { at: v, closed: true }, to: { at: v, closed: true } });
      continue;
    }
    const open = part[0];
    const close = part[part.length - 1];
    const inner = part.slice(1, -1).split(';');
    if ((open !== '[' && open !== ']') || (close !== '[' && close !== ']') || inner.length !== 2) {
      return null;
    }
    const [l, r] = inner as [string, string];
    let from: DrawEnd;
    if (l === `-${INF}` || l === `−${INF}`) {
      if (open !== ']') {
        return null;
      }
      from = { inf: true };
    } else {
      const v = readFraction(l);
      if (!v) {
        return null;
      }
      from = { at: v, closed: open === '[' };
    }
    let to: DrawEnd;
    if (r === `+${INF}` || r === INF) {
      if (close !== '[') {
        return null;
      }
      to = { inf: true };
    } else {
      const v = readFraction(r);
      if (!v) {
        return null;
      }
      to = { at: v, closed: close === ']' };
    }
    if (!isInf(from) && !isInf(to) && compare(from.at, to.at) >= 0) {
      return null;
    }
    out.push({ from, to });
  }
  return sortPieces(out);
}

export type DrawWhy = 'count' | 'end' | 'bracket' | 'inf';

export type DrawVerdict =
  | { ok: true }
  /** What is off and his end it is about (`7/4`, `−∞`; empty for a piece missing or too many). */
  | { ok: false; why: DrawWhy; at: string };

const endText = (e: DrawEnd, left: boolean): string =>
  isInf(e) ? (left ? `-${INF}` : `+${INF}`) : fracText(e.at);

function sameEnd(want: DrawEnd, got: DrawEnd, left: boolean): DrawVerdict {
  if (isInf(want) || isInf(got)) {
    return isInf(want) && isInf(got) ? { ok: true } : { ok: false, why: 'inf', at: endText(got, left) };
  }
  if (compare(want.at, got.at) !== 0) {
    return { ok: false, why: 'end', at: endText(got, left) };
  }
  if (want.closed !== got.closed) {
    return { ok: false, why: 'bracket', at: endText(got, left) };
  }
  return { ok: true };
}

/** His drawing against the engine's set: right, or the first thing off from the left. */
export function judgeDrawing(target: readonly DrawPiece[], got: readonly DrawPiece[]): DrawVerdict {
  const want = sortPieces(target);
  const mine = sortPieces(got);
  if (want.length !== mine.length) {
    return { ok: false, why: 'count', at: '' };
  }
  for (let i = 0; i < want.length; i++) {
    for (const left of [true, false]) {
      const v = sameEnd(left ? want[i]!.from : want[i]!.to, left ? mine[i]!.from : mine[i]!.to, left);
      if (!v.ok) {
        return v;
      }
    }
  }
  return { ok: true };
}

/** A graduated line: its first graduation, its step (exact) and how many steps. */
export interface Graduated {
  from: Fraction;
  step: Fraction;
  count: number;
}

/** The value of graduation k. */
export const tickAt = (g: Graduated, k: number): Fraction => add(g.from, mul(g.step, frac(k)));

/** The graduation of a value, or null when it is not one of the line. */
export function tickOf(g: Graduated, v: Fraction): number | null {
  for (let k = 0; k <= g.count; k++) {
    if (compare(tickAt(g, k), v) === 0) {
      return k;
    }
  }
  return null;
}
