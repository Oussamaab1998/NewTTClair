/**
 * The `ai` Edge Function's rules (supabase/functions/ai/logic.ts), checked
 * against the app: the same prices, the same caps, every tool name the app
 * sends. If one of these fails after an app change, update logic.ts and
 * deploy the function again (docs/BACKEND_PLAN.md §6.12).
 */
import {
  ALLOWED_MODELS,
  ALLOWED_TOOLS,
  checkCaps,
  checkRequest,
  costUsd,
  daysLeftInMonth,
  LIMITS,
  MAX_TOKENS_CAP,
  PRICES,
  periodsOf,
} from '../../../supabase/functions/ai/logic';
import {
  AI_DAILY_USD,
  AI_MONTHLY_USD,
  createBudget,
  dayOf,
  GUEST_MONTHLY_USD,
  monthOf,
  PACE_FROM,
  PACE_MIN_DAY_USD,
} from '../budget/monthly';
import { AI_MODELS, AI_PRICES, AI_TUTOR, aiCostUsd } from '../config';
import { helpToolDefinitions } from '../help/tool';
import { moveTools } from '../move/mover';
import { teacherToolDefinition } from '../teacher/tool';
import { toolDefinitions } from '../tools/schemas';

const ok = (body: Record<string, unknown>) =>
  checkRequest({ body }, JSON.stringify({ body }).length);

const base = {
  model: 'claude-sonnet-5-5',
  max_tokens: 4000,
  system: [{ type: 'text', text: 'rules' }],
  messages: [{ role: 'user', content: 'x' }],
  tools: [{ name: 'help_answer', description: 'd', input_schema: {} }],
  thinking: { type: 'adaptive' },
  output_config: { effort: 'low' },
};

describe('the function and the app agree', () => {
  it('same models and prices', () => {
    expect([...ALLOWED_MODELS].sort()).toEqual(Object.values(AI_MODELS).sort());
    expect(PRICES).toEqual(AI_PRICES);
  });

  it('allows every tool the app sends', () => {
    const names = new Set<string>();
    toolDefinitions().forEach(t => names.add(t.name));
    for (const c of [true, false]) {
      for (const d of [null, 'analysis', 'tree'] as const) {
        moveTools(c, d).forEach(t => names.add(t.name));
      }
    }
    helpToolDefinitions().forEach(t => names.add(t.name));
    names.add(teacherToolDefinition().name);
    expect([...names].filter(n => !ALLOWED_TOOLS.includes(n))).toEqual([]);
  });

  it('allows the biggest max_tokens the app asks', () => {
    expect(MAX_TOKENS_CAP).toBeGreaterThanOrEqual(AI_TUTOR.maxTokensRetry);
  });

  it('same limits as the phone budget', () => {
    expect(LIMITS.accountMonthlyUsd).toBe(AI_MONTHLY_USD);
    expect(LIMITS.guestMonthlyUsd).toBe(GUEST_MONTHLY_USD);
    expect(LIMITS.dailyUsd).toBe(AI_DAILY_USD);
    expect(LIMITS.paceFrom).toBe(PACE_FROM);
    expect(LIMITS.paceMinDayUsd).toBe(PACE_MIN_DAY_USD);
  });

  it('same cost as the app for the same usage', () => {
    const usage = {
      input_tokens: 1500,
      cache_read_input_tokens: 9000,
      cache_creation_input_tokens: 1300,
      cache_creation: {
        ephemeral_5m_input_tokens: 1000,
        ephemeral_1h_input_tokens: 300,
      },
      output_tokens: 1000,
    };
    for (const m of ALLOWED_MODELS) {
      expect(costUsd(m, usage)).toBeCloseTo(
        aiCostUsd(m, {
          input: 1500,
          cacheRead: 9000,
          cacheWrite5m: 1000,
          cacheWrite1h: 300,
          output: 1000,
        }),
        12,
      );
    }
    // An unknown (fallback) model is never free: priced as Sonnet.
    expect(costUsd('claude-x', usage)).toBe(
      costUsd('claude-sonnet-5-5', usage),
    );
  });

  it('same Tunisia periods', () => {
    for (const t of [
      Date.UTC(2026, 11, 31, 22, 59),
      Date.UTC(2026, 11, 31, 23, 1),
      Date.UTC(2026, 5, 1, 0, 0),
    ]) {
      expect(periodsOf(t)).toEqual({
        day: `d:${dayOf(t)}`,
        month: `m:${monthOf(t)}`,
      });
    }
  });

  it('caps decide as the phone budget does', () => {
    const cases: Array<[boolean, number, number, number]> = [
      [false, 0, 0, 20],
      [false, 7.99, 0, 20],
      [false, 8, 0, 20],
      [false, 3, 1, 20],
      [false, 6.5, 0.04, 10],
      [false, 6.5, 0.2, 10],
      [false, 7.9, 0.05, 2],
      [true, 0.5, 0.2, 10],
      [true, 0.8, 0.05, 10],
      [true, 1, 0, 10],
    ];
    for (const [guest, month, day, left] of cases) {
      const phone = createBudget({
        month: { get: () => month, add: () => undefined },
        day: { get: () => day, add: () => undefined },
        monthlyUsd: guest ? GUEST_MONTHLY_USD : AI_MONTHLY_USD,
        daysLeft: () => left,
      });
      const server = checkCaps(
        guest,
        { monthUsd: month, dayUsd: day, guestsDayUsd: 0 },
        left,
      );
      expect([guest, month, day, server.ok]).toEqual([
        guest,
        month,
        day,
        phone.state().kind === 'ok',
      ]);
    }
  });

  it('all guests together stop at the daily total', () => {
    const s = { monthUsd: 0, dayUsd: 0, guestsDayUsd: LIMITS.guestsDailyUsd };
    expect(checkCaps(true, s, 10)).toMatchObject({
      ok: false,
      reason: 'guests',
    });
    expect(checkCaps(false, s, 10).ok).toBe(true);
  });

  it('counts the days left in Tunisia', () => {
    expect(daysLeftInMonth(Date.UTC(2026, 11, 17, 10))).toBe(15);
    expect(daysLeftInMonth(Date.UTC(2026, 11, 31, 23, 30))).toBe(31);
  });
});

