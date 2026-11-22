import { memoryStore } from '../storage/kv';
import { exerciseStarted } from './startedExercise';

// The lesson board's kept questions: here, only «ex.1b» has one.
jest.mock('../hybrid/records', () => ({
  loadRecord: (_store: unknown, exerciseId: string, questionId: string) =>
    exerciseId === 'ex' && questionId === '1b' ? { kept: true } : null,
}));

const exercise = { id: 'ex', parts: [{ id: '1a' }, { id: '1b' }] };
const other = { id: 'other', parts: [{ id: '1a' }] };

describe('exerciseStarted (owner, 2026-11-22: «Recommencer» and «Continuer» once started)', () => {
  it('a done part starts it', () => {
    expect(exerciseStarted(memoryStore(), other, new Set(['other/1a']))).toBe(
      true,
    );
  });

  it('a question the board has kept starts it, with no part done', () => {
    expect(exerciseStarted(memoryStore(), exercise, new Set())).toBe(true);
  });

  it('nothing done and nothing kept: not started', () => {
    expect(exerciseStarted(memoryStore(), other, new Set())).toBe(false);
  });
});
