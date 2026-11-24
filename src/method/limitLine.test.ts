/**
 * The limit judge (docs/LIM_RELATION_LINES_PLAN.md 2.3): every limit line of
 * docs/exercises/BAC-M-LN-EX1.md and BAC-M-EXP-EX1.md judged right, with its
 * rewriting chain and its lemma lines, through the template's own nodes; the
 * typical wrong versions of the plan's and the docs' tables named; the D99
 * rule (the value after the work); the board's outcomes and notes; a similar
 * question reviewed after he submits (one line settles both steps).
 */
import { evaluateLine, reviewLine } from './frame';
import type { Graph, GraphNode } from './graph';
import {
  judgeLimitLine,
  limitReveal,
  type LimitSpec,
  type LimitVerdict,
} from './limitLine';
import { mutationsFor } from './mutations';
import { replyForLine } from './replies';
import { buildGraphFor } from './templates';
import { parseLatexSubset } from '../lesson/math/latexSubset';
import './library';

const INF = '∞';
const TO = '→';
const P = '⁺';
const M = '⁻';
const lim = (at: string) => `lim(x${TO}${at})`;
const PINF = lim(`+${INF}`);
const MINF = lim(`-${INF}`);

const build = (args: object): Graph =>
  buildGraphFor(
    { template: 'fn_limit_lines', args: args as never },
    { inputs: {} },
  );
const node = (g: Graph, id: string): GraphNode =>
  g.nodes.find(n => n.id === id)!;
const spec = (g: Graph, id: string): LimitSpec => node(g, id).limit!;
const judge = (
  g: Graph,
  id: string,
  raw: string,
  accepted: string[] = [],
  earlier: string[] = [],
): LimitVerdict => judgeLimitLine(spec(g, id), accepted, raw, earlier);

// The questions of the two exercises, with the content's arguments of their docs.
const LN = {
  a1: build({
    expr: 'ln(x)-x+1',
    name: 'φ',
    at: '0',
    side: 'right',
    value: '-inf',
    valueSlips: [{ value: '1', id: 'ln_domain_forgotten' }],
  }),
  a2: build({
    expr: 'ln(x)-x+1',
    name: 'φ',
    at: '+inf',
    value: '-inf',
    goals: ['x(ln(x)/x-1+1/x)'],
    valueSlips: [
      { value: '0', id: 'fi_as_value' },
      { value: '1', id: 'fi_as_value' },
      { value: '+inf', id: 'dominant_term_wrong' },
    ],
    lemmas: [{ expr: 'ln(x)/x', slips: [{ value: '1', id: 'ln_over_x_one' }] }],
  }),
  b: build({
    expr: 'ln(x)-x+1',
    name: 'φ',
    body: 'φ(x)/(x-1)',
    at: '1',
    value: '0',
    given: true,
    goals: ['ln(x)/(x-1)-1'],
    valueSlips: [{ value: '1', id: 'known_limit_misused' }],
  }),
  B1a: build({
    expr: 'x-1+(1+ln(x))/x',
    name: 'f',
    at: '0',
    side: 'right',
    value: '-inf',
  }),
  B1b1: build({
    expr: 'x-1+(1+ln(x))/x',
    name: 'f',
    at: '+inf',
    value: '+inf',
    goals: ['x-1+1/x+ln(x)/x'],
  }),
  B1b2: build({
    expr: 'x-1+(1+ln(x))/x',
    name: 'f',
    body: 'f(x)-(x-1)',
    at: '+inf',
    value: '0',
    given: true,
    goals: ['1/x+ln(x)/x'],
  }),
};
const EXP = {
  a1: build({ expr: 'e^x-x-1', name: 'g', at: '-inf', value: '+inf' }),
  a2: build({
    expr: 'e^x-x-1',
    name: 'g',
    at: '+inf',
    value: '+inf',
    goals: ['x(e^x/x-1-1/x)'],
    valueSlips: [
      { value: '0', id: 'fi_as_value' },
      { value: '-inf', id: 'dominant_term_wrong' },
    ],
  }),
  b1: build({
    expr: '(e^x+1)/(e^x-1)-x',
    name: 'f',
    at: '0',
    side: 'left',
    value: '-inf',
  }),
  b2: build({
    expr: '(e^x+1)/(e^x-1)-x',
    name: 'f',
    at: '0',
    side: 'right',
    value: '+inf',
  }),
  B2b: build({
    expr: '(e^x+1)/(e^x-1)-x',
    name: 'f',
    at: '+inf',
    value: '-inf',
    goals: ['1-x+2/(e^x-1)'],
    valueSlips: [{ value: '1', id: 'term_dropped' }],
  }),
  B2d: build({
    expr: '(e^x+1)/(e^x-1)-x',
    name: 'f',
    body: 'f(x)-(-x+1)',
    at: '+inf',
    value: '0',
    given: true,
    goals: ['2/(e^x-1)'],
  }),
  B2e1: build({
    expr: '(e^x+1)/(e^x-1)-x',
    name: 'f',
    at: '-inf',
    value: '+inf',
    goals: ['1-x+2/(e^x-1)'],
  }),
  B2e2: build({
    expr: '(e^x+1)/(e^x-1)-x',
    name: 'f',
    body: 'f(x)-(-x-1)',
    at: '-inf',
    value: '0',
    given: true,
    goals: ['2e^x/(e^x-1)', '2+2/(e^x-1)'],
  }),
};

