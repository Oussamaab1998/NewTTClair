/**
 * Decision data from the side tools (docs/EVENTS_PLAN.md §5.3): «Formules»
 * and the teacher drawer. Their own events (src/formulas/events.ts,
 * hybrid/teacher/types.ts) become log events here. «Formules» and the
 * feed's drawer go to the app's own store (`tteclair-app-events`, like the
 * screens), in one session `formulas-…` per app run; the board's drawer
 * goes to the board's session (useHybridSession's `note`). Never throws.
 */
import type { FormulaEventDraft } from './screens/formulas/FormulasFlow';
import type { TeacherEvent } from './screens/hybrid/teacher/types';
import type { EventDraft } from '../telemetry/events';
import { defaultClock, EventLog } from '../telemetry/log';
import { appLifeEventStore } from './appEventStore';

/** A «Formules» event as a log event: questionId the theme, stepId the rule (else the screen). */
export function formulaDraft(e: FormulaEventDraft, theme: string): EventDraft {
  const rule = 'ruleId' in e ? e.ruleId : undefined;
  const stepId =
    rule ??
    (e.t === 'formula_view' ? e.what : e.t === 'formula_check' ? 'check' : 'list');
  return { ...e, questionId: theme, stepId } as EventDraft;
}

/** A teacher drawer event as a log event (what he did, never what he typed). */
export function teacherDraft(
  e: TeacherEvent,
  questionId: string,
  stepId: string,
): EventDraft {
  const where = { t: 'teacher' as const, questionId, stepId };
  switch (e.t) {
    case 'teacher_ask':
      return {
        ...where,
        action: 'ask',
        from: e.from,
        general: e.general,
        ...(e.kind !== null && { kind: e.kind }),
      };
    case 'teacher_answer':
      return { ...where, action: 'answer', source: e.source, costUsd: e.costUsd };
    case 'teacher_no_answer':
      return { ...where, action: 'no_answer', reason: e.reason };
    case 'teacher_understood':
      return { ...where, action: 'understood' };
    case 'teacher_context':
      return { ...where, action: 'context', general: e.general };
    case 'teacher_key':
      return { ...where, action: 'key', mathKey: e.key.slice(0, 40) };
    case 'teacher_close':
      return { ...where, action: 'close' };
  }
}

let formulasLog: EventLog | null = null;

function toFormulas(draft: EventDraft): void {
  try {
    formulasLog ??= new EventLog(
      {
        sessionId: `formulas-${Date.now().toString(36)}`,
        studentId: 'local-anon',
        exerciseId: 'formulas',
        contentVersion: '1',
      },
      defaultClock,
      appLifeEventStore(),
    );
    formulasLog.append([draft]);
  } catch {
    // «Formules» never stops for its notes.
  }
}

/** FormulasFlow's `onEvent` (the tab shows the default theme). */
export function noteFormulaEvent(e: FormulaEventDraft, theme = 'derivees'): void {
  toFormulas(formulaDraft(e, theme));
}

/** The feed's teacher drawer. */
export function noteFormulasTeacher(e: TeacherEvent): void {
  toFormulas(teacherDraft(e, 'feed', 'teacher'));
}
