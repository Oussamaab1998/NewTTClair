import * as Q from './rational';
import {
  angleFromRatio,
  angleOf,
  congruent,
  degreesToPi,
  directionsOf,
  exactTrig,
  formEquals,
  familyDiff,
  numberOf,
  periodOf,
  piCoef,
  piText,
  pointsIn,
  principal,
  readEquation,
  sameFamilies,
  simplify,
  solveEquation,
  trigValue,
  TRIG_FNS,
  vectorAngle,
  type Family,
} from './trig';

const f = (n: number, d = 1) => Q.frac(n, d);
const fam = (bn: number, bd: number, pn: number, pd = 1): Family => ({
  base: f(bn, bd),
  period: f(pn, pd),
});

describe('angles as multiples of π', () => {
  it('reads a multiple of π', () => {
    expect(piCoef(Math.PI / 12)).toEqual([1, 12]);
    expect(piCoef((29 * Math.PI) / 3)).toEqual([29, 3]);
    expect(piCoef(1)).toBeNull();
    expect(angleOf('-43*pi/4')).toEqual([-43, 4]);
  });

  it('gives the principal measure (3s-gp-ao-1 1a, 3s-gp-ao-3 1, 3s-gp-tr-3 1)', () => {
    expect(principal(f(29, 3))).toEqual([-1, 3]);
    expect(principal(f(-43, 4))).toEqual([-3, 4]);
    expect(principal(f(37, 4))).toEqual([-3, 4]);
    expect(principal(f(-53, 6))).toEqual([-5, 6]);
    expect(principal(f(2026, 3))).toEqual([-2, 3]);
    expect(principal(f(47, 6))).toEqual([-1, 6]);
    expect(principal(f(-22, 3))).toEqual([2, 3]);
    expect(principal(f(1001, 4))).toEqual([1, 4]);
    // ]−π, π]: π stays, −π becomes π.
    expect(principal(f(1))).toEqual([1, 1]);
    expect(principal(f(-1))).toEqual([1, 1]);
    expect(piText(f(-3, 4))).toBe('-3π/4');
  });

  it('decides congruences', () => {
    expect(congruent(f(29, 3), f(-1, 3))).toBe(true);
    expect(congruent(f(29, 3), f(2, 3))).toBe(false);
    expect(congruent(f(7, 12), f(-5, 12), f(1))).toBe(true);
  });

  it('converts degrees (2s-t1-ch09-1 1a)', () => {
    expect(degreesToPi(f(15))).toEqual([1, 12]);
    expect(degreesToPi(f(135))).toEqual([3, 4]);
  });
});

describe('remarkable values', () => {
  it('knows every multiple of π/12, with the right sign', () => {
    for (let k = -24; k <= 24; k++) {
      const q = f(k, 12);
      for (const fn of TRIG_FNS) {
        const form = exactTrig(fn, q);
        const v = trigValue(fn, q);
        if (Number.isNaN(v)) {
          expect(form).toBeNull();
        } else {
          expect(form).not.toBeNull();
          expect(formEquals(form!, v)).toBe(true);
        }
      }
    }
  });

  it('knows π/5, π/8, π/10 (3s-gp-tr-2, 3s-gp-tr-5, 3s-gp-tr-8)', () => {
    expect(exactTrig('cos', f(1, 5))).toBe('(1+sqrt(5))/4');
    expect(exactTrig('cos', f(2, 5))).toBe('(sqrt(5)-1)/4');
    expect(formEquals(exactTrig('cos', f(4, 5))!, Math.cos((4 * Math.PI) / 5))).toBe(true);
    expect(formEquals(exactTrig('sin', f(1, 10))!, Math.sin(Math.PI / 10))).toBe(true);
    expect(formEquals(exactTrig('cos', f(3, 8))!, Math.cos((3 * Math.PI) / 8))).toBe(true);
    expect(exactTrig('cos', f(1, 7))).toBeNull();
  });

  it('cos(π/12) as the books write it (3s-gp-tr-1 1a, 3s-gp-tr-7 4b)', () => {
    expect(formEquals('(sqrt(6)+sqrt(2))/4', trigValue('cos', f(1, 12)))).toBe(true);
    expect(formEquals('2-sqrt(3)', trigValue('tan', f(1, 12)))).toBe(true);
    expect(formEquals('-(sqrt(6)-sqrt(2))/4', trigValue('cos', f(7, 12)))).toBe(true);
  });
});

