/**
 * Pack E2 (docs/content/PACK_E2F2_PLAN.md): the sequence cases pack E left.
 * E2.1 the paper's letters (a, b, A, B, T, capital U, V), played on the pilot
 * 2s-suar-2 «Deux offres d'emploi» (aₙ = 788 + 12n, bₙ = 944 + 6n from
 * n = 1; Aₙ, Bₙ their sums), through the board's own `evaluateLine`.
 */
import { makeSystem, termExact, termValue } from '../engine/sequences';
import { apply, deserialize, emptyEditor, toLine } from '../lesson/lines/editor';
import { termTiles } from '../lesson/worksheet/pieces';
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import './library';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { termsLatex } from './templatesSequence';

export const OFFERS = {
  a: { expr: '788+12n', start: 1 },
  b: { expr: '944+6n', start: 1 },
  A: { sum: 'a' },
  B: { sum: 'b' },
};

export const buildSeq = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

/** His lines on one card, in order: each outcome's kind (and a slip's id). */
export function play(g: Graph, card: string, lines: readonly string[]): string[] {
  const table = mutationsFor(g);
  const accepted: string[] = [];
  const credited = new Set<string>();
  return lines.map(raw => {
    const o = evaluateLine({ raw, graph: g, table, card, credited, accepted }).outcome;
    if (o.kind === 'support' || o.kind === 'credit') {
      accepted.push(raw);
    }
    if (o.kind === 'credit') {
      credited.add(o.node.id);
    }
    return o.kind === 'mutation' ? `mutation:${o.id}` : o.kind === 'mismatch' ? `mismatch:${o.at}` : o.kind;
  });
}

describe('E2.1 the paper\'s sequence letters (2s-suar-2)', () => {
  const sys = makeSystem(OFFERS);

  test('the engine: terms and sums from n = 1', () => {
    expect(termExact(sys, 'a', 1)).toEqual([800, 1]);
    expect(termExact(sys, 'b', 26)).toEqual([1100, 1]);
    expect(termValue(sys, 'A', 24)).toBe(22512);
    expect(termValue(sys, 'B', 24)).toBe(24456);
    expect(() => makeSystem({ q: { expr: 'n' } })).toThrow(/a sequence is named/);
  });

  test('1a seq_terms: a₂, a₃ by the rule', () => {
    const g = buildSeq('seq_terms', { sequences: OFFERS, name: 'a', ask: [2, 3] });
    expect(play(g, 'term1', ['a(2)=a(1)+12=800+12=812'])).toEqual(['credit']);
    expect(play(g, 'term1', ['a(2)=824'])).not.toEqual(['credit']);
    expect(play(g, 'term2', ['a(3)=824'])).toEqual(['credit']);
  });

  test('1b seq_basic: aₙ = 788 + 12n, its relation and the general term', () => {
    const g = buildSeq('seq_basic', {
      sequences: OFFERS,
      name: 'a',
      nature: 'arithmetic',
      difference: '12',
      ask: ['relation', 'general'],
    });
    expect(play(g, 'relation', ['a(n+1)=a(n)+12'])).toEqual(['skipped']);
    expect(play(g, 'relation', ['a(n+1)=788+12(n+1)=788+12n+12=a(n)+12'])).toEqual(['credit']);
    expect(play(g, 'general', ['a(n)=a(1)+12(n-1)=800+12(n-1)=788+12n'])).toEqual(['credit']);
    expect(play(g, 'general', ['a(n)=800+12n'])).not.toEqual(['credit']);
  });

  test('2a and 3a: a far term, the sum Aₙ', () => {
    const t = buildSeq('seq_basic', { sequences: OFFERS, name: 'b', nature: 'arithmetic', ask: ['term'], k: 26 });
    expect(play(t, 'term', ['b(26)=944+6×26=944+156=1100'])).toEqual(['credit']);
    const g = buildSeq('seq_basic', {
      sequences: OFFERS,
      name: 'a',
      nature: 'arithmetic',
      ask: ['sum'],
      sum: 'A',
      sumGoals: ['6n^2+794n'],
    });
    expect(play(g, 'sum', ['A(n)=n(a(1)+a(n))/2=n(800+788+12n)/2', 'n(1588+12n)/2=6n^2+794n'])).toEqual([
      'support',
      'credit',
    ]);
    // The goal is given: copied alone it is not his work.
    expect(play(g, 'sum', ['A(n)=6n^2+794n'])).toEqual(['skipped']);
    expect(play(g, 'sum', ['A(n)=(n+1)(800+788+12n)/2'])).not.toEqual(['credit']);
  });

  test('chips, labels and the editor: «a(n)» comes back as typed', () => {
    const tiles = termTiles(['a(n)', 'A(n)', 'T(n+1)']);
    expect(tiles.map(t => t.text)).toEqual(['aₙ', 'Aₙ', 'Tₙ₊₁']);
    const typed = tiles[0]!.nodes;
    expect(toLine(typed)).toBe('a(n)');
    expect(toLine(deserialize('a(n+1)-a(n)=12')!)).toBe('a(n+1)-a(n)=12');
    expect(toLine(deserialize('A(24)=22512')!)).toBe('A(24)=22512');
    // Typing the letter key then a bracket gives the same text.
    let s = emptyEditor();
    for (const k of ['a', '(', 'n', ')'] as never[]) {
      s = apply(s, k);
    }
    expect(toLine(s.root)).toMatch(/^a\(n\)?$/);
    expect(termsLatex('a(n+1)=a(n)+12')).toContain('a_{n+1}');
    // «b(a+c)» in a label is not a term (b is not followed by an index here, but a, c are letters).
    expect(termsLatex('2a(n)')).toContain('a_{n}');
  });
});

