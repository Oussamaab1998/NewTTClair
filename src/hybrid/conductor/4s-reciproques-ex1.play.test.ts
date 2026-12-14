/**
 * 4s-reciproques-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the similar questions), the plan's typical slips named at once
 * (docs/exercises/4S-RECIPROQUES-EX1.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine: the limit, f′(x), f(0), J,
 * f⁻¹(4/5), f⁻¹(x), f⁻¹(1/2), f′(1), (f⁻¹)′(1/2), the tangent and f(2) are the
 * graphs' own references and goals. A curve after the last card is looked at (a
 * component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-derivabilite-ex3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-reciproques-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'rc11a',
  'rc11b1',
  'rc11b2',
  'rc12',
  'rc13',
  'rc14',
  'rc15',
  'rc16',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m${q}`;

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, StudentAct[]> = {
  rc11a: [
    line('lim(x→+∞)1/(1+1/x^2)'),
    line('lim(x→+∞)1/(1+1/x^2)=1'),
    pick('k_asym'),
    SEEN,
  ],
  rc11b1: [
    pick('k_ok'),
    line('2x'),
    line('(2x(x^2+1)-x^2*2x)/(x^2+1)^2=2x/(x^2+1)^2'),
  ],
  rc11b2: [pick('k_pos'), line('0'), pick('k_ends'), pick('k_inc'), SEEN],
  rc12: [
    pick('k_ok'),
    line('0'),
    line('lim(x→+∞)f(x)=1'),
    pick('k_J'),
    SEEN,
    pick('k_ok'),
  ],
  rc13: [pick('k_ok'), pick('k_ok'), line('2'), pick('k_ok'), SEEN],
  rc14: [pick('k_ok'), pick('k_ok'), line('sqrt(x/(1-x))'), pick('k_ok')],
  rc15: [
    line('1'),
    line('1/2'),
    line('2'),
    line('2(x-1/2)+1=2x'),
    pick('k_ok'),
  ],
  rc16: [pick('k_ok'), line('4/5'), pick('k_ok'), pick('k_ok'), SEEN],
};

/** The board's reason for each act: a line credits, a pick is right, a curve is seen. */
const reasonOf = (a: StudentAct): string =>
  a.kind === 'choice'
    ? 'pick_ok'
    : a.kind === 'component'
      ? 'component_result'
      : 'credit';

/** Each similar question solved alone: his lines, ending on the graph's result. */
const SIMILAR: Record<Q, [string[], string[]] | null> = {
  rc11a: [
    ['lim(x→+∞)2/(1+3/x^2)', 'lim(x→+∞)2/(1+3/x^2)=2'],
    ['lim(x→+∞)(1+4/x^2)/(2+1/x^2)', 'lim(x→+∞)(1+4/x^2)/(2+1/x^2)=1/2'],
  ],
  rc11b1: [
    ['2x', '(2x(x^2+4)-x^2*2x)/(x^2+4)^2=8x/(x^2+4)^2'],
    ['2x', '(2x(x^2+1)-(x^2-1)*2x)/(x^2+1)^2=4x/(x^2+1)^2'],
  ],
  rc11b2: null,
  rc12: [
    ['0', 'lim(x→+∞)g(x)=2'],
    ['1', 'lim(x→+∞)h(x)=0'],
  ],
  rc13: [['3'], ['2']],
  rc14: [['sqrt(x/(2-x))'], ['sqrt((1-x)/x)']],
  rc15: [
    ['2', '8/25', '25/8', '25/8(x-8/5)+2=25/8x-3'],
    ['2', '1/4', '4', '4(x-1/2)+2=4x'],
  ],
  rc16: [['8/5'], ['1/2']],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q];
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, not yet reviewed', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q];
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...steps.map(reasonOf)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(SIMILAR[q] ? 2 : 0);
      const all = playOn(ID, q, [...steps, recipeAct(ctx, q), ...similarActs(q)]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      const s = SIMILAR[q];
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q]![i]!);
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
      });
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
});

describe(`${ID}: the plan's slips are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q].slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.b.i: the denominator not squared', () => {
    expect(slipAt('rc11b1', 2, '2x/(x^2+1)')).toEqual(
      named('den_not_squared'),
    );
  });

  it('4: the negative root kept, and the root forgotten', () => {
    expect(slipAt('rc14', 2, '-sqrt(x/(1-x))')).toEqual(
      named('rc1_minus_root'),
    );
    expect(slipAt('rc14', 2, 'x/(1-x)')).toEqual(
      named('rc1_root_forgotten'),
    );
  });

  it('5.b: the slope not inverted, and the point of 𝒞 used', () => {
    expect(slipAt('rc15', 3, '1/2x+3/4')).toEqual(
      named('rc1_slope_not_inverted'),
    );
    expect(slipAt('rc15', 3, '2x-1')).toEqual(named('rc1_point_swapped'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'rc12', [pick('k_der'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mrc12.c_start');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['rc11a', 0],
    ['rc11b1', 2],
    ['rc11b2', 1],
    ['rc12', 1],
    ['rc13', 2],
    ['rc14', 2],
    ['rc15', 3],
    ['rc16', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q].slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
