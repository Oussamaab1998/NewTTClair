/**
 * 4s-reciproques-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the similar questions), the plan's typical slips named at once
 * (docs/exercises/4S-RECIPROQUES-EX2.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine: the limits, f′(x), J, f⁻¹(0),
 * (f⁻¹)′(0), the tangent, f⁻¹(x), (f⁻¹)′(x) and g(0) are the graphs' own
 * references and goals. A curve after the last card is looked at (a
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

const ID = '4s-reciproques-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'rc21a',
  'rc21b1',
  'rc21b2',
  'rc22a',
  'rc22b',
  'rc23a',
  'rc23b',
  'rc24a',
  'rc24b1',
  'rc24b2',
  'rc25a',
  'rc25b',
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
  rc21a: [
    line('lim(x→+∞)f(x)=lim(x→+∞)sqrt(x)(sqrt(x)-2)'),
    line('lim(x→+∞)sqrt(x)(sqrt(x)-2)=+∞'),
    pick('k_inf'),
    SEEN,
  ],
  rc21b1: [
    pick('k_ok'),
    line('1/(2sqrt(x))'),
    line('1-2*1/(2sqrt(x))=1-1/sqrt(x)'),
  ],
  rc21b2: [pick('k_pos'), pick('k_ends'), pick('k_inc'), SEEN],
  rc22a: [
    pick('k_ok'),
    line('1-2sqrt(1)=-1'),
    line('lim(x→+∞)f(x)=+∞'),
    pick('k_J'),
    pick('k_ok'),
  ],
  rc22b: [
    line('(4)'),
    line('1-1/sqrt(4)=1/2'),
    line('1/(1/2)=2'),
    line('2(x-0)+4=2x+4'),
    pick('k_ok'),
  ],
  rc23a: [pick('k_ok'), line('(sqrt(x)-1)^2-1=x-2sqrt(x)+1-1'), pick('k_ok')],
  rc23b: [
    pick('k_ok'),
    pick('k_ok'),
    line('(1+sqrt(x+1))^2=x+2+2sqrt(x+1)'),
    pick('k_ok'),
  ],
  rc24a: [
    line(
      'lim(x→-1⁺)(x+2+2sqrt(x+1)-1)/(x+1)=lim(x→-1⁺)(1+2/sqrt(x+1))',
    ),
    line('lim(x→-1⁺)(1+2/sqrt(x+1))=+∞'),
    pick('k_vert'),
  ],
  rc24b1: [
    pick('k_ok'),
    line('1/(2sqrt(x+1))'),
    line('1+2*1/(2sqrt(x+1))=1+1/sqrt(x+1)'),
  ],
  rc24b2: [pick('k_ok'), line('1+1/sqrt(0+1)=2'), pick('k_ok')],
  rc25a: [
    line('x-2sqrt(x)-x=-2sqrt(x)'),
    line('-2sqrt(x)<0'),
    pick('k_below'),
    SEEN,
  ],
  rc25b: [pick('k_ok'), line('4-2sqrt(4)=0'), pick('k_ok'), SEEN],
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
  rc21a: [
    [
      'lim(x→+∞)g(x)=lim(x→+∞)sqrt(x)(sqrt(x)-4)',
      'lim(x→+∞)sqrt(x)(sqrt(x)-4)=+∞',
    ],
    [
      'lim(x→+∞)h(x)=lim(x→+∞)sqrt(x)(2sqrt(x)-3)',
      'lim(x→+∞)sqrt(x)(2sqrt(x)-3)=+∞',
    ],
  ],
  rc21b1: [
    ['1/(2sqrt(x))', '1-4*1/(2sqrt(x))=1-2/sqrt(x)'],
    ['1/(2sqrt(x))', '2-6*1/(2sqrt(x))=2-3/sqrt(x)'],
  ],
  rc21b2: null,
  rc22a: [
    ['4-4sqrt(4)=-4', 'lim(x→+∞)g(x)=+∞'],
    ['4sqrt(4)-4=4', 'lim(x→+∞)h(x)=-∞'],
  ],
  rc22b: [
    ['(9)', '1-2/sqrt(9)=1/3', '1/(1/3)=3', '3(x+3)+9=3x+18'],
    ['(4)', '1+1/(2sqrt(4))=5/4', '1/(5/4)=4/5', '4/5(x-6)+4=4/5x-4/5'],
  ],
  rc23a: [
    ['(sqrt(x)-2)^2-4=x-4sqrt(x)+4-4'],
    ['(sqrt(x)+1)^2-1=x+2sqrt(x)+1-1'],
  ],
  rc23b: [
    ['(2+sqrt(x+4))^2=x+8+4sqrt(x+4)'],
    ['(sqrt(x+1)-1)^2=x+2-2sqrt(x+1)'],
  ],
  rc24a: [
    [
      'lim(x→-4⁺)(x+8+4sqrt(x+4)-4)/(x+4)=lim(x→-4⁺)(1+4/sqrt(x+4))',
      'lim(x→-4⁺)(1+4/sqrt(x+4))=+∞',
    ],
    [
      'lim(x→-2⁺)(x+sqrt(x+2)+2)/(x+2)=lim(x→-2⁺)(1+1/sqrt(x+2))',
      'lim(x→-2⁺)(1+1/sqrt(x+2))=+∞',
    ],
  ],
  rc24b1: [
    ['1/(2sqrt(x+4))', '1+4*1/(2sqrt(x+4))=1+2/sqrt(x+4)'],
    ['1/(2sqrt(x+1))', '1-2*1/(2sqrt(x+1))=1-1/sqrt(x+1)'],
  ],
  rc24b2: [['1+2/sqrt(-3+4)=3'], ['1-1/sqrt(3+1)=1/2']],
  rc25a: [
    ['x-4sqrt(x)-x=-4sqrt(x)', '-4sqrt(x)<0'],
    ['x+2sqrt(x)-x=2sqrt(x)', '2sqrt(x)>0'],
  ],
  rc25b: [['9-4sqrt(9)=-3'], ['16-6sqrt(16)=-8']],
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

  it('1.b.i: (√x)′ written 1/√x', () => {
    expect(slipAt('rc21b1', 2, '1-2/sqrt(x)')).toEqual(
      named('rc2_sqrt_half'),
    );
  });

  it('2.b: the slope not inverted, and the point forgotten', () => {
    expect(slipAt('rc22b', 3, '1/2x+4')).toEqual(
      named('rc2_slope_not_inverted'),
    );
    expect(slipAt('rc22b', 3, '2x')).toEqual(named('rc2_point_forgotten'));
  });

  it('3.a: the middle term of the square forgotten', () => {
    expect(slipAt('rc23a', 1, 'x-2')).toEqual(
      named('rc2_square_forgot_middle'),
    );
  });

  it('3.b: the negative root kept', () => {
    expect(slipAt('rc23b', 2, 'x+2-2sqrt(x+1)')).toEqual(
      named('rc2_minus_root'),
    );
  });

  it('4.b.i: u′ lost in (√(x + 1))′', () => {
    expect(slipAt('rc24b1', 2, '1+2/sqrt(x+1)')).toEqual(
      named('rc2_inner_lost'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'rc22a', [pick('k_der'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mrc22a.c_start');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['rc21a', 0],
    ['rc21b1', 2],
    ['rc21b2', 0],
    ['rc22a', 1],
    ['rc22b', 2],
    ['rc23a', 1],
    ['rc23b', 2],
    ['rc24a', 1],
    ['rc24b1', 1],
    ['rc24b2', 1],
    ['rc25a', 0],
    ['rc25b', 1],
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
