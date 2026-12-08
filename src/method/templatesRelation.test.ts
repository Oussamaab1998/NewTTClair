/**
 * The relation templates (docs/LIM_RELATION_LINES_PLAN.md 3.2 to 3.4): every
 * argument checked when the graph is built, and each played on the board
 * with no AI, line by line, on a small authored question (relationMini.ts).
 */
import type { StudentAct } from '../ai/checks/autoCheck';
import { miniCtx, playMini } from '../hybrid/conductor/relationMini';
import { evaluateLine } from './frame';
import { lineLatex } from './lineChain';
import { mutationsFor } from './mutations';
import { RELATION_TEMPLATE_IDS } from './templatesRelation';
import { buildGraphFor, templateOf } from './templates';
import './library';

const LE = '≤';
const GE = '≥';
const IFF = '⇔';
const ALPHA = 'α';
const line = (raw: string): StudentAct => ({ kind: 'line', raw });
const build = (template: string, args: object) =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });
const POS = { from: 0, to: '+inf' };

describe('the relation templates', () => {
  it('are registered with their cards', () => {
    expect(RELATION_TEMPLATE_IDS).toEqual([
      'fn_relation',
      'fn_equiv',
      'fn_encadrement',
    ]);
    expect(templateOf('fn_relation')!.cardKeys).toEqual([
      'rewrite',
      'compare',
      'bound',
      'conclude',
    ]);
    expect(templateOf('fn_equiv')!.cardKeys).toEqual([
      'rewrite',
      'solve',
      'conclude',
    ]);
    expect(templateOf('fn_encadrement')!.cardKeys).toEqual([
      'tvi',
      'signs',
      'frame',
      'conclude',
    ]);
  });

  it('fn_relation refuses a false claim, a known wrong that is right, a rewritten goal that is not lhs', () => {
    const ok = {
      expr: 'ln(x)-x+1',
      lhs: 'ln(x)',
      rel: LE,
      rhs: 'x-1',
      on: POS,
      given: true,
    };
    expect(() => build('fn_relation', ok)).not.toThrow();
    expect(() => build('fn_relation', { ...ok, rel: GE })).toThrow(
      /false at x = 2/,
    );
    expect(() => build('fn_relation', { ...ok, rel: '<' })).toThrow(
      /false at x = 1/,
    );
    expect(() => build('fn_relation', { ...ok, on: 'R' })).not.toThrow();
    expect(() =>
      build('fn_relation', { ...ok, knownWrong: [{ expr: 'ln(x)', id: 'x' }] }),
    ).toThrow(/not wrong/);
    expect(() =>
      build('fn_relation', { ...ok, rewriteGoals: ['ln(x)+1'] }),
    ).toThrow(/is not ln\(x\)/);
    expect(() => build('fn_relation', { ...ok, rel: '=' })).toThrow(
      /rel must be/,
    );
  });

  it("fn_relation: the exercises' claims build, with their nodes named and labelled", () => {
    const g = build('fn_relation', {
      expr: 'x-1+(1+ln(x))/x',
      name: 'f',
      lhs: 'f(x)-x',
      rel: '<=',
      rhs: '0',
      on: POS,
      rewriteGoals: ['(ln(x)-x+1)/x'],
      knownWrong: [{ expr: '(x+1+ln(x))/x', id: 'common_denominator_sign' }],
    });
    expect(g.nodes.map(n => [n.id, n.planCard, n.nameKey])).toEqual([
      ['relation_rewrite', 'rewrite', 'relationNode.rewrite'],
      ['relation', 'compare', 'relationNode.claim'],
    ]);
    expect(g.nodes[0]!.expr?.ref).toBe('((x)-1+(1+ln((x)))/(x))-x');
    expect(g.printed).toEqual(['x-1+(1+ln(x))/x']);
    expect(g.nodes[1]!.label).toBe(lineLatex(`f(x)-x${LE}0`));
    for (const args of [
      { lhs: 'x^2-ln(x)', rel: '>', rhs: '0', on: POS, given: true },
      {
        expr: 'e^x-x-1',
        lhs: 'e^x',
        rel: GE,
        rhs: 'x+1',
        on: 'R',
        given: true,
      },
      {
        lhs: '(e^x+1)/(e^x-1)-x+x-1',
        rel: LE,
        rhs: '2/x',
        on: POS,
        given: true,
        rewriteGoals: ['2/(e^x-1)'],
      },
      {
        lhs: '(e^x+1)/(e^x-1)-x-(-x-1)',
        rel: '<',
        rhs: '0',
        on: { from: '-inf', to: 0 },
        rewriteGoals: ['2e^x/(e^x-1)'],
      },
    ]) {
      expect(() => build('fn_relation', args)).not.toThrow();
    }
  });

  it('fn_equiv refuses a goal with other solutions', () => {
    const ok = {
      expr: '(1+ln(x))/x',
      start: '(1+ln(x))/x>0',
      on: POS,
      goals: ['x>e^(-1)', 'x>1/e'],
    };
    expect(() => build('fn_equiv', ok)).not.toThrow();
    expect(() => build('fn_equiv', { ...ok, goals: ['x>e'] })).toThrow(
      /superset/,
    );
    expect(() => build('fn_equiv', { ...ok, goals: [] })).toThrow(
      /needs goals/,
    );
  });

  it('fn_encadrement refuses two sign changes, a printed encadrement that misses α or is too wide', () => {
    const ok = {
      g: 'x-1+(1+ln(x))/x',
      name: 'f',
      interval: [0.4, 0.5],
      amplitude: '1/100',
      printed: `0,47<${ALPHA}<0,48`,
    };
    const g = build('fn_encadrement', ok);
    expect(g.nodes.map(n => [n.id, n.planCard])).toEqual([
      ['signs', 'signs'],
      ['alpha', 'frame'],
    ]);
    expect(g.nodes[0]!.relation).toMatchObject({ bounds: ['0,47', '0,48'] });
    expect(() =>
      build('fn_encadrement', { ...ok, printed: `0,46<${ALPHA}<0,47` }),
    ).toThrow(/does not hold/);
    expect(() =>
      build('fn_encadrement', { ...ok, printed: `0,4<${ALPHA}<0,5` }),
    ).toThrow(/does not hold/);
    expect(() => build('fn_encadrement', { ...ok, interval: [1, 2] })).toThrow(
      /0 times/,
    );
    expect(() =>
      build('fn_encadrement', {
        g: '(e^x+1)/(e^x-1)-x',
        interval: [1.5, 1.6],
        amplitude: [1, 100],
        printed: `1,54<${ALPHA}<1,55`,
      }),
    ).not.toThrow();
    expect(() =>
      build('fn_encadrement', {
        g: 'x^3+x-3',
        interval: [1, 2],
        amplitude: '1/10',
        printed: `1,2<${ALPHA}<1,3`,
      }),
    ).not.toThrow();
  });

  it('a relation step on the board: support, slip with its x, credit', () => {
    const graph = build('fn_relation', {
      lhs: 'x^2-ln(x)',
      rel: '>',
      rhs: '0',
      on: POS,
      given: true,
    });
    const table = mutationsFor(graph);
    const ev = (raw: string, accepted: string[] = []) =>
      evaluateLine({
        raw,
        graph,
        table,
        card: 'compare',
        credited: new Set(),
        accepted,
      }).outcome;
    expect(ev(`x^2-ln(x)${GE}x^2-x+1`)).toMatchObject({ kind: 'support' });
    expect(ev(`x^2-ln(x)${GE}x^2-x+1=(x-1/2)^2+3/4>0`)).toMatchObject({
      kind: 'credit',
      completes: true,
    });
    expect(ev(`x^2-ln(x)${LE}x^2-x+1`)).toMatchObject({
      kind: 'mutation',
      id: 'ineq_false_somewhere',
      misconceptionId: 'mut.ineq_false_somewhere',
      at: 'x=2',
    });
    expect(ev('x^2-ln(x)>0')).toMatchObject({ kind: 'skipped', what: 'start' });
    expect(ev(`x^2-ln(x)${GE}x^2-x+1<x^2+1`)).toMatchObject({
      kind: 'relation_note',
      code: 'rel_mixed',
    });
  });
});

