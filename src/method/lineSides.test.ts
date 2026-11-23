/**
 * The shared line reader (docs/LIM_RELATION_LINES_PLAN.md step 0): the
 * splitter at depth 0, the sides (lim, expression, value, form, α), the
 * printed names, and the old judges, which answer «unreadable» on the new
 * notation and never «right».
 */
import { evaluateLine } from './frame';
import type { Graph } from './graph';
import { judgeExprLine, type ExprSpec } from './exprLine';
import { evalChain, lineLatex } from './lineChain';
import { parseLatexSubset } from '../lesson/math/latexSubset';
import {
  composed,
  hasNewNotation,
  normalizeLine,
  readSide,
  splitLine,
  substituteNames,
} from './lineSides';
import { buildGraphFor } from './templates';
import { mutationsFor } from './mutations';
import './library';

const LE = '≤';
const GE = '≥';
const IFF = '⇔';
const INF = '∞';
const ALPHA = 'α';
const TO = '→';

/** Every new-notation line of the plan and of the two 4ème M exercises. */
const NEW_LINES = [
  `lim(x${TO}+${INF})f(x)=lim(x${TO}+${INF})e^(-x)/(e^(-2x)+1)=0`,
  `lim(x${TO}1⁺)(2x+1)/(x-1)=+${INF}`,
  `lim(x${TO}+${INF})e^(x)/(1+e^(2x))=${INF}/${INF}`,
  `x${GE}0${IFF}e^(x)${GE}1`,
  `f(x)-(2x-1)=e^(-x)>0`,
  `1,2<${ALPHA}<1,3`,
  `ln(x)${LE}x-1`,
  `x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+3/4>0`,
  `(1+ln(x))/x>0${IFF}1+ln(x)>0${IFF}ln(x)>-1${IFF}x>e^(-1)`,
  `(ln(x)-x+1)/x${LE}0`,
  `e^x${GE}x+1`,
  `2/(e^x-1)${LE}2/x`,
  `2e^x/(e^x-1)<0`,
  `f(0,47)<0`,
  `0,47<${ALPHA}<0,48`,
  `e^(-x)>0`,
  `+${INF}`,
  `lim(x${TO}0)(x^2+1)=1`,
];

describe('splitLine: statements and sides, at depth 0', () => {
  it('splits ⇔ first, then the relations', () => {
    const r = splitLine(`(1+ln(x))/x>0${IFF}1+ln(x)>0`)!;
    expect(r.links).toEqual([IFF]);
    expect(r.statements.map(s => s.sides)).toEqual([
      ['(1+ln(x))/x', '0'],
      ['1+ln(x)', '0'],
    ]);
    expect(r.statements[0]!.rels).toEqual(['>']);
  });
  it('a chain keeps its relations in order', () => {
    const r = splitLine(`x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+3/4>0`)!;
    expect(r.statements[0]!.rels).toEqual([GE, '=', '>']);
    expect(r.statements[0]!.sides).toHaveLength(4);
  });
  it('never cuts a lim head (the arrow is not a relation, the head is in parentheses)', () => {
    const r = splitLine(`lim(x${TO}+${INF})f(x)=0`)!;
    expect(r.statements[0]!.sides).toEqual([`lim(x${TO}+${INF})f(x)`, '0']);
  });
  it('reads the ASCII spellings', () => {
    expect(normalizeLine('x<=1<=>x-1<=0')).toBe(`x${LE}1${IFF}x-1${LE}0`);
    expect(normalizeLine('lim(x->1)x')).toBe(`lim(x${TO}1)x`);
  });
  it('an empty side or unpaired parentheses read nothing', () => {
    expect(splitLine('x<')).toBeNull();
    expect(splitLine('(x<1')).toBeNull();
  });
});

describe('readSide', () => {
  it('a lim side: the point, the side of a one-sided limit, the body', () => {
    expect(readSide(`lim(x${TO}+${INF})e^(-x)`)).toMatchObject({
      kind: 'lim',
      variable: 'x',
      point: { at: '+inf', side: 'both' },
      body: 'e^(-x)',
    });
    expect(readSide(`lim(x${TO}-${INF})x`)).toMatchObject({
      point: { at: '-inf' },
    });
    expect(readSide(`lim(x${TO}1⁺)(2x+1)/(x-1)`)).toMatchObject({
      point: { at: 1, exact: [1, 1], side: 'right' },
    });
    expect(readSide(`lim(x${TO}0⁻)e^(1/x)`)).toMatchObject({
      point: { at: 0, side: 'left' },
    });
    expect(readSide(`lim(x${TO}${INF})x`)).toMatchObject({
      point: { at: '+inf', unsigned: true },
    });
    expect(readSide(`lim(x${TO}1/2)x`)).toMatchObject({
      point: { at: 0.5, exact: [1, 2] },
    });
  });
  it('a lim with no body, a one-sided infinity or a lim inside a side reads nothing', () => {
    expect(readSide(`lim(x${TO}1)`)).toBeNull();
    expect(readSide(`lim(x${TO}+${INF}⁺)x`)).toBeNull();
    expect(readSide(`2lim(x${TO}1)x`)).toBeNull();
    expect(readSide(`lim(n${TO}1)x`)).toBeNull();
  });
  it('values: numbers, e, ln 2, ±∞; forms: the four', () => {
    expect(readSide('0,47')).toMatchObject({
      kind: 'value',
      value: { k: 'num', exact: [47, 100] },
    });
    expect(readSide(`-${INF}`)).toMatchObject({
      kind: 'value',
      value: { k: 'inf', sign: -1 },
    });
    expect(readSide(`${INF}`)).toMatchObject({
      kind: 'value',
      value: { k: 'inf', sign: 0 },
    });
    expect(readSide(`1/(0+${INF})`)).toMatchObject({
      kind: 'value',
      value: { k: 'num', v: 0 },
    });
    expect(readSide(`${INF}/${INF}`)).toMatchObject({
      kind: 'form',
      form: 'inf/inf',
    });
    expect(readSide(`+${INF}-${INF}`)).toMatchObject({ kind: 'form' });
    expect(readSide('0/0')).toMatchObject({ kind: 'form', form: '0/0' });
  });
  it('an expression in x; x with ∞ in one side reads nothing', () => {
    expect(readSide('x^2-ln(x)')).toMatchObject({ kind: 'expr' });
    expect(readSide(`x+${INF}`)).toBeNull();
  });
  it('α alone only on an encadrement step', () => {
    expect(readSide(ALPHA, { alpha: true })).toEqual({
      kind: 'alpha',
      text: ALPHA,
    });
    expect(readSide(ALPHA)).toBeNull();
    expect(readSide(`2${ALPHA}`, { alpha: true })).toBeNull();
  });
  it('a printed name reads as its expression, only where the step gives it', () => {
    const names = { f: 'x-1+(1+ln(x))/x' };
    expect(substituteNames('f(0,47)', names)).toBe(
      '((0,47)-1+(1+ln((0,47)))/(0,47))',
    );
    expect(readSide('f(0,47)', { names })).toMatchObject({ kind: 'value' });
    expect(readSide('f(x)-(x-1)', { names })).toMatchObject({ kind: 'expr' });
    expect(readSide('f(0,47)')).toBeNull();
    // exp, ln, abs... are never a name's call.
    expect(substituteNames('exp(x)', { p: 'x' })).toBe('exp(x)');
  });
});

