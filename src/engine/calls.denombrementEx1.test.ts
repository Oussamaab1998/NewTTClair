/**
 * `intSetCount` (sets of multiples in E = {1, …, n}), `binomialCoef` (one
 * coefficient of (a·x + b)^n) and `chooseSolve` (C(n, k) = value): the
 * engine calls of docs/exercises/3S-SE-DENOMBREMENT-EX1.md, questions 1,
 * 2c and 4. Each value is compared with an independent reference written
 * here: a filter over 1 … 60 with `%`, the floor formulas, the expansion
 * multiplied out term by term, the table n(n − 1)/2.
 */
import { runEngineCall } from './calls';
import { type IntSetSpec, MAX_INT_SET_N, intSetMembers } from './intSets';

const M = (d: number): IntSetSpec => ({ id: 'multiple_of', args: { d } });
const M4 = M(4);
const M6 = M(6);
const both: IntSetSpec = { id: 'and', args: { sets: [M4, M6] } };
const union: IntSetSpec = { id: 'or', args: { sets: [M4, M6] } };
const neither: IntSetSpec = { id: 'not', args: { set: union } };

const count = (n: number, set: unknown) =>
  runEngineCall({ fn: 'intSetCount', args: { n, set } }, {});

/** The reference: every number of E tested with `%`, written apart from the engine. */
const E = Array.from({ length: 60 }, (_, i) => i + 1);
const REFERENCE: [string, IntSetSpec, (x: number) => boolean][] = [
  ['M4', M4, x => x % 4 === 0],
  ['M6', M6, x => x % 6 === 0],
  ['M4 ∩ M6', both, x => x % 4 === 0 && x % 6 === 0],
  ['M4 ∪ M6', union, x => x % 4 === 0 || x % 6 === 0],
  ['neither', neither, x => x % 4 !== 0 && x % 6 !== 0],
];

describe('intSetCount: the cardinals of question 1 (E = {1, …, 60})', () => {
  it.each(REFERENCE)('card(%s) is the reference count', (_n, set, test) => {
    expect(count(60, set)).toEqual({
      ok: true,
      value: [E.filter(test).length, 1],
    });
  });

  it('gives the plan’s numbers 15, 10, 5, 20, 40', () => {
    // The plan's table (engine-computed on 2026-11-20), checked again here.
    expect(REFERENCE.map(([, set]) => count(60, set))).toEqual(
      [15, 10, 5, 20, 40].map(v => ({ ok: true, value: [v, 1] })),
    );
  });

  it('agrees with the floor formulas and inclusion–exclusion (lcm(4, 6) = 12)', () => {
    const value = (set: IntSetSpec) => {
      const r = count(60, set);
      return r.ok ? r.value[0] : NaN;
    };
    expect(value(M4)).toBe(Math.floor(60 / 4));
    expect(value(M6)).toBe(Math.floor(60 / 6));
    expect(value(both)).toBe(Math.floor(60 / 12));
    expect(value(union)).toBe(value(M4) + value(M6) - value(both));
    expect(value(neither)).toBe(60 - value(union));
  });

  it('lists the members it counts (the multiples of 12)', () => {
    expect(intSetMembers(60, both)).toEqual([12, 24, 36, 48, 60]);
  });

  it('refuses bad sets and an E too big to list, with the reason', () => {
    expect(count(60, { id: 'multiple_of', args: { d: 0 } })).toMatchObject({
      ok: false,
    });
    expect(count(60, { id: 'and', args: { sets: [] } })).toMatchObject({
      ok: false,
    });
    expect(count(60, { id: 'prime' })).toMatchObject({ ok: false });
    expect(count(MAX_INT_SET_N + 1, M4)).toMatchObject({ ok: false });
    expect(count(0, M4)).toMatchObject({ ok: false });
  });
});

describe('binomialCoef: one coefficient of (a·x + b)^n', () => {
  const coef = (n: number, a: number, b: number, k: number) =>
    runEngineCall({ fn: 'binomialCoef', args: { n, a, b, k } }, {});

  /** (a·x + b)^n multiplied out factor by factor: the coefficients, index = power of x. */
  function expand(n: number, a: number, b: number): number[] {
    let poly = [1];
    for (let i = 0; i < n; i++) {
      const next = Array.from({ length: poly.length + 1 }, () => 0);
      poly.forEach((c, k) => {
        next[k] = (next[k] ?? 0) + c * b;
        next[k + 1] = (next[k + 1] ?? 0) + c * a;
      });
      poly = next;
    }
    return poly;
  }

  it('the coefficient of x^3 in (2x − 1)^6 is the reference (the plan’s −160)', () => {
    const ref = expand(6, 2, -1)[3]!;
    expect(ref).toBe(-160);
    expect(coef(6, 2, -1, 3)).toEqual({ ok: true, value: [ref, 1] });
  });

  it('the coefficients of (x + 2)^4 are the reference (the plan’s 16, 32, 24, 8, 1)', () => {
    const ref = expand(4, 1, 2);
    expect(ref).toEqual([16, 32, 24, 8, 1]);
    expect([0, 1, 2, 3, 4].map(k => coef(4, 1, 2, k))).toEqual(
      ref.map(v => ({ ok: true, value: [v, 1] })),
    );
  });

  it('refuses a power of x the expansion does not have, and a value past the safe integers', () => {
    expect(coef(4, 1, 2, 5)).toMatchObject({ ok: false });
    expect(coef(60, 9, 9, 30)).toMatchObject({ ok: false });
  });
});

describe('chooseSolve: the n with C(n, k) = value', () => {
  const solve = (k: number, value: number) =>
    runEngineCall({ fn: 'chooseSolve', args: { k, value } }, {});

  it('C(n, 2) = 45 gives the n of the reference table (the plan’s 10, the only one)', () => {
    // The table of the plan, n = 2 … 39, computed here as n(n − 1)/2.
    const hits = Array.from({ length: 38 }, (_, i) => i + 2).filter(
      n => (n * (n - 1)) / 2 === 45,
    );
    expect(hits).toEqual([10]);
    expect(solve(2, 45)).toEqual({ ok: true, value: [hits[0]!, 1] });
  });

  it('refuses a value no C(n, k) takes, and k = 0 (every n would do)', () => {
    expect(solve(2, 44)).toMatchObject({ ok: false });
    expect(
      runEngineCall({ fn: 'chooseSolve', args: { k: 0, value: 1 } }, {}),
    ).toMatchObject({ ok: false });
  });
});