describe('played on the board (a small authored question, no AI)', () => {
  it('fn_relation: the rewriting, then the comparison, then the conclusion pick', () => {
    const ctx = miniCtx({
      template: 'fn_relation',
      args: {
        expr: '2x-1+e^(-x)',
        name: 'f',
        lhs: 'f(x)-(2x-1)',
        rel: '>',
        rhs: '0',
        on: 'R',
        given: true,
        rewriteGoals: ['e^(-x)'],
        knownWrong: [{ expr: '-e^(-x)', id: 'exp_negative_sign' }],
      },
      keys: ['rewrite', 'compare', 'conclude'],
      built: ['c_rewrite', 'c_limit'],
      target: 'f(x) - (2x - 1) > 0',
    });
    const p = playMini(ctx, [
      line('2x-1+e^(-x)-(2x-1)=2x-1+e^(-x)-2x+1=e^(-x)'),
      line('e^(-x)<0'),
      line('e^(-x)>0'),
    ]);
    expect(p.reasons).toEqual(['credit', 'slip_first', 'credit']);
    expect(p.at).toBe('mA2.c_interpret');
    // The slip names its x, an engine value, as its own line.
    const tryX = p.outs[1]!.reply.find(
      x =>
        x.kind === 'note' &&
        x.note.kind === 'neutral' &&
        x.note.code === 'rel_try_x',
    );
    expect(tryX).toMatchObject({ note: { line: 'x=1' } });
    expect(p.state.session.lines.at(-2)?.match).toMatchObject({
      verdict: 'slip',
      slip: 'ineq_false_somewhere',
    });
  });

  it('fn_equiv: the chain of ⇔ to its goal, a direction kept on the way', () => {
    const ctx = miniCtx({
      template: 'fn_equiv',
      args: {
        expr: '(1+ln(x))/x',
        start: '(1+ln(x))/x>0',
        on: POS,
        goals: ['x>e^(-1)', 'x>1/e'],
      },
      keys: ['solve', 'rewrite', 'conclude'],
      built: ['c_rewrite'],
      target: '\\frac{1+\\ln x}{x} > 0',
    });
    const p = playMini(ctx, [
      line(`(1+ln(x))/x>0${IFF}1+ln(x)>0`),
      line(`ln(x)>-1${IFF}x<e^(-1)`),
      line(`ln(x)>-1${IFF}x>e^(-1)`),
    ]);
    expect(p.reasons).toEqual(['line_note', 'slip_first', 'credit']);
    expect(p.at).toBe('mA2.c_interpret');
  });

  it('fn_encadrement: the signs (one per line), the encadrement, too wide first', () => {
    const ctx = miniCtx({
      template: 'fn_encadrement',
      args: {
        g: 'x-1+(1+ln(x))/x',
        name: 'f',
        interval: [0.4, 0.5],
        amplitude: '1/100',
        printed: `0,47<${ALPHA}<0,48`,
      },
      keys: ['signs', 'frame', 'conclude'],
      built: ['c_rewrite', 'c_limit'],
      target: `0{,}47 < \\alpha < 0{,}48`,
    });
    const p = playMini(ctx, [
      line('f(0,47)>0'),
      line('f(0,47)<0'),
      line('f(0,48)>0'),
      line(`0,4<${ALPHA}<0,5`),
      line(`0,46<${ALPHA}<0,47`),
      line(`0,47<${ALPHA}<0,48`),
    ]);
    expect(p.reasons).toEqual([
      'undiagnosed',
      'line_note',
      'credit',
      'line_note',
      'slip_first',
      'credit',
    ]);
    expect(p.at).toBe('mA2.c_interpret');
  });
});
