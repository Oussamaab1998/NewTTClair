/**
 * The limit template `fn_limit_lines` (docs/LIM_RELATION_LINES_PLAN.md 3.1):
 * every argument checked when the graph is built (content the engine cannot
 * confirm is refused), its nodes and keys, its slips in «Mes erreurs», and
 * the question played on the board with no AI, line by line, on Exercise
 * 4's A2 re-authored (relationMini.ts: a test fixture, not content), on the
 * steps and on the solo sheet.
 */
import type { StudentAct } from '../ai/checks/autoCheck';
import { exprNodeLine } from '../ai/packs/build';
import { miniCtx, playMini } from '../hybrid/conductor/relationMini';
import { act, applyFallback } from '../hybrid/conductor/conductor';
import { namedErrors } from '../mistakes/named';
import { exerciseWordIssues } from '../mistakes/words';
import { notationOf } from './graph';
import { LIMIT_TEMPLATE_IDS } from './templatesLimit';
import { buildGraphFor, templateOf } from './templates';
import './library';

const INF = '∞';
const TO = '→';
const PINF = `lim(x${TO}+${INF})`;
const line = (raw: string): StudentAct => ({ kind: 'line', raw });
const build = (args: object) =>
  buildGraphFor(
    { template: 'fn_limit_lines', args: args as never },
    { inputs: {} },
  );

const PHI = { expr: 'ln(x)-x+1', name: 'φ' };

