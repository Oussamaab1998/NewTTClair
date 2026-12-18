/**
 * Event log schema (docs/DATA.md §2, docs/FEEDBACK_AND_TRUST.md, docs/AMENDMENTS.md A2).
 * Append-only; everything else (state, planner, review) is derived from it.
 * Identifiers are pseudonymous; free text is short and optional (minors' data).
 */
import { z } from 'zod';

import { JsonObjectSchema } from '../components/contract';
import { ClarifyChoiceSchema } from '../content/schema';
import { DecisionSchema, TriggerSchema } from '../planner/schema';
import {
  FormulaCardFields,
  FormulaCheckFields,
  FormulaDrillFields,
  FormulaViewFields,
} from '../formulas/events';

const Id = z.string().min(1);
const ShortText = z.string().max(500);

/** Set on events caused by a planner-driven action (which reaction, which representation). */
export const ReactionSchema = z.strictObject({
  reactionId: Id,
  representation: Id,
});

const base = {
  id: Id,
  ts: z.number().int().nonnegative(),
  sessionId: Id,
  studentId: Id,
  exerciseId: Id,
  /** Content version the session ran on: maps stepId -> skills when content changes. */
  contentVersion: Id,
  questionId: Id,
  stepId: Id,
  durationMs: z.number().nonnegative().optional(),
  reaction: ReactionSchema.optional(),
};
const attempt = z.number().int().min(1);

/** The screens counted by the decision data (docs/EVENTS_PLAN.md §5.1). */
export const ScreenNameSchema = z.enum([
  'onboarding',
  'home',
  'class',
  'chapter',
  'chapters',
  'exercises',
  'paper',
  'download',
  'lesson',
  'mistakes',
  'account',
  'formulas',
  'bac',
]);
export type ScreenName = z.infer<typeof ScreenNameSchema>;

