/**
 * Pack E «sequences» (docs/content/E_PACK_PLAN.md): the engine, the term
 * lines (`line.sequence`), the limit lines in n (`line.limit_n`) and the
 * templates (`tpl.sequence_basic`, `tpl.sequence_study`). The pilot is
 * 4sab-sui-2: u₀ = 3, uₙ₊₁ = (uₙ + 4)/(uₙ + 1), vₙ = (uₙ − 2)/(uₙ + 2).
 */
import { parseExpression } from '../engine/expression';
import {
  confirmsLimit,
  fixedPoints,
  heredity,
  limitProbe,
  makeSystem,
  monotonyOf,
  natureOf,
  sequenceLimit,
  termExact,
  termText,
  termValue,
} from '../engine/sequences';
import { termTiles } from '../lesson/worksheet/pieces';
import { judgeExprLine, type ExprSpec } from './exprLine';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import './library';
import { mutationsFor } from './mutations';
import { expandTerms, termReading, termsIn } from './sequenceTerms';
import { buildGraphFor } from './templates';

const PILOT = {
  u: { u0: '3', f: '(x+4)/(x+1)' },
  v: { of: '(x-2)/(x+2)' },
  S: { sum: 'v' },
};

const ast = (t: string, vars = ['x']) => {
  const p = parseExpression(t, { variables: vars });
  if (!p.ok) {
    throw new Error(t);
  }
  return p.ast;
};

describe('engine.sequences', () => {
  const sys = makeSystem(PILOT);

  test('terms: exact fractions, composed', () => {
    expect(termExact(sys, 'u', 1)).toEqual([7, 4]);
    expect(termExact(sys, 'u', 2)).toEqual([23, 11]);
    expect(termExact(sys, 'v', 0)).toEqual([1, 5]);
    expect(termExact(sys, 'S', 1)).toEqual([2, 15]);
    expect(termValue(sys, 'u', 30)).toBeCloseTo(2, 10);
  });

  test('a radical stays exact', () => {
    const s = makeSystem({ u: { u0: '3', f: 'sqrt(3x+4)' } });
    expect(termText(s, 'u', 1)).toBe('sqrt(((3 * 3) + 4))');
    const t2 = termText(s, 'u', 2)!;
    expect(t2).toContain('sqrt');
    expect(termExact(s, 'u', 1)).toBeNull();
  });

  test('nature: v geometric of ratio −1/3, u neither', () => {
    expect(natureOf(sys, 'v')).toEqual({
      kind: 'geometric',
      q: expect.closeTo(-1 / 3, 12),
      exact: [-1, 3],
    });
    expect(natureOf(sys, 'u').kind).toBe('neither');
    const a = makeSystem({ w: { expr: '5+3n' } });
    expect(natureOf(a, 'w')).toMatchObject({ kind: 'arithmetic', exact: [3, 1] });
  });

  test('monotony', () => {
    expect(monotonyOf(sys, 'u').kind).toBe('neither');
    const s = makeSystem({ u: { u0: '0', f: 'sqrt(3x+4)' } });
    expect(monotonyOf(s, 'u')).toEqual({ kind: 'increasing', strict: true });
  });

  test('heredity: f maps ]0, +∞[ into itself; not [0, 1]', () => {
    const f = ast('(x+4)/(x+1)');
    const pos = { from: 0, to: Infinity, fromOpen: true, toOpen: true };
    expect(heredity(f, pos, pos).ok).toBe(true);
    const unit = { from: 0, to: 1, fromOpen: false, toOpen: false };
    expect(heredity(f, unit, unit).ok).toBe(false);
  });

  test('limits: probe and confirmation', () => {
    expect(sequenceLimit(sys, 'u')).toEqual({ kind: 'finite', value: expect.closeTo(2, 9) });
    expect(sequenceLimit(sys, 'S')).toEqual({ kind: 'finite', value: expect.closeTo(3 / 20, 9) });
    expect(confirmsLimit(n => 1 / n, 0)).toBe('yes');
    expect(confirmsLimit(n => 2 / 3 + 1 / n ** 2, 0.6667)).toBe('no');
    expect(confirmsLimit(n => n * n, Infinity)).toBe('yes');
    expect(confirmsLimit(n => n * n, -Infinity)).toBe('no');
    expect(limitProbe(n => (-1) ** n)).toEqual({ kind: 'none' });
  });

  test('fixed points', () => {
    const pts = fixedPoints(ast('(x+4)/(x+1)'), { from: 0, to: 10, fromOpen: false, toOpen: false });
    expect(pts).toHaveLength(1);
    expect(pts[0]).toBeCloseTo(2, 12);
  });

  test('a content mistake throws', () => {
    expect(() => makeSystem({ q: { expr: 'n' } })).toThrow();
    expect(() => makeSystem({ u: { f: 'x+1' } })).toThrow();
    expect(() => makeSystem({ v: { of: 'x' } })).toThrow();
  });
});

