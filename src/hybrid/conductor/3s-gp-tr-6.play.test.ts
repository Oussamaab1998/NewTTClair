/**
 * 3s-gp-tr-6 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips named at once, a wrong card
 * answered, and «ما نعرفش». The pack F pilot (docs/content/PACK_F_PLAN.md):
 * three `fn_rewrite` QCM questions (`given: false`) and four `trig_exact`
 * questions, three of them with `more` values on their own cards.
 *
 * Every expected value comes from the engine, never typed by hand: each line
 * is «ref = target» of the graph the exercise file writes (its targets are
 * checked equal to their refs by the template when the graph is built).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-sys-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/3s-gp-tr-6.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-gp-tr-6';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['tr6A1', 'tr6A2', 'tr6A3', 'tr6A4', 'tr6B1', 'tr6B2', 'tr6B3'] as const;
type Q = (typeof QUESTIONS)[number];
type Value = { ref: string; target: string };
type Args = Value & { more?: Value[] };
type GraphRef = { template: string; args: Args };
type Card = { id: string; truth: string };
type MethodStep = {
  kind: string;
  graph: GraphRef;
  similar: Array<{ id: string; graph: GraphRef }>;
  plan: { cards: Array<{ id: string }> };
  picks?: Array<{ id: string; cards: Card[] }>;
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

/** «ref = target» for the main value, then each `more` value: one line per line card. */
const valueLines = (g: GraphRef): string[] =>
  [g.args, ...(g.args.more ?? [])].map(v => `${v.ref}=${v.target}`);

/** The right card of a pick card. */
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
  const lines = valueLines(m.graph);
  const picks = new Set((m.picks ?? []).map(p => p.id));
  let i = 0;
  return m.plan.cards.map(c => (picks.has(c.id) ? pick(rightCard(q, c.id)) : line(lines[i++]!)));
}

function similarLines(q: Q, sim: 'same' | 'twist'): string[] {
  const g = methodStep(q).similar.find(s => s.id === sim)?.graph;
  if (!g) {
    throw new Error(`${q}/${sim}: no graph`);
  }
  return valueLines(g);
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

  it('B1 to B3 ask for two or three values, each on its own card', () => {
    expect(valueLines(methodStep('tr6B1').graph)).toHaveLength(2);
    expect(valueLines(methodStep('tr6B2').graph)).toHaveLength(3);
    expect(valueLines(methodStep('tr6B3').graph)).toHaveLength(2);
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
    for (const q of ['tr6A1', 'tr6A3', 'tr6B1'] as const) {
      const r = playOn(ID, q, [dontKnow, ...stepsOf(q)]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: the typical slips are named at once`, () => {
  /** His line on the first line card (the wrong value alone, as the content's `knownWrong`), the cards before it right. */
  const slipAt = (q: Q, raw: string) => {
    const before = stepsOf(q);
    const firstLine = before.findIndex(a => a.kind === 'line');
    const r = playOn(ID, q, [...before.slice(0, firstLine), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { verdict?: string; slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip, at: r.at };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('A1: the sum formula used for a difference', () => {
    expect(slipAt('tr6A1', 'sin(5x)')).toMatchObject(named('tr6_sum_for_difference'));
  });

  it('A2: sin(3π/2) taken as 1', () => {
    expect(slipAt('tr6A2', '-sin(x)')).toMatchObject(named('tr6_sin_bottom'));
  });

  it('A3: the difference of squares taken as 1', () => {
    expect(slipAt('tr6A3', '1')).toMatchObject(named('tr6_squares_minus'));
  });

  it('A4: the double product forgotten', () => {
    expect(slipAt('tr6A4', '1')).toMatchObject(named('tr6_square_no_double'));
  });

  it('B1: cos a without its sign is not credited, and the step stays', () => {
    const r = slipAt('tr6B1', 'cos(a)=4/5');
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mtr6B1.c_compute');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'tr6B1', [pick(rightCard('tr6B1', 'c_idea')), pick('k_pos'), pick('k_neg')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mtr6B1.c_compute');
  });
});
