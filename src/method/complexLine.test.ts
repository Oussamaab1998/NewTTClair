/**
 * line.complex (pack J): the judge of complex lines, on lines of the mapped
 * exercises (4s-ct-cpx-1 … 5, 3s-gp-cx-1 … 4, the Bac papers).
 */
import { checkComplexSpec, judgeComplexLine, type ComplexSpec } from './complexLine';

const judge = (spec: ComplexSpec, raw: string, accepted: string[] = []) =>
  judgeComplexLine(spec, accepted, raw);

describe('values in algebraic form', () => {
  const square: ComplexSpec = { ref: '(1+5i)^2', form: 'algebraic' };

  test('(1 + 5i)² = 1 + 10i + 25i² = −24 + 10i finishes', () => {
    expect(judge(square, '(1+5i)^2 = 1+10i+25i^2 = -24+10i')).toEqual({
      kind: 'accepted',
      final: true,
      jumped: false,
    });
  });
  test('a right line not yet in algebraic form does not finish', () => {
    expect(judge(square, '(1+5i)^2 = 1+10i+25i^2')).toEqual({
      kind: 'accepted',
      final: false,
      jumped: false,
    });
    expect(judge(square, '1+10i-25', ['(1+5i)^2 = 1+10i+25i^2'])).toMatchObject({
      kind: 'accepted',
      final: false,
    });
  });
  test('the next line goes on from his last one', () => {
    expect(judge(square, '1+10i+25i^2 = -24+10i', ['(1+5i)^2 = 1+10i+25i^2'])).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  test('i² read as +1 is named', () => {
    expect(judge(square, '(1+5i)^2 = 1+10i+25i^2 = 26+10i')).toEqual({
      kind: 'mismatch',
      at: 2,
      slip: 'cx_i_squared',
    });
  });
  test('a typed line reads with ×, −, √ and spaces', () => {
    const s: ComplexSpec = { ref: '(sqrt(3)-i)^2', form: 'algebraic' };
    expect(judge(s, '(√3 − i)² '.replace('²', '^2') + '= 3 − 2√3i + i^2 = 2 − 2√3 i')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  test('a quotient by the conjugate', () => {
    const s: ComplexSpec = { ref: '(3+4i)/(1-2i)', form: 'algebraic', goals: ['-1+2i'] };
    expect(judge(s, '(3+4i)/(1-2i) = (3+4i)(1+2i)/((1-2i)(1+2i)) = (-5+10i)/5 = -1+2i')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    // (−5 + 10i)/5 is right but not in a + ib form
    expect(judge(s, '(3+4i)(1+2i)/5 = (-5+10i)/5')).toMatchObject({ kind: 'accepted', final: false });
  });
  test('a wrong first side and the opposite / conjugate slips', () => {
    expect(judge(square, '-24-10i')).toEqual({ kind: 'wrong', slip: 'cx_conjugate' });
    expect(judge(square, '24-10i')).toEqual({ kind: 'wrong', slip: 'cx_opposite' });
    expect(judge(square, '5')).toEqual({ kind: 'wrong' });
  });
  test('unreadable and unchanged', () => {
    expect(judge(square, '(1+5i')).toEqual({ kind: 'unreadable' });
    expect(judge(square, 'hello')).toEqual({ kind: 'unreadable' });
    expect(judge(square, '(1+5i)^2', ['(1+5i)^2'])).toEqual({ kind: 'unchanged' });
  });
});

describe('names, moduli and lengths', () => {
  const pts = { z_A: '2+3i', z_B: '1-2i', z_C: '-4-i' };

  test('BA = |z_A − z_B| = |1 + 5i| = √26 (4s-ct-cpx-1 2b)', () => {
    const s: ComplexSpec = { ref: 'abs(z_A-z_B)', names: pts, goals: ['sqrt(26)'] };
    expect(judge(s, '|z_A − z_B| = |1+5i| = √(1+25) = √26')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  test('modulus slips: no root, (ib)²', () => {
    const s: ComplexSpec = { ref: 'abs(1+5i)', goals: ['sqrt(26)'] };
    expect(judge(s, '|1+5i| = 1+25')).toEqual({ kind: 'mismatch', at: 1, slip: 'cx_modulus_no_root' });
    expect(judge(s, '|1+5i| = √(1-25)')).toEqual({ kind: 'mismatch', at: 1, slip: 'cx_modulus_with_i' });
    const t: ComplexSpec = { ref: 'abs(3+4i)', goals: ['5'] };
    expect(judge(t, '|3+4i| = √(9-16)')).toEqual({ kind: 'mismatch', at: 1, slip: 'cx_modulus_with_i' });
  });
  test('the product (z_C − z_B)·conj(z_A − z_B) = 26i (4s-ct-cpx-1 2c)', () => {
    const s: ComplexSpec = { ref: '(z_C-z_B)*conj(z_A-z_B)', names: pts, form: 'imaginary' };
    expect(
      judge(s, '(z_C − z_B)conj(z_A − z_B) = (−5+i)(1−5i) = −5+25i+i−5i^2 = 26i'),
    ).toMatchObject({ kind: 'accepted', final: true });
    // the bar notation reads too
    expect(judge(s, '(z_C − z_B)(z_A − z_B)̄ = (−5+i)(1−5i)')).toMatchObject({
      kind: 'accepted',
      final: false,
    });
  });
  test('z_D = z_A + z_C − z_B = −3 + 4i (4s-ct-cpx-1 3)', () => {
    const s: ComplexSpec = {
      ref: 'z_A+z_C-z_B',
      names: pts,
      form: 'algebraic',
    };
    expect(judge(s, 'z_A+z_C−z_B = 2+3i−4−i−1+2i = −3+4i')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(judge(s, 'z_A+z_C−z_B = −3−4i')).toMatchObject({ kind: 'mismatch', at: 1 });
  });
});

describe('exponential and trigonometric forms', () => {
  const a: ComplexSpec = {
    ref: 'a',
    names: { a: 'sqrt(3)+i' },
    form: 'exponential',
    given: true,
  };
  test('a = √3 + i = 2(√3/2 + i/2) = 2e^(iπ/6) finishes', () => {
    expect(judge(a, 'a = √3+i = 2(√3/2+i/2) = 2e^(iπ/6)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  test('the printed goal copied alone is skipped (Montrer que)', () => {
    expect(judge(a, 'a = 2e^(iπ/6)')).toEqual({ kind: 'skipped', what: 'start' });
  });
  test('a negative modulus is not the exponential form', () => {
    const b: ComplexSpec = { ref: '-sqrt(3)-i', form: 'exponential' };
    expect(judge(b, '-√3-i = -2e^(iπ/6)')).toMatchObject({ kind: 'accepted', final: false });
    expect(judge(b, '-√3-i = 2e^(-5iπ/6)')).toMatchObject({ kind: 'accepted', final: true });
  });
  test('the trigonometric form r(cos θ + i sin θ)', () => {
    const s: ComplexSpec = { ref: '1+i*sqrt(3)', form: 'trig' };
    expect(judge(s, '1+i√3 = 2(cos(π/3) + i sin(π/3))')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(judge(s, '1+i√3 = 2(cos(π/3) + i sin(π/6))')).toMatchObject({ kind: 'mismatch', at: 1 });
  });
  test('Moivre: a⁶ = 2⁶e^(iπ) = −64 (4s-ct-cpx-3 4a)', () => {
    const s: ComplexSpec = { ref: 'a^6', names: { a: 'sqrt(3)+i' }, form: 'algebraic' };
    expect(judge(s, 'a^6 = (2e^(iπ/6))^6 = 2^6 e^(iπ) = -64')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  test('c = (1 + √3) + i(√3 − 1) is in algebraic form, with |c| = 2√2', () => {
    const s: ComplexSpec = { ref: 'a+b', names: { a: '1+i*sqrt(3)', b: 'sqrt(3)-i' }, form: 'algebraic' };
    expect(judge(s, 'a+b = (1+√3) + i(√3−1)')).toMatchObject({ kind: 'accepted', final: true });
    const m: ComplexSpec = { ref: 'abs(c)', names: { c: '(1+sqrt(3))+i(sqrt(3)-1)' }, goals: ['2sqrt(2)'] };
    expect(judge(m, '|c| = √((1+√3)^2 + (√3−1)^2) = √8 = 2√2')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
});

describe('arguments modulo 2π', () => {
  const s: ComplexSpec = { ref: 'arg(a*b)', names: { a: 'sqrt(3)+i', b: '2i' }, angle: true, goals: ['2π/3'] };
  test('arg(ab) ≡ arg a + arg b ≡ π/6 + π/2 ≡ 2π/3 [2π]', () => {
    expect(judge(s, 'arg(ab) ≡ arg(a) + arg(b) ≡ π/6 + π/2 ≡ 2π/3 [2π]')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
  test('a measure off by 2π is still right; −2π/3 is the sign slip', () => {
    expect(judge(s, 'arg(ab) = 2π/3 + 2π')).toMatchObject({ kind: 'accepted' });
    expect(judge(s, 'arg(ab) ≡ -2π/3 [2π]')).toEqual({ kind: 'mismatch', at: 1, slip: 'cx_arg_sign' });
  });
  test('arg(−1 − i) is −3π/4, not π/4 (the arctan slip)', () => {
    const t: ComplexSpec = { ref: 'arg(-1-i)', angle: true };
    expect(judge(t, 'arg(-1-i) ≡ π/4 [2π]')).toEqual({ kind: 'mismatch', at: 1, slip: 'cx_arg_plus_pi' });
    expect(judge(t, 'arg(-1-i) ≡ -3π/4 [2π]')).toMatchObject({ kind: 'accepted', final: true });
  });
});

describe('lines with letters', () => {
  test('an identity in z, sampled (bac st 2023p 2b)', () => {
    const s: ComplexSpec = {
      ref: '(z-2i)(z^2-2(1+i)z-4i)',
      letters: [{ name: 'z', kind: 'complex' }],
      goals: ['z^3-(2+4i)z^2-4z-8'],
    };
    expect(
      judge(s, '(z−2i)(z^2−2(1+i)z−4i) = z^3 −2(1+i)z^2 −4iz −2iz^2 +4i(1+i)z +8i^2 = z^3-(2+4i)z^2-4z-8'),
    ).toMatchObject({ kind: 'accepted', final: true });
    expect(judge(s, '(z−2i)(z^2−2(1+i)z−4i) = z^3 −2(1+i)z^2 −4iz')).toMatchObject({
      kind: 'mismatch',
      at: 1,
    });
  });
  test('z = x + iy: z′ in x and y (4s-ct-cpx-5 2a)', () => {
    const s: ComplexSpec = {
      ref: "z'",
      letters: [
        { name: 'x', kind: 'real' },
        { name: 'y', kind: 'real' },
      ],
      names: { z: 'x+i*y', "z'": '(z-i)/(z+1)' },
      form: 'algebraic',
    };
    const line =
      "z' = (x+iy−i)/(x+1+iy) = (x+i(y−1))(x+1−iy)/((x+1)^2+y^2) = (x^2+x+y^2−y)/((x+1)^2+y^2) + i(−x+y−1)/((x+1)^2+y^2)";
    expect(judge(s, line)).toMatchObject({ kind: 'accepted', final: true });
  });
  test('a family in θ: 1 + e^(−iθ) = 2cos(θ/2)e^(−iθ/2) on ]0, π[ (bac st 2025c II.3a)', () => {
    const s: ComplexSpec = {
      ref: '1+e^(-iθ)',
      letters: [{ name: 'θ', kind: 'real', on: [0, Math.PI] }],
      form: 'exponential',
    };
    expect(
      judge(s, '1+e^(−iθ) = e^(−iθ/2)(e^(iθ/2)+e^(−iθ/2)) = 2cos(θ/2)e^(−iθ/2)'),
    ).toMatchObject({ kind: 'accepted', final: true });
  });
  test('the same writing with θ on ]π, 2π[ has a negative modulus: not finished', () => {
    const s: ComplexSpec = {
      ref: '1+e^(-iθ)',
      letters: [{ name: 'θ', kind: 'real', on: [Math.PI, 2 * Math.PI] }],
      form: 'exponential',
    };
    expect(judge(s, '1+e^(−iθ) = 2cos(θ/2)e^(−iθ/2)')).toMatchObject({ kind: 'accepted', final: false });
  });
});

describe('solution sets', () => {
  const s: ComplexSpec = {
    ref: '0',
    solutions: ['(-1-5i)/2+1/2', '(1+5i)/2+1/2'],
  };
  test('S = {…} and «z = … ou z = …»', () => {
    expect(judge(s, 'S = {5i/2 ; -5i/2}')).toMatchObject({ kind: 'wrong' });
    expect(judge(s, 'S = {1+5i/2 ; -5i/2}')).toMatchObject({ kind: 'accepted', final: true });
    expect(judge(s, 'S = {(2+5i)/2 ; -5i/2}')).toEqual({ kind: 'accepted', final: true, jumped: false });
    expect(judge(s, 'z = -5i/2 ou z = (2+5i)/2')).toEqual({ kind: 'accepted', final: true, jumped: false });
    expect(judge(s, 'S = {-5i/2}')).toEqual({ kind: 'wrong', slip: 'cx_missing_root' });
  });
});

describe('content check', () => {
  test('a goal must equal the ref and be in the form; a knownWrong must be wrong', () => {
    expect(checkComplexSpec({ ref: '(1+5i)^2', form: 'algebraic', goals: ['-24+10i'] })).toEqual([]);
    expect(checkComplexSpec({ ref: '(1+5i)^2', goals: ['24+10i'] })).toHaveLength(1);
    expect(checkComplexSpec({ ref: '(1+5i)^2', form: 'algebraic', goals: ['1+10i+25i^2'] })).toHaveLength(1);
    expect(
      checkComplexSpec({ ref: '(1+5i)^2', knownWrong: [{ expr: '-24+10i', id: 'x' }] }),
    ).toHaveLength(1);
  });
});
