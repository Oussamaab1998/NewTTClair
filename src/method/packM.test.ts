/**
 * Pack M «probability additions» (docs/content/M_PACK_PLAN.md): independence
 * on a tree and a game with gains (`tpl.law_general`), the uniform and
 * exponential laws (`tpl.prob_continuous`), two urns at once
 * (`tpl.count_two_urns`), balls with a colour and a number
 * (`tpl.urn_two_attributes`). The numbers are those of the mapped exercises.
 */
import {
  exponentialParameter,
  exponentialProbability,
  exponentialText,
  exponentialThreshold,
  fractionOfNumber,
  uniformConditional,
  uniformProbability,
} from '../engine/continuous';
import { MisconceptionLibrarySchema } from '../content/schema';
import { independence } from '../engine/independence';
import { frac } from '../engine/rational';
import { twoAttributeCounts, twoUrnCount } from '../engine/twoUrns';
import { validateCards } from './cards';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { mutationLibrary } from './library';
import { mutationsFor } from './mutations';
import { judgeRelationLine } from './relationLine';
import { buildGraphFor } from './templates';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const onBoard = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string, accepted: string[] = []) =>
    evaluateLine({
      raw,
      graph: g,
      table,
      card,
      credited: new Set(),
      accepted,
    }).outcome;
};

const LAMBDA = 'λ';
const library = new Set(
  mutationLibrary().map(m => (m as { id: string }).id),
);
const slipIds = (g: Graph): string[] =>
  g.nodes.flatMap(n => [
    ...(g.mutate?.(n) ?? []).map(r => r.id),
    ...(n.expr?.knownWrong ?? []).map(w => w.id),
  ]);

describe('the engine', () => {
  it('uniform law: the overlap over b − a, exactly', () => {
    expect(uniformProbability(frac(0), frac(6), { from: frac(3), to: frac(5) })).toEqual([1, 3]);
    expect(uniformProbability(frac(0), frac(6), { from: frac(4) })).toEqual([1, 3]);
    expect(uniformProbability(frac(5), frac(10), { to: frac(8) })).toEqual([3, 5]);
    const c = uniformConditional(frac(0), frac(6), { to: frac(5) }, { from: frac(3) });
    expect([c.inter, c.given, c.quotient]).toEqual([[1, 3], [1, 2], [2, 3]]);
    const d = uniformConditional(frac(5), frac(10), { to: frac(8) }, { from: frac(6) });
    expect(d.quotient).toEqual([1, 2]);
  });

  it('exponential law: λ, the probabilities, the threshold', () => {
    const lambda = exponentialParameter(2, 0.8);
    expect(lambda).toBeCloseTo(0.11157, 5);
    expect(exponentialProbability(lambda, { to: 4 })).toBeCloseTo(0.36, 12);
    expect(exponentialProbability(0.15, { from: 3 })).toBeCloseTo(0.6376, 4);
    expect(exponentialThreshold(lambda, 0.5) * 12).toBeCloseTo(74.55, 2);
    expect(exponentialThreshold(0.15, 0.5) * 12).toBeCloseTo(55.45, 2);
    expect(exponentialText('0.15', { from: '3' })).toBe('e^(-0.15*3)');
    expect(exponentialText(LAMBDA, { to: '4' })).toBe(`1-e^(-${LAMBDA}*4)`);
    expect(exponentialText('(-1/2*ln(0.8))', { from: '3', to: '5' })).toBe(
      'e^(-(-1/2*ln(0.8))*3)-e^(-(-1/2*ln(0.8))*5)',
    );
    expect(fractionOfNumber('0,8')).toEqual([4, 5]);
    expect(fractionOfNumber(2.5)).toEqual([5, 2]);
  });

  it('two urns: the cases agree with the listed draws (3s-discret-den-4)', () => {
    const u1 = { reds: 4, others: 3, k: 2 };
    const u2 = { reds: 2, others: 4, k: 2 };
    expect(twoUrnCount(u1, u2, () => true).total).toBe(315);
    expect(twoUrnCount(u1, u2, (a, b) => a + b === 4).total).toBe(6);
    expect(twoUrnCount(u1, u2, (a, b) => a + b === 2).cases.map(c => c.count)).toEqual([3, 96, 36]);
    expect(twoUrnCount(u1, u2, (a, b) => a + b >= 1).total).toBe(297);
    expect(twoUrnCount(u1, u2, (a, b) => a === b).total).toBe(120);
  });

  it('two attributes: colour and number on one ball (3s-discret-pro-4)', () => {
    const c = twoAttributeCounts(
      [['R', 1], ['R', 1], ['R', 2], ['B', 1], ['B', 2], ['B', 2], ['B', 2]],
      2,
    );
    expect([c.total, c.sameColour, c.sameNumber, c.both, c.either]).toEqual([21, 9, 9, 4, 14]);
  });

  it('independence: an exact product, never rounded', () => {
    expect(independence([1, 3], [2, 5], [2, 15])).toEqual({ product: [2, 15], independent: true });
    expect(independence([7, 10], [23, 500], [7, 250]).independent).toBe(false);
  });
});

