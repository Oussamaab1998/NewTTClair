/**
 * engine.conics (pack H4): the kind and elements of a conic from its
 * equation, checked on the programme's cases (docs/exercises/4s/…/CONIQUES.md).
 */
import { conicCoefficients, conicOf, conicPolylines, onConic, sameLine2, tangentAt } from './conics';

const close = (a: number | undefined, b: number) => expect(a).toBeCloseTo(b, 9);

describe('conics', () => {
  it('a parabola y² = 4x: vertex O, p = 2, F(1 ; 0), directrice x = −1, e = 1', () => {
    const k = conicOf('y^2 = 4x');
    expect(k.kind).toBe('parabola');
    expect(k.axis).toBe('x');
    close(k.centre[0], 0);
    close(k.p, 2);
    close(k.foci[0]![0], 1);
    close(k.foci[0]![1], 0);
    expect(sameLine2(k.directrices[0]!, { a: 1, b: 0, c: 1 })).toBe(true);
    expect(k.e).toBe(1);
  });
  it('a parabola opening down, not at the origin: x² − 2x + 8y − 7 = 0 ⟺ (x − 1)² = −8(y − 1)', () => {
    const k = conicOf('x² - 2x + 8y - 7 = 0');
    expect(k.kind).toBe('parabola');
    expect(k.axis).toBe('y');
    expect(k.opens).toBe(-1);
    close(k.centre[0], 1);
    close(k.centre[1], 1);
    close(k.p, 4);
    close(k.foci[0]![1], -1);
    expect(sameLine2(k.directrices[0]!, { a: 0, b: 1, c: -3 })).toBe(true);
  });
  it('an ellipse x²/4 + y² = 1: a = 2, b = 1, c = √3, F(±√3 ; 0), e = √3/2, directrices x = ±4/√3', () => {
    const k = conicOf('x^2/4 + y^2 = 1');
    expect(k.kind).toBe('ellipse');
    close(k.a, 2);
    close(k.b, 1);
    close(k.c, Math.sqrt(3));
    close(k.e, Math.sqrt(3) / 2);
    close(k.foci[0]![0], Math.sqrt(3));
    close(-k.directrices[0]!.c, 4 / Math.sqrt(3));
  });
  it('an ellipse with a vertical focal axis and a centre (1 ; −2)', () => {
    const k = conicOf('9(x-1)^2 + 4(y+2)^2 = 36');
    expect(k.kind).toBe('ellipse');
    expect(k.axis).toBe('y');
    close(k.a, 3);
    close(k.b, 2);
    close(k.foci[0]![1], -2 + Math.sqrt(5));
  });
  it('a hyperbola x² − y²/3 = 1: c = 2, e = 2, asymptotes y = ±√3 x', () => {
    const k = conicOf('x^2 - y^2/3 = 1');
    expect(k.kind).toBe('hyperbola');
    close(k.c, 2);
    close(k.e, 2);
    expect(k.asymptotes!.some(l => sameLine2(l, { a: Math.sqrt(3), b: -1, c: 0 }))).toBe(true);
    expect(k.asymptotes!.some(l => sameLine2(l, { a: -Math.sqrt(3), b: -1, c: 0 }))).toBe(true);
  });
  it('a circle is a circle (e = 0)', () => {
    const k = conicOf('x^2 + y^2 - 4x = 0');
    expect(k.kind).toBe('circle');
    close(k.a, 2);
    close(k.centre[0], 2);
  });
  it('the tangent at a point of the curve: y² = 4x at (4 ; 4) is x − 2y + 4 = 0', () => {
    const k = conicOf('y^2 = 4x');
    expect(onConic(k, 4, 4)).toBe(true);
    expect(sameLine2(tangentAt(k, 4, 4), { a: 1, b: -2, c: 4 })).toBe(true);
    expect(() => tangentAt(k, 1, 1)).toThrow(/not on the curve/);
  });
  it('refuses an xy term, a degree 3, a line, a point and nothing', () => {
    expect(() => conicCoefficients('xy = 1')).toThrow(/no xy/);
    expect(() => conicCoefficients('x^3 + y^2 = 1')).toThrow();
    expect(() => conicOf('2x + y = 1')).toThrow(/line/);
    expect(() => conicOf('x^2 + y^2 = 0')).toThrow(/point/);
    expect(() => conicOf('x^2 + y^2 = -1')).toThrow(/no point/);
  });
  it('draws: every point of the polylines is on the curve and in the box', () => {
    const box = { x0: -5, x1: 5, y0: -5, y1: 5 };
    for (const eq of ['y^2 = 4x', 'x^2/4 + y^2 = 1', 'x^2 - y^2/3 = 1', 'x² - 2x + 8y - 7 = 0']) {
      const k = conicOf(eq);
      const lines = conicPolylines(k, box);
      expect(lines.length).toBeGreaterThan(0);
      for (const [x, y] of lines.flat()) {
        expect(onConic(k, x, y, 1e-7)).toBe(true);
        expect(x).toBeGreaterThanOrEqual(-5 - 1e-9);
        expect(y).toBeLessThanOrEqual(5 + 1e-9);
      }
    }
    expect(conicPolylines(conicOf('x^2 - y^2/3 = 1'), box)).toHaveLength(2);
  });
});