describe('the other ratios from one ratio', () => {
  it('sin a = 3/5 on ]π/2, π[ (the pilot 3s-gp-tr-6 B1)', () => {
    const a = angleFromRatio('sin', 3 / 5, { from: f(1, 2), to: f(1) });
    expect(Math.cos(a)).toBeCloseTo(-4 / 5, 12);
    expect(Math.tan(a)).toBeCloseTo(-3 / 4, 12);
    expect(Math.sin(2 * a)).toBeCloseTo(-24 / 25, 12);
    expect(Math.cos(2 * a)).toBeCloseTo(7 / 25, 12);
    expect(formEquals('-(4+3*sqrt(3))/10', Math.cos(a + Math.PI / 3))).toBe(true);
    expect(formEquals('7*sqrt(2)/10', Math.sin(a - Math.PI / 4))).toBe(true);
  });

  it('refuses an arc with no or two such angles', () => {
    expect(() => angleFromRatio('sin', 3 / 5, { from: f(0), to: f(1) })).toThrow(/2 solutions/);
    expect(() => angleFromRatio('cos', 3 / 5, { from: f(1, 2), to: f(1) })).toThrow(/0 solutions/);
  });
});

describe('equations', () => {
  it('cos x = −√3/2 on [0, π] (2s-trig-1 4a)', () => {
    const s = solveEquation(readEquation('cos(x)=-sqrt(3)/2'));
    expect(sameFamilies(s, [fam(5, 6, 2), fam(-5, 6, 2)])).toBe(true);
    expect(pointsIn(s, { from: f(0), to: f(1), closed: [true, true] })).toEqual([[5, 6]]);
  });

  it('tan x = −√3/3 (2s-trig-1 4c) and tan x = −√3 (3s-gp-tr-1 3c)', () => {
    const s = solveEquation(readEquation('tan(x)=-sqrt(3)/3'));
    expect(s).toEqual([fam(-1, 6, 1)]);
    const t = solveEquation(readEquation('tan(x)=-sqrt(3)'));
    expect(pointsIn(t, { from: f(-1), to: f(1), closed: [false, true] })).toEqual([
      [-1, 3],
      [2, 3],
    ]);
  });

  it('cos(2x + π/3) = −1/2 (3sab-trf-2 3a): x = π/6 + kπ or x = −π/2 + kπ', () => {
    const s = solveEquation(readEquation('cos(2*x+pi/3)=-1/2'));
    expect(sameFamilies(s, [fam(1, 6, 1), fam(-1, 2, 1)])).toBe(true);
    expect(pointsIn(s, { from: f(0), to: f(1), closed: [true, true] })).toEqual([
      [1, 6],
      [1, 2],
    ]);
  });

  it('cos 4x = cos(π/2 − x) (3s-gp-tr-5 1a) and cos 4x = sin x', () => {
    const want = [fam(1, 10, 2, 5), fam(-1, 6, 2, 3)];
    expect(sameFamilies(solveEquation(readEquation('cos(4*x)=cos(pi/2-x)')), want)).toBe(true);
    expect(sameFamilies(solveEquation(readEquation('cos(4*x)=sin(x)')), want)).toBe(true);
    expect(
      pointsIn(want, { from: f(0), to: f(1), closed: [true, true] }),
    ).toEqual([
      [1, 10],
      [1, 2],
      [9, 10],
    ]);
  });

  it('sin 3x = sin 2x (3s-gp-tr-2 2a): x = 2kπ or x = π/5 + 2kπ/5', () => {
    const s = solveEquation(readEquation('sin(3*x)=sin(2*x)'));
    expect(sameFamilies(s, [fam(0, 1, 2), fam(1, 5, 2, 5)])).toBe(true);
  });

  it('cos 2x = cos(π/2 − x) (3s-gp-tr-4 3b)', () => {
    const s = solveEquation(readEquation('cos(2*x)=cos(pi/2-x)'));
    expect(sameFamilies(s, [fam(1, 6, 2, 3), fam(-1, 2, 2)])).toBe(true);
    // x = −π/2 + 2kπ is already in π/6 + 2kπ/3 (k = −1): one family is enough.
    expect(sameFamilies(s, [fam(1, 6, 2, 3)])).toBe(true);
  });

  it('cos 2x = √2/2 (3s-gp-tr-3 4d): ±π/8 + kπ', () => {
    const s = solveEquation(readEquation('cos(2*x)=sqrt(2)/2'));
    expect(sameFamilies(s, [fam(1, 8, 1), fam(-1, 8, 1)])).toBe(true);
    expect(pointsIn(s, { from: f(0), to: f(1), closed: [true, true] })).toEqual([
      [1, 8],
      [7, 8],
    ]);
  });

  it('finds what is missing from a set (a family forgotten)', () => {
    const d = familyDiff([fam(1, 6, 2)], [fam(1, 6, 2), fam(5, 6, 2)]);
    expect(d.missing).toEqual([[5, 6]]);
    expect(d.extra).toEqual([]);
  });

  it('merges families into the simplest writing', () => {
    expect(simplify([fam(1, 4, 1), fam(3, 4, 1)])).toEqual([fam(1, 4, 1, 2)]);
    expect(simplify([fam(0, 1, 2), fam(1, 1, 2)])).toEqual([fam(0, 1, 1)]);
  });

  it('refuses an equation with no remarkable angle, and a bad left side', () => {
    expect(() => solveEquation(readEquation('cos(x)=1/3'))).toThrow(/remarkable/);
    expect(() => readEquation('2*cos(x)=1')).toThrow(/left side/);
    expect(solveEquation(readEquation('sin(x)=2'))).toEqual([]);
  });

  it('gives periods (3sab-trf-3 1)', () => {
    expect(periodOf('cos', f(3))).toEqual([2, 3]);
    expect(periodOf('sin', f(2))).toEqual([1, 1]);
    expect(periodOf('cos', f(1, 2))).toEqual([4, 1]);
    expect(periodOf('tan', f(2))).toEqual([1, 2]);
  });
});

