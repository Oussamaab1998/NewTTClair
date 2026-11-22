/**
 * Exercise 4 (bac2022c-ex4, analyse) on the conductor: a goal he knows before
 * writing (f(x) for « f est paire », the « Montrer que » form of f′) finishes
 * a step only after its calculation, as on the exam copy. Seen 2026-11-22:
 * one line, the last one of the copy, ended the question on the solo sheet.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { passTour } from '../tour/passTour';
import {
  act,
  applyFallback,
  startQuestion,
  view,
  type QuestionCtx,
} from './conductor';
import { ctxFor, line } from './playKit';
import type { ActOut, ConductorState } from './types';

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

  it('the calculation ends it: on one chain, or line by line', () => {
    const { ctx, state } = solo('A1');
    const chain = play(ctx, [line(`${START}=${SIMPLE}=f(x)`)], state);
    expect(chain.out.reason).toBe('solo_credit');
    expect(chain.state.done).toBe(true);
    const first = play(ctx, [line(START)], state);
    expect(first.out.reason).toBe('solo_note');
    expect(first.state.done).toBe(false);
    const second = play(ctx, [line(SIMPLE)], first.state);
    expect(second.out.reason).toBe('solo_credit');
    expect(second.state.done).toBe(true);
  });

  it('after a copied line, writing the calculation still ends it', () => {
    const { ctx, state } = solo('A1');
    const r = play(
      ctx,
      [line('f(-x)=e^x/(1+e^(2x))'), line(START), line(SIMPLE)],
      state,
    );
    expect(r.out.reason).toBe('solo_credit');
    expect(r.state.done).toBe(true);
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

  it('the quotient rule written out, then the given form: done', () => {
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
    expect(r.state.done).toBe(true);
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
