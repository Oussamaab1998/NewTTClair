/**
 * bac2023p-st-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/BAC2023P-ST-EX4.md), «ما نعرفش» on the help ladder, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine or from the help's fill lines
 * (checked to earn credit by check:exercise), never typed by hand: a limit is
 * its node's confirmed line, a derivative, a top value, an integral are their
 * node's goal. The other pieces of a line (h′(x) = …, F(e) − F(1)) are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: the bac2022p-sc-ex4 and
 * 4sab-int-5 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import HELP from '../../content/help/bac2023p-st-ex4.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2023p-st-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b23st4A1a',
  'b23st4A1b',
  'b23st4A2a',
  'b23st4A2b',
  'b23st4A2c',
  'b23st4B1a',
  'b23st4B1b1',
  'b23st4B1b2',
  'b23st4B1c',
  'b23st4B2a',
  'b23st4B2b',
  'b23st4B3',
  'b23st4B4',
  'b23st4B5a',
  'b23st4B5b',
  'b23st4B5c1',
  'b23st4B5c2',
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

const nodesAt = (q: Q, frame: string): GraphNode[] =>
  graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes;

/** A node of a frame's graph (a step's frame or a similar question). */
function nodeAt(q: Q, frame: string, id: string): GraphNode {
  const n = nodesAt(q, frame).find(x => x.id === id);
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

const goal = (q: Q, frame: string, id: string): string =>
  nodeAt(q, frame, id).expr!.goals[0]!;
/** A value node: its expression's goal, else its exact value. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.expr?.goals[0] ?? fractionToPlain(n.value!);
};
/** Every limit node of a frame, as the line the engine confirmed, in order. */
const limLines = (q: Q, frame: string): string[] =>
  nodesAt(q, frame)
    .filter(n => n.limit)
    .map(n => limitReveal(n.limit!));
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

const OK = pick('k_ok');
const fl = (q: Q, card: string): StudentAct => line(fillLine(q, card));

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b23st4A1a: () => [OK, fl('b23st4A1a', 'c_limit'), OK],
  b23st4A1b: () => [OK, fl('b23st4A1b', 'c_limit'), OK],
  b23st4A2a: () => [
    OK,
    fl('b23st4A2a', 'c_inner'),
    fl('b23st4A2a', 'c_derive'),
  ],
  b23st4A2b: () => [OK, fl('b23st4A2b', 'c_top'), OK, OK],
  b23st4A2c: () => [OK, fl('b23st4A2c', 'c_compare'), OK],
  b23st4B1a: () => [OK, fl('b23st4B1a', 'c_limit'), OK],
  b23st4B1b1: () => [OK, fl('b23st4B1b1', 'c_limit'), OK],
  b23st4B1b2: () => [
    fl('b23st4B1b2', 'c_rewrite'),
    fl('b23st4B1b2', 'c_limit'),
    OK,
  ],
  b23st4B1c: () => [OK, fl('b23st4B1c', 'c_solve'), OK],
  b23st4B2a: () => [
    OK,
    fl('b23st4B2a', 'c_inner'),
    fl('b23st4B2a', 'c_derive'),
  ],
  b23st4B2b: () => [OK, OK, OK],
  b23st4B3: () => [
    OK,
    fl('b23st4B3', 'c_start'),
    fl('b23st4B3', 'c_end'),
    OK,
    OK,
  ],
  b23st4B4: () => [OK, fl('b23st4B4', 'c_point'), OK, OK],
  b23st4B5a: () => [
    OK,
    fl('b23st4B5a', 'c_inner'),
    fl('b23st4B5a', 'c_derive'),
  ],
  b23st4B5b: () => [
    fl('b23st4B5b', 'c_region'),
    OK,
    fl('b23st4B5b', 'c_value'),
    OK,
  ],
  b23st4B5c1: () => [
    OK,
    fl('b23st4B5c1', 'c_tri'),
    fl('b23st4B5c1', 'c_S'),
    OK,
  ],
  b23st4B5c2: () => [OK, fl('b23st4B5c2', 'c_calc'), OK],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const P = 'pick_ok';
const C = 'credit';
const REASONS: Record<Q, string[]> = {
  b23st4A1a: [P, C, P],
  b23st4A1b: [P, C, P],
  b23st4A2a: [P, C, C],
  b23st4A2b: [P, C, P, P],
  b23st4A2c: [P, C, P],
  b23st4B1a: [P, C, P],
  b23st4B1b1: [P, C, P],
  b23st4B1b2: [C, C, P],
  b23st4B1c: [P, C, P],
  b23st4B2a: [P, C, C],
  b23st4B2b: [P, P, P],
  b23st4B3: [P, C, C, P, P],
  b23st4B4: [P, C, P, P],
  b23st4B5a: [P, C, C],
  b23st4B5b: [C, P, C, P],
  b23st4B5c1: [P, C, C, P],
  b23st4B5c2: [P, C, P],
};

const sims =
  (f: (s: string) => string[]): (() => [string[], string[]]) =>
  () =>
    [f('sim_same'), f('sim_twist')];

/**
 * Each similar question solved alone, his lines: every result is the similar
 * graph's own. B2b (a monotone table, picks only) and B5c1 (regions: the
 * board cannot review a region in a similar question) have none.
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  b23st4A1a: sims(s => limLines('b23st4A1a', s)),
  b23st4A1b: sims(s => limLines('b23st4A1b', s)),
  b23st4A2a: () => [
    [
      goal('b23st4A2a', 'sim_same', 'inner_d'),
      `u'(x)=2x-2/x=${goal('b23st4A2a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('b23st4A2a', 'sim_twist', 'inner_d'),
      `h'(x)=4x-1/x=${goal('b23st4A2a', 'sim_twist', 'deriv')}`,
    ],
  ],
  b23st4A2b: () => [
    [`u(1)=${valueOf('b23st4A2b', 'sim_same', 'top')}`],
    [`h(1/2)=${valueOf('b23st4A2b', 'sim_twist', 'top')}`],
  ],
  b23st4A2c: () => [['x^2+3-2ln(x)>=4>0'], ['2x^2-ln(x)>=1/2+ln(2)>0']],
  b23st4B1a: sims(s => limLines('b23st4B1a', s)),
  b23st4B1b1: sims(s => limLines('b23st4B1b1', s)),
  b23st4B1b2: sims(s => limLines('b23st4B1b2', s)),
  b23st4B1c: sims(s => [equivLine('b23st4B1c', s)]),
  b23st4B2a: () => [
    [
      goal('b23st4B2a', 'sim_same', 'inner_d'),
      `h'(x)=1-2/x^2+(1-ln(x))/x^2=${goal('b23st4B2a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('b23st4B2a', 'sim_twist', 'inner_d'),
      `u'(x)=1+(1-ln(x))/x^2=${goal('b23st4B2a', 'sim_twist', 'deriv')}`,
    ],
  ],
  b23st4B3: sims(s => limLines('b23st4B3', s)),
  b23st4B4: sims(s => [valueOf('b23st4B4', s, 'point')]),
  b23st4B5a: () => [
    [
      goal('b23st4B5a', 'sim_same', 'inner_d'),
      `H'(x)=x+1/x+ln(x)/x=${goal('b23st4B5a', 'sim_same', 'deriv')}`,
    ],
    [
      goal('b23st4B5a', 'sim_twist', 'inner_d'),
      `G'(x)=ln(x)+1-1=${goal('b23st4B5a', 'sim_twist', 'deriv')}`,
    ],
  ],
  b23st4B5b: sims(s => [`F(e)-F(1)=${valueOf('b23st4B5b', s, 'value')}`]),
  b23st4B5c2: () => [['e^2-2((e^2-1)/2)=1'], ['e^2/2-1']],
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
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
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
      const sims_ = similarsOf(ctx, q);
      expect(sims_).toHaveLength(SIMILAR[q] ? 2 : 0);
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
        sims_.length,
      );
      const s = SIMILAR[q]?.();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    const missing: Record<string, string[]> = {};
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
        const left = a.graph.nodes.map(n => n.id).filter(n => !credited.has(n));
        if (left.length > 0) {
          missing[id] = left;
        }
      });
    }
    expect(missing).toEqual({});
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

  it('5.b and 5.c: the regions are chosen on the AreaUnderCurve screen', () => {
    expect(fillLine('b23st4B5b', 'c_region')).toBe('haut=C; bas=axe; x=1..e');
    const r = playOn(ID, 'b23st4B5b', [line('haut=D; bas=axe; x=1..e')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mb23st4B5b.c_region');
  });
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('A2b: the sign of ln(√2/2) lost in the minimum', () => {
    expect(slipAt('b23st4A2b', 1, 'g(√2/2)=5/2-ln(2)/2')).toEqual(
      named('b23st4_ln_half_sign'),
    );
  });

  it('B2a: the quotient rule upside down for ln x/x', () => {
    expect(slipAt('b23st4B2a', 1, '(ln(x)-1)/x^2')).toEqual(
      named('b23st4_lnx_over_x'),
    );
  });

  it('B5a: the chain rule forgotten on (ln x)²/2', () => {
    expect(slipAt('b23st4B5a', 1, '1/x^2')).toEqual(
      named('b23st4_lnsq_derivative'),
    );
  });

  it('B5b: the bounds swapped', () => {
    expect(slipAt('b23st4B5b', 2, 'F(1)-F(e)=1-e^2/2')).toEqual(
      named('b23st4_bounds_swapped'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'b23st4B5c1', [pick('k_one'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mb23st4B5c1.c_tri');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['b23st4A1a', 1],
    ['b23st4A2b', 1],
    ['b23st4B1b2', 0],
    ['b23st4B3', 2],
    ['b23st4B4', 1],
    ['b23st4B5b', 0],
    ['b23st4B5b', 2],
    ['b23st4B5c1', 1],
    ['b23st4B5c2', 1],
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
