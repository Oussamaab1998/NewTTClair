/**
 * 3s-gp-tr-7 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips named at once, a wrong card
 * answered, and «ما نعرفش». f(x) = 1 + cos 2x + √3 sin 2x: `trig_exact`
 * with `more` (1, 2.b (2), 4.a), `fn_rewrite` (2.a, 3.a, 3.b), `fn_relation`
 * with a lower bound (2.b (1)), `trig_exact` given (4.b, 4.c).
 *
 * Every expected value comes from the engine, never typed by hand: each line
 * ends on a target of the graph the exercise file writes (targets checked
 * equal to their refs by the template when the graph is built).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-gp-tr-6.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/3s-gp-tr-7.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-gp-tr-7';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = ['tr7Q1', 'tr7Q2a', 'tr7Q2b', 'tr7Q2c', 'tr7Q3a', 'tr7Q3b', 'tr7Q4a', 'tr7Q4b', 'tr7Q4c'] as const;
type Q = (typeof QUESTIONS)[number];
type Args = {
  ref?: string;
  target?: string;
  expr?: string;
  lhs?: string;
  rhs?: string;
  lower?: string;
  more?: Array<{ ref: string; target: string }>;
};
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

/** His lines on the line cards of a graph, from its own arguments: «ref = target», or the two bounds. */
function linesOf(g: GraphRef): string[] {
  const a = g.args;
  if (g.template === 'fn_relation') {
    return [`${a.lhs}=${a.expr}<=${a.rhs}`, `${a.lhs}=${a.expr}>=${a.lower}`];
  }
  return [{ ref: a.ref!, target: a.target! }, ...(a.more ?? [])].map(v => `${v.ref}=${v.target}`);
}

/** The lines a student writes on the main questions, as on paper (labels first). */
const MAIN: Record<Q, string[]> = {
  tr7Q1: [
    'f(0)=1+cos(0)+sqrt(3)sin(0)=2',
    'f(π/6)=1+cos(π/3)+sqrt(3)sin(π/3)=1+1/2+3/2=3',
    'f(π/4)=1+cos(π/2)+sqrt(3)sin(π/2)=1+sqrt(3)',
  ],
  tr7Q2a: ['f(x)=1+2((1/2)cos(2x)+(sqrt(3)/2)sin(2x))=1+2cos(2x-π/3)'],
  tr7Q2b: ['f(x)=1+2cos(2x-π/3)<=1+2*1=3', 'f(x)=1+2cos(2x-π/3)>=1+2*(-1)=-1'],
  tr7Q2c: ['f(π/6)=1+2cos(2*π/6-π/3)=1+2cos(0)=3', 'f(2π/3)=1+2cos(4π/3-π/3)=1+2cos(π)=-1'],
  tr7Q3a: ['f(x)=2cos(x)^2+2sqrt(3)sin(x)cos(x)=2cos(x)(cos(x)+sqrt(3)sin(x))'],
  tr7Q3b: ['cos(x)+sqrt(3)sin(x)=2(cos(x)cos(π/3)+sin(x)sin(π/3))=2cos(x-π/3)'],
  tr7Q4a: ['f(π/12)=1+2cos(-π/6)=1+sqrt(3)', 'f(π/12)=4cos(π/12)cos(-π/4)=2sqrt(2)cos(π/12)'],
  tr7Q4b: ['cos(π/12)=(1+sqrt(3))/(2sqrt(2))=(sqrt(2)+sqrt(6))/4'],
  tr7Q4c: ['cos(π/12)=cos(π/3)cos(π/4)+sin(π/3)sin(π/4)=sqrt(2)/4+sqrt(6)/4=(sqrt(2)+sqrt(6))/4'],
};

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
function stepsOf(q: Q, lines: string[] = MAIN[q]): StudentAct[] {
  const m = methodStep(q);
  const picks = new Set((m.picks ?? []).map(p => p.id));
  let i = 0;
  return m.plan.cards.map(c => (picks.has(c.id) ? pick(rightCard(q, c.id)) : line(lines[i++]!)));
}

function similarLines(q: Q, sim: 'same' | 'twist'): string[] {
  const g = methodStep(q).similar.find(s => s.id === sim)?.graph;
  if (!g) {
    throw new Error(`${q}/${sim}: no graph`);
  }
  return linesOf(g);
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

  it('the engine lines (ref = target) also play every main question', () => {
    for (const q of QUESTIONS) {
      const r = playOn(ID, q, stepsOf(q, linesOf(methodStep(q).graph)));
      expect({ q, at: r.at }).toEqual({ q, at: `${methodOf(q)}.recipe` });
    }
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
    for (const q of ['tr7Q1', 'tr7Q2b', 'tr7Q4b'] as const) {
      const r = playOn(ID, q, [dontKnow, ...stepsOf(q)]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: 4.a, two values of f(π/12)`, () => {
  const idea = pick(rightCard('tr7Q4a', 'c_idea'));
  const [first, second] = MAIN.tr7Q4a as [string, string];

  it('the second form typed on the first card is not credited there, and the card stays', () => {
    const r = playOn(ID, 'tr7Q4a', [idea, line(second)]);
    expect(r.reasons.at(-1)).toBe('line_note');
    expect(r.at).toBe('mtr7Q4a.c_compute');
  });

  it('the first form typed on the second card is not credited there, and the card stays', () => {
    const r = playOn(ID, 'tr7Q4a', [idea, line(first), line(first)]);
    expect(r.reasons.at(-1)).toBe('line_note');
    expect(r.at).toBe('mtr7Q4a.c_compute2');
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

  it('1: cos 0 taken as 0', () => {
    expect(slipAt('tr7Q1', '1')).toMatchObject(named('tr7_cos_zero'));
  });

  it('2.a: the sign of cos(a − b)', () => {
    expect(slipAt('tr7Q2a', '1+2cos(2x+π/3)')).toMatchObject(named('tr7_cos_diff_sign'));
  });

  it('2.a: cos and sin of π/3 swapped', () => {
    expect(slipAt('tr7Q2a', '1+2cos(2x-π/6)')).toMatchObject(named('tr7_pi3_pi6'));
  });

  it('3.a: 1 + cos 2x read as 2sin²x', () => {
    expect(slipAt('tr7Q3a', '2sin(x)^2+2sqrt(3)sin(x)cos(x)')).toMatchObject(named('tr7_one_plus_cos_sin'));
  });

  it('4.a: cos(−π/6) taken as −cos(π/6)', () => {
    expect(slipAt('tr7Q4a', '1-sqrt(3)')).toMatchObject(named('tr7_cos_odd'));
  });

  it('4.b: the sign in the numerator', () => {
    expect(slipAt('tr7Q4b', '(sqrt(6)-sqrt(2))/4')).toMatchObject(named('tr7_conj_sign'));
  });

  it('2.b: a wrong bound is not credited, and the step stays', () => {
    const before = stepsOf('tr7Q2b');
    const r = playOn(ID, 'tr7Q2b', [before[0]!, line('f(x)=1+2cos(2x-π/3)<=2')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mtr7Q2b.c_compare');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'tr7Q2b', [pick('k_pos'), pick(rightCard('tr7Q2b', 'c_rewrite'))]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mtr7Q2b.c_compare');
  });
});
