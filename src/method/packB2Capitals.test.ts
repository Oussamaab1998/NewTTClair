/**
 * Pack B2, `line.capital_letters` (docs/content/PACK_B2_PLAN.md (b) 2): X,
 * Y, L as a step's own unknowns. The readers' held names moved to
 * private-use characters, so a capital he types is never mistaken for one
 * (the editor, the renderer, α and ∞ on relation lines); a step declares
 * its capitals and the pad shows their keys there only; a set of couples
 * reads (`readTupleSet`).
 */
import {
  PLACEHOLDERS,
  evaluateReal,
  isPlaceholder,
  parseExpression,
} from '../engine/expression';
import { readTupleSet } from '../engine/intervals';
import {
  apply,
  diagnoseLine,
  emptyEditor,
  fromExpression,
  toLine,
  type Key,
} from '../lesson/lines/editor';
import { padLayers } from '../lesson/worksheet/keys';
import { evaluateLine } from './frame';
import { notationOf, type Graph } from './graph';
import { lineLatex } from './lineChain';
import { CAPITAL_LETTERS, lettersArg } from './lineLetters';
import { mutationsFor } from './mutations';
import { judgeRelationLine } from './relationLine';
import { buildGraphFor } from './templates';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const R = { from: '-inf', to: 'inf', fromOpen: true, toOpen: true };
const done = { kind: 'accepted', final: true };
const onWay = { kind: 'accepted', final: false };

describe('the readers hold their pieces under names no student types', () => {
  it('the parser takes a placeholder as one variable, and only when named', () => {
    const q = PLACEHOLDERS[0]!;
    expect(isPlaceholder(q)).toBe(true);
    expect(isPlaceholder('Q')).toBe(false);
    const p = parseExpression(`2${q}+X`, { variables: [q, 'X'] });
    expect(p.ok && p.variables).toEqual(['X', q].sort());
    expect(parseExpression(`2${q}`, { variables: ['x'] }).ok).toBe(false);
  });

  it('the editor: a typed Y beside five held f(…) stays Y', () => {
    // Before: the fifth held group was named Y, so the typed Y read as f(5).
    const line = 'f(1)+f(2)+f(3)+f(4)+f(5)=Y';
    const nodes = fromExpression(line, ['x', 'Y'], { line: true });
    expect(nodes && toLine(nodes)).toBe(line);
  });

  it('the renderer: Y is Y, α is α, ∞ is ∞ on one relation line', () => {
    const tex = lineLatex('Y≥α ⇔ X<+∞');
    expect(tex).toContain('Y');
    expect(tex).toContain('\\alpha');
    expect(tex).toContain('\\infty');
    expect(tex).toContain('X');
    expect(tex).not.toMatch(/[-]/);
  });

  it('the renderer draws a line in X as math, and the counting lines as before', () => {
    expect(lineLatex('2X^2-5X-3=0')).toBe('2X^{2}-5X-3 = 0');
    expect(lineLatex('X=x^2')).toBe('X = x^{2}');
    expect(lineLatex('C(5,2)+3!=13')).toContain('C_{5}^{2}');
    // A printed name is never read as a capital times a group.
    expect(lineLatex('P(A)=0,3')).not.toContain('\\left');
  });
});

