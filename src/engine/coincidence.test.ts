import {
  assertNoCoincidence,
  coincidences,
  distinctAtGrid,
  evaluateAtRational,
  wrongMethodValues,
  type CoincidenceSpec,
  type PoolSpec,
  type StageSpec,
} from './coincidence';
import { parseExpression } from './expression';
import { EngineError, frac, type Fraction } from './rational';
import { ratToString } from './rationalFormat';

const f = (n: number, d = 1): Fraction => frac(n, d);
const values = (spec: CoincidenceSpec) =>
  Object.fromEntries(
    wrongMethodValues(spec).wrong.map(w => [w.id, ratToString(w.value)]),
  );

describe('staged counts: AND multiplies, OR adds', () => {
  const real: CoincidenceSpec = {
    kind: 'staged',
    mode: 'and',
    stages: [{ options: 4 }, { n: 6, k: 2 }],
  };

  it('the exercise: 4 reds AND 2 of 6 blacks = 4 x 15 = 60, and every slip has its own number', () => {
    const { correct, wrong } = wrongMethodValues(real);
    expect(correct).toEqual([60, 1]);
    expect(values(real)).toMatchObject({
      sum_instead_of_product: '19', // 4 + 15
      subset_as_n: '24', // 4 x 6
      subset_as_arrangements: '120', // 4 x 30
      subset_as_nk: '48', // 4 x 12
    });
    expect(wrong.length).toBeGreaterThanOrEqual(4);
    expect(coincidences(real)).toEqual([]);
    expect(() => assertNoCoincidence(real)).not.toThrow();
  });

  it('OR is the sum, and the slip is the product', () => {
    const or: CoincidenceSpec = { kind: 'staged', mode: 'or', stages: [{ options: 4 }, { n: 6, k: 2 }] };
    expect(wrongMethodValues(or).correct).toEqual([19, 1]);
    expect(values(or).product_instead_of_sum).toBe('60');
  });

  it('a + b = a x b only for a = b = 2 (two stages)', () => {
    const bad: number[][] = [];
    for (let a = 1; a <= 12; a++) {
      for (let b = 1; b <= 12; b++) {
        const spec: CoincidenceSpec = {
          kind: 'staged',
          mode: 'and',
          stages: [{ options: a }, { options: b }],
        };
        if (coincidences(spec).some(c => c.id === 'sum_instead_of_product')) {
          bad.push([a, b]);
        }
      }
    }
    expect(bad).toEqual([[2, 2]]);
    expect(() =>
      assertNoCoincidence({ kind: 'staged', mode: 'and', stages: [{ options: 2 }, { options: 2 }] }),
    ).toThrow(EngineError);
  });

  it('three stages: 1 + 2 + 3 = 1 x 2 x 3 is caught too', () => {
    const spec: CoincidenceSpec = {
      kind: 'staged',
      mode: 'and',
      stages: [{ options: 1 }, { options: 2 }, { options: 3 }],
    };
    expect(coincidences(spec).map(c => c.id)).toEqual(['sum_instead_of_product']);
  });

  it('a subset stage whose choices equal its balls (C(n,1) = n) hides the "balls, not choices" slip', () => {
    const spec: CoincidenceSpec = { kind: 'staged', mode: 'and', stages: [{ options: 4 }, { n: 6, k: 1 }] };
    expect(coincidences(spec).map(c => c.id)).toEqual(
      expect.arrayContaining(['subset_as_n', 'subset_as_nk', 'subset_as_arrangements']),
    );
  });

  it('refuses bad stages', () => {
    expect(() => wrongMethodValues({ kind: 'staged', mode: 'and', stages: [{ options: 4 }] })).toThrow(EngineError);
    expect(() => wrongMethodValues({ kind: 'staged', mode: 'and', stages: [{ options: 0 }, { options: 3 }] })).toThrow(EngineError);
    expect(() => wrongMethodValues({ kind: 'staged', mode: 'and', stages: [{ options: 4 }, { n: 3, k: 5 }] })).toThrow(EngineError);
  });
});

