/**
 * Lines with a letter on the board (src/method/exprLine.ts): f(−x) rewritten
 * down to f(x) (ex4 A1), a derivative down to its « Montrer que » form (A3a),
 * and P(Y = 1) as a formula in n (ex2 3.a). The engine compares; nothing is
 * evaluated by the language.
 */
import { evaluateLine } from './frame';
import type { Graph, GraphNode } from './graph';
import {
  exprSides,
  judgeExprLine,
  splitLabels,
  type ExprSpec,
} from './exprLine';
import { lineLatex } from './lineChain';
import { replyForLine } from './replies';

const A1: ExprSpec = {
  variable: 'x',
  ref: 'e^(-x)/(1+e^(-2x))',
  goals: ['e^x/(1+e^(2x))'],
  goalNames: ['f(x)'],
  knownWrong: [{ expr: 'e^(-x)/(1-e^(2x))', id: 'exp_neg_sign' }],
};
const A3: ExprSpec = {
  variable: 'x',
  ref: '(1-e^(2x))e^x/(1+e^(2x))^2',
  goals: ['(1-e^(2x))e^x/(1+e^(2x))^2'],
  knownWrong: [{ expr: '(1-e^(2x))e^x/(1+e^(2x))', id: 'den_not_squared' }],
};
const Q3: ExprSpec = {
  variable: 'n',
  ref: 'n*7/10*(3/10)^(n-1)',
  goals: [],
  knownWrong: [{ expr: '7/10*(3/10)^(n-1)', id: 'forgets_count' }],
};

