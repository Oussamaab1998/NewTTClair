import { EventSchema, type EventType } from './events';

const base = {
  id: 'ev1',
  ts: 1760000000000,
  sessionId: 's1',
  studentId: 'anon-42',
  exerciseId: 'bac2022c-ex2',
  contentVersion: 'ex2-0.3.0',
  questionId: '2a',
  stepId: 'q6',
};

const samples: Record<EventType, Record<string, unknown>> = {
  answer: {
    t: 'answer',
    kind: 'typed',
    value: '1/10',
    correct: false,
    misconceptionId: 'p_x0_counts_one_pair',
    inferredBy: 'procedure',
    candidates: ['p_x0_counts_one_pair'],
    attempt: 1,
  },
  not_sure: { t: 'not_sure', deepDiveId: 'prod0', attempt: 1 },
  hint: { t: 'hint', level: 2 },
  reveal: { t: 'reveal', hintsUsed: 3, attempt: 2 },
  deepdive: {
    t: 'deepdive',
    deepDiveId: 'prod0',
    outcome: 'completed',
    miniCorrect: true,
  },
  component_event: {
    t: 'component_event',
    component: 'EventPicker',
    name: 'submitted',
    payload: { selected: ['a-b'], correct: ['a-b', 'b-c'] },
  },
  component_error: {
    t: 'component_error',
    component: 'Hologram',
    reason: 'unknown_component',
  },
  ask: {
    t: 'ask',
    via: 'longpress',
    mode: 'why',
    quoted: 'au moins un',
    source: 'local',
    snapshot: { k: 2, highlighted: ['b-c'] },
  },
  mode: { t: 'mode', value: 'try_alone', result: 'skip_ok' },
  self_report: { t: 'self_report', value: 'guessed' },
  transfer: {
    t: 'transfer',
    skillId: 'event-counting',
    correct: true,
    variantId: 'urn-6-balls',
    hintsUsed: 0,
  },
  admit: { t: 'admit', resultId: 'p_B_7_10' },
  skip: { t: 'skip', reason: 'knows_it' },
  part_done: { t: 'part_done', counted: 4, answered: 3, revealed: 1 },
  exercise_reset: { t: 'exercise_reset' },
  report: {
    t: 'report',
    blockId: 'q1b-s2',
    contentVersion: 'ex2-0.1.0',
    reason: 'wrong_math',
    source: 'lesson',
    snapshot: {},
  },
  example_round: {
    t: 'example_round',
    templateId: 'urn-count',
    round: 2,
    outcome: 'wrong',
  },
  request: { t: 'request', kind: 'change_method' },
  clarify: { t: 'clarify', choice: 'counting' },
  next_move: {
    t: 'next_move',
    outcome: 'guessed',
    wanted: 'repeat',
    move: 'move_on',
    stoppedBy: 'repeatPerSkillPerSession',
    ruleId: 'rule.transfer_after_self_report',
  },
  probe: {
    t: 'probe',
    value: '4',
    candidates: ['counts_balls_not_pairs', 'confuses_event_and_complement'],
    choice: null,
  },
  offer_response: { t: 'offer_response', offer: 'compress', accepted: true },
  plan: {
    t: 'plan',
    trigger: 'wrong',
    decision: {
      diagnosis: {
        skillIds: ['counting-pairs'],
        misconceptionIds: [],
        confidence: 0.5,
        summary: 'rule.second_wrong',
      },
      avoid: ['text'],
      next: { kind: 'variant', variantId: 'alt-1b-s5-pick' },
      ruleId: 'rule.second_wrong',
      source: 'rules',
      representation: 'EventPicker',
    },
  },
  account: { t: 'account', action: 'created', kind: 'pseudo' },
  code: { t: 'code', action: 'refused', reason: 'used' },
  error_review: {
    t: 'error_review',
    action: 'tap',
    misconceptionId: 'mut.adds_along_path',
    correct: true,
  },
  ai_help: {
    t: 'ai_help',
    action: 'shown',
    kind: 'example',
    level: '2',
    press: 1,
    model: 'sonnet',
    ms: 5400,
    usd: 0.017,
    component: 'ProbabilityTree',
    refusals: 0,
  },
  help_question: {
    t: 'help_question',
    action: 'tap',
    helpQuestionId: 'q2',
  },
  dock: { t: 'dock', action: 'fold', via: 'help' },
  help_kind: {
    t: 'help_kind',
    action: 'switched',
    level: 2,
    kind: 'rule',
    from: 'picture',
  },
  explain_pref: { t: 'explain_pref', source: 'warmup', choice: 'picture' },
  error_noted: {
    t: 'error_noted',
    misconceptionId: 'mut.adds_along_path',
    node: 'a_and_f',
    source: 'line',
  },
  bac: {
    t: 'bac',
    action: 'exercise',
    n: 2,
    appId: 'bac2022c-ex2',
  },
  proof_step: {
    t: 'proof_step',
    slot: 's3',
    act: 'reasons',
    result: 'not_enough',
    refs: ['step:s1'],
  },
  teacher_note: {
    t: 'teacher_note',
    noteId: 'note-12',
    skillIds: ['counting-pairs'],
    misconceptionIds: ['counts_ordered_pairs'],
    ruleId: 'rule.example_loop.end',
  },
  llm_call: {
    t: 'llm_call',
    requestId: 'llm-1',
    purpose: 'plan',
    model: 'gpt-6-luna',
    outcome: 'ok',
    statusClass: '2xx',
    latencyMs: 1734,
    inputTokens: 2404,
    cachedInputTokens: 0,
    outputTokens: 60,
    costUsd: 0.00027,
    prepMs: 12,
    headersMs: 1690,
    bodyMs: 32,
  },
  llm_model_check: {
    t: 'llm_model_check',
    client: 'direct:anthropic:claude-haiku-5-5+cap',
    model: 'claude-haiku-5-5',
    result: 'invalid',
    statusClass: '2xx',
    latencyMs: 412,
    providerType: 'not_found_error',
    returnedId: 'claude-haiku-5-5-20261001',
    apiVersion: '2026-10-21',
  },
  feedback: { t: 'feedback', choice: 'liked', text: 'مليح' },
  lesson_download: { t: 'lesson_download', action: 'done', bytes: 52000, ms: 840 },
  tutor_answer: {
    t: 'tutor_answer',
    source: 'saved',
    blocks: 1,
    mathVerified: 0,
    mathUnverified: 0,
    mathDropped: 0,
  },
  notif_permission: { t: 'notif_permission', action: 'answered', granted: true },
  notif_open: {
    t: 'notif_open',
    notificationId: '7b0f5c1e-2d4a-4c8e-9f3b-1a2b3c4d5e6f',
    target: 'chapter',
  },
  app: { t: 'app', action: 'background', ms: 120000, lastScreen: 'lesson' },
  screen: { t: 'screen', name: 'chapter', chapter: '4s-m.ln' },
  onboarding: { t: 'onboarding', action: 'done', track: '4s-m' },
  setting: { t: 'setting', name: 'explain_language', choice: 'fr' },
  app_error: { t: 'app_error', kind: 'js', where: 'lesson', sig: 'TypeError#1a2b3c@StepCard' },
  question: { t: 'question', action: 'leave', settled: 2, revealed: 1, lastStep: 'd2' },
  step: { t: 'step', action: 'settled', kind: 'lines', how: 'after_help', wrong: 1, helpLevel: 2 },
  line: { t: 'line', result: 'wrong', act: 'line', unknown: true },
  help: { t: 'help', action: 'level', level: 2 },
  solo: { t: 'solo', action: 'check', result: 'ok' },
  warmup: { t: 'warmup', action: 'answered', verdict: 'dont_know' },
  teacher: { t: 'teacher', action: 'ask', from: 'menu' },
  formula_view: { t: 'formula_view', what: 'card', ruleId: 'ln-product' },
  formula_drill: { t: 'formula_drill', ruleId: 'ln-product', kind: 'calc', verdict: 'trap' },
  formula_card: { t: 'formula_card', ruleId: 'ln-product', verdict: 'knows' },
  formula_check: { t: 'formula_check', action: 'start', items: 5 },
  opening: {
    t: 'opening',
    action: 'start',
    openingId: '0c2d1e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f',
    target: '4s-m-ln-ex1',
  },
};

