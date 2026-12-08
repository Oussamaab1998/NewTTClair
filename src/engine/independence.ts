/**
 * Independence of two events with numbers (pack M, `tpl.law_general`): A and
 * B are independent exactly when p(A ∩ B) = p(A) × p(B). Exact fractions:
 * 0,0322 and 0,028 differ, 2/15 and 2/15 agree; nothing is rounded.
 */
import { EngineError, mul, type Fraction } from './rational';
import { sameRat } from './rationalFormat';

const isProbability = (p: Fraction): boolean => p[1] > 0 && p[0] >= 0 && p[0] <= p[1];

export function independence(
  pA: Fraction,
  pB: Fraction,
  pAandB: Fraction,
): { product: Fraction; independent: boolean } {
  if (![pA, pB, pAandB].every(isProbability)) {
    throw new EngineError('independence: probabilities are in [0, 1]');
  }
  const product = mul(pA, pB);
  return { product, independent: sameRat(product, pAandB) };
}
