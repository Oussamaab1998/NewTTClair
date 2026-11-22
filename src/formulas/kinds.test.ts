/**
 * The rule format v2 (docs/FORMULAS_FEED_PLAN.md, F1) on sample rules of
 * each new kind: they pass every check, and each check catches a planted
 * mistake. The sample rules are test data, not app content (F3 writes that).
 */
import { ruleIssues } from './checks';
import { shownComplete, shownExample, shownRule, shownTrap } from './display';
import { completeItem, kindsFor, trueFalseItem } from './drills/drills';
import { checkIdentity, sample } from './identity';
import { limitHolds } from './limit';
import {
  RuleSchema,
  type FormulaRule,
  type IdentityRule,
  type LimitRule,
  type TheoremRule,
} from './schema';
import { rng } from '../engine/expression/equivalence';

const LN = ['4s-m.fonction-logarithme', '4s-se.fonction-logarithme'];

const lnProduct = RuleSchema.parse({
  id: 'ln.produit',
  kind: 'identity',
  name: 'ln d’un produit',
  chapters: LN,
  condition: 'a > 0 et b > 0',
  letters: { a: { domain: 'positive' }, b: { domain: 'positive' } },
  law: { lhs: 'ln(ab)', rhs: 'ln(a)+ln(b)' },
  say: 'ln de a b égale ln a plus ln b',
  example: { a: 2, b: 3 },
  traps: [
    { id: 'ln_of_sum', rhs: 'ln(a+b)', title: 'Confondre avec ln(a + b)', why: 'Le ln transforme un produit en somme, pas une somme en somme.' },
    { id: 'product_of_ln', rhs: 'ln(a)ln(b)', title: 'Multiplier les ln', why: 'Le ln d’un produit est la somme des ln.' },
  ],
  complete: { template: 'ln(a)+?', tiles: ['ln(b)', 'b', 'ln(a)', 'ln(ab)'], right: 0 },
}) as IdentityRule;

const arith = RuleSchema.parse({
  id: 'suite.arith_terme',
  kind: 'identity',
  name: 'Terme général d’une suite arithmétique',
  chapters: ['4s-m.suites-reelles'],
  sampler: 'arith',
  letters: { a: { show: 'u_{0}' }, r: {}, n: {}, w: { show: 'u_{n}' } },
  law: { lhs: 'w', rhs: 'a+nr' },
  traps: [{ id: 'n_minus_one', rhs: 'a+(n-1)r', title: 'Compter n − 1 pas depuis u₀', why: 'Depuis u₀, il y a n pas de r jusqu’à uₙ.' }],
  complete: { template: 'a+?r', tiles: ['n', 'n-1', 'n+1', '1'], right: 0 },
}) as IdentityRule;

const union = RuleSchema.parse({
  id: 'proba.reunion',
  kind: 'identity',
  name: 'Probabilité d’une réunion',
  chapters: ['4s-m.probabilites'],
  sampler: 'events2',
  letters: { p: { show: 'P(A)' }, q: { show: 'P(B)' }, r: { show: 'P(A\\cap B)' }, s: { show: 'P(A\\cup B)' } },
  law: { lhs: 's', rhs: 'p+q-r' },
  traps: [{ id: 'forgot_both', rhs: 'p+q', title: 'Oublier l’intersection', why: 'Les issues de A et de B sont comptées deux fois : on enlève P(A ∩ B).' }],
  complete: { template: 'p+q-?', tiles: ['r', 'p', 'q', 's'], right: 0 },
}) as IdentityRule;

const lnOverX = RuleSchema.parse({
  id: 'lim.ln_sur_x',
  kind: 'limit',
  name: 'Limite de ln x sur x en plus l’infini',
  chapters: LN,
  law: { f: 'ln(x)/x', at: '+inf', value: '0' },
  traps: [
    { id: 'one', value: '1', title: 'Croire que la limite vaut 1', why: 'x grandit beaucoup plus vite que ln x : le quotient tend vers 0.' },
    { id: 'infinite', value: '+inf', title: 'Croire qu’elle est infinie', why: 'ln x tend vers plus l’infini, mais moins vite que x.' },
  ],
  complete: { tiles: ['0', '1', '+inf', '-inf'], right: 0 },
}) as LimitRule;

const expOverPower = RuleSchema.parse({
  id: 'lim.exp_sur_puissance',
  kind: 'limit',
  name: 'Limite de e puissance x sur x puissance n',
  chapters: ['4s-m.fonction-exponentielle'],
  law: { f: 'e^x/x^n', at: '+inf', value: '+inf' },
  n: [1, 2, 3],
  traps: [{ id: 'zero', value: '0', title: 'Croire que la puissance gagne', why: 'En plus l’infini, l’exponentielle l’emporte sur toute puissance de x.' }],
  complete: { tiles: ['+inf', '0', '1', '-inf'], right: 0 },
}) as LimitRule;

