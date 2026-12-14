/**
 * 1s-aff-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips named at once, a wrong card
 * answered, and «ما نعرفش». Batch D5: `aff_function`, `fn_value`,
 * `fn_equiv`, `sys_solve` and three `curve_draw` (D, then Δ beside it, then
 * E placed and S read on the figure).
 *
 * The lines are his work; the engine decides each one (credit is asserted,
 * never assumed), and a system ends on `systemReveal` of its graph.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-aff-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/1s-aff-2.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { systemReveal } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-aff-2';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'af2Q1a',
  'af2Q1b',
  'af2Q1b2',
  'af2Q1b3',
  'af2Q1c',
  'af2Q1c2',
  'af2Q1d',
  'af2Q2a',
  'af2Q2b',
  'af2Q2c',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';
type GraphRef = { template: string; args: Record<string, unknown> };

const methodOf = (q: string): string => `m${q}`;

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
    | { graph: GraphRef; similar?: Array<{ id: string; graph: GraphRef }> }
    | undefined;
  const g = sim ? step?.similar?.find(s => s.id === sim)?.graph : step?.graph;
  if (!g) {
    throw new Error(`${q}/${sim ?? 'main'}: no graph`);
  }
  return g;
}

/** The engine's set of a system graph: S = {(x ; y)}. */
function setLine(ref: GraphRef): string {
  const spec = buildGraphFor(ref as never, { inputs: {} }).nodes[0]?.system;
  if (!spec) {
    throw new Error('not a system graph');
  }
  return systemReveal(spec);
}

/**
 * His acts to the recipe, in plan order: `pick('k_ok')` on a card step, his
 * lines on a line step (the right card is always `k_ok`).
 */
const P = pick('k_ok');
const L = (...raws: string[]): StudentAct[] => raws.map(line);

const STEPS: Record<Q, () => StudentAct[]> = {
  // slope, intercept, function
  af2Q1a: () => L('(-1-3)/(3-1)=-2', '3-(-2)*1=5', 'f(x)=-2x+5'),
  // replace (pick), value, conclude (pick)
  af2Q1b: () => [P, ...L('-2*(-2)+5=9'), P],
  // rewrite (pick), solve, conclude (pick)
  af2Q1b2: () => [P, ...L('-2x+5=0⇔-2x=-5⇔x=5/2'), P],
  af2Q1b3: () => [P, ...L('-2x+5=7⇔-2x=2⇔x=-1'), P],
  // criterion (pick), value, verdict (pick)
  af2Q1c: () => [P, ...L('-2*4+5=-3'), P],
  af2Q1c2: () => [P, ...L('-2*(-1)+5=7'), P],
  // look (pick), the line on the grid, conclude (pick)
  af2Q1d: () => [P, ...L('(D):(0;5)(1;3)'), P],
  af2Q2a: () => [P, ...L('(Delta):(0;-1)(1;0)'), P],
  // method (pick), the system to its set, the check (pick)
  af2Q2b: () => [P, ...L('-2x+5=x-1', '-3x=-6', 'x=2', setLine(graphRefOf('af2Q2b'))), P],
  // sense (pick), E placed, S read, the check (pick)
  af2Q2c: () => [P, ...L('E(2;1)', 'S=]-∞;2]'), P],
};

const NO_SIMILAR: readonly Q[] = ['af2Q1d', 'af2Q2a', 'af2Q2c'];

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, () => string[]>> = {
  af2Q1a: {
    same: () => ['(16-7)/(5-2)=3', '7-3*2=1', 'f(x)=3x+1'],
    twist: () => ['(-1-1)/(6-2)=-1/2', '1-(-1/2)*2=2', 'f(x)=-1/2x+2'],
  },
  af2Q1b: { same: () => ['3*(-3)-4=-13'], twist: () => ['-(-4)/2+3=5'] },
  af2Q1b2: { same: () => ['3x-6=0⇔3x=6⇔x=2'], twist: () => ['-4x+2=0⇔-4x=-2⇔x=1/2'] },
  af2Q1b3: { same: () => ['2x+3=11⇔2x=8⇔x=4'], twist: () => ['-3x+1=-5⇔-3x=-6⇔x=2'] },
  af2Q1c: { same: () => ['3*2-2=4'], twist: () => ['-(-3)+4=7'] },
  af2Q1c2: { same: () => ['2*3+1=7'], twist: () => ['-3*(-2)+2=8'] },
  af2Q1d: { same: () => [], twist: () => [] },
  af2Q2a: { same: () => [], twist: () => [] },
  af2Q2b: {
    same: () => [setLine(graphRefOf('af2Q2b', 'same'))],
    twist: () => [setLine(graphRefOf('af2Q2b', 'twist'))],
  },
  af2Q2c: { same: () => [], twist: () => [] },
};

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

  it('the point E comes from the engine', () => {
    expect(setLine(graphRefOf('af2Q2b'))).toBe('S={(2;1)}');
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const m = methodOf(q);
    const steps = STEPS[q]();
    const toRecipe = playOn(ID, q, steps);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    // A drawing has no similar question (as the other curve_draw questions).
    expect(sims).toHaveLength(NO_SIMILAR.includes(q) ? 0 : 2);
    const all = playOn(ID, q, [
      ...steps,
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...SIMILAR[q][s]().map(line), { kind: 'continue' }]),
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
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q][s]());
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
    for (const q of ['af2Q1a', 'af2Q1b', 'af2Q1d', 'af2Q2c'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: slips named at once`, () => {
  /** His last line: the board's reason and the slip it names. */
  const lastLine = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    const match = r.state.session.lines.at(-1)?.match as { slip?: string; mutation?: { id?: string } } | undefined;
    return { reason: r.reasons.at(-1), at: r.at, slip: match?.slip ?? match?.mutation?.id };
  };

  it('1.a: the slope written Δx / Δy is not credited', () => {
    const r = lastLine('af2Q1a', L('(3-1)/(-1-3)=-1/2'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf2Q1a.c_slope');
  });

  it('1.b: b forgotten on the antecedent of 7 is not credited', () => {
    const r = lastLine('af2Q1b3', [P, ...L('-2x+5=7⇔-2x=12⇔x=-6')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf2Q1b3.c_solve');
  });

  it('1.d: D drawn with the wrong slope is refused', () => {
    const r = lastLine('af2Q1d', [P, ...L('(D):(0;5)(1;7)')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf2Q1d.c_place1');
  });

  it('2.c: the wrong side read on the drawing is not credited', () => {
    const r = lastLine('af2Q2c', [P, ...L('E(2;1)', 'S=[2;+∞[')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf2Q2c.c_read1');
  });

  it('2.c: the open bound is not credited', () => {
    const r = lastLine('af2Q2c', [P, ...L('E(2;1)', 'S=]-∞;2[')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf2Q2c.c_read1');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'af2Q1b', [pick('k_add'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('maf2Q1b.c_value');
  });
});
