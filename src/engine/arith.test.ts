/**
 * engine.arith (pack K): the values of the bank's corrigés
 * (docs/exercises/3s/3s-discret/ARITHMETIQUE.md, 4s/4s-espace-arithmetique/ARITHMETIQUE.md),
 * recomputed here, never copied as facts.
 */
import {
  bezout,
  big,
  crt,
  dioph,
  divisorCount,
  divisors,
  divmod,
  euclidSteps,
  evalInt,
  evalMod,
  factorise,
  fromBase,
  gcd,
  inverseMod,
  isDecimal,
  isPlainNumber,
  isPrime,
  isPrimeProduct,
  lcm,
  longDivision,
  mod,
  modPow,
  powerCycle,
  readIntExpr,
  sameInt,
  solveLinearCongruence,
  toBase,
} from './arith';

const B = (n: number) => big(n);
const nums = (xs: bigint[]) => xs.map(Number);

describe('division, PGCD, PPCM', () => {
  it('divides with 0 ≤ r < b, negatives too', () => {
    expect(divmod(B(2024), B(17))).toEqual({ q: B(119), r: B(1) });
    expect(divmod(B(-17), B(5))).toEqual({ q: B(-4), r: B(3) });
    expect(mod(B(-1), B(7))).toBe(B(6));
  });
  it('ari-1: 1386 ∧ 588 = 42 by the ladder, PPCM 19404', () => {
    const rows = euclidSteps(B(1386), B(588));
    expect(rows.map(r => [r.a, r.b, r.q, r.r].map(Number))).toEqual([
      [1386, 588, 2, 210],
      [588, 210, 2, 168],
      [210, 168, 1, 42],
      [168, 42, 4, 0],
    ]);
    expect(gcd(B(1386), B(588))).toBe(B(42));
    expect(lcm(B(1386), B(588))).toBe(B(19404));
  });
  it('primes, factorisation, divisors', () => {
    expect(isPrime(B(97))).toBe(true);
    expect(isPrime(B(91))).toBe(false);
    expect(factorise(B(19404)).map(f => [Number(f.p), f.e])).toEqual([
      [2, 2],
      [3, 2],
      [7, 2],
      [11, 1],
    ]);
    expect(nums(divisors(B(42)))).toEqual([1, 2, 3, 6, 7, 14, 21, 42]);
    expect(divisorCount(B(360))).toBe(24);
  });
});

describe('Bézout and ax + by = c', () => {
  it('17u − 12v = 1 (4s ex3)', () => {
    const { u, v, d } = bezout(B(17), B(-12));
    expect(d).toBe(B(1));
    expect(B(17) * u - B(12) * v).toBe(B(1));
  });
  it('(E) 17x − 12y = 3: the solutions are (3 + 12k, 4 + 17k)', () => {
    const s = dioph(B(17), B(-12), B(3))!;
    expect(s).toEqual({ x0: B(3), y0: B(4), dx: B(-12), dy: B(-17) });
    for (let k = -5; k <= 5; k += 1) {
      const x = s.x0 + s.dx * B(k);
      const y = s.y0 + s.dy * B(k);
      expect(B(17) * x - B(12) * y).toBe(B(3));
    }
    expect(dioph(B(6), B(4), B(3))).toBeNull();
  });
});

describe('congruences', () => {
  it('powers modulo n, cycles', () => {
    expect(modPow(B(2), B(2026), B(7))).toBe(B(2));
    expect(modPow(B(3), B(2024), B(5))).toBe(B(1));
    expect(powerCycle(B(2), B(7))).toEqual({ residues: [B(1), B(2), B(4)], start: 0, period: 3 });
    expect(powerCycle(B(2), B(12)).start).toBe(2);
  });
  it('inverses, ax ≡ b, systems', () => {
    expect(inverseMod(B(3), B(11))).toBe(B(4));
    expect(inverseMod(B(4), B(10))).toBeNull();
    expect(nums(solveLinearCongruence(B(2), B(2), B(3)))).toEqual([1]);
    expect(nums(solveLinearCongruence(B(4), B(2), B(6)))).toEqual([2, 5]);
    expect(solveLinearCongruence(B(4), B(1), B(6))).toEqual([]);
    expect(crt(B(2), B(3), B(3), B(5))).toEqual({ r: B(8), m: B(15) });
    expect(crt(B(1), B(4), B(2), B(6))).toBeNull();
  });
  it('squares modulo 5 (4s ex1 3a)', () => {
    const e = readIntExpr('x^(2)', ['x'])!;
    expect([0, 1, 2, 3, 4].map(x => Number(evalMod(e, B(5), { x: B(x) })))).toEqual([0, 1, 4, 4, 1]);
  });
});

