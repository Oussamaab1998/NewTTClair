/**
 * The whole-number line judge (pack K, arithLine.ts), through the shared
 * dispatch of exprLine.ts, on the lines of the bank's corrigés.
 */
import { judgeExprLine, type ExprSpec } from './exprLine';
import type { ArithLineArg } from './arithLine';

const spec = (arith: ArithLineArg, knownWrong: ExprSpec['knownWrong'] = []): ExprSpec => ({
  variable: 'n',
  ref: '',
  goals: [],
  knownWrong,
  arith,
});
const judge = (a: ArithLineArg, raw: string, earlier: string[] = [], kw: ExprSpec['knownWrong'] = []) =>
  judgeExprLine(spec(a, kw), earlier, raw);
const ok = { kind: 'accepted', final: true, jumped: false };
const onTheWay = { kind: 'accepted', final: false, jumped: false };

describe('division lines', () => {
  const a: ArithLineArg = { kind: 'division', a: 2024, b: 17 };
  it('takes a = bq + r in either order', () => {
    expect(judge(a, '2024=17*119+1')).toEqual(ok);
    expect(judge(a, '2024 = 119 × 17 + 1')).toEqual(ok);
    expect(judge(a, '17*119+1=2024')).toEqual(ok);
  });
  it('names the rest too big or negative', () => {
    expect(judge(a, '2024=17*118+18')).toMatchObject({ kind: 'wrong', slip: 'ar_rest_too_big' });
    expect(judge(a, '2024=17*120-16')).toMatchObject({ kind: 'wrong', slip: 'ar_rest_negative' });
    expect(judge(a, '2024=17*119+2')).toMatchObject({ kind: 'mismatch' });
    expect(judge(a, '2024=8*253')).toMatchObject({ kind: 'wrong' });
  });
});

describe("Euclid's ladder", () => {
  const a: ArithLineArg = { kind: 'euclid', a: 1386, b: 588 };
  const rows = ['1386=588*2+210', '588=210*2+168', '210=168*1+42', '168=42*4'];
  it('is done when every row is written', () => {
    expect(judge(a, rows[0]!)).toEqual(onTheWay);
    expect(judge(a, rows[3]!, rows.slice(0, 3))).toEqual(ok);
    expect(judge(a, rows[2]!, [rows[0]!])).toEqual(onTheWay);
  });
  it('names a broken chain', () => {
    expect(judge(a, '1386=210*6+126')).toMatchObject({ kind: 'wrong', slip: 'ar_euclid_chain' });
    expect(judge(a, '1386=588*1+798')).toMatchObject({ kind: 'wrong', slip: 'ar_rest_too_big' });
  });
});

describe('values', () => {
  it('PGCD by any writing, a plain number at the end', () => {
    const a: ArithLineArg = { kind: 'value', target: '42' };
    expect(judge(a, 'PGCD(1386;588)=42')).toEqual(ok);
    expect(judge(a, '1386∧588=42')).toEqual(ok);
    expect(judge(a, 'd=42')).toEqual(ok);
    expect(judge(a, '6*7')).toEqual(onTheWay);
    expect(judge(a, 'PGCD(1386;588)=21')).toMatchObject({ kind: 'mismatch' });
    expect(judge(a, '19404', [], [{ expr: '19404', id: 'ar_gcd_lcm_swap' }])).toMatchObject({
      kind: 'wrong',
      slip: 'ar_gcd_lcm_swap',
    });
  });
  it('a product of primes', () => {
    const a: ArithLineArg = { kind: 'value', target: '19404', form: 'primes' };
    expect(judge(a, '19404=2^(2)*3^(2)*7^(2)*11')).toEqual(ok);
    expect(judge(a, '19404=4*4851')).toEqual(onTheWay);
  });
  it("Bézout's combination, read back up", () => {
    const a: ArithLineArg = { kind: 'value', target: '1', form: 'combo', combo: [17, 12] };
    expect(judge(a, '1=5-2*2=5-2*(12-2*5)=5*5-2*12=5*(17-12)-2*12=5*17-7*12')).toEqual(ok);
    expect(judge(a, '85-84=1')).toEqual(onTheWay);
  });
});

