import fs from 'node:fs';

import type { Event } from '../events';
import { BANNED_KEYS, UPLOAD_TYPES, toUpload } from './filter';

// Jest runs from the repo's root.
const MIGRATION = fs.readFileSync(
  'supabase/migrations/20261218200000_analytics_events.sql',
  'utf8',
);

const base = {
  id: 'ev-1',
  ts: 1_760_000_000_000,
  sessionId: 'board-4s-ln-ex1-1a-abc',
  studentId: 'local-anon',
  exerciseId: '4s-ln-ex1',
  contentVersion: 'v1',
  questionId: '1a',
  stepId: 's3',
};

describe('what may leave the phone', () => {
  it('sends the same types as the server takes (analytics.event_types)', () => {
    const files = fs
      .readdirSync('supabase/migrations')
      .filter(f => f.includes('_analytics_'))
      .map(f => fs.readFileSync(`supabase/migrations/${f}`, 'utf8'));
    const server = files.flatMap(sql =>
      sql
        .split('insert into analytics.event_types')
        .slice(1)
        .flatMap(block => [...block.split(/;\s*$/m)[0]!.matchAll(/\('([a-z_]+)',/g)].map(m => m[1])),
    );
    expect(new Set(server)).toEqual(new Set(UPLOAD_TYPES));
  });

  it('drops the same text fields as the server', () => {
    const list = MIGRATION.split('banned text[] := array[')[1]!.split(']')[0]!;
    const server = [...list.matchAll(/'([A-Za-z]+)'/g)].map(m => m[1]);
    expect(new Set([...server, 'studentId'])).toEqual(new Set(BANNED_KEYS));
  });

  it('keeps ids and numbers, not the student id', () => {
    const e = {
      ...base,
      t: 'error_noted',
      misconceptionId: 'mut.inf_sign',
      source: 'line',
      node: 'n2',
    } as unknown as Event;
    expect(toUpload(e)).toEqual({
      id: 'ev-1',
      ts: 1_760_000_000_000,
      t: 'error_noted',
      sessionId: 'board-4s-ln-ex1-1a-abc',
      exerciseId: '4s-ln-ex1',
      questionId: '1a',
      stepId: 's3',
      contentVersion: 'v1',
      misconceptionId: 'mut.inf_sign',
      source: 'line',
      node: 'n2',
    });
  });

  it('never sends what he typed or said, at any level', () => {
    const e = {
      ...base,
      t: 'ask',
      via: 'field',
      text: 'je m appelle Ali',
      quoted: 'f(x)',
      snapshot: { drawer: true },
      component: 'LinesEditor',
      payload: { raw: 'x+1', keys: ['x', 'heard:un plus x'], where: 'whole', value: '3' },
    } as unknown as Event;
    const u = toUpload(e)!;
    const json = JSON.stringify(u);
    for (const bad of ['Ali', 'f(x)', 'x+1', 'heard', 'drawer', '"3"']) {
      expect(json).not.toContain(bad);
    }
    expect(u.payload).toEqual({ where: 'whole' });
    expect(u.via).toBe('field');
  });

  it('drops long strings (not cut), deep objects and long arrays', () => {
    const e = {
      ...base,
      t: 'component_event',
      component: 'X',
      name: 'n',
      payload: {
        long: 'a'.repeat(65),
        ok: 'a'.repeat(64),
        deep: { a: 1 },
        ids: ['a', 'b', { c: 1 }],
        many: Array.from({ length: 21 }, (_, i) => i),
        n: 2,
        nan: Number.NaN,
      },
    } as unknown as Event;
    expect(toUpload(e)!.payload).toEqual({ ok: 'a'.repeat(64), ids: ['a', 'b'], n: 2 });
  });

  it('does not send the planner and AI trace', () => {
    for (const t of ['plan', 'next_move', 'llm_call', 'teacher_note', 'report', 'probe']) {
      expect(toUpload({ ...base, t } as unknown as Event)).toBeNull();
    }
  });
});
