/**
 * 3s-se-nombre-derive-ex2 («le profil d'un toboggan») on the board, every
 * question with no AI (docs/NEW_EXERCISE.md, stage 4): the right picks and
 * lines to the end (trip, steps, pictures, recipe, the two similar
 * questions), the plan's typical wrong lines named at once, «ما نعرفش» to
 * the third level.
 *
 * Every expected value comes from the engine: a limit's value, its point and
 * its rewritten form from the question's own graph (checked by the limit
 * engine when the graph is built), f(2), f(3), f′(3)… from the tangents'
 * exact nodes and the exercise's named values (`fnAt`), the derivative and
 * the equivalence goals from the graphs. The other pieces of a line are the
 * statement's own expressions, read from the graph arguments.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Fraction } from '../../engine/rational';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-nombre-derive-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const INF = '∞';
const TO = '→';
const GE = '≥';
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const val = (id: string): string => fractionToPlain(loaded().values.get(id)!);
const w = (f: Fraction): string => fractionToPlain(f);
const methodOf = (q: string): string => `m${q}`;

function graphOf(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's graph, by the card its line frame is. */
function nodeOf(q: string, card: string, id: string): GraphNode {
  const n = graphOf(ctxFor(ID, q), `${methodOf(q)}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The limit engine's value of a limit node, as he writes it. */
function limitValue(q: string): string {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? `+${INF}` : v === '-inf' ? `-${INF}` : v;
}
/** The rewritten form a limit node's builder checked (its first goal). */
const goalOf = (q: string): string =>
  nodeOf(q, 'c_rewrite', 'limit_form').limit!.goals[0]!;
/** lim(x→a⁻ / a⁺) as he writes it, for the question's point. */
function limOf(q: string): string {
  const s = nodeOf(q, 'c_limit', 'limit').limit!;
  const side = s.side === 'right' ? '⁺' : s.side === 'left' ? '⁻' : '';
  return `lim(x${TO}${String(s.point)}${side})`;
}
/** The taux de variation at the question's point, as he writes it. */
function rateOf(q: string): string {
  const a = String(nodeOf(q, 'c_limit', 'limit').limit!.point);
  return `(f(x)-f(${a}))/(x-${a})`;
}
const slopeOf = (q: string): string => w(nodeOf(q, 'c_slope', 'slope').value);
const valueOf = (q: string): string => w(nodeOf(q, 'c_value', 'value').value);
const lineOf = (q: string): string =>
  nodeOf(q, 'c_line', 'line').expr!.goals[0]!;

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  nd2q1: () => [
    pick('k_right'),
    line(`${limOf('nd2q1')}(1/3)(x-4)^2=${limitValue('nd2q1')}`),
    pick('k_cont'),
    SEEN,
  ],
  nd2q2a: () => {
    const L = limOf('nd2q2a');
    return [
      line(`${L}${rateOf('nd2q2a')}=${L}(${goalOf('nd2q2a')})`),
      line(limitValue('nd2q2a')),
      pick('k_left'),
    ];
  },
  nd2q2b: () => {
    const L = limOf('nd2q2b');
    return [
      line(`${L}${rateOf('nd2q2b')}=${L}(${goalOf('nd2q2b')})`),
      line(limitValue('nd2q2b')),
      pick('k_both'),
      SEEN,
    ];
  },
  nd2q3a: () => [
    line(`(4/3-4)/(2-0)=${slopeOf('nd2q3a')}`),
    line(`4-(4/3)*2=${valueOf('nd2q3a')}`),
    line(
      `${slopeOf('nd2q3a')}(x-2)+${valueOf('nd2q3a')}=${lineOf('nd2q3a')}`,
    ),
    pick('k_same'),
  ],
  nd2q3b: () => {
    const L = limOf('nd2q3b');
    return [
      line(`${L}${rateOf('nd2q3b')}=${L}(${goalOf('nd2q3b')})`),
      line(limitValue('nd2q3b')),
      pick('k_flat'),
      SEEN,
    ];
  },
  nd2q4a: () => [
    pick('k_const'),
    line(nodeOf('nd2q4a', 'c_inner', 'inner_d').expr!.ref),
    line(`(1/3)*2(x-4)=${nodeOf('nd2q4a', 'c_derive', 'deriv').expr!.ref}`),
  ],
  nd2q4b1: () => {
    const e = nodeOf('nd2q4b1', 'c_solve', 'equiv').relation!;
    if (e.kind !== 'equiv') {
      throw new Error('not a chain of equivalences');
    }
    return [
      pick('k_slope'),
      line(`${e.start}${IFF}x-4=-3/2${IFF}${e.goals[0]!}`),
      pick('k_F'),
    ];
  },
  nd2q4b2: () => [
    line(`(2/3)(5/2-4)=${slopeOf('nd2q4b2')}`),
    line(`(1/3)(5/2-4)^2=${valueOf('nd2q4b2')}`),
    line(
      `${slopeOf('nd2q4b2')}(x-5/2)+${valueOf('nd2q4b2')}=${lineOf(
        'nd2q4b2',
      )}`,
    ),
  ],
  nd2q5a: () => [
    line(`(2/3)(3-4)=${slopeOf('nd2q5a')}`),
    line(`(1/3)(3-4)^2=${valueOf('nd2q5a')}`),
    line(`${slopeOf('nd2q5a')}(x-3)+${valueOf('nd2q5a')}=${lineOf('nd2q5a')}`),
    pick('k_approx'),
    SEEN,
  ],
  nd2q5b: () => {
    const goal = nodeOf('nd2q5b', 'c_rewrite', 'relation_rewrite').expr!
      .goals[0]!;
    return [
      line(
        `(1/3)(x-4)^2-(-(2/3)x+7/3)=(1/3)(x^2-8x+16)+(2/3)x-7/3=(1/3)(x^2-6x+9)=${goal}`,
      ),
      line(`${goal}${GE}0`),
      pick('k_above'),
    ];
  },
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  nd2q1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  nd2q2a: ['credit', 'credit', 'pick_ok'],
  nd2q2b: ['credit', 'credit', 'pick_ok', 'component_result'],
  nd2q3a: ['credit', 'credit', 'credit', 'pick_ok'],
  nd2q3b: ['credit', 'credit', 'pick_ok', 'component_result'],
  nd2q4a: ['pick_ok', 'credit', 'credit'],
  nd2q4b1: ['pick_ok', 'credit', 'pick_ok'],
  nd2q4b2: ['credit', 'credit', 'credit'],
  nd2q5a: ['credit', 'credit', 'credit', 'pick_ok', 'component_result'],
  nd2q5b: ['credit', 'credit', 'pick_ok'],
};

/** Each similar question solved alone: same structure, then the twist. */
const SIMILAR: Record<string, [string[], string[]]> = {
  nd2q1: [[`lim(x${TO}1⁺)(x+2)^2/3=3`], [`lim(x${TO}3⁺)(x-1)^2/2=2`]],
  nd2q2a: [
    [`lim(x${TO}1⁻)(g(x)-g(1))/(x-1)=lim(x${TO}1⁻)(3)`, '3'],
    [`lim(x${TO}2⁻)(h(x)-h(2))/(x-2)=lim(x${TO}2⁻)(-1/2)`, '-1/2'],
  ],
  nd2q2b: [
    [`lim(x${TO}1⁺)(g(x)-g(1))/(x-1)=lim(x${TO}1⁺)(x+1)`, '2'],
    [`lim(x${TO}2⁺)(h(x)-h(2))/(x-2)=lim(x${TO}2⁺)(x-4)/2`, '-1'],
  ],
  nd2q3a: [
    ['3', '3*1-1=2', '3(x-1)+2=3x-1'],
    ['2*1=2', '1^2+1=2', '2(x-1)+2=2x'],
  ],
  nd2q3b: [
    [`lim(x${TO}3⁻)(g(x)-g(3))/(x-3)=lim(x${TO}3⁻)(x-3)/2`, '0'],
    [`lim(x${TO}2⁻)(h(x)-h(2))/(x-2)=lim(x${TO}2⁻)(x+2)`, '4'],
  ],
  nd2q4a: [
    ['2(x-3)', '(1/2)*2(x-3)=x-3'],
    ['2(x+1)', '3*2(x+1)=6(x+1)'],
  ],
  nd2q4b1: [[`x-3=1${IFF}x=4`], [`6(x+1)=-3${IFF}x+1=-1/2${IFF}x=-3/2`]],
  nd2q4b2: [
    ['4-3=1', '(1/2)(4-3)^2=1/2', '1(x-4)+1/2=x-7/2'],
    ['6(-3/2+1)=-3', '3(-3/2+1)^2=3/4', '-3(x+3/2)+3/4=-3x-15/4'],
  ],
  nd2q5a: [
    ['5-3=2', '(1/2)(5-3)^2=2', '2(x-5)+2=2x-8'],
    ['2*1=2', '1^2=1', '2(x-1)+1=2x-1'],
  ],
  nd2q5b: [
    [
      '(1/2)(x-3)^2-(2x-8)=(1/2)(x^2-10x+25)=(1/2)(x-5)^2',
      `(1/2)(x-5)^2${GE}0`,
    ],
    ['x^2-(2x-1)=(x-1)^2', `(x-1)^2${GE}0`],
  ],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: string): StudentAct[] {
  const s = SIMILAR[q]!;
  return [...s[0].map(line), next(), ...s[1].map(line), next()];
}

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

const QUESTIONS = Object.keys(STEPS);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual(QUESTIONS);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]!();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]!]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = ['sim_same', 'sim_twist']
        .map(s => `${m}.${s}`)
        .filter(id => ctx.frames.has(id));
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        SIMILAR[q]![0].length + SIMILAR[q]![1].length,
      );
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );
});

describe(`${ID}: the numbers come from the engine`, () => {
  it('f(2), f(5/2), f(3), f′(3): the named values and the tangents agree', () => {
    expect(nodeOf('nd2q3a', 'c_value', 'value').value).toEqual(
      loaded().values.get('f2'),
    );
    expect(nodeOf('nd2q3a', 'c_slope', 'slope').value).toEqual(
      loaded().values.get('fp2'),
    );
    expect(nodeOf('nd2q4b2', 'c_value', 'value').value).toEqual(
      loaded().values.get('fF'),
    );
    expect(nodeOf('nd2q5a', 'c_value', 'value').value).toEqual(
      loaded().values.get('f3'),
    );
    expect(nodeOf('nd2q5a', 'c_slope', 'slope').value).toEqual(
      loaded().values.get('fp3'),
    );
  });

  it("the limits are the limit engine's: continuity value, both sides at 2, the end at 4", () => {
    expect(
      ['nd2q1', 'nd2q2a', 'nd2q2b', 'nd2q3b'].map(q => limitValue(q)),
    ).toEqual([val('f2r'), val('fp2'), val('fp2'), val('fpg4')]);
    expect(
      ['nd2q2a', 'nd2q2b', 'nd2q3b'].map(
        q => nodeOf(q, 'c_limit', 'limit').limit!.needsWork,
      ),
    ).toEqual([true, true, true]);
    expect(nodeOf('nd2q1', 'c_limit', 'limit').limit!.needsWork).toBe(false);
  });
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

  it('the square forgotten, the nombre dérivé taken as f(2), the 1/3 lost', () => {
    expect(slipAt('nd2q1', 1, `${limOf('nd2q1')}(1/3)(x-4)^2=-2/3`)).toEqual(
      named('nd2_square_forgotten'),
    );
    expect(slipAt('nd2q2a', 1, val('f2'))).toEqual(named('nd2_rate_is_value'));
    expect(slipAt('nd2q2b', 1, '-4')).toEqual(named('nd2_factor_dropped'));
  });

  it('the tangent with −f(a); f′ with the 1/3 lost or 2x for the square', () => {
    expect(
      slipAt(
        'nd2q3a',
        2,
        `${slopeOf('nd2q3a')}(x-2)-${valueOf('nd2q3a')}=-4/3x+4/3`,
      ),
    ).toEqual(named('tangent_sign'));
    expect(slipAt('nd2q4a', 2, '2(x-4)')).toEqual(named('nd2_factor_dropped'));
    expect(slipAt('nd2q4a', 1, '2x')).toEqual(named('nd2_square_inner'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'nd2q2b', [
      ...STEPS.nd2q2b!().slice(0, 2),
      pick('k_cont'),
      pick('k_both'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['nd2q1', 0],
    ['nd2q2a', 0],
    ['nd2q2b', 2],
    ['nd2q3a', 2],
    ['nd2q3b', 1],
    ['nd2q4a', 1],
    ['nd2q4b1', 1],
    ['nd2q4b2', 0],
    ['nd2q5a', 3],
    ['nd2q5b', 0],
  ] as const)('%s: on a step after %i acts', (q, before) => {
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