describe('a step declares its capitals', () => {
  it('letters: X, Y, L, M read; a reserved capital is refused', () => {
    expect(lettersArg({ letters: ['X', 'Y'] })!.map(l => l.name)).toEqual(['X', 'Y']);
    expect(CAPITAL_LETTERS).toEqual(expect.arrayContaining(['X', 'Y', 'L', 'M']));
    for (const reserved of ['S', 'C', 'A', 'I', 'F', 'D']) {
      expect(() => lettersArg({ letters: [reserved] })).toThrow(/pad's letters/);
    }
  });

  it('a capital that is already a name of the step is a clash (the loader refuses)', () => {
    expect(() =>
      lettersArg({ letters: ['L'], integrals: { L: { f: 'x', from: 0, to: 1 } } }),
    ).toThrow(/already a name/);
    expect(() =>
      build('fn_equiv', {
        variable: 'L',
        start: 'L=1',
        goals: ['L=1'],
        on: R,
        constants: { L: '2' },
      }),
    ).toThrow();
  });

  it('the pad shows X in x’s place on that step only', () => {
    const g = build('fn_equiv', {
      variable: 'X',
      start: '2X^2-5X-3=0',
      goals: ['S={-1/2;3}'],
      on: R,
      set: true,
    });
    const n = notationOf(g.nodes[0]);
    expect(n).toMatchObject({ realLetters: ['X'], sets: true });
    const first = padLayers({ letters: 'x', notation: n })[0]!.rows[0]!;
    expect(first).toContain('X');
    expect(first).not.toContain('x');
    const plain = build('fn_equiv', { start: 'x^2-1=0', goals: ['S={-1;1}'], on: R, set: true });
    const plainRow = padLayers({ letters: 'x', notation: notationOf(plain.nodes[0]) })[0]!.rows[0]!;
    expect(plainRow).not.toContain('X');
  });

  it('X typed on the pad: a line the editor writes and reads back', () => {
    const s = ['2', 'X', 'pow', '2', 'right', '-', '5', 'X', '-', '3', '=', '0'].reduce(
      (st, k) => apply(st, k as Key),
      emptyEditor(),
    );
    expect(toLine(s.root)).toBe('2X^(2)-5X-3=0');
    expect(diagnoseLine(s.root)).toBeNull();
  });
});

describe('lines in X: 2X² − 5X − 3 = 0 (2s-t1-ch02-1 4a shape)', () => {
  const spec = build('fn_equiv', {
    variable: 'X',
    start: '2X^2-5X-3=0',
    goals: ['S={-1/2;3}'],
    on: R,
    set: true,
  }).nodes[0]!.relation!;

  it('judges the chain in X and its set', () => {
    expect(judgeRelationLine(spec, [], '(2X+1)(X-3)=0')).toEqual(onWay);
    expect(judgeRelationLine(spec, [], 'X=-1/2 ou X=3')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'S={-1/2 ; 3}')).toEqual(done);
    expect(judgeRelationLine(spec, [], 'X=3')).toMatchObject({ kind: 'wrong' });
    // Another letter is not this step's: x is not X.
    expect(judgeRelationLine(spec, [], 'x=-1/2 ou x=3')).toEqual({ kind: 'unreadable' });
  });

  it('on the board: the step reads its X line', () => {
    const g = build('fn_equiv', {
      variable: 'X',
      start: '2X^2-5X-3=0',
      goals: ['S={-1/2;3}'],
      on: R,
      set: true,
    });
    const card = g.nodes[0]!.planCard!;
    const out = evaluateLine({
      raw: 'X=-1/2 ou X=3',
      graph: g,
      table: mutationsFor(g),
      card,
      credited: new Set(),
      accepted: [],
    }).outcome;
    expect(out.kind).not.toBe('unreadable');
  });
});

describe('a set of couples (readTupleSet)', () => {
  const num = (t: string) => {
    const p = parseExpression(t, { variables: [] });
    return p.ok ? p.ast : null;
  };
  const values = (s: string, size = 2) =>
    readTupleSet(s, size, num)?.map(t => t.map(n => evaluateReal(n)));

  it('reads couples with «;», or «,» when unambiguous', () => {
    expect(values('{(2;sqrt(3));(-2;-sqrt(3))}')).toEqual([
      [2, Math.sqrt(3)],
      [-2, -Math.sqrt(3)],
    ]);
    expect(values('{(3/2, 9)}')).toEqual([[1.5, 9]]);
    expect(values('{(1;2;3)}', 3)).toEqual([[1, 2, 3]]);
    expect(values('∅')).toEqual([]);
  });

  it('refuses what is not a set of couples', () => {
    expect(values('{2;3}')).toBeUndefined();
    expect(values('(2;3)')).toBeUndefined();
    expect(values('{(2;3;4)}')).toBeUndefined();
    expect(values('{(2;x)}')).toBeUndefined();
  });
});
