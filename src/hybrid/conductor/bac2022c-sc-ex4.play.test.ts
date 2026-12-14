/**
 * bac2022c-sc-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named at once
 * (docs/exercises/BAC2022C-SC-EX4.md), and «ما نعرفش».
 *
 * Every result comes from the engine, never typed by hand: a line on the
 * question is the help's own fill line (its blank filled with the fill's
 * answer, checked as credited at stage 3); a similar line ends on its node's
 * goal, is the limit line the limit engine confirmed (`limitReveal`) or the
 * equivalence chain of its node. The other pieces of a line (the values at 1,
 * the signs at the bounds of an encadrement) are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2022p-sc-ex4 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import HELP from '../../content/help/bac2022c-sc-ex4.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2022c-sc-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b22cse4Q1a',
  'b22cse4Q1b',
  'b22cse4Q1c',
  'b22cse4Q2a',
  'b22cse4Q2b',
  'b22cse4Q2c',
  'b22cse4Q3',
  'b22cse4Q4a',
  'b22cse4Q4b',
  'b22cse4Q4c',
  'b22cse4Q5a',
  'b22cse4Q5b',
  'b22cse4Q6a',
  'b22cse4Q6b',
  'b22cse4Q7a',
  'b22cse4Q7b',
  'b22cse4Q7c',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a frame's graph (a step's frame or a similar question). */
