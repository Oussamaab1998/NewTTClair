/**
 * 3s-se-denombrement-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the two similar questions), the plan's typical wrong lines named,
 * «ما نعرفش» to the third level. Every expected value comes from the
 * engine (the exercise's named values and its method graphs), never typed by
 * hand; the other numbers of a line are the statement's own.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. The pictures on the route
 * (ChoiceProduct, CompareTwo, GroupBoxes, SlotsPattern) end when he has
 * explored them: their stage moves on with or without the AI's remark.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-denombrement-ex2';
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

/** A node of a question's method graph: the engine's value on that question's experiment. */
function n(q: string, frameId: string, node: string): string {
  const g = graphOf(ctxFor(ID, q), frameId);
  return fractionToPlain(g.nodes.find(x => x.id === node)!.value);
}

/** He has explored the picture (its gate opened). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  dn2q1a: () => [
    pick('k_order'),
    pick('k_shrink'),
    SEEN,
    line(`A(10,3)=10*9*8=${v('nBureaux')}`),
  ],
  dn2q1b: () => [
    pick('k_first'),
    line(`6*4=${n('dn2q1b', 'm1b.c_first', 'first')}`),
    line(`10-2=${n('dn2q1b', 'm1b.c_rest', 'rest')}`),
    line(`6*4*8=${v('nBureauxFG')}`),
    SEEN,
  ],
  dn2q1c: () => [
    pick('k_contraire'),
    line(`A(6,3)=6*5*4=${v('nFillesB')}`),
    line(`${v('nBureaux')}-${v('nFillesB')}=${v('nGarconB')}`),
  ],
  dn2q2a: () => [
    pick('k_group'),
    pick('k_divide'),
    SEEN,
    line(`C(10,4)=${v('nComites')}`),
  ],
  dn2q2b: () => {
    const reds = n('dn2q2b', 'm2b.c_reds', 'fav_red');
    const blacks = n('dn2q2b', 'm2b.c_blacks', 'fav_black');
    return [
      line(`C(6,2)=${reds}`),
      line(`C(4,2)=${blacks}`),
      line(`${reds}*${blacks}=${v('n2Filles')}`),
      SEEN,
    ];
  },
  dn2q2c: () => [
    pick('k_contraire'),
    line(`C(6,4)=${v('nFillesC')}`),
    line(`${v('nComites')}-${v('nFillesC')}=${v('nGarconC')}`),
  ],
  dn2q2d: () => [
    pick('k_both'),
    line(`C(8,2)=${v('nRimOmar')}`),
    line(`${v('nComites')}-${v('nRimOmar')}=${v('nPasEnsemble')}`),
  ],
  dn2q3a: () => [
    pick('k_list'),
    pick('k_same3'),
    SEEN,
    line(`3^10=${v('nVotes')}`),
    SEEN,
  ],
  dn2q3b: () => [pick('k_two'), pick('k_2each'), line(`2^10=${v('nSansL3')}`)],
  dn2q3c: () => [
    SEEN,
    line(`C(10,4)=${v('nL1L2')}`),
    line(n('dn2q3c', 'm3c.c_fill', 'fill')),
    line(`C(10,4)*1=${v('nL1L2')}`),
  ],
  dn2q3d: () => {
    const choose = n('dn2q3d', 'm3d.c_choose', 'choose');
    const fill = n('dn2q3d', 'm3d.c_fill', 'fill');
    return [
      line(`C(10,4)=${choose}`),
      line(`2^6=${fill}`),
      line(`${choose}*${fill}=${v('nL1')}`),
    ];
  },
  dn2q4a: () => [
    pick('k_order'),
    pick('k_shrink'),
    line(`10! = ${v('nPhotos')}`),
    SEEN,
  ],
  dn2q4b: () => [
    pick('k_block'),
    line(`10-6+1=${n('dn2q4b', 'm4b.c_positions', 'positions')}`),
    line(`6!*4!=${n('dn2q4b', 'm4b.c_inside', 'inside')}`),
    line(`5*6!*4!=${v('nBloc')}`),
    SEEN,
  ],
  dn2q4c: () => [
    line(`4*3=${n('dn2q4c', 'm4c.c_first', 'first')}`),
    line(`8! = ${n('dn2q4c', 'm4c.c_rest', 'rest')}`),
    line(`4*3*8! = ${v('nBouts')}`),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  dn2q1a: ['pick_ok', 'pick_ok', 'component_result', 'credit'],
  dn2q1b: ['pick_ok', 'credit', 'credit', 'credit', 'component_result'],
  dn2q1c: ['pick_ok', 'credit', 'credit'],
  dn2q2a: ['pick_ok', 'pick_ok', 'component_result', 'credit'],
  dn2q2b: ['credit', 'credit', 'credit', 'component_result'],
  dn2q2c: ['pick_ok', 'credit', 'credit'],
  dn2q2d: ['pick_ok', 'credit', 'credit'],
  dn2q3a: [
    'pick_ok',
    'pick_ok',
    'component_result',
    'credit',
    'component_result',
  ],
  dn2q3b: ['pick_ok', 'pick_ok', 'credit'],
  dn2q3c: ['component_result', 'credit', 'credit', 'credit'],
  dn2q3d: ['credit', 'credit', 'credit'],
  dn2q4a: ['pick_ok', 'pick_ok', 'credit', 'component_result'],
  dn2q4b: ['pick_ok', 'credit', 'credit', 'credit', 'component_result'],
  dn2q4c: ['credit', 'credit', 'credit'],
};

const methodOf = (q: string): string => `m${q.slice('dn2q'.length)}`;

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: its own graph's right lines (engine forms and values), then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  return [
    ...graphOf(ctx, frameId)
      .nodes.filter(x => x.role !== 'support')
      .map(x => line(`${x.forms[0]!}=${fractionToPlain(x.value)}`)),
    { kind: 'continue' },
  ];
}

/** The reasons the board answers at once, with no AI. */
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
    expect(loaded().exercise.parts).toHaveLength(14);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it.each(Object.keys(STEPS))(
    '%s: the trip, every step, the recipe and the two similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]!();
      // The steps: the trip first, then his picks and lines, each judged at once.
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]!]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      // Every step of the map is done, with his own line.
      expect(
        roadView(toRecipe.ctx, toRecipe.state).steps.map(s => s.status),
      ).toEqual(roadView(toRecipe.ctx, toRecipe.state).steps.map(() => 'done'));
      // Then the recipe and the two similar questions, alone.
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(ctx, `${m}.sim_same`),
        ...similarActs(ctx, `${m}.sim_twist`),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(roadView(all.ctx, all.state).after.map(x => x.status)).toEqual([
        'done',
        'done',
      ]);
      // No AI on the way: only a picture asks for a remark, and it moves on without it.
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  /** His line on a step, everything before it done right: the board's reason and the slip it names. */
  const slipAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]!().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('a member in two roles (10^3), the order forgotten (C(10,3)) for the bureaux', () => {
    expect(slipAt('dn2q1a', 3, '10^3=1000')).toEqual(named('repeats_allowed'));
    expect(slipAt('dn2q1a', 3, 'C(10,3)=120')).toEqual(named('order_ignored'));
  });

  it('the treasurer among all the members (6 × 4 × 10), or forgotten (6 × 4)', () => {
    expect(slipAt('dn2q1b', 3, `6*4*10=${6 * 4 * 10}`)).toEqual(
      named('rest_among_all'),
    );
    expect(
      slipAt('dn2q1b', 3, `6*4=${n('dn2q1b', 'm1b.c_first', 'first')}`),
    ).toEqual(named('rest_forgotten'));
  });

  it('the girls-only bureaux not subtracted', () => {
    expect(slipAt('dn2q1c', 2, v('nFillesB'))).toMatchObject({
      slip: 'forgot_to_subtract',
    });
  });

  it('roles where there are none for a comité (A(10,4))', () => {
    expect(slipAt('dn2q2a', 3, 'A(10,4)=5040')).toEqual(named('drop_division'));
  });

  it('girls and boys added instead of multiplied, or chosen without the split', () => {
    const reds = n('dn2q2b', 'm2b.c_reds', 'fav_red');
    const blacks = n('dn2q2b', 'm2b.c_blacks', 'fav_black');
    expect(
      slipAt('dn2q2b', 2, `${reds}+${blacks}=${Number(reds) + Number(blacks)}`),
    ).toEqual(named('add_instead_of_multiply'));
    expect(slipAt('dn2q2b', 2, 'C(10,2)=45')).toEqual(
      named('colour_split_ignored'),
    );
  });

  it('Rim and Omar: the comités with both not subtracted', () => {
    expect(slipAt('dn2q2d', 2, v('nRimOmar'))).toMatchObject({
      slip: 'forgot_to_subtract',
    });
  });

  it('books and members swapped (10^3) for the vote', () => {
    expect(slipAt('dn2q3a', 3, '10^3=1000')).toEqual(
      named('base_exponent_swapped'),
    );
  });

  it("3d: the others' choice forgotten (C(10,4) alone)", () => {
    expect(
      slipAt('dn2q3d', 2, `C(10,4)=${n('dn2q3d', 'm3d.c_choose', 'choose')}`),
    ).toEqual(named('fill_forgotten'));
  });

  it('the block positions forgotten (6! × 4!) for the photo', () => {
    expect(
      slipAt('dn2q4b', 3, `6!*4!=${n('dn2q4b', 'm4b.c_inside', 'inside')}`),
    ).toEqual(named('block_positions_forgotten'));
  });

  it('one chair too few for the others (4 × 3 × 7!)', () => {
    expect(slipAt('dn2q4c', 2, `4*3*7! = ${4 * 3 * 5040}`)).toEqual(
      named('rest_one_short'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dn2q1a', [pick('k_group'), pick('k_order')]);
    expect(r.reasons).toEqual(['tour_done', 'pick_wrong', 'pick_ok']);
    expect(r.at).toBe('m1a.c_stages');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dn2q1a', 0],
    ['dn2q3d', 0],
    ['dn2q4b', 1],
  ] as const)('%s: on the first step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]!().slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual([
      'ladder',
      'ladder',
      'ladder',
      'reveal',
    ]);
  });
});

describe('every line he can write is named in the exercise words', () => {
  it('each node of each question graph has a name (never the urn words of a probability)', () => {
    const unnamed: string[] = [];
    for (const [key, a] of loaded().answers) {
      const r = a as ResolvedAnswer;
      if (r.kind !== 'method' || !('graph' in r) || !r.graph) {
        continue;
      }
      // The similar questions have their own statements: counting words (method.countNode).
      if (key.includes('.sim_')) {
        expect(r.graph.nodes.every(x => x.nameKey !== undefined)).toBe(true);
        continue;
      }
      for (const x of r.graph.nodes) {
        if (x.name === undefined) {
          unnamed.push(`${key} ${x.id}`);
        }
      }
    }
    expect(unnamed).toEqual([]);
  });
});
