/**
 * Pack B1 «letters and sets» (docs/content/B1_PACK_PLAN.md). Section 1,
 * `line.relation_const`: lines on a constant the exercise defines (α the zero
 * of g, φ, a and b known by their sum and product), claims between numbers
 * with no x (`num_claim`), a ⇔ chain ending on x = α, and β (Pack 0 item
 * 0.7, `fn_encadrement` `constant`).
 */
import { parseExpression, toLatex } from '../engine/expression';
import { readSet } from '../engine/intervals';
import {
  apply,
  diagnoseLine,
  emptyEditor,
  fromExpression,
  toLine,
  type Key,
} from '../lesson/lines/editor';
import { padLayers, EXACT_ROW, CALC_ROWS, SET_ROWS } from '../lesson/worksheet/keys';
import { evaluateLine } from './frame';
import { lettersOfNode, notationOf, type Graph } from './graph';
import { lineLatex } from './lineChain';
import { mutationsFor } from './mutations';
import { judgeLimitLine } from './limitLine';
import { judgeRelationLine } from './relationLine';
import { buildGraphFor } from './templates';
import './library';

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

const ALPHA = 'α';
const BETA = 'β';
const PHI = 'φ';

describe('the parser reads a Greek letter only when the step names it', () => {
  it('α as a variable, π still a constant', () => {
    const p = parseExpression(`2${ALPHA}+π`, { variables: [ALPHA] });
    expect(p.ok && p.variables).toEqual([ALPHA]);
    expect(p.ok && toLatex(p.ast)).toContain('\\alpha');
    expect(parseExpression(`2${ALPHA}`, { variables: ['x'] }).ok).toBe(false);
    expect(() => parseExpression('1', { variables: ['π'] })).toThrow();
  });
});

describe('letter_lines on a constant (line.relation_const)', () => {
  // 3s-aa-cont-3 B3a: α the zero of x³ + 4x − 2 on [0, 1]; α = 2/(α² + 4).
  const alpha = { g: 'x^3+4x-2', interval: [0, 1] };
  const args = {
    constants: { [ALPHA]: alpha },
    ref: `${ALPHA}`,
    target: `2/(${ALPHA}^2+4)`,
  };

  it('is built only when the final form holds at α', () => {
    expect(() => build('letter_lines', args)).not.toThrow();
    expect(() =>
      build('letter_lines', { ...args, target: `2/(${ALPHA}^2+3)` }),
    ).toThrow(/is not/);
    expect(() =>
      build('letter_lines', { ...args, constants: { [ALPHA]: { g: 'x^2-1', interval: [-2, 2] } } }),
    ).toThrow(/changes sign 2 times/);
  });

  it('plays: a right line at α finishes; a false line is wrong', () => {
    const g = build('letter_lines', args);
    expect(g.cards).toEqual(['idea', 'compute', 'conclude']);
    const ev = onBoard(g);
    expect(ev('compute', `${ALPHA}=2/(${ALPHA}^2+4)`)).toMatchObject({ kind: 'credit' });
    // True at α but not the final form: a step that supports.
    expect(ev('compute', `${ALPHA}=${ALPHA}`)).toMatchObject({ kind: 'support' });
    expect(ev('compute', `${ALPHA}=1/(${ALPHA}^2+4)`)).toMatchObject({ kind: 'mismatch' });
    expect(ev('compute', `1/(${ALPHA}^2+4)`)).toMatchObject({ kind: 'expr_wrong' });
  });

  it('the pad: the calculator, √ π e, and the α key; no x', () => {
    const g = build('letter_lines', args);
    const node = g.nodes[0]!;
    expect(lettersOfNode(node)).toBeNull();
    const n = notationOf(node);
    expect(n).toEqual({ exact: true, constants: [ALPHA] });
    const rows = padLayers({ notation: n })[0]!.rows;
    expect(rows).toEqual([...CALC_ROWS, EXACT_ROW, [ALPHA]]);
  });

  it('φ with φ² = φ + 1: 1/φ² = 2 − φ', () => {
    const g = build('letter_lines', {
      constants: { [PHI]: '(1+sqrt(5))/2' },
      ref: `1/${PHI}^2`,
      target: `2-${PHI}`,
    });
    const ev = onBoard(g);
    expect(ev('compute', `1/(${PHI}+1)=2-${PHI}`)).toMatchObject({ kind: 'credit' });
    expect(ev('compute', `1/(${PHI}+2)`)).toMatchObject({ kind: 'expr_wrong' });
  });

  it('a and b known by a + b = 5, ab = 3: true in both cases only', () => {
    const cases = {
      cases: [
        { a: '(5+sqrt(13))/2', b: '(5-sqrt(13))/2' },
        { a: '(5-sqrt(13))/2', b: '(5+sqrt(13))/2' },
      ],
    };
    const g = build('letter_lines', { constants: cases, ref: 'a^2+b^2', target: '19' });
    const ev = onBoard(g);
    expect(ev('compute', 'a^2+b^2=(a+b)^2-2ab=25-6=19')).toMatchObject({ kind: 'credit' });
    // a − b = √13 holds in one case only: refused when content says it.
    expect(() =>
      build('letter_lines', { constants: cases, ref: 'a-b', target: 'sqrt(13)' }),
    ).toThrow(/is not/);
    expect(onBoard(g)('compute', 'a^2+b^2=(a-b)^2')).toMatchObject({
      kind: 'mismatch',
    });
  });

  it('refuses a template with neither letters nor constants', () => {
    expect(() => build('letter_lines', { ref: '1', target: '1' })).toThrow(
      /needs letters or constants/,
    );
  });
});

