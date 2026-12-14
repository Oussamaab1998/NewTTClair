/**
 * 1s-aff-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips named at once, a wrong card
 * answered, and «ما نعرفش». The pack B2.4 pilot (docs/content/PACK_B2_PLAN.md
 * (b) 7): `aff_function`, with `fn_value`, `fn_equiv`, `sys_solve` and one
 * `curve_draw` (the two lines D and Δ).
 *
 * The lines are his work; the engine decides each one (credit is asserted,
 * never assumed), and a system ends on `systemReveal` of its graph.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-sys-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/1s-aff-1.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { systemReveal } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-aff-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'af1Q1a',
  'af1Q1b',
  'af1Q1b2',
  'af1Q1c',
  'af1Q1c2',
  'af1Q1d',
  'af1Q2',
  'af1Q3a',
  'af1Q3b',
  'af1Q4a',
  'af1Q4b',
  'af1Q5a',
  'af1Q5b',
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
  af1Q1a: () => L('(-2-7)/(4-(-2))=-3/2', '7-(-3/2)*(-2)=4', 'f(x)=-3/2x+4'),
  // replace (pick), value, conclude (pick)
  af1Q1b: () => [P, ...L('(-3/2)*6+4=-5'), P],
  af1Q1b2: () => [P, ...L('(-3/2)*(1/3)+4=7/2'), P],
  // rewrite (pick), solve, conclude (pick)
  af1Q1c: () => [P, ...L('-3/2x+4=10⇔-3/2x=6⇔x=-4'), P],
  af1Q1c2: () => [P, ...L('-3/2x+4=0⇔-3/2x=-4⇔x=8/3'), P],
  // slope, rule (pick), difference
  af1Q1d: () => [...L('(-2-7)/(4-(-2))=-3/2'), P, ...L('(-3/2)*(103-100)=-9/2')],
  af1Q2: () => L('(6-(-9))/(4-(-2))=5/2', '-9-(5/2)*(-2)=-4', 'g(x)=5/2x-4'),
  af1Q3a: () => [P, ...L('5/2x-4=0⇔5/2x=4⇔x=8/5'), P],
  // look (pick), the two lines on the grid, conclude (pick)
  af1Q3b: () => [P, ...L('(D):(0;4)(2;1) (Delta):(0;-4)(4;6)'), P],
  // method (pick), the system to its set, the check (pick)
  af1Q4a: () => [P, ...L('-3/2x+4=5/2x-4', '-4x=-8', 'x=2', setLine(graphRefOf('af1Q4a'))), P],
  af1Q4b: () => [P, ...L('-3/2x+4<=5/2x-4⇔-4x<=-8⇔x>=2'), P],
  af1Q5a: () => L('(8-3)/(2-0)=5/2', '3-(5/2)*0=3', 'h(x)=5/2x+3'),
  af1Q5b: () => [P, ...L('5/2x+3=5/2x-4⇔3=-4', 'S=∅'), P],
};

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, () => string[]>> = {
  af1Q1a: {
    same: () => ['(9-5)/(3-1)=2', '5-2*1=3', 'f(x)=2x+3'],
    twist: () => ['(-5-4)/(2-(-1))=-3', '4-(-3)*(-1)=1', 'f(x)=-3x+1'],
  },
  af1Q1b: { same: () => ['2*5-3=7'], twist: () => ['-(1/2)/3+2=11/6'] },
  af1Q1b2: { same: () => ['(3/4)*(2/3)+1=3/2'], twist: () => ['(-2/5)*(5/4)+3=5/2'] },
  af1Q1c: { same: () => ['2x+1=7⇔2x=6⇔x=3'], twist: () => ['-x/2+3=6⇔-x/2=3⇔x=-6'] },
  af1Q1c2: { same: () => ['3x-2=0⇔3x=2⇔x=2/3'], twist: () => ['-2/5x+4=0⇔-2/5x=-4⇔x=10'] },
  af1Q1d: {
    same: () => ['(9-5)/(3-1)=2', '2*(52-50)=4'],
    twist: () => ['(-5-1)/(2-0)=-3', '(-3)*(20-17)=-9'],
  },
  af1Q2: {
    same: () => ['(3-(-5))/(3-(-1))=2', '-5-2*(-1)=-3', 'g(x)=2x-3'],
    twist: () => ['(-1-1)/(6-2)=-1/2', '1-(-1/2)*2=2', 'g(x)=-1/2x+2'],
  },
  af1Q3a: { same: () => ['2x-6=0⇔2x=6⇔x=3'], twist: () => ['-x/3+2=0⇔-x/3=-2⇔x=6'] },
  af1Q3b: { same: () => [], twist: () => [] },
  af1Q4a: {
    same: () => [setLine(graphRefOf('af1Q4a', 'same'))],
    twist: () => [setLine(graphRefOf('af1Q4a', 'twist'))],
  },
  af1Q4b: {
    same: () => ['2x-1<=-x+5⇔3x<=6⇔x<=2', 'S=]-∞;2]'],
    twist: () => ['-x+6>=x/2⇔-3/2x>=-6⇔x<=4', 'S=]-∞;4]'],
  },
  af1Q5a: {
    same: () => ['(4-(-2))/(3-0)=2', '-2-2*0=-2', 'h(x)=2x-2'],
    twist: () => ['(2-5)/(4-0)=-3/4', '5-(-3/4)*0=5', 'h(x)=-3/4x+5'],
  },
  af1Q5b: { same: () => ['2x+1=2x-3⇔1=-3', 'S=∅'], twist: () => ['-x+4=-x+1⇔4=1', 'S=∅'] },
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
    expect(setLine(graphRefOf('af1Q4a'))).toBe('S={(2;1)}');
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
    expect(sims).toHaveLength(q === 'af1Q3b' ? 0 : 2);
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
    for (const q of ['af1Q1a', 'af1Q1b', 'af1Q3b'] as const) {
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
    const r = lastLine('af1Q1a', L('(4-(-2))/(-2-7)=-2/3'));
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf1Q1a.c_slope');
  });

  it('1.d: f(103) − f(100) taken in the wrong order is not credited', () => {
    const r = lastLine('af1Q1d', [...L('(-2-7)/(4-(-2))=-3/2'), P, ...L('(-3/2)*(100-103)=9/2')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf1Q1d.c_difference');
  });

  it('4.b: the sign kept when dividing by −4 is not credited', () => {
    const r = lastLine('af1Q4b', [P, ...L('-3/2x+4<=5/2x-4⇔-4x<=-8⇔x<=2')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf1Q4b.c_solve');
  });

  it('3.b: D drawn with the wrong slope is refused', () => {
    const r = lastLine('af1Q3b', [P, ...L('(D):(0;4)(2;7) (Delta):(0;-4)(4;6)')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('maf1Q3b.c_place1');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'af1Q1b', [pick('k_add'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('maf1Q1b.c_value');
  });
});
