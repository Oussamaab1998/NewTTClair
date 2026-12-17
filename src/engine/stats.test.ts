/**
 * engine.stats (pack L): every value of the bank's statistics exercises, as
 * their check scripts compute them (docs/exercises/4s/4s-probabilites-
 * statistiques/check_statistiques.py, docs/exercises/3se/check_t2_ch09.py,
 * docs/exercises/2sc/check_t2_ch10.py).
 */
import { frac } from './rational';
import {
  classesOf,
  correlationOf,
  cumulativeCounts,
  countBetween,
  fitOf,
  histogramHeights,
  interpolate,
  leastSquares,
  lineThrough,
  meanPoint,
  medianOf,
  modesOf,
  pairsOf,
  quartileOf,
  rangeOf,
  roundHalfUp,
  seriesOf,
  statQuantity,
  statsDataOf,
  varianceOf,
  meanOf,
  groupOf,
} from './stats';

const q = (d: ReturnType<typeof statsDataOf>, name: string) => statQuantity(d, name);

describe('engine.stats: two series (4s-ps-stat-1)', () => {
  const d = statsDataOf({
    x: [1, 2, 3, 4, 5, 6],
    y: [12, 15, 17, 21, 24, 27],
    groups: { G1: [1, 2, 3], G2: [4, 5, 6] },
    fit: { kind: 'ls', round: 2 },
  });
  it('G, V, cov, r', () => {
    expect(q(d, 'mean(x)').exact).toBe('7/2');
    expect(q(d, 'mean(y)').exact).toBe('58/3');
    expect(q(d, 'var(x)').exact).toBe('35/12');
    expect(q(d, 'var(y)').exact).toBe('242/9');
    expect(q(d, 'cov').exact).toBe('53/6');
    expect(q(d, 'sumxy').exact).toBe('459');
    expect(q(d, 'sumsq(y)').exact).toBe('2404');
    expect(roundHalfUp(q(d, 'r').value, 3)).toEqual(frac(997, 1000));
    expect(q(d, 'sd(x)').exact).toBe('sqrt(35/12)');
  });
  it('least squares, the rounded line, estimates', () => {
    expect(q(d, 'a').exact).toBe('106/35');
    expect(q(d, 'b').exact).toBe('131/15');
    expect(fitOf(d)).toEqual({ a: frac(303, 100), b: frac(873, 100) });
    expect(q(d, 'fit(8)').exact).toBe('3297/100');
  });
  it('Mayer', () => {
    expect(q(d, 'mean(y,G1)').exact).toBe('44/3');
    expect(q(d, 'mean(x,G2)').exact).toBe('5');
    expect(q(d, 'slope(G1,G2)').exact).toBe('28/9');
    expect(q(d, 'intercept(G1,G2)').exact).toBe('76/9');
    const m = statsDataOf({ x: [1, 2, 3, 4, 5, 6], y: [12, 15, 17, 21, 24, 27], groups: { G1: [1, 2, 3], G2: [4, 5, 6] }, fit: { kind: 'mayer', groups: ['G1', 'G2'] } });
    expect(q(m, 'fit(8)').exact).toBe('100/3');
    expect(q(m, 'fit(7/2)').exact).toBe('58/3');
  });
});

describe('engine.stats: decimals and ln (4s-ps-stat-2)', () => {
  it('part A and part B', () => {
    const a = statsDataOf({ x: [0, 1, 2, 3, 4, 5], y: ['2,4', '3,7', '5,5', '8,3', '12,6', '19,1'] });
    expect(q(a, 'mean(y)').exact).toBe('43/5');
    expect(q(a, 'cov').exact).toBe('113/12');
    expect(roundHalfUp(q(a, 'r').value, 3)).toEqual(frac(959, 1000));
    expect(q(a, 'a').exact).toBe('113/35');
    expect(q(a, 'b').exact).toBe('37/70');
    const b = statsDataOf({ x: [0, 1, 2, 3, 4, 5], y: ['0,88', '1,31', '1,70', '2,12', '2,53', '2,95'] });
    expect(q(b, 'cov').exact).toBe('481/400');
    expect(roundHalfUp(q(b, 'r').value, 4)).toEqual(frac(9999, 10000));
    expect(q(b, 'a').exact).toBe('1443/3500');
    expect(q(b, 'b').exact).toBe('619/700');
  });
});