describe('oriented angles of vectors', () => {
  // 3s-gp-ao-3 2: (u, v) ≡ π/3 and (u, w) ≡ −3π/4 (our own numbers).
  const dir = directionsOf({ '(u,v)': 'pi/3', '(u,w)': '-3*pi/4' });

  it('derives the other angles by Chasles', () => {
    // (v, w) = (v, u) + (u, w) = −π/3 − 3π/4 = −13π/12 ≡ 11π/12.
    expect(principal(vectorAngle(dir, { coef: 1, name: 'v' }, { coef: 1, name: 'w' }))).toEqual([
      11,
      12,
    ]);
    // (−u, v) adds π: π/3 + π ≡ −2π/3.
    expect(principal(vectorAngle(dir, { coef: -1, name: 'u' }, { coef: 1, name: 'v' }))).toEqual([
      -2,
      3,
    ]);
    // (2v, −5w): opposite signs add π; 11π/12 + π ≡ −π/12.
    expect(principal(vectorAngle(dir, { coef: 2, name: 'v' }, { coef: -5, name: 'w' }))).toEqual([
      -1,
      12,
    ]);
  });

  it('refuses given angles that disagree or leave a vector out', () => {
    expect(() =>
      directionsOf({ '(u,v)': 'pi/3', '(v,w)': 'pi/3', '(u,w)': 'pi/2' }),
    ).toThrow(/disagree/);
    expect(() => directionsOf({ '(u,v)': 'pi/3', '(w,z)': 'pi/3' })).toThrow(/not tied/);
  });

  it('reads the content numbers', () => {
    expect(numberOf('sqrt(3)/2')).toBeCloseTo(Math.sqrt(3) / 2, 14);
  });
});
