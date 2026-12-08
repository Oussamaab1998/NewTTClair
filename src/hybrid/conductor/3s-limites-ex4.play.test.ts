/**
 * 3s-limites-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical slips named at once
 * (docs/exercises/3S-LIMITES-EX4.md), «ما نعرفش» on a first step, and every
 * node of a question's graph named in its own words. Pilot of engine pack B1
 * (a limit with a parameter m, a chain solved in m, a solution set on D).
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed when the graph was built (read
 * back with `limitReveal`), a rewrite line ends on its graph's goal, a chain
 * of equivalences starts on the graph's `start` and ends on its goals, a
 * claim line compares the graph's two sides. The steps before a goal are his
 * work (a calculation).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-asymptotes-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/3s-limites-ex4.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const ID = '3s-limites-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

const QUESTIONS = [
  'lm4Q1',
  'lm4Q2a',
  'lm4Q2b',
  'lm4Q3a',
  'lm4Q3b',
  'lm4Q3c',
  'lm4Q4a',
  'lm4Q4b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a;
}
const graphAt = (ctx: QuestionCtx, frameId: string): Graph =>
  (answerAt(ctx, frameId) as { graph: Graph }).graph;

function nodeIn(g: Graph, id: string, where: string): GraphNode {
  const n = g.nodes.find(x => x.id === id);
  if (!n) {
    throw new Error(`${where}: no node ${id}`);
  }
  return n;
}
const nodeOf = (q: Q, frame: string, id: string): GraphNode =>
  nodeIn(
    graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`),
    id,
    `${q}/${frame}`,
  );

/** A similar question's graph, as the exercise file writes it. */
function similarGraphOf(
  q: Q,
  sim: string,
): { args: Record<string, unknown> } | undefined {
  const part = (
    FILE as unknown as {
      parts: Array<{ id: string; groups: Array<{ steps: unknown[] }> }>;
    }
  ).parts.find(p => p.id === q);
  const step = part?.groups
    .flatMap(g => g.steps)
    .find(s => (s as { kind?: string }).kind === 'method') as
    | {
        similar?: Array<{
          id: string;
          graph: { args: Record<string, unknown> };
        }>;
      }
    | undefined;
  return step?.similar?.find(s => s.id === sim)?.graph;
}

/** The graph args of a question (or of one of its similar questions). */
function argsOf(q: Q, sim?: string): Record<string, unknown> {
  const ctx = ctxFor(ID, q);
  const g = sim
    ? similarGraphOf(q, sim.replace(/^sim_/, ''))
    : ctx.frames.get(`${methodOf(q)}.plan`)!.graph;
  if (!g) {
    throw new Error(`${q}/${sim ?? 'plan'}: no graph args`);
  }
  return g.args as Record<string, unknown>;
}

/** The whole limit line the engine confirmed. */
const limitLineOf = (n: GraphNode): string => limitReveal(n.limit!);
const limitLine = (q: Q, frame = 'c_limit'): string =>
  limitLineOf(nodeOf(q, frame, 'limit'));
/** The rewriting alone, for the rewrite card. */
const rewriteLine = (q: Q, frame = 'c_rewrite'): string =>
  limitLineOf(nodeOf(q, frame, 'limit_form'));

/** A claim «lhs > rhs» on ]a ; +∞[: lhs > lhs(a) = rhs (the root grows). */
function claimLine(g: Graph, from: number, where: string): string {
  const r = nodeIn(g, 'relation', where).relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${where}: not a claim`);
  }
  return `${r.lhs}>${r.lhs.replace('x', String(from))}=${r.rhs}`;
}
const fromOf = (a: Record<string, unknown>): number =>
  (a.on as { from: number }).from;

/** A rewrite from the fraction to the graph's target, through the factored form. */
function rewriteChain(a: Record<string, unknown>, factored: string): string {
  return `${a.ref as string}=${factored}=${a.target as string}`;
}

/** start ⇔ his middle lines ⇔ every goal of the chain. */
function chainOf(g: Graph, middle: string[], where: string): string {
  const r = nodeIn(g, 'equiv', where).relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${where}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
}
const chain = (q: Q, frame: string, middle: string[]): string =>
  chainOf(graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`), middle, q);

/** His acts to the recipe. */
const STEPS_RAW: Record<Q, () => StudentAct[]> = {
  lm4Q1: () => [
    pick('k_both'),
    line(
      claimLine(
        graphAt(ctxFor(ID, 'lm4Q1'), 'mlm4Q1.c_compare'),
        fromOf(argsOf('lm4Q1')),
        'lm4Q1',
      ),
    ),
    pick('k_R'),
  ],
  lm4Q2a: () => [
    pick('k_diff'),
    line(
      rewriteChain(
        argsOf('lm4Q2a'),
        nodeOf('lm4Q2a', 'c_rewrite', 'rewrite_line').expr!.goals[1]!,
      ),
    ),
    pick('k_after4'),
  ],
  lm4Q2b: () => [
    line(rewriteLine('lm4Q2b')),
    line(limitLine('lm4Q2b')),
    pick('k_point'),
  ],
  lm4Q3a: () => [pick('k_left'), line(limitLine('lm4Q3a')), pick('k_cont')],
  lm4Q3b: () => [
    pick('k_both'),
    line(chain('lm4Q3b', 'c_solve', [])),
    pick('k_3'),
  ],
  lm4Q3c: () => [pick('k_left'), line(limitLine('lm4Q3c')), pick('k_jump')],
  lm4Q4a: () => [pick('k_aff'), pick('k_root'), pick('k_3b')],
  lm4Q4b: () => [
    pick('k_none'),
    line(chain('lm4Q4b', 'c_solve', ['sqrt(x)=5'])),
    pick('k_25'),
  ],
};

