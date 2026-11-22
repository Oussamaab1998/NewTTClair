/**
 * Sets of whole numbers 1 … n built from « multiple of d », ∩, ∪ and the
 * complement in E = {1, …, n} (docs/exercises/3S-SE-DENOMBREMENT-EX1.md,
 * question 1: M₄, M₆, M₄ ∩ M₆, M₄ ∪ M₆, « ni l'un ni l'autre »). The
 * cardinal is counted by listing E and testing each number, so it does not
 * depend on any formula (inclusion–exclusion, the lcm) a lesson teaches:
 * the formulas are checked against it, never the other way round.
 */
import { z } from 'zod';

import { EngineError } from './rational';

/** E is listed: n stays small (a statement's E has at most a few hundred numbers). */
export const MAX_INT_SET_N = 10000;

export type IntSetSpec =
  | { id: 'multiple_of'; args: { d: number } }
  | { id: 'not'; args: { set: IntSetSpec } }
  | { id: 'and' | 'or'; args: { sets: IntSetSpec[] } };

export const IntSetSpecSchema: z.ZodType<IntSetSpec> = z.lazy(() =>
  z.union([
    z.strictObject({
      id: z.literal('multiple_of'),
      args: z.strictObject({ d: z.number().int().min(1) }),
    }),
    z.strictObject({
      id: z.literal('not'),
      args: z.strictObject({ set: IntSetSpecSchema }),
    }),
    z.strictObject({
      id: z.enum(['and', 'or']),
      args: z.strictObject({ sets: z.array(IntSetSpecSchema).min(1) }),
    }),
  ]),
) as z.ZodType<IntSetSpec>;

/** Is x in the set (x a number of E)? */
export function inIntSet(x: number, set: IntSetSpec): boolean {
  switch (set.id) {
    case 'multiple_of':
      return x % set.args.d === 0;
    case 'not':
      return !inIntSet(x, set.args.set);
    case 'and':
      return set.args.sets.every(s => inIntSet(x, s));
    case 'or':
      return set.args.sets.some(s => inIntSet(x, s));
  }
}

function checkN(n: number): void {
  if (!Number.isInteger(n) || n < 1 || n > MAX_INT_SET_N) {
    throw new EngineError(
      `E = {1, …, n} needs a whole n from 1 to ${MAX_INT_SET_N}`,
    );
  }
}

/** The numbers of E = {1, …, n} in the set, ascending. */
export function intSetMembers(n: number, set: IntSetSpec): number[] {
  checkN(n);
  const out: number[] = [];
  for (let x = 1; x <= n; x++) {
    if (inIntSet(x, set)) {
      out.push(x);
    }
  }
  return out;
}

/** card of the set, in E = {1, …, n}. */
export const intSetCount = (n: number, set: IntSetSpec): number =>
  intSetMembers(n, set).length;

/** « multiple of d », written as a spec. */
export const multipleOf = (d: number): IntSetSpec => ({
  id: 'multiple_of',
  args: { d },
});