describe('fn_limit_lines: every argument checked when the graph is built', () => {
  it('is registered with its cards', () => {
    expect(LIMIT_TEMPLATE_IDS).toEqual(['fn_limit_lines']);
    expect(templateOf('fn_limit_lines')!.cardKeys).toEqual([
      'rewrite',
      'limit',
      'interpret',
    ]);
  });

  it("takes fn_limit's arguments as they are (ex4 A2, the id changed)", () => {
    const g = build({
      expr: 'e^x/(1+e^(2x))',
      goals: ['e^(-x)/(e^(-2x)+1)', 'e^(-x)/(1+e^(-2x))'],
      limit: [0, 1],
      limitForms: ['0/(0+1)', '0/(1+0)', '0/1'],
      knownWrong: [
        { expr: '0', id: 'cancel_leaves_zero' },
        { expr: 'e^x/(e^(-2x)+1)', id: 'multiplies_one_part' },
      ],
      limitSlips: [{ expr: '1/(1+1)', id: 'value_at_0_vs_limit' }],
    });
    expect(g.nodes.map(n => [n.id, n.planCard, n.role])).toEqual([
      ['limit_form', 'rewrite', 'part'],
      ['limit', 'limit', 'result'],
    ]);
    expect(g.nodes[1]!.limit).toMatchObject({
      point: '+inf',
      value: '0/1',
      needsWork: true,
      stage: 'value',
      workFrom: ['limit_form'],
      valueSlips: [{ value: '1/(1+1)', id: 'value_at_0_vs_limit' }],
    });
    expect(g.printed).toEqual(['e^x/(1+e^(2x))']);
    expect(g.domain).toBe('analysis');
    // `toward` as fn_limit had it.
    expect(
      build({ expr: 'e^x/(1+e^(2x))', toward: '-inf', limit: [0, 1] }).nodes[0]!
        .limit,
    ).toMatchObject({ point: '-inf', needsWork: false });
  });

  it('refuses content the engine cannot confirm', () => {
    const ok = {
      ...PHI,
      at: '+inf',
      value: '-inf',
      goals: ['x(ln(x)/x-1+1/x)'],
    };
    expect(() => build(ok)).not.toThrow();
    expect(() => build({ ...ok, value: '+inf' })).toThrow(/is not \+inf/);
    expect(() => build({ ...ok, value: undefined })).toThrow(/needs value/);
    expect(() => build({ ...ok, goals: ['x(ln(x)/x-1)'] })).toThrow(
      /is not .* near the point/,
    );
    expect(() => build({ ...ok, goals: ['ln(x)-x+1'] })).toThrow(
      /still holds a forme/,
    );
    expect(() =>
      build({ ...ok, knownWrong: [{ expr: 'x(ln(x)/x-1+1/x)', id: 'x' }] }),
    ).toThrow(/is not wrong/);
    expect(() =>
      build({ ...ok, valueSlips: [{ value: '-inf', id: 'x' }] }),
    ).toThrow(/value slip -inf is not wrong/);
    expect(() =>
      build({
        ...ok,
        lemmas: [{ expr: 'ln(x)/x', slips: [{ value: '0', id: 'x' }] }],
      }),
    ).toThrow(/lemma slip 0/);
    expect(() => build({ ...ok, lemmas: [{ expr: '(ln(x)^5+1)/x' }] })).toThrow(
      /cannot confirm the limit of the lemma/,
    );
    expect(() => build({ ...ok, limitForms: ['1/(0+1)'] })).toThrow(
      /the form 1\/\(0\+1\) is not/,
    );
    // A limit the engine cannot confirm, or none, never reaches a student.
    expect(() =>
      build({ expr: '(ln(x)^5+1)/x', at: '+inf', value: '0' }),
    ).toThrow(/cannot confirm/);
    expect(() => build({ expr: 'sin(x)', at: '+inf', value: '0' })).toThrow(
      /no limit/,
    );
    expect(() =>
      build({ ...PHI, at: '+inf', side: 'right', value: '-inf' }),
    ).toThrow(/finite point/);
    expect(() => build({ ...PHI, name: 'x', at: '0', value: '0' })).toThrow(
      /one letter/,
    );
  });

  it('the AI tutor reads what the step is, never a value the statement does not print', () => {
    const work = build({
      ...PHI,
      at: '+inf',
      value: '-inf',
      goals: ['x(ln(x)/x-1+1/x)'],
    });
    expect(exprNodeLine(work.nodes[0]!)).toBe(
      '- limit_form: limit lines, lim as x \u2192 +\u221E of \u03C6(x) (a forme ind\u00E9termin\u00E9e there): rewrite it under lim until no forme ind\u00E9termin\u00E9e is left. Plan card: rewrite. The engine checks every rewriting, form and value.',
    );
    expect(exprNodeLine(work.nodes[1]!)).not.toMatch(
      /-inf|\u2212\u221E\)?\.? /,
    );
    expect(exprNodeLine(work.nodes[1]!)).toContain('its value, after the work');
    const printed = build({ expr: 'x^2+1', at: '1', value: '2', given: true });
    expect(exprNodeLine(printed.nodes[0]!)).toContain('(printed: 2)');
  });

  it('its limit nodes give the step its keys: lim, ∞, the finite point, the name', () => {
    const at0 = build({ ...PHI, at: '0', side: 'right', value: '-inf' });
    expect(notationOf(at0.nodes[0])).toEqual({
      limits: true,
      limitPoints: ['0'],
      names: ['φ'],
    });
    const atInf = build({
      expr: 'e^x-x-1',
      at: '+inf',
      value: '+inf',
      goals: ['x(e^x/x-1-1/x)'],
    });
    expect(notationOf(atInf.nodes[0])).toEqual({ limits: true });
  });
});

/** Exercise 4's A2 with its graph re-authored: the similar question «e²ˣ/(1 + e⁴ˣ) → 0». */
const SIM = {
  template: 'fn_limit_lines',
  args: {
    expr: 'e^(2x)/(1+e^(4x))',
    name: 'g',
    at: '+inf',
    value: '0',
    given: true,
    goals: ['e^(-2x)/(e^(-4x)+1)', 'e^(-2x)/(1+e^(-4x))'],
    knownWrong: [{ expr: 'e^(2x)/(e^(-4x)+1)', id: 'multiplies_one_part' }],
  },
  keys: ['rewrite', 'limit', 'interpret'] as [string, string, string],
  built: ['c_rewrite', 'c_limit'],
  target: '\\lim_{x \\to +\\infty} g(x) = 0',
};

