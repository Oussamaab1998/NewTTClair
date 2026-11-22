/**
 * The errors an act shows, read from the board's own verdicts on the tree
 * exercise (bac2022p-sc-ex2, question t1): p(A) = 2/3, p(F/A) = 1/4.
 */
import type { StudentAct } from '../ai/checks/autoCheck';
import { stepKey, type ResolvedAnswer } from '../content/loader';
import { fractionToPlain } from '../engine/format';
import { act, startQuestion } from '../hybrid/conductor/conductor';
import type { ConductorState } from '../hybrid/conductor/types';
import { ctxFor, line, pick } from '../hybrid/conductor/playKit';
import { passTour } from '../hybrid/tour/passTour';
import { EventSchema } from '../telemetry/events';
import { errorEvents, errorsOfAct, withActErrors } from './fromBoard';
import { emptyErrors } from './log';

const EX = 'bac2022p-sc-ex2';
const ctx = ctxFor(EX, 't1');

/** The question after its trip. */
function started(): ConductorState {
  let s = startQuestion(ctx);
  for (const a of passTour(ctx)) {
    s = act(ctx, s, a).state;
  }
  return s;
}

function run(s: ConductorState, a: StudentAct) {
  const r = act(ctx, s, a);
  return { r, found: errorsOfAct(ctx, s, a, r) };
}

describe('what an act adds to «Mes erreurs»', () => {
  it('his calculation is a named error: added, with where and his line', () => {
    const { found } = run(started(), line('2/3+1/4=11/12'));
    expect(found.errors).toEqual([
      {
        exerciseId: EX,
        questionId: 't1',
        id: 'mut.adds_along_path',
        frameId: 'mt1.c_path',
        node: 'a_and_f',
        kind: 'line',
        line: '2/3+1/4=11/12',
        source: 'line',
      },
    ]);
  });

  it('the number alone is not added: the engine cannot tell how he got it', () => {
    expect(run(started(), line('11/12')).found.errors).toEqual([]);
  });

  it('a right line is the fix of what he got wrong there', () => {
    const wrong = run(started(), line('2/3+1/4=11/12'));
    const right = run(wrong.r.state, line('2/3*1/4=1/6'));
    expect(right.found).toEqual({
      errors: [],
      fixes: [{ node: 'a_and_f', line: '2/3*1/4=1/6' }],
    });
    let log = withActErrors(
      emptyErrors(),
      wrong.found,
      { exerciseId: EX, questionId: 't1' },
      1,
    );
    log = withActErrors(
      log,
      right.found,
      { exerciseId: EX, questionId: 't1' },
      2,
    );
    expect(log.entries['mut.adds_along_path']!.seen[0]).toMatchObject({
      line: '2/3+1/4=11/12',
      fixed: '2/3*1/4=1/6',
    });
  });

  it('a card that carries a misconception, picked: added', () => {
    const s = run(started(), line('2/3*1/4=1/6')).r.state;
    const { found } = run(s, pick('k_product'));
    expect(found.errors).toEqual([
      expect.objectContaining({
        id: 'mut.multiplies_paths',
        frameId: 'mt1.c_split',
        kind: 'pick',
        line: 'k_product',
        source: 'pick',
      }),
    ]);
  });

  it('nothing for «ما نعرفش» or a line the engine does not know', () => {
    expect(run(started(), { kind: 'dont_know' }).found.errors).toEqual([]);
    expect(run(started(), line('7/8')).found.errors).toEqual([]);
  });

  it('a similar question: its reviewed lines with a named error, by their calculation', () => {
    let s = started();
    const simId = s.route.find(
      id => ctx.frames.get(id)?.frame.type === 'similar',
    )!;
    const answer = ctx.loaded.answers.get(stepKey.main('t1', simId)) as Extract<
      ResolvedAnswer,
      { graph: unknown }
    >;
    const slip = answer.table.kept.find(c => c.exprs[0]!.includes('+'))!;
    s = { ...s, at: s.route.indexOf(simId) };
    // His whole line, as he writes it: the calculation and its result.
    s = act(
      ctx,
      s,
      line(`${slip.exprs[0]!}=${fractionToPlain(slip.value)}`),
    ).state;
    const { found } = run(s, { kind: 'continue' });
    expect(found.errors).toEqual([
      expect.objectContaining({
        id: `mut.${slip.id}`,
        frameId: simId,
        source: 'similar',
      }),
    ]);
  });

  it('its events carry the error, never his line', () => {
    const { found } = run(started(), line('2/3+1/4=11/12'));
    const [draft] = errorEvents(found, 't1');
    expect(draft).toEqual({
      t: 'error_noted',
      questionId: 't1',
      stepId: 'mt1.c_path',
      misconceptionId: 'mut.adds_along_path',
      node: 'a_and_f',
      source: 'line',
    });
    expect(
      EventSchema.safeParse({
        ...draft,
        id: 'e1',
        ts: 1,
        sessionId: 's',
        studentId: 'local-anon',
        exerciseId: EX,
        contentVersion: 'v',
      }).success,
    ).toBe(true);
  });
});
