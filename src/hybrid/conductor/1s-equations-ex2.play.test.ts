/**
 * 1s-equations-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical slips named at once
 * (docs/exercises/1S-EQUATIONS-EX2.md), «ما نعرفش» on a first step, and every
 * node of a question's graph named in its own words. First 1ère exercise:
 * three tarifs, a formula in x, a value, then chains of ⇔ on [0, +∞[.
 *
 * Every expected value comes from the engine's graphs, never typed by hand:
 * a rewrite line ends on its graph's goal, a value line is the graph's ref
 * down to its target, a chain of equivalences starts on the graph's `start`
 * and ends on its goals. The steps between are his work (a calculation).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-limites-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/1s-equations-ex2.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-equations-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

const QUESTIONS = [
  'eq2Q1a',
  'eq2Q1b',
  'eq2Q2a1',
  'eq2Q2a2',
  'eq2Q2b',
  'eq2Q3a',
  'eq2Q3b',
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

/** A similar question's graph args, as the exercise file writes them. */
function similarArgsOf(q: Q, sim: string): Record<string, unknown> {
  const part = (
    FILE as unknown as {
      parts: Array<{ id: string; groups: Array<{ steps: unknown[] }> }>;
    }
  ).parts.find(p => p.id === q);
  const step = part?.groups
    .flatMap(g => g.steps)
    .find(s => (s as { kind?: string }).kind === 'method') as
    | { similar?: Array<{ id: string; graph: { args: Record<string, unknown> } }> }
    | undefined;
  const g = step?.similar?.find(s => s.id === sim)?.graph;
  if (!g) {
    throw new Error(`${q}/${sim}: no graph args`);
  }
  return g.args;
}

/** The graph args of a question (or of one of its similar questions). */
function argsOf(q: Q, sim?: string): Record<string, unknown> {
  if (sim) {
    return similarArgsOf(q, sim.replace(/^sim_/, ''));
  }
  return ctxFor(ID, q).frames.get(`${methodOf(q)}.plan`)!.graph!
    .args as Record<string, unknown>;
}

/** A value line: the graph's ref down to its target. */
const valueLine = (a: Record<string, unknown>): string =>
  `${a.ref as string}=${a.target as string}`;

/** start ⇔ his middle lines ⇔ every goal of the chain. */
function chainOf(g: Graph, middle: string[], where: string): string {
  const r = nodeIn(g, 'equiv', where).relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${where}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
}
const chain = (q: Q, middle: string[]): string =>
  chainOf(graphAt(ctxFor(ID, q), `${methodOf(q)}.c_solve`), middle, q);

/** His middle step of each chain (one subtraction). */
const MIDDLE: Record<string, string[]> = {
  eq2Q2a1: ['1.5x<30'],
  eq2Q2a2: ['1.5x=30'],
  eq2Q2b: ['2.5x<90'],
  eq2Q3a: [],
  eq2Q3b: ['2.5x<=70'],
};

/** His acts to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  eq2Q1a: () => [
    pick('k_fixed'),
    line(argsOf('eq2Q1a').target as string),
    pick('k_ok'),
  ],
  eq2Q1b: () => [pick('k_sub'), line(valueLine(argsOf('eq2Q1b'))), pick('k_A')],
  eq2Q2a1: () => [pick('k_ok'), line(chain('eq2Q2a1', MIDDLE.eq2Q2a1!)), pick('k_N')],
  eq2Q2a2: () => [pick('k_ok'), line(chain('eq2Q2a2', MIDDLE.eq2Q2a2!)), pick('k_20')],
  eq2Q2b: () => [pick('k_ok'), line(chain('eq2Q2b', MIDDLE.eq2Q2b!)), pick('k_N')],
  eq2Q3a: () => [pick('k_le'), line(chain('eq2Q3a', MIDDLE.eq2Q3a!)), pick('k_25')],
  eq2Q3b: () => [pick('k_le'), line(chain('eq2Q3b', MIDDLE.eq2Q3b!)), pick('k_B')],
};

const reasonOf = (a: StudentAct): string =>
  a.kind === 'line' ? 'credit' : 'pick_ok';

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question's lines, read from its graph. */
function similarLines(ctx: QuestionCtx, q: Q, frameId: string): string[] {
  const g = graphAt(ctx, frameId);
  const sim = frameId.slice(frameId.indexOf('.') + 1);
  if (g.nodes.some(n => n.id === 'equiv')) {
    return [chainOf(g, [], frameId)];
  }
  const a = argsOf(q, sim);
  return [typeof a.ref === 'string' ? valueLine(a) : (a.target as string)];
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
      expect(toRecipe.reasons).toEqual(['tour_done', ...steps.map(reasonOf)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );

      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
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
    for (const q of ['eq2Q1a', 'eq2Q2a1', 'eq2Q3b'] as const) {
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

  it('1.a: the card multiplied by x, the entry once (30x + 2,5)', () => {
    expect(slipAt('eq2Q1a', 1, '30x+2.5')).toEqual(named('eq2_swap'));
  });

  it('1.a: the card and the entry added, then multiplied (32,5x)', () => {
    expect(slipAt('eq2Q1a', 1, '32.5x')).toEqual(named('eq2_merge'));
  });

  it('1.b: added before multiplying ((30 + 2,5) × 15)', () => {
    expect(slipAt('eq2Q1b', 1, '32.5*15')).toEqual(named('eq2_merge15'));
  });

  it('2.a: the sign turned when dividing by a positive number', () => {
    const turned = chain('eq2Q2a1', MIDDLE.eq2Q2a1!).replace(/x<20$/, 'x>20');
    expect(turned.endsWith('x>20')).toBe(true);
    expect(slipAt('eq2Q2a1', 1, turned).reason).not.toBe('credit');
  });

  it('3: a strict budget (x < 25) does not finish the step', () => {
    expect(slipAt('eq2Q3a', 1, 'x<25').reason).not.toBe('credit');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'eq2Q3b', [pick('k_nocard'), pick('k_le')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('meq2Q3b.c_solve');
  });

  it('1.b: the cheapest-entry trap is a wrong pick', () => {
    const r = playOn(ID, 'eq2Q1b', [...STEPS.eq2Q1b().slice(0, 2), pick('k_B')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
  });
});
