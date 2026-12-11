/**
 * 4s-derivabilite-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the two similar questions), the plan's typical slips named at once
 * (docs/exercises/4S-DERIVABILITE-EX1.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine: f′(x), f″(x), f(5/2), the
 * tangent and the rewritten differences are the graphs' own references and
 * goals; a comparison ends on its claim's sides. The steps before a result
 * are his work (a calculation). A curve after the last card is looked at
 * (a component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-derivabilite-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-derivabilite-ex1';
const entry = CATALOG.find(e => e.id === ID)!;
const LE = '≤';
const GE = '≥';

const QUESTIONS = [
  'dv1Q1a',
  'dv1Q1b',
  'dv1Q2a',
  'dv1Q2b',
  'dv1Q3a',
  'dv1Q3b1',
  'dv1Q3b2',
  'dv1Q4',
  'dv1Q5a1',
  'dv1Q5a2',
  'dv1Q5b',
  'dv1Q5c',
  'dv1Q6',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m${q}`;

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's graph, by the card its line frame is. */
function nodeOf(q: Q, card: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The claim a comparison node checks, as he writes it. */
function claimOf(q: Q, card: string, id = 'relation') {
  const c = nodeOf(q, card, id).relation!;
  if (c.kind !== 'claim') {
    throw new Error(`${q}: not a claim`);
  }
  return c;
}

/** A rewrite node's result, the engine's first goal. */
const RESULT = (q: Q, card: string, id: string): string =>
  nodeOf(q, card, id).expr!.goals[0]!;
/** A derivative node's reference: f′(x), f″(x). */
const DERIV = (q: Q): string => nodeOf(q, 'c_derive', 'deriv').expr!.ref;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  dv1Q1a: () => [
    pick('k_root'),
    line(
      `(2+sqrt(x^2-4)-2)/(x-2)=sqrt(x^2-4)/(x-2)=${RESULT('dv1Q1a', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_gt'),
  ],
  dv1Q1b: () => [
    line('lim(x→2⁺)(f(x)-2)/(x-2)=lim(x→2⁺)sqrt((x+2)/(x-2))'),
    line('lim(x→2⁺)sqrt((x+2)/(x-2))=+∞'),
    pick('k_vert'),
    SEEN,
  ],
  dv1Q2a: () => [
    pick('k_sqrt'),
    line(nodeOf('dv1Q2a', 'c_inner', 'inner_d').expr!.ref),
    line(`0+2x/(2sqrt(x^2-4))=${DERIV('dv1Q2a')}`),
  ],
  dv1Q2b: () => [pick('k_pos'), pick('k_ends'), pick('k_inc'), SEEN],
  dv1Q3a: () => [
    pick('k_conj'),
    line(
      `2+sqrt(x^2-4)-(x+2)=((x^2-4)-x^2)/(sqrt(x^2-4)+x)=${RESULT('dv1Q3a', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_all'),
  ],
  dv1Q3b1: () => [
    line('lim(x→+∞)(f(x)-(x+2))=lim(x→+∞)-4/(sqrt(x^2-4)+x)'),
    line('lim(x→+∞)-4/(sqrt(x^2-4)+x)=0'),
    pick('k_asym'),
    SEEN,
  ],
  dv1Q3b2: () => {
    const c = claimOf('dv1Q3b2', 'c_compare');
    const d = RESULT('dv1Q3b2', 'c_compare', 'relation_rewrite');
    return [
      line(`2+sqrt(x^2-4)-(x+2)=${d}`),
      line(`${d}${c.rel}${c.rhs}`),
      pick('k_below'),
    ];
  },
  dv1Q4: () => [
    line('(5/2)/sqrt(25/4-4)=5/3'),
    line(`2+sqrt(25/4-4)=${nodeOf('dv1Q4', 'c_value', 'value').expr!.ref}`),
    line(`5/3(x-5/2)+7/2=${RESULT('dv1Q4', 'c_line', 'line')}`),
  ],
  dv1Q5a1: () => [
    pick('k_quot'),
    line(
      `2x/(2sqrt(x^2-4))=${nodeOf('dv1Q5a1', 'c_inner', 'inner_d').expr!.ref}`,
    ),
    line(
      `(1*sqrt(x^2-4)-x*x/sqrt(x^2-4))/(sqrt(x^2-4))^2=((x^2-4)-x^2)/((x^2-4)sqrt(x^2-4))=${DERIV('dv1Q5a1')}`,
    ),
  ],
  dv1Q5a2: () => [pick('k_change'), pick('k_neg'), pick('k_none'), SEEN],
  dv1Q5b: () => [
    pick('k_conj'),
    line(
      `2+sqrt(x^2-4)-(5/3x-2/3)=${RESULT('dv1Q5b', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_all'),
  ],
  dv1Q5c: () => {
    const c = claimOf('dv1Q5c', 'c_compare');
    const d = RESULT('dv1Q5c', 'c_compare', 'relation_rewrite');
    return [
      line(`2+sqrt(x^2-4)-(5/3x-2/3)=${d}`),
      line(`${d}${c.rel}${c.rhs}`),
      pick('k_below'),
      SEEN,
    ];
  },
  dv1Q6: () => [pick('k_vert'), pick('k_under'), pick('k_touch'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  dv1Q1a: ['pick_ok', 'credit', 'pick_ok'],
  dv1Q1b: ['credit', 'credit', 'pick_ok', 'component_result'],
  dv1Q2a: ['pick_ok', 'credit', 'credit'],
  dv1Q2b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  dv1Q3a: ['pick_ok', 'credit', 'pick_ok'],
  dv1Q3b1: ['credit', 'credit', 'pick_ok', 'component_result'],
  dv1Q3b2: ['credit', 'credit', 'pick_ok'],
  dv1Q4: ['credit', 'credit', 'credit'],
  dv1Q5a1: ['pick_ok', 'credit', 'credit'],
  dv1Q5a2: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  dv1Q5b: ['pick_ok', 'credit', 'pick_ok'],
  dv1Q5c: ['credit', 'credit', 'pick_ok', 'component_result'],
  dv1Q6: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/** Each similar question solved alone: his calculation, ending on the graph's result. */
const SIMILAR: Record<Q, [string[], string[]] | null> = {
  dv1Q1a: [
    ['(1+sqrt(x^2-9)-1)/(x-3)=sqrt(x^2-9)/(x-3)=sqrt((x+3)/(x-3))'],
    ['(sqrt(x^2-2x)-0)/(x-2)=sqrt(x^2-2x)/(x-2)=sqrt(x/(x-2))'],
  ],
  dv1Q1b: [
    [
      'lim(x→3⁺)(g(x)-1)/(x-3)=lim(x→3⁺)sqrt((x+3)/(x-3))',
      'lim(x→3⁺)sqrt((x+3)/(x-3))=+∞',
    ],
    [
      'lim(x→2⁺)h(x)/(x-2)=lim(x→2⁺)sqrt(x/(x-2))',
      'lim(x→2⁺)sqrt(x/(x-2))=+∞',
    ],
  ],
  dv1Q2a: [
    ['2x', '0+2x/(2sqrt(x^2-9))=x/sqrt(x^2-9)'],
    ['2x-2', '(2x-2)/(2sqrt(x^2-2x))=(x-1)/sqrt(x^2-2x)'],
  ],
  dv1Q2b: null,
  dv1Q3a: [
    ['1+sqrt(x^2-9)-(x+1)=((x^2-9)-x^2)/(sqrt(x^2-9)+x)=-9/(sqrt(x^2-9)+x)'],
    ['sqrt(x^2+9)-x=((x^2+9)-x^2)/(sqrt(x^2+9)+x)=9/(sqrt(x^2+9)+x)'],
  ],
  dv1Q3b1: [
    [
      'lim(x→+∞)(g(x)-(x+1))=lim(x→+∞)-9/(sqrt(x^2-9)+x)',
      'lim(x→+∞)-9/(sqrt(x^2-9)+x)=0',
    ],
    [
      'lim(x→+∞)(h(x)-x)=lim(x→+∞)9/(sqrt(x^2+9)+x)',
      'lim(x→+∞)9/(sqrt(x^2+9)+x)=0',
    ],
  ],
  dv1Q3b2: [
    [
      '1+sqrt(x^2-9)-(x+1)=-9/(sqrt(x^2-9)+x)',
      '-9/(sqrt(x^2-9)+x)<0',
    ],
    ['sqrt(x^2+9)-x=9/(sqrt(x^2+9)+x)', '9/(sqrt(x^2+9)+x)>0'],
  ],
  dv1Q4: [
    ['5/sqrt(16)=5/4', '1+sqrt(16)=5', '5/4(x-5)+5=5/4x-5/4'],
    ['4/sqrt(25)=4/5', 'sqrt(25)=5', '4/5(x-4)+5=4/5x+9/5'],
  ],
  dv1Q5a1: [
    [
      '2x/(2sqrt(x^2-9))=x/sqrt(x^2-9)',
      '(1*sqrt(x^2-9)-x*x/sqrt(x^2-9))/(sqrt(x^2-9))^2=((x^2-9)-x^2)/((x^2-9)sqrt(x^2-9))=-9/((x^2-9)sqrt(x^2-9))',
    ],
    [
      '2x/(2sqrt(x^2+9))=x/sqrt(x^2+9)',
      '(1*sqrt(x^2+9)-x*x/sqrt(x^2+9))/(sqrt(x^2+9))^2=((x^2+9)-x^2)/((x^2+9)sqrt(x^2+9))=9/((x^2+9)sqrt(x^2+9))',
    ],
  ],
  dv1Q5a2: null,
  dv1Q5b: [
    ['1+sqrt(x^2-9)-(5/4x-5/4)=-9(x-5)^2/(4(4sqrt(x^2-9)+5x-9))'],
    ['sqrt(x^2+9)-(4/5x+9/5)=9(x-4)^2/(5(5sqrt(x^2+9)+4x+9))'],
  ],
  dv1Q5c: [
    [
      '1+sqrt(x^2-9)-(5/4x-5/4)=-9(x-5)^2/(4(4sqrt(x^2-9)+5x-9))',
      `-9(x-5)^2/(4(4sqrt(x^2-9)+5x-9))${LE}0`,
    ],
    [
      'sqrt(x^2+9)-(4/5x+9/5)=9(x-4)^2/(5(5sqrt(x^2+9)+4x+9))',
      `9(x-4)^2/(5(5sqrt(x^2+9)+4x+9))${GE}0`,
    ],
  ],
  dv1Q6: null,
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q];
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, not yet reviewed', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('f′(5/2), f(5/2) and the tangent agree with the engine', () => {
    expect(nodeOf('dv1Q4', 'c_value', 'value').expr!.ref).toBe('7/2');
    expect(RESULT('dv1Q4', 'c_line', 'line')).toBe('5/3x-2/3');
    expect(DERIV('dv1Q2a')).toBe('x/sqrt(x^2-4)');
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      // Every step of the map is done, with his own line or pick.
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      // Then the recipe and the similar questions, alone.
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(SIMILAR[q] ? 2 : 0);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      const s = SIMILAR[q];
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      // No AI on the way.
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q]![i]!);
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({
          id,
          missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)),
        }).toEqual({ id, missing: [] });
      });
    }
  });

  it("every node of a question's graph is named in the exercise's words", () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });
});

describe(`${ID}: the plan's slips are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('3.a: the minus lost in (x² − 4) − x²', () => {
    expect(slipAt('dv1Q3a', 1, '4/(sqrt(x^2-4)+x)')).toEqual(
      named('dv1_conj_sign'),
    );
  });

  it('4: x + a in the tangent, f(a) forgotten', () => {
    expect(slipAt('dv1Q4', 2, '5/3x+23/3')).toEqual(named('tangent_sign'));
    expect(slipAt('dv1Q4', 2, '5/3x+7/2')).toEqual(
      named('dv1_point_forgotten'),
    );
  });

  it('5.a: u′v − uv′ swapped in f″', () => {
    expect(slipAt('dv1Q5a1', 2, '4/((x^2-4)sqrt(x^2-4))')).toEqual(
      named('quotient_sign'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dv1Q1a', [pick('k_split'), pick('k_root')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mdv1Q1a.c_rewrite');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dv1Q1a', 1],
    ['dv1Q1b', 0],
    ['dv1Q2a', 2],
    ['dv1Q3a', 1],
    ['dv1Q3b2', 1],
    ['dv1Q4', 2],
    ['dv1Q5a1', 2],
    ['dv1Q5b', 1],
    ['dv1Q5c', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]().slice(0, before),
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
