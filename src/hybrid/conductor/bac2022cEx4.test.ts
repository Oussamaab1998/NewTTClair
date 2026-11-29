/**
 * Exercise 4 (bac2022c-ex4, analyse) on the conductor: a goal he knows before
 * writing (f(x) for « f est paire », the « Montrer que » form of f′) finishes
 * a step only after its calculation, as on the exam copy. Seen 2026-11-22:
 * one line, the last one of the copy, ended the question on the solo sheet.
 * Since D100 « Ma copie » also asks the copy's sentences (the domain, the
 * conclusion...), chosen from French sentences with traps.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { passTour } from '../tour/passTour';
import { errorsOfAct } from '../../mistakes/fromBoard';
import {
  act,
  applyFallback,
  soloParts,
  startQuestion,
  view,
  type QuestionCtx,
} from './conductor';
import { ctxFor, line } from './playKit';
import type { ActOut, ConductorState, SoloPart } from './types';

const ID = 'bac2022c-ex4';
const SOLO: StudentAct = { kind: 'solo' };
/** f(−x) with −x put in, then its simplified form: the copy's calculation. */
const START = 'f(-x)=e^(-x)/(1+e^(-2x))';
const SIMPLE = 'e^x/(e^(2x)+1)';

function play(ctx: QuestionCtx, acts: StudentAct[], from: ConductorState) {
  let state = from;
  let out: ActOut | null = null;
  for (const a of acts) {
    const r = act(ctx, state, a);
    state = applyFallback(r.state, r.out);
    out = r.out;
  }
  return { state, out: out! };
}

/** The question opened on the paper, then «نكتب الحل وحدي». */
function solo(q: string) {
  const ctx = ctxFor(ID, q);
  return { ctx, ...play(ctx, [SOLO], startQuestion(ctx)) };
}

const noteCodes = (out: ActOut): string[] =>
  out.reply.flatMap(x =>
    x.kind === 'note' && x.note.kind === 'neutral' ? [x.note.code] : [],
  );

/** A sentence of the copy chosen on the sheet. */
const choose = (frame: string, optionId: string): StudentAct => ({
  kind: 'choice',
  optionId,
  frame,
});

/** The parts of « Ma copie » in words: kind or title, and status. */
const partsOf = (ctx: QuestionCtx, s: ConductorState): string[] =>
  soloParts(ctx, s).map(
    (x: SoloPart) => `${x.kind === 'calc' ? 'calcul' : x.title}: ${x.status}`,
  );

/** The right sentence of a part (the card the engine takes). */
function rightOf(ctx: QuestionCtx, frame: string): string {
  const f = ctx.frames.get(frame)!.frame;
  if (f.type !== 'cards') {
    throw new Error(`${frame} is not a pick`);
  }
  return f.cards.find(c => c.truth === 'true')!.id;
}

