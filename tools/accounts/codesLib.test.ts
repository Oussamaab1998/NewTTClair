import { isCodeShape, normalizeCode } from '../../src/account/code';
import { codeHash, codeRows, makeCodes, parseCodesArgs } from './codesLib';

describe('the owner’s codes', () => {
  it('the hash is the server’s (private.code_hash, read on Supabase on 2026-12-17)', () => {
    const server =
      '4b1b54331e78de634fb74f2e07fbafbab41f86c2c4e09a0f65fc50e7aea0a60c';
    expect(codeHash('K7QM4XPR')).toBe(server);
    expect(codeHash(' k7qm-4xpr ')).toBe(server);
  });

  it('new codes have the app’s shape and are all different', () => {
    const codes = makeCodes(500);
    expect(new Set(codes).size).toBe(500);
    for (const c of codes) {
      expect(c).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
      expect(isCodeShape(c)).toBe(true);
      expect(normalizeCode(c)).toHaveLength(8);
    }
  });

  it('the command line: clear words for what is missing', () => {
    const bad = parseCodesArgs(['--count', '0', '--months', '3']);
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.errors).toHaveLength(3);
    const good = parseCodesArgs([
      '--count',
      '2',
      '--months',
      '12',
      '--batch',
      'Librairie X, Sfax, lot 3',
      '--use-before',
      '2027-12-31',
    ]);
    expect(good).toEqual({
      ok: true,
      opts: {
        count: 2,
        months: 12,
        batch: 'Librairie X, Sfax, lot 3',
        useBefore: '2027-12-31',
        dryRun: false,
      },
    });
  });

  it('the rows sent hold hashes, never the codes', () => {
    const rows = codeRows(['K7QM-4XPR'], {
      count: 1,
      months: 6,
      batch: 'lot 1',
      useBefore: null,
      dryRun: false,
    });
    expect(rows).toEqual([
      {
        hash: codeHash('K7QM4XPR'),
        months: 6,
        batch: 'lot 1',
        use_before: null,
      },
    ]);
    expect(JSON.stringify(rows)).not.toContain('K7QM');
  });
});
