/**
 * The factors of a choice made in stages (ChoiceProduct; the plan in
 * docs/exercises/3S-SE-DENOMBREMENT-EX2.md). Every factor is read from the
 * stages by the engine, never typed:
 *
 * - a stage that lists its options counts them (C(n, k) for a pick of k);
 * - a stage that takes one item of a shared pool counts what is left of its
 *   group once the earlier stages took theirs (10, 9, 8; a girl 6, a boy 4,
 *   then the 8 others), or the whole group again when the pool repeats
 *   (a vote: 3, 3, ..., 3);
 * - a block of the k items of a group, glued side by side over the n places
 *   of the pool, gives three factors: n - k + 1 places for the block, k! inside
 *   it and (n - k)! for the others.
 *
 * `stagedLines` writes the calculation the student sees, with the result
 * computed from the factors (calcLines.ts style). The coincidence guard
 * (coincidence.ts, kind `staged`) reads the same factors.
 */
import { chooseLine, factorialLine, productLine, sumLine } from './calcLines';
import { choose, factorial } from './combinatorics';
import { EngineError } from './rational';

export const MIN_STAGES = 2;
export const MAX_STAGES = 10;
/** The `from` of a pool stage that may take any item left. */
export const ANY_GROUP = 'all';
/** Above this many factors a sum or a product is written with an ellipsis. */
export const COMPACT_AFTER = 4;

export type StageSpec =
  /** A list of options, one picked. */
  | { options: number }
  /** k picked together among n (a pair of 6: C(6, 2) = 15). */
  | { n: number; k: number }
  /** One item of the pool: from a group, or `all` (any item left). */
  | { from: string }
  /** The group glued in a block that slides over the places of the pool. */
  | { block: string };

export interface PoolGroup {
  name: string;
  count: number;
}

export interface PoolSpec {
  groups: readonly PoolGroup[];
  /** true: every stage chooses in the whole group again; false: what a stage takes is gone. */
  repeat: boolean;
}

export type StagedShape = 'lists' | 'pool' | 'block';

export type FactorKind =
  | 'options'
  | 'subset'
  | 'pool'
  | 'block_places'
  | 'block_inside'
  | 'block_others';

/**
 * One factor and where it comes from. `n` and `k` by kind: options (n
 * options, k = 1), subset (C(n, k)), pool (n items in the stage's group or
 * pool, k of them taken by earlier stages: count = n - k), block_places (n
 * places, a block of k: n - k + 1), block_inside (k!, n = k), block_others
 * ((n)!, k = n).
 */
export interface Factor {
  stage: number;
  kind: FactorKind;
  count: number;
  n: number;
  k: number;
}

export interface StagedCount {
  shape: StagedShape;
  factors: Factor[];
  /** Items of the pool (0 when the stages list their own options). */
  poolSize: number;
}

const positive = (name: string, n: number): void => {
  if (!Number.isInteger(n) || n < 1) {
    throw new EngineError(`${name} must be a positive integer`);
  }
};

function shapeOf(stages: readonly StageSpec[]): StagedShape {
  const kinds = new Set(
    stages.map(s => ('from' in s ? 'pool' : 'block' in s ? 'block' : 'lists')),
  );
  if (kinds.size !== 1) {
    throw new EngineError('stages are all lists, all from the pool, or one block');
  }
  return [...kinds][0] as StagedShape;
}

function checkPool(pool: PoolSpec | undefined): PoolSpec {
  if (!pool) {
    throw new EngineError('stages that take from the pool need a pool');
  }
  if (pool.groups.length < 1) {
    throw new EngineError('a pool has at least one group');
  }
  const names = new Set<string>();
  for (const g of pool.groups) {
    positive(`group ${g.name}`, g.count);
    if (g.name === ANY_GROUP) {
      throw new EngineError(`"${ANY_GROUP}" is not a group name: it means any item`);
    }
    if (names.has(g.name)) {
      throw new EngineError(`duplicate group ${g.name}`);
    }
    names.add(g.name);
  }
  if (poolTotal(pool) < 2) {
    throw new EngineError('a pool has at least two items');
  }
  return pool;
}

const poolTotal = (pool: PoolSpec): number =>
  pool.groups.reduce((s, g) => s + g.count, 0);

function groupSize(pool: PoolSpec, name: string): number {
  const g = pool.groups.find(x => x.name === name);
  if (!g) {
    throw new EngineError(`no group ${name} in the pool`);
  }
  return g.count;
}

/**
 * The factors of the stages, checked: 2 to 10 stages of one shape (or a single
 * block stage); a pool for pool and block stages and none for lists; no
 * stage left without a choice. Without repetition, a stage limited to a group
 * must come before any `all` stage: after one, its count would depend on
 * what was picked (the president a girl or not), and the product rule needs
 * a count per stage.
 */