describe('num_claim: a claim between numbers with no x', () => {
  // 4s-aa-der-2 4c: 0 < 3/2 − √2 < 0,1.
  const claim = '0<3/2-sqrt(2)<0,1';

  it('is built only when the claim holds', () => {
    expect(() => build('num_claim', { claim })).not.toThrow();
    expect(() => build('num_claim', { claim: '0<3/2-sqrt(2)<0,05' })).toThrow(/false/);
    expect(() => build('num_claim', { claim: 'x<1' })).toThrow(/between numbers/);
  });

  it('his chains show the claim; the claim copied alone finishes nothing', () => {
    const g = build('num_claim', { claim });
    const spec = g.nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], claim)).toEqual({
      kind: 'skipped',
      what: 'start',
    });
    const l1 = '3/2-sqrt(2)=(9/4-2)/(3/2+sqrt(2))=1/(6+4sqrt(2))';
    const l2 = '0<1/(6+4sqrt(2))<1/10';
    expect(judgeRelationLine(spec, [], l1)).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(spec, [l1], l2)).toEqual({ kind: 'accepted', final: true });
    // One half only: not finished.
    expect(judgeRelationLine(spec, [l1], '1/(6+4sqrt(2))<1/10')).toEqual({
      kind: 'accepted',
      final: false,
    });
    // A false relation, a false "=".
    expect(judgeRelationLine(spec, [], '3/2-sqrt(2)>0,1')).toEqual({ kind: 'false' });
    expect(judgeRelationLine(spec, [], '3/2-sqrt(2)=1/(6+3sqrt(2))')).toMatchObject({
      kind: 'mismatch',
      at: 0,
    });
    // A line with x is not a number.
    expect(judgeRelationLine(spec, [], 'x<1')).toEqual({ kind: 'unreadable' });
  });

  it('with a constant: ln β = −β (4s-aa-bac-si-2025p4)', () => {
    const g = build('num_claim', {
      claim: `ln(${BETA})<0`,
      constants: { [BETA]: { g: 'x+ln(x)', interval: [0.1, 1] } },
    });
    const spec = g.nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], `ln(${BETA})=-${BETA}<0`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(spec, [], `ln(${BETA})=${BETA}`)).toMatchObject({
      kind: 'mismatch',
    });
    // The pad: the calculator, the relations, √ π e ln, and β.
    const n = notationOf(g.nodes[0]!);
    expect(n).toMatchObject({ relations: true, exact: true, constants: [BETA] });
    expect(padLayers({ notation: n })[0]!.rows.at(-1)).toEqual([BETA]);
  });
});

describe('fn_equiv ending on x = α (4sab-bac-se-ln 5a)', () => {
  it('the ⇔ to x = α is checked with α bound', () => {
    const g = build('fn_equiv', {
      start: 'x^3+4x-2=0',
      goals: [`x=${ALPHA}`],
      on: { from: 0, to: 1, fromOpen: false, toOpen: false },
      constants: { [ALPHA]: { g: 'x^3+4x-2', interval: [0, 1] } },
    });
    const spec = g.nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], `x(x^2+4)=2⇔x=${ALPHA}`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(spec, [], `x=${ALPHA}/2`)).toMatchObject({ kind: 'wrong' });
    expect(() =>
      build('fn_equiv', {
        start: 'x^3+4x-2=0',
        goals: [`x=2${ALPHA}`],
        on: { from: 0, to: 1, fromOpen: false, toOpen: false },
        constants: { [ALPHA]: { g: 'x^3+4x-2', interval: [0, 1] } },
      }),
    ).toThrow(/does not have the solutions/);
  });
});

