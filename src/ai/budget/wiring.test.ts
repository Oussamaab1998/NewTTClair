/**
 * One AI budget a month for all his AI (D110, docs/AI_HELP_PLAN.md §7): the
 * board's moves and the teacher are charged to it, keep their models past
 * 75% (the days are paced instead, owner 2026-11-23), and make no call once
 * it is spent.
 */
import { CATALOG } from '../../app/exercises';
import { createAllowance, budgetedAllowance } from '../../hybrid/allowance';
import { questionCtx, startQuestion } from '../../hybrid/conductor/conductor';
import '../../method/library';
import { memoryLedger } from '../../planner/llm/costCap';
import { memoryStore } from '../../storage/kv';
import { AI_MODELS } from '../config';
import { liveTeacher, teacherContext } from '../teacher';
import { TEACHER_TOOL } from '../teacher/tool';
import type { MessagesRequest } from '../transport/wire';
import type { SendResult } from '../transport/messagesApi';
import { createBudget } from './monthly';

const budget = (spent: number) => {
  const month = memoryLedger();
  month.add(spent);
  return {
    month,
    b: createBudget({ month, day: memoryLedger(), dailyUsd: 100 }),
  };
};

describe('the board inside the month', () => {
  const own = () =>
    createAllowance({
      ledger: memoryLedger(),
      dailyUsd: Number.POSITIVE_INFINITY,
    });

  it('answers as before while the month is open, and charges it', () => {
    const { month, b } = budget(0);
    const a = budgetedAllowance(own(), b);
    expect(a.mode()).toBe('full');
    expect(a.permits('deep', 'undiagnosed')).toBe(true);
    expect(a.permits('light', 'free_text')).toBe(true);
    a.add('deep', 0.02);
    expect(month.get()).toBeCloseTo(0.02, 10);
  });

  it('keeps its deep (Sonnet) calls past 75%, and makes no call once spent', () => {
    const late = budgetedAllowance(own(), budget(6.5).b);
    expect(late.permits('deep', 'undiagnosed')).toBe(true);
    expect(late.permitsHandover('undiagnosed')).toBe(true);
    expect(late.permits('light', 'free_text')).toBe(true);
    const spent = budgetedAllowance(own(), budget(8).b);
    expect(spent.mode()).toBe('prepared_only');
    expect(spent.permits('light', 'free_text')).toBe(false);
  });
});

describe('the teacher inside the month', () => {
  const entry = CATALOG.find(e => e.id === 'bac2022p-sc-ex2')!;
  const loaded = entry.result.ok ? entry.result.loaded : null;
  const context = () => {
    const ctx = questionCtx(loaded!, entry.raw as never, 't1');
    return teacherContext(ctx, startQuestion(ctx));
  };
  const ask = () => ({
    mode: 'ask' as const,
    question: 'chnwa ma3neha inter?',
    pressed: null,
    context: context(),
    general: false,
    history: [],
  });
  const answer: SendResult = {
    ok: true,
    latencyMs: 5,
    attempts: 1,
    response: {
      id: 'm',
      model: AI_MODELS.sonnet,
      content: [
        {
          type: 'tool_use',
          id: 't',
          name: TEACHER_TOOL,
          input: {
            blocks: [
              { type: 'ar', text: 'الزوز مع بعض: طريق كامل في الشجرة.' },
            ],
          },
        },
      ],
      stopReason: 'tool_use',
      refusalCategory: null,
      usage: {
        input: 900,
        cacheRead: 1_700,
        cacheWrite5m: 0,
        cacheWrite1h: 0,
        output: 400,
      },
    },
  };

  it('keeps answering on Sonnet past 75% and charges the month', async () => {
    const { month, b } = budget(6.5);
    const sent: MessagesRequest[] = [];
    const teacher = liveTeacher({
      store: memoryStore(),
      apiKey: '',
      budget: b,
      transport: {
        send: async body => {
          sent.push(body);
          return answer;
        },
      },
    });
    const r = await teacher(ask());
    expect(r.ok).toBe(true);
    expect(sent[0]!.model).toBe(AI_MODELS.sonnet);
    expect(month.get()).toBeGreaterThan(6.5);
  });

  it('makes no call once the month is spent', async () => {
    const sent: MessagesRequest[] = [];
    const teacher = liveTeacher({
      store: memoryStore(),
      apiKey: '',
      budget: budget(8).b,
      transport: {
        send: async body => {
          sent.push(body);
          return answer;
        },
      },
    });
    expect(await teacher(ask())).toEqual({
      ok: false,
      reason: 'spent',
      until: 'month',
    });
    expect(sent).toHaveLength(0);
  });
});