describe('bases and long division', () => {
  it('bases 2 … 16', () => {
    expect(toBase(B(45), 2)).toBe('101101');
    expect(fromBase('101101', 2)).toBe(B(45));
    expect(toBase(B(255), 16)).toBe('FF');
    expect(fromBase('12', 2)).toBeNull();
  });
  it('long division: 1/8 ends, 1/7 has a period of 6', () => {
    expect(longDivision(B(1), B(8))).toMatchObject({ digits: [1, 2, 5], ends: true });
    const s = longDivision(B(1), B(7));
    expect(s.digits).toEqual([1, 4, 2, 8, 5, 7]);
    expect(s.periodFrom).toBe(0);
    expect(isDecimal(B(3), B(40))).toBe(true);
    expect(isDecimal(B(1), B(6))).toBe(false);
    expect(isDecimal(B(3), B(6))).toBe(true);
  });
});

describe('the whole-number reader', () => {
  const v = (s: string, env: Record<string, number> = {}) => {
    const e = readIntExpr(s, Object.keys(env));
    expect(e).not.toBeNull();
    return Number(evalInt(e!, Object.fromEntries(Object.entries(env).map(([k, x]) => [k, B(x)]))));
  };
  it('reads the pad’s lines', () => {
    expect(v('17*119+1')).toBe(2024);
    expect(v('6(6q^(2)+10q+4)+1', { q: 2 })).toBe(6 * (24 + 20 + 4) + 1);
    expect(v('n(n+1)(n+2)', { n: 3 })).toBe(60);
    expect(v('PGCD(1386;588)')).toBe(42);
    expect(v('pgcd(1386,588)')).toBe(42);
    expect(v('1386∧588')).toBe(42);
    expect(v('12∨8')).toBe(24);
    expect(v('-3^(2)')).toBe(-9);
    expect(v('2^(3n+2)+3', { n: 1 })).toBe(35);
    expect(v('5×17−12×7')).toBe(1);
  });
  it('refuses what is not a whole-number line', () => {
    expect(readIntExpr('2,5')).toBeNull();
    expect(readIntExpr('3/4')).toBeNull();
    expect(readIntExpr('n+1')).toBeNull();
    expect(readIntExpr('2^(3)5')).toBeNull();
    expect(readIntExpr('(1+2')).toBeNull();
  });
  it('compares huge sides without computing them', () => {
    const a = readIntExpr('(3^(4))^(506)')!;
    const b = readIntExpr('3^(2024)')!;
    expect(sameInt(a, b)).toBe(true);
    const c = readIntExpr('2^(2^(20))')!;
    const d = readIntExpr('4^(2^(19))')!;
    expect(sameInt(c, d)).toBe(true);
    expect(sameInt(c, readIntExpr('4^(2^(19))+1')!)).toBe(false);
  });
  it('knows a plain number and a prime product', () => {
    expect(isPlainNumber(readIntExpr('-42')!)).toBe(true);
    expect(isPlainNumber(readIntExpr('40+2')!)).toBe(false);
    expect(isPrimeProduct(readIntExpr('2^(2)*3^(2)*7^(2)*11')!)).toBe(true);
    expect(isPrimeProduct(readIntExpr('4*9*49*11')!)).toBe(false);
    expect(isPrimeProduct(readIntExpr('2*2*3')!)).toBe(false);
  });
});
