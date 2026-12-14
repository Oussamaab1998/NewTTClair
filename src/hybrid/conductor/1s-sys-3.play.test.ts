/**
 * 1s-sys-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips, a wrong card answered, and
 * «ما نعرفش». The pack B2.1 pilot «systems in X, Y» (docs/content/PACK_B2_PLAN.md):
 * one `sys_solve`, three `sys_change` (X = |x|, Y = y²; X = 1/(x − 1),
 * Y = √y; X = x + y, Y = x − y), then the parameter m (`param.except`,
 * `param.at`).
 *
 * Every expected value comes from the engine, never typed by hand: a set line
 * is `systemReveal` of the graph's node (the set the engine solves, or the
 * way back the template checked against its own solutions), the couple
 * (X ; Y) is read from the engine's set of the system in the capitals, and
 * «Montrer que (Tm) équivaut» ends on the printed equations the graph checked
 * at sample values of m. The lines before a set are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-sys-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/1s-sys-3.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { systemReveal } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-sys-3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['s3Q1', 's3Q2a', 's3Q2b', 's3Q2c', 's3Q3a', 's3Q3b'] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';
type Args = Record<string, unknown>;
type GraphRef = { template: string; args: Args };

const methodOf = (q: string): string => `m${q}`;
const isChange = (ref: GraphRef): boolean => ref.template === 'sys_change';

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

/** The question's graph as the exercise file writes it, or one of its similar questions'. */
function graphRefOf(q: Q, sim?: Sim): GraphRef {
  const part = (FILE as unknown as { parts: Array<{ id: string; groups: Array<{ steps: unknown[] }> }> }).parts.find(
    p => p.id === q,
  );
  const step = part?.groups.flatMap(g => g.steps).find(s => (s as { kind?: string }).kind === 'method') as
    | { graph: GraphRef; similar: Array<{ id: string; graph: GraphRef }> }
    | undefined;
  const g = sim ? step?.similar.find(s => s.id === sim)?.graph : step?.graph;
  if (!g) {
    throw new Error(`${q}/${sim ?? 'main'}: no graph`);
  }
  return g;
}

const graphOf = (ref: GraphRef): Graph => buildGraphFor(ref as never, { inputs: {} });

/** The engine's set line of a node: S = {(…)}, S = ∅, or the way back's couples. */
function setLine(ref: GraphRef, node = 0): string {
  const spec = graphOf(ref).nodes[node]?.system;
  if (!spec) {
    throw new Error('not a system node');
  }
  return systemReveal(spec);
}

/** The solve step of a change of unknowns: (X ; Y) = the engine's couple of the system in X, Y. */
function capitalsLine(ref: GraphRef): string {
  const m = /^S=\{\((.+)\)\}$/.exec(setLine(ref, 0));
  if (!m) {
    throw new Error(`no single couple: ${setLine(ref, 0)}`);
  }
  return `(${(ref.args.capitals as string[]).join(';')})=(${m[1]!})`;
}

/** «Montrer que … équivaut à …»: his work, then each printed equation the graph checked. */
function equivLines(ref: GraphRef, work: [string, string]): string[] {
  const goals = ref.args.equivalentTo as string[];
  return [work[0], goals[0]!, work[1], goals[1]!];
}

/** His work before the set (a combination, the way back): the engine decides each line. */
const WORK: Record<Q, string[]> = {
  s3Q1: ['4x+6y=26', '9x-6y=0', '13x=26', 'x=2', 'y=3'],
  s3Q2a: ['x=2 ou x=-2', 'y=sqrt(3) ou y=-sqrt(3)'],
  s3Q2b: ['1/(x-1)=2', 'x=3/2', 'sqrt(y)=3', 'y=9'],
  s3Q2c: ['x+y=2', 'x-y=3', '2x=5', 'x=5/2', 'y=-1/2'],
  s3Q3a: ['2y=mx', '2x+3(m/2)x=13'],
  s3Q3b: ['0x=13/3'],
};

/** The lines of each question's line step(s). */
function linesOf(q: Q): string[] {
  const ref = graphRefOf(q);
  if (q === 's3Q3a') {
    return equivLines(ref, WORK.s3Q3a as [string, string]);
  }
  if (isChange(ref)) {
    return [capitalsLine(ref), ...WORK[q], setLine(ref, 1)];
  }
  return [...WORK[q], setLine(ref)];
}

/** His acts to the recipe: the first card, his lines on the line cards, the last card. */
const stepsOf = (q: Q): StudentAct[] => [pick('k_ok'), ...linesOf(q).map(line), pick('k_ok')];