describe('staged counts with more stages, a pool and a block (3S-SE-DENOMBREMENT-EX2)', () => {
  const club: PoolSpec = { groups: [{ name: 'F', count: 6 }, { name: 'G', count: 4 }], repeat: false };
  const all: StageSpec = { from: 'all' };
  const times = (n: number, s: StageSpec): StageSpec[] => Array.from({ length: n }, () => s);
  const staged = (stages: StageSpec[], pool?: PoolSpec, mode: 'and' | 'or' = 'and'): CoincidenceSpec =>
    pool ? { kind: 'staged', mode, stages, pool } : { kind: 'staged', mode, stages };

  it('ten list stages are counted; eleven are refused', () => {
    const ten = staged(Array.from({ length: 10 }, (_, i) => ({ options: i + 2 })));
    expect(wrongMethodValues(ten).correct).toEqual([39916800, 1]); // 2 x 3 x ... x 11 = 11!
    expect(() => wrongMethodValues(staged(Array.from({ length: 11 }, () => ({ options: 3 }))))).toThrow(EngineError);
  });

  it('dn2q1a: a bureau of 10 members, 10 x 9 x 8 = 720; the slips 1000 (two roles), 120 (order), 27 (sum)', () => {
    const spec = staged(times(3, all), club);
    expect(wrongMethodValues(spec).correct).toEqual([720, 1]);
    expect(values(spec)).toEqual({ sum_instead_of_product: '27', with_repetition: '1000', order_ignored: '120' });
    expect(coincidences(spec)).toEqual([]);
  });

  it('dn2q1a twin: 2 roles among 4 members, 4 x 3 = 12 (16, 6 and 7 are the slips)', () => {
    const spec = staged(times(2, all), { groups: [{ name: 'M', count: 4 }], repeat: false });
    expect(wrongMethodValues(spec).correct).toEqual([12, 1]);
    expect(values(spec)).toEqual({ sum_instead_of_product: '7', with_repetition: '16', order_ignored: '6' });
    expect(() => assertNoCoincidence(spec)).not.toThrow();
  });

  it('dn2q1b: a girl, a boy, then the 8 others: 6 x 4 x 8 = 192; the treasurer among all 10 gives 240', () => {
    const spec = staged([{ from: 'F' }, { from: 'G' }, all], club);
    expect(wrongMethodValues(spec).correct).toEqual([192, 1]);
    expect(values(spec)).toEqual({ sum_instead_of_product: '18', with_repetition: '240' });
    expect(coincidences(spec)).toEqual([]);
  });

  it('a stage limited to a group after an "any" stage is refused: its count would depend on the pick', () => {
    expect(() => wrongMethodValues(staged([all, { from: 'F' }], club))).toThrow(/limited stages come before/);
    // with repetition the count does not depend on the picks: allowed
    expect(wrongMethodValues(staged([all, { from: 'F' }], { ...club, repeat: true })).correct).toEqual([60, 1]);
  });

  it('dn2q3a: a vote of 10 members among 3 books, 3^10 = 59049; 10^3 = 1000 and 3 x 10 = 30 are the slips', () => {
    const spec = staged(times(10, all), { groups: [{ name: 'L', count: 3 }], repeat: true });
    expect(wrongMethodValues(spec).correct).toEqual([59049, 1]);
    expect(values(spec)).toEqual({ sum_instead_of_product: '30', without_repetition: '0', swapped_power: '1000' });
    expect(coincidences(spec)).toEqual([]);
  });

  it('a vote that cannot tell members from books is refused: 3 members of 3 books (27), 4 members of 2 books (16 = 4^2)', () => {
    const books = (n: number) => ({ groups: [{ name: 'L', count: n }], repeat: true });
    expect(coincidences(staged(times(3, all), books(3))).map(c => c.id)).toEqual(['swapped_power']);
    expect(coincidences(staged(times(4, all), books(2))).map(c => c.id)).toEqual(['swapped_power']);
    // and 2 members of 2 books: 2 + 2 = 2 x 2 = 2^2
    expect(coincidences(staged(times(2, all), books(2))).map(c => c.id)).toEqual(['sum_instead_of_product', 'swapped_power']);
    // the twin: 2 members of 3 books = 9; 6 (sum and shrinking) and 8 are different
    expect(() => assertNoCoincidence(staged(times(2, all), books(3)))).not.toThrow();
  });

  it('dn2q4a: 10 members on 10 chairs, 10! = 3628800', () => {
    const spec = staged(times(10, all), club);
    expect(wrongMethodValues(spec).correct).toEqual([3628800, 1]);
    expect(values(spec)).toEqual({ sum_instead_of_product: '55', with_repetition: '10000000000', order_ignored: '1' });
    expect(coincidences(spec)).toEqual([]);
  });

  it('dn2q4b: the 6 girls side by side, 5 x 6! x 4! = 86400; each slip has its own number', () => {
    const spec = staged([{ block: 'F' }], club);
    expect(wrongMethodValues(spec).correct).toEqual([86400, 1]);
    expect(values(spec)).toEqual({
      sum_instead_of_product: '749', // 5 + 720 + 24
      block_places_forgotten: '17280', // 6! x 4!
      block_inside_forgotten: '120', // 5 x 4!
      block_others_forgotten: '3600', // 5 x 6!
      block_places_as_n: '172800',
      block_places_off_by_one: '69120',
      block_ignored: '3628800',
    });
    expect(coincidences(spec)).toEqual([]);
  });

  it('a block that hides a factor is refused: a block of 1 (1! = 1), one other item (1! = 1), every item in the block', () => {
    const pool = (k: number, others: number) => ({ groups: [{ name: 'F', count: k }, { name: 'G', count: others }], repeat: false });
    expect(coincidences(staged([{ block: 'F' }], pool(1, 4))).map(c => c.id)).toContain('block_inside_forgotten');
    expect(coincidences(staged([{ block: 'F' }], pool(4, 1))).map(c => c.id)).toContain('block_others_forgotten');
    expect(coincidences(staged([{ block: 'F' }], { groups: [{ name: 'F', count: 4 }], repeat: false })).map(c => c.id)).toContain(
      'block_places_forgotten',
    );
    expect(() => assertNoCoincidence(staged([{ block: 'F' }], pool(2, 2)))).not.toThrow(); // 3 x 2 x 2 = 12
    expect(() => wrongMethodValues(staged([{ block: 'F' }], club, 'or'))).toThrow(EngineError);
  });
});