describe('line.sequence: terms put in', () => {
  const sys = makeSystem(PILOT);

  test('free: uₙ is x, uₙ₊₁ is f(x), vₙ₊₁ is g(f(x)), u₀ exact', () => {
    const t = termReading({ sys, mode: 'free', names: ['u', 'v'] });
    expect(expandTerms('u(n+1)-2', t)).toBe('(((x + 4) / (x + 1)))-2');
    expect(expandTerms('u(0)+v(0)', t)).toBe('(3)+((1 / 5))');
    expect(expandTerms('u(k)', t)).toBeNull();
    expect(termsIn('-(1/3)v(n)+u(n+1)', ['u', 'v'])).toEqual(['v(n)', 'u(n+1)']);
    expect(t.tiles).toEqual(['u(n)', 'u(n+1)', 'v(n)', 'v(n+1)']);
  });

  const geometric = (): ExprSpec => {
    const terms = termReading({
      sys,
      mode: 'free',
      names: ['u', 'v'],
      on: { from: 0, to: Infinity, fromOpen: true, toOpen: true },
      finals: [['v(n)']],
    });
    return {
      variable: 'x',
      ref: 'v(n+1)',
      goals: [],
      knownWrong: [{ expr: '(1/3)v(n)', id: 'seq_ratio_sign' }],
      given: true,
      terms,
    };
  };

  test('2a: vₙ₊₁ down to −(1/3)vₙ', () => {
    const spec = geometric();
    expect(
      judgeExprLine(spec, [], 'v(n+1)=(u(n+1)-2)/(u(n+1)+2)'),
    ).toEqual({ kind: 'accepted', final: false, jumped: false });
    expect(
      judgeExprLine(
        spec,
        ['v(n+1)=(u(n+1)-2)/(u(n+1)+2)'],
        '(2-u(n))/(3(u(n)+2))=-(1/3)v(n)',
      ),
    ).toEqual({ kind: 'accepted', final: true, jumped: false });
    // The goal copied: right, nothing finished.
    expect(judgeExprLine(spec, [], 'v(n+1)=-(1/3)v(n)')).toEqual({
      kind: 'skipped',
      what: 'start',
    });
    // The sign lost: the known slip.
    expect(judgeExprLine(spec, [], 'v(n+1)=(1/3)v(n)')).toMatchObject({
      kind: 'wrong',
      slip: 'seq_ratio_sign',
    });
    expect(judgeExprLine(spec, [], 'v(n+1)=u(k)')).toEqual({ kind: 'unreadable' });
  });

  test('2b: vₙ in n, read along the sequence («terms»)', () => {
    const terms = termReading({ sys, mode: 'terms', names: ['v'], finals: [[]] });
    const spec: ExprSpec = { variable: 'x', ref: 'v(n)', goals: [], knownWrong: [], terms };
    // A right formula at once: the step's answer, written directly.
    expect(judgeExprLine(spec, [], 'v(n)=(1/5)(-1/3)^n')).toEqual({
      kind: 'accepted',
      final: true,
      jumped: true,
    });
    expect(judgeExprLine(spec, [], 'v(n)=(1/5)(-1/3)^(n+1)')).toMatchObject({ kind: 'wrong' });
    expect(judgeExprLine(spec, [], 'v(n)=v(0)(-1/3)^n')).toEqual({
      kind: 'accepted',
      final: false,
      jumped: false,
    });
  });

  test('3a: Sₙ by the geometric sum', () => {
    const terms = termReading({ sys, mode: 'terms', names: ['v', 'S'], finals: [[]] });
    const spec: ExprSpec = {
      variable: 'x',
      ref: 'S(n)',
      goals: ['(3/20)(1-(-1/3)^(n+1))'],
      knownWrong: [{ expr: '(3/20)(1-(-1/3)^n)', id: 'seq_sum_count' }],
      terms: (({ finals: _f, ...rest }) => rest)(terms),
    };
    expect(
      judgeExprLine(spec, [], 'S(n)=v(0)(1-(-1/3)^(n+1))/(1-(-1/3))'),
    ).toEqual({ kind: 'accepted', final: false, jumped: false });
    expect(
      judgeExprLine(spec, ['S(n)=v(0)(1-(-1/3)^(n+1))/(1-(-1/3))'], '(1/5)(1-(-1/3)^(n+1))/(4/3)=(3/20)(1-(-1/3)^(n+1))'),
    ).toEqual({ kind: 'accepted', final: true, jumped: false });
    expect(judgeExprLine(spec, [], 'S(n)=(3/20)(1-(-1/3)^n)')).toMatchObject({
      kind: 'wrong',
      slip: 'seq_sum_count',
    });
  });
});