function nodeAt(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

const goal = (q: Q, frame: string, id: string): string =>
  nodeAt(q, frame, id).expr!.goals[0]!;
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** The chain of an equivalence node: start ⇔ goal ⇔ … */
function equivLine(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation as {
    start?: string;
    goals?: string[];
  };
  if (!r?.start || !r.goals) {
    throw new Error(`${q}/${frame}: no equivalence`);
  }
  return [r.start, ...r.goals].join('⇔');
}

interface Fill {
  template: string;
  answer: string[];
}
type Ladders = Record<string, Record<string, { method: { fill?: Fill } }>>;
/** The help's fill line of a card, its blank filled with the fill's answer. */
function fillLine(q: Q, card: string): string {
  const f = (HELP.ladders as unknown as Ladders)[q]?.[`${methodOf(q)}.${card}`]
    ?.method.fill;
  if (!f) {
    throw new Error(`${q}/${card}: no fill line in the help`);
  }
  let i = 0;
  return f.template.replace(/\{\}/g, () => f.answer[i++]!);
}
const fl = (q: Q, card: string): StudentAct => line(fillLine(q, card));

const OK = pick('k_ok');

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b22cse4Q1a: () => [OK, fl('b22cse4Q1a', 'c_limit'), OK],
  b22cse4Q1b: () => [
    fl('b22cse4Q1b', 'c_rewrite'),
    fl('b22cse4Q1b', 'c_limit'),
    OK,
  ],
  b22cse4Q1c: () => [
    fl('b22cse4Q1c', 'c_rewrite'),
    fl('b22cse4Q1c', 'c_limit'),
    OK,
  ],
  b22cse4Q2a: () => [
    OK,
    fl('b22cse4Q2a', 'c_inner'),
    fl('b22cse4Q2a', 'c_derive'),
  ],
  b22cse4Q2b: () => [OK, fl('b22cse4Q2b', 'c_compare'), OK],
  b22cse4Q2c: () => [OK, fl('b22cse4Q2c', 'c_top'), OK, OK],
  b22cse4Q3: () => [
    fl('b22cse4Q3', 'c_slope'),
    fl('b22cse4Q3', 'c_value'),
    fl('b22cse4Q3', 'c_line'),
  ],
  b22cse4Q4a: () => [OK, fl('b22cse4Q4a', 'c_top'), OK],
  b22cse4Q4b: () => [OK, fl('b22cse4Q4b', 'c_point'), OK],
  b22cse4Q4c: () => [
    OK,
    fl('b22cse4Q4c', 'c_signs'),
    fl('b22cse4Q4c', 'c_frame'),
    OK,
  ],
  b22cse4Q5a: () => [OK, fl('b22cse4Q5a', 'c_solve'), OK],
  b22cse4Q5b: () => [OK, OK, fl('b22cse4Q5b', 'c_top')],
  b22cse4Q6a: () => [
    OK,
    fl('b22cse4Q6a', 'c_start'),
    fl('b22cse4Q6a', 'c_end'),
    OK,
    OK,
  ],
  b22cse4Q6b: () => [OK, fl('b22cse4Q6b', 'c_point'), OK],
  b22cse4Q7a: () => [
    OK,
    fl('b22cse4Q7a', 'c_du'),
    fl('b22cse4Q7a', 'c_v'),
    fl('b22cse4Q7a', 'c_boundary'),
    fl('b22cse4Q7a', 'c_rest'),
    fl('b22cse4Q7a', 'c_result'),
    OK,
  ],
  b22cse4Q7b: () => [
    OK,
    fl('b22cse4Q7b', 'c_inner'),
    fl('b22cse4Q7b', 'c_derive'),
  ],
  b22cse4Q7c: () => [
    fl('b22cse4Q7c', 'c_region'),
    OK,
    fl('b22cse4Q7c', 'c_value'),
    OK,
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const P = 'pick_ok';
const C = 'credit';
const REASONS: Record<Q, string[]> = {
  b22cse4Q1a: [P, C, P],
  b22cse4Q1b: [C, C, P],
  b22cse4Q1c: [C, C, P],
  b22cse4Q2a: [P, C, C],
  b22cse4Q2b: [P, C, P],
  b22cse4Q2c: [P, C, P, P],
  b22cse4Q3: [C, C, C],
  b22cse4Q4a: [P, C, P],
  b22cse4Q4b: [P, C, P],
  b22cse4Q4c: [P, C, C, P],
  b22cse4Q5a: [P, C, P],
  b22cse4Q5b: [P, P, C],
  b22cse4Q6a: [P, C, C, P, P],
  b22cse4Q6b: [P, C, P],
  b22cse4Q7a: [P, C, C, C, C, C, P],
  b22cse4Q7b: [P, C, C],
  b22cse4Q7c: [C, P, C, P],
};

const lim2 = (q: Q, s: string): string[] => [
  limitLine(q, s, 'limit_form'),
  limitLine(q, s),
];
/** int_parts: u′, v, the crochet, the integral of u′v, the result, on [1, e]. */
const parts = (q: Q, s: string, name: string): string[] => [
  `u'(x)=${goal(q, s, 'du')}`,
  `v(x)=${goal(q, s, 'v')}`,
  `u(e)v(e)-u(1)v(1)=${goal(q, s, 'boundary')}`,
  `G(e)-G(1)=${goal(q, s, 'rest')}`,
  `${name}=${goal(q, s, 'result')}`,
];

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, limit line, equivalence).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  b22cse4Q1a: () => [
    [limitLine('b22cse4Q1a', 'sim_same')],
    [limitLine('b22cse4Q1a', 'sim_twist')],
  ],
  b22cse4Q1b: () => [
    lim2('b22cse4Q1b', 'sim_same'),
    lim2('b22cse4Q1b', 'sim_twist'),
  ],
  b22cse4Q1c: () => [
    lim2('b22cse4Q1c', 'sim_same'),
    lim2('b22cse4Q1c', 'sim_twist'),
  ],
  b22cse4Q2a: () => [
    [
      goal('b22cse4Q2a', 'sim_same', 'inner_d'),
      `g'(x)=2ln(x)+2-2ln(x)/x=${goal('b22cse4Q2a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('b22cse4Q2a', 'sim_twist', 'inner_d'),
      `h'(x)=ln(x)+1+ln(x)/x=${goal('b22cse4Q2a', 'sim_twist', 'deriv')}`,
    ],
  ],
  b22cse4Q2b: () => [['(1-x)ln(x)<=0'], ['(x-2)ln(x-1)>=0']],
  b22cse4Q2c: () => [['2*1*ln(1)-ln(1)^2=0'], ['1*ln(1)-1/2*ln(1)^2+1=1']],
  b22cse4Q3: () => [
    [
      '2+2(1-1)ln(1)/1=2',
      '2*1*ln(1)-ln(1)^2=0',
      `2*(x-1)+0=${goal('b22cse4Q3', 'sim_same', 'line')}`,
    ],
    [
      '3+(1-1)ln(1)/1=3',
      '1*ln(1)-1/2*ln(1)^2+2*1=2',
      `3*(x-1)+2=${goal('b22cse4Q3', 'sim_twist', 'line')}`,
    ],
  ],
  b22cse4Q4a: () => [
    ['2*1*ln(1)-ln(1)^2-2*1+2=0'],
    ['1*ln(1)-1/2*ln(1)^2-1+3=2'],
  ],
  b22cse4Q4b: () => [['2*1*ln(1)-ln(1)^2=0'], ['1*ln(1)-1/2*ln(1)^2+1=1']],
  b22cse4Q4c: () => [
    ['u(4.3)<0<u(4.4)', '4.3<β<4.4'],
    ['v(1.8)<0<v(1.9)', '1.8<γ<1.9'],
  ],
  b22cse4Q5a: () => [
    [equivLine('b22cse4Q5a', 'sim_same')],
    [equivLine('b22cse4Q5a', 'sim_twist')],
  ],
  b22cse4Q5b: () => [['2*1*ln(1)-ln(1)^2=0'], ['1*ln(1)-1/2*ln(1)^2+1=1']],
  b22cse4Q6a: () => [
    [
      limitLine('b22cse4Q6a', 'sim_same', 'start'),
      limitLine('b22cse4Q6a', 'sim_same', 'end'),
    ],
    [
      limitLine('b22cse4Q6a', 'sim_twist', 'start'),
      limitLine('b22cse4Q6a', 'sim_twist', 'end'),
    ],
  ],
  b22cse4Q6b: () => [['2*1*ln(1)-ln(1)^2=0'], ['1+ln(1)=1']],
  b22cse4Q7a: () => [
    parts('b22cse4Q7a', 'sim_same', 'J'),
    parts('b22cse4Q7a', 'sim_twist', 'K'),
  ],
  b22cse4Q7b: () => [
    [
      goal('b22cse4Q7b', 'sim_same', 'inner_d'),
      `v'(x)=ln(x)+1-1=${goal('b22cse4Q7b', 'sim_same', 'deriv')}`,
    ],
    [
      goal('b22cse4Q7b', 'sim_twist', 'inner_d'),
      `h'(x)=2x*ln(x)+x-x=${goal('b22cse4Q7b', 'sim_twist', 'deriv')}`,
    ],
  ],
  b22cse4Q7c: () => [
    [`(e^2+1)/4-(e-2)=${goal('b22cse4Q7c', 'sim_same', 'value')}`],
    [`F(e)-F(1)=${goal('b22cse4Q7c', 'sim_twist', 'value')}`],
  ],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q]?.();
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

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

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips and its help', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.reviewed).toBe(false);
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
      const s = SIMILAR[q]?.();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
      expect(tail).not.toContain('similar_other');
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]?.();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s![i]!);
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
});