export function stagedFactors(
  stages: readonly StageSpec[],
  pool?: PoolSpec,
): StagedCount {
  if (stages.length === 0) {
    throw new EngineError('a staged count needs stages');
  }
  const shape = shapeOf(stages);
  if (shape === 'block') {
    if (stages.length !== 1) {
      throw new EngineError('a block stage is the only stage');
    }
  } else if (stages.length < MIN_STAGES || stages.length > MAX_STAGES) {
    throw new EngineError(`a staged count has ${MIN_STAGES} to ${MAX_STAGES} stages`);
  }
  if (shape === 'lists') {
    if (pool) {
      throw new EngineError('a pool is for stages that take from it');
    }
    return {
      shape,
      poolSize: 0,
      factors: stages.map((s, stage) => {
        if ('options' in s) {
          positive('options', s.options);
          return { stage, kind: 'options', count: s.options, n: s.options, k: 1 };
        }
        const { n, k } = s as { n: number; k: number };
        positive('n', n);
        positive('k', k);
        if (k > n) {
          throw new EngineError('k cannot exceed n');
        }
        return { stage, kind: 'subset', count: choose(n, k), n, k };
      }),
    };
  }
  const p = checkPool(pool);
  const total = poolTotal(p);
  if (shape === 'block') {
    if (p.repeat) {
      throw new EngineError('a block places every item once: the pool cannot repeat');
    }
    const k = groupSize(p, (stages[0] as { block: string }).block);
    return {
      shape,
      poolSize: total,
      factors: [
        { stage: 0, kind: 'block_places', count: total - k + 1, n: total, k },
        { stage: 0, kind: 'block_inside', count: factorial(k), n: k, k },
        { stage: 0, kind: 'block_others', count: factorial(total - k), n: total - k, k: total - k },
      ],
    };
  }
  const takenFrom = new Map<string, number>();
  let anyBefore = false;
  const factors = stages.map<Factor>((s, stage) => {
    const from = (s as { from: string }).from;
    const any = from === ANY_GROUP;
    if (!any && !p.repeat && anyBefore) {
      throw new EngineError(
        `stage ${stage + 1} is limited to ${from}: limited stages come before the stages that take any item`,
      );
    }
    const n = any ? total : groupSize(p, from);
    const k = p.repeat ? 0 : any ? stage : (takenFrom.get(from) ?? 0);
    if (n - k < 1) {
      throw new EngineError(`stage ${stage + 1}: nothing left to choose`);
    }
    anyBefore ||= any;
    takenFrom.set(from, (takenFrom.get(from) ?? 0) + 1);
    return { stage, kind: 'pool', count: n - k, n, k };
  });
  return { shape, poolSize: total, factors };
}

/** AND multiplies the counts, OR adds them. */
export function combineCounts(mode: 'and' | 'or', counts: readonly number[]): number {
  const out = counts.reduce((acc, c, i) =>
    i === 0 ? c : mode === 'and' ? acc * c : acc + c,
  );
  if (!Number.isSafeInteger(out)) {
    throw new EngineError(`integer out of safe range: ${out}`);
  }
  return out;
}

const decreasingByOne = (xs: readonly number[]): boolean =>
  xs.every((x, i) => i === 0 || x === xs[i - 1]! - 1);

/**
 * The product or the sum of the factors, as one LaTeX line whose result is
 * computed here: `10 \times 9 \times 8 = 720`; past four factors with an
 * ellipsis and the name of the count when it has one
 * (`3 \times 3 \times \ldots \times 3 = 3^{10} = 59049`,
 * `10 \times 9 \times \ldots \times 1 = 10! = 3628800`,
 * `10 \times 9 \times \ldots \times 5 = A_{10}^{6} = 151200`).
 */
export function combinedLine(mode: 'and' | 'or', counts: readonly number[]): string {
  if (counts.length <= COMPACT_AFTER) {
    return mode === 'and' ? productLine(counts) : sumLine(counts);
  }
  const total = combineCounts(mode, counts);
  const first = counts[0]!;
  const last = counts[counts.length - 1]!;
  const op = mode === 'and' ? ' \\times ' : ' + ';
  const shown = `${first}${op}${counts[1]!}${op}\\ldots${op}${last}`;
  if (mode === 'or') {
    return `${shown} = ${total}`;
  }
  const named = counts.every(c => c === first)
    ? `${first}^{${counts.length}}`
    : decreasingByOne(counts)
      ? last === 1
        ? `${first}!`
        : `A_{${first}}^{${counts.length}}`
      : null;
  return named === null ? `${shown} = ${total}` : `${shown} = ${named} = ${total}`;
}

/**
 * The calculation of a staged count: the count of each subset stage
 * (`C_{4}^{2} = 6`) or the block's orderings (`6! = 720`, `4! = 24`), then
 * the product (or the sum) of the factors.
 */
export function stagedLines(st: StagedCount, mode: 'and' | 'or'): string[] {
  const counts = st.factors.map(f => f.count);
  const parts = st.factors.flatMap(f =>
    f.kind === 'subset'
      ? [chooseLine(f.n, f.k)]
      : f.kind === 'block_inside' || f.kind === 'block_others'
        ? [factorialLine(f.n)]
        : [],
  );
  return [...parts, combinedLine(st.shape === 'block' ? 'and' : mode, counts)];
}