describe('tpl.law_general: independence on a tree (the pilot 4s-ps-proba-2 3b.ii)', () => {
  // E: the die gives 1 or 2 (1/3); M: two balls of one colour (2/5 in both urns).
  const args = {
    ask: 'independence',
    branches: { a: [1, 3], bGivenA: [2, 5], bGivenNA: [2, 5] },
    events: ['E', 'M'],
  };

  it('has the path, the product, and two picks', () => {
    const g = build('tree_from_urn', args);
    expect(g.cards).toEqual(['a_and_f', 'product', 'compare', 'conclude']);
    expect(g.vars).toMatchObject({ m: [2, 15], q: [2, 15], b: [2, 5] });
    expect(g.nodes.find(n => n.id === 'a_times_f')!.label).toBe('p(E) \\times p(M)');
  });

  it('plays: p(E ∩ M) by the path, p(E) × p(M), a sum is a slip', () => {
    const g = build('tree_from_urn', args);
    const ev = onBoard(g);
    expect(ev('a_and_f', '1/3*2/5=2/15')).toMatchObject({ kind: 'credit' });
    expect(ev('product', '1/3*2/5=2/15')).toMatchObject({ kind: 'credit' });
    expect(ev('product', '1/3+2/5=11/15')).toMatchObject({ kind: 'mutation', id: 'adds_along_path' });
  });

  it('4s-ps-proba-1 Q4: not independent (0,0322 against 0,028)', () => {
    const g = build('tree_from_urn', {
      ask: 'independence',
      branches: { a: [7, 10], bGivenA: [1, 25], bGivenNA: [3, 50] },
      events: ['A', 'D'],
    });
    expect(g.vars).toMatchObject({ m: [7, 250], q: [161, 5000] });
    const ev = onBoard(g);
    expect(ev('product', '0,7*0,046=0,0322')).toMatchObject({ kind: 'credit' });
    expect(ev('product', '0,7*0,04=0,028')).toMatchObject({
      kind: 'mutation',
      id: 'independence_conditional_product',
    });
  });

  it('the compare pick is checked by the engine (count_claim on m and q)', () => {
    const cards = (equalTrue: boolean) => [
      { id: 'eq', text: { fr: 'égales' }, truth: equalTrue ? 'true' : 'false', claim: { predicts: 'q', actual: 'm' } },
      { id: 'ne', text: { fr: 'différentes' }, truth: equalTrue ? 'false' : 'true', claim: { predicts: 'a', actual: 'm' } },
    ] as never;
    const pilot = build('tree_from_urn', args);
    expect(validateCards('count_claim', {}, cards(true), pilot)).toEqual([]);
    expect(validateCards('count_claim', {}, cards(false), pilot)).not.toEqual([]);
    const chains = build('tree_from_urn', {
      ask: 'independence',
      branches: { a: [7, 10], bGivenA: [1, 25], bGivenNA: [3, 50] },
    });
    expect(validateCards('count_claim', {}, cards(true), chains)).not.toEqual([]);
  });

  it('leaves the other asks as they were', () => {
    const g = build('tree_from_urn', { ...args, ask: 'total' });
    expect(g.cards).toEqual(['a_and_f', 'na_and_f', 'f']);
    expect(g.vars).not.toHaveProperty('q');
  });
});

