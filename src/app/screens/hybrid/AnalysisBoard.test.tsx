/**
 * The lesson board on the two analysis exercises written for the bac Math
 * (UX retest of «Logarithme, asymptote et tangente», 2026-11-25,
 * docs/ux-test-2026-11-25-ln/REPORT.md):
 * - K1: a similar question has the keys of the steps it repeats (lim ∞,
 *   ≤ ≥ ⇔, α, its function's name). Its keypad had none: he could not
 *   write « lim » on the similar question of 1.a.
 * - K2: the function of the question's part (φ in Partie A, f in Partie B)
 *   is pinned, also on a pick about it. It never showed: these exercises
 *   define their functions part by part.
 */
import '../../../i18n';

import {
  act as rtlAct,
  render,
  renderHook,
  screen,
  within,
} from '@testing-library/react-native';
import React from 'react';

import type { StudentAct } from '../../../ai/checks/autoCheck';
import { stepKey, type ResolvedAnswer } from '../../../content/loader';
import { pinnedFunctionIssues } from '../../../content/paper';
import { view } from '../../../hybrid/conductor/conductor';
import { passTour } from '../../../hybrid/tour/passTour';
import { graphNotationOf } from '../../../method/graph';
import { createDoneRecord } from '../../../state/doneParts';
import { memoryStore, type KeyValueStore } from '../../../storage/kv';
import { CATALOG } from '../../exercises';
import { HybridLessonScreen } from './HybridLessonScreen';
import { useHybridSession } from './useHybridSession';

function entryOf(id: string) {
  const e = CATALOG.find(x => x.id === id)!;
  if (!e.result.ok) {
    throw new Error(e.result.errors.join('\n'));
  }
  return { loaded: e.result.loaded, raw: e.raw };
}

/** The template of each similar question, from the exercise's content. */
function similarTemplates(id: string): Map<string, string> {
  const raw = entryOf(id).raw as {
    parts: {
      id: string;
      groups: {
        steps: {
          kind: string;
          similar?: { id: string; graph: { template: string } }[];
        }[];
      }[];
    }[];
  };
  const out = new Map<string, string>();
  for (const q of raw.parts) {
    for (const s of q.groups.flatMap(g => g.steps)) {
      for (const sim of s.kind === 'method' ? s.similar ?? [] : []) {
        out.set(`${q.id}/${sim.id}`, sim.graph.template);
      }
    }
  }
  return out;
}