describe('sets and identities', () => {
  it('the divisors of 42 in any order', () => {
    const a: ArithLineArg = { kind: 'set', target: ['1', '2', '3', '6', '7', '14', '21', '42'] };
    expect(judge(a, 'D(42)={1;2;3;6;7;14;21;42}')).toEqual(ok);
    expect(judge(a, '{42;21;14;7;6;3;2;1}')).toEqual(ok);
    expect(judge(a, '{1;2;3;6;7;42}')).toMatchObject({ kind: 'wrong' });
  });
  it('n = 6q + 5: n² written 6(…) + 1', () => {
    const a: ArithLineArg = {
      kind: 'identity',
      letters: [{ name: 'q' }, { name: 'n', is: '6q+5' }],
      ref: 'n^2',
      mult: 6,
      rest: 1,
    };
    expect(judge(a, 'n^(2)=(6q+5)^(2)=36q^(2)+60q+25=6(6q^(2)+10q+4)+1')).toEqual(ok);
    expect(judge(a, '36q^(2)+60q+25')).toEqual(onTheWay);
    expect(judge(a, '36q^(2)+60q+25=6(6q^(2)+10q+3)+7')).toMatchObject({ kind: 'wrong', slip: 'ar_rest_too_big' });
    expect(judge(a, '(6q+5)^(2)=36q^(2)+25')).toMatchObject({ kind: 'mismatch' });
  });
});

describe('congruences', () => {
  it('2^2026 modulo 7, through the period', () => {
    const a: ArithLineArg = { kind: 'congruence', modulus: 7, ref: '2^(2026)', target: 2 };
    expect(judge(a, '2026=3*675+1')).toEqual(onTheWay);
    expect(judge(a, '2^(2026)=(2^(3))^(675)*2≡1^(675)*2≡2[7]')).toEqual(ok);
    expect(judge(a, '2^(2026)≡2 (mod 7)')).toEqual(ok);
    expect(judge(a, '2^(2026)≡2^(3)[7]')).toMatchObject({ kind: 'wrong', slip: 'ar_exponent_mod_n' });
    expect(judge(a, '2^(2026)≡4[7]')).toMatchObject({ kind: 'mismatch' });
    expect(judge(a, '2^(2026)≡2')).toEqual({ kind: 'unreadable' });
  });
  it('a letter on its residue class (n ≡ 2 [5])', () => {
    const a: ArithLineArg = {
      kind: 'congruence',
      modulus: 5,
      ref: 'n^2+n',
      target: 1,
      letters: [{ name: 'n', residue: 2, modulus: 5 }],
    };
    expect(judge(a, 'n^(2)+n≡2^(2)+2≡1[5]')).toEqual(ok);
    expect(judge(a, 'n^(2)+n≡6[5]')).toEqual(onTheWay);
  });
  it('for every n: 2^(3n+2) + 3 ≡ 0 [7]', () => {
    const a: ArithLineArg = {
      kind: 'congruence',
      modulus: 7,
      ref: '2^(3n+2)+3',
      target: 0,
      letters: [{ name: 'n' }],
    };
    expect(judge(a, '2^(3n+2)+3=(2^(3))^(n)*4+3≡4+3≡0[7]')).toEqual(ok);
    expect(judge(a, '2^(3n+2)+3≡2[7]')).toMatchObject({ kind: 'mismatch' });
  });
  it('a set of residues', () => {
    const a: ArithLineArg = { kind: 'residues', letter: 'k', modulus: 3, target: [0, 2] };
    expect(judge(a, 'k≡0[3]∨k≡2[3]')).toEqual(ok);
    expect(judge(a, 'k≡1[3]')).toMatchObject({ kind: 'wrong' });
  });
  it('divides, for every n', () => {
    const a: ArithLineArg = { kind: 'divides', d: 7, ref: '3^(2n+1)+2^(n+2)', letters: [{ name: 'n' }] };
    expect(judge(a, '7∣3^(2n+1)+2^(n+2)')).toEqual(ok);
    expect(judge(a, '5∣3^(2n+1)+2^(n+2)')).toMatchObject({ kind: 'wrong' });
  });
});

describe('solutions of 17x − 12y = 3', () => {
  const a: ArithLineArg = { kind: 'solutions', a: 17, b: -12, c: 3 };
  it('any letter, any base point', () => {
    expect(judge(a, 'S={(3+12k;4+17k),k∈ℤ}')).toEqual(ok);
    expect(judge(a, 'S={(15+12m;21+17m)}')).toEqual(ok);
    expect(judge(a, '(x;y)=(3-12k;4-17k)')).toEqual(ok);
  });
  it('names the slips', () => {
    expect(judge(a, 'S={(3+24k;4+34k)}')).toMatchObject({ kind: 'wrong', slip: 'ar_dioph_not_divided' });
    expect(judge(a, 'S={(3+12k;4-17k)}')).toMatchObject({ kind: 'wrong', slip: 'ar_dioph_sign' });
  });
  it('the couples in a window', () => {
    const w: ArithLineArg = { kind: 'set', couples: true, target: ['3;4', '15;21', '27;38', '39;55'] };
    expect(judge(w, 'S={(3;4);(15;21);(27;38);(39;55)}')).toEqual(ok);
    expect(judge(w, '{(3;4);(15;21)}')).toMatchObject({ kind: 'wrong' });
  });
});