describe('« Montrer que f est paire » written alone', () => {
  it.each([
    ['the goal by its name', 'f(-x)=f(x)'],
    ['f(x) written out', 'f(-x)=e^x/(1+e^(2x))'],
    ['f(x) alone', 'e^x/(1+e^(2x))'],
    ['f(x) written out, then named', 'f(-x)=e^x/(1+e^(2x))=f(x)'],
    ['the start, then f(x) by name', `${START}=f(x)`],
  ])('%s does not end the question', (_, raw) => {
    const { ctx, state } = solo('A1');
    const r = play(ctx, [line(raw)], state);
    expect(r.out.reason).not.toBe('solo_credit');
    expect(r.state.done).toBe(false);
    expect(r.state.solo?.done).toEqual([]);
    expect(r.state.session.credited.main ?? []).not.toContain('parity_line');
  });

  it('the copied goal is answered «does not count», with what to write, and no "right"', () => {
    const { ctx, state } = solo('A1');
    const copy = play(ctx, [line('f(-x)=e^x/(1+e^(2x))')], state);
    expect(copy.out).toMatchObject({ tier: 'instant', reason: 'solo_wrong' });
    expect(noteCodes(copy.out)).toEqual(['expr_show_start']);
    expect(
      copy.out.reply.some(x => x.kind === 'message' && x.tone === 'success'),
    ).toBe(false);
    // Not a slip: the line is right, only the calculation is missing.
    expect(copy.state.session.lines.at(-1)?.match?.verdict).toBe('unexplained');
    const named = play(ctx, [line(`${START}=f(x)`)], state);
    expect(noteCodes(named.out)).toEqual(['expr_show_simplify']);
  });

  it('the calculation finishes the calculation part, on one chain or line by line', () => {
    const { ctx, state } = solo('A1');
    const chain = play(ctx, [line(`${START}=${SIMPLE}=f(x)`)], state);
    expect(chain.out.reason).toBe('solo_credit');
    expect(chain.state.solo?.done).toEqual(['mA1.c_rewrite']);
    const first = play(ctx, [line(START)], state);
    expect(first.out.reason).toBe('solo_note');
    const second = play(ctx, [line(SIMPLE)], first.state);
    expect(second.out.reason).toBe('solo_credit');
    expect(second.state.solo?.done).toEqual(['mA1.c_rewrite']);
  });

  it('after a copied line, writing the calculation still counts', () => {
    const { ctx, state } = solo('A1');
    const r = play(
      ctx,
      [line('f(-x)=e^x/(1+e^(2x))'), line(START), line(SIMPLE)],
      state,
    );
    expect(r.out.reason).toBe('solo_credit');
    expect(r.state.solo?.done).toEqual(['mA1.c_rewrite']);
  });
});

