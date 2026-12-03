/**
 * What helps him (D125 stage 3): the counts, the lead by 2, his warm-up
 * answer and his own choice, the «helped» signal from two board states, and
 * the tutor's line.
 */
import type { ConductorState } from '../../hybrid/conductor/types';
import {
  applyKindOutcome,
  kindDigestLine,
  kindOrder,
  kindOutcome,
  leadKind,
  setFirstKind,
  setWarmupKind,
  warmupKindAsked,
} from './kinds';
import { emptyProfile, ProfileSchema, type StudentProfile } from './profile';

const p0 = emptyProfile(0);

const times = (
  p: StudentProfile,
  kind: 'picture' | 'example' | 'rule',
  helped: boolean,
  n: number,
): StudentProfile => {
  let out = p;
  for (let i = 0; i < n; i += 1) {
    out = applyKindOutcome(out, kind, helped);
  }
  return out;
};

test('a new student gets Dessin → Exemple → Règle, with no why', () => {
  expect(kindOrder(null)).toEqual({
    order: ['picture', 'example', 'rule'],
    why: 'default',
  });
  expect(kindOrder(p0).why).toBe('default');
  expect(kindDigestLine(p0)).toBeNull();
});

test('the counts: a reading ended, and helped or not', () => {
  const p = applyKindOutcome(applyKindOutcome(p0, 'rule', true), 'rule', false);
  expect(p.explain?.counts?.rule).toEqual({ shown: 2, helped: 1 });
  expect(p.explain?.counts?.picture).toEqual({ shown: 0, helped: 0 });
  // Pure: the profile given is untouched.
  expect(p0.explain).toBeUndefined();
  // And the stored profile still parses.
  expect(ProfileSchema.safeParse(p).success).toBe(true);
});

test('a kind leads once it is ahead of each other kind by 2', () => {
  let p = times(p0, 'rule', true, 1);
  expect(leadKind(p.explain?.counts)).toBeNull();
  p = times(p, 'rule', true, 1);
  expect(leadKind(p.explain?.counts)).toBe('rule');
  expect(kindOrder(p)).toEqual({
    order: ['rule', 'picture', 'example'],
    why: 'profile',
  });
  // Another kind catches up to within 1: no lead.
  p = times(p, 'example', true, 1);
  expect(leadKind(p.explain?.counts)).toBeNull();
  // Readings that did not help change nothing.
  p = times(p, 'picture', false, 5);
  expect(kindOrder(p).why).toBe('default');
});

test('his warm-up answer comes first until a kind leads', () => {
  let p = setWarmupKind(p0, 'example');
  expect(warmupKindAsked(p)).toBe(true);
  expect(kindOrder(p)).toEqual({
    order: ['example', 'picture', 'rule'],
    why: 'warmup',
  });
  p = times(p, 'picture', true, 2);
  expect(kindOrder(p).order[0]).toBe('picture');
  expect(kindOrder(p).why).toBe('profile');
  // «Je ne sais pas encore»: asked, and the default order.
  const unsure = setWarmupKind(p0, 'unsure');
  expect(warmupKindAsked(unsure)).toBe(true);
  expect(kindOrder(unsure).why).toBe('default');
  expect(warmupKindAsked(p0)).toBe(false);
});

test('a kind he fixes in his profile always opens first; «Automatique» undoes it', () => {
  let p = times(p0, 'picture', true, 3);
  p = setFirstKind(p, 'rule');
  expect(kindOrder(p)).toEqual({
    order: ['rule', 'picture', 'example'],
    why: 'chosen',
  });
  // The counts go on.
  p = applyKindOutcome(p, 'picture', true);
  expect(p.explain?.counts?.picture.helped).toBe(4);
  expect(kindOrder(p).why).toBe('chosen');
  p = setFirstKind(p, null);
  expect(p.explain?.first).toBeUndefined();
  expect(kindOrder(p)).toEqual({
    order: ['picture', 'example', 'rule'],
    why: 'profile',
  });
});

const board = (
  o: Partial<{
    at: number;
    ladder: number;
    attempts: number;
    done: boolean;
  }> = {},
): ConductorState =>
  ({
    route: ['f1', 'f2', 'f3'],
    at: o.at ?? 0,
    done: o.done ?? false,
    progress: {
      attempts: o.attempts ?? 0,
      ...(o.ladder !== undefined && { ladder: o.ladder }),
    },
  } as unknown as ConductorState);

test('helped: his next act settles the step; missed: a wrong try or the next level', () => {
  // No level 1 or 2 open: nothing to say.
  expect(kindOutcome(board(), board({ at: 1 }))).toBeNull();
  expect(kindOutcome(board({ ladder: 3 }), board({ at: 1 }))).toBeNull();
  // Level 1 open, then the step is done.
  expect(kindOutcome(board({ ladder: 1 }), board({ at: 1 }))).toBe('helped');
  expect(kindOutcome(board({ ladder: 2 }), board({ done: true }))).toBe(
    'helped',
  );
  // A wrong try, or the next level.
  expect(
    kindOutcome(board({ ladder: 1 }), board({ ladder: 1, attempts: 1 })),
  ).toBe('missed');
  expect(kindOutcome(board({ ladder: 1 }), board({ ladder: 2 }))).toBe(
    'missed',
  );
  expect(kindOutcome(board({ ladder: 2 }), board({ ladder: 3 }))).toBe(
    'missed',
  );
  // Nothing judged yet (a tap on a word, a tab): the reading goes on.
  expect(kindOutcome(board({ ladder: 1 }), board({ ladder: 1 }))).toBeNull();
});

test('the tutor reads the counts and why a kind comes first', () => {
  const p = setWarmupKind(times(p0, 'picture', true, 2), 'rule');
  const line = kindDigestLine(p)!;
  expect(line).toContain('picture helped 2 of 2');
  expect(line).toContain('rule helped 0 of 0');
  expect(line).toContain('start with a picture');
  expect(line).toContain('ahead by 2');
  expect(kindDigestLine(setWarmupKind(p0, 'unsure'))).toContain(
    'no kind leads yet',
  );
});