describe('every limit line of the two exercises is right, to the end of its step', () => {
  // [graph, the node the line ends, the line]
  const rows: [string, Graph, string, string][] = [
    ['ln 1.a1', LN.a1, 'limit', `${lim(`0${P}`)}(ln(x)-x+1)=-${INF}`],
    ['ln 1.a1 with the name', LN.a1, 'limit', `${lim(`0${P}`)}φ(x)=-${INF}`],
    [
      'ln 1.a2 (« +∞ − ∞ », a factor, ln x / x → 0)',
      LN.a2,
      'limit_form',
      `${PINF}(ln(x)-x+1)=${PINF}x(ln(x)/x-1+1/x)=-${INF}`,
    ],
    [
      'ln 1.b (« 0/0 », ln x/(x − 1) → 1)',
      LN.b,
      'limit_form',
      `${lim('1')}(ln(x)-x+1)/(x-1)=${lim('1')}(ln(x)/(x-1)-1)=0`,
    ],
    [
      'ln B.1.a ((−∞) × (+∞))',
      LN.B1a,
      'limit',
      `${lim(`0${P}`)}(x-1+(1+ln(x))/x)=-${INF}`,
    ],
    [
      'ln B.1.b1',
      LN.B1b1,
      'limit_form',
      `${PINF}(x-1+(1+ln(x))/x)=${PINF}(x-1+1/x+ln(x)/x)=+${INF}`,
    ],
    [
      'ln B.1.b2 (its body is f(x) − (x − 1) near +∞)',
      LN.B1b2,
      'limit_form',
      `${PINF}(1/x+ln(x)/x)=0`,
    ],
    [
      'ln B.1.b2 with the name',
      LN.B1b2,
      'limit_form',
      `${PINF}(f(x)-(x-1))=${PINF}(1/x+ln(x)/x)=0`,
    ],
    ['exp A.1.a1', EXP.a1, 'limit', `${MINF}(e^x-x-1)=+${INF}`],
    [
      'exp A.1.a2 (eˣ/x → +∞)',
      EXP.a2,
      'limit_form',
      `${PINF}(e^x-x-1)=${PINF}x(e^x/x-1-1/x)=+${INF}`,
    ],
    [
      'exp B.1.b at 0⁻ (k/0⁻)',
      EXP.b1,
      'limit',
      `${lim(`0${M}`)}((e^x+1)/(e^x-1)-x)=-${INF}`,
    ],
    [
      'exp B.1.b at 0⁺ (k/0⁺)',
      EXP.b2,
      'limit',
      `${lim(`0${P}`)}((e^x+1)/(e^x-1)-x)=+${INF}`,
    ],
    [
      'exp B.2.b',
      EXP.B2b,
      'limit_form',
      `${PINF}((e^x+1)/(e^x-1)-x)=${PINF}(1-x+2/(e^x-1))=-${INF}`,
    ],
    [
      'exp B.2.b by a factor eˣ',
      EXP.B2b,
      'limit_form',
      `${PINF}((e^x+1)/(e^x-1)-x)=${PINF}((1+e^(-x))/(1-e^(-x))-x)=-${INF}`,
    ],
    ['exp B.2.d', EXP.B2d, 'limit_form', `${PINF}2/(e^x-1)=0`],
    ['exp B.2.e1', EXP.B2e1, 'limit', `${MINF}(1-x+2/(e^x-1))=+${INF}`],
    ['exp B.2.e2', EXP.B2e2, 'limit_form', `${MINF}2e^x/(e^x-1)=0`],
  ];
  it.each(rows)('%s', (_, g, id, raw) => {
    expect(judge(g, id, raw)).toEqual({ kind: 'accepted', final: true });
    // The same line also ends the value (one line on paper).
    expect(judge(g, 'limit', raw)).toEqual({ kind: 'accepted', final: true });
  });

  it('the steps with a forme indéterminée have a rewriting node, the others one line', () => {
    expect(LN.a1.nodes.map(n => n.id)).toEqual(['limit']);
    expect(LN.a2.nodes.map(n => n.id)).toEqual(['limit_form', 'limit']);
    expect(LN.b.nodes.map(n => n.id)).toEqual(['limit_form', 'limit']);
    expect(LN.B1a.nodes.map(n => n.id)).toEqual(['limit']);
    expect(EXP.a1.nodes.map(n => n.id)).toEqual(['limit']);
    expect(EXP.B2e1.nodes.map(n => n.id)).toEqual(['limit']);
    expect(EXP.B2e2.nodes.map(n => n.id)).toEqual(['limit_form', 'limit']);
  });
});