const hasPlot = (q: Q): boolean =>
  ctxFor(ID, q).frames.has(`${methodOf(q)}.x_plot`);
const STEPS: Record<Q, () => StudentAct[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    () => [...STEPS_RAW[q](), ...(hasPlot(q) ? [SEEN] : [])],
  ]),
) as Record<Q, () => StudentAct[]>;

const reasonOf = (a: StudentAct): string =>
  a.kind === 'line' ? 'credit' : 'pick_ok';
const REASONS: Record<Q, string[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    [
      ...STEPS_RAW[q]().map(reasonOf),
      ...(hasPlot(q) ? ['component_result'] : []),
    ],
  ]),
) as Record<Q, string[]>;

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** His middle lines in a similar chain (the engine gives start and goals). */
const SIMILAR_MIDDLE: Record<string, string[]> = {
  'mlm4Q3b.sim_same': [],
  'mlm4Q3b.sim_twist': [],
  'mlm4Q4b.sim_same': ['sqrt(x)=3'],
  'mlm4Q4b.sim_twist': ['sqrt(x)>2'],
};
/** The factored middle of a similar rewrite. */
const SIMILAR_FACTORED: Record<string, string> = {
  'mlm4Q2a.sim_same': '(sqrt(x)-3)(sqrt(x)+3)/(sqrt(x)-3)',
  'mlm4Q2a.sim_twist': '(sqrt(x)-1)(sqrt(x)+1)/(sqrt(x)+1)',
};

/** A similar question's lines, read from its graph. */
function similarLines(ctx: QuestionCtx, q: Q, frameId: string): string[] {
  const g = graphAt(ctx, frameId);
  const sim = frameId.slice(frameId.indexOf('.') + 1);
  const middle = SIMILAR_MIDDLE[frameId];
  if (middle) {
    return [chainOf(g, middle, frameId)];
  }
  const factored = SIMILAR_FACTORED[frameId];
  if (factored) {
    return [rewriteChain(argsOf(q, sim), factored)];
  }
  if (g.nodes.some(n => n.id === 'relation')) {
    return [claimLine(g, fromOf(argsOf(q, sim)), frameId)];
  }
  return g.nodes.flatMap(n => (n.limit ? [limitLineOf(n)] : []));
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'dont_know',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, reviewed: false', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([
      ...QUESTIONS,
    ]);
    expect(
      entry.result.loaded.exercise.warmup?.start.length,
    ).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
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
      // 4.a (continuity on ℝ, three picks) has no similar question.
      expect(sims).toHaveLength(q === 'lm4Q4a' ? 0 : 2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((id): StudentAct[] => [
          ...similarLines(ctx, q, id).map(line),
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
        const r = reviewSimilar(a.graph, a.table, similarLines(ctx, q, id));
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
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['lm4Q1', 'lm4Q2b', 'lm4Q4b'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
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

  it('2.a: the conjugate kept with the wrong sign (√x − 2)', () => {
    expect(slipAt('lm4Q2a', 1, 'sqrt(x)-2')).toEqual(named('conjugate_sign'));
  });

  it('2.b: 0/0 read as the value 0', () => {
    expect(slipAt('lm4Q2b', 1, '0')).toEqual(named('fi_as_value'));
  });

  it('3.c: the right side’s limit written on the left (4)', () => {
    expect(slipAt('lm4Q3c', 1, '4')).toEqual(named('side_swapped'));
  });

  it('3.a: a limit with m, the sign of 8 lost, is not credited', () => {
    expect(limitLine('lm4Q3a').endsWith('4m-8')).toBe(true);
    expect(slipAt('lm4Q3a', 1, '4m+8').reason).not.toBe('credit');
  });

  it('4.b: a solution outside ]4 ; +∞[ in the set is refused (B1 set on D)', () => {
    const outside = chain('lm4Q4b', 'c_solve', ['sqrt(x)=5', 'x=25']).replace(
      /S=\{25\}$/,
      'S={25;3}',
    );
    expect(outside.endsWith('S={25;3}')).toBe(true);
    expect(slipAt('lm4Q4b', 1, outside).reason).not.toBe('credit');
    expect(slipAt('lm4Q4b', 1, 'S={3}').reason).not.toBe('credit');
    // The right set still finishes the step.
    expect(
      slipAt('lm4Q4b', 1, chain('lm4Q4b', 'c_solve', ['sqrt(x)=5'])).reason,
    ).toBe('credit');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'lm4Q4b', [pick('k_5'), pick('k_none')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mlm4Q4b.c_solve');
  });
});