describe('E2.4 three consecutive terms (seq_three)', () => {
  test('2s-suar-1 2: x − 1, 2x + 1, 5x − 3 arithmetic ⇔ x = 3', () => {
    const g = buildSeq('seq_three', { terms: ['x-1', '2x+1', '5x-3'], nature: 'arithmetic', goals: ['x=3'] });
    expect(g.cards).toEqual(['rule', 'equation']);
    expect(
      play(g, 'equation', ['2(2x+1)=(x-1)+(5x-3)⇔4x+2=6x-4⇔x=3']),
    ).toEqual(['credit']);
    expect(play(g, 'equation', ['2(2x+1)=(x-1)+(5x-3)⇔4x+2=6x-4⇔x=2'])).not.toEqual(['credit']);
    // A goal that is not a solution, or a nature that is false, is refused at build.
    expect(() => buildSeq('seq_three', { terms: ['x-1', '2x+1', '5x-3'], nature: 'arithmetic', goals: ['x=2'] })).toThrow(
      /not arithmetic/,
    );
  });

  test('2s-suge-1 4b: x, x + 6, 4x geometric ⇔ x = 6 or x = −2', () => {
    const g = buildSeq('seq_three', {
      terms: ['x', 'x+6', '4x'],
      nature: 'geometric',
      goals: ['S={6;-2}'],
    });
    expect(play(g, 'equation', ['(x+6)^2=4x^2⇔(x+6)^2-(2x)^2=0⇔(x+6-2x)(x+6+2x)=0⇔S={6;-2}'])).toEqual([
      'credit',
    ]);
    expect(() => buildSeq('seq_three', { terms: ['x', 'x+6', '4x'], nature: 'geometric', goals: ['x=0'] })).toThrow();
  });
});