describe('tpl.law_general: a game with gains (4s-ps-va-1 Q1, Q2)', () => {
  // 4 white (0) and 2 red (1), two drawn; 5 dinars per red, 3 paid.
  const base = { balls: [0, 0, 0, 0, 1, 1], k: 2, valueFn: 'sum', gain: { per: 5, stake: 3 } };

  it('Q1: the values as lines, the stake forgotten is a slip', () => {
    const g = build('num_law', { ...base, ask: 'values' });
    expect(g.cards).toEqual(['values']);
    expect(g.nodes.map(n => [n.id, n.value])).toEqual([
      ['v_m3', [-3, 1]],
      ['v_2', [2, 1]],
      ['v_7', [7, 1]],
    ]);
    const ev = onBoard(g);
    expect(ev('values', '1*5-3=2')).toMatchObject({ kind: 'credit' });
    expect(ev('values', '0*5-3=-3')).toMatchObject({ kind: 'credit' });
    expect(ev('values', '2*5=10')).toMatchObject({ kind: 'mutation', id: 'stake_forgotten' });
  });

  it('Q2: the law on the gains, C(2,1)C(4,1)/15 = 8/15', () => {
    const g = build('num_law', base);
    expect(g.cards).toEqual(['values', 'reuse', 'others', 'check']);
    expect(g.nodes.map(n => [n.id, n.value, n.label])).toEqual([
      ['p_m3', [2, 5], 'p(X = -3)'],
      ['p_2', [8, 15], 'p(X = 2)'],
      ['p_7', [1, 15], 'p(X = 7)'],
      ['sum', [1, 1], '\\sum p_i'],
    ]);
    expect(onBoard(g)('others', '8/15')).toMatchObject({ kind: 'credit' });
  });

  it('without gain, num_law builds the same graph as before', () => {
    const g = build('num_law', { balls: [-1, 0, 0, 1, 2], k: 2, reuseValue: 0 });
    expect(g.nodes.map(n => n.id)).toEqual(['p_m2', 'p_m1', 'p_0', 'p_2', 'sum']);
    expect(() => build('num_law', { balls: [0, 1, 1], ask: 'values' })).toThrow(/needs a gain/);
  });
});

describe('tpl.prob_continuous: the uniform law', () => {
  it('4s-ps-va-1 5a, 5b: (5 − 3)/6 and (6 − 4)/6', () => {
    const g = build('prob_continuous', {
      law: 'uniform',
      on: [0, 6],
      variable: 'T',
      ask: 'prob',
      event: { from: 3, to: 5 },
    });
    expect(g.cards).toEqual(['formula', 'value']);
    expect(g.nodes[0]!.label).toBe('p(3 \\le T \\le 5)');
    const ev = onBoard(g);
    expect(ev('value', '(5-3)/(6-0)=1/3')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '6/2=3')).toMatchObject({ kind: 'mutation', id: 'swap_numerator_denominator' });
    const tail = build('prob_continuous', {
      law: 'uniform',
      on: [0, 6],
      variable: 'T',
      ask: 'prob',
      event: { from: 4 },
    });
    const ev2 = onBoard(tail);
    expect(ev2('value', '(6-4)/6=1/3')).toMatchObject({ kind: 'credit' });
    expect(ev2('value', '4/6=2/3')).toMatchObject({ kind: 'mutation', id: 'uniform_wrong_side' });
  });

  it('2025c-1 4a: on [5, 10], dividing by 10 is a slip', () => {
    const g = build('prob_continuous', { law: 'uniform', on: [5, 10], ask: 'prob', event: { to: 8 } });
    const ev = onBoard(g);
    expect(ev('value', '(8-5)/(10-5)=3/5')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '3/10=0,3')).toMatchObject({ kind: 'mutation', id: 'uniform_divides_by_end' });
  });

  it('va-1 5c and 2025c-1 4c: the conditional in three lines', () => {
    const g = build('prob_continuous', {
      law: 'uniform',
      on: [0, 6],
      variable: 'T',
      ask: 'conditional',
      event: { to: 5 },
      given: { from: 3 },
    });
    expect(g.cards).toEqual(['formula', 'inter', 'given', 'quotient']);
    const ev = onBoard(g);
    expect(ev('inter', '(5-3)/6=1/3')).toMatchObject({ kind: 'credit' });
    expect(ev('given', '(6-3)/6=1/2')).toMatchObject({ kind: 'credit' });
    expect(ev('quotient', '(1/3)/(1/2)=2/3')).toMatchObject({ kind: 'credit' });
    expect(ev('quotient', '(1/2)/(1/3)=3/2')).toMatchObject({ kind: 'mutation', id: 'quotient_upside_down' });
    expect(ev('quotient', '5/6=5/6')).toMatchObject({ kind: 'mutation', id: 'conditional_ignored' });
    const st = build('prob_continuous', {
      law: 'uniform',
      on: [5, 10],
      ask: 'conditional',
      event: { to: 8 },
      given: { from: 6 },
      meet: true,
    });
    expect(st.cards).toEqual(['formula', 'meet', 'inter', 'given', 'quotient']);
    expect(st.nodes.find(n => n.id === 'quotient')!.value).toEqual([1, 2]);
  });

  it('refuses a bad law', () => {
    expect(() => build('prob_continuous', { law: 'uniform', on: [6, 0], ask: 'prob', event: { to: 1 } })).toThrow();
    expect(() => build('prob_continuous', { law: 'uniform', on: [0, 6], ask: 'parameter' })).toThrow();
  });
});

