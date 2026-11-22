/**
 * `countExpr`: the exact value of a counting expression, through the parser
 * the Worksheet uses (docs/exercises/3S-SE-DENOMBREMENT-EX2.md, «The
 * numbers»). Content errors are reported, never thrown.
 */
import { runEngineCall, type Experiment } from './calls';
import { MAX_ENUMERATION } from './combinatorics';

const count = (expr: unknown) =>
  runEngineCall({ fn: 'countExpr', args: { expr } }, {});

describe('countExpr', () => {
  it.each([
    ['3^10', 59049],
    ['2^10', 1024],
    ['C(10,4)*2^6', 13440],
    ['10!', 3628800],
    ['5*6!*4!', 86400],
    ['4*3*8!', 483840],
    ['C(10,4) - C(8,2)', 182],
    ['A(10,3)', 720],
    ['C(8,4) + 2*C(8,3)', 182],
  ])('%s = %i (the plan’s numbers)', (expr, value) => {
    expect(count(expr)).toEqual({ ok: true, value: [value, 1] });
  });

  it.each([
    ['C(10,', 'syntax'],
    ['3 +', 'syntax'],
    ['C10', 'ambiguous'],
    ['C(61,2)', 'too_large'],
    ['19!', 'too_large'],
    ['C(10,2.5)', 'bad_args'],
  ])('%s is refused (%s), with the reason', (expr, reason) => {
    const r = count(expr);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toContain(reason);
  });

  it('a value that is not a whole count is refused (a quotient, a negative)', () => {
    expect(count('10/4')).toMatchObject({ ok: false });
    expect(
      !count('10/4').ok && (count('10/4') as { error: string }).error,
    ).toMatch(/not a whole count/);
    expect(count('C(8,2) - C(10,4)')).toMatchObject({ ok: false });
  });

  it('bad args are reported: no expr, an empty or a too long one', () => {
    expect(runEngineCall({ fn: 'countExpr', args: {} }, {})).toMatchObject({
      ok: false,
    });
    expect(count('')).toMatchObject({ ok: false });
    expect(count('1+'.repeat(150) + '1')).toMatchObject({ ok: false });
    expect(count(42)).toMatchObject({ ok: false });
  });

  it('needs no experiment, and a past-the-safe-integers power is refused, not rounded', () => {
    expect(count('3^40')).toMatchObject({ ok: false });
  });
});

describe('an experiment too big to list is counted by formula only', () => {
  const club = Array.from({ length: 10 }, (_, i) => ({
    id: `m${i + 1}`,
    value: i < 6 ? 1 : 0,
  }));
  const photo: Experiment = { urn: club, draw: 'ordered', k: 10 };

  it('outcomeCount refuses 10! seatings (more than the listing cap) and names countExpr', () => {
    const r = runEngineCall(
      { fn: 'outcomeCount', args: {} },
      { experiment: photo },
    );
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toContain(String(MAX_ENUMERATION));
    expect(!r.ok && r.error).toContain('countExpr');
  });

  it('a bureau (720 ordered draws) is still listed', () => {
    expect(
      runEngineCall(
        { fn: 'outcomeCount', args: {} },
        { experiment: { ...photo, k: 3 } },
      ),
    ).toEqual({ ok: true, value: [720, 1] });
  });
});