describe('composed: what a chain shows', () => {
  it('≥ = > shows >, = = shows =, < > shows nothing', () => {
    expect(composed([GE, '=', '>'])).toBe('>');
    expect(composed(['=', '='])).toBe('=');
    expect(composed([LE, '='])).toBe(LE);
    expect(composed(['<', '>'])).toBe('mixed');
  });
});

describe('the old judges answer «unreadable» on the new notation, never «right»', () => {
  it('hasNewNotation sees each of them', () => {
    for (const raw of NEW_LINES) {
      expect([raw, hasNewNotation(raw)]).toEqual([raw, true]);
    }
    expect(hasNewNotation('e^x/(1+e^(2x))=f(x)')).toBe(false);
    expect(hasNewNotation('C(10,3)=120')).toBe(false);
  });

  it('a number line (evalChain)', () => {
    for (const raw of NEW_LINES) {
      expect([raw, evalChain(raw, { allowPow: true }).kind]).toEqual([
        raw,
        'unreadable',
      ]);
    }
  });

  it('a line with x (judgeExprLine)', () => {
    const spec: ExprSpec = {
      variable: 'x',
      ref: 'e^(-x)',
      goals: ['e^(-x)'],
      goalNames: ['f(x)'],
      knownWrong: [],
    };
    for (const raw of NEW_LINES) {
      expect([raw, judgeExprLine(spec, [], raw).kind]).toEqual([
        raw,
        'unreadable',
      ]);
    }
  });

  it('a card of an existing template on the board (evaluateLine)', () => {
    const graph: Graph = buildGraphFor(
      {
        template: 'fn_limit',
        args: {
          expr: 'e^x/(1+e^(2x))',
          goals: ['e^(-x)/(e^(-2x)+1)'],
          limit: [0, 1],
          limitForms: ['0/(0+1)'],
        },
      },
      { inputs: {} },
    );
    const table = mutationsFor(graph);
    for (const card of ['rewrite', 'limit']) {
      for (const raw of NEW_LINES) {
        const o = evaluateLine({
          raw,
          graph,
          table,
          card,
          credited: new Set(),
        }).outcome;
        expect([raw, card, o.kind]).toEqual([raw, card, 'unreadable']);
      }
    }
  });
});

describe('lineLatex draws the new lines (his own writing, nothing computed)', () => {
  it('relations, ⇔, lim, ∞, α, ≠ and the printed names, each read by the renderer', () => {
    const cases: [string, RegExp][] = [
      [
        `x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+3/4>0`,
        /\\geq .*\\frac\{3\}\{4\} > 0$/,
      ],
      [
        `lim(x${TO}+${INF})e^(-x)/(e^(-2x)+1)=0`,
        /^\\lim_\{x \\to \+\\infty\} \\frac/,
      ],
      [`lim(x${TO}1\u207A)(2x+1)/(x-1)=+${INF}`, /\\lim_\{x \\to 1\^\{\+\}\}/],
      [`(1+ln(x))/x>0${IFF}1+ln(x)>0`, /\\Leftrightarrow/],
      [`0,47<${ALPHA}<0,48`, /0\{,\}47 < \\alpha < 0\{,\}48/],
      ['f(0,47)<0<f(0,48)', /^f\(0\{,\}47\) < 0 < f\(0\{,\}48\)$/],
      [`x^2-ln(x) ${GE} x^2-x+1 \u2260 (x-1/2)^2+1/4 > 0`, /\\neq/],
    ];
    for (const [raw, want] of cases) {
      const tex = lineLatex(raw);
      expect([raw, tex]).toEqual([raw, expect.stringMatching(want)]);
      expect(() => parseLatexSubset(tex)).not.toThrow();
    }
  });
  it('a line without the new notation is drawn as before', () => {
    expect(lineLatex('C(10,3)=120')).toBe('C_{10}^{3} = 120');
    expect(lineLatex('P(Y=1)=7n/10')).toMatch(/^P\(Y=1\) = /);
  });
});