describe('β: fn_encadrement with constant (Pack 0 item 0.7)', () => {
  // 4sab-exp-2 B4b style: a second root named β, 1,5 < β < 1,6.
  const args = {
    g: 'x^3+x-5',
    interval: [1, 2],
    amplitude: '1/10',
    constant: BETA,
  };

  it('is judged on β; α is not its letter', () => {
    const g = build('fn_encadrement', args);
    const frame = g.nodes.find(n => n.id === 'alpha')!;
    expect(frame.label).toBe('\\beta');
    const spec = frame.relation!;
    expect(judgeRelationLine(spec, [], `1,5<${BETA}<1,6`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(spec, [], `1,6<${BETA}<1,7`)).toMatchObject({
      kind: 'wrong',
      slip: 'alpha_outside',
    });
    expect(judgeRelationLine(spec, [], `1,5<${ALPHA}<1,6`)).toEqual({ kind: 'unreadable' });
  });

  it('a printed encadrement on β is checked; the pad shows β, not α', () => {
    expect(() => build('fn_encadrement', { ...args, printed: `1,5<${BETA}<1,6` })).not.toThrow();
    expect(() => build('fn_encadrement', { ...args, printed: `1,6<${BETA}<1,7` })).toThrow();
    const g = build('fn_encadrement', args);
    const n = notationOf(g.nodes.find(x => x.id === 'alpha'));
    expect(n).toMatchObject({ alpha: true, rootLetter: BETA });
    const row = padLayers({ notation: n })[0]!.rows.at(-1);
    expect(row).toEqual(['lt', 'le', 'gt', 'ge', BETA]);
  });

  it('α stays the default: nothing changes without the argument', () => {
    const g = build('fn_encadrement', { g: 'x^3+x-5', interval: [1, 2], amplitude: '1/10' });
    const frame = g.nodes.find(n => n.id === 'alpha')!;
    expect(frame.label).toBe('\\alpha');
    expect(frame.relation).not.toHaveProperty('constant');
    expect(notationOf(frame)).toEqual({ relations: true, alpha: true });
    expect(() => build('fn_encadrement', { ...args, constant: 'x' })).toThrow(/Greek/);
  });
});

// ---------------------------------------------------------------------------
// Section 2, `line.letters`: the paper's letters, never renamed x (rule 18).

const R = { from: '-inf', to: 'inf', fromOpen: true, toOpen: true };

describe('letter_lines in the paper letters', () => {
  // 3s-aa-gen-5 style: f(x) = x²/(x² + 1), f(a) − f(b) factored.
  const ab = {
    letters: ['a', 'b'],
    names: { f: 'x^2/(x^2+1)' },
    ref: 'f(a)-f(b)',
    target: '(a-b)(a+b)/((a^2+1)(b^2+1))',
  };

  it('reads f(a) and f(b); a line wrong for some a, b is wrong', () => {
    expect(() => build('letter_lines', ab)).not.toThrow();
    expect(() => build('letter_lines', { ...ab, target: '(a-b)^2/((a^2+1)(b^2+1))' })).toThrow(
      /is not/,
    );
    const ev = onBoard(build('letter_lines', ab));
    expect(
      ev('compute', 'f(a)-f(b)=(a^2(b^2+1)-b^2(a^2+1))/((a^2+1)(b^2+1))'),
    ).toMatchObject({ kind: 'support' });
    expect(ev('compute', '(a^2-b^2)/((a^2+1)(b^2+1))')).toMatchObject({ kind: 'support' });
    expect(ev('compute', '(a-b)(a+b)/((a^2+1)(b^2+1))')).toMatchObject({ kind: 'credit' });
    expect(ev('compute', '(a-b)/((a^2+1)(b^2+1))')).toMatchObject({ kind: 'expr_wrong' });
    // The same line in x is not his line.
    expect(ev('compute', '(x-b)(x+b)/((x^2+1)(b^2+1))')).not.toMatchObject({ kind: 'credit' });
  });

  it('a product of letters at the start is not a label', () => {
    const g = build('letter_lines', {
      letters: ['a', 'b'],
      ref: 'a(a+b)-b(a+b)',
      target: 'a^2-b^2',
    });
    expect(onBoard(g)('compute', 'a(a+b)-b(a+b)=a^2-b^2')).toMatchObject({ kind: 'credit' });
  });

  it('the pad: a takes the x key, b gets a row', () => {
    const node = build('letter_lines', ab).nodes[0]!;
    expect(lettersOfNode(node)).toBe('x');
    const n = notationOf(node);
    expect(n).toMatchObject({ realLetters: ['a', 'b'] });
    const rows = padLayers({ letters: 'x', notation: n })[0]!.rows;
    expect(rows[0]).toContain('a');
    expect(rows[0]).not.toContain('x');
    expect(rows.at(-1)).toEqual(['b']);
  });

  it('t on [0, 1], λ > 0', () => {
    const t = build('letter_lines', {
      letters: [{ name: 't', on: { from: 0, to: 1, fromOpen: false, toOpen: false } }],
      ref: '(1-t)^2+2t(1-t)',
      target: '1-t^2',
    });
    expect(onBoard(t)('compute', '(1-t)(1-t+2t)=(1-t)(1+t)=1-t^2')).toMatchObject({
      kind: 'credit',
    });
    // √(t²) = t holds on [0, 1] only: a line on t ∈ [0, 1] may use it.
    const lam = build('letter_lines', {
      letters: [{ name: 'λ', on: { from: 0, to: 'inf', fromOpen: true, toOpen: true } }],
      ref: 'sqrt(λ^2)+λ',
      target: '2λ',
    });
    expect(onBoard(lam)('compute', 'λ+λ=2λ')).toMatchObject({ kind: 'credit' });
    expect(() =>
      build('letter_lines', { letters: ['λ'], ref: 'sqrt(λ^2)', target: 'λ' }),
    ).toThrow(/is not/);
  });

  it('refuses a letter the pad has no key for, or named twice', () => {
    expect(() => build('letter_lines', { letters: ['L'], ref: 'L', target: 'L' })).toThrow(
      /pad's letters/,
    );
    expect(() => build('letter_lines', { letters: ['a', 'a'], ref: 'a', target: 'a' })).toThrow(
      /twice/,
    );
  });
});

describe('fn_equiv and fn_relation in another letter', () => {
  it('4m − 8 = 4 ⇔ m = 3 (3s-aa-lim-4 3b)', () => {
    const g = build('fn_equiv', { variable: 'm', start: '4m-8=4', goals: ['m=3'], on: R });
    const spec = g.nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], '4m=12⇔m=3')).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judgeRelationLine(spec, [], 'm=2')).toMatchObject({ kind: 'wrong' });
    // x is not this step's letter.
    expect(judgeRelationLine(spec, [], 'x=3')).toEqual({ kind: 'unreadable' });
    expect(notationOf(g.nodes[0])).toMatchObject({ realLetters: ['m'] });
    expect(() =>
      build('fn_equiv', { variable: 'm', start: '4m-8=4', goals: ['m=4'], on: R }),
    ).toThrow();
    expect(() => build('fn_equiv', { variable: 'L', start: 'L=1', goals: ['L=1'], on: R })).toThrow(
      /variable must be/,
    );
  });

  it('15e^(−k) = 9 ⇔ k = ln(5/3)', () => {
    const g = build('fn_equiv', {
      variable: 'k',
      start: '15e^(-k)=9',
      goals: ['k=ln(5/3)'],
      on: R,
    });
    const spec = g.nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], 'e^(-k)=3/5')).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(spec, ['e^(-k)=3/5'], '-k=ln(3/5)⇔k=ln(5/3)')).toEqual({
      kind: 'accepted',
      final: true,
    });
  });

  it('fn_relation for every t of [0, 1]', () => {
    const g = build('fn_relation', {
      variable: 't',
      lhs: 't^2',
      rel: '<=',
      rhs: 't',
      on: { from: 0, to: 1, fromOpen: false, toOpen: false },
    });
    const spec = g.nodes.find(n => n.relation)!.relation!;
    expect(judgeRelationLine(spec, [], 't^2=t×t<=t')).toMatchObject({ kind: 'accepted' });
    expect(() =>
      build('fn_relation', {
        variable: 't',
        lhs: 't^2',
        rel: '<=',
        rhs: 't',
        on: { from: 0, to: 2, fromOpen: false, toOpen: false },
      }),
    ).toThrow();
  });
});