export const EventSchema = z.discriminatedUnion('t', [
  z.strictObject({
    ...base,
    t: z.literal('answer'),
    // 'task': the result of a task component (EventPicker, LawBuilder); value = its details.
    // 'lines': line-by-line writing; value = the line (wrong) or all lines (done).
    kind: z.enum(['choice', 'typed', 'ordering', 'task', 'lines', 'method']),
    value: z.json(),
    correct: z.boolean(),
    misconceptionId: Id.optional(),
    /** Typed values (C3): an authored wrong answer, or the engine's wrong procedures. */
    inferredBy: z.enum(['authored', 'procedure', 'mutation']).optional(),
    /** Procedure matches' misconceptions, in table order (the first is misconceptionId). */
    candidates: z.array(Id).max(7).optional(),
    attempt,
    /** Lines: the goal form typed as the first line (no reasoning shown). */
    jumped: z.literal(true).optional(),
  }),
  z.strictObject({
    ...base,
    t: z.literal('not_sure'),
    /** Absent when no deep dive could be shown (already shown, or depth cap): a hint follows. */
    deepDiveId: Id.optional(),
    attempt,
  }),
  // The student reached the end of the hint ladder and asked for the answer (CLAUDE.md rule 6).
  z.strictObject({
    ...base,
    t: z.literal('reveal'),
    hintsUsed: z.number().int().min(0).max(3),
    attempt,
  }),
  z.strictObject({
    ...base,
    t: z.literal('hint'),
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  }),
  z.strictObject({
    ...base,
    t: z.literal('deepdive'),
    deepDiveId: Id,
    outcome: z.enum(['completed', 'abandoned']),
    miniCorrect: z.boolean().optional(),
    /**
     * Did the deep dive help? Choice / typed minis: right on the first try (= miniCorrect).
     * Task minis: right with at most one wrong try (revealed or 2 wrong tries = did not help).
     */
    helped: z.boolean().optional(),
  }),
  z.strictObject({
    ...base,
    t: z.literal('component_event'),
    component: Id,
    name: Id,
    payload: JsonObjectSchema,
  }),
  z.strictObject({
    ...base,
    t: z.literal('component_error'),
    component: Id,
    reason: z.enum(['unknown_component', 'invalid_props', 'runtime_error']),
    detail: ShortText.optional(),
  }),
  z.strictObject({
    ...base,
    t: z.literal('ask'),
    via: z.enum(['longpress', 'field']),
    mode: z.enum(['explain', 'why', 'example']).optional(),
    quoted: ShortText.optional(),
    text: ShortText.optional(),
    source: z.enum(['local', 'ai']),
    snapshot: JsonObjectSchema.optional(),
    /** Long-press with no verified answer (round 1): a struggle signal. */
    unanswered: z.literal(true).optional(),
  }),
  z.strictObject({
    ...base,
    t: z.literal('mode'),
    value: z.enum(['guided', 'try_alone']),
    result: z.enum(['skip_ok', 'skip_fail']).optional(),
  }),
  z.strictObject({
    ...base,
    t: z.literal('self_report'),
    // dismissed: "not now" on the card; never evidence (docs/DATA.md).
    value: z.enum(['understood', 'guessed', 'dismissed']),
  }),
  // A transfer needs a changed variant of the task, never a mini-question (DATA.md).
  z.strictObject({
    ...base,
    t: z.literal('transfer'),
    skillId: Id,
    correct: z.boolean(),
    variantId: Id,
    hintsUsed: z.number().int().min(0).max(3),
  }),
  z.strictObject({ ...base, t: z.literal('admit'), resultId: Id }),
  // An optional task the student chose not to do. Derived state counts it as
  // neither pass nor fail (docs/DATA.md).
  z.strictObject({
    ...base,
    t: z.literal('skip'),
    reason: z.enum(['knows_it', 'not_now']),
  }),
  // The part reached its done line (docs/DATA.md "Done parts"): its required
  // acting steps, how many the student did, how many were shown (revealed).
  z.strictObject({
    ...base,
    t: z.literal('part_done'),
    counted: z.number().int().min(0),
    answered: z.number().int().min(0),
    revealed: z.number().int().min(0),
  }),
  // "Start the exercise from scratch" (docs/DATA.md "Done parts"): progress of
  // this exercise (`exerciseId`) counts again from here; history is kept.
  z.strictObject({ ...base, t: z.literal('exercise_reset') }),
  z.strictObject({
    ...base,
    t: z.literal('report'),
    blockId: Id,
    contentVersion: Id,
    reason: z.enum(['wrong_math', 'unclear', 'wording', 'bug', 'other']),
    text: ShortText.optional(),
    snapshot: JsonObjectSchema.optional(),
    source: z.enum(['lesson', 'ai', 'component']),
  }),
  z.strictObject({
    ...base,
    t: z.literal('example_round'),
    templateId: Id,
    round: z.number().int().min(1),
    outcome: z.enum(['correct', 'wrong', 'skipped']),
  }),
  // Buttons on the active card: "غيّر الطريقة" and "حاجة أسهل".
  z.strictObject({
    ...base,
    t: z.literal('request'),
    kind: z.enum(['change_method', 'simpler']),
    /** Help chips (2026-10-22): the card's attempt number and where the tap came from (absent in older logs). */
    attempt: attempt.optional(),
    via: z.enum(['menu', 'chip', 'choice']).optional(),
  }),
  // Answer to ask_clarify ("what exactly is unclear?").
  z.strictObject({
    ...base,
    t: z.literal('clarify'),
    choice: ClarifyChoiceSchema,
  }),
  // E2 (round 3): the move after an attempt and, when a cap stopped the
  // wanted move, which one. Planner-internal; never shown to the student.
  z.strictObject({
    ...base,
    t: z.literal('next_move'),
    outcome: Id,
    wanted: z.enum(['move_on', 'repeat', 'step_back']),
    move: z.enum(['move_on', 'repeat', 'step_back']),
    stoppedBy: Id.optional(),
    ruleId: Id,
  }),
  // Answer to the probe card (C3) after a typed value two procedures explain;
  // choice null = skipped ("not now", or the student acted on the step).
  z.strictObject({
    ...base,
    t: z.literal('probe'),
    value: z.string().max(40),
    candidates: z.array(Id).min(2).max(7),
    choice: Id.nullable(),
    /** Closed because the student acted on the step (not a decision point). */
    movedOn: z.literal(true).optional(),
  }),
  // Opt-in offers: compress steps, a repair picture, a note for the teacher.
  z.strictObject({
    ...base,
    t: z.literal('offer_response'),
    offer: z.enum(['compress', 'repair', 'teacher_note', 'ask_next']),
    accepted: z.boolean(),
  }),
  // What the planner decided at a decision point. Replay re-applies it, so a
  // session replays the same even when the decision came from an LLM.
  z.strictObject({
    ...base,
    t: z.literal('plan'),
    trigger: TriggerSchema,
    decision: DecisionSchema,
    /** What the student ended up seeing (provisional rules, swapped for the LLM or not). */
    shownSource: z.enum(['rules', 'llm']).optional(),
  }),
  // One LLM call (or one skipped call): outcome and status class only, never
  // prompt, answer or provider text (docs/PLANNER.md measurement plan).
  z.strictObject({
    ...base,
    t: z.literal('llm_call'),
    requestId: Id,
    purpose: z.enum(['plan', 'tutor']),
    model: Id,
    outcome: z.enum([
      'ok',
      'rejected',
      'stale',
      'timeout',
      'network',
      'rate_limited',
      'no_credit',
      'spend_limit',
      'auth',
      'provider',
      'refused',
      'incomplete',
      'invalid',
      'disabled',
      'capped',
      'config',
    ]),
    statusClass: z.enum(['none', '2xx', '4xx', '5xx']),
    latencyMs: z.number().nonnegative(),
    inputTokens: z.number().int().nonnegative().optional(),
    cachedInputTokens: z.number().int().nonnegative().optional(),
    /** Anthropic: tokens written to the prompt cache (billed above input). */
    cacheWriteInputTokens: z.number().int().nonnegative().optional(),
    outputTokens: z.number().int().nonnegative().optional(),
    /** Timing (2026-10-22): request building, fetch until headers, body read (ms). */
    prepMs: z.number().nonnegative().optional(),
    headersMs: z.number().nonnegative().optional(),
    bodyMs: z.number().nonnegative().optional(),
    /** Why the AI was asked (D22). */
    trigger: z
      .enum([
        'unknown_wrong',
        'second_struggle',
        'line_wrong',
        'line_invalid',
        'every_mistake',
        'request',
        'rules_fallback',
        'forced',
      ])
      .optional(),
    /** List-price estimate (models.ts). */
    costUsd: z.number().nonnegative().optional(),
    /** Our own codes: guard / schema reasons, never model text. */
    reasons: z.array(z.string().max(80)).max(10).optional(),
  }),
  // The startup model check, once per app run (Tutor intelligence 1, A1b):
  // our result class, status class, allowlisted provider error type and, for
  // a 200 naming another model, that id. Never message text or a key.
  z.strictObject({
    ...base,
    t: z.literal('llm_model_check'),
    client: Id,
    model: Id,
    result: z.enum([
      'ok',
      'timeout',
      'network',
      'rate_limited',
      'no_credit',
      'spend_limit',
      'auth',
      'provider',
      'refused',
      'incomplete',
      'invalid',
      'disabled',
      'capped',
      'config',
    ]),
    statusClass: z.enum(['none', '2xx', '4xx', '5xx']),
    latencyMs: z.number().nonnegative(),
    providerType: z
      .string()
      .regex(/^[a-z0-9_]{1,60}$/)
      .optional(),
    returnedId: z
      .string()
      .regex(/^[A-Za-z0-9._:@-]{1,100}$/)
      .optional(),
    /** The `anthropic-version` header the transport sends (Anthropic only). */
    apiVersion: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  }),
  // End-of-question feedback card (D19): one tap on a face, optional short note.
  z.strictObject({
    ...base,
    t: z.literal('feedback'),
    choice: z.enum(['disliked', 'ok', 'liked']),
    text: z.string().max(300).optional(),
  }),
  // What the tutor drawer answered with (no text: counts and source only).
  z.strictObject({
    ...base,
    t: z.literal('tutor_answer'),
    source: z.enum(['verified', 'ai', 'saved']),
    requestId: Id.optional(),
    blocks: z.number().int().nonnegative(),
    mathVerified: z.number().int().nonnegative(),
    mathUnverified: z.number().int().nonnegative(),
    mathDropped: z.number().int().nonnegative(),
  }),
  // A note queued for the teacher: ids only, no free text (CLAUDE.md rule 8).
  z.strictObject({
    ...base,
    t: z.literal('teacher_note'),
    noteId: Id,
    skillIds: z.array(Id).max(10),
    misconceptionIds: z.array(Id).max(10),
    ruleId: Id,
    /** B4 (2026-10-22): queued by the rules with no card (the walk-through replaced it). */
    silent: z.literal(true).optional(),
  }),
  // «Mes erreurs» (docs/MISTAKES_PLAN.md): the engine named an error in his
  // work on the board; `stepId` is the step, or `solo` when only the node is
  // known. No line text: the line stays in the error log on the phone.
  z.strictObject({
    ...base,
    t: z.literal('error_noted'),
    misconceptionId: Id,
    node: Id.optional(),
    source: z.enum(['line', 'pick', 'similar', 'proof']),
  }),
  // One act on a proof chain (C1, D115): which slot, what he did, what it
  // gave. No text: the reasons as ids (C22 cards, «q:2.b», «step:s1»).
  z.strictObject({
    ...base,
    t: z.literal('proof_step'),
    slot: Id,
    act: z.enum(['claim', 'reasons', 'link', 'negation', 'verdict', 'check']),
    // `kept`: an act on the solo sheet, judged only by « Vérifier ma preuve ».
    result: z.enum(['ok', 'wrong', 'not_enough', 'empty', 'locked', 'kept']),
    misconceptionId: Id.optional(),
    refs: z.array(z.string().max(60)).max(8).optional(),
  }),
  // Accounts (D95, docs/ACCOUNTS_PLAN.md): its own session `account-…`,
  // exerciseId and questionId `account`, stepId the action. Never the code,
  // the e-mail, the pseudo or the password. `phone`: logs from before the
  // pseudo replaced the phone number (BACKEND_PLAN §2).
  z.strictObject({
    ...base,
    t: z.literal('account'),
    action: z.enum([
      'created',
      'signed_in',
      'signed_out',
      'deleted',
      'took_over',
      'signed_out_elsewhere',
    ]),
    kind: z.enum(['email', 'pseudo', 'phone']).optional(),
  }),
  z.strictObject({
    ...base,
    t: z.literal('code'),
    action: z.enum(['checked', 'accepted', 'refused']),
    reason: z
      .enum(['unknown', 'used', 'expired', 'too_many', 'offline', 'signed_out'])
      .optional(),
  }),
  // A lesson package downloaded before the lesson opens (docs/BACKEND_PLAN.md
  // §6.10; its own session `lesson-…`, questionId `lesson`, stepId the action).
  // `reason`: why it failed; never the package's content.
  z.strictObject({
    ...base,
    t: z.literal('lesson_download'),
    action: z.enum(['started', 'done', 'failed', 'retry', 'back']),
    reason: z
      .enum(['offline', 'http', 'invalid', 'not_listed', 'no_server'])
      .optional(),
    bytes: z.number().int().nonnegative().optional(),
    ms: z.number().nonnegative().optional(),
  }),
  // «Mes erreurs»: the list and «Revoir» (its own session `errors-…`,
  // exerciseId `mistakes`, questionId `errors`; `stepId` is the error id, or
  // `list`). `correct`: his tap or pick found the wrong part / the right line.
  z.strictObject({
    ...base,
    t: z.literal('error_review'),
    action: z.enum(['list', 'filter', 'open', 'tap', 'pick', 'understood']),
    misconceptionId: Id.optional(),
    correct: z.boolean().optional(),
    filter: z.enum(['all', 'nouvelle', 'en_cours', 'reussie']).optional(),
  }),
  // The « Bac » tab (C4, D117): its own session `bac-…`, exerciseId `bac`,
  // questionId the section, `stepId` the paper id (or `all`). Ids only.
  z.strictObject({
    ...base,
    t: z.literal('bac'),
    action: z.enum([
      'paper',
      'all',
      'view',
      'chapter',
      'exercise',
      'soon',
      'notify',
      'wording',
    ]),
    view: z.enum(['year', 'chapter']).optional(),
    chapter: Id.optional(),
    n: z.number().int().min(1).max(6).optional(),
    appId: Id.optional(),
  }),
  // «Demande au prof» under a help level (D110, docs/AI_HELP_PLAN.md §8):
  // `stepId` is the step (frame id). No text: ids, the model, the time and
  // the cost only. `asked` per press; then `shown` (an answer passed the
  // checks), `failed` (with its reason) or `cancelled`; `feedback` is his
  // «Ça t'a aidé ? Oui · Non».
  z.strictObject({
    ...base,
    t: z.literal('ai_help'),
    action: z.enum(['asked', 'shown', 'failed', 'cancelled', 'feedback']),
    kind: z.enum(['example', 'explain']),
    level: z.enum(['1', '2', '3', 'solution']),
    press: z.number().int().min(1).max(10),
    model: z.enum(['haiku', 'sonnet']).optional(),
    ms: z.number().nonnegative().optional(),
    usd: z.number().nonnegative().optional(),
    component: Id.optional(),
    refusals: z.number().int().nonnegative().optional(),
    reason: z.enum(['refused', 'offline', 'spent', 'busy']).optional(),
    helped: z.boolean().optional(),
  }),
  // «Des questions ?» (D111, docs/HELP_QUESTIONS_PLAN.md): `stepId` is the
  // step. `open` the fold opened; `tap` a prepared question read; `explain`
  // «Explique autrement» asked the AI about it; `feedback` his «Ça t'a
  // aidé ?». Ids only: what students tap shows what confuses them.
  z.strictObject({
    ...base,
    t: z.literal('help_question'),
    action: z.enum(['open', 'tap', 'explain', 'feedback']),
    /** The prepared question (q1, q2, q3) of the step. */
    helpQuestionId: Id.optional(),
    helped: z.boolean().optional(),
  }),
  // A help level in three kinds (D125, docs/HELP_KINDS_PLAN.md), in the help
  // session: `shown` the level opened with its first kind (`why` it came
  // first), `switched` his tap on another kind's tab (`from` the one he
  // left); `helped` / `missed` his next act on the step after reading that
  // kind (the step settled; a wrong try or the next level), which the
  // profile counts (src/ai/profile/kinds.ts).
  z.strictObject({
    ...base,
    t: z.literal('help_kind'),
    action: z.enum(['shown', 'switched', 'helped', 'missed']),
    level: z.union([z.literal(1), z.literal(2)]),
    kind: z.enum(['picture', 'example', 'rule']),
    from: z.enum(['picture', 'example', 'rule']).optional(),
    why: z.enum(['default', 'profile', 'warmup', 'chosen']).optional(),
  }),
  // What helps him, said by himself (D125): `source` the warm-up question
  // («Quand tu bloques en maths…», once) or his profile's «Commencer
  // toujours par»; `choice` a kind, `unsure` («Je ne sais pas encore») or
  // `auto` («Automatique»). Its own session `explain-…`.
  z.strictObject({
    ...base,
    t: z.literal('explain_pref'),
    source: z.enum(['warmup', 'profile']),
    choice: z.enum(['picture', 'example', 'rule', 'unsure', 'auto']),
  }),
  // The board's writing dock (D97) folded to its «J'écris ma ligne» bar or
  // opened again (D121), in the `board-…` session; `stepId` is the step, or
  // `solo`. `via`: `help` a help level opened (automatic), `scroll` his
  // finger took the board up, `tap` his tap on the bar.
  z.strictObject({
    ...base,
    t: z.literal('dock'),
    action: z.enum(['fold', 'unfold']),
    via: z.enum(['help', 'scroll', 'tap']),
  }),
  // Decision data (docs/EVENTS_PLAN.md §5.1), from src/app/appEvents.ts, in
  // the app run's own session `app-…`, questionId `app`, stepId the action
  // or the screen; exerciseId the exercise a screen shows, else `app`.
  // The app's life: `first_open` once per install; `unclean_exit` at start
  // when the last run ended while in front (killed or crashed).
  z.strictObject({
    ...base,
    t: z.literal('app'),
    action: z.enum([
      'first_open',
      'open',
      'foreground',
      'background',
      'unclean_exit',
    ]),
    /** On `background`: time in front since the last open / foreground. */
    ms: z.number().nonnegative().optional(),
    lastScreen: ScreenNameSchema.optional(),
  }),
  // A screen shown (the home stack and the tabs).
  z.strictObject({
    ...base,
    t: z.literal('screen'),
    name: ScreenNameSchema,
    /** A sub-page id (the account flow's route). */
    part: Id.max(40).optional(),
    chapter: Id.max(80).optional(),
  }),
  // His class chosen at the onboarding (`done`) or changed later (`changed`).
  z.strictObject({
    ...base,
    t: z.literal('onboarding'),
    action: z.enum(['done', 'changed']),
    track: Id.max(40).optional(),
  }),
  // A setting changed: explanations derja / French (D114), night mode.
  z.strictObject({
    ...base,
    t: z.literal('setting'),
    name: z.enum(['explain_language', 'night']),
    choice: z.enum(['ar', 'fr', 'on', 'off']),
  }),
  // Push notifications (docs/PUSH_PLAN.md §4): the permission sheet shown
  // after his first finished exercise (`offer`), «Plus tard» (`later`), the
  // system question (`asked`) and its answer (`answered`, `granted`).
  z.strictObject({
    ...base,
    t: z.literal('notif_permission'),
    action: z.enum(['offer', 'later', 'asked', 'answered']),
    granted: z.boolean().optional(),
  }),
  // A push tapped: which send (its id, nothing else) and what it opens.
  z.strictObject({
    ...base,
    t: z.literal('notif_open'),
    notificationId: z.uuid(),
    target: z.enum(['resume', 'home', 'chapter', 'exercise', 'code']),
  }),
  // An opening (docs/ADMIN_DASHBOARD_PLAN.md §2b), ids only: its home card
  // seen (once per phone), or an exercise started that only the opening
  // opens (`target`: that exercise).
  z.strictObject({
    ...base,
    t: z.literal('opening'),
    action: z.enum(['seen', 'start']),
    openingId: Id,
    target: Id.optional(),
  }),
  // A JavaScript error (the global handler; `fatal` ends the app). `sig`:
  // the error's class, a short hash of its message (never the message) and
  // its first frame, to count the same error together.
  z.strictObject({
    ...base,
    t: z.literal('app_error'),
    kind: z.enum(['fatal', 'js']),
    where: ScreenNameSchema.optional(),
    sig: z.string().min(1).max(120),
  }),
  // The lesson board (docs/EVENTS_PLAN.md §5.2; src/app/screens/hybrid/
  // boardEvents.ts), in the board's session `board-…`. `durationMs`: active
  // time (the time in the background is left out).
  // A question opened (`start`, or `resume` of a kept state), finished
  // (`done`), or left before its end (`leave`, with the step he was on).
  // stepId `q` (the question itself).
  z.strictObject({
    ...base,
    t: z.literal('question'),
    action: z.enum(['start', 'resume', 'done', 'leave']),
    /** Steps settled and answers shown so far in this question. */
    settled: z.number().int().min(0).optional(),
    revealed: z.number().int().min(0).optional(),
    lastStep: Id.max(80).optional(),
  }),
  // A step: shown (it becomes the one he is on), settled (the engine
  // credited it: how, wrong answers before, highest help level opened), or
  // revealed (the end of the help ladder showed its answer).
  z.strictObject({
    ...base,
    t: z.literal('step'),
    action: z.enum(['shown', 'settled', 'revealed']),
    kind: z
      .enum(['plan', 'read', 'lines', 'cards', 'recipe', 'similar', 'repair', 'proof'])
      .optional(),
    how: z
      .enum([
        'first_try',
        'after_wrong',
        'after_help',
        'after_ai',
        'after_reveal',
        'solo',
      ])
      .optional(),
    wrong: z.number().int().min(0).optional(),
    helpLevel: z.number().int().min(0).max(3).optional(),
  }),
  // An answer judged by the engine: a line, a card, an order, a proof act…
  // `partial`: right but the step is not finished. `misconceptionId` when the
  // engine named the mistake; `unknown` when wrong and not recognised (never
  // his line: question 5 of the plan).
  z.strictObject({
    ...base,
    t: z.literal('line'),
    result: z.enum(['right', 'partial', 'wrong', 'invalid']),
    act: z.enum([
      'line',
      'formula',
      'choice',
      'order',
      'list',
      'tap_word',
      'proof',
      'component',
    ]),
    misconceptionId: Id.max(80).optional(),
    unknown: z.literal(true).optional(),
    /** On the solo sheet («J'écris seul»). */
    solo: z.literal(true).optional(),
  }),
  // A help level opened («ما نعرفش» on a step's ladder, or an old hint).
  z.strictObject({
    ...base,
    t: z.literal('help'),
    action: z.literal('level'),
    level: z.number().int().min(1).max(3),
  }),
  // «J'écris seul»: the sheet opened, back to the steps, a proof checked.
  z.strictObject({
    ...base,
    t: z.literal('solo'),
    action: z.enum(['open', 'close', 'check']),
    result: z.enum(['ok', 'weak']).optional(),
  }),
  // The exercise's warm-up: each answer (stepId: its question id), then its
  // end (stepId `end`) with how many were asked.
  z.strictObject({
    ...base,
    t: z.literal('warmup'),
    action: z.enum(['answered', 'done']),
    verdict: z.enum(['right', 'wrong', 'dont_know', 'skipped']).optional(),
    asked: z.number().int().min(0).optional(),
  }),
  // The teacher drawer (src/app/screens/hybrid/teacher): what he did there,
  // never what he typed or what it answered.
  z.strictObject({
    ...base,
    t: z.literal('teacher'),
    action: z.enum([
      'ask',
      'answer',
      'no_answer',
      'understood',
      'context',
      'key',
      'close',
    ]),
    from: z.enum(['typed', 'menu', 'simpler']).optional(),
    kind: Id.max(40).optional(),
    general: z.boolean().optional(),
    source: z.enum(['glossary', 'ai', 'canned']).optional(),
    reason: z.enum(['spent', 'failed']).optional(),
    costUsd: z.number().nonnegative().optional(),
    /** On `key`: the math key's id. */
    mathKey: Id.max(40).optional(),
  }),
  // «Formules» (src/formulas/events.ts): its own session `formulas-…`,
  // exerciseId `formulas`, questionId the theme, stepId the rule id, else
  // the screen (`list`, `feed`, `check`).
  z.strictObject({ ...base, ...FormulaViewFields.shape }),
  z.strictObject({ ...base, ...FormulaDrillFields.shape }),
  z.strictObject({ ...base, ...FormulaCardFields.shape }),
  z.strictObject({ ...base, ...FormulaCheckFields.shape }),
]);
export type Event = z.infer<typeof EventSchema>;
export type EventType = Event['t'];

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never;

/** An event without the fields the session stamps (id, ts, session, student, exercise). */
export type EventDraft = DistributiveOmit<
  Event,
  'id' | 'ts' | 'sessionId' | 'studentId' | 'exerciseId' | 'contentVersion'
>;
