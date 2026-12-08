/**
 * 3s-limites-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right lines and picks to the end (trip, steps, picture,
 * recipe, similar questions), the plan's slips named at once
 * (docs/exercises/3S-LIMITES-EX3.md), «ما نعرفش», and every node of a
 * question's graph named in its own words.
 *
 * Every expected value comes from the engine: a limit line is the one the
 * limit engine confirmed when the graph was built (read back with
 * `limitReveal`), a rewrite is the graph's own goal. The slips' values are
 * the content's `knownWrong` / `valueSlips`, written alone (a slip inside a
 * chain from the printed side gets only a line_note today).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model:
 * 3s-se-limites-continuite-ex1.play.test.ts, 3s-asymptotes-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-limites-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'lm3Q1a',
  'lm3Q1b',
  'lm3Q1c',
  'lm3Q1dr',
  'lm3Q1dl',
  'lm3Q1dc',
  'lm3Q2',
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
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

/** The rewrite line the engine checked (lim … = lim(goal)). */
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
/** The whole limit line the engine confirmed, ending on its value. */
const limitLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_limit', 'limit').limit!);
/** The engine's limit value. */
const value = (q: Q): string => nodeOf(q, 'c_limit', 'limit').limit!.value;

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const limitSteps = (q: Q, interpret: string): StudentAct[] => [
  line(rewriteLine(q)),
  line(limitLine(q)),
  pick(interpret),
  SEEN,
];

const STEPS: Record<Q, () => StudentAct[]> = {
  lm3Q1a: () => limitSteps('lm3Q1a', 'k_hole'),
  lm3Q1b: () => limitSteps('lm3Q1b', 'k_hole'),
  lm3Q1c: () => limitSteps('lm3Q1c', 'k_hole'),
  lm3Q1dr: () => limitSteps('lm3Q1dr', 'k_open'),
  lm3Q1dl: () => limitSteps('lm3Q1dl', 'k_open'),
  lm3Q1dc: () => [pick('k_diff'), pick('k_none'), pick('k_jump'), SEEN],
  lm3Q2: () => [pick('k_lim'), pick('k_rule'), pick('k_12'), SEEN],
};

const LIMIT = ['credit', 'credit', 'pick_ok', 'component_result'];
const PICKS = ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'];
const isPicks = (q: Q): boolean => q === 'lm3Q1dc' || q === 'lm3Q2';
const REASONS = (q: Q): string[] => (isPicks(q) ? PICKS : LIMIT);

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question: every limit its graph's engine confirmed, in order. */
const similarLines = (ctx: QuestionCtx, frameId: string): string[] =>
  graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit && n.limit.stage === 'value' ? [limitReveal(n.limit)] : [],
  );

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
  it('loads, with its warm-up, every part in order, not reviewed', () => {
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

  it("the limits are the engine's (checked when each graph is built)", () => {
    expect(QUESTIONS.filter(q => !isPicks(q)).map(value)).toEqual([
      '2/3',
      '12',
      '1/6',
      '3',
      '-3',
    ]);
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS(q)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));

      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(isPicks(q) ? 0 : 2);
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
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });

  it('«ما نعرفش» gives the three levels, then the answer, with no AI', () => {
    for (const q of ['lm3Q1a', 'lm3Q1dr', 'lm3Q1dc', 'lm3Q2'] as const) {
      const r = playOn(ID, q, [dontKnow, dontKnow, dontKnow, dontKnow]);
      expect([q, r.reasons.slice(-4)]).toEqual([
        q,
        ['ladder', 'ladder', 'ladder', 'reveal'],
      ]);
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

  it('1.a and 1.b: a wrong factorisation, written alone', () => {
    expect(slipAt('lm3Q1a', 0, '(x-1)/(x+3)')).toEqual(
      named('lm3_factor_wrong'),
    );
    expect(slipAt('lm3Q1b', 0, 'x^2+2x+4')).toEqual(named('lm3_factor_wrong'));
  });

  it('1.c: the conjugate with the wrong sign', () => {
    expect(slipAt('lm3Q1c', 0, '1/(sqrt(x+4)-3)')).toEqual(
      named('lm3_conjugate_sign'),
    );
  });

  it('1.a to 1.c: the forme indéterminée 0/0 read as 0', () => {
    for (const q of ['lm3Q1a', 'lm3Q1b', 'lm3Q1c'] as const) {
      expect([q, slipAt(q, 1, '0')]).toEqual([q, named('lm3_fi_as_value')]);
    }
  });

  it('1.d: the two sides of 1 swapped, as the rewrite or as the value', () => {
    expect(slipAt('lm3Q1dr', 0, '-(x+2)')).toEqual(named('lm3_side_swapped'));
    expect(slipAt('lm3Q1dl', 0, 'x+2')).toEqual(named('lm3_side_swapped'));
    expect(slipAt('lm3Q1dr', 1, '-3')).toEqual(named('lm3_side_swapped'));
    expect(slipAt('lm3Q1dl', 1, '3')).toEqual(named('lm3_side_swapped'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    for (const [q, before, wrong] of [
      ['lm3Q1a', 2, 'k_asym'],
      ['lm3Q1dc', 0, 'k_same'],
      ['lm3Q1dc', 1, 'k_mean'],
      ['lm3Q2', 2, 'k_4'],
    ] as const) {
      const right = STEPS[q]()[before]!;
      const r = playOn(ID, q, [
        ...STEPS[q]().slice(0, before),
        pick(wrong),
        right,
      ]);
      expect([q, wrong, r.reasons.slice(-2)]).toEqual([
        q,
        wrong,
        ['pick_wrong', 'pick_ok'],
      ]);
    }
  });
});