describe('E2.2 sums over k (seq_telescope, sum sequences in k)', () => {
  // 3sab-sui-2 4b shape: Uₙ = 1/(2n+1), Tₙ = U₀U₁ + … + UₙUₙ₊₁.
  const TEL = {
    U: { expr: '1/(2n+1)' },
    T: { sum: 'U(k)*U(k+1)', from: 0, to: 'n' },
    S: { sum: 'U', to: 'n-1' },
  };

  test('the engine: a sum over k, and a sum up to n − 1', () => {
    const sys = makeSystem(TEL);
    expect(termExact(sys, 'T', 0)).toEqual([1, 3]);
    expect(termExact(sys, 'T', 1)).toEqual([2, 5]); // 1/3 + 1/15
    expect(termValue(sys, 'T', 200)).toBeCloseTo(0.5 * (1 - 1 / 403), 12);
    // Sₙ = U₀ + … + Uₙ₋₁ starts at n = 1.
    expect(termExact(sys, 'S', 1)).toEqual([1, 1]);
    expect(termExact(sys, 'S', 2)).toEqual([4, 3]);
    expect(() => makeSystem({ U: { expr: 'n' }, T: { sum: 'Q(k)', from: 0 } })).toThrow(/writes no term/);
    expect(() => makeSystem({ U: { expr: 'n' }, T: { sum: 'U(k)*U(k+1)' } })).toThrow(/needs from/);
  });

  test('three cards: the term in k, the cancellation (a pick), the closed form', () => {
    const g = buildSeq('seq_telescope', {
      sequences: TEL,
      sum: 'T',
      cancel: '(1/2)/(2k+1)',
      term: {
        ref: 'U(k)*U(k+1)',
        goals: ['(1/2)(1/(2k+1)-1/(2k+3))'],
        knownWrong: [{ expr: '1/(2k+1)-1/(2k+3)', id: 'tel_half_lost' }],
      },
      closed: { goals: ['(1/2)(1-1/(2n+3))'], knownWrong: [{ expr: '(1/2)(1-1/(2n+1))', id: 'tel_last' }] },
    });
    expect(g.cards).toEqual(['term', 'cancel', 'closed']);
    expect(
      play(g, 'term', ['U(k)U(k+1)=1/((2k+1)(2k+3))', '1/((2k+1)(2k+3))=(1/2)(1/(2k+1)-1/(2k+3))']),
    ).toEqual(['support', 'credit']);
    expect(play(g, 'term', ['U(k)U(k+1)=1/(2k+1)-1/(2k+3)'])).toEqual(['mutation:tel_half_lost']);
    expect(play(g, 'closed', ['T(n)=(1/2)(1/1-1/(2n+3))=(1/2)(1-1/(2n+3))'])).toEqual(['credit']);
    expect(play(g, 'closed', ['T(n)=(1/2)(1-1/(2n+1))'])).toEqual(['mutation:tel_last']);
    // A wrong g(k) cannot reach a student.
    expect(() =>
      buildSeq('seq_telescope', { sequences: TEL, sum: 'T', cancel: '1/(2k+1)', term: { ref: 'U(k)*U(k+1)', goals: [] }, closed: {} }),
    ).toThrow(/is not g/);
  });

  test('a line between two sums: Tₙ = Sₙ + 6(n + 1)', () => {
    const sys = { u: { expr: '2^n+6' }, S: { sum: '2^(k)', from: 0 } };
    expect(() => makeSystem(sys)).toThrow(/writes no term/);
    const two = { V: { expr: '2^n' }, U: { expr: '2^n+6' }, S: { sum: 'V' }, T: { sum: 'U' } };
    const g = buildSeq('seq_lines', {
      sequences: two,
      cards: ['step1'],
      steps: [{ card: 'step1', kind: 'line', ref: 'T(n)', goals: ['S(n)+6(n+1)'], finals: [['S(n)']] }],
    });
    expect(play(g, 'step1', ['T(n)=S(n)+6(n+1)'])).toEqual(['credit']);
    expect(play(g, 'step1', ['T(n)=S(n)+6n'])).not.toEqual(['credit']);
  });
});

describe('E2.3 bounds on a sequence given in n (n read as a real)', () => {
  // 2s-suge-3 shape: Vₙ = (1/2)(2/3)ⁿ from n = 0, Sₙ = V₀ + … + Vₙ.
  const GEO = { V: { expr: '(1/2)(2/3)^n' }, S: { sum: 'V' } };

  test('0 < Vₙ ≤ 1/2: two cards, his lines in n', () => {
    const g = buildSeq('seq_lines', {
      sequences: GEO,
      cards: ['step1', 'step2'],
      steps: [{ card: 'step1', card2: 'step2', kind: 'claim', claim: '0<V(n)<=1/2', given: true }],
    });
    expect(g.nodes.map(n => n.planCard)).toEqual(['step1', 'step2']);
    expect(play(g, 'step1', ['(2/3)^n<=1', '(1/2)(2/3)^n<=1/2'])).toEqual(['support', 'credit']);
    // The claim is given: copied alone it is not his work.
    expect(play(g, 'step1', ['V(n)<=1/2'])).toEqual(['skipped']);
    expect(play(g, 'step1', ['(2/3)^n>=1'])).toEqual(['mutation:ineq_false_somewhere']);
    expect(play(g, 'step2', ['(2/3)^n>0', 'V(n)=(1/2)(2/3)^n>0'])).toEqual(['support', 'credit']);
    // A claim false for some n cannot reach a student.
    expect(() =>
      buildSeq('seq_lines', {
        sequences: GEO,
        cards: ['step1'],
        steps: [{ card: 'step1', kind: 'claim', claim: 'V(n)<1/2' }],
      }),
    ).toThrow();
  });

  test('Sₙ < 3/2 through the closed form the engine confirms', () => {
    const steps = (closed: string) => [
      { card: 'step1', kind: 'claim', claim: 'S(n)<3/2', closed: { S: closed } },
    ];
    const g = buildSeq('seq_lines', { sequences: GEO, cards: ['step1'], steps: steps('(3/2)(1-(2/3)^(n+1))') });
    expect(play(g, 'step1', ['S(n)=3/2-(3/2)(2/3)^(n+1)<3/2'])).toEqual(['credit']);
    expect(() =>
      buildSeq('seq_lines', { sequences: GEO, cards: ['step1'], steps: steps('(3/2)(1-(2/3)^n)') }),
    ).toThrow(/closed/);
  });
});

