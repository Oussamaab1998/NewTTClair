/**
 * What of an event may leave the phone (docs/EVENTS_PLAN.md §5.5, §6.5;
 * CLAUDE.md rule 8). Ids, numbers and short codes only: never a name, a
 * login, a code, anything the student typed or said, his lines, an error
 * message. The server (`public.ingest_events`) drops the same keys again.
 *
 * Kept: the event's type and base fields (not `studentId`: the server takes
 * who sent it from the session), and its other fields when they are short
 * plain values. A key in BANNED_KEYS is dropped at every level; a string
 * longer than 64 characters is dropped, not cut (a cut text is still text);
 * objects deeper than one level (a component's payload) and long arrays are
 * dropped.
 */
import type { Event } from '../events';

/**
 * The types sent. Same list as `analytics.event_types`, filled by the
 * supabase/migrations/*_analytics_*.sql files (filter.test.ts checks it). Not sent: the planner's and the AI's own trace (`plan`,
 * `next_move`, `llm_call`, `llm_model_check`, `probe`, `clarify`,
 * `teacher_note`, `report`, `example_round`, `gate_passed`, …).
 */
export const UPLOAD_TYPES: ReadonlySet<string> = new Set([
  'answer',
  'not_sure',
  'hint',
  'deepdive',
  'reveal',
  'skip',
  'self_report',
  'transfer',
  'mode',
  'request',
  'offer_response',
  'part_done',
  'exercise_reset',
  'component_event',
  'component_error',
  'feedback',
  'tutor_answer',
  'ask',
  'error_noted',
  'proof_step',
  'dock',
  'bac',
  'error_review',
  'ai_help',
  'help_question',
  'help_kind',
  'explain_pref',
  'account',
  'code',
  'lesson_download',
  // E2 (supabase/migrations/20261218210000_analytics_app_events.sql)
  'app',
  'screen',
  'onboarding',
  'setting',
  'app_error',
  // E3 (supabase/migrations/20261218220000_analytics_board_events.sql)
  'question',
  'step',
  'line',
  'help',
  'solo',
  'warmup',
  'teacher',
  'formula_view',
  'formula_drill',
  'formula_card',
  'formula_check',
]);

/** Fields that can hold what a student typed, said or is called. */
export const BANNED_KEYS: ReadonlySet<string> = new Set([
  'text',
  'quoted',
  'raw',
  'value',
  'keys',
  'snapshot',
  'heard',
  'calc',
  'route',
  'placement',
  'table',
  'set',
  'law',
  'lines',
  'line',
  'expr',
  'message',
  'email',
  'pseudo',
  'code',
  'password',
  'studentId',
]);

const BASE_KEYS = [
  'id',
  'ts',
  't',
  'sessionId',
  'exerciseId',
  'questionId',
  'stepId',
  'contentVersion',
] as const;

const MAX_STRING = 64;
const MAX_ARRAY = 20;

export type Plain = string | number | boolean | null;
export type UploadEvent = Record<string, Plain | Plain[] | Record<string, Plain | Plain[]>>;

function plain(v: unknown): Plain | undefined {
  if (v === null || typeof v === 'boolean') {
    return v;
  }
  if (typeof v === 'number') {
    return Number.isFinite(v) ? v : undefined;
  }
  if (typeof v === 'string') {
    return v.length <= MAX_STRING ? v : undefined;
  }
  return undefined;
}

function list(v: unknown): Plain[] | undefined {
  if (!Array.isArray(v) || v.length > MAX_ARRAY) {
    return undefined;
  }
  const out: Plain[] = [];
  for (const item of v) {
    const p = plain(item);
    if (p !== undefined) {
      out.push(p);
    }
  }
  return out;
}

function flat(o: object): Record<string, Plain | Plain[]> {
  const out: Record<string, Plain | Plain[]> = {};
  for (const [k, v] of Object.entries(o)) {
    if (BANNED_KEYS.has(k)) {
      continue;
    }
    const p = Array.isArray(v) ? list(v) : plain(v);
    if (p !== undefined) {
      out[k] = p;
    }
  }
  return out;
}

/** The part of `e` that may be sent, or null when its type is not sent. */
export function toUpload(e: Event): UploadEvent | null {
  if (!UPLOAD_TYPES.has(e.t)) {
    return null;
  }
  const src = e as unknown as Record<string, unknown>;
  const out: UploadEvent = {};
  for (const [k, v] of Object.entries(src)) {
    if (BANNED_KEYS.has(k) || (BASE_KEYS as readonly string[]).includes(k)) {
      continue;
    }
    if (Array.isArray(v)) {
      const l = list(v);
      if (l !== undefined) {
        out[k] = l;
      }
    } else if (v !== null && typeof v === 'object') {
      out[k] = flat(v);
    } else {
      const p = plain(v);
      if (p !== undefined) {
        out[k] = p;
      }
    }
  }
  for (const k of BASE_KEYS) {
    const v = src[k];
    if (typeof v === 'string' || typeof v === 'number') {
      out[k] = v;
    }
  }
  return out;
}