// ---------------------------------------------------------------------------
// Section 3, `line.solution_set`: sets, «ou», ∈, checked as truth sets.

describe('readSet: the books’ set notation as chains', () => {
  const letter = { type: 'var' as const, name: 'x' };
  const num = (t: string) => {
    const p = parseExpression(t, { variables: [] });
    return p.ok ? p.ast : null;
  };
  it('reads lists, intervals, unions, ∅, ℝ, ℝ \\ {…}', () => {
    expect(readSet('{-6 ; 0 ; 6}', letter, num)).toHaveLength(3);
    expect(readSet('[-3 ; 1]', letter, num)![0]!.rels).toEqual(['≤', '≤']);
    expect(readSet(']-∞ ; -3] ∪ [0 ; +∞[', letter, num)).toHaveLength(2);
    expect(readSet('∅', letter, num)).toHaveLength(1);
    expect(readSet('ℝ \\ {1 ; -1}', letter, num)).toHaveLength(3);
    expect(readSet('{}', letter, num)).toHaveLength(1);
  });
  it('refuses what is not a set', () => {
    for (const bad of ['[-∞ ; 2]', '[1 ; 2', '[1 , 2]', '{1 ; x}', ']0 ; +∞]', '1']) {
      expect(readSet(bad, letter, t => (t === 'x' ? null : num(t)))).toBeNull();
    }
  });
});