/** His work on «Montrer que … équivaut» similar questions. */
const SIM_WORK: Record<Sim, [string, string]> = {
  same: ['-y=-mx', '3x+2mx=7'],
  twist: ['-y=mx-1', 'x+2(1-mx)=5'],
};

function similarLines(q: Q, sim: Sim): string[] {
  const ref = graphRefOf(q, sim);
  if (ref.args.equivalentTo) {
    return equivLines(ref, SIM_WORK[sim]);
  }
  if (isChange(ref)) {
    return [capitalsLine(ref), setLine(ref, 1)];
  }
  return [setLine(ref)];
}

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const similarsOf = (ctx: QuestionCtx, q: Q): Sim[] =>
  (['same', 'twist'] as const).filter(s => ctx.frames.has(`${methodOf(q)}.sim_${s}`));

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
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(entry.result.loaded.exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it('the sets come from the engine', () => {
    expect(setLine(graphRefOf('s3Q1'))).toBe('S={(2;3)}');
    // Each (Σk) is (Σ) again in its capitals.
    for (const q of ['s3Q2a', 's3Q2b', 's3Q2c'] as const) {
      expect(setLine(graphRefOf(q), 0)).toBe(setLine(graphRefOf('s3Q1')));
    }
    expect(capitalsLine(graphRefOf('s3Q2a'))).toBe('(X;Y)=(2;3)');
    expect(setLine(graphRefOf('s3Q3b'))).toBe('S=∅');
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const m = methodOf(q);
    const steps = stepsOf(q);
    const toRecipe = playOn(ID, q, steps);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons.at(-1)).toBe('pick_ok');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(2);
    const all = playOn(ID, q, [
      ...steps,
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...similarLines(q, s).map(line), { kind: 'continue' }]),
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
      for (const s of similarsOf(ctx, q)) {
        const a = answerAt(ctx, `${methodOf(q)}.sim_${s}`) as unknown as { graph: Graph; table: never };
        const r = reviewSimilar(a.graph, a.table, similarLines(q, s));
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({ q, s, missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)) }).toEqual({
          q,
          s,
          missing: [],
        });
      }
    }
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['s3Q1', 's3Q2b', 's3Q3a'] as const) {
      const r = playOn(ID, q, [dontKnow, ...stepsOf(q)]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: the slips are named at once`, () => {
  /** His line after the first card and the lines before: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: string[], raw: string) => {
    const r = playOn(ID, q, [pick('k_ok'), ...before.map(line), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { verdict?: string; slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  it('1: the right side not multiplied', () => {
    expect(slipAt('s3Q1', [], '4x+6y=13').slip).toBe('sys_rhs_not_multiplied');
  });

  it('2.a: one root of y² = 3 lost', () => {
    const r = slipAt('s3Q2a', [capitalsLine(graphRefOf('s3Q2a'))], 'y=sqrt(3)');
    expect(r.reason).not.toBe('credit');
  });

  it('2.c: (X ; Y) given as the answer in x, y, and the couple swapped', () => {
    const ref = graphRefOf('s3Q2c');
    const before = [capitalsLine(ref)];
    expect(slipAt('s3Q2c', before, setLine(ref, 0)).reason).not.toBe('credit');
    const [, x, y] = /\((-?[\d/]+);(-?[\d/]+)\)/.exec(setLine(ref, 1))!;
    expect(slipAt('s3Q2c', before, `S={(${y};${x})}`).slip).toBe('sys_couple_swapped');
  });

  it('3.a: a sign lost when y is isolated, and the wrong division refused', () => {
    expect(slipAt('s3Q3a', [], 'y=-(m/2)x').slip).toBe('sys_sign_moved');
    expect(slipAt('s3Q3a', [], 'y=(2/m)x').reason).not.toBe('credit');
  });

  it('3.a: a printed equation copied first finishes nothing', () => {
    const goals = graphRefOf('s3Q3a').args.equivalentTo as string[];
    const r = playOn(ID, 's3Q3a', [pick('k_ok'), line(goals[0]!)]);
    expect(r.at).toBe('ms3Q3a.c_solve');
  });

  it('3.b: a couple is not the empty set', () => {
    expect(slipAt('s3Q3b', [], 'S={(13/2;0)}').reason).not.toBe('credit');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 's3Q3b', [pick('k_zero'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('ms3Q3b.c_solve');
    const p = playOn(ID, 's3Q2a', [pick('k_half'), pick('k_ok')]);
    expect(p.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(p.at).toBe('ms3Q2a.c_solve');
  });
});
