/**
 * A function an example of the help AI draws (D110): `expr:` then an
 * expression in x, read by the safe parser (never eval), evaluated and
 * checked like a registry function.
 */
import {
  FoldSymmetryPropsSchema,
  FunctionPlotPropsSchema,
} from '../components/analysis/schemas';
import { evalFn, fnEntry, isFnId, limitProbe, type FnId } from './analysis';

describe('expression functions', () => {
  it('reads an expression in x and evaluates it', () => {
    const id = 'expr:(e^x+e^(-x))/2' as FnId;
    expect(isFnId(id)).toBe(true);
    expect(evalFn(id, 0)).toBeCloseTo(1, 12);
    expect(evalFn(id, 1)).toBeCloseTo(Math.cosh(1), 12);
    expect(evalFn(id, -1)).toBeCloseTo(evalFn(id, 1), 12);
    expect(fnEntry(id).latex.startsWith('f(x)=')).toBe(true);
    const probe = limitProbe('expr:1/(1+e^(-x))' as FnId, '+inf');
    expect(probe.converges).toBe(true);
    expect(probe.estimate).toBeCloseTo(1, 4);
  });

  it('refuses what is not an expression in x', () => {
    for (const bad of [
      'expr:',
      'expr:y+1',
      'expr:alert(1)',
      'expr:x+',
      `expr:${'x+'.repeat(80)}x`,
      'nope',
    ]) {
      expect(isFnId(bad)).toBe(false);
    }
    expect(() => fnEntry('expr:y' as FnId)).toThrow();
  });

  it('is accepted by the analysis components, still checked on their domain', () => {
    expect(
      FoldSymmetryPropsSchema.safeParse({
        fn: 'expr:x^2/(1+x^4)',
        domain: [-3, 3],
      }).success,
    ).toBe(true);
    expect(
      FunctionPlotPropsSchema.safeParse({ fn: 'expr:x^2+1', domain: [-2, 2] })
        .success,
    ).toBe(true);
    // Registry ids still work.
    expect(
      FunctionPlotPropsSchema.safeParse({ fn: 'f_ex4', domain: [-2, 2] })
        .success,
    ).toBe(true);
    expect(
      FunctionPlotPropsSchema.safeParse({ fn: 'expr:y', domain: [-2, 2] })
        .success,
    ).toBe(false);
  });
});