describe('fn_equiv with set: true', () => {
  const equiv = (start: string, goals: string[], extra: object = {}) =>
    build('fn_equiv', { start, goals, on: R, set: true, ...extra }).nodes[0]!.relation!;

  it('x² − 6x = 0: «x = 0 ou x = 6», «S = {0 ; 6}»', () => {
    const spec = equiv('x^2-6x=0', ['S={0;6}']);
    const done = { kind: 'accepted', final: true };
    expect(judgeRelationLine(spec, [], 'x(x-6)=0⇔x=0 ou x=6')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'x=0 ∨ x=6')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'S={0 ; 6}')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'x∈{6 ; 0}')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'x(x-6)=0')).toEqual({ kind: 'accepted', final: false });
    // A lost solution, a wrong one.
    expect(judgeRelationLine(spec, [], 'x=6')).toMatchObject({ kind: 'wrong' });
    expect(judgeRelationLine(spec, [], 'S={0 ; -6}')).toMatchObject({ kind: 'wrong' });
    // Another letter, not a set.
    expect(judgeRelationLine(spec, [], 't∈{0 ; 6}')).toEqual({ kind: 'unreadable' });
    expect(() => equiv('x^2-6x=0', ['S={0;-6}'])).toThrow(/does not have the solutions/);
  });

  it('x² − 2x − 8 ≥ 0: a union of intervals, its brackets checked', () => {
    const spec = equiv('x^2-2x-8>=0', ['x<=-2 ou x>=4']);
    const done = { kind: 'accepted', final: true };
    expect(judgeRelationLine(spec, [], '(x+2)(x-4)≥0')).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judgeRelationLine(spec, [], 'x≤-2 ou x≥4')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'S=]-∞ ; -2]∪[4 ; +∞[')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'S=]-∞ ; -2[∪]4 ; +∞[')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_strict',
    });
    expect(judgeRelationLine(spec, [], 'S=[-2 ; 4]')).toMatchObject({
      kind: 'wrong',
      slip: 'ineq_direction',
    });
  });

  it('∈ an interval, ∅, ℝ, ℝ \\ {…}', () => {
    const done = { kind: 'accepted', final: true };
    expect(judgeRelationLine(equiv('x^2+2x-3<=0', ['-3<=x<=1']), [], 'x∈[-3 ; 1]')).toEqual(
      done,
    );
    expect(judgeRelationLine(equiv('x^2+1<0', ['S=∅']), [], 'S=∅')).toEqual(done);
    expect(judgeRelationLine(equiv('x^2+1>0', ['S=ℝ']), [], 'S=ℝ')).toEqual(done);
    const spec = equiv('(x^2-1)^2>0', ['S=ℝ\\{-1;1}']);
    expect(judgeRelationLine(spec, [], 'S=ℝ\\{-1 ; 1}')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'S=ℝ')).toMatchObject({ kind: 'wrong' });
  });

  it('a constant end: x ∈ ]α ; +∞[', () => {
    const spec = equiv('x^3+4x-2>0', [`x>${ALPHA}`], {
      constants: { [ALPHA]: { g: 'x^3+4x-2', interval: [0, 1] } },
    });
    expect(judgeRelationLine(spec, [], `S=]${ALPHA} ; +∞[`)).toEqual({
      kind: 'accepted',
      final: true,
    });
  });

  it('without set: true nothing reads as a set (the default is unchanged)', () => {
    const spec = build('fn_equiv', { start: 'x^2-6x=0', goals: ['x(x-6)=0'], on: R })
      .nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], 'x=0 ou x=6')).toEqual({ kind: 'unreadable' });
    expect(judgeRelationLine(spec, [], 'S={0 ; 6}')).toEqual({ kind: 'unreadable' });
  });
});

describe('the set keys: typed, checked, read back', () => {
  const typed = (keys: string[]) =>
    keys.reduce((s, k) => apply(s, k as Key), emptyEditor());

  it('S = {0 ; 6} is typed as plain symbols, and reads back', () => {
    const s = typed(['S', '=', '{', '0', ';', '6', '}']);
    expect(toLine(s.root)).toBe('S={0;6}');
    expect(diagnoseLine(s.root)).toBeNull();
    for (const line of [
      'S={0;6}',
      'x∈]-∞;-3]∪[0;+∞[',
      'x=0∨x=6',
      'S=∅',
      'S=ℝ\\{-1;1}',
    ]) {
      const nodes = fromExpression(line, ['x'], { line: true });
      expect(nodes && toLine(nodes)).toBe(line);
      expect(() => lineLatex(line)).not.toThrow();
    }
  });

  it('the fraction key after «[0 ; 1» takes 1 alone', () => {
    const s = typed(['x', '∈', '[', '0', ';', '1', 'frac', '2', 'right', ']']);
    expect(toLine(s.root)).toBe('x∈[0;1/2]');
  });

  it('the pad shows the set rows on a set step only', () => {
    const g = build('fn_equiv', { start: 'x^2-6x=0', goals: ['S={0;6}'], on: R, set: true });
    const n = notationOf(g.nodes[0]);
    expect(n).toMatchObject({ relations: true, sets: true });
    const rows = padLayers({ letters: 'x', notation: n })[0]!.rows;
    expect(rows.slice(-2)).toEqual(SET_ROWS);
    const plain = build('fn_equiv', { start: 'x^2-6x=0', goals: ['x(x-6)=0'], on: R });
    expect(notationOf(plain.nodes[0])).not.toHaveProperty('sets');
  });
});