describe('« Ma copie » in its parts (D100)', () => {
  it('the copy of « f est paire »: the domain, the calculation, the conclusion, locked until the calculation', () => {
    const { ctx, state } = solo('A1');
    expect(partsOf(ctx, state)).toEqual([
      "L'ensemble: open",
      'calcul: open',
      'La conclusion: locked',
    ]);
    const domain = soloParts(ctx, state)[0]!;
    expect(domain).toMatchObject({
      kind: 'sentence',
      frameId: 'mA1.c_domain',
      written: null,
    });
    expect(
      domain.kind === 'sentence' && domain.options.map(o => o.copy),
    ).toContain('Pour tout réel x, −x ∈ ℝ.');
  });

  it('the calculation alone no longer ends the question: its sentences are left', () => {
    const { ctx, state } = solo('A1');
    const r = play(ctx, [line(`${START}=${SIMPLE}=f(x)`)], state);
    expect(r.state.done).toBe(false);
    expect(partsOf(ctx, r.state)).toEqual([
      "L'ensemble: open",
      'calcul: done',
      'La conclusion: open',
    ]);
  });

  it("a wrong sentence is answered with its trap's explanation, counts in «Mes erreurs», and writes nothing", () => {
    const { ctx, state } = solo('A1');
    const a = choose('mA1.c_domain', 'k_negative');
    const r = act(ctx, state, a);
    expect(r.out).toMatchObject({ tier: 'instant', reason: 'solo_pick_wrong' });
    expect(r.out.reply).toContainEqual(
      expect.objectContaining({ kind: 'feedback', tone: 'warning' }),
    );
    expect(
      r.out.reply.some(x => x.kind === 'message' && x.tone === 'success'),
    ).toBe(false);
    expect(r.state.solo?.done).toEqual([]);
    expect(errorsOfAct(ctx, state, a, r).errors).toEqual([
      expect.objectContaining({
        id: 'domain_symmetry_meaning',
        frameId: 'mA1.c_domain',
        kind: 'pick',
      }),
    ]);
  });

  it('the right sentence is written on the copy, in French', () => {
    const { ctx, state } = solo('A1');
    const r = play(ctx, [choose('mA1.c_domain', 'k_sym')], state);
    expect(r.out.reason).toBe('solo_pick');
    expect(r.out.reply[0]).toEqual({
      kind: 'student',
      content: { kind: 'rich', rich: { fr: 'Pour tout réel x, −x ∈ ℝ.' } },
    });
    expect(soloParts(ctx, r.state)[0]).toMatchObject({
      status: 'done',
      written: 'Pour tout réel x, −x ∈ ℝ.',
    });
    expect(r.state.picks['mA1.c_domain']).toBe('k_sym');
  });

  it('the conclusion takes nothing before its calculation', () => {
    const { ctx, state } = solo('A1');
    const r = play(ctx, [choose('mA1.c_conclude', 'k_even')], state);
    expect(r.out.reason).toBe('not_now');
    expect(r.state.solo?.done).toEqual([]);
  });

  it('every part written, in any order the locks allow: the question is done', () => {
    const { ctx, state } = solo('A1');
    const r = play(
      ctx,
      [
        line(`${START}=${SIMPLE}=f(x)`),
        choose('mA1.c_conclude', 'k_even'),
        choose('mA1.c_domain', 'k_sym'),
      ],
      state,
    );
    expect(r.out).toMatchObject({ reason: 'solo_pick', advanced: true });
    expect(r.state.done).toBe(true);
    expect(soloParts(ctx, r.state)).toEqual([
      expect.objectContaining({ written: 'Pour tout réel x, −x ∈ ℝ.' }),
      expect.objectContaining({
        kind: 'calc',
        status: 'done',
        lines: [`${START}=${SIMPLE}=f(x)`],
      }),
      expect.objectContaining({ written: 'Donc f est paire.' }),
    ]);
  });

  it('«تعطّلت؟» with the domain left: the steps go back to it', () => {
    const { ctx, state } = solo('A1');
    const r = play(
      ctx,
      [line(`${START}=${SIMPLE}=f(x)`), { kind: 'steps' }],
      state,
    );
    expect(view(ctx, r.state)?.frameId).toBe('mA1.c_domain');
  });

  it('every question of Partie A can be written alone to the end', () => {
    const LINES: Record<string, string[]> = {
      A1: [`${START}=${SIMPLE}=f(x)`],
      A2: ['f(x)=e^(-x)/(e^(-2x)+1)', '0/(0+1)=0'],
      A3a: [
        '2e^(2x)',
        "f'(x)=(e^x(1+e^(2x))-e^x*2e^(2x))/(1+e^(2x))^2",
        '(1-e^(2x))e^x/(1+e^(2x))^2',
      ],
      A3b: ['1/(1+1)=1/2'],
      A4: ['1/(1+1)=1/2'],
    };
    for (const q of Object.keys(LINES)) {
      const { ctx, state } = solo(q);
      let s = state;
      for (const raw of LINES[q]!) {
        s = play(ctx, [line(raw)], s).state;
      }
      for (const part of soloParts(ctx, s)) {
        if (part.kind === 'sentence') {
          s = play(
            ctx,
            [choose(part.frameId, rightOf(ctx, part.frameId))],
            s,
          ).state;
        }
      }
      expect([
        q,
        partsOf(ctx, s).every(x => x.endsWith('done')),
        s.done,
      ]).toEqual([q, true, true]);
    }
  });

  it('a question with no sentence of the copy keeps the sheet of lines (probability)', () => {
    const ctx = ctxFor('bac2022p-sc-ex2', 't1');
    const { state } = play(ctx, [SOLO], startQuestion(ctx));
    expect(state.solo?.on).toBe(true);
    expect(soloParts(ctx, state)).toEqual([]);
  });
});

describe('« Montrer que f′(x) = … » written alone', () => {
  const TARGET = "f'(x)=(1-e^(2x))e^x/(1+e^(2x))^2";

  it('the derivative of the denominator, then the given form copied: not done', () => {
    const { ctx, state } = solo('A3a');
    const r = play(ctx, [line('2e^(2x)'), line(TARGET)], state);
    expect(r.out.reason).toBe('solo_wrong');
    expect(noteCodes(r.out)).toEqual(['expr_show_start']);
    expect(r.state.done).toBe(false);
  });

  it('the quotient rule written out, then the given form: the calculation is done', () => {
    const { ctx, state } = solo('A3a');
    const r = play(
      ctx,
      [
        line('2e^(2x)'),
        line("f'(x)=(e^x(1+e^(2x))-e^x*2e^(2x))/(1+e^(2x))^2"),
        line(TARGET),
      ],
      state,
    );
    expect(r.out.reason).toBe('solo_credit');
    expect(partsOf(ctx, r.state)).toEqual(['La règle: open', 'calcul: done']);
  });
});

