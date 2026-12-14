/**
 * 1s-lin-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips named at once, a wrong card
 * answered, and «ما نعرفش». Batch D5: `aff_function` in its linear mode,
 * with `fn_value`, `fn_equiv` and one `curve_draw` (the two lines D and Δ).
 *
 * The lines are his work; the engine decides each one (credit is asserted,
 * never assumed).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-aff-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '1s-lin-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'li1Q1a',
  'li1Q1b',
  'li1Q1b2',
  'li1Q1b3',
  'li1Q1c',
  'li1Q1c2',
  'li1Q2',
  'li1Q3a',
  'li1Q3b',
  'li1Q3b2',
  'li1Q4a',
  'li1Q4b',
  'li1Q5a',
  'li1Q5b',
  'li1Q5b2',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';

const methodOf = (q: string): string => `m${q}`;

function answerAt(
  ctx: QuestionCtx,
  frameId: string,
): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

/**
 * His acts to the recipe, in plan order: `pick('k_ok')` on a card step, his
 * lines on a line step (the right card is always `k_ok`).
 */
const P = pick('k_ok');
const L = (...raws: string[]): StudentAct[] => raws.map(line);

const STEPS: Record<Q, () => StudentAct[]> = {
  // rule (pick), slope, function
  li1Q1a: () => [P, ...L('6/(-4)=-3/2', 'f(x)=-1.5x')],
  // replace (pick), value, conclude (pick)
  li1Q1b: () => [P, ...L('-1.5*2=-3'), P],
  li1Q1b2: () => [P, ...L('-1.5*(-1/3)=0.5'), P],
  li1Q1b3: () => [P, ...L('-1.5*0.8=-1.2'), P],
  // rewrite (pick), solve, conclude (pick)
  li1Q1c: () => [P, ...L('-1.5x=9⇔x=9/(-1.5)⇔x=-6'), P],
  li1Q1c2: () => [P, ...L('-1.5x=-2.25⇔x=-2.25/(-1.5)⇔x=1.5'), P],
  // the sum (pick), the value, conclude (pick)
  li1Q2: () => [P, ...L('-3+(-1.2)=-4.2'), P],
  li1Q3a: () => [P, ...L('2/5=0.4', 'g(x)=0.4x')],
  // criterion (pick), value, verdict (pick)
  li1Q3b: () => [P, ...L('0.4*(-7.5)=-3'), P],
  li1Q3b2: () => [P, ...L('0.4*12=4.8'), P],
  // look (pick), the two lines on the grid, conclude (pick)
  li1Q4a: () => [P, ...L('(D):(0;0)(2;-3) (Delta):(0;0)(5;2)'), P],
  li1Q4b: () => [P, ...L('-1.5x=0.4x⇔-1.9x=0⇔x=0'), P],
  li1Q5a: () => [P, ...L('-1.5*(-6)=9'), P],
  li1Q5b: () => [P, ...L('5/2=2.5', 'h(x)=2.5x')],
  li1Q5b2: () => [P, ...L('2.5*3=7.5'), P],
};

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, () => string[]>> = {
  li1Q1a: {
    same: () => ['12/3=4', 'f(x)=4x'],
    twist: () => ['2/(-5)=-0.4', 'f(x)=-0.4x'],
  },
  li1Q1b: { same: () => ['3*4=12'], twist: () => ['-2.5*6=-15'] },
  li1Q1b2: { same: () => ['6*(-1/4)=-3/2'], twist: () => ['-0.6*(-5/3)=1'] },
  li1Q1b3: { same: () => ['2.5*0.4=1'], twist: () => ['-0.5*1.6=-0.8'] },
  li1Q1c: {
    same: () => ['4x=10⇔x=10/4⇔x=5/2'],
    twist: () => ['-0.5x=3⇔x=3/(-0.5)⇔x=-6'],
  },
  li1Q1c2: {
    same: () => ['2.5x=-7.5⇔x=-7.5/2.5⇔x=-3'],
    twist: () => ['-0.4x=-1.4⇔x=-1.4/(-0.4)⇔x=3.5'],
  },
  li1Q2: { same: () => ['6+1=7'], twist: () => ['-2+(-0.75)=-2.75'] },
  li1Q3a: {
    same: () => ['10/4=2.5', 'g(x)=2.5x'],
    twist: () => ['2/(-8)=-0.25', 'g(x)=-0.25x'],
  },
  li1Q3b: { same: () => ['0.6*(-5)=-3'], twist: () => ['-1.5*(-4)=6'] },
  li1Q3b2: { same: () => ['0.3*9=2.7'], twist: () => ['-0.8*(-6)=4.8'] },
  li1Q4a: { same: () => [], twist: () => [] },
  li1Q4b: {
    same: () => ['3x=-2x⇔5x=0⇔x=0'],
    twist: () => ['0.5x=1.2x⇔-0.7x=0⇔x=0'],
  },
  li1Q5a: { same: () => ['2*3=6'], twist: () => ['-0.5*(-8)=4'] },
  li1Q5b: {
    same: () => ['6/4=1.5', 'h(x)=1.5x'],
    twist: () => ['4/(-3)=-4/3', 'h(x)=-4/3x'],
  },
  li1Q5b2: { same: () => ['1.5*5=7.5'], twist: () => ['-2.5*(-2)=5'] },
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const similarsOf = (ctx: QuestionCtx, q: Q): Sim[] =>
  (['same', 'twist'] as const).filter(s =>
    ctx.frames.has(`${methodOf(q)}.sim_${s}`),
  );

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
      expect(toRecipe.reasons[0]).toBe('tour_done');
      expect(toRecipe.reasons).not.toContain('pick_wrong');
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );

      const sims = similarsOf(ctx, q);
      // A drawing has no similar question (as the other curve_draw questions).
      expect(sims).toHaveLength(q === 'li1Q4a' ? 0 : 2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((s): StudentAct[] => [
          ...SIMILAR[q][s]().map(line),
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
      for (const s of similarsOf(ctx, q)) {
        const a = answerAt(ctx, `${methodOf(q)}.sim_${s}`) as unknown as {
          graph: Graph;
          table: never;
        };
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q][s]());
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({
          q,
          s,
          missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)),
        }).toEqual({
          q,
          s,
          missing: [],
        });
      }
    }
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['li1Q1a', 'li1Q2', 'li1Q4a'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: slips named at once`, () => {
  /** His last line: the board's reason and the slip it names. */
  const lastLine = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    const match = r.state.session.lines.at(-1)?.match as
      | { slip?: string; mutation?: { id?: string } }
      | undefined;
    return {
      reason: r.reasons.at(-1),
      at: r.at,
      slip: match?.slip ?? match?.mutation?.id,
    };
  };

  it('1.a: the coefficient written number / image is not credited', () => {
    const r = lastLine('li1Q1a', [P, ...L('-4/6=-2/3')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mli1Q1a.c_slope');
  });

  it('2: the sign of −1,2 lost is named', () => {
    const r = lastLine('li1Q2', [P, ...L('-3+1.2=-1.8')]);
    expect(r.reason).not.toBe('credit');
    expect(r.slip).toBe('li1_add_inside');
    expect(r.at).toBe('mli1Q2.c_value');
  });

  it('1.c: the sign of the quotient lost is not credited', () => {
    const r = lastLine('li1Q1c', [P, ...L('-1.5x=9⇔x=6')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mli1Q1c.c_solve');
  });

  it('4.a: D drawn with the wrong slope is refused', () => {
    const r = lastLine('li1Q4a', [
      P,
      ...L('(D):(0;0)(2;3) (Delta):(0;0)(5;2)'),
    ]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mli1Q4a.c_place1');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'li1Q1b', [pick('k_add'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mli1Q1b.c_value');
  });
});
