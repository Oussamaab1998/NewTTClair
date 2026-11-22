/**
 * Checks an identity rule (`lhs = rhs`) with numbers only: its letters get
 * random values in their domains, or values a sampler computes by
 * simulation (a sequence built step by step, events counted in a small
 * universe of equally likely outcomes), so a sequence or probability formula
 * is checked against what it describes, never against itself.
 *
 * Like law.ts this is not a proof; every draw is seeded, so a result never
 * changes between runs.
 */
import { evaluateReal, parseExpression, type Node } from '../engine/expression';
import { rng } from '../engine/expression/equivalence';
import type { Domain, IdentityRule, SamplerName } from './schema';

export const DRAWS = 120;
export const MIN_POINTS = 20;

const pick = <T>(r: () => number, xs: readonly T[]): T =>
  xs[Math.floor(r() * xs.length)]!;

/** A random value of a domain. */
export function drawIn(domain: Domain, r: () => number): number {
  switch (domain) {
    case 'real': {
      const v = r() * 10 - 5;
      return Math.abs(v) < 0.2 ? v + 0.7 : v;
    }
    case 'positive':
      return 0.2 + r() * 7.8;
    case 'nonzero': {
      const v = r() * 10 - 5;
      return Math.abs(v) < 0.2 ? v - 0.6 : v;
    }
    case 'integer':
      return Math.floor(r() * 13) - 6;
    case 'natural':
      return Math.floor(r() * 10);
    case 'natural1':
      return 1 + Math.floor(r() * 9);
    case 'prob':
      return 0.05 + r() * 0.9;
    case 'angle':
      return r() * 6 - 3;
  }
}

/** Simple values of a domain, simplest first, for a readable counter-example. */
export const NICE_VALUES: Readonly<Record<Domain, readonly number[]>> = {
  real: [1, 2, -1, 3, 0.5],
  positive: [1, 2, 3, 4, 0.5],
  nonzero: [1, 2, -1, 3, 0.5],
  integer: [1, 2, -1, 3, 0],
  natural: [0, 1, 2, 3],
  natural1: [1, 2, 3, 4],
  prob: [0.5, 0.2, 0.4, 0.1],
  angle: [0, 1, 2, -1],
};

/** The letters each sampler sets. */
export const SAMPLER_LETTERS: Readonly<Record<SamplerName, readonly string[]>> = {
  // a = u₀, r the common difference, n and p ranks (0 ≤ p ≤ n),
  // w = uₙ, v = u_p, s = u₀ + … + uₙ: all built term by term.
  arith: ['a', 'r', 'n', 'p', 'w', 'v', 's'],
  // a = u₀, q the ratio, n and p ranks, w = uₙ, v = u_p, s = u₀ + … + uₙ.
  geom: ['a', 'q', 'n', 'p', 'w', 'v', 's'],
  // Two events A and B of a universe of 12 equally likely outcomes, counted:
  // p = P(A), q = P(B), r = P(A∩B), s = P(A∪B), t = P(Ā),
  // c = P_A(B) (counted inside A), d = P_B(A) (counted inside B).
  events2: ['p', 'q', 'r', 's', 't', 'c', 'd'],
};

function sequence(
  r: () => number,
  start: number,
  step: (u: number) => number,
): Record<string, number> {
  const n = 1 + Math.floor(r() * 12);
  const p = Math.floor(r() * (n + 1));
  const terms = [start];
  for (let k = 1; k <= n; k++) {
    terms.push(step(terms[k - 1]!));
  }
  return {
    n,
    p,
    w: terms[n]!,
    v: terms[p]!,
    s: terms.reduce((x, y) => x + y, 0),
  };
}

/** One draw of a sampler's letters. */
export function sample(name: SamplerName, r: () => number): Record<string, number> {
  switch (name) {
    case 'arith': {
      const a = Math.floor(r() * 11) - 5;
      const d = pick(r, [-3, -2, -1, 1, 2, 3, 0.5]);
      return { a, r: d, ...sequence(r, a, u => u + d) };
    }
    case 'geom': {
      const a = pick(r, [1, 2, 3, 5, -2]);
      const q = pick(r, [2, 3, 0.5, -2, -0.5]);
      return { a, q, ...sequence(r, a, u => u * q) };
    }
    case 'events2': {
      const N = 12;
      const draw = (): Set<number> => {
        const s = new Set<number>();
        for (let k = 0; k < N; k++) {
          if (r() < 0.5) {
            s.add(k);
          }
        }
        if (s.size === 0) {
          s.add(Math.floor(r() * N));
        }
        if (s.size === N) {
          s.delete(Math.floor(r() * N));
        }
        return s;
      };
      const A = draw();
      const B = draw();
      const both = [...A].filter(k => B.has(k)).length;
      const either = new Set([...A, ...B]).size;
      return {
        p: A.size / N,
        q: B.size / N,
        r: both / N,
        s: either / N,
        t: (N - A.size) / N,
        c: both / A.size,
        d: both / B.size,
      };
    }
  }
}