const ivt = RuleSchema.parse({
  id: 'cont.tvi',
  kind: 'theorem',
  name: 'Théorème des valeurs intermédiaires',
  chapters: ['4s-m.continuite-et-limites'],
  statement: {
    if: ['f est continue sur [a, b]', 'f(a) × f(b) < 0'],
    then: 'l’équation f(x) = 0 admet au moins une solution dans ]a, b[',
  },
  traps: [
    {
      id: 'no_continuity',
      statement: { if: ['f(a) × f(b) < 0'], then: 'l’équation f(x) = 0 admet au moins une solution dans ]a, b[' },
      title: 'Oublier la continuité',
      why: 'Sans la continuité sur [a, b], la courbe peut sauter par-dessus l’axe.',
    },
  ],
  complete: { hide: 1, tiles: ['f(a) × f(b) < 0', 'f(a) × f(b) > 0', 'f(a) = f(b)', 'f est croissante sur [a, b]'], right: 0 },
}) as TheoremRule;

const SAMPLES: FormulaRule[] = [lnProduct, arith, union, lnOverX, expOverPower, ivt];
const copy = <T,>(r: T, change: (x: T) => void): T => {
  const c = JSON.parse(JSON.stringify(r)) as T;
  change(c);
  return c;
};

describe('sample rules of each new kind pass every check', () => {
  it.each(SAMPLES.map(r => [r.id, r] as const))('%s', (_id, r) => {
    expect(ruleIssues(r)).toEqual([]);
  });
});

describe('identities: checked on values, or on a simulation', () => {
  it('the samplers compute, they do not assume the formula', () => {
    const r = rng(5);
    for (let k = 0; k < 50; k++) {
      const s = sample('arith', r);
      expect(s.w).toBeCloseTo(s.a! + s.n! * s.r!, 9);
      const e = sample('events2', r);
      expect(e.s).toBeCloseTo(e.p! + e.q! - e.r!, 9);
      expect(e.t).toBeCloseTo(1 - e.p!, 9);
      expect(e.c! * e.p!).toBeCloseTo(e.r!, 9);
    }
  });

  it('a wrong closed form or a forgotten intersection is caught', () => {
    expect(checkIdentity(arith, 'a+(n+1)r').holds).toBe(false);
    expect(checkIdentity(union, 'p+q').holds).toBe(false);
    expect(checkIdentity(lnProduct, 'ln(a)ln(b)').holds).toBe(false);
  });

  it('planted mistakes', () => {
    expect(ruleIssues(copy(lnProduct, r => (r.law.rhs = 'ln(a)ln(b)')))[0]).toMatch(/^ln\.produit law: wrong with a = /);
    expect(ruleIssues(copy(lnProduct, r => (r.traps[0]!.rhs = 'ln(b)+ln(a)')))).toContain(
      'ln.produit trap ln_of_sum: not wrong (it gives the same values)',
    );
    expect(ruleIssues(copy(lnProduct, r => (r.complete.tiles[1] = 'ln(b)+0')))).toContain(
      'ln.produit complete: 2 tiles make the law true (want 1)',
    );
    // Any values satisfy a true identity: an example is wrong when it leaves the
    // domain, or, with a sampler, when its values do not go together.
    expect(ruleIssues(copy(lnProduct, r => (r.example = { a: -2, b: 3 }))).join()).toMatch(/example: its values do not satisfy/);
    expect(ruleIssues(copy(arith, r => (r.example = { a: 2, r: 3, n: 4, w: 13 }))).join()).toMatch(/example: its values do not satisfy/);
    expect(ruleIssues(copy(arith, r => (r.example = { a: 2, r: 3, n: 4, w: 14 })))).toEqual([]);
    expect(ruleIssues(copy(lnProduct, r => (r.letters.b = {})))).toContain(
      'ln.produit letter b: no domain and not set by the sampler',
    );
  });
});