describe('a chain over several lines: lemmas, a form on the way, the value after the work', () => {
  it('ln 1.a2: the form, a lemma, the rewriting, then the value alone', () => {
    const g = LN.a2;
    const form = `${PINF}(ln(x)-x+1)=+${INF}-${INF}`;
    expect(judge(g, 'limit_form', form)).toEqual({
      kind: 'accepted',
      final: false,
      form: `+${INF}-${INF}`,
    });
    expect(judge(g, 'limit_form', `${PINF}ln(x)/x=0`, [form])).toEqual({
      kind: 'accepted',
      final: false,
      lemma: true,
    });
    const rewrite = `${PINF}(ln(x)-x+1)=${PINF}x(ln(x)/x-1+1/x)`;
    expect(judge(g, 'limit_form', rewrite, [form])).toEqual({
      kind: 'accepted',
      final: true,
    });
    // On the value card, the rewriting is his work: the value alone ends it.
    expect(judge(g, 'limit', `-${INF}`, [], [form, rewrite])).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(
      judge(g, 'limit', `${PINF}x(ln(x)/x-1+1/x)=-${INF}`, [], [rewrite]),
    ).toEqual({
      kind: 'accepted',
      final: true,
    });
    // The rewriting line written again on the value card ends it too (not «already written»).
    expect(judge(g, 'limit', `${rewrite}=-${INF}`, [], [rewrite])).toEqual({
      kind: 'accepted',
      final: true,
    });
  });

  it('ex4 A2 (e^x/(1 + e^(2x))): the parts put in by hand, 1/(0 + ∞), lemma lines', () => {
    const g = build({
      expr: 'e^x/(1+e^(2x))',
      name: 'f',
      at: '+inf',
      value: '0',
      given: true,
      goals: ['e^(-x)/(e^(-2x)+1)', 'e^(-x)/(1+e^(-2x))'],
      knownWrong: [{ expr: 'e^x/(e^(-2x)+1)', id: 'multiplies_one_part' }],
      limitSlips: [{ expr: '1/(1+1)', id: 'value_at_0_vs_limit' }],
      lemmas: [
        {
          expr: 'e^(-x)',
          slips: [
            { value: '-inf', id: 'exp_neg_limit_wrong' },
            { value: '1', id: 'exp_neg_limit_wrong' },
          ],
        },
      ],
    });
    const rewrite = `${PINF}f(x)=${PINF}e^(-x)/(e^(-2x)+1)`;
    expect(judge(g, 'limit_form', rewrite)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judge(g, 'limit', `${PINF}e^(-x)=0`, [], [rewrite])).toMatchObject({
      lemma: true,
      final: false,
    });
    expect(judge(g, 'limit', `${PINF}e^(-x)=-${INF}`, [], [rewrite])).toEqual({
      kind: 'wrong',
      slip: 'exp_neg_limit_wrong',
    });
    expect(judge(g, 'limit', '0/(0+1)=0', [], [rewrite])).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(
      judge(g, 'limit', `${PINF}f(x)=${PINF}1/(e^(-x)+e^x)=1/(0+${INF})=0`),
    ).toEqual({ kind: 'accepted', final: true });
    expect(judge(g, 'limit', '1/(1+1)=1/2', [], [rewrite])).toEqual({
      kind: 'wrong',
      slip: 'value_at_0_vs_limit',
    });
  });

  it('D99: the value with no work is skipped where a form needs work or the statement prints it', () => {
    // A forme indéterminée: the value alone, or lim f = value, is a copy.
    expect(judge(LN.a2, 'limit', `${PINF}(ln(x)-x+1)=-${INF}`)).toEqual({
      kind: 'skipped',
    });
    expect(judge(LN.a2, 'limit', `-${INF}`)).toEqual({ kind: 'skipped' });
    // ln 1.b: « 0/0 = 0 » by a wrong road is not the end: 0 alone is skipped,
    // the form given a value is a note.
    expect(judge(LN.b, 'limit', '0')).toEqual({ kind: 'skipped' });
    expect(judge(LN.b, 'limit', '0/0=0')).toEqual({
      kind: 'note',
      code: 'fi_value',
    });
    // Printed (given) with no forme indéterminée: the copy finishes nothing.
    const printed = build({ expr: 'x^2+1', at: '1', value: '2', given: true });
    expect(printed.nodes.map(n => n.id)).toEqual(['limit']);
    expect(judge(printed, 'limit', `${lim('1')}(x^2+1)=2`)).toEqual({
      kind: 'skipped',
    });
    expect(judge(printed, 'limit', `${lim('1')}(x^2+1)=1^2+1=2`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    // Neither: one line, or the value alone (read back as lim f(x) = value).
    expect(judge(LN.a1, 'limit', `-${INF}`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    const plain = build({ expr: 'x^2+1', at: '1', value: '2' });
    expect(judge(plain, 'limit', `${lim('1')}(x^2+1)=2`)).toEqual({
      kind: 'accepted',
      final: true,
    });
    expect(judge(plain, 'limit', '2')).toEqual({
      kind: 'accepted',
      final: true,
    });
  });

  it('the rewriting card ends at a lim body with no forme indéterminée, never on the question written back', () => {
    expect(
      judge(LN.a2, 'limit_form', `${PINF}(ln(x)-x+1)=${PINF}(ln(x)-x+1)`),
    ).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(judge(LN.a2, 'limit_form', `${PINF}φ(x)`)).toEqual({
      kind: 'accepted',
      final: false,
    });
    // Algebra with no lim is a line on the way; the card wants the lim body.
    expect(judge(LN.a2, 'limit_form', 'ln(x)-x+1=x(ln(x)/x-1+1/x)')).toEqual({
      kind: 'accepted',
      final: false,
    });
    expect(
      judge(LN.a2, 'limit_form', `${PINF}x(ln(x)/x-1+1/x)`, [
        'ln(x)-x+1=x(ln(x)/x-1+1/x)',
      ]),
    ).toEqual({ kind: 'accepted', final: true });
    // A value line on the rewriting card: right, on the way.
    expect(
      judge(
        build({
          expr: 'e^x/(1+e^(2x))',
          at: '+inf',
          value: '0',
          goals: ['e^(-x)/(e^(-2x)+1)'],
        }),
        'limit_form',
        '0/(0+1)=0',
      ),
    ).toEqual({ kind: 'accepted', final: false });
  });

  it('the same line again is «already written»', () => {
    const raw = `${PINF}(ln(x)-x+1)=+${INF}-${INF}`;
    expect(judge(LN.a2, 'limit_form', raw, [raw])).toEqual({
      kind: 'unchanged',
    });
  });
});

describe('the typical wrong lines are named', () => {
  const rows: [string, Graph, string, string, LimitVerdict][] = [
    // The sign of ∞ swapped.
    [
      'ln 1.a1 = +∞',
      LN.a1,
      'limit',
      `${lim(`0${P}`)}(ln(x)-x+1)=+${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    [
      'ln B.1.a = +∞',
      LN.B1a,
      'limit',
      `${lim(`0${P}`)}(x-1+(1+ln(x))/x)=+${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    [
      'exp A.1.a1 = −∞',
      EXP.a1,
      'limit',
      `${MINF}(e^x-x-1)=-${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    [
      'exp B.1.b 0⁻ → +∞',
      EXP.b1,
      'limit',
      `${lim(`0${M}`)}((e^x+1)/(e^x-1)-x)=+${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    [
      'exp B.1.b 0⁺ → −∞',
      EXP.b2,
      'limit',
      `${lim(`0${P}`)}((e^x+1)/(e^x-1)-x)=-${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    [
      'exp B.2.e1 = −∞ (oddness read as «the same limit»)',
      EXP.B2e1,
      'limit',
      `${MINF}(1-x+2/(e^x-1))=-${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    // A value for ∞: the content's road, else unnamed with the engine's reason.
    [
      'ln 1.a1 = 1 (ln 0 taken as 0)',
      LN.a1,
      'limit',
      `${lim(`0${P}`)}(ln(x)-x+1)=1`,
      { kind: 'wrong', slip: 'ln_domain_forgotten' },
    ],
    [
      'ln 1.a1 = 2 (unnamed)',
      LN.a1,
      'limit',
      `${lim(`0${P}`)}(ln(x)-x+1)=2`,
      { kind: 'wrong', why: 'value_for_infinity' },
    ],
    [
      'exp B.2.b = 1 (−x forgotten)',
      EXP.B2b,
      'limit',
      `${PINF}(1-x+2/(e^x-1))=1`,
      { kind: 'wrong', slip: 'term_dropped' },
    ],
    // A form taken as a value: the content's road, or after the form a note.
    [
      'ln 1.a2 = 0 (« +∞ − ∞ » as 0)',
      LN.a2,
      'limit',
      `${PINF}(ln(x)-x+1)=0`,
      { kind: 'wrong', slip: 'fi_as_value' },
    ],
    [
      'ln 1.a2 «+∞ − ∞ = 0»',
      LN.a2,
      'limit',
      `${PINF}(ln(x)-x+1)=+${INF}-${INF}=0`,
      { kind: 'note', code: 'fi_value' },
    ],
    [
      'ln 1.a2 = +∞ (ln x the winner)',
      LN.a2,
      'limit',
      `${PINF}(ln(x)-x+1)=+${INF}`,
      { kind: 'wrong', slip: 'dominant_term_wrong' },
    ],
    [
      'exp A.1.a2 = 0',
      EXP.a2,
      'limit',
      `${PINF}(e^x-x-1)=0`,
      { kind: 'wrong', slip: 'fi_as_value' },
    ],
    [
      'exp A.1.a2 = −∞',
      EXP.a2,
      'limit',
      `${PINF}(e^x-x-1)=-${INF}`,
      { kind: 'wrong', slip: 'dominant_term_wrong' },
    ],
    // The known limit misused.
    [
      'ln 1.b = 1 (−1 forgotten)',
      LN.b,
      'limit',
      `${lim('1')}(ln(x)-x+1)/(x-1)=1`,
      { kind: 'wrong', slip: 'known_limit_misused' },
    ],
    [
      'a lemma: ln x / x → 1',
      LN.a2,
      'limit',
      `${PINF}ln(x)/x=1`,
      { kind: 'wrong', slip: 'ln_over_x_one' },
    ],
    // The lim dropped.
    [
      'ln 1.a2 «ln(x) − x + 1 = 0»',
      LN.a2,
      'limit_form',
      'ln(x)-x+1=0',
      { kind: 'wrong', slip: 'lim_dropped' },
    ],
    [
      'ln B.1.b1 «x − 1 + 1/x + ln(x)/x = +∞»',
      LN.B1b1,
      'limit_form',
      `x-1+1/x+ln(x)/x=+${INF}`,
      { kind: 'wrong', slip: 'lim_dropped' },
    ],
    [
      'lim A = B, the lim gone',
      LN.B1b1,
      'limit_form',
      `${PINF}(x-1+(1+ln(x))/x)=x-1+1/x+ln(x)/x`,
      { kind: 'wrong', slip: 'lim_dropped' },
    ],
    // The wrong point (the equal limits at −∞ and 0⁺ of exp f are told apart).
    [
      'exp B.1.b written at 0⁻ for 0⁺',
      EXP.b2,
      'limit',
      `${lim(`0${M}`)}((e^x+1)/(e^x-1)-x)=+${INF}`,
      { kind: 'wrong', slip: 'lim_wrong_point' },
    ],
    [
      'exp B.2.e1 written at 0⁺',
      EXP.B2e1,
      'limit',
      `${lim(`0${P}`)}((e^x+1)/(e^x-1)-x)=+${INF}`,
      { kind: 'wrong', slip: 'lim_wrong_point' },
    ],
    [
      'ln 1.b written at 1⁺ only',
      LN.b,
      'limit',
      `${lim(`1${P}`)}(ln(x)-x+1)/(x-1)=0`,
      { kind: 'wrong', slip: 'lim_wrong_point' },
    ],
    // The wrong point and a wrong value: the value's slip first, the point
    // («the calculation works») only when the rest is right (UX test B2).
    [
      'ln 1.a1 written at 0 with ln 0 taken as 0',
      LN.a1,
      'limit',
      `${lim('0')}φ(x)=1`,
      { kind: 'wrong', slip: 'ln_domain_forgotten' },
    ],
    [
      'ln 1.a1 written at 0, the value right',
      LN.a1,
      'limit',
      `${lim('0')}φ(x)=-${INF}`,
      { kind: 'wrong', slip: 'lim_wrong_point' },
    ],
    [
      'ln 1.a1 written at 0, the sign of ∞ wrong',
      LN.a1,
      'limit',
      `${lim('0')}φ(x)=+${INF}`,
      { kind: 'wrong', slip: 'inf_sign', why: 'inf_sign' },
    ],
    // A form where the rules give the limit.
    [
      'ln B.1.a «= ∞/∞»',
      LN.B1a,
      'limit',
      `${lim(`0${P}`)}(x-1+(1+ln(x))/x)=${INF}/${INF}`,
      { kind: 'wrong', slip: 'not_indeterminate' },
    ],
    // ∞ with no sign: a note.
    [
      'exp B.1.b «= ∞»',
      EXP.b1,
      'limit',
      `${lim(`0${M}`)}((e^x+1)/(e^x-1)-x)=${INF}`,
      { kind: 'note', code: 'inf_unsigned' },
    ],
    [
      'x → ∞ with no sign',
      EXP.a2,
      'limit_form',
      `${lim(INF)}(e^x-x-1)`,
      { kind: 'note', code: 'inf_unsigned' },
    ],
    // Another function with the same limit: not a rewriting.
    [
      'lim eˣ/(1+e²ˣ) = lim eˣ/e²ˣ',
      build({
        expr: 'e^x/(1+e^(2x))',
        at: '+inf',
        value: '0',
        goals: ['e^(-x)/(e^(-2x)+1)'],
      }),
      'limit_form',
      `${PINF}e^x/(1+e^(2x))=${PINF}e^x/e^(2x)`,
      { kind: 'note', code: 'same_limit' },
    ],
  ];
  it.each(rows)('%s', (_, g, id, raw, verdict) => {
    expect(judge(g, id, raw)).toEqual(verdict);
  });

  it('a rewriting that is not the function near the point: the content slip, else a mismatch shown with ≠', () => {
    const g = build({
      expr: 'e^x/(1+e^(2x))',
      at: '+inf',
      value: '0',
      goals: ['e^(-x)/(e^(-2x)+1)'],
      knownWrong: [{ expr: 'e^x/(e^(-2x)+1)', id: 'multiplies_one_part' }],
    });
    expect(
      judge(g, 'limit_form', `${PINF}e^x/(1+e^(2x))=${PINF}e^x/(e^(-2x)+1)`),
    ).toEqual({
      kind: 'wrong',
      slip: 'multiplies_one_part',
    });
    expect(
      judge(g, 'limit_form', `${PINF}e^x/(1+e^(2x))=${PINF}1/(e^(-x)+1)`),
    ).toEqual({
      kind: 'mismatch',
      at: 0,
      shown: `${PINF}e^x/(1+e^(2x)) ≠ ${PINF}1/(e^(-x)+1)`,
    });
  });

  it("the gap to another line (Δ written y = x) is a part's limit, never the step's end", () => {
    // f(x) − x tends to −1: a true line on the way, not the asymptote.
    expect(judge(LN.B1b2, 'limit', `${PINF}(f(x)-x)=-1`)).toEqual({
      kind: 'accepted',
      final: false,
      lemma: true,
    });
    expect(judge(LN.B1b2, 'limit', `${PINF}(f(x)-x)=0`)).toEqual({
      kind: 'wrong',
      why: 'other_value',
    });
    // Δ′ written y = x + 1 at −∞: the gap tends to +∞, not 0.
    expect(judge(EXP.B2e2, 'limit', `${MINF}(f(x)-(x+1))=0`)).toEqual({
      kind: 'wrong',
      why: 'value_for_infinity',
    });
  });

  it('a line with other relations, or no lim notation it can read, reads nothing', () => {
    expect(judge(LN.a1, 'limit', `${lim(`0${P}`)}(ln(x)-x+1)<0`)).toEqual({
      kind: 'unreadable',
    });
    expect(judge(LN.a1, 'limit', `2${lim(`0${P}`)}ln(x)=-${INF}`)).toEqual({
      kind: 'unreadable',
    });
    expect(judge(LN.a1, 'limit', `lim(n${TO}0)ln(n)`)).toEqual({
      kind: 'unreadable',
    });
  });
});

describe('on the board (evaluateLine) and in the reply', () => {
  const g = LN.a2;
  const table = mutationsFor(g);
  const ev = (
    card: string,
    raw: string,
    accepted: string[] = [],
    earlier: string[] = [],
  ) =>
    evaluateLine({
      raw,
      graph: g,
      table,
      card,
      credited: new Set(),
      accepted,
      earlier,
    }).outcome;
  const reply = (o: ReturnType<typeof ev>) =>
    replyForLine(o, {
      raw: 'x',
      misconceptions: new Map(),
      shown: [],
      target: null,
      recap: () => ({ kind: 'neutral', code: 'generic' }),
    });

  it('maps each verdict onto an outcome', () => {
    const rewrite = `${PINF}(ln(x)-x+1)=${PINF}x(ln(x)/x-1+1/x)`;
    expect(ev('rewrite', rewrite)).toMatchObject({
      kind: 'credit',
      completes: true,
    });
    expect(ev('rewrite', `${PINF}(ln(x)-x+1)=+${INF}-${INF}`)).toMatchObject({
      kind: 'limit_form',
      form: `+${INF}-${INF}`,
    });
    expect(ev('rewrite', `${PINF}ln(x)/x=0`)).toMatchObject({
      kind: 'support',
    });
    // Not printed: the value alone wants its work («write how you found it»).
    expect(ev('limit', `-${INF}`)).toMatchObject({ kind: 'unexplained' });
    expect(reply(ev('limit', `-${INF}`)).parts).toContainEqual({
      kind: 'note',
      tone: 'info',
      note: { kind: 'neutral', code: 'show_work' },
    });
    // Printed (ln 1.b, « Montrer que … = 0 »): a copy of the statement.
    const printed = mutationsFor(LN.b);
    expect(
      evaluateLine({
        raw: '0',
        graph: LN.b,
        table: printed,
        card: 'limit',
        credited: new Set(),
      }).outcome,
    ).toMatchObject({ kind: 'skipped', what: 'start' });
    expect(ev('limit', `-${INF}`, [], [rewrite])).toMatchObject({
      kind: 'credit',
    });
    expect(ev('rewrite', 'ln(x)-x+1=0')).toMatchObject({
      kind: 'mutation',
      id: 'lim_dropped',
      misconceptionId: 'mut.lim_dropped',
      strength: 'confirmed',
    });
    expect(ev('limit', `${PINF}(ln(x)-x+1)=+${INF}-${INF}=0`)).toMatchObject({
      kind: 'limit_note',
      code: 'lim_fi_value',
    });
    expect(ev('limit', `${PINF}(ln(x)-x+1)=2`)).toMatchObject({
      kind: 'expr_wrong',
      where: 'whole',
    });
    expect(ev('limit', `${PINF}(ln(x)-x+1)<0`)).toMatchObject({
      kind: 'unreadable',
    });
  });

  it('a right form line: «سطر مليح:», «forme indéterminée», the form on its own line', () => {
    const r = reply(ev('rewrite', `${PINF}(ln(x)-x+1)=+${INF}-${INF}`));
    expect(r.verdict).toMatchObject({
      kind: 'ungraded',
      outcome: 'support',
      node: 'limit_form',
    });
    expect(r.parts).toContainEqual({
      kind: 'note',
      tone: 'success',
      note: { kind: 'neutral', code: 'lim_form', line: `+${INF}-${INF}` },
    });
  });

  it('a note counts nothing', () => {
    const r = reply(ev('limit', `${PINF}(ln(x)-x+1)=+${INF}-${INF}=0`));
    expect(r.verdict).toMatchObject({
      kind: 'ungraded',
      outcome: 'unexplained',
    });
    expect(r.parts).toContainEqual({
      kind: 'note',
      tone: 'info',
      note: { kind: 'neutral', code: 'lim_fi_value' },
    });
  });

  it('the nodes are labelled as the exam writes them, named, and show the lim keys', () => {
    expect(node(LN.B1b2, 'limit').label).toBe(
      '\\lim_{x \\to +\\infty} \\left(f(x)-\\left(x-1\\right)\\right)',
    );
    expect(node(LN.a1, 'limit').label).toBe('\\lim_{x \\to 0^{+}} \u03C6(x)');
    for (const each of [...Object.values(LN), ...Object.values(EXP)]) {
      for (const n of each.nodes) {
        expect(() => parseLatexSubset(n.label!)).not.toThrow();
      }
    }
    expect(node(LN.a2, 'limit_form').nameKey).toBe('limitNode.limit_form');
    expect(node(LN.a2, 'limit').nameKey).toBe('limitNode.limit');
  });

  it('the end of the help ladder: the rewritten form (content) and the engine value', () => {
    expect(limitReveal(spec(LN.a2, 'limit_form'))).toBe(
      `${PINF}φ(x)=${PINF}x(ln(x)/x-1+1/x)`,
    );
    expect(limitReveal(spec(LN.a2, 'limit'))).toBe(
      `${PINF}φ(x)=${PINF}x(ln(x)/x-1+1/x)=-${INF}`,
    );
    expect(limitReveal(spec(LN.B1b2, 'limit'))).toBe(
      `${PINF}(f(x)-(x-1))=${PINF}(1/x+ln(x)/x)=0`,
    );
    expect(limitReveal(spec(LN.a1, 'limit'))).toBe(
      `${lim(`0${P}`)}φ(x)=-${INF}`,
    );
  });
});

describe('a similar question, reviewed after he submits', () => {
  it('one line ends the rewriting and the value: both nodes are settled', () => {
    const g = LN.a2;
    const table = mutationsFor(g);
    const credited = new Set<string>();
    const onTheWay = new Map<string, string[]>();
    expect(
      reviewLine(
        g,
        table,
        `${PINF}(ln(x)-x+1)=+${INF}-${INF}`,
        credited,
        onTheWay,
      ),
    ).toEqual({ outcome: 'other' });
    expect(
      reviewLine(
        g,
        table,
        `${PINF}(ln(x)-x+1)=${PINF}x(ln(x)/x-1+1/x)=-${INF}`,
        credited,
        onTheWay,
      ),
    ).toEqual({ outcome: 'credit', nodeId: 'limit', also: ['limit_form'] });
  });

  it('the rewriting first, then the value alone on its own line', () => {
    const g = LN.a2;
    const table = mutationsFor(g);
    const credited = new Set<string>();
    const onTheWay = new Map<string, string[]>();
    expect(
      reviewLine(
        g,
        table,
        `${PINF}(ln(x)-x+1)=${PINF}x(ln(x)/x-1+1/x)`,
        credited,
        onTheWay,
      ),
    ).toEqual({ outcome: 'credit', nodeId: 'limit_form' });
    credited.add('limit_form');
    expect(reviewLine(g, table, `-${INF}`, credited, onTheWay)).toEqual({
      outcome: 'credit',
      nodeId: 'limit',
    });
  });

  it('a slip is named', () => {
    expect(
      reviewLine(
        LN.a1,
        mutationsFor(LN.a1),
        `${lim(`0${P}`)}(ln(x)-x+1)=+${INF}`,
        new Set(),
      ),
    ).toEqual({
      outcome: 'slip',
      id: 'inf_sign',
      nodeId: 'limit',
      strength: 'confirmed',
    });
  });
});
