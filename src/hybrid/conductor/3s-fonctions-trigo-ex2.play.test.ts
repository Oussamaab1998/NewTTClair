/**
 * 3s-fonctions-trigo-ex2 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named, «ما نعرفش» to the third level.
 *
 * Every expected value comes from the engine, never typed by hand: a trig
 * line (the families, the set S on the interval) is the engine's own
 * `trigReveal` of its node, so 2.c and 3.a play the whole `trig_solve`
 * through. The other lines are his work (the steps of a calculation) and end
 * on the value the template checked when the graph was built.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { trigReveal } from '../../method/trigLine';
import { passTour } from '../tour/passTour';
import { roadView } from '../tour/tour';
import { act, applyFallback, startQuestion, type QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { ActOut } from './types';

const ID = '3s-fonctions-trigo-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = ['tf2Q1a', 'tf2Q1b', 'tf2Q2a', 'tf2Q2b', 'tf2Q2c', 'tf2Q3a', 'tf2Q3b', 'tf2Q4'] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** He has looked at the curve the board shows after a card (its extras frame). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** The trig nodes of a graph, in order: the engine's own line for each. */
const trigLines = (g: Graph): string[] =>
  g.nodes.filter((n): n is GraphNode & { trig: NonNullable<GraphNode['trig']> } => !!n.trig).map(n => trigReveal(n.trig));

/** The trig lines of a question's own graph (read from its first line card). */
const FIRST_LINE: Partial<Record<Q, string>> = { tf2Q2c: 'c_interval', tf2Q3a: 'c_solve' };
const trigOf = (q: Q): string[] => trigLines(graphAt(ctxFor(ID, q), `${methodOf(q)}.${FIRST_LINE[q]!}`));

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  tf2Q1a: () => [
    pick('k_period'),
    line('2cos(2(x+π)+π/3)+1=2cos(2x+π/3+2π)+1=2cos(2x+π/3)+1'),
    pick('k_pi'),
  ],
  tf2Q1b: () => [
    pick('k_sym'),
    line('2cos(2(2π/3-x)+π/3)+1=2cos(5π/3-2x)+1=2cos(2x+π/3)+1'),
    pick('k_axis'),
  ],
  tf2Q2a: () => [pick('k_chain'), line('2'), line('2*(-2sin(2x+π/3))=-4sin(2x+π/3)')],
  tf2Q2b: () => [
    pick('k_sign'),
    line('2cos(2π/3+π/3)+1=-1'),
    line('2cos(5π/3+π/3)+1=3'),
    pick('k_ends'),
    pick('k_table'),
  ],
  // f'(x) = 0 on [0, π]: his set S, the engine's.
  tf2Q2c: () => [pick('k_ok'), ...trigOf('tf2Q2c').map(line), pick('k_ok')],
  // The families in ℝ, then the set S on [0, π]: both the engine's lines.
  tf2Q3a: () => [pick('k_ok'), ...trigOf('tf2Q3a').map(line), pick('k_ok')],
  tf2Q3b: () => [pick('k_ok'), line('2cos(2*π/4+π/3)+1=1-sqrt(3)'), pick('k_ok')],
  tf2Q4: () => [pick('k_pts'), pick('k_axis'), pick('k_pi'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  tf2Q1a: ['pick_ok', 'credit', 'pick_ok'],
  tf2Q1b: ['pick_ok', 'credit', 'pick_ok'],
  tf2Q2a: ['pick_ok', 'credit', 'credit'],
  tf2Q2b: ['pick_ok', 'credit', 'credit', 'pick_ok', 'pick_ok'],
  tf2Q2c: ['pick_ok', 'credit', 'pick_ok'],
  tf2Q3a: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  tf2Q3b: ['pick_ok', 'credit', 'pick_ok'],
  tf2Q4: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: his lines; the trig ones are the engine's. */
const SIMILAR_LINES: Record<string, string[]> = {
  'mtf2Q1a.sim_same': ['3cos(4(x+π/2)-π/4)+2=3cos(4x-π/4+2π)+2=3cos(4x-π/4)+2'],
  'mtf2Q1a.sim_twist': ['cos(3(x+2π/3))-1=cos(3x+2π)-1=cos(3x)-1'],
  'mtf2Q1b.sim_same': ['2cos(2(π/3-x)-π/3)+1=2cos(π/3-2x)+1=2cos(2x-π/3)+1'],
  'mtf2Q1b.sim_twist': ['3cos((π/2-x)-π/4)-2=3cos(π/4-x)-2=3cos(x-π/4)-2'],
  'mtf2Q2a.sim_same': ['4', '3*(-4sin(4x+π/6))=-12sin(4x+π/6)'],
  'mtf2Q2a.sim_twist': ['2', '4*2cos(2x+π/6)=8cos(2x+π/6)'],
  'mtf2Q2b.sim_same': ['2cos(2*π/12-π/6)-1=1', '2cos(2*7π/12-π/6)-1=-3'],
  'mtf2Q2b.sim_twist': ['3cos(-π/4+π/4)=3', '3cos(3π/4+π/4)=-3'],
  'mtf2Q3b.sim_same': ['2cos(2*π/2-π/6)-1=-sqrt(3)-1'],
  'mtf2Q3b.sim_twist': ['2sin(3π/2)+1=-1'],
  'mtf2Q4.sim_same': ['2cos(2*3π/4+π/2)+1=3'],
  'mtf2Q4.sim_twist': ['3sin(π/2)+1=4'],
};

const similarLines = (ctx: QuestionCtx, frameId: string): string[] =>
  SIMILAR_LINES[frameId] ?? trigLines(graphAt(ctx, frameId));

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist'].map(s => `${methodOf(q)}.${s}`).filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('2.c and 3.a: the engine solves them as the plan says', () => {
    expect(trigOf('tf2Q2c')).toEqual(['S={π/3;5π/6}']);
    expect(trigOf('tf2Q3a')).toHaveLength(2);
    expect(trigOf('tf2Q3a')[1]).toBe('S={π/6;π/2}');
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const m = methodOf(q);
    const steps = STEPS[q]();
    const toRecipe = playOn(ID, q, steps);
    expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]]);
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));
    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(2);
    const all = playOn(ID, q, [
      ...steps,
      recipeAct(ctx, q),
      ...sims.flatMap((id): StudentAct[] => [...similarLines(ctx, id).map(line), { kind: 'continue' }]),
    ]);
    expect(all.state.done).toBe(true);
    expect(all.at).toBeNull();
    const tail = all.reasons.slice(toRecipe.reasons.length);
    expect(tail[0]).toBe('recipe');
    expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
    expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
  });

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const id of similarsOf(ctx, q)) {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, similarLines(ctx, id));
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({ id, missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)) }).toEqual({
          id,
          missing: [],
        });
      }
    }
  });
});