// ---------------------------------------------------------------------------
// Section 4, `line.param`: x and a parameter on one line.

describe('letter_lines in x and a parameter', () => {
  it('f′(x) = 3ax² + b, checked as the derivative in x', () => {
    const args = {
      letters: ['x', 'a', 'b'],
      ref: '3ax^2+b',
      target: '3ax^2+b',
      derivativeOf: 'ax^3+bx+1',
    };
    expect(() => build('letter_lines', args)).not.toThrow();
    expect(() => build('letter_lines', { ...args, derivativeOf: 'ax^3+bx^2' })).toThrow(
      /not the derivative/,
    );
    const g = build('letter_lines', { ...args, ref: "3ax^2+b", target: '3ax^2+b' });
    const ev = onBoard(g);
    expect(ev('compute', '3ax^2+b')).toMatchObject({ kind: 'credit' });
    expect(ev('compute', '3x^2+b')).toMatchObject({ kind: 'expr_wrong' });
    const n = notationOf(g.nodes[0]);
    expect(n).toMatchObject({ realLetters: ['x', 'a', 'b'] });
    expect(padLayers({ letters: 'x', notation: n })[0]!.rows.at(-1)).toEqual(['a', 'b']);
  });

  it('xˢ − 1 with s whole: true only at whole s', () => {
    const letters = ['x', { name: 's', whole: { min: 1, max: 8 } }];
    const g = build('letter_lines', {
      letters,
      ref: '(x-1)(x^(s-1)+x^(s-2))',
      target: 'x^s-x^(s-2)',
    });
    expect(onBoard(g)('compute', 'x^s-x^(s-2)')).toMatchObject({ kind: 'credit' });
    expect(() =>
      build('letter_lines', { letters: ['x', { name: 's', whole: { min: 1, max: 2 } }], ref: 'x', target: 'x' }),
    ).toThrow(/4 to 61 values/);
  });
});

