/**
 * 3s-generalites-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-GENERALITES-EX4.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words. Question 4 is
 * «Bientôt» (an abstract function): it has no board question.
 *
 * Every expected value comes from the engine, never typed by hand: a chain
 * of equivalences starts on the graph's `start` and ends on its goals, g(−x)
 * ends on the parity node's goal, an inequality on the graph's claim and its
 * rewrite goal. The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-derivee-ex3.play.test.ts.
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

const ID = '3s-generalites-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const GE = '≥';
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = ['gn4Q1', 'gn4Q2', 'gn4Q3'] as const;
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

function nodeAt(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

const goal = (q: Q, frame: string, id: string, i = 0): string =>
  nodeAt(q, frame, id).expr!.goals[i]!;

function equivOf(q: Q, frame: string): { start: string; goals: string[] } {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return { start: r.start, goals: [...r.goals] };
}
function claimOf(q: Q, frame: string): { lhs: string; rhs: string } {
  const r = nodeAt(q, frame, 'relation').relation!;
  if (r.kind !== 'claim') {
    throw new Error(`${q}/${frame}: not a claim`);
  }
  return { lhs: r.lhs, rhs: r.rhs };
}
const chain = (q: Q, frame: string): string => {
  const e = equivOf(q, frame);
  return [e.start, ...e.goals].join(IFF);
};
/** x² + bx + c written as its square: his expanded step, then the goal. */
const squareLines = (q: Q, frame: string, work: string): string[] => {
  const c = claimOf(q, frame);
  const sq = goal(q, frame, 'relation_rewrite');
  return [`${c.lhs}=${work}=${sq}`, `${sq}${GE}${c.rhs}`];
};

const STEPS: Record<Q, () => StudentAct[]> = {
  gn4Q1: () => [pick('k_both'), line(chain('gn4Q1', 'c_solve')), pick('k_b')],
  gn4Q2: () => [
    pick('k_sym'),
    line(`((-x)^2-1)/abs(-x)=${goal('gn4Q2', 'c_rewrite', 'parity_line')}`),
    pick('k_a'),
  ],
  gn4Q3: () => [
    ...squareLines('gn4Q3', 'c_compare', 'x^2-4x+4+3').map(line),
    pick('k_b'),
  ],
};

const REASONS: Record<Q, string[]> = {
  gn4Q1: ['pick_ok', 'credit', 'pick_ok'],
  gn4Q2: ['pick_ok', 'credit', 'pick_ok'],
  gn4Q3: ['credit', 'credit', 'pick_ok'],
};

const SIMILAR: Record<Q, () => [string[], string[]]> = {
  gn4Q1: () => [[chain('gn4Q1', 'sim_same')], [chain('gn4Q1', 'sim_twist')]],
  gn4Q2: () => [
    [`((-x)^2+3)/abs(-x)=${goal('gn4Q2', 'sim_same', 'parity_line')}`],
    [`(-x)^3/abs(-x)=${goal('gn4Q2', 'sim_twist', 'parity_line')}`],
  ],
  gn4Q3: () => [
    squareLines('gn4Q3', 'sim_same', 'x^2-6x+9+2'),
    squareLines('gn4Q3', 'sim_twist', '2(x^2-2x+1)+3'),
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
  const s = SIMILAR[q]();
  return [...s[0].map(line), next(), ...s[1].map(line), next()];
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
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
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
      const s = SIMILAR[q]();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s[0].length + s[1].length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s[i]!);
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

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('2: (−x)² written −x², and the odd form for an even g', () => {
    expect(slipAt('gn4Q2', 1, '(-x^2-1)/abs(x)')).toEqual(
      named('gn4_square_sign'),
    );
    expect(slipAt('gn4Q2', 1, '-(x^2-1)/abs(x)')).toEqual(
      named('odd_for_even'),
    );
  });

  it('3: the sign inside the square, the extra number not removed', () => {
    // Written alone: a chain from the printed side gets only a line_note.
    expect(slipAt('gn4Q3', 0, '(x+2)^2+3')).toEqual(named('gn4_vertex_sign'));
    expect(slipAt('gn4Q3', 0, '(x-2)^2+7')).toEqual(
      named('gn4_completion_constant'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'gn4Q1', [pick('k_root_only'), pick('k_both')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mgn4Q1.c_solve');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['gn4Q1', 0],
    ['gn4Q1', 1],
    ['gn4Q2', 1],
    ['gn4Q2', 2],
    ['gn4Q3', 0],
    ['gn4Q3', 2],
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
