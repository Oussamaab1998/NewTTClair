/**
 * 3s-limites-suites-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-LIMITES-SUITES-EX3.md), «ما نعرفش» to the third level,
 * and every node of a question's graph named in its own words.
 *
 * The values are never decided here: a line is the student's work, and the
 * board credits it only when the sequence engine agrees (`seq_*` templates:
 * terms by `termExact`, the ratio by `natureOf`, closed forms on the engine's
 * terms, limits by `confirmsLimit`, the threshold on the whole-number grid).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-suites-ex1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-limites-suites-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';
const LIM = 'lim(n→+∞)';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'ls3Q1a',
  'ls3Q1b',
  'ls3Q2a',
  'ls3Q2b',
  'ls3Q2c',
  'ls3Q3',
  'ls3Q4a',
  'ls3Q4b',
  'ls3Q5',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  ls3Q1a: () => [
    pick('k_ok'),
    line('u(1)=(1/2)(1)+3=7/2'),
    line('u(2)=(1/2)(7/2)+3=19/4'),
  ],
  ls3Q1b: () => [
    line('u(1)-u(0)=7/2-1=5/2'),
    line('u(2)-u(1)=19/4-7/2=5/4'),
    line('u(2)/u(1)=(19/4)/(7/2)=19/14'),
    pick('k_ok'),
  ],
  ls3Q2a: () => [
    pick('k_ok'),
    line('v(n+1)=u(n+1)-6=(1/2)u(n)+3-6=(1/2)(u(n)-6)=(1/2)v(n)'),
    line('v(0)=u(0)-6=1-6=-5'),
  ],
  ls3Q2b: () => [
    pick('k_ok'),
    line('v(n)=v(0)(1/2)^n=-5(1/2)^n'),
    line('u(n)=v(n)+6=6-5(1/2)^n'),
  ],
  ls3Q2c: () => [
    pick('k_ok'),
    line(`${LIM}v(n)=0`),
    line(`${LIM}u(n)=6-5×0=6`),
  ],
  ls3Q3: () => [
    line('u(n+1)-u(n)=5(1/2)^n-5(1/2)^(n+1)=5(1/2)^(n+1)'),
    line('u(n+1)-u(n)>0'),
    pick('k_ok'),
  ],
  ls3Q4a: () => [
    pick('k_ok'),
    line('S(n)=v(0)(1-(1/2)^(n+1))/(1-1/2)=-10(1-(1/2)^(n+1))'),
    line(`${LIM}(1/2)^(n+1)=0`),
    line(`${LIM}S(n)=-10(1-0)=-10`),
  ],
  ls3Q4b: () => [
    pick('k_ok'),
    line('w(n)=S(n)+6(n+1)=-10(1-(1/2)^(n+1))+6n+6=6n-4+10(1/2)^(n+1)'),
    line(`${LIM}w(n)=+∞`),
  ],
  ls3Q5: () => [
    pick('k_ok'),
    line(['6-5(1/2)^n>599/100', '5(1/2)^n<1/100', '2^n>500', 'n>=9'].join(IFF)),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  ls3Q1a: ['pick_ok', 'credit', 'credit'],
  ls3Q1b: ['credit', 'credit', 'credit', 'pick_ok'],
  ls3Q2a: ['pick_ok', 'credit', 'credit'],
  ls3Q2b: ['pick_ok', 'credit', 'credit'],
  ls3Q2c: ['pick_ok', 'credit', 'credit'],
  ls3Q3: ['credit', 'credit', 'pick_ok'],
  ls3Q4a: ['pick_ok', 'credit', 'credit', 'credit'],
  ls3Q4b: ['pick_ok', 'credit', 'credit'],
  ls3Q5: ['pick_ok', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines. A (same): u₀ = 2,
 * uₙ₊₁ = (1/3)uₙ + 4, vₙ = uₙ − 6. B (twist, decreasing): u₀ = 5,
 * uₙ₊₁ = (1/4)uₙ + 3, vₙ = uₙ − 4.
 */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  ls3Q1a: () => [
    ['u(1)=(1/3)(2)+4=14/3', 'u(2)=(1/3)(14/3)+4=50/9'],
    ['u(1)=(1/4)(5)+3=17/4', 'u(2)=(1/4)(17/4)+3=65/16'],
  ],
  ls3Q1b: () => [
    [
      'u(1)-u(0)=14/3-2=8/3',
      'u(2)-u(1)=50/9-14/3=8/9',
      'u(2)/u(1)=(50/9)/(14/3)=25/21',
    ],
    [
      'u(1)-u(0)=17/4-5=-3/4',
      'u(2)-u(1)=65/16-17/4=-3/16',
      'u(2)/u(1)=(65/16)/(17/4)=65/68',
    ],
  ],
  ls3Q2a: () => [
    ['v(n+1)=u(n+1)-6=(1/3)u(n)+4-6=(1/3)(u(n)-6)=(1/3)v(n)', 'v(0)=2-6=-4'],
    ['v(n+1)=u(n+1)-4=(1/4)u(n)+3-4=(1/4)(u(n)-4)=(1/4)v(n)', 'v(0)=5-4=1'],
  ],
  ls3Q2b: () => [
    ['v(n)=v(0)(1/3)^n=-4(1/3)^n', 'u(n)=v(n)+6=6-4(1/3)^n'],
    ['v(n)=v(0)(1/4)^n=(1/4)^n', 'u(n)=v(n)+4=4+(1/4)^n'],
  ],
  ls3Q2c: () => [
    [`${LIM}v(n)=0`, `${LIM}u(n)=6-4×0=6`],
    [`${LIM}v(n)=0`, `${LIM}u(n)=4+0=4`],
  ],
  ls3Q3: () => [
    ['u(n+1)-u(n)=4(1/3)^n-4(1/3)^(n+1)=8(1/3)^(n+1)', 'u(n+1)-u(n)>0'],
    ['u(n+1)-u(n)=(1/4)^(n+1)-(1/4)^n=-3(1/4)^(n+1)', 'u(n+1)-u(n)<0'],
  ],
  ls3Q4a: () => [
    [
      'S(n)=v(0)(1-(1/3)^(n+1))/(1-1/3)=-6(1-(1/3)^(n+1))',
      `${LIM}(1/3)^(n+1)=0`,
      `${LIM}S(n)=-6(1-0)=-6`,
    ],
    [
      'S(n)=v(0)(1-(1/4)^(n+1))/(1-1/4)=(4/3)(1-(1/4)^(n+1))',
      `${LIM}(1/4)^(n+1)=0`,
      `${LIM}S(n)=(4/3)(1-0)=4/3`,
    ],
  ],
  ls3Q4b: () => [
    ['w(n)=S(n)+6(n+1)=-6+6(1/3)^(n+1)+6n+6=6n+6(1/3)^(n+1)', `${LIM}w(n)=+∞`],
    [
      'w(n)=S(n)+4(n+1)=4/3-(4/3)(1/4)^(n+1)+4n+4=4n+16/3-(4/3)(1/4)^(n+1)',
      `${LIM}w(n)=+∞`,
    ],
  ],
  ls3Q5: () => [
    [['6-4(1/3)^n>599/100', '4(1/3)^n<1/100', '3^n>400', 'n>=6'].join(IFF)],
    [['4+(1/4)^n<401/100', '(1/4)^n<1/100', '4^n>100', 'n>=4'].join(IFF)],
  ],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q]();
  return [...s[0].map(line), next(), ...s[1].map(line), next()];
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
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
      const steps = STEPS[q]();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      const s = SIMILAR[q]();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s[0].length + s[1].length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s[i]!);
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

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('2.a: the ratio inverted', () => {
    expect(slipAt('ls3Q2a', 1, 'v(n+1)=2v(n)')).toEqual(
      named('ls3_ratio_inverse'),
    );
  });

  it('2.b: the exponent shifted, and the way back to u with the wrong sign', () => {
    expect(slipAt('ls3Q2b', 1, 'v(n)=-5(1/2)^(n+1)')).toEqual(
      named('ls3_power_shift'),
    );
    expect(slipAt('ls3Q2b', 2, 'u(n)=v(n)-6')).toEqual(named('ls3_back_sign'));
  });

  it('2.c: the first term given as the limit', () => {
    expect(slipAt('ls3Q2c', 1, `${LIM}v(n)=-5`)).toEqual(
      named('ls3_limit_first_term'),
    );
  });

  it('3: the difference in the wrong order', () => {
    expect(slipAt('ls3Q3', 0, 'u(n+1)-u(n)=-5(1/2)^(n+1)')).toEqual(
      named('ls3_diff_order'),
    );
  });

  it('4.a: n terms counted instead of n + 1, and the sum read as going to 0', () => {
    expect(slipAt('ls3Q4a', 1, 'S(n)=-10(1-(1/2)^n)')).toEqual(
      named('ls3_sum_count'),
    );
    expect(slipAt('ls3Q4a', 3, `${LIM}S(n)=0`)).toEqual(
      named('ls3_sum_limit_zero'),
    );
  });

  it('4.b: n sixes instead of n + 1', () => {
    expect(slipAt('ls3Q4b', 1, 'w(n)=S(n)+6n')).toEqual(
      named('ls3_count_sixes'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'ls3Q5', [
      ...STEPS.ls3Q5().slice(0, 2),
      pick('k_eight'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mls3Q5.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['ls3Q1a', 1],
    ['ls3Q1b', 2],
    ['ls3Q2a', 1],
    ['ls3Q2b', 2],
    ['ls3Q2c', 1],
    ['ls3Q3', 0],
    ['ls3Q4a', 1],
    ['ls3Q4b', 1],
    ['ls3Q5', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]().slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual([
      'ladder',
      'ladder',
      'ladder',
      'reveal',
    ]);
  });
});