// ---------------------------------------------------------------------------
// The templates on the pilot 4sab-sui-2 (through the board's own evaluateLine).

const buildSeq = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const board = (g: Graph) => {
  const table = mutationsFor(g);
  return (card: string, raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
};

describe('templates on the pilot 4sab-sui-2', () => {
  test('1a seq_terms: u₁ and u₂', () => {
    const g = buildSeq('seq_terms', { sequences: PILOT, ask: [1, 2] });
    expect(g.cards).toEqual(['term1', 'term2']);
    const on = board(g);
    expect(on('term1', 'u(1)=(u(0)+4)/(u(0)+1)=(3+4)/(3+1)=7/4').kind).toBe('credit');
    expect(on('term1', 'u(1)=7/3').kind).not.toBe('credit');
    expect(on('term2', 'u(2)=(7/4+4)/(7/4+1)=23/11').kind).toBe('credit');
  });

  test('1b seq_induction: uₙ > 0, init and heredity', () => {
    const g = buildSeq('seq_induction', { sequences: PILOT, claim: 'u(n)>0' });
    expect(g.cards).toEqual(['init', 'heredity']);
    const on = board(g);
    expect(on('init', 'u(0)=3>0').kind).toBe('credit');
    // The claim is given: written bare it is not his work; with a reason it is.
    expect(on('heredity', 'u(n+1)>0').kind).toBe('skipped');
    expect(on('heredity', 'u(n+1)=(u(n)+4)/(u(n)+1)>0').kind).toBe('credit');
    expect(on('heredity', 'u(n+1)=(u(n)+4)/(u(n)+1)>4').kind).not.toBe('credit');
    // A false claim cannot reach a student.
    expect(() => buildSeq('seq_induction', { sequences: PILOT, claim: 'u(n)>2' })).toThrow(
      /does not satisfy|heredity|breaks/,
    );
  });

  test('1b seq_induction: a double bound uses heredity2', () => {
    const g = buildSeq('seq_induction', { sequences: PILOT, claim: '1<=u(n)<=3' });
    expect(g.cards).toEqual(['init', 'heredity', 'heredity2']);
  });

  test('2a seq_basic: v geometric with ratio -1/3, v₀ = 1/5', () => {
    const g = buildSeq('seq_basic', {
      sequences: PILOT,
      name: 'v',
      nature: 'geometric',
      ratio: '-1/3',
      ask: ['relation', 'first'],
      knownWrong: [{ expr: '(1/3)v(n)', id: 'seq_ratio_sign' }],
    });
    const on = board(g);
    expect(on('relation', 'v(n+1)=(u(n+1)-2)/(u(n+1)+2)').kind).not.toBe('credit');
    // The relation is given: the bare answer is not his work.
    expect(on('relation', 'v(n+1)=(-1/3)v(n)').kind).toBe('skipped');
    expect(
      on(
        'relation',
        'v(n+1)=(u(n+1)-2)/(u(n+1)+2)=((u(n)+4)/(u(n)+1)-2)/((u(n)+4)/(u(n)+1)+2)=(2-u(n))/(3u(n)+6)=(-1/3)v(n)',
      ).kind,
    ).toBe('credit');
    expect(on('relation', 'v(n+1)=(1/3)v(n)').kind).toBe('mutation');
    expect(on('first', 'v(0)=(3-2)/(3+2)=1/5').kind).toBe('credit');
    expect(() =>
      buildSeq('seq_basic', { sequences: PILOT, name: 'v', nature: 'geometric', ratio: '1/3', ask: ['first'] }),
    ).toThrow(/engine finds -1\/3/);
    expect(() =>
      buildSeq('seq_basic', { sequences: PILOT, name: 'v', nature: 'arithmetic', ask: ['first'] }),
    ).toThrow(/geometric, not arithmetic/);
  });

  test('2b-3a seq_basic: general term and sum', () => {
    const g = buildSeq('seq_basic', {
      sequences: PILOT,
      name: 'v',
      nature: 'geometric',
      ask: ['general', 'sum'],
      sumKnownWrong: [{ expr: '(3/20)(1-(-1/3)^n)', id: 'seq_sum_count' }],
    });
    const on = board(g);
    expect(on('general', 'v(n)=(1/5)(-1/3)^n').kind).toBe('credit');
    expect(on('general', 'v(n)=(1/5)(1/3)^n').kind).not.toBe('credit');
    expect(on('sum', 'S(n)=v(0)(1-(-1/3)^(n+1))/(1-(-1/3))').kind).not.toBe('credit');
    expect(on('sum', 'S(n)=(3/20)(1-(-1/3)^(n+1))').kind).toBe('credit');
    expect(on('sum', 'S(n)=(3/20)(1-(-1/3)^n)').kind).toBe('mutation');
  });

  test('2c seq_lines: uₙ from vₙ, and lim uₙ = 2', () => {
    const g = buildSeq('seq_lines', {
      sequences: PILOT,
      cards: ['step1', 'step2'],
      steps: [
        { card: 'step1', kind: 'line', ref: 'u(n)', goals: ['2(1+v(n))/(1-v(n))'] },
        { card: 'step2', kind: 'limit', target: 'u(n)', value: '2' },
      ],
    });
    const on = board(g);
    expect(on('step1', 'u(n)=2(1+v(n))/(1-v(n))').kind).toBe('credit');
    expect(on('step1', 'u(n)=2(1-v(n))/(1+v(n))').kind).not.toBe('credit');
    expect(on('step2', 'lim(n→+∞)u(n)=2').kind).toBe('credit');
    expect(on('step2', 'lim(n→+∞)u(n)=3').kind).not.toBe('credit');
    expect(() =>
      buildSeq('seq_lines', {
        sequences: PILOT,
        cards: ['step1'],
        steps: [{ card: 'step1', kind: 'limit', target: 'u(n)', value: '3' }],
      }),
    ).toThrow();
  });

  test('3b seq_limit: lim Sₙ = 3/20 and the fixed point', () => {
    const g = buildSeq('seq_limit', {
      sequences: PILOT,
      target: 'S(n)',
      value: '3/20',
      fixed: { name: 'u', on: { from: 0, to: '+inf', fromOpen: true }, goals: ['x=2'] },
    });
    expect(g.cards).toEqual(['fixed', 'limit']);
    const on = board(g);
    expect(
      on('limit', 'lim(n→+∞)S(n)=lim(n→+∞)(3/20)(1-(-1/3)^(n+1))=(3/20)(1-0)=3/20')
        .kind,
    ).toBe('credit');
    expect(on('limit', 'lim(n→+∞)S(n)=0').kind).not.toBe('credit');
  });

  test('seq_monotony: a sequence whose terms alternate is refused', () => {
    expect(() =>
      buildSeq('seq_monotony', { sequences: PILOT, name: 'u', direction: 'decreasing' }),
    ).toThrow(/not decreasing/);
    const g = buildSeq('seq_monotony', {
      sequences: { w: { expr: '5+3n', start: 0 } },
      name: 'w',
      direction: 'increasing',
      goals: ['3'],
    });
    expect(board(g)('difference', 'w(n+1)-w(n)=5+3(n+1)-5-3n=3').kind).toBe('credit');
  });

  test('a far term of a formula in n (3sab-stsi-s-1 B1a: U₂₀ = −58)', () => {
    const g = buildSeq('seq_basic', {
      sequences: { u: { expr: '2-3n', start: 0 } },
      name: 'u',
      nature: 'arithmetic',
      difference: -3,
      ask: ['first', 'term'],
      k: 20,
    });
    const on = board(g);
    expect(on('term', 'u(20)=u(0)+20*(-3)=2-60=-58').kind).toBe('credit');
    expect(on('term', 'u(20)=-61').kind).not.toBe('credit');
  });

  test('a long sum of whole numbers (3sab-stsi-s-1 B1d: 31 terms)', () => {
    const g = buildSeq('seq_lines', {
      sequences: { u: { expr: '2-3n', start: 0 }, S: { sum: 'u' } },
      cards: ['step1'],
      steps: [{ card: 'step1', kind: 'value', ref: 'S(30)' }],
    });
    expect(board(g)('step1', 'S(30)=31*(2+(-88))/2=-1333').kind).toBe('credit');
    expect(board(g)('step1', 'S(30)=30*(2+(-88))/2=-1290').kind).not.toBe('credit');
  });

  test('the pad: n in place of x, and term chips', () => {
    const g = buildSeq('seq_basic', { sequences: PILOT, name: 'v', nature: 'geometric', ask: ['relation'] });
    const n = notationOf(g.nodes.find(x => x.planCard === 'relation'));
    expect(n?.realLetters).toEqual(['n']);
    expect(n?.terms).toEqual(expect.arrayContaining(['v(n)', 'v(n+1)']));
    const tiles = termTiles(['u(n+1)']);
    expect(tiles[0]?.text).toBe('uₙ₊₁');
  });
});
