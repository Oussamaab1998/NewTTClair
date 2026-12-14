/**
 * 1s-sys-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips of a system named at once, a
 * wrong card answered, and «ما نعرفش». The pack B2.1 pilot
 * (docs/content/PACK_B2_PLAN.md): seven `sys_solve` questions and one
 * `curve_draw` (two lines, then K).
 *
 * Every expected value comes from the engine, never typed by hand: a system
 * ends on `systemReveal` of its graph (the set the engine solves), «Montrer
 * que (Σ3) équivaut» ends on the printed equations the graph checked, and the
 * grid lines are built from the graph's own targets. The lines before the set
 * are his work (a substitution, a combination).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-equations-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/1s-sys-1.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { systemReveal } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-sys-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['s1Q1', 's1Q2', 's1Q3a', 's1Q3b', 's1Q4a', 's1Q4b', 's1Q5a', 's1Q5b'] as const;
type Q = (typeof QUESTIONS)[number];
type Args = Record<string, unknown>;
type GraphRef = { template: string; args: Args };

const methodOf = (q: string): string => `m${q}`;

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

/** The question's graph as the exercise file writes it, or one of its similar questions'. */
function graphRefOf(q: Q, sim?: 'same' | 'twist'): GraphRef {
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

/** The engine's set for a system graph: S = {(…)}, S = ∅ or the family. */
function setLine(ref: GraphRef): string {
  const spec = graphOf(ref).nodes[0]?.system;
  if (!spec) {
    throw new Error('not a system graph');
  }
  return systemReveal(spec);
}

/** «Montrer que … équivaut à …»: his work, then each printed equation the graph checked. */
function equivLines(ref: GraphRef, work: [string, string]): string[] {
  const goals = ref.args.equivalentTo as string[];
  return [work[0], goals[0]!, work[1], goals[1]!];
}

/** The grid: two points of each line from its target (its point and its slope), then the point. */
function placeLines(ref: GraphRef): string[] {
  const place = ref.args.place as Array<{ objects: Array<Record<string, unknown>> }>;
  const num = (v: unknown): number => {
    const s = String(v);
    const [a, b] = s.split('/');
    return b === undefined ? Number(a) : Number(a) / Number(b);
  };
  return place.map(p =>
    p.objects
      .map(o => {
        if (o.kind === 'point') {
          return `${o.id as string}(${num(o.x)};${num(o.y)})`;
        }
        const t = o.through as { x: unknown; y: unknown };
        const x0 = num(t.x);
        const y0 = num(t.y);
        const s = num(o.slope);
        return `(${o.id as string}):(${x0};${y0})(${x0 + 2};${y0 + 2 * s})`;
      })
      .join(' '),
  );
}

/** His work before the set (a substitution, a combination): the engine decides each line. */
const WORK: Partial<Record<Q, string[]>> = {
  s1Q1: ['y=3x-7', '5x+2(3x-7)=8', '11x-14=8', '11x=22', 'x=2', 'y=3×2-7'],
  s1Q2: ['12x+9y=3', '-12x+10y=-60', '19y=-57', 'y=-3', '4x-9=1'],
  s1Q3b: ['9x+6y=36', '4x-6y=-10', '13x=26', 'x=2', '6+2y=12'],
  s1Q4a: ['4x-2y=6', '0=7'],
  s1Q4b: ['(0;2)', '(2;1)', '(4;0)'],
  s1Q5b: ['-x+4=0,5x+1', '3=1,5x', 'x=2', 'y=-2+4'],
};

/** The lines of each question's line step(s). */
function linesOf(q: Q): string[] {
  const ref = graphRefOf(q);
  if (q === 's1Q3a') {
    return equivLines(ref, ['6(x/2+y/3)=12', '2(x+1)-3(y-1)=0']);
  }
  if (q === 's1Q5a') {
    return placeLines(ref);
  }
  return [...(WORK[q] ?? []), setLine(ref)];
}

/** His acts to the recipe: the cards of the plan, his lines on the line cards. */
function stepsOf(q: Q): StudentAct[] {
  const lines = linesOf(q).map(line);
  if (q === 's1Q5a') {
    return [pick('k_ok'), lines[0]!, lines[1]!, pick('k_ok')];
  }
  return [pick('k_ok'), ...lines, pick('k_ok')];
}

/** His work on «Montrer que … équivaut» similar questions. */
const SIM_WORK: Record<string, [string, string]> = {
  same: ['6(x/3+y/2)=6', '4((x-1)/2-(y+1)/4)=0'],
  twist: ['12(x/4-y/6)=12', '6(x/2+y/3)=24'],
};

function similarLines(q: Q, sim: 'same' | 'twist'): string[] {
  const ref = graphRefOf(q, sim);
  if (ref.args.equivalentTo) {
    return equivLines(ref, SIM_WORK[sim]!);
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

const similarsOf = (ctx: QuestionCtx, q: Q): Array<'same' | 'twist'> =>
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
    expect(setLine(graphRefOf('s1Q1'))).toBe('S={(2;-1)}');
    expect(setLine(graphRefOf('s1Q4a'))).toBe('S=∅');
    expect(setLine(graphRefOf('s1Q4b'))).toMatch(/^S=\{\(x;.*\),x∈ℝ\}$/);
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
    // A drawing has no similar question (as the other curve_draw questions).
    expect(sims).toHaveLength(q === 's1Q5a' ? 0 : 2);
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
    for (const q of ['s1Q1', 's1Q4a', 's1Q5a'] as const) {
      const r = playOn(ID, q, [dontKnow, ...stepsOf(q)]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: the slips of a system are named at once`, () => {
  /** His line on the line step, the method card right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: string[], raw: string) => {
    const r = playOn(ID, q, [pick('k_ok'), ...before.map(line), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { verdict?: string; slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  it('1: a term moved without its sign', () => {
    expect(slipAt('s1Q1', [], 'y=3x+7').slip).toBe('sys_sign_moved');
  });

  it('1: the couple written (y ; x)', () => {
    const [, x, y] = /\((-?[\d/]+);(-?[\d/]+)\)/.exec(setLine(graphRefOf('s1Q1')))!;
    expect(slipAt('s1Q1', [], `S={(${y};${x})}`).slip).toBe('sys_couple_swapped');
  });

  it('2: the right side not multiplied', () => {
    expect(slipAt('s1Q2', [], '12x+9y=1').slip).toBe('sys_rhs_not_multiplied');
  });

  it('2: a sign lost when adding', () => {
    expect(slipAt('s1Q2', ['12x+9y=3', '-12x+10y=-60'], '-y=-57').slip).toBe('sys_combination_sign');
  });

  it('3.a: a printed equation copied first finishes nothing', () => {
    const goals = graphRefOf('s1Q3a').args.equivalentTo as string[];
    const r = playOn(ID, 's1Q3a', [pick('k_ok'), line(goals[0]!)]);
    expect(r.at).toBe('ms1Q3a.c_solve');
  });

  it('4.a: a couple is not the empty set, and «S = ∅» is not a family', () => {
    expect(slipAt('s1Q4a', [], 'S={(1;-1)}').reason).not.toBe('credit');
    expect(slipAt('s1Q4b', [], 'S=∅').reason).not.toBe('credit');
  });

  it('5.a: K placed off the crossing is refused', () => {
    const [d, k] = placeLines(graphRefOf('s1Q5a'));
    const r = playOn(ID, 's1Q5a', [pick('k_ok'), line(d!), line(k!.replace(/;([-\d.]+)\)$/, ';3)'))]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('ms1Q5a.c_place2');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 's1Q4a', [pick('k_couple'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('ms1Q4a.c_solve');
  });
});