describe('a line with x: each side equal to the one before, the goal form finishes', () => {
  it('his first line is the question written out, with or without its label', () => {
    for (const raw of ['f(-x)=e^(-x)/(1+e^(-2x))', 'e^(-x)/(1+e^(-2x))']) {
      expect(judgeExprLine(A1, [], raw)).toEqual({
        kind: 'accepted',
        final: false,
        jumped: false,
      });
    }
  });

  it('a step on the way, then the goal form or the goal by name', () => {
    const first = 'e^(-x)/(1+e^(-2x))';
    expect(
      judgeExprLine(A1, [first], '(e^(-x)*e^(2x))/((1+e^(-2x))*e^(2x))'),
    ).toMatchObject({ kind: 'accepted', final: false });
    expect(judgeExprLine(A1, [first], 'e^(x)/(e^(2x)+1)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
    expect(judgeExprLine(A1, [first], 'e^x/(e^(2x)+1)=f(x)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });

  it('a copy of his last line is not a step', () => {
    const first = 'e^(-x)/(1+e^(-2x))';
    expect(judgeExprLine(A1, [first], first)).toEqual({ kind: 'unchanged' });
  });

  it('a wrong line names its slip, or says which part of the fraction differs', () => {
    const first = 'e^(-x)/(1+e^(-2x))';
    expect(judgeExprLine(A1, [first], 'e^(-x)/(1-e^(2x))')).toMatchObject({
      kind: 'wrong',
      slip: 'exp_neg_sign',
    });
    expect(judgeExprLine(A1, [first], 'e^x/(1+e^(-2x))')).toMatchObject({
      kind: 'wrong',
      where: 'numerator',
    });
  });

  it('two sides of his own line that differ: the first "=" that does not hold', () => {
    expect(judgeExprLine(A1, [], 'e^(-x)/(1+e^(-2x))=e^x/(2+e^(2x))')).toEqual({
      kind: 'mismatch',
      at: 0,
    });
  });

  it('the derivative: the quotient rule, then the given form', () => {
    expect(
      judgeExprLine(A3, [], "f'(x)=(e^x(1+e^(2x))-e^x*2e^(2x))/(1+e^(2x))^2"),
    ).toMatchObject({ kind: 'accepted', final: false });
    expect(
      judgeExprLine(
        A3,
        ['(e^x+e^(3x)-2e^(3x))/(1+e^(2x))^2'],
        '(e^x-e^(3x))/(1+e^(2x))^2=e^x(1-e^(2x))/(1+e^(2x))^2',
      ),
    ).toMatchObject({ kind: 'accepted', final: true });
    // The 2 of e^(2x)'s derivative forgotten.
    expect(
      judgeExprLine(A3, [], '(e^x(1+e^(2x))-e^x*e^(2x))/(1+e^(2x))^2'),
    ).toMatchObject({ kind: 'wrong', where: 'numerator' });
  });
});

describe('a goal he knows before writing (parity, « Montrer que »): the calculation comes first', () => {
  const P: ExprSpec = { ...A1, given: true };
  const D: ExprSpec = { ...A3, goalNames: ["f'(x)"], given: true };
  const start = 'e^(-x)/(1+e^(-2x))';

  it('the goal alone is a copy of the question, with or without its label or name', () => {
    for (const raw of [
      'f(-x)=e^x/(1+e^(2x))',
      'e^x/(1+e^(2x))',
      'f(-x)=e^x/(e^(2x)+1)=f(x)',
    ]) {
      expect(judgeExprLine(P, [], raw)).toEqual({
        kind: 'skipped',
        what: 'start',
      });
    }
    expect(
      judgeExprLine(D, [], "f'(x)=(1-e^(2x))e^x/(1+e^(2x))^2"),
    ).toEqual({ kind: 'skipped', what: 'start' });
  });

  it('the start, then the name of the goal: the simplified form is missing', () => {
    expect(judgeExprLine(P, [], `f(-x)=${start}=f(x)`)).toEqual({
      kind: 'skipped',
      what: 'simplify',
    });
  });

  it('the calculation then the goal finishes, on one chain or over several lines', () => {
    expect(
      judgeExprLine(P, [], `f(-x)=${start}=e^x/(e^(2x)+1)=f(x)`),
    ).toMatchObject({ kind: 'accepted', final: true });
    expect(judgeExprLine(P, [`f(-x)=${start}`], 'e^x/(e^(2x)+1)')).toMatchObject(
      { kind: 'accepted', final: true },
    );
    expect(
      judgeExprLine(D, [], "f'(x)=(e^x(1+e^(2x))-e^x*2e^(2x))/(1+e^(2x))^2"),
    ).toMatchObject({ kind: 'accepted', final: false });
    expect(
      judgeExprLine(
        D,
        ["f'(x)=(e^x(1+e^(2x))-e^x*2e^(2x))/(1+e^(2x))^2"],
        '(1-e^(2x))e^x/(1+e^(2x))^2',
      ),
    ).toMatchObject({ kind: 'accepted', final: true });
  });

  it('a step whose goal he finds himself (a limit form) still finishes in one line', () => {
    expect(judgeExprLine(A1, [], 'e^x/(1+e^(2x))')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });

  it('a wrong line stays wrong: the copy rule never hides a slip', () => {
    expect(judgeExprLine(P, [], 'e^(-x)/(1-e^(2x))')).toMatchObject({
      kind: 'wrong',
      slip: 'exp_neg_sign',
    });
  });
});

describe('a formula in n: compared exactly at n = 2 to 12', () => {
  it('any right formula finishes the step, C(n,1) and decimals included', () => {
    for (const raw of [
      'P(Y=1)=C(n,1)*(7/10)*(3/10)^(n-1)',
      'n*0,7*0,3^(n-1)',
      '7n/10*(3/10)^(n-1)',
    ]) {
      expect(judgeExprLine(Q3, [], raw)).toMatchObject({
        kind: 'accepted',
        final: true,
      });
    }
  });

  it('the count forgotten is its slip; a letter it does not know is unreadable', () => {
    expect(judgeExprLine(Q3, [], '(7/10)*(3/10)^(n-1)')).toEqual({
      kind: 'wrong',
      slip: 'forgets_count',
    });
    expect(judgeExprLine(Q3, [], 'k*7/10')).toEqual({ kind: 'unreadable' });
  });

  it('« simplifier »: with finalWithout, a right side that still holds « ! » or « / » is a step, not the end', () => {
    const SIMPLIFY: ExprSpec = {
      variable: 'n',
      ref: '(n+2)!/n!',
      goals: [],
      finalWithout: ['!', '/'],
      knownWrong: [],
    };
    expect(judgeExprLine(SIMPLIFY, [], '(n+2)!/n!')).toMatchObject({
      kind: 'accepted',
      final: false,
    });
    expect(
      judgeExprLine(SIMPLIFY, [], '(n+2)!/n! = (n+2)(n+1)n!/n! = (n+1)(n+2)'),
    ).toMatchObject({ kind: 'accepted', final: true });
    // Without finalWithout (Q3), the question written back still finishes, as before.
    expect(judgeExprLine(Q3, [], 'n*7/10*(3/10)^(n-1)')).toMatchObject({
      kind: 'accepted',
      final: true,
    });
  });
});

describe('a line with x written with the counting keys', () => {
  const EXPAND: ExprSpec = {
    variable: 'x',
    ref: '(x+2)^2',
    goals: ['x^2+4x+4'],
    knownWrong: [],
  };

  it('C(2,1)x × 2 is read as 2x × 2 (the notation was unreadable before)', () => {
    expect(
      judgeExprLine(EXPAND, [], '(x+2)^2 = C(2,2)x^2 + C(2,1)x×2 + C(2,0)×2^2'),
    ).toMatchObject({ kind: 'accepted', final: false });
    expect(judgeExprLine(EXPAND, [], 'C(2,1)x + 4')).toMatchObject({
      kind: 'wrong',
    });
    expect(judgeExprLine(EXPAND, [], 'C(2,')).toEqual({ kind: 'unreadable' });
  });
});

describe('labels', () => {
  it('a leading label keeps its own "="', () => {
    expect(splitLabels('P(Y=1)=n*7/10')).toEqual({
      labels: ['P(Y=1)'],
      body: 'n*7/10',
    });
    expect(exprSides("f'(x) = a = b")).toEqual(['a', 'b']);
    // A line's or a tangent's equation written whole (2026-12-17).
    expect(exprSides('y = -3x + 3', ['x'])).toEqual(['-3x + 3']);
    expect(exprSides('T : y = -3(x - 0) + 3 = -3x + 3', ['x'])).toEqual([
      '-3(x - 0) + 3',
      '-3x + 3',
    ]);
    expect(exprSides('(D): y=2x', ['x'])).toEqual(['2x']);
    // y as a letter of the line stays a side.
    expect(exprSides('y = 2x', ['x', 'y'])).toEqual(['y', '2x']);
    expect(lineLatex('P(Y=1)=7n/10')).toMatch(/^P\(Y=1\) = /);
  });

  it('a side that starts with a function is a calculation, not a label', () => {
    expect(splitLabels('f(x)=sqrt(x^2+2x+1+4)=sqrt(x^2+2x+5)')).toEqual({
      labels: ['f(x)'],
      body: 'sqrt(x^2+2x+1+4)=sqrt(x^2+2x+5)',
    });
    expect(exprSides('ln(e^2)=2')).toEqual(['ln(e^2)', '2']);
    expect(exprSides('g(x) = exp(x+1) = e*exp(x)')).toEqual([
      'exp(x+1)',
      'e*exp(x)',
    ]);
  });
});

describe('on the board: a card whose node is written with a letter', () => {
  const node: GraphNode = {
    id: 'parity',
    planCard: 'rewrite',
    role: 'result',
    unit: 'ratio',
    value: [0, 1],
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    expr: A1,
  };
  const graph: Graph = {
    spec: { reds: 0, blacks: 0, k: 0, j: 0 },
    order: 'unordered',
    nodes: [node],
    cards: ['rewrite'],
    mutate: () => [],
  };
  const run = (raw: string, accepted: string[] = []) =>
    evaluateLine({
      raw,
      graph,
      table: { kept: [], dropped: [] } as never,
      card: 'rewrite',
      credited: new Set(),
      accepted,
    }).outcome;

  it('a step on the way supports, the goal form credits and closes the card', () => {
    expect(run('e^(-x)/(1+e^(-2x))')).toMatchObject({ kind: 'support' });
    expect(run('e^x/(1+e^(2x))', ['e^(-x)/(1+e^(-2x))'])).toMatchObject({
      kind: 'credit',
      completes: true,
    });
  });

  it('a slip is the library slip; another wrong line says where; a number never lands', () => {
    expect(run('e^(-x)/(1-e^(2x))')).toMatchObject({
      kind: 'mutation',
      misconceptionId: 'mut.exp_neg_sign',
    });
    expect(run('e^x/(1+e^(-2x))')).toMatchObject({
      kind: 'expr_wrong',
      where: 'numerator',
    });
    expect(run('0').kind).not.toBe('credit');
  });

  it('a goal he knew, copied: not credited, not a mistake, and he is told to write the calculation', () => {
    const given: GraphNode = { ...node, expr: { ...A1, given: true } };
    const o = evaluateLine({
      raw: 'f(-x)=e^x/(1+e^(2x))',
      graph: { ...graph, nodes: [given] },
      table: { kept: [], dropped: [] } as never,
      card: 'rewrite',
      credited: new Set(),
      accepted: [],
    }).outcome;
    expect(o).toMatchObject({ kind: 'skipped', what: 'start' });
    const reply = replyForLine(o, {
      raw: 'f(-x)=e^x/(1+e^(2x))',
      misconceptions: new Map(),
      shown: [],
      target: null,
      recap: () => ({ kind: 'neutral', code: 'generic' }),
    });
    expect(reply.verdict).toEqual({
      kind: 'ungraded',
      outcome: 'unexplained',
      node: 'parity',
    });
    expect(reply.parts).toContainEqual({
      kind: 'note',
      tone: 'info',
      note: { kind: 'neutral', code: 'expr_show_start' },
    });
  });
});
