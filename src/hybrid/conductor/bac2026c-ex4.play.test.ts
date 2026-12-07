/**
 * bac2026c-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * similar questions), a few typical wrong lines named, and every node of a
 * question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit's
 * value and rewritten form are the graph's (checked by the limit engine when
 * it is built, read back with `limitReveal`), the rewritten forms and f′(x)
 * are the expression nodes' goals (checked when the graph is built). The
 * other parts of a line are his work (the steps of a calculation), ending on
 * the graph's goal.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2026p-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { passTour } from '../tour/passTour';
import { roadView } from '../tour/tour';
import {
  act,
  applyFallback,
  startQuestion,
  type QuestionCtx,
} from './conductor';
import { ctxFor, line, order, pick, playOn } from './playKit';
import type { ActOut } from './types';

const ID = 'bac2026c-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b26c4_1a1',
  'b26c4_1a2',
  'b26c4_1b',
  'b26c4_2a',
  'b26c4_2b',
  'b26c4_3a',
  'b26c4_3b',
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

function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The rewriting alone, for the rewrite card. */
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
/** The engine's limit value as he writes it. */
const limitValue = (q: Q): string => {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
};
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;

/** He looks at the plot of f (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b26c4_1a1: () => [
    pick('k_lnq'),
    line(
      `ln(x+1)-ln(x)-1/x=${goalOf(
        'b26c4_1a1',
        'c_rewrite',
        'rewrite_line',
      )}=ln(1+1/x)-1/x`,
    ),
    pick('k_all'),
  ],
  b26c4_1a2: () => [
    line(rewriteLine('b26c4_1a2')),
    line(limitValue('b26c4_1a2')),
    pick('k_hor'),
  ],
  b26c4_1b: () => [
    line(rewriteLine('b26c4_1b')),
    line(limitValue('b26c4_1b')),
    pick('k_vert'),
  ],
  b26c4_2a: () => [
    pick('k_rules'),
    line(nodeOf('b26c4_2a', 'c_inner', 'inner_d').expr!.goals[0]!),
    // The sum derived, then one denominator, every product expanded.
    line(
      `${goalOf(
        'b26c4_2a',
        'c_derive',
        'deriv',
      )}=(x^2-x^2-x+x+1)/(x^2(x+1))=1/(x^2(x+1))`,
    ),
  ],
  b26c4_2b: () => [pick('k_pos'), pick('k_ends'), pick('k_inc')],
  b26c4_3a: () => {
    const form = goalOf('b26c4_3a', 'c_rewrite', 'relation_rewrite');
    return [
      line(`ln(x+1)-ln(x)-1/x+1/x=ln((x+1)/x)=${form}`),
      line(`${form}>0`),
      pick('k_above'),
    ];
  },
  // The plot of f comes after the last card: he looks, then goes on.
  b26c4_3b: () => [pick('k_two'), pick('k_pos'), pick('k_curve'), SEEN],
};

const REASONS: Record<Q, string[]> = {
  b26c4_1a1: ['pick_ok', 'credit', 'pick_ok'],
  b26c4_1a2: ['credit', 'credit', 'pick_ok'],
  b26c4_1b: ['credit', 'credit', 'pick_ok'],
  b26c4_2a: ['pick_ok', 'credit', 'credit'],
  b26c4_2b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b26c4_3a: ['credit', 'credit', 'pick_ok'],
  b26c4_3b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions whose lines are his work (rewritings, derivatives). */
const SIMILAR_LINES: Record<string, string[]> = {
  'mb26c4_1a1.sim_same': ['ln(x+2)-ln(x)+1/x=ln((x+2)/x)+1/x=ln(1+2/x)+1/x'],
  'mb26c4_1a1.sim_twist': ['ln(2x+1)-ln(x)-2/x=ln((2x+1)/x)-2/x=ln(2+1/x)-2/x'],
  'mb26c4_2a.sim_same': [
    '1/(x+2)',
    '1/(x+2)-1/x+2/x^2=(x^2-x^2-2x+2x+4)/(x^2(x+2))=4/(x^2(x+2))',
  ],
  'mb26c4_2a.sim_twist': [
    '1/(x+1)',
    '1/(x+1)-1/x-1/x^2=(x^2-x^2-x-x-1)/(x^2(x+1))=-(2x+1)/(x^2(x+1))',
  ],
  'mb26c4_3a.sim_same': [
    'ln(x+2)-ln(x)-2/x+2/x=ln((x+2)/x)=ln(1+2/x)',
    'ln(1+2/x)>0',
  ],
  'mb26c4_3a.sim_twist': ['ln(x)-ln(x+1)+1/x-1/x=ln(x/(x+1))', 'ln(x/(x+1))<0'],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit && n.limit.stage === 'value' ? [limitReveal(n.limit)] : [],
  );
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  // He looked at the plot of f: no AI call.
  'component_result',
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
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(q === 'b26c4_2b' || q === 'b26c4_3b' ? 0 : 2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((id): StudentAct[] => [
          ...similarLines(ctx, id).map(line),
          { kind: 'continue' },
        ]),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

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
        expect({
          id,
          missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)),
        }).toEqual({ id, missing: [] });
      }
    }
  });

  it("every node of a question's graph is named in the exercise's words", () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const plan = ctx.frames.get(`${methodOf(q)}.plan`)!;
      const graph = plan.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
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

  it('1.a: ln a − ln b taken as ln(a − b), (x + 1)/x read as 1 + x', () => {
    expect(slipAt('b26c4_1a1', 1, 'ln(x+1-x)-1/x')).toEqual(
      named('b26c4_ln_of_difference'),
    );
    expect(slipAt('b26c4_1a1', 1, 'ln(1+x)-1/x')).toEqual(
      named('b26c4_fraction_split'),
    );
  });

  it('1.a: ln 1 taken as 1 (limit 1)', () => {
    expect(slipAt('b26c4_1a2', 1, '1')).toEqual(named('b26c4_ln_one_is_one'));
  });

  it('2.a: (1/x)′ without its minus', () => {
    expect(slipAt('b26c4_2a', 2, '1/(x+1)-1/x-1/x^2')).toEqual(
      named('b26c4_inverse_derivative_sign'),
    );
  });

  it('3.a: −g(x) written −1/x', () => {
    expect(slipAt('b26c4_3a', 0, 'ln(1+1/x)-2/x')).toEqual(
      named('b26c4_minus_g_sign'),
    );
  });
});
