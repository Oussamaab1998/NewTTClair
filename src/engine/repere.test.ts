import {
  equationForm,
  linkHolds,
  readEquation,
  readRepLine,
  readRepSide,
  repLatex,
  repScope,
  repSlip,
  repValue,
  sameEquation,
  sameFinalForm,
  isRepLine,
  repLooseLatex,
  type RepAst,
} from './repere';

// 1s-repere-3: A(−2 ; 1), B(2 ; 3), C(4 ; −1), K = A*C, D with →AD = →BC.
const coords = new Map<string, readonly [number, number]>([
  ['A', [-2, 1]],
  ['B', [2, 3]],
  ['C', [4, -1]],
  ['K', [1, 0]],
  ['D', [0, -3]],
  ['M', [0, 0]],
]);
const S = repScope(coords);
const side = (t: string, s = S): RepAst => {
  const a = readRepSide(t, s);
  if (!a) {
    throw new Error(`does not read: ${t}`);
  }
  return a;
};

describe('engine.repere: reading', () => {
  it('reads the components as a column, a row with ; or , and the paper notation', () => {
    expect(repValue(side('col(4;2)'), S)).toEqual([4, 2]);
    expect(repValue(side('(4 ; 2)'), S)).toEqual([4, 2]);
    expect(repValue(side('(4, 2)'), S)).toEqual([4, 2]);
    expect(repValue(side('(2,5 ; 1)'), S)).toEqual([2.5, 1]);
    expect(repValue(side('vec(AB)'), S)).toEqual([4, 2]);
    expect(repValue(side('vec(AB)(4;2)'), S)).toEqual([4, 2]);
    expect(repValue(side('\\overrightarrow{BC}'), S)).toEqual([2, -4]);
    expect(repValue(side('col(2-(-2);3-1)'), S)).toEqual([4, 2]);
    expect(repValue(side('\\binom{2 − (−2)}{3 − 1}'), S)).toEqual([4, 2]);
  });
  it('reads points, coordinates, distances, roots, powers and det', () => {
    expect(repValue(side('K'), S)).toEqual([1, 0]);
    expect(repValue(side('K(1;0)'), S)).toEqual([1, 0]);
    expect(repValue(side('x_K'), S)).toBe(1);
    expect(repValue(side('(x_A + x_C)/2'), S)).toBe(1);
    expect(repValue(side('AB'), S)).toBeCloseTo(Math.sqrt(20), 12);
    expect(repValue(side('√(4² + 2²)'), S)).toBeCloseTo(Math.sqrt(20), 12);
    expect(repValue(side('sqrt(4^(2)+2^(2))'), S)).toBeCloseTo(Math.sqrt(20), 12);
    expect(repValue(side('2√5'), S)).toBeCloseTo(Math.sqrt(20), 12);
    expect(repValue(side('det(vec(AB), vec(AC))'), S)).toBe(4 * -2 - 2 * 6);
    expect(repValue(side('‖vec(AB)‖'), S)).toBeCloseTo(Math.sqrt(20), 12);
  });
  it('does not read what is not of the figure', () => {
    expect(readRepSide('vec(AZ)', S)).toBeNull();
    expect(readRepSide('ABC', S)).toBeNull();
    expect(readRepSide('(1;', S)).toBeNull();
    expect(repValue(side('vec(AB) + 2'), S)).toBeNull();
  });
});

describe('engine.repere: links and slips', () => {
  it('judges the components of 1s-repere-3 Q2', () => {
    const [a, b, c] = readRepLine('vec(AB) = col(2-(-2);3-1) = col(4;2)', S)!;
    expect(linkHolds(a!, b!, S)).toBe('yes');
    expect(linkHolds(b!, c!, S)).toBe('yes');
    // x_B − x_C for →BC (mockup A): the components in the wrong order.
    expect(linkHolds(side('vec(BC)'), side('col(2-4;3-(-1))'), S)).toBe('no');
    expect(repSlip(side('vec(BC)'), side('col(2-4;3-(-1))'), S)).toBe('rep_order');
    expect(repSlip(side('vec(BC)'), side('col(-4;2)'), S)).toBe('rep_swap');
  });
  it('names the distance without its root, the midpoint without its 2, det as xy′ + x′y', () => {
    expect(repSlip(side('AB'), side('20'), S)).toBe('rep_no_root');
    expect(repSlip(side('K'), side('(2;0)'), S)).toBe('rep_mid_half');
    expect(repSlip(side('x_K'), side('-2+4'), S)).toBe('rep_mid_half');
    expect(repSlip(side('det(vec(AB);vec(AC))'), side('4*(-2)+2*6'), S)).toBe('rep_det_plus');
    expect(repSlip(side('AB'), side('7'), S)).toBeNull();
  });
  it('with D(x ; y) unknown: identities must hold everywhere, equations at the point', () => {
    const U = repScope(coords, { unknown: 'D' });
    expect(linkHolds(side('vec(AD)', U), side('(x+2;y-1)', U), U)).toBe('yes');
    // True at D(0 ; −3) only by chance: an identity is asked.
    expect(linkHolds(side('vec(AD)', U), side('(2x+2;y-1)', U), U)).toBe('no');
    expect(linkHolds(side('vec(AD)', U), side('vec(BC)', U), U)).toBe('yes');
    expect(linkHolds(side('x+2', U), side('2', U), U)).toBe('yes');
    expect(linkHolds(side('y-1', U), side('-4', U), U)).toBe('yes');
    expect(linkHolds(side('x', U), side('4', U), U)).toBe('no');
    expect(linkHolds(side('D', U), side('(0;-3)', U), U)).toBe('yes');
  });
  it('compares final forms written, not values', () => {
    expect(sameFinalForm(side('col(4;2)'), side('(4;2)'))).toBe(true);
    expect(sameFinalForm(side('K(1;0)'), side('(1;0)'))).toBe(true);
    expect(sameFinalForm(side('col(2-(-2);3-1)'), side('(4;2)'))).toBe(false);
    expect(sameFinalForm(side('2√5'), side('2sqrt(5)'))).toBe(true);
    expect(sameFinalForm(side('√20'), side('2sqrt(5)'))).toBe(false);
  });
});