describe('E2.6 a free letter in a definition (Vₙ = Uₙ + c)', () => {
  // 2s-suge-2 2a shape: Uₙ₊₁ = ½Uₙ + 3, Vₙ = Uₙ + c.
  const PARAM = { U: { u0: '1', f: '(1/2)x+3' }, V: { of: 'x+c', base: 'U', params: ['c'] } };

  test('Vₙ₊₁ = ½Vₙ + 3 + c/2 is an identity in x and c', () => {
    const g = buildSeq('seq_lines', {
      sequences: PARAM,
      cards: ['step1'],
      steps: [
        { card: 'step1', kind: 'line', ref: 'V(n+1)', names: ['V', 'U'], goals: ['(1/2)V(n)+3+c/2'], finals: [['V(n)']] },
      ],
    });
    expect(play(g, 'step1', ['V(n+1)=U(n+1)+c=(1/2)U(n)+3+c=(1/2)V(n)+3+c/2'])).toEqual(['credit']);
    expect(play(g, 'step1', ['V(n+1)=(1/2)V(n)+3+c'])).not.toEqual(['credit']);
    expect(() => makeSystem({ U: { expr: 'n' }, V: { of: 'x+q', base: 'U', params: ['q'] } })).toThrow(/params/);
  });
});

describe('E2.5 induction on an equality, the recurrence in n', () => {
  // 3sab-sui-2 3b shape: u₀ = 1, uₙ₊₁ = uₙ + 2n + 3, so uₙ = (n + 1)².
  const SQ = { u: { u0: '1', f: 'x+2n+3' } };

  test('init and heredity', () => {
    const g = buildSeq('seq_induction', { sequences: SQ, claim: 'u(n)=(n+1)^2', goals: ['(n+2)^2'] });
    expect(g.cards).toEqual(['init', 'heredity']);
    expect(play(g, 'init', ['u(0)=1=(0+1)^2'])).toEqual(['credit']);
    expect(play(g, 'heredity', ['u(n+1)=u(n)+2n+3=(n+1)^2+2n+3=n^2+4n+4=(n+2)^2'])).toEqual(['credit']);
    // The goal is given: copied alone it is not his work.
    expect(play(g, 'heredity', ['u(n+1)=(n+2)^2'])).toEqual(['skipped']);
    expect(play(g, 'heredity', ['u(n+1)=u(n)+2n+3=(n+1)^2+2n+2'])).not.toEqual(['support']);
    expect(() => buildSeq('seq_induction', { sequences: SQ, claim: 'u(n)=n^2+1', goals: ['(n+1)^2+1'] })).toThrow(
      /not/,
    );
  });

  test('a trig closed form: uₙ = 2cos(π/2ⁿ⁺¹)', () => {
    // 3sab-sui-3 shape: u₀ = 0, uₙ₊₁ = √(2 + uₙ).
    const T = { u: { u0: '0', f: 'sqrt(2+x)' } };
    const g = buildSeq('seq_induction', {
      sequences: T,
      claim: 'u(n)=2cos(pi/2^(n+1))',
      goals: ['2cos(pi/2^(n+2))'],
    });
    expect(
      play(g, 'heredity', ['u(n+1)=sqrt(2+u(n))=sqrt(2+2cos(pi/2^(n+1)))=sqrt(4cos(pi/2^(n+2))^2)=2cos(pi/2^(n+2))']),
    ).toEqual(['credit']);
  });
});