describe('counting the choices of k among n: C(n,k) against its look-alikes', () => {
  it('C(6,2) = 15: the typed 12 (6 x 2), 30 (6 x 5) are named; 36 and 8 as well', () => {
    const spec: CoincidenceSpec = { kind: 'subset', n: 6, k: 2 };
    expect(wrongMethodValues(spec).correct).toEqual([15, 1]);
    expect(values(spec)).toMatchObject({
      n_times_k: '12',
      arrangements: '30',
      n_power_k: '36',
      n_plus_k: '8',
    });
    expect(coincidences(spec)).toEqual([]);
  });

  it('where two methods give the same number', () => {
    // k = 1: C(n,1) = n = n x 1 = A(n,1) = n^1
    expect(coincidences({ kind: 'subset', n: 2, k: 1 }).map(c => c.id).sort()).toEqual([
      'arrangements',
      'n_power_k',
      'n_times_k',
    ]);
    expect(coincidences({ kind: 'subset', n: 5, k: 1 }).map(c => c.id).sort()).toEqual([
      'arrangements',
      'n_power_k',
      'n_times_k',
    ]);
    // n = 4, k = 2: n + k = 6 = C(4,2), a coincidence of the sum with the count
    expect(coincidences({ kind: 'subset', n: 4, k: 2 }).map(c => c.id)).toEqual(['n_plus_k']);
  });

  it('k = 2 does not make a count and its orderings agree (k = k!), but it makes A(n,2) = 2 C(n,2)', () => {
    const spec: CoincidenceSpec = { kind: 'subset', n: 6, k: 2 };
    expect(wrongMethodValues(spec).wrong.find(w => w.id === 'arrangements')!.value).toEqual([30, 1]);
  });
});

describe('boxes: dividing the ordered draws by the number of orderings, not of balls', () => {
  it('10 balls, k = 3: 720 / 6 = 120 boxes; the slip 720 / 3 = 240', () => {
    const spec: CoincidenceSpec = { kind: 'boxes', n: 10, k: 3 };
    expect(wrongMethodValues(spec).correct).toEqual([120, 1]);
    expect(values(spec)).toMatchObject({ divide_by_k: '240', ordered_total: '720' });
    expect(coincidences(spec)).toEqual([]);
  });
  it('4 balls, k = 3: 24 / 6 = 4 boxes; the slip 24 / 3 = 8', () => {
    const spec: CoincidenceSpec = { kind: 'boxes', n: 4, k: 3 };
    expect(wrongMethodValues(spec).correct).toEqual([4, 1]);
    expect(values(spec).divide_by_k).toBe('8');
  });
  it('k = 2 (and k = 1): k = k!, so the two divisions agree and the example proves nothing', () => {
    const two: CoincidenceSpec = { kind: 'boxes', n: 6, k: 2 };
    expect(coincidences(two).map(c => c.id)).toEqual(['divide_by_k']);
    expect(() => assertNoCoincidence(two)).toThrow(EngineError);
    // k = 1: a box holds one ball, so "do not divide" is right as well
    const one: CoincidenceSpec = { kind: 'boxes', n: 6, k: 1 };
    expect(coincidences(one).map(c => c.id)).toEqual(['divide_by_k', 'ordered_total']);
    expect(() => assertNoCoincidence(one)).toThrow(EngineError);
    for (const k of [3, 4]) {
      expect(coincidences({ kind: 'boxes', n: 8, k })).toEqual([]);
    }
  });
});