describe('engine.repere: equations in a free point', () => {
  // 2s-gan-1 2a style: (AB) with A(−2 ; 1), B(2 ; 3): x − 2y + 4 = 0.
  const F = repScope(coords, { free: 'M' });
  const eq = (t: string): readonly [RepAst, RepAst] => {
    const e = readEquation(t, F);
    if (!e) {
      throw new Error(`does not read: ${t}`);
    }
    return e;
  };
  const same = (x: string, y: string): boolean => {
    const [a, b] = eq(x);
    const [c, d] = eq(y);
    return sameEquation(a, b, c, d, F);
  };
  it('a line is a set: proportional equations are the same', () => {
    expect(same('x - 2y + 4 = 0', '2x - 4y + 8 = 0')).toBe(true);
    expect(same('y = 1/2x + 2', 'x - 2y + 4 = 0')).toBe(true);
    expect(same('det(vec(AM), vec(AB)) = 0', 'x - 2y + 4 = 0')).toBe(true);
    expect(same('(x+2)*2 - (y-1)*4 = 0', 'x - 2y + 4 = 0')).toBe(true);
    expect(same('x - 2y - 4 = 0', 'x - 2y + 4 = 0')).toBe(false);
    expect(same('x + 2y + 4 = 0', 'x - 2y + 4 = 0')).toBe(false);
  });
  it('a circle: centre and radius, expanded', () => {
    expect(same('(x-1)^2 + (y+2)^2 = 9', 'x^2 + y^2 - 2x + 4y - 4 = 0')).toBe(true);
    expect(same('(x-1)² + (y+2)² = 9', 'x² + y² - 2x + 4y + 4 = 0')).toBe(false);
  });
  it('knows the final forms', () => {
    const f = (t: string, form: Parameters<typeof equationForm>[2]) => {
      const [a, b] = eq(t);
      return equationForm(a, b, form);
    };
    expect(f('x - 2y + 4 = 0', 'cartesian')).toBe(true);
    expect(f('-2y + x + 4 = 0', 'line')).toBe(true);
    expect(f('(x+2)*2 - (y-1)*4 = 0', 'cartesian')).toBe(false);
    expect(f('y = 1/2x + 2', 'reduced')).toBe(true);
    expect(f('y = 1/2x + 2', 'cartesian')).toBe(false);
    expect(f('x = 3', 'line')).toBe(true);
    expect(f('(x-1)^2 + (y+2)^2 = 9', 'centre')).toBe(true);
    expect(f('x^2 + y^2 - 2x + 4y - 4 = 0', 'expanded')).toBe(true);
    expect(f('x^2 + y^2 - 2x + 4y - 4 = 0', 'centre')).toBe(false);
  });
});

describe('engine.repere: LaTeX', () => {
  it('draws the column as a binom and the vector with its arrow', () => {
    expect(repLatex(side('vec(AB)'))).toBe('\\overrightarrow{AB}');
    expect(repLatex(side('col(4;2)'))).toBe('\\binom{4}{2}');
    expect(isRepLine('vec(AB) = col(4;2)')).toBe(true);
    expect(isRepLine('vec(AB) = vec(AC) + vec(CB)')).toBe(false);
    expect(repLooseLatex('vec(BC) = col(2-4;3-(-1))')).toBe('\\overrightarrow{BC} = \\binom{2 - 4}{3 - \\left(-1\\right)}');
  });
});
