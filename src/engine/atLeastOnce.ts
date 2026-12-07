/**
 * « Au moins une fois en n épreuves » (D126): a trial whose success has
 * probability p, repeated n times independently. Its probability is
 * 1 − (1 − p)ⁿ, and the bac asks the smallest n for which it reaches c
 * (« le plus petit entier n tel que p_n ≥ 0,99 »). The answer is computed
 * exactly, on whole numbers (BigInt), never with logarithms or floats:
 * 1 − qⁿ ≥ c ⇔ qⁿ ≤ 1 − c ⇔ a·dⁿ… compared as integers.
 */
import { EngineError, type Fraction } from './rational';

/** The search stops here: past it the content asks something the board cannot show. */
export const MAX_REPEAT_N = 10000;

/**
 * The smallest whole n ≥ nMin with 1 − (1 − p)ⁿ ≥ c, for 0 < p < 1 and
 * 0 < c < 1 (both fractions [num, den], den > 0).
 */
export function smallestNAtLeastOnce(
  p: Fraction,
  c: Fraction,
  nMin = 1,
): number {
  const [pn, pd] = p;
  const [cn, cd] = c;
  if (!(pd > 0 && pn > 0 && pn < pd)) {
    throw new EngineError('p must be strictly between 0 and 1');
  }
  if (!(cd > 0 && cn > 0 && cn < cd)) {
    throw new EngineError('the target must be strictly between 0 and 1');
  }
  if (!Number.isInteger(nMin) || nMin < 0) {
    throw new EngineError('nMin must be a whole number');
  }
  // q = (pd − pn)/pd, 1 − c = (cd − cn)/cd: qⁿ ≤ 1 − c ⇔ (pd − pn)ⁿ·cd ≤ (cd − cn)·pdⁿ.
  const qn = BigInt(pd - pn);
  const qd = BigInt(pd);
  const rn = BigInt(cd - cn);
  const rd = BigInt(cd);
  let num = qn ** BigInt(nMin);
  let den = qd ** BigInt(nMin);
  for (let n = nMin; n <= MAX_REPEAT_N; n++) {
    if (num * rd <= rn * den) {
      return n;
    }
    num *= qn;
    den *= qd;
  }
  throw new EngineError(`no n up to ${MAX_REPEAT_N} reaches the target`);
}