describe(`${ID}: wrong lines and «ما نعرفش»`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('2.a: the derivative of ln²x without the derivative of ln x', () => {
    expect(slipAt('b22cse4Q2a', 1, '2ln(x)')).toEqual(
      named('b22cse4_chain_ln2'),
    );
  });

  it('2.a: the product rule forgotten on x ln x', () => {
    expect(slipAt('b22cse4Q2a', 2, "f'(x)=1/x-ln(x)/x")).toEqual(
      named('b22cse4_product_rule'),
    );
  });

  it('7.b: the derivative of x ln²x written ln²x', () => {
    expect(slipAt('b22cse4Q7b', 1, 'ln(x)^2')).toEqual(
      named('b22cse4_u_product'),
    );
  });

  it('7.c: the half of the ln² integral added, not taken away', () => {
    expect(slipAt('b22cse4Q7c', 2, '(e^2+1)/4+1/2*(e-2)=(e^2+2e-3)/4')).toEqual(
      named('b22cse4_area_half_sign'),
    );
  });

  it('«ما نعرفش» on a line step opens the help ladder, not the answer', () => {
    const r = playOn(ID, 'b22cse4Q7a', [
      ...STEPS.b22cse4Q7a().slice(0, 1),
      dontKnow,
    ]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('mb22cse4Q7a.c_du');
  });
});
