import { shownRule } from '../../../../formulas/display';
import { THEMES } from '../../../../formulas/themes';
import { parseLatexSubset } from '../../../../lesson/math/latexSubset';
import { fitFormula, splitAtEquals } from './fit';

describe('a long formula: smaller, then two lines after "=", then a scroll', () => {
  it('fits at the base size when there is room', () => {
    expect(fitFormula(300, { whole: 200, lines: null }, 26, 16)).toEqual({ kind: 'one', size: 26 });
  });

  it('shrinks first, in half-point steps, never below the minimum', () => {
    const fit = fitFormula(300, { whole: 400, lines: [220, 200] }, 26, 16);
    expect(fit.kind).toBe('one');
    expect(fit.size).toBeLessThan(26);
    expect(fit.size).toBeGreaterThanOrEqual(16);
    expect(fit.size * 2).toBe(Math.round(fit.size * 2));
  });

  it('then breaks after "=" when one line would be too small', () => {
    expect(fitFormula(300, { whole: 700, lines: [300, 380] }, 26, 16)).toMatchObject({ kind: 'two' });
  });

  it('then scrolls at the minimum, the last resort', () => {
    expect(fitFormula(300, { whole: 900, lines: [600, 600] }, 26, 16)).toEqual({ kind: 'scroll', size: 16 });
    expect(fitFormula(300, { whole: 900, lines: null }, 26, 16)).toEqual({ kind: 'scroll', size: 16 });
  });

  it('not measured yet (first frame, tests): one line at the base size', () => {
    expect(fitFormula(0, null, 26, 16)).toEqual({ kind: 'one', size: 26 });
    expect(fitFormula(300, null, 26, 16)).toEqual({ kind: 'one', size: 26 });
  });
});

describe('the break after "="', () => {
  it('cuts at the first "=" outside braces and brackets', () => {
    expect(splitAtEquals('\\left(\\frac{u}{v}\\right)\'=\\frac{u\'v-uv\'}{v^{2}}')).toEqual([
      "\\left(\\frac{u}{v}\\right)'=",
      "\\frac{u'v-uv'}{v^{2}}",
    ]);
    expect(splitAtEquals('f(x=1)')).toBeNull();
    expect(splitAtEquals('\\frac{a=b}{c}')).toBeNull();
    expect(splitAtEquals('x+1')).toBeNull();
    expect(splitAtEquals('=x')).toBeNull();
  });

  it('every formula of the bank breaks into two lines the renderer can draw', () => {
    for (const rule of THEMES.flatMap(t => t.rules)) {
      const shown = shownRule(rule);
      if (!('latex' in shown)) {
        continue;
      }
      const lines = splitAtEquals(shown.latex);
      expect([rule.id, lines !== null]).toEqual([rule.id, true]);
      for (const line of lines!) {
        expect(() => parseLatexSubset(line)).not.toThrow();
      }
    }
  });
});
