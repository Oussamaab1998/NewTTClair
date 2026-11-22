import derivees from '../content/formulas/derivees.json';
import { checkThemeJson } from './checkFile';

describe('check:formulas on one theme file', () => {
  it('the Dérivées file is clean', () => {
    expect(checkThemeJson(derivees)).toEqual([]);
  });

  it('a file that does not match the schema gets the schema’s messages, with their path', () => {
    const broken = JSON.parse(JSON.stringify(derivees)) as { rules: { kind?: string; name?: unknown }[] };
    delete broken.rules[0]!.kind;
    broken.rules[1]!.name = 7;
    const issues = checkThemeJson(broken);
    expect(issues.length).toBeGreaterThan(0);
    expect(issues.every(i => i.startsWith('schema rules.'))).toBe(true);
  });

  it('a wrong law is named by its rule', () => {
    const wrong = JSON.parse(JSON.stringify(derivees)) as { rules: { id: string; law: { d: string } }[] };
    wrong.rules.find(r => r.id === 'deriv.quotient')!.law.d = '(uV-Uv)/v^2';
    expect(checkThemeJson(wrong)[0]).toMatch(/^deriv\.quotient law: wrong with /);
  });
});
