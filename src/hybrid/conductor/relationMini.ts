/**
 * Test helper, never shipped (imported by tests only): small authored
 * questions on the relation and limit templates (docs/LIM_RELATION_LINES_PLAN.md
 * T1, T2),
 * made from Exercise 4's A2 method block with its graph, card keys and lines
 * frames changed, loaded through the real loader. Not a new exercise: no
 * trip, no paper skeleton, no similar question.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import exRaw from '../../content/exercises/bac2022c-ex4.json';
import exMisconceptions from '../../content/exercises/bac2022c-ex4.misconceptions.json';
import { loadExercise } from '../../content/loader';
import {
  act,
  applyFallback,
  questionCtx,
  startQuestion,
  view,
  type QuestionCtx,
} from './conductor';
import type { ActOut, ConductorState } from './types';

export interface MiniSpec {
  template: string;
  args: Record<string, unknown>;
  /** The keys of A2's three cards (c_rewrite, c_limit, c_interpret), in order. */
  keys: [string, string, string];
  /** The cards with a lines frame. */
  built: string[];
  /** What the statement asks to show (LaTeX). */
  target: string;
}

/** The question's context, the A2 method block re-authored by `spec`. */
export function miniCtx(spec: MiniSpec): QuestionCtx {
  const ex = JSON.parse(JSON.stringify(exRaw)) as {
    id: string;
    parts: { id: string; groups: { steps: Record<string, unknown>[] }[] }[];
  };
  ex.id = 'relation-mini';
  const part = ex.parts.find(p => p.id === 'A2')!;
  const m = part.groups[0]!.steps.find(s => s.kind === 'method')!;
  m.graph = { template: spec.template, args: spec.args };
  m.target = { math: spec.target };
  m.findings = [];
  m.skeleton = [];
  delete m.similar;
  m.builtFrames = spec.built;
  const plan = m.plan as { cards: { key: string }[] };
  plan.cards.forEach((c, i) => {
    c.key = spec.keys[i]!;
  });
  const r = loadExercise(ex, exMisconceptions);
  if (!r.ok) {
    throw new Error(`relation fixture: ${r.errors.join('; ')}`);
  }
  return questionCtx(r.loaded, ex as never, 'A2');
}

/** The acts that pass the plan and the word frame. */
export const TO_LINES: StudentAct[] = [
  { kind: 'order', ids: ['c_rewrite', 'c_limit', 'c_interpret'] },
  { kind: 'tap_word', token: 'Interpréter' },
];

export interface MiniPlay {
  reasons: string[];
  outs: ActOut[];
  state: ConductorState;
  at: string | null;
}

export function playMini(
  ctx: QuestionCtx,
  acts: readonly StudentAct[],
): MiniPlay {
  let s = startQuestion(ctx);
  const reasons: string[] = [];
  const outs: ActOut[] = [];
  for (const a of [...TO_LINES, ...acts]) {
    const r = act(ctx, s, a);
    s = applyFallback(r.state, r.out);
    reasons.push(r.out.reason);
    outs.push(r.out);
  }
  return {
    reasons: reasons.slice(TO_LINES.length),
    outs: outs.slice(TO_LINES.length),
    state: s,
    at: view(ctx, s)?.frameId ?? null,
  };
}