describe('EventSchema', () => {
  it.each(Object.entries(samples))('accepts a %s event', (_t, sample) => {
    const r = EventSchema.safeParse({ ...base, ...sample });
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it('accepts reaction metadata on planner-driven events', () => {
    const e = {
      ...base,
      ...samples.answer,
      reaction: { reactionId: 'r1', representation: 'EventPicker' },
    };
    expect(EventSchema.safeParse(e).success).toBe(true);
  });
  it('rejects unknown event types and the prototype format', () => {
    expect(EventSchema.safeParse({ ...base, t: 'transfer_ok' }).success).toBe(
      false,
    );
    expect(EventSchema.safeParse({ t: 'correct', at: 'q1' }).success).toBe(
      false,
    );
  });
  it('rejects a hint level above 3', () => {
    expect(
      EventSchema.safeParse({ ...base, t: 'hint', level: 4 }).success,
    ).toBe(false);
  });
  it('requires blockId and contentVersion on reports', () => {
    for (const key of ['blockId', 'contentVersion']) {
      const report: Record<string, unknown> = { ...base, ...samples.report };
      delete report[key];
      expect(EventSchema.safeParse(report).success).toBe(false);
    }
  });
  it('rejects non-JSON payloads and unexpected fields (e.g. personal data)', () => {
    const fn = {
      ...base,
      ...samples.component_event,
      payload: { cb: () => 1 },
    };
    expect(EventSchema.safeParse(fn).success).toBe(false);
    expect(
      EventSchema.safeParse({ ...base, ...samples.hint, studentName: 'X' })
        .success,
    ).toBe(false);
  });
  it('a plan event needs a rule id and a source, and only known action kinds', () => {
    const plan = { ...base, ...samples.plan } as Record<string, unknown>;
    const decision = plan.decision as Record<string, unknown>;
    for (const key of ['ruleId', 'source']) {
      const d = { ...decision };
      delete d[key];
      expect(EventSchema.safeParse({ ...plan, decision: d }).success).toBe(
        false,
      );
    }
    expect(
      EventSchema.safeParse({
        ...plan,
        decision: { ...decision, next: { kind: 'reveal_answer' } },
      }).success,
    ).toBe(false);
  });

  it('a model check carries our codes only: no message text, no free-text provider type', () => {
    const check = { ...base, ...samples.llm_model_check };
    expect(
      EventSchema.safeParse({ ...check, message: 'Invalid model' }).success,
    ).toBe(false);
    expect(
      EventSchema.safeParse({ ...check, providerType: 'Some message text' })
        .success,
    ).toBe(false);
    expect(
      EventSchema.safeParse({ ...check, result: 'not_a_result' }).success,
    ).toBe(false);
  });

  it('a dock event says fold or unfold, and why: a help level, his scroll or his tap (D121)', () => {
    const dock = { ...base, ...samples.dock };
    for (const via of ['help', 'scroll', 'tap']) {
      for (const action of ['fold', 'unfold']) {
        expect(EventSchema.safeParse({ ...dock, action, via }).success).toBe(
          true,
        );
      }
    }
    expect(EventSchema.safeParse({ ...dock, via: 'auto' }).success).toBe(false);
    expect(EventSchema.safeParse({ ...dock, action: 'open' }).success).toBe(
      false,
    );
    // No line text rides along with it.
    expect(EventSchema.safeParse({ ...dock, line: 'f(x)=' }).success).toBe(
      false,
    );
  });

  it('a teacher note carries ids only (no free text field)', () => {
    expect(
      EventSchema.safeParse({ ...base, ...samples.teacher_note, text: 'x' })
        .success,
    ).toBe(false);
  });

  it('caps free text length', () => {
    expect(
      EventSchema.safeParse({ ...base, ...samples.ask, text: 'a'.repeat(501) })
        .success,
    ).toBe(false);
  });
});