describe('K1: a similar question has the keys of the steps it repeats', () => {
  it.each(['4s-m-ln-ex1', '4s-m-exp-ex1'])(
    '%s: lim ∞ on every limit, ≤ ≥ ⇔ on every relation, α on every encadrement',
    id => {
      const { loaded } = entryOf(id);
      const templates = similarTemplates(id);
      let checked = 0;
      for (const [key, answer] of loaded.answers) {
        const a = answer as ResolvedAnswer;
        if (a.kind !== 'method' || a.frame !== 'similar') {
          continue;
        }
        // `ln1A1a1/mln1A1a1.sim_same`: the question, then the slot.
        const [questionId] = key.split('/');
        const slot = key.match(/\.sim_(\w+)$/)?.[1];
        const template = templates.get(`${questionId}/${slot}`);
        const n = graphNotationOf(a.graph);
        if (template === 'fn_limit_lines') {
          expect({ key, limits: n?.limits }).toEqual({ key, limits: true });
          checked += 1;
        } else if (template === 'fn_encadrement') {
          expect({ key, alpha: n?.alpha }).toEqual({ key, alpha: true });
          checked += 1;
        } else if (template === 'fn_relation' || template === 'fn_equiv') {
          expect({ key, relations: n?.relations }).toEqual({
            key,
            relations: true,
          });
          checked += 1;
        }
      }
      // ln 22, exp 24 (the retest's count).
      expect(checked).toBe(id === '4s-m-ln-ex1' ? 22 : 24);
    },
  );

  it('on the similar question of 1.a, the keypad has lim and ∞ again (it had none)', async () => {
    const { loaded, raw } = entryOf('4s-m-ln-ex1');
    const store = memoryStore();
    const { result, unmount } = await renderHook(() =>
      useHybridSession({
        loaded,
        raw,
        questionId: 'ln1A1a1',
        store,
        doneRecord: createDoneRecord(memoryStore()),
      }),
    );
    const send = (a: StudentAct) =>
      rtlAct(async () => {
        result.current.send(a);
      });
    for (const a of passTour(result.current.ctx)) {
      await send(a);
    }
    for (let guard = 0; guard < 8; guard++) {
      const f = result.current.frame;
      if (!f || f.type === 'similar') {
        break;
      }
      const step = result.current.ctx.frames.get(f.frameId)!.frame;
      await send(
        step.type === 'cards'
          ? {
              kind: 'choice',
              optionId: step.cards.find(c => c.truth === 'true')!.id,
            }
          : step.type === 'recipe'
          ? { kind: 'order', ids: step.clean }
          : { kind: 'line', raw: 'lim(x→0⁺)(ln(x)-x+1)=-∞' },
      );
    }
    expect(result.current.frame?.type).toBe('similar');
    expect(result.current.similarKeys?.notation).toMatchObject({
      limits: true,
      limitPoints: ['0'],
      names: ['g'],
    });
    await unmount();
    await render(
      <HybridLessonScreen
        loaded={loaded}
        raw={raw}
        questionId="ln1A1a1"
        onBack={() => {}}
        store={store}
        doneRecord={createDoneRecord(memoryStore())}
      />,
    );
    expect(screen.getByTestId('worksheet-key-lim')).toBeOnTheScreen();
    expect(screen.getByTestId('worksheet-key-inf')).toBeOnTheScreen();
  });
});

describe('K2: the function of the question’s part is pinned', () => {
  async function openedOn(questionId: string, store: KeyValueStore) {
    const { loaded, raw } = entryOf('4s-m-ln-ex1');
    const { result, unmount } = await renderHook(() =>
      useHybridSession({
        loaded,
        raw,
        questionId,
        store,
        doneRecord: createDoneRecord(memoryStore()),
      }),
    );
    for (const a of passTour(result.current.ctx)) {
      await rtlAct(async () => {
        result.current.send(a);
      });
    }
    const type = view(result.current.ctx, result.current.state)?.type;
    await unmount();
    await render(
      <HybridLessonScreen
        loaded={loaded}
        raw={raw}
        questionId={questionId}
        onBack={() => {}}
        store={store}
        doneRecord={createDoneRecord(memoryStore())}
      />,
    );
    return type;
  }

  it('Partie A: φ(x) on the pick «where does each piece go», with no goal (he writes nothing there)', async () => {
    expect(await openedOn('ln1A1a1', memoryStore())).toBe('cards');
    const pinned = screen.getByTestId('hybrid-definition');
    expect(within(pinned).getByText(/φ/)).toBeOnTheScreen();
    expect(screen.queryByTestId('hybrid-goal')).toBeNull();
  });

  it('Partie B: f(x), not φ(x)', async () => {
    await openedOn('ln1B1a', memoryStore());
    const pinned = screen.getByTestId('hybrid-definition');
    expect(within(pinned).queryByText(/φ/)).toBeNull();
    expect(within(pinned).getAllByText(/f/).length).toBeGreaterThan(0);
  });
});

/** The answers' keys name the similar frames this way (a guard for the test above). */
it('the similar frames are found by their keys', () => {
  const { loaded } = entryOf('4s-m-ln-ex1');
  expect(loaded.answers.has(stepKey.main('ln1A1a1', 'mln1A1a1.sim_same'))).toBe(
    true,
  );
});

it('every analysis exercise of the app pins a function in each part (D113, rule 1)', () => {
  for (const e of CATALOG) {
    if (e.result.ok) {
      expect({ id: e.id, issues: pinnedFunctionIssues(e.result.loaded.exercise) }).toEqual({
        id: e.id,
        issues: [],
      });
    }
  }
});
