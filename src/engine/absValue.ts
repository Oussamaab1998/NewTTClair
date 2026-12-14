/**
 * Absolute value (pack B2-line, `tpl.absolute_value`, docs/content/
 * PACK_B2_PLAN.md (b) 6): |ax + b| is a|·|x − c| with c = −b/a, the distance
 * from x to c times |a|. The solution set of |ax + b| rel k is computed here,
 * exactly, from that distance reading, and written as the books write it
 * («S = [−2 ; 4]», «S = ]−∞ ; −3] ∪ [1 ; +∞[», «S = {−2 ; 4}», ∅, ℝ), in the
 * syntax the set lines read (src/engine/intervals.ts).
 */
import { evaluateExact, parseExpression, type Node } from './expression';
import {
  EngineError,
  add,
  compare,
  div,
  frac,
  mul,
  neg,
  sub,
  type Fraction,
} from './rational';
import type { Rel } from './relation';

export const INF = '∞';
export const UNION = '∪';
export const EMPTY = '∅';
export const REALS_SET = 'ℝ';

/** A piece of a solution set: a point, or an interval (null end: ∞). */
export type SetPiece =
  | { kind: 'point'; at: Fraction }
  | { kind: 'interval'; from: Fraction | null; to: Fraction | null; fromOpen: boolean; toOpen: boolean };

/** An affine expression a·x + b read exactly (a ≠ 0), or null. */
export function affineOf(text: string, letter = 'x'): { a: Fraction; b: Fraction } | null {
  const p = parseExpression(text, { variables: [letter] });
  if (!p.ok) {
    return null;
  }
  const at = (v: number) => evaluateExact(p.ast, { [letter]: v });
  const y0 = at(0);
  const y1 = at(1);
  const y2 = at(2);
  const y5 = at(-5);
  if (!y0 || !y1 || !y2 || !y5) {
    return null;
  }
  const a = sub(y1, y0);
  const affine =
    compare(sub(y2, y1), a) === 0 && compare(sub(y0, y5), mul(a, frac(5))) === 0;
  return affine && a[0] !== 0 ? { a, b: y0 } : null;
}

const abs = (f: Fraction): Fraction => (f[0] < 0 ? neg(f) : f);

/** The centre c and radius r of |ax + b| rel k: |x − c| rel r. */
export function distanceReading(
  a: Fraction,
  b: Fraction,
  k: Fraction,
): { centre: Fraction; radius: Fraction } {
  if (a[0] === 0) {
    throw new EngineError('absolute value: the coefficient of x is 0');
  }
  return { centre: div(neg(b), a), radius: div(k, abs(a)) };
}

/** The solution set of |ax + b| rel k, as pieces in increasing order. */
export function absSolution(a: Fraction, b: Fraction, rel: Rel, k: Fraction): SetPiece[] {
  const { centre: c, radius: r } = distanceReading(a, b, k);
  const all: SetPiece[] = [{ kind: 'interval', from: null, to: null, fromOpen: true, toOpen: true }];
  const sign = r[0];
  const lo = sub(c, r);
  const hi = add(c, r);
  if (sign < 0) {
    return rel === '>' || rel === '≥' ? all : [];
  }
  if (sign === 0) {
    switch (rel) {
      case '=':
      case '≤':
        return [{ kind: 'point', at: c }];
      case '<':
        return [];
      case '≥':
        return all;
      case '>':
        return [
          { kind: 'interval', from: null, to: c, fromOpen: true, toOpen: true },
          { kind: 'interval', from: c, to: null, fromOpen: true, toOpen: true },
        ];
    }
  }
  switch (rel) {
    case '=':
      return [
        { kind: 'point', at: lo },
        { kind: 'point', at: hi },
      ];
    case '≤':
    case '<':
      return [{ kind: 'interval', from: lo, to: hi, fromOpen: rel === '<', toOpen: rel === '<' }];
    case '≥':
    case '>':
      return [
        { kind: 'interval', from: null, to: lo, fromOpen: true, toOpen: rel === '>' },
        { kind: 'interval', from: hi, to: null, fromOpen: rel === '>', toOpen: true },
      ];
  }
}

/** A fraction in the engine's syntax (`-7/4`, `3`). */
export const fracText = ([n, d]: Fraction): string => (d === 1 ? String(n) : `${n}/${d}`);

/** The set as a line «S = …» in the engine's syntax (ASCII minus, «;» between ends). */
export function setText(pieces: readonly SetPiece[]): string {
  if (pieces.length === 0) {
    return `S=${EMPTY}`;
  }
  const points = pieces.filter((p): p is Extract<SetPiece, { kind: 'point' }> => p.kind === 'point');
  if (points.length === pieces.length) {
    return `S={${points.map(p => fracText(p.at)).join(';')}}`;
  }
  const one = pieces[0]!;
  if (pieces.length === 1 && one.kind === 'interval' && one.from === null && one.to === null) {
    return `S=${REALS_SET}`;
  }
  return `S=${pieces
    .map(p => {
      if (p.kind === 'point') {
        return `{${fracText(p.at)}}`;
      }
      const from = p.from === null ? `-${INF}` : fracText(p.from);
      const to = p.to === null ? `+${INF}` : fracText(p.to);
      return `${p.fromOpen ? ']' : '['}${from};${to}${p.toOpen ? '[' : ']'}`;
    })
    .join(UNION)}`;
}

/** Every abs(…) of an expression, as nodes (outermost first). */
export function absParts(node: Node): Node[] {
  switch (node.type) {
    case 'call':
      return node.fn === 'abs' ? [node.arg, ...absParts(node.arg)] : absParts(node.arg);
    case 'unary':
      return absParts(node.arg);
    case 'binary':
      return [...absParts(node.left), ...absParts(node.right)];
    default:
      return [];
  }
}

/** The expression with its bars dropped and the sign kept (|u| written u): the usual slip. */
export function barsDropped(node: Node): Node {
  switch (node.type) {
    case 'call':
      return node.fn === 'abs' ? barsDropped(node.arg) : { ...node, arg: barsDropped(node.arg) };
    case 'unary':
      return { ...node, arg: barsDropped(node.arg) };
    case 'binary':
      return { ...node, left: barsDropped(node.left), right: barsDropped(node.right) };
    default:
      return node;
  }
}