describe('Bernoulli variance: p(1 - p) against p^2, p / 2, (1 - p)^2', () => {
  it('at p = 1/2 three wrong formulas all give 1/4', () => {
    const spec: CoincidenceSpec = { kind: 'bernoulli_variance', p: f(1, 2) };
    expect(coincidences(spec).map(c => c.id).sort()).toEqual(
      ['p_over_2', 'p_squared', 'q_squared'].sort(),
    );
  });
  it('at p = 3/10 none do; the numbers are 21/100, 9/100, 3/20, 49/100', () => {
    const spec: CoincidenceSpec = { kind: 'bernoulli_variance', p: f(3, 10) };
    expect(coincidences(spec)).toEqual([]);
    expect(wrongMethodValues(spec).correct).toEqual([21, 100]);
    expect(values(spec)).toMatchObject({ p_squared: '9/100', p_over_2: '3/20', q_squared: '49/100' });
  });
  it('p outside [0, 1] is refused', () => {
    expect(() => wrongMethodValues({ kind: 'bernoulli_variance', p: f(3, 2) })).toThrow(EngineError);
  });
});

describe('evaluateAtRational: a safe-parser expression at an exact rational, no eval', () => {
  const ast = (s: string) => {
    const r = parseExpression(s, { variables: ['p'] });
    if (!r.ok) {
      throw new Error(s);
    }
    return r.ast;
  };
  it('p(1-p) at 3/10 is 21/100; p^2 at 1/6 is 1/36', () => {
    expect(evaluateAtRational(ast('p*(1-p)'), 'p', f(3, 10))).toEqual([21, 100]);
    expect(evaluateAtRational(ast('p^2'), 'p', f(1, 6))).toEqual([1, 36]);
    expect(evaluateAtRational(ast('1-p'), 'p', f(0))).toEqual([1, 1]);
  });
  it('null when the value is not rational or the expression divides by zero', () => {
    expect(evaluateAtRational(ast('1/p'), 'p', f(0))).toBeNull();
    expect(evaluateAtRational(ast('sqrt(p)'), 'p', f(1, 2))).toBeNull();
  });
});

describe('distinctAtGrid: candidate expressions must be told apart in at least 2 places', () => {
  const grid = Array.from({ length: 11 }, (_, i) => f(i, 10));
  it('p, p^2, p(1-p), 1-p are all different at 8 of the 11 positions, but not at 0, 1/2, 1', () => {
    const r = distinctAtGrid(['p', 'p^2', 'p*(1-p)', '1-p'], 'p', grid);
    expect(r.ok).toBe(true);
    expect(r.positions.map(ratToString)).not.toContain('1/2');
    expect(r.positions.map(ratToString)).not.toContain('0');
    expect(r.positions.map(ratToString)).not.toContain('1');
    expect(r.positions).toHaveLength(8);
  });
  it('two spellings of the same function are never told apart', () => {
    const r = distinctAtGrid(['p*(1-p)', 'p-p^2'], 'p', grid);
    expect(r.ok).toBe(false);
    expect(r.positions).toEqual([]);
  });
  it('a grid of only the end points and 1/2 tells nothing', () => {
    const r = distinctAtGrid(['p', 'p^2', 'p*(1-p)', '1-p'], 'p', [f(0), f(1, 2), f(1)]);
    expect(r.ok).toBe(false);
  });
  it('an expression that does not parse, or does not evaluate, is an error, not a silent skip', () => {
    expect(() => distinctAtGrid(['p*', 'p'], 'p', grid)).toThrow(EngineError);
    expect(() => distinctAtGrid(['sqrt(p)', 'p'], 'p', grid)).toThrow(EngineError);
  });
});