describe('fn_limit_lines with a parameter (pilot 3s-aa-lim-4 3a)', () => {
  const args = {
    expr: 'mx-8',
    at: '4',
    side: 'left',
    value: '4m-8',
    param: { name: 'm' },
  };

  it('is confirmed at each value; a wrong value at one m is refused', () => {
    expect(() => build('fn_limit_lines', args)).not.toThrow();
    expect(() => build('fn_limit_lines', { ...args, value: '4m+8' })).toThrow(/at m = 2/);
    expect(() => build('fn_limit_lines', { ...args, param: { name: 'x' } })).toThrow(/param.name/);
  });

  it('his line in m is judged at every m', () => {
    const g = build('fn_limit_lines', args);
    const node = g.nodes.find(n => n.id === 'limit')!;
    const spec = node.limit!;
    expect(spec.body).toBe('mx-8');
    expect(spec.param?.cases).toHaveLength(3);
    const lim = `lim(x→4⁻)`;
    expect(judgeLimitLine(spec, [], `${lim}(mx-8)=4m-8`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    // Right for m = 2 only.
    expect(judgeLimitLine(spec, [], `${lim}(mx-8)=0`)).toMatchObject({ kind: 'wrong' });
    expect(judgeLimitLine(spec, [], `${lim}(mx-8)=4m+8`)).toMatchObject({ kind: 'wrong' });
    expect(notationOf(node)).toMatchObject({ limits: true, realLetters: ['x', 'm'] });
    expect(node.label).toContain('m');
  });

  it('values with a forme indéterminée for some only are refused', () => {
    expect(() =>
      build('fn_limit_lines', {
        expr: '(mx-4)/(x-2)',
        at: '2',
        value: '+inf',
        side: 'right',
        param: { name: 'm', values: [2, 3] },
      }),
    ).toThrow();
  });
});

describe('fn_limit_lines in the paper letter (λ, h)', () => {
  it('lim(h→0) ((2+h)² − 4)/h = 4, written in h', () => {
    const g = build('fn_limit_lines', {
      expr: '((2+h)^2-4)/h',
      at: 0,
      value: '4',
      goals: ['4+h'],
      variable: 'h',
    });
    const form = g.nodes.find(n => n.id === 'limit_form')!;
    const value = g.nodes.find(n => n.id === 'limit')!;
    expect(form.label).toContain('h');
    const head = 'lim(h→0)';
    const l1 = `${head}((2+h)^2-4)/h=${head}(4h+h^2)/h=${head}(4+h)`;
    expect(judgeLimitLine(form.limit!, [], l1)).toMatchObject({ kind: 'accepted', final: true });
    expect(judgeLimitLine(value.limit!, [], `${head}(4+h)=4`, [l1])).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    // The same line in x is not a line in h.
    expect(judgeLimitLine(value.limit!, [], 'lim(x→0)(4+x)=4', [l1])).toEqual({
      kind: 'unreadable',
    });
    const n = notationOf(value);
    expect(n).toMatchObject({ limits: true, realLetters: ['h'] });
    expect(padLayers({ letters: 'x', notation: n })[0]!.rows[0]).toContain('h');
  });

  it('lim(λ→0⁺) λ ln λ = 0; a limit in λ that writes x is refused', () => {
    const g = build('fn_limit_lines', {
      expr: 'λln(λ)',
      at: 0,
      side: 'right',
      value: '0',
      variable: 'λ',
    });
    const spec = g.nodes.find(n => n.id === 'limit')!.limit!;
    expect(spec.body).toBe('λln(λ)');
    expect(judgeLimitLine(spec, [], 'lim(λ→0⁺)λln(λ)=0')).toMatchObject({
      kind: 'accepted',
    });
    expect(() =>
      build('fn_limit_lines', { expr: 'xln(λ)', at: 0, side: 'right', value: '0', variable: 'λ' }),
    ).toThrow(/writes x/);
  });
});

describe('the rows pack B1 unblocks, with their exercises’ own data', () => {
  const OPEN = (from: number | string, to: number | string) => ({
    from,
    to,
    fromOpen: true,
    toOpen: true,
  });
  const done = { kind: 'accepted', final: true };

  it('3s-aa-nd-4 3a: (f(a + h) − f(a))/h = 2a − 3 + h for a < 2', () => {
    const g = build('letter_lines', {
      letters: [{ name: 'a', on: OPEN('-inf', 2) }, 'h'],
      names: { f: 'x^2-3x+2' },
      ref: '(f(a+h)-f(a))/h',
      target: '2a-3+h',
    });
    const ev = onBoard(g);
    expect(ev('compute', '(f(a+h)-f(a))/h=(2ah+h^2-3h)/h')).toMatchObject({ kind: 'support' });
    expect(ev('compute', '2a-3+h')).toMatchObject({ kind: 'credit' });
    expect(ev('compute', '2a-3')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('3s-aa-nd-5 4, 5a, 5b: f′(a), then a ⇔ chain in a on ]4, +∞[', () => {
    const on = OPEN(4, 'inf');
    expect(() =>
      build('letter_lines', {
        letters: [{ name: 'a', on }],
        ref: '(a-1)/sqrt(a^2-2a-8)',
        target: '(a-1)/sqrt(a^2-2a-8)',
      }),
    ).not.toThrow();
    const s5a = build('fn_equiv', {
      variable: 'a',
      start: '(a-1)/sqrt(a^2-2a-8)=5/4',
      goals: ['a^2-2a-24=0'],
      on,
    }).nodes[0]!.relation!;
    const l1 = '4(a-1)=5sqrt(a^2-2a-8)⇔16(a-1)^2=25(a^2-2a-8)';
    expect(judgeRelationLine(s5a, [], l1)).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(s5a, [l1], '9a^2-18a-216=0⇔a^2-2a-24=0')).toEqual(done);
    const s5b = build('fn_equiv', {
      variable: 'a',
      start: 'a^2-2a-24=0',
      goals: ['a=6'],
      on,
      set: true,
    }).nodes[0]!.relation!;
    expect(judgeRelationLine(s5b, [], '(a-6)(a+4)=0⇔a=6')).toEqual(done);
  });

  it('4sab-exp-1 1a, 1b: e^(2x) − 3eˣ + 2 = 0 and eˣ ≤ 3e⁻ˣ as sets', () => {
    const a = build('fn_equiv', {
      start: 'e^(2x)-3e^x+2=0',
      goals: ['S={0;ln(2)}'],
      on: R,
      set: true,
    }).nodes[0]!.relation!;
    expect(
      judgeRelationLine(a, [], '(e^x-1)(e^x-2)=0⇔e^x=1 ou e^x=2⇔x=0 ou x=ln(2)'),
    ).toEqual(done);
    expect(judgeRelationLine(a, [], 'S={0 ; ln(2)}')).toEqual(done);
    expect(judgeRelationLine(a, [], 'S={1 ; 2}')).toMatchObject({ kind: 'wrong' });
    const b = build('fn_equiv', {
      start: 'e^x<=3e^(-x)',
      goals: ['S=]-∞;ln(3)/2]'],
      on: R,
      set: true,
    }).nodes[0]!.relation!;
    expect(judgeRelationLine(b, [], 'e^(2x)≤3⇔2x≤ln(3)⇔S=]-∞ ; ln(3)/2]')).toEqual(
      done,
    );
  });
});

describe('a set answer holds only values of the domain D (pilot 3s-limites-ex4 Q4b)', () => {
  const D = { from: 4, to: 'inf', fromOpen: true, toOpen: true };
  const spec = build('fn_equiv', { start: 'x^2-28x+75=0', goals: ['S={25}'], on: D, set: true })
    .nodes[0]!.relation!;
  const done = { kind: 'accepted', final: true };

  it('S = {25 ; 3} and S = {−25 ; 25} are wrong on ]4, +∞[: 3 and −25 are not in D', () => {
    expect(judgeRelationLine(spec, [], 'S={25 ; 3}')).toEqual({
      kind: 'wrong',
      slip: 'set_outside_domain',
      x: 3,
      exact: [3, 1],
    });
    expect(judgeRelationLine(spec, [], 'S={-25 ; 25}')).toMatchObject({
      kind: 'wrong',
      slip: 'set_outside_domain',
      x: -25,
    });
    expect(judgeRelationLine(spec, [], 'x∈{25 ; 3}')).toMatchObject({
      slip: 'set_outside_domain',
    });
    expect(judgeRelationLine(spec, [], 'S={25}')).toEqual(done);
  });

  it('«x = 25 ou x = 3» is a step of the chain, never its end; S = {25} after it ends it', () => {
    const l1 = '(x-25)(x-3)=0⇔x=25 ou x=3';
    expect(judgeRelationLine(spec, [], l1)).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(spec, [], 'x=25 ou x=3')).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(spec, [l1], 'S={25}')).toEqual(done);
  });

  it('no solution in D: x = −1 does not end it, S = {−1} is wrong, S = ∅ ends it', () => {
    const none = build('fn_equiv', { start: 'x+1=0', goals: ['S=∅'], on: D, set: true })
      .nodes[0]!.relation!;
    expect(judgeRelationLine(none, [], 'x=-1')).toEqual({ kind: 'accepted', final: false });
    expect(judgeRelationLine(none, [], 'S={-1}')).toMatchObject({ slip: 'set_outside_domain' });
    expect(judgeRelationLine(none, [], 'S=∅')).toEqual(done);
  });

  it('an interval that leaves D, ℝ on a smaller D, an excluded point', () => {
    const sq = build('fn_equiv', { start: 'x^2>25', goals: ['S=]5;+∞['], on: D, set: true })
      .nodes[0]!.relation!;
    expect(judgeRelationLine(sq, [], 'S=]5 ; +∞[')).toEqual(done);
    expect(judgeRelationLine(sq, [], 'S=]-∞ ; -5[∪]5 ; +∞[')).toMatchObject({
      slip: 'set_outside_domain',
    });
    const pos = build('fn_equiv', { start: 'x^2>0', goals: ['x>4'], on: D, set: true })
      .nodes[0]!.relation!;
    expect(judgeRelationLine(pos, [], 'S=ℝ')).toMatchObject({ slip: 'set_outside_domain' });
    expect(judgeRelationLine(pos, [], 'S=]4 ; +∞[')).toEqual(done);
    const hole = build('fn_equiv', {
      start: '(x^2-x)/(x-1)=x',
      goals: ['S=ℝ\\{1}'],
      on: R,
      exclude: [1],
      set: true,
    }).nodes[0]!.relation!;
    expect(judgeRelationLine(hole, [], 'S=ℝ')).toMatchObject({
      slip: 'set_outside_domain',
      x: 1,
    });
    expect(judgeRelationLine(hole, [], 'S=ℝ\\{1}')).toEqual(done);
  });

  it('the slip has its words, and the equiv step names it only with set: true', () => {
    expect(spec.kind === 'equiv' && spec.set).toBe(true);
    const ev = onBoard(build('fn_equiv', { start: 'x^2-28x+75=0', goals: ['S={25}'], on: D, set: true }));
    expect(ev('solve', 'S={25 ; 3}')).toMatchObject({
      kind: 'mutation',
      misconceptionId: 'mut.set_outside_domain',
      at: 'x=3',
    });
  });
});

describe('a wrong ⇔ step on an equation is a wrong step, not «strict or large»', () => {
  it('4m − 8 = 4 ⇔ m = −1', () => {
    const g = build('fn_equiv', { variable: 'm', start: '4m-8=4', goals: ['m=3'], on: R });
    const spec = g.nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], '4m=12⇔m=-1')).toMatchObject({ kind: 'wrong' });
    expect(judgeRelationLine(spec, [], 'm=-1')).not.toHaveProperty('slip');
    expect(onBoard(g)('solve', 'm=-1')).toMatchObject({ kind: 'expr_wrong' });
  });

  it('an inequation keeps ineq_strict', () => {
    const spec = build('fn_equiv', { start: 'x>2', goals: ['x>2'], on: R }).nodes[0]!.relation!;
    expect(judgeRelationLine(spec, [], 'x≥2')).toMatchObject({ slip: 'ineq_strict' });
  });
});
