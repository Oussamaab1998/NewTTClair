/**
 * 3s-fonctions-trigo-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips named at once, a wrong card
 * answered, and «ما نعرفش». Templates: trig_exact with `more` (the three
 * periods), fn_parity, fn_rewrite, fn_sketch (picks only), fn_derivative,
 * fn_variation, fn_tangent.
 *
 * Every line is «ref = target» of a graph the exercise file writes (the
 * templates check each target equal to its ref when the graph is built), or
 * the value the engine checked (top values, slopes).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-gp-tr-6.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/3s-fonctions-trigo-ex3.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-fonctions-trigo-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['tf3Q1', 'tf3Q2a1', 'tf3Q2a2', 'tf3Q2b', 'tf3Q2c1', 'tf3Q2c2', 'tf3Q2d', 'tf3Q2e'] as const;
type Q = (typeof QUESTIONS)[number];
type Card = { id: string; truth: string };
type MethodStep = {
  kind: string;
  plan: { cards: Array<{ id: string }> };
  picks?: Array<{ id: string; cards: Card[] }>;
};

/** His lines on the line cards, in plan order, then on each similar question. */
const LINES: Record<Q, { main: string[]; same: string[]; twist: string[] }> = {
  tf3Q1: {
    main: ['2pi/abs(3)=2pi/3', '2pi/abs(-2)=pi', '2pi/(pi/2)=4'],
    same: ['2pi/abs(5)=2pi/5', '2pi/abs(-4)=pi/2'],
    twist: ['2pi/(pi/3)=6', '2pi/(1/2)=4pi'],
  },
  tf3Q2a1: { main: ['3sin(-2x)=-3sin(2x)'], same: ['2sin(-5x)=-2sin(5x)'], twist: ['4cos(-3x)=4cos(3x)'] },
  tf3Q2a2: {
    main: ['3sin(2(x+pi))=3sin(2x+2pi)=3sin(2x)'],
    same: ['5sin(4(x+pi/2))=5sin(4x+2pi)=5sin(4x)'],
    twist: ['cos(3(x+2pi/3))-1=cos(3x+2pi)-1=cos(3x)-1'],
  },
  tf3Q2b: { main: [], same: ['2sin(4*π/8)=2'], twist: ['cos(3*π/3)=-1'] },
  tf3Q2c1: {
    main: ['2', '3*2cos(2x)=6cos(2x)'],
    same: ['3', '4*3cos(3x)=12cos(3x)'],
    twist: ['5', '2*(-5sin(5x))=-10sin(5x)'],
  },
  tf3Q2c2: { main: ['3sin(2*π/4)=3'], same: ['4sin(3*π/6)=4'], twist: ['2cos(2*π/2)=-2'] },
  tf3Q2d: {
    main: ['6cos(0)=6', '3sin(0)=0', '6(x-0)+0=6x'],
    same: ['10cos(0)=10', '2sin(0)=0', '10(x-0)+0=10x'],
    twist: ['-6sin(π/2)=-6', '3cos(π/2)=0', '-6(x-π/4)+0=-6x+3π/2'],
  },
  tf3Q2e: { main: [], same: ['2sin(π/2)=2'], twist: ['cos(2*0)+1=2'] },
};

/** He looks at the curve (FunctionPlot, read-only) and goes on. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const methodOf = (q: string): string => `m${q}`;

function methodStep(q: Q): MethodStep {
  const part = (FILE as unknown as { parts: Array<{ id: string; groups: Array<{ steps: unknown[] }> }> }).parts.find(
    p => p.id === q,
  );
  const step = part?.groups.flatMap(g => g.steps).find(s => (s as { kind?: string }).kind === 'method');
  if (!step) {
    throw new Error(`${q}: no method step`);
  }
  return step as MethodStep;
}

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

function rightCard(q: Q, cardId: string): string {
  const p = methodStep(q).picks?.find(x => x.id === cardId);
  const right = p?.cards.find(c => c.truth === 'true');
  if (!right) {
    throw new Error(`${q}/${cardId}: no right card`);
  }
  return right.id;
}

/** His acts to the recipe: the right card on each pick card, his lines on the line cards. */
function stepsOf(q: Q): StudentAct[] {
  const m = methodStep(q);
  const lines = LINES[q].main;
  const picks = new Set((m.picks ?? []).map(p => p.id));
  let i = 0;
  const acts = m.plan.cards.map(c => (picks.has(c.id) ? pick(rightCard(q, c.id)) : line(lines[i++]!)));
  // 2.e shows the curve (FunctionPlot) after its last card: he looks, then goes on.
  return q === 'tf3Q2e' ? [...acts, SEEN] : acts;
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

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const m = methodOf(q);
    const steps = stepsOf(q);
    const toRecipe = playOn(ID, q, steps);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(2);
    const all = playOn(ID, q, [
      ...steps,
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...LINES[q][s].map(line), { kind: 'continue' }]),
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
        const r = reviewSimilar(a.graph, a.table, LINES[q][s]);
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
    for (const q of ['tf3Q1', 'tf3Q2b', 'tf3Q2d'] as const) {
      const r = playOn(ID, q, [dontKnow, ...stepsOf(q)]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: how a period line is read`, () => {
  /** The idea card right, then one line on the f₁ card. */
  const periodLine = (raw: string) => {
    const r = playOn(ID, 'tf3Q1', [pick(rightCard('tf3Q1', 'c_idea')), line(raw)]);
    return { reason: r.reasons.at(-1), at: r.at };
  };

  it('«2π/3» alone and «2π/abs(3) = 2π/3» are credited', () => {
    for (const raw of ['2pi/3', '2π/3', '2pi/abs(3)=2pi/3']) {
      expect({ raw, ...periodLine(raw) }).toEqual({ raw, reason: 'credit', at: 'mtf3Q1.c_compute2' });
    }
  });

  it('known limit: «T₁ = 2π/3» and «2π/|3|» are not read yet (the card leads with «T₁ =»)', () => {
    for (const raw of ['T_1=2pi/3', '2pi/|3|=2pi/3']) {
      expect({ raw, ...periodLine(raw) }).toEqual({ raw, reason: 'unreadable', at: 'mtf3Q1.c_compute' });
    }
  });
});

describe(`${ID}: the typical slips are named at once`, () => {
  /** His line on the first line card (the wrong value alone), the cards before it right. */
  const slipAt = (q: Q, raw: string) => {
    const before = stepsOf(q);
    const firstLine = before.findIndex(a => a.kind === 'line');
    const r = playOn(ID, q, [...before.slice(0, firstLine), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { verdict?: string; slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip, at: r.at };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1: the period multiplied instead of divided', () => {
    expect(slipAt('tf3Q1', '6pi')).toMatchObject(named('tf3_period_times_a'));
  });

  it('2.a: the 2 multiplies x only in g(x + π)', () => {
    expect(slipAt('tf3Q2a2', '3sin(2x+pi)')).toMatchObject(named('tf3_period_shift_once'));
  });

  it('2.c: the tangent slope taken without the inner derivative', () => {
    expect(slipAt('tf3Q2d', '3')).not.toMatchObject({ reason: 'credit' });
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'tf3Q2b', [pick('k_2pi'), pick('k_len')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mtf3Q2b.c_symmetry');
  });
});
