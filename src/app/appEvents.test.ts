import { memoryStore } from '../storage/kv';
import type { Event } from '../telemetry/events';
import { toUpload } from '../telemetry/upload/filter';
import {
  FIRST_OPEN_KEY,
  RUN_KEY,
  createAppEvents,
  errorSignature,
  shortHash,
} from './appEvents';

function setup(kv = memoryStore()) {
  let now = 1_760_000_000_000;
  let n = 0;
  const out: Event[] = [];
  const ev = createAppEvents({
    kv,
    sink: { append: es => out.push(...es) },
    now: () => now,
    newId: () => `ev-${++n}`,
  });
  return {
    kv,
    ev,
    out,
    later: (ms: number) => {
      now += ms;
    },
    seen: () =>
      out.map(e => {
        const x = e as unknown as Record<string, unknown>;
        return `${e.t}:${String(x.action ?? x.name ?? x.kind)}`;
      }),
  };
}

describe('app events (decision data, docs/EVENTS_PLAN.md §5.1)', () => {
  it('first start: first_open then open; later starts: open only', () => {
    const a = setup();
    a.ev.open();
    expect(a.seen()).toEqual(['app:first_open', 'app:open']);
    a.ev.background();
    const b = setup(a.kv);
    b.ev.open();
    expect(b.seen()).toEqual(['app:open']);
    expect(a.kv.getString(FIRST_OPEN_KEY)).toBeDefined();
  });

  it('a run that ended while in front is counted at the next start, with its last screen', () => {
    const a = setup();
    a.ev.open();
    a.ev.screen('lesson', { exerciseId: '4s-ln-ex1', part: '1a' });
    // killed here: no background
    const b = setup(a.kv);
    b.ev.open();
    expect(b.seen()).toEqual(['app:unclean_exit', 'app:open']);
    expect(b.out[0]).toMatchObject({ lastScreen: 'lesson' });
  });

  it('going to the background is a clean end; its time in front is counted', () => {
    const a = setup();
    a.ev.open();
    a.later(90_000);
    a.ev.background();
    expect(a.out.at(-1)).toMatchObject({ t: 'app', action: 'background', ms: 90_000 });
    a.ev.foreground();
    a.later(5_000);
    a.ev.background();
    expect(a.out.at(-1)).toMatchObject({ ms: 5_000 });
    const b = setup(a.kv);
    b.ev.open();
    expect(b.seen()).toEqual(['app:open']);
  });

  it('screens: the exercise in exerciseId, the same screen not twice, the home tab shows its last screen again', () => {
    const a = setup();
    a.ev.homeScreen('home');
    a.ev.homeScreen('home');
    a.ev.homeScreen('chapter', { chapter: '4s-m.limites' });
    a.ev.tab('formulas');
    a.ev.tab('home');
    a.ev.homeScreen('paper', { exerciseId: '4s-ln-ex1' });
    expect(a.seen()).toEqual([
      'screen:home',
      'screen:chapter',
      'screen:formulas',
      'screen:chapter',
      'screen:paper',
    ]);
    expect(a.out[1]).toMatchObject({ chapter: '4s-m.limites', exerciseId: 'app', questionId: 'app', stepId: 'chapter' });
    expect(a.out[4]).toMatchObject({ exerciseId: '4s-ln-ex1', stepId: 'paper' });
  });

  it('an error: its signature, never its message; a fatal one is not counted twice', () => {
    const a = setup();
    a.ev.open();
    a.ev.screen('lesson');
    const e = new TypeError('Cannot read x of Ali’s line 2+3');
    e.stack = 'TypeError: …\n    at f (http://localhost:8081/src/app/screens/hybrid/StepCard.tsx:412:9)\n    at g (x.js:1:2)';
    a.ev.error(e, true);
    const last = a.out.at(-1)!;
    expect(last).toMatchObject({ t: 'app_error', kind: 'fatal', where: 'lesson' });
    expect(JSON.stringify(last)).not.toContain('Ali');
    expect((last as { sig: string }).sig).toBe(`TypeError:${shortHash(e.message)}@StepCard.tsx:412`);
    const b = setup(a.kv);
    b.ev.open();
    expect(b.seen()).toEqual(['app:open']);
  });

  it('error signatures in release builds (no file names) and for thrown non-errors', () => {
    const e = new Error('x');
    e.stack = 'Error: x\n    at anonymous (index.android.bundle:1:23456)';
    expect(errorSignature(e)).toBe(`Error:${shortHash('x')}@bundle:1:23456`);
    expect(errorSignature('boom')).toBe(`string:${shortHash('boom')}`);
    expect(errorSignature(e).length).toBeLessThanOrEqual(120);
  });

  it('class and settings events are ids only, and all of them pass the upload filter', () => {
    const a = setup();
    a.ev.open();
    a.ev.record({ t: 'onboarding', action: 'done', track: '4s-m' });
    a.ev.record({ t: 'setting', name: 'explain_language', choice: 'fr' });
    a.ev.screen('account', { part: 'code' });
    a.ev.error(new Error('e'), false);
    a.ev.background();
    for (const e of a.out) {
      expect(toUpload(e)).not.toBeNull();
    }
    expect(a.out.map(e => e.sessionId).every(s => s === a.out[0]!.sessionId)).toBe(true);
  });

  it('a wrong event is dropped, never thrown; a broken store never throws', () => {
    const a = setup();
    a.ev.record({ t: 'setting', name: 'colour', choice: 'blue' });
    expect(a.out).toEqual([]);
    const broken = createAppEvents({
      kv: {
        getString: () => {
          throw new Error('kv');
        },
        set: () => {
          throw new Error('kv');
        },
        remove: () => {},
      },
      sink: {
        append: () => {
          throw new Error('sink');
        },
      },
      now: () => 1,
      newId: () => 'x',
    });
    expect(() => {
      broken.open();
      broken.screen('home');
      broken.background();
      broken.error(new Error('e'), true);
    }).not.toThrow();
    expect(RUN_KEY).toBe('app.run.v1');
  });
});