describe('tpl.prob_continuous: the exponential law', () => {
  const lambda = '-1/2*ln(0.8)';

  it('2026c-3 Q1: e^(−0,45) then ≈ 0,638 on the calculator', () => {
    const g = build('prob_continuous', {
      law: 'exponential',
      lambda: '0.15',
      ask: 'prob',
      event: { from: 3 },
      round: { places: 3 },
    });
    expect(g.cards).toEqual(['formula', 'value', 'approx']);
    expect(notationOf(g.nodes[0])).toMatchObject({ exact: true, constants: [LAMBDA] });
    const ev = onBoard(g);
    expect(ev('value', 'e^(-0,15*3)=e^(-0,45)')).toMatchObject({ kind: 'credit' });
    expect(ev('value', '1-e^(-0,45)')).toMatchObject({ kind: 'mutation', id: 'exponential_side_swapped' });
    expect(ev('value', 'e^(-0,5)')).toMatchObject({ kind: 'expr_wrong' });
    expect(ev('approx', '0,638')).toMatchObject({ kind: 'credit' });
  });

  it('va-2 B2: 1 − e^(−4λ) = 1 − 0,8² = 0,36, λ written as a letter', () => {
    const g = build('prob_continuous', {
      law: 'exponential',
      lambda,
      variable: 'D',
      ask: 'prob',
      event: { to: 4 },
      target: '0.36',
    });
    const ev = onBoard(g);
    expect(ev('value', `1-e^(-4${LAMBDA})=1-0,8^2=0,36`)).toMatchObject({ kind: 'credit' });
  });

  it('va-2 B3 and 2026c-3 Q3: the memoryless quotient', () => {
    const g = build('prob_continuous', {
      law: 'exponential',
      lambda,
      variable: 'D',
      ask: 'conditional',
      event: { from: 5 },
      given: { from: 3 },
      meet: true,
      target: '0.8',
    });
    expect(g.cards).toEqual(['formula', 'meet', 'inter', 'given', 'quotient']);
    const ev = onBoard(g);
    expect(ev('quotient', `e^(-5${LAMBDA})/e^(-3${LAMBDA})=e^(-2${LAMBDA})=0,8`)).toMatchObject({
      kind: 'credit',
    });
    const q = build('prob_continuous', {
      law: 'exponential',
      lambda: '0.15',
      ask: 'conditional',
      event: { from: 6 },
      given: { from: 3 },
      round: { places: 3 },
    });
    expect(q.nodes.find(n => n.id === 'approx')!.forms).toEqual(['0,638']);
  });

  it('va-2 B1: e^(−2λ) = 0,8 ⇔ λ = −(1/2) ln 0,8, then ≈ 0,112', () => {
    const g = build('prob_continuous', {
      law: 'exponential',
      ask: 'parameter',
      from: { event: { from: 2 }, p: '0.8' },
      goals: [`${LAMBDA}=-1/2*ln(0.8)`],
      round: { places: 3 },
    });
    expect(g.cards).toEqual(['formula', 'equation', 'approx']);
    const eq = g.nodes.find(n => n.id === 'equiv')!;
    expect(eq.planCard).toBe('equation');
    expect(judgeRelationLine(eq.relation!, [], `-2${LAMBDA}=ln(0,8)`)).toMatchObject({
      kind: 'accepted',
    });
    expect(judgeRelationLine(eq.relation!, [], `${LAMBDA}=-1/2*ln(0,8)`)).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(g.nodes.find(n => n.id === 'approx')!.forms).toEqual(['0,112']);
  });

  it('va-2 B4 and 2026c-3 Q2: the threshold t, then the months', () => {
    const g = build('prob_continuous', {
      law: 'exponential',
      lambda,
      ask: 'threshold',
      p: '0.5',
      round: { places: 3 },
      months: true,
    });
    expect(g.cards).toEqual(['formula', 'equation', 'approx', 'months']);
    expect(g.nodes.find(n => n.id === 'approx')!.forms).toEqual(['6,213']);
    expect(g.nodes.find(n => n.id === 'months')!.value).toEqual([75, 1]);
    const ev = onBoard(g);
    expect(ev('months', '75')).toMatchObject({ kind: 'credit' });
    expect(ev('months', '74')).toMatchObject({ kind: 'mutation', id: 'rounds_down' });
    const st = build('prob_continuous', {
      law: 'exponential',
      lambda: '0.15',
      ask: 'threshold',
      p: '0.5',
      round: { places: 3 },
      months: true,
    });
    const eq = st.nodes.find(n => n.id === 'equiv')!;
    expect(judgeRelationLine(eq.relation!, [], 't=ln(2)/0,15')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(st.nodes.find(n => n.id === 'approx')!.forms).toEqual(['4,621']);
    expect(st.nodes.find(n => n.id === 'months')!.value).toEqual([55, 1]);
  });
});

describe('tpl.count_two_urns (3s-discret-den-4 A1)', () => {
  const urns = [
    { reds: 4, others: 3, k: 2 },
    { reds: 2, others: 4, k: 2 },
  ];

  it('A1a: C(7,2) × C(6,2) = 315, the sum is a slip', () => {
    const g = build('count_two_urns', { urns, ask: 'total' });
    expect(g.cards).toEqual(['first', 'second', 'product']);
    const ev = onBoard(g);
    expect(ev('product', 'C(7,2)*C(6,2)=21*15=315')).toMatchObject({ kind: 'credit' });
    expect(ev('product', '21+15=36')).toMatchObject({ kind: 'mutation', id: 'adds_stages' });
  });

  it('A1b: one case, the product is the result', () => {
    const g = build('count_two_urns', { urns, ask: 'reds', count: 4 });
    expect(g.cards).toEqual(['cases']);
    expect(onBoard(g)('cases', 'C(4,2)*C(2,2)=6')).toMatchObject({ kind: 'credit' });
  });

  it('A1c: three cases, then their sum; a case forgotten is a slip', () => {
    const g = build('count_two_urns', { urns, ask: 'reds', count: 2 });
    expect(g.cards).toEqual(['split', 'cases', 'sum']);
    expect(g.nodes.map(n => [n.id, n.value[0]])).toEqual([
      ['case_0_2', 3],
      ['case_1_1', 96],
      ['case_2_0', 36],
      ['fav', 135],
    ]);
    const ev = onBoard(g);
    expect(ev('cases', 'C(4,1)*C(3,1)*C(2,1)*C(4,1)=12*8=96')).toMatchObject({ kind: 'credit' });
    expect(ev('sum', '36+96+3=135')).toMatchObject({ kind: 'credit' });
    expect(ev('sum', '36+96=132')).toMatchObject({ kind: 'mutation', id: 'missing_case' });
  });

  it('A1d and A1e: at least one red, and as many reds from each urn', () => {
    const d = build('count_two_urns', { urns, ask: 'at_least' });
    expect(onBoard(d)('result', '315-C(3,2)*C(4,2)=315-18=297')).toMatchObject({ kind: 'credit' });
    const e = build('count_two_urns', { urns, ask: 'same' });
    expect(e.nodes.find(n => n.id === 'fav')!.value).toEqual([120, 1]);
    expect(onBoard(e)('sum', '18+96+6=120')).toMatchObject({ kind: 'credit' });
  });
});

describe('tpl.urn_two_attributes (3s-discret-pro-4 A2b)', () => {
  const args = {
    balls: [['R', 1], ['R', 1], ['R', 2], ['B', 1], ['B', 2], ['B', 2], ['B', 2]],
    union: true,
  };

  it('card(A ∩ B) = C(2,2) + C(3,2) = 4, then 4/21 and 2/3', () => {
    const g = build('urn_two_attributes', args);
    expect(g.cards).toEqual(['describe', 'fav', 'ratio', 'union']);
    const ev = onBoard(g);
    expect(ev('fav', 'C(2,2)+C(3,2)=1+3=4')).toMatchObject({ kind: 'credit' });
    expect(ev('ratio', '4/21')).toMatchObject({ kind: 'credit' });
    expect(ev('union', '9/21+9/21-4/21=14/21=2/3')).toMatchObject({ kind: 'credit' });
    expect(ev('union', '9/21+9/21=18/21')).toMatchObject({ kind: 'mutation', id: 'intersection_not_removed' });
    expect(ev('fav', '3+6=9')).toMatchObject({ kind: 'mutation', id: 'event_for_intersection' });
  });

  it('without union: the ratio is the result', () => {
    const g = build('urn_two_attributes', { balls: args.balls });
    expect(g.cards).toEqual(['describe', 'fav', 'ratio']);
    expect(g.nodes.find(n => n.id === 'ratio')!.role).toBe('result');
  });
});

describe('every slip of pack M has its words in the library', () => {
  const graphs = [
    build('tree_from_urn', {
      ask: 'independence',
      branches: { a: [7, 10], bGivenA: [1, 25], bGivenNA: [3, 50] },
    }),
    build('num_law', { balls: [0, 0, 0, 0, 1, 1], k: 2, valueFn: 'sum', gain: { per: 5, stake: 3 }, ask: 'values' }),
    build('prob_continuous', { law: 'uniform', on: [5, 10], ask: 'prob', event: { from: 8 } }),
    build('prob_continuous', { law: 'uniform', on: [0, 6], ask: 'conditional', event: { to: 5 }, given: { from: 3 } }),
    build('prob_continuous', { law: 'exponential', lambda: '0.15', ask: 'prob', event: { from: 3 } }),
    build('prob_continuous', { law: 'exponential', lambda: '0.15', ask: 'conditional', event: { from: 6 }, given: { from: 3 } }),
    build('prob_continuous', { law: 'exponential', lambda: '-1/2*ln(0.8)', ask: 'threshold', p: '0.5', round: { places: 3 }, months: true }),
    build('count_two_urns', { urns: [{ reds: 4, others: 3, k: 2 }, { reds: 2, others: 4, k: 2 }], ask: 'total' }),
    build('count_two_urns', { urns: [{ reds: 4, others: 3, k: 2 }, { reds: 2, others: 4, k: 2 }], ask: 'reds', count: 2 }),
    build('count_two_urns', { urns: [{ reds: 4, others: 3, k: 2 }, { reds: 2, others: 4, k: 2 }], ask: 'at_least' }),
    build('urn_two_attributes', { balls: [['R', 1], ['R', 1], ['R', 2], ['B', 1], ['B', 2], ['B', 2], ['B', 2]], union: true }),
  ];
  it.each(graphs.map(g => [g.template!, g] as const))('%s', (_t, g) => {
    for (const id of slipIds(g)) {
      expect({ id, known: library.has(`mut.${id}`) }).toEqual({ id, known: true });
    }
  });
  it('the whole shared library passes the loader schema (derja runs, bidi rules)', () => {
    expect(() => MisconceptionLibrarySchema.parse(mutationLibrary())).not.toThrow();
  });
});
