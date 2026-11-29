/**
 * 3s-se-probabilites-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, pictures, recipe, the two similar questions), and the plan's
 * typical wrong lines named at once. Every expected value comes from the
 * engine (the exercise's named values and the method graphs), never typed by
 * hand; the other numbers of a line are the statement's own (5 faces and the
 * triple, 40, 22, 15, 8 students, 2 chosen).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. The EventAreaModel pictures on
 * the route end when he has explored them.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import { ctxFor, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-probabilites-ex1';
const M = 'm1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const v = (id: string): string => fractionToPlain(loaded().values.get(id)!);

function graphOf(ctx: QuestionCtx, frameId: string) {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** He has explored the picture (its gate opened). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  pr1a1: () => [
    pick('k_sum'),
    pick('k_eq'),
    line(`1/(5+3)=${v('q')}`),
    line(`3*${v('q')}=${v('p6')}`),
    SEEN,
    pick('k_tab'),
  ],
  pr1a2a: () => [
    pick('k_set'),
    line(`${v('q')}+${v('q')}+${v('p6')}=${v('pA')}`),
    pick('k_loaded'),
    line(`${v('q')}+${v('p6')}=${v('pB')}`),
    line(v('pAB')),
    SEEN,
  ],
  pr1a2b: () => [
    pick('k_formula'),
    line(`${v('pA')}+${v('pB')}-${v('pAB')}=${v('pAuB')}`),
    SEEN,
    line(`1-${v('pA')}=${v('pAbar')}`),
  ],
  pr1a3: () => [
    pick('k_contrary'),
    line(v('pAuB')),
    line(`1-${v('pAuB')}=${v('pC')}`),
    SEEN,
  ],
  pr1a4: () => [
    line(v('pA')),
    line(`3/6=${v('pAeq')}`),
    pick('k_more'),
    pick('k_yes'),
  ],
  pr1b1: () => [
    pick('k_card'),
    line(`22/40=${v('pF')}`),
    line(`15/40=${v('pN')}`),
    line(`8/40=${v('pFN')}`),
    SEEN,
  ],
  pr1b2: () => [
    pick('k_formula'),
    line(`${v('pF')}+${v('pN')}-${v('pFN')}=${v('pFuN')}`),
    pick('k_contrary'),
    line(`1-${v('pFuN')}=${v('pAucun')}`),
    SEEN,
  ],
  pr1b3: () => [
    pick('k_only'),
    line(`22-8=${22 - 8}`),
    line(`15-8=${15 - 8}`),
    SEEN,
    line(`(${22 - 8}+${15 - 8})/40=${v('pSeul')}`),
  ],
  pr1b4a: () => [
    pick('k_comb'),
    line(`40*39/(2*1)=${v('n2')}`),
    line(`22*21/(2*1)=${v('cardD')}`),
    line(`${v('cardD')}/${v('n2')}=${v('pD')}`),
  ],
  pr1b4b: () => [
    pick('k_comb'),
    line(`40*39/(2*1)=${v('n2')}`),
    pick('k_none'),
    line(`${v('n2')}-${v('cardHbar')}=${Number(v('n2')) - Number(v('cardHbar'))}`),
    line(`${Number(v('n2')) - Number(v('cardHbar'))}/${v('n2')}=${v('pH')}`),
  ],
};

/** The board's answer to each right act: a credit, a right pick, a picture seen. */
const reasonOf = (a: StudentAct): string =>
  a.kind === 'line' ? 'credit' : a.kind === 'component' ? 'component_result' : 'pick_ok';

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx): StudentAct {
  const f = ctx.frames.get(`${M}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: its own graph's right lines (engine forms and values), then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  return [
    ...graphOf(ctx, frameId)
      .nodes.filter(x => x.role !== 'support' && x.main)
      .map(x => line(`${x.forms[0]!}=${fractionToPlain(x.value)}`)),
    { kind: 'continue' },
  ];
}

const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts).toHaveLength(10);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it('the engine values are the ones of the source correction', () => {
    expect(
      ['q', 'p6', 'pA', 'pB', 'pAB', 'pAuB', 'pAbar', 'pC', 'pAeq'].map(v),
    ).toEqual(['1/8', '3/8', '5/8', '1/2', '3/8', '3/4', '3/8', '1/4', '1/2']);
    expect(
      ['pF', 'pN', 'pFN', 'pFuN', 'pAucun', 'pSeul', 'n2', 'cardD', 'pD', 'cardHbar', 'pH'].map(v),
    ).toEqual(['11/20', '3/8', '1/5', '29/40', '11/40', '21/40', '780', '231', '77/260', '300', '8/13']);
    // 5q + 3q = 1 with the engine's q.
    const [n, d] = loaded().values.get('q')!;
    expect((5 + 3) * n).toBe(d);
  });

  it.each(Object.keys(STEPS))(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const steps = STEPS[q]!();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...steps.map(reasonOf)]);
      expect(toRecipe.at).toBe(`${M}.recipe`);
      expect(
        roadView(toRecipe.ctx, toRecipe.state).steps.map(s => s.status),
      ).toEqual(roadView(toRecipe.ctx, toRecipe.state).steps.map(() => 'done'));
      const sims = ['sim_same', 'sim_twist']
        .map(s => `${M}.${s}`)
        .filter(id => ctx.frames.has(id));
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx),
        ...sims.flatMap(id => similarActs(ctx, id)),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]!().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });
  /** Named on the line note (the slip is said with the line). */
  const noted = (slip: string) => ({ reason: 'line_note', slip });

  it('1: the loaded die read as a fair one, the triple written as a number', () => {
    expect(slipAt('pr1a1', 2, '1/6')).toEqual(named('law_ignores_weight'));
    expect(slipAt('pr1a1', 2, '(1-3)/5')).toMatchObject({ slip: 'law_weight_added_once' });
  });

  it('2.a: three faces out of six instead of the weights', () => {
    expect(slipAt('pr1a2a', 1, '3/6')).toEqual(named('counts_outcomes_not_weights'));
  });

  it('2.b: the intersection kept twice in the union', () => {
    expect(slipAt('pr1a2b', 1, `${v('pA')}+${v('pB')}`)).toEqual(
      noted('union_forgets_intersection'),
    );
  });

  it('3: the contrary of A only', () => {
    expect(slipAt('pr1a3', 2, `1-${v('pA')}`)).toEqual(noted('neither_one_event_only'));
  });

  it('B.1: divided by the sportsmen instead of the 40 students', () => {
    expect(slipAt('pr1b1', 1, '22/37')).toEqual(named('divides_by_group'));
  });

  it('B.3: the students who do both kept in « un seul »', () => {
    expect(slipAt('pr1b3', 4, '37/40')).toEqual(named('only_one_keeps_both'));
  });
});
