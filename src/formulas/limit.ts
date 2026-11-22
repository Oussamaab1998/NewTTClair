/**
 * A numeric hint for a limit rule: f is evaluated closer and closer to the
 * point (or farther and farther out) and must settle on the value (or grow
 * past any bound for ±∞). This catches typos and wrong traps; it is not a
 * proof, and limit rules are read by a teacher (reviewed: false).
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import type { At, LimitRule, LimitValue } from './schema';

const LETTERS = ['x', 'n'];

function parse(src: string): Node {
  const r = parseExpression(src, { variables: LETTERS });
  if (!r.ok) {
    throw new Error(`cannot parse "${src}": ${r.error.code} at ${r.error.index}`);
  }
  return r.ast;
}

/** The points where f is evaluated, one per decade, nearest last. */
export function approach(at: At): number[][] {
  const far = [1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8];
  const near = [1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8];
  if (at === '+inf') {
    return [far];
  }
  if (at === '-inf') {
    return [far.map(v => -v)];
  }
  const right = near.map(h => at.to + h);
  const left = near.map(h => at.to - h);
  return at.side === 'right' ? [right] : at.side === 'left' ? [left] : [right, left];
}

const settles = (values: number[], L: number): boolean => {
  const gaps = values.map(v => Math.abs(v - L));
  const last = gaps.at(-1)!;
  const tail = gaps.slice(-3);
  return (
    Number.isFinite(last) &&
    last <= 1e-3 * Math.max(1, Math.abs(L)) &&
    tail.every((g, i) => i === 0 || g <= tail[i - 1]! * 1.05 + 1e-12)
  );
};

/**
 * Toward ±∞: the values keep rising, one decade after another, and do not
 * slow down the way a converging function does (its steps shrink tenfold);
 * ln x passes (equal steps), 1 − 1/x does not. An overflow counts as rising.
 */
const grows = (values: number[], sign: 1 | -1): boolean => {
  const v = values.map(y => sign * y);
  if (v.some(Number.isNaN) || !v.every((y, i) => i === 0 || y >= v[i - 1]!)) {
    return false;
  }
  if (v.at(-1) === Infinity) {
    return true;
  }
  const steps = v.slice(1).map((y, i) => y - v[i]!);
  return steps.at(-1)! > 0 && steps.at(-1)! >= 0.5 * steps[0]!;
};

/** Does f seem to tend to `value` (one try per n given)? */
export function limitHolds(rule: LimitRule, value: LimitValue = rule.law.value): boolean {
  const f = parse(rule.law.f);
  const ns = rule.n ?? [1];
  return ns.every(n =>
    approach(rule.law.at).every(points => {
      const values = points.map(x => evaluateReal(f, { x, n }));
      if (value === '+inf' || value === '-inf') {
        return grows(values, value === '+inf' ? 1 : -1);
      }
      const L = evaluateReal(parse(value), { x: 0, n });
      return Number.isFinite(L) && values.every(Number.isFinite) && settles(values, L);
    }),
  );
}