describe('checkRequest', () => {
  it('accepts what the app sends, and adds the fallback beta only when asked', () => {
    expect(ok(base)).toMatchObject({ ok: true, betas: [] });
    expect(ok({ ...base, fallbacks: 'default' })).toMatchObject({
      ok: true,
      betas: ['server-side-fallback-2026-07-01'],
    });
    expect(
      ok({
        ...base,
        tool_choice: { type: 'tool', name: 'tutor_move' },
        cache_control: { type: 'ephemeral' },
      }).ok,
    ).toBe(true);
  });

  it.each([
    [{ ...base, model: 'claude-opus-5-5' }, 'model_not_allowed'],
    [{ ...base, max_tokens: 64000 }, 'max_tokens'],
    [{ ...base, max_tokens: 0 }, 'max_tokens'],
    [{ ...base, stream: true }, 'field_not_allowed:stream'],
    [{ ...base, metadata: {} }, 'field_not_allowed:metadata'],
    [{ ...base, messages: [] }, 'messages'],
    [
      { ...base, tools: [{ name: 'web_search', input_schema: {} }] },
      'tool_not_allowed',
    ],
    [
      {
        ...base,
        tools: [{ type: 'web_search_20250305', name: 'help_answer' }],
      },
      'tool_not_allowed',
    ],
    [{ ...base, tool_choice: { type: 'any' } }, 'tool_choice'],
    [
      { ...base, output_config: { effort: 'low', task_budget: 1 } },
      'output_config',
    ],
    [{ ...base, fallbacks: 'other' }, 'fallbacks'],
  ])('refuses %#', (body, reason) => {
    expect(ok(body as Record<string, unknown>)).toEqual({ ok: false, reason });
  });

  it('refuses a body that is too big, or no body', () => {
    expect(checkRequest({ body: base }, 2_000_000)).toEqual({
      ok: false,
      reason: 'too_large',
    });
    expect(checkRequest(base, 10)).toEqual({ ok: false, reason: 'no_body' });
  });
});