describe('limits: a numeric hint', () => {
  it('ln x tends to +∞ (slowly), 1 − 1/x does not', () => {
    const rising = copy(lnOverX, r => {
      r.law.f = 'ln(x)';
      r.law.value = '+inf';
    });
    expect(limitHolds(rising)).toBe(true);
    const settling = copy(lnOverX, r => {
      r.law.f = '1-1/x';
      r.law.value = '+inf';
    });
    expect(limitHolds(settling)).toBe(false);
    expect(limitHolds(settling, '1')).toBe(true);
  });

  it('from one side: x ln x at 0⁺, sin x / x at 0 from both sides', () => {
    expect(limitHolds(copy(lnOverX, r => (r.law = { f: 'x ln(x)', at: { to: 0, side: 'right' }, value: '0' })))).toBe(true);
    expect(limitHolds(copy(lnOverX, r => (r.law = { f: 'sin(x)/x', at: { to: 0, side: 'both' }, value: '1' })))).toBe(true);
  });

  it('planted mistakes', () => {
    expect(ruleIssues(copy(lnOverX, r => (r.law.value = '1')))[0]).toMatch(/^lim\.ln_sur_x law: the values near the point do not settle/);
    expect(ruleIssues(copy(lnOverX, r => (r.traps[0]!.value = '0')))).toContain(
      'lim.ln_sur_x trap one: not wrong (the values settle on it too)',
    );
    expect(ruleIssues(copy(lnOverX, r => (r.complete.right = 2)))).toContain(
      'lim.ln_sur_x complete: tile 0 is the true one, not 2',
    );
  });
});

describe('theorems: words and the hidden hypothesis', () => {
  it('planted mistakes', () => {
    expect(ruleIssues(copy(ivt, r => (r.complete.right = 1)))).toContain(
      'cont.tvi complete: the right tile is not the hidden hypothesis',
    );
    expect(ruleIssues(copy(ivt, r => (r.traps[0]!.statement = r.statement)))).toContain(
      'cont.tvi trap no_continuity: the same statement as the theorem',
    );
    expect(ruleIssues(copy(ivt, r => (r.statement.if[0] = 'f est continue sur [a, b].')))).toContain(
      'cont.tvi statement if 0: ends with a full stop',
    );
  });
});

describe('what the student sees, drawn from the checked expressions', () => {
  it('each kind', () => {
    expect(shownRule(lnProduct)).toEqual({ latex: '\\ln\\left(ab\\right)=\\ln a+\\ln b' });
    expect(shownExample(lnProduct)).toEqual(['\\ln\\left(2\\times 3\\right)=\\ln 2+\\ln 3']);
    expect(shownRule(arith)).toEqual({ latex: 'u_{n}=u_{0}+nr' });
    expect(shownRule(union)).toEqual({ latex: 'P(A\\cup B)=P(A)+P(B)-P(A\\cap B)' });
    expect(shownRule(lnOverX)).toEqual({ latex: '\\lim_{x\\to+\\infty}\\frac{\\ln x}{x}=0' });
    expect(shownTrap(lnOverX, 'infinite')).toEqual({ latex: '\\lim_{x\\to+\\infty}\\frac{\\ln x}{x}=+\\infty' });
    expect(shownRule(ivt)).toEqual({
      text: 'Si f est continue sur [a, b] et f(a) × f(b) < 0, alors l’équation f(x) = 0 admet au moins une solution dans ]a, b[.',
    });
    expect(shownComplete(ivt)).toEqual({
      text: 'Si f est continue sur [a, b] et …, alors l’équation f(x) = 0 admet au moins une solution dans ]a, b[.',
    });
  });
});

describe('the drills of the new kinds', () => {
  it('«Complète» and «Vrai ou faux» only (no «Calcule», no «Quelle règle ?»)', () => {
    for (const r of SAMPLES) {
      expect(kindsFor(r, SAMPLES)).toEqual(['complete', 'true_false']);
    }
  });

  it('a theorem’s tiles are sentences', () => {
    const item = completeItem(ivt, 3);
    expect(item.tiles.map(t => ('text' in t.shown ? t.shown.text : null)).sort()).toEqual([...ivt.complete.tiles].sort());
    expect(item.tiles.filter(t => t.right)).toHaveLength(1);
  });

  it('an identity’s trap gets simple numbers that show it is wrong', () => {
    const seeds = Array.from({ length: 40 }, (_, i) => i);
    const item = seeds.map(s => trueFalseItem(lnProduct, s)).find(i => i.trapId === 'ln_of_sum')!;
    expect(item.counterexample).toEqual({
      parts: ['a=1', 'b=1'],
      x: null,
      truth: '\\ln\\left(ab\\right)=0',
      trap: '\\ln\\left(a+b\\right)\\approx 0{,}69',
    });
    const u = seeds.map(s => trueFalseItem(union, s)).find(i => i.trapId === 'forgot_both')!;
    expect(u.counterexample?.parts[0]).toMatch(/^P\(A\)=/);
  });
});