describe('played on the board (a small authored question, no AI)', () => {
  it('the form, a slip, the rewriting, then the value alone, read back as lim g(x) = 0', () => {
    const ctx = miniCtx(SIM);
    const p = playMini(ctx, [
      line(`${PINF}g(x)=${INF}/${INF}`),
      line(`${PINF}g(x)=e^(-2x)/(e^(-4x)+1)`),
      line(`${PINF}g(x)=${PINF}e^(-2x)/(e^(-4x)+1)`),
      line('0'),
    ]);
    expect(p.reasons).toEqual(['line_note', 'slip_first', 'credit', 'credit']);
    expect(p.at).toBe('mA2.c_interpret');
    // The form line: «forme indéterminée» and the form, its own line.
    expect(p.outs[0]!.reply).toContainEqual(
      expect.objectContaining({
        kind: 'note',
        note: { kind: 'neutral', code: 'lim_form', line: `${INF}/${INF}` },
      }),
    );
    expect(p.state.session.lines[1]!.match).toMatchObject({
      verdict: 'slip',
      slip: 'lim_dropped',
    });
    // The value alone (the work on the rewriting card): read back with its name.
    expect(p.outs[3]!.reply[0]).toEqual({
      kind: 'student',
      content: {
        kind: 'rich',
        rich: { math: '\\lim_{x \\to +\\infty} g(x) = 0' },
      },
    });
    expect(p.state.session.credited.main).toEqual(['limit_form', 'limit']);
  });

  it('the value with no work is a copy (D99): nothing credited, no mistake', () => {
    const ctx = miniCtx(SIM);
    const p = playMini(ctx, [line(`${PINF}g(x)=0`)]);
    expect(p.reasons).toEqual(['line_note']);
    expect(p.state.session.credited.main ?? []).toEqual([]);
  });

  it('a limit with no forme indéterminée: one line card, one line', () => {
    const ctx = miniCtx({
      template: 'fn_limit_lines',
      args: { ...PHI, at: '0', side: 'right', value: '-inf' },
      keys: ['rewrite', 'limit', 'interpret'],
      built: ['c_limit'],
      target: '\\lim_{x \\to 0^{+}} \u03C6(x)',
    });
    const p = playMini(ctx, [
      line(`lim(x${TO}0⁺)(ln(x)-x+1)=+${INF}`),
      line(`-${INF}`),
    ]);
    expect(p.reasons).toEqual(['slip_first', 'credit']);
    expect(p.at).toBe('mA2.c_interpret');
  });

  it('on the solo sheet one line ends the rewriting and the value, as on the copy', () => {
    const ctx = miniCtx(SIM);
    const lines = playMini(ctx, []);
    let s = lines.state;
    const r1 = act(ctx, s, { kind: 'solo' });
    s = applyFallback(r1.state, r1.out);
    expect(r1.out.reason).toBe('solo_start');
    const r2 = act(
      ctx,
      s,
      line(`${PINF}g(x)=${PINF}e^(-2x)/(e^(-4x)+1)=0/(0+1)=0`),
    );
    expect(r2.out.reason).toBe('solo_credit');
    expect(r2.state.solo?.done).toEqual(
      expect.arrayContaining(['mA2.c_rewrite', 'mA2.c_limit']),
    );
    expect(r2.state.session.credited.main).toEqual(
      expect.arrayContaining(['limit_form', 'limit']),
    );
  });

  it("«Mes erreurs» can name the judge's slips, each worded", () => {
    const ctx = miniCtx(SIM);
    const named = namedErrors(ctx.loaded, {});
    for (const id of [
      'mut.lim_dropped',
      'mut.lim_wrong_point',
      'mut.inf_sign',
      'mut.not_indeterminate',
      'mut.multiplies_one_part',
    ]) {
      expect(named).toContain(id);
    }
    // The judge's own slips are worded (a content slip id needs its words too:
    // multiplies_one_part has none yet, exerciseWordIssues names it).
    expect(
      exerciseWordIssues(ctx.loaded, {}).filter(i =>
        /mut\.(lim_dropped|lim_wrong_point|inf_sign|not_indeterminate)/.test(i),
      ),
    ).toEqual([]);
    expect(exerciseWordIssues(ctx.loaded, {})).toEqual([
      'mut.multiplies_one_part: no French title and why yet («Mes erreurs»)',
    ]);
  });
});
