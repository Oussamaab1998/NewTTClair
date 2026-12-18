/**
 * «Formules» and the teacher drawer as log events (docs/EVENTS_PLAN.md §5.3):
 * ids and verdicts only; each passes the schema and the upload filter.
 */
import { EventSchema } from '../telemetry/events';
import { toUpload } from '../telemetry/upload/filter';
import { formulaDraft, teacherDraft } from './toolEvents';

const stamp = {
  id: 'ev-1',
  ts: 1,
  sessionId: 'formulas-1',
  studentId: 'local-anon',
  exerciseId: 'formulas',
  contentVersion: '1',
};

describe('tool events', () => {
  it('«Formules»: questionId the theme, stepId the rule, else the screen', () => {
    expect(formulaDraft({ t: 'formula_view', what: 'feed' }, 'derivees')).toEqual({
      t: 'formula_view',
      what: 'feed',
      questionId: 'derivees',
      stepId: 'feed',
    });
    expect(
      formulaDraft(
        { t: 'formula_drill', ruleId: 'd.xn', kind: 'complete', verdict: 'trap', trapId: 't.n' },
        'derivees',
      ),
    ).toMatchObject({ questionId: 'derivees', stepId: 'd.xn' });
    expect(formulaDraft({ t: 'formula_check', action: 'start', items: 5 }, 'derivees')).toMatchObject({
      stepId: 'check',
    });
    for (const d of [
      formulaDraft({ t: 'formula_view', what: 'card', ruleId: 'd.xn' }, 'derivees'),
      formulaDraft({ t: 'formula_card', ruleId: 'd.xn', verdict: 'knows' }, 'derivees'),
      formulaDraft({ t: 'formula_check', action: 'answer', ruleId: 'd.xn', verdict: 'right' }, 'derivees'),
    ]) {
      const e = EventSchema.parse({ ...d, ...stamp });
      expect(toUpload(e)).not.toBeNull();
    }
  });

  it('the teacher drawer: what he did, never what he typed', () => {
    const drafts = [
      teacherDraft({ t: 'teacher_ask', from: 'typed', kind: null, general: false }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_ask', from: 'menu', kind: 'meaning', general: true }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_answer', source: 'ai', costUsd: 0.002 }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_no_answer', reason: 'spent' }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_understood' }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_context', general: true }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_key', key: 'sqrt' }, 't1', 'f1'),
      teacherDraft({ t: 'teacher_close' }, 't1', 'f1'),
    ];
    expect(drafts.map(d => (d.t === 'teacher' ? d.action : d.t))).toEqual([
      'ask',
      'ask',
      'answer',
      'no_answer',
      'understood',
      'context',
      'key',
      'close',
    ]);
    expect(drafts[0]).toEqual({
      t: 'teacher',
      questionId: 't1',
      stepId: 'f1',
      action: 'ask',
      from: 'typed',
      general: false,
    });
    for (const d of drafts) {
      expect(EventSchema.safeParse({ ...d, ...stamp }).success).toBe(true);
    }
  });
});