/** His acts on a question, everything before them right: the board's last answer. */
function playOut(q: Q, acts: StudentAct[]): { out: ActOut; slip?: string } {
  const ctx = ctxFor(ID, q);
  let s = startQuestion(ctx);
  let out: ActOut | null = null;
  for (const a of [...passTour(ctx), ...acts]) {
    const r = act(ctx, s, a);
    s = applyFallback(r.state, r.out);
    out = r.out;
  }
  const match = s.session.lines.at(-1)?.match as { slip?: string } | undefined;
  return { out: out!, ...(match?.slip !== undefined && { slip: match.slip }) };
}

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOut(q, [...STEPS[q]().slice(0, before), line(raw)]);
    return { reason: r.out.reason, slip: r.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: π added to x but shifted only once', () => {
    expect(slipAt('tf2Q1a', 1, '2cos(2x+π+π/3)+1')).toEqual(named('period_shift_once'));
  });

  it("2.a: the factor u' forgotten, the + 1 kept", () => {
    expect(slipAt('tf2Q2a', 2, '-2sin(2x+π/3)')).toEqual(named('chain_factor_missing'));
    expect(slipAt('tf2Q2a', 2, '-4sin(2x+π/3)+1')).toEqual(named('tf2_constant_kept'));
  });

  it('2.b: the + 1 lost at the top value', () => {
    expect(slipAt('tf2Q2b', 1, '-2')).toEqual(named('tf2_plus_one_lost'));
  });

  it('2.c and 3.a: a point of the interval missed, a family missed', () => {
    expect(slipAt('tf2Q2c', 1, 'S={π/3}')).toEqual(named('trig_points_interval'));
    expect(slipAt('tf2Q3a', 1, 'x=π/6+kπ')).toEqual(named('trig_family_missing'));
  });

  it('3.b: the sign of cos(5π/6) lost', () => {
    expect(slipAt('tf2Q3b', 1, '1+sqrt(3)')).toEqual(named('tf2_cos_5pi6_sign'));
  });

  it('a wrong card is answered with its trap', () => {
    const r = playOut('tf2Q3a', [pick('k_plus')]);
    expect(r.out.reason).not.toBe('pick_ok');
    expect(r.out.reply).toContainEqual(expect.objectContaining({ kind: 'feedback', tone: 'warning' }));
  });
});

describe(`${ID}: «ما نعرفش» to the third level, then the solution`, () => {
  it.each([
    ['tf2Q1a', 1],
    ['tf2Q2b', 2],
    ['tf2Q2c', 1],
    ['tf2Q3a', 1],
    ['tf2Q3a', 2],
    ['tf2Q3b', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), dontKnow, dontKnow, dontKnow, dontKnow]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