describe('engine.stats: 3ème (T2 ch. 9)', () => {
  it('exercise 1: σ, G and the line through G with slope 4', () => {
    const d = statsDataOf({ x: [1, 2, 3, 4, 5, 6], y: [14, 17, 23, 26, 29, 35] });
    expect(q(d, 'var(x)').exact).toBe('35/12');
    expect(roundHalfUp(q(d, 'sd(x)').value, 2)).toEqual(frac(171, 100));
    expect(q(d, 'mean(y)').exact).toBe('24');
    expect(q(d, 'through(4)').exact).toBe('10');
    const t = statsDataOf({ x: [1, 2, 3, 4, 5, 6], y: [14, 17, 23, 26, 29, 35], fit: { kind: 'through', slope: 4 } });
    expect(q(t, 'fit(8)').exact).toBe('42');
  });
  it('exercise 2: marginal series with counts, G, Mayer', () => {
    const x = seriesOf([0, 2, 4, 6], [9, 15, 16, 10]);
    const y = seriesOf([3, 5, 7, 9], [9, 15, 15, 11]);
    expect(meanOf(x)).toEqual(frac(308, 100));
    expect(meanOf(y)).toEqual(frac(612, 100));
    expect(varianceOf(x)).toEqual(frac(40336, 10000));
    expect(varianceOf(y)).toEqual(frac(41856, 10000));
    expect(cumulativeCounts(y)).toEqual([9, 24, 39, 50]);
    expect(q(statsDataOf({ values: [0, 2, 4, 6], counts: [9, 15, 16, 10] }), 'count(4,6)').exact).toBe('26');
    expect([quartileOf(y, frac(1, 4)), medianOf(y), quartileOf(y, frac(3, 4))]).toEqual([frac(5), frac(7), frac(7)]);
  });
  it('Mayer on a cloud whose groups are the sorted halves', () => {
    const p = pairsOf([1, 2, 2, 3, 5, 6, 7, 8], [1960, 2040, 2060, 2040, 2500, 2540, 2600, 2620]);
    const G1 = meanPoint(groupOf(p, [1, 2, 3, 4]));
    const G2 = meanPoint(groupOf(p, [5, 6, 7, 8]));
    expect(G1).toEqual([frac(2), frac(2025)]);
    expect(G2).toEqual([frac(13, 2), frac(2565)]);
    expect(lineThrough(G1, G2)).toEqual({ a: frac(120), b: frac(1785) });
  });
});

describe('engine.stats: one series (2ème T2 ch. 10)', () => {
  const s = seriesOf([0, 1, 2, 3, 4, 5, 6, 7], [3, 6, 9, 11, 7, 5, 3, 1]);
  it('position and dispersion', () => {
    expect(meanOf(s)).toEqual(frac(3));
    expect(varianceOf(s)).toEqual(frac(26, 9));
    expect(medianOf(s)).toEqual(frac(3));
    expect(quartileOf(s, frac(1, 4))).toEqual(frac(2));
    expect(quartileOf(s, frac(3, 4))).toEqual(frac(4));
    expect(quartileOf(s, frac(1, 4), 'rank')).toEqual(frac(2));
    expect(modesOf(s)).toEqual([frac(3)]);
    expect(rangeOf(s)).toEqual(frac(7));
    expect(cumulativeCounts(s)).toEqual([3, 9, 18, 29, 36, 41, 44, 45]);
    const sd = Math.sqrt(26 / 9);
    expect(countBetween(s, 3 - sd, 3 + sd)).toBe(27);
  });
  it('classes: interpolation and unequal widths', () => {
    const c = classesOf([0, 10, 20, 30, 40, 50], [4, 20, 32, 16, 8]);
    expect(interpolate(c, frac(1, 2))).toEqual(frac(25));
    expect(interpolate(c, frac(1, 4))).toEqual(frac(18));
    expect(interpolate(c, frac(3, 4))).toEqual(frac(65, 2));
    const u = classesOf([0, 10, 20, 40, 60], [8, 12, 20, 10]);
    expect(histogramHeights(u, frac(10))).toEqual([frac(8), frac(12), frac(10), frac(5)]);
  });
});

describe('engine.stats: refusals', () => {
  it('names what is wrong', () => {
    expect(() => statsDataOf({ x: [1, 2], y: [1] })).toThrow(/same length/);
    expect(() => statsDataOf({ x: [1, 2, 3], y: [1, 2, 3], fit: { kind: 'mayer' } })).toThrow(/two groups/);
    expect(() => statQuantity(statsDataOf({ x: [1, 2], y: [3, 4] }), 'median(z)')).toThrow();
    expect(() => statQuantity(statsDataOf({ x: [1, 2], y: [3, 4] }), 'nope')).toThrow(/not a quantity/);
    expect(correlationOf(pairsOf([1, 2, 3], [2, 4, 6]))).toBeCloseTo(1, 12);
    expect(leastSquares(pairsOf([1, 2, 3], [2, 4, 6]))).toEqual({ a: frac(2), b: frac(0) });
    expect(roundHalfUp(0.125, 2)).toBeNull();
  });
});
