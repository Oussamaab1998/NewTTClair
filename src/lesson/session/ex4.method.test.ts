/**
 * Exercise 4 A1 (« Montrer que f est paire ») in the method lesson without
 * the AI (the old lesson's reducer): f(x) copied finishes nothing, the
 * calculation line by line does, as on the conductor
 * (src/hybrid/conductor/bac2022cEx4.test.ts).
 */
import ex4 from '../../content/exercises/bac2022c-ex4.json';
import ex4Misconceptions from '../../content/exercises/bac2022c-ex4.misconceptions.json';
import { loadExercise, type LoadedExercise } from '../../content/loader';
import { createRulesPlanner } from '../../planner/rules';
import { EventLog, fixedClock } from '../../telemetry/log';
import { buildContent, startLesson } from './lesson';
import { stepSync } from './orchestrate';
import type { LessonAction, LessonState } from './types';

type ActionInput = LessonAction extends infer A
  ? A extends LessonAction
    ? Omit<A, 'at'>
    : never
  : never;

function load(): LoadedExercise {
  const r = loadExercise(ex4 as never, ex4Misconceptions as never);
  if (!r.ok) {
    throw new Error(r.errors.join('\n'));
  }
  return r.loaded;
}
const loaded = load();

class Session {
  readonly content = buildContent(loaded, 'A1');
  readonly log = new EventLog(
    {
      sessionId: 's',
      studentId: 'a',
      exerciseId: loaded.exercise.id,
      contentVersion: loaded.exercise.contentVersion,
    },
    fixedClock(),
  );
  state: LessonState;
  private t = 0;
  private readonly planner = createRulesPlanner(this.content.menu);
  constructor() {
    const r = startLesson(this.content);
    this.state = r.state;
    this.log.append(r.events);
  }
  act(a: ActionInput) {
    this.t += 1500;
    this.state = stepSync(
      this.content,
      this.state,
      { ...a, at: this.t } as LessonAction,
      this.log,
      this.planner,
    );
  }
  line(mline: string) {
    this.act({ type: 'answer', value: { mline } });
  }
  /** The plan, the word «paire», the symmetric domain: the line step is next. */
  toLines() {
    this.act({
      type: 'answer',
      value: { plan: ['c_domain', 'c_rewrite', 'c_conclude'] },
    });
    this.act({ type: 'answer', value: { token: 'paire' } });
    this.act({ type: 'answer', value: { card: 'k_sym' } });
  }
  get step(): string | undefined {
    return this.state.stack[0]?.stepId;
  }
}

const START = 'f(-x)=e^(-x)/(1+e^(-2x))';

describe('ex4 A1 in the method lesson without the AI', () => {
  it('reaches the line step', () => {
    const s = new Session();
    s.toLines();
    expect(s.step).toBe('mA1.c_rewrite');
  });

  it.each([
    'f(-x)=e^x/(1+e^(2x))',
    'e^x/(1+e^(2x))',
    `${START}=f(x)`,
  ])('%s keeps him on the step, counted as no mistake', raw => {
    const s = new Session();
    s.toLines();
    s.line(raw);
    expect(s.step).toBe('mA1.c_rewrite');
    const last = s.log.all().at(-1);
    expect(last).toMatchObject({
      t: 'component_event',
      name: 'line_ungraded',
      payload: { outcome: 'unexplained', node: 'parity_line' },
    });
  });

  it('the calculation over two lines finishes the step; the conclusion is next', () => {
    const s = new Session();
    s.toLines();
    s.line(START);
    expect(s.step).toBe('mA1.c_rewrite');
    s.line('e^x/(e^(2x)+1)');
    expect(s.step).toBe('mA1.c_conclude');
  });
});