describe('« Montrer que f est paire » step by step', () => {
  /** The trip passed, then the right acts up to the line step. */
  function atLines() {
    const ctx = ctxFor(ID, 'A1');
    let { state } = play(ctx, passTour(ctx), startQuestion(ctx));
    for (let guard = 0; guard < 10; guard++) {
      const id = view(ctx, state)!.frameId;
      const f = ctx.frames.get(id)!.frame;
      if (f.type === 'lines') {
        return { ctx, state, id };
      }
      if (f.type !== 'cards') {
        throw new Error(`no scripted act for a ${f.type} frame`);
      }
      const right = f.cards.find(c => c.truth === 'true')!;
      state = play(ctx, [{ kind: 'choice', optionId: right.id }], state).state;
    }
    throw new Error('the line step never came');
  }

  it('the copied goal keeps him on the step with what to write; the calculation moves on', () => {
    const { ctx, state, id } = atLines();
    expect(id).toBe('mA1.c_rewrite');
    const copy = play(ctx, [line('f(-x)=e^x/(1+e^(2x))')], state);
    expect(copy.out.reason).toBe('line_note');
    expect(noteCodes(copy.out)).toEqual(['expr_show_start']);
    expect(view(ctx, copy.state)?.frameId).toBe('mA1.c_rewrite');
    const done = play(ctx, [line(START), line(SIMPLE)], copy.state);
    expect(done.out).toMatchObject({ reason: 'credit', advanced: true });
    expect(view(ctx, done.state)?.frameId).toBe('mA1.c_conclude');
  });
});

describe('a known mistake brings its picture (docs/VISUALS_AUDIT.md F1)', () => {
  /** Question 2: the trip passed, the picks taken, the rewrite written, at the limit line. */
  function atLimit() {
    const ctx = ctxFor(ID, 'A2');
    let { state } = play(ctx, passTour(ctx), startQuestion(ctx));
    for (let guard = 0; guard < 12; guard++) {
      const id = view(ctx, state)!.frameId;
      if (id === 'mA2.c_limit') {
        return { ctx, state };
      }
      const f = ctx.frames.get(id)!.frame;
      const a: StudentAct =
        f.type === 'cards'
          ? { kind: 'choice', optionId: f.cards.find(c => c.truth === 'true')!.id }
          : f.type === 'lines'
          ? line('f(x)=e^(-x)/(e^(-2x)+1)')
          : (() => {
              throw new Error(`no scripted act for a ${f.type} frame`);
            })();
      state = play(ctx, [a], state).state;
    }
    throw new Error('the limit line never came');
  }

  it('the value at 0 for the limit: the message, then (last) the slider of f from x = 0', () => {
    const { ctx, state } = atLimit();
    const wrong = play(ctx, [line('1/(1+1)')], state);
    const kinds = wrong.out.reply
      .filter(x => x.kind !== 'student')
      .map(x => x.kind);
    expect(kinds[0]).toBe('feedback');
    expect(kinds.at(-1)).toBe('picture');
    const pic = wrong.out.reply.find(x => x.kind === 'picture');
    expect(pic).toMatchObject({
      kind: 'picture',
      on: 'value_at_0_vs_limit',
      component: {
        component: 'LimitExplorer',
        props: { fn: 'f_ex4', startX: 0 },
      },
    });
    expect(wrong.out.tier).toBe('instant');
    expect(view(ctx, wrong.state)?.frameId).toBe('mA2.c_limit');
  });

  it('shown with its message: the same mistake again brings neither', () => {
    const { ctx, state } = atLimit();
    const again = play(ctx, [line('1/(1+1)'), line('1/(1+1)')], state);
    expect(again.out.reply.some(x => x.kind === 'picture')).toBe(false);
  });

  it('another wrong line on the step brings no picture', () => {
    const { ctx, state } = atLimit();
    const other = play(ctx, [line('0/(0+0)')], state);
    expect(other.out.reply.some(x => x.kind === 'picture')).toBe(false);
  });
});