/** Parse in the rule's letters; throws on a content bug. */
export function parseIn(src: string, letters: readonly string[]): Node {
  const r = parseExpression(src, { variables: [...letters] });
  if (!r.ok) {
    throw new Error(`cannot parse "${src}": ${r.error.code} at ${r.error.index}`);
  }
  return r.ast;
}

export const lettersOfRule = (rule: IdentityRule): string[] => Object.keys(rule.letters);

/** Letters with no value source (no domain and not set by the sampler). */
export function unsourced(rule: IdentityRule): string[] {
  const bySampler = new Set(rule.sampler ? SAMPLER_LETTERS[rule.sampler] : []);
  return lettersOfRule(rule).filter(l => !bySampler.has(l) && rule.letters[l]?.domain === undefined);
}

/** One random scope for the rule's letters. */
export function scopeOf(rule: IdentityRule, r: () => number): Record<string, number> {
  const out: Record<string, number> = rule.sampler ? sample(rule.sampler, r) : {};
  for (const [name, l] of Object.entries(rule.letters)) {
    if (l.domain && !(name in out)) {
      out[name] = drawIn(l.domain, r);
    }
  }
  return out;
}

export function close(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

export type IdentityVerdict =
  | { holds: true; points: number }
  | { holds: false; scope: Record<string, number>; lhs: number; rhs: number }
  | { holds: null; points: number };

/** Does lhs = rhs on every defined draw? (`rhs` may be a trap or a filled template.) */
export function checkIdentity(rule: IdentityRule, rhs = rule.law.rhs, seed = 31): IdentityVerdict {
  const letters = lettersOfRule(rule);
  const L = parseIn(rule.law.lhs, letters);
  const R = parseIn(rhs, letters);
  const r = rng(seed);
  let points = 0;
  for (let k = 0; k < DRAWS; k++) {
    const scope = scopeOf(rule, r);
    const a = evaluateReal(L, scope);
    const b = evaluateReal(R, scope);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      continue;
    }
    points++;
    if (!close(a, b)) {
      return { holds: false, scope, lhs: a, rhs: b };
    }
  }
  return points >= MIN_POINTS ? { holds: true, points } : { holds: null, points };
}

/** Do two right sides differ on some draw? (Traps must differ from each other.) */
export function differIn(rule: IdentityRule, a: string, b: string, seed = 37): boolean {
  const letters = lettersOfRule(rule);
  const A = parseIn(a, letters);
  const B = parseIn(b, letters);
  const r = rng(seed);
  for (let k = 0; k < DRAWS; k++) {
    const scope = scopeOf(rule, r);
    const x = evaluateReal(A, scope);
    const y = evaluateReal(B, scope);
    if (Number.isFinite(x) && Number.isFinite(y) && !close(x, y)) {
      return true;
    }
  }
  return false;
}

/** Simple values where the law holds and a trap does not, or null. */
export function niceCounterexample(
  rule: IdentityRule,
  trapRhs: string,
): { scope: Record<string, number>; lhs: number; trap: number } | null {
  const letters = lettersOfRule(rule);
  const L = parseIn(rule.law.lhs, letters);
  const T = parseIn(trapRhs, letters);
  const tries: Record<string, number>[] = [];
  if (rule.sampler) {
    for (let seed = 1; seed <= 40; seed++) {
      tries.push(scopeOf(rule, rng(seed)));
    }
  } else {
    // Every letter on its simple values, simplest combinations first.
    let combos: Record<string, number>[] = [{}];
    for (const name of letters) {
      const values = NICE_VALUES[rule.letters[name]!.domain ?? 'real'];
      combos = combos.flatMap(c => values.map(v => ({ ...c, [name]: v })));
    }
    tries.push(...combos.slice(0, 400));
  }
  for (const scope of tries) {
    const a = evaluateReal(L, scope);
    const b = evaluateReal(T, scope);
    if (Number.isFinite(a) && Number.isFinite(b) && !close(a, b)) {
      return { scope, lhs: a, trap: b };
    }
  }
  return null;
}
