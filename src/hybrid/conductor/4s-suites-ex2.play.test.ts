/**
 * 4s-suites-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named at once
 * (docs/exercises/4S-SUITES-EX2.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * The values are never decided here: a line is the student's work, and the
 * board credits it only when the sequence engine agrees (`seq_*` templates,
 * `fn_equiv` for ℓ = f(ℓ) written in x).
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

const ID = '4s-suites-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'su1Q1',
  'su1Q2',
  'su1Q3a',
  'su1Q3b',
  'su1Q4a',
  'su1Q4b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  su1Q1: () => [
    line('u(1)=sqrt(3×1+4)=sqrt(7)'),
    line('u(2)=sqrt(3u(1)+4)=sqrt(3sqrt(7)+4)'),
    pick('k_ok'),
  ],
  su1Q2: () => [
    line('0<u(0)=1<4'),
    line('u(n+1)=sqrt(3u(n)+4)<sqrt(16)=4'),
    line('u(n+1)=sqrt(3u(n)+4)>0'),
  ],
  su1Q3a: () => [
    pick('k_ok'),
    line('u(n+1)^2-u(n)^2=3u(n)+4-u(n)^2=(4-u(n))(u(n)+1)'),
    pick('k_ok'),
  ],
  su1Q3b: () => [
    pick('k_ok'),
    line('u(n+1)^2-u(n)^2=(4-u(n))(u(n)+1)>0'),
    pick('k_ok'),
    line('u(n+1)-u(n)=(u(n+1)^2-u(n)^2)/(u(n+1)+u(n))>0'),
  ],
  su1Q4a: () => [pick('k_ok'), line('u(n)<4'), pick('k_ok')],
  su1Q4b: () => [
    pick('k_ok'),
    line(['sqrt(3x+4)=x', '3x+4=x^2', '(x-4)(x+1)=0', 'x=4'].join(IFF)),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  su1Q1: ['credit', 'credit', 'pick_ok'],
  su1Q2: ['credit', 'credit', 'credit'],
  su1Q3a: ['pick_ok', 'credit', 'pick_ok'],
  su1Q3b: ['pick_ok', 'credit', 'pick_ok', 'credit'],
  su1Q4a: ['pick_ok', 'credit', 'pick_ok'],
  su1Q4b: ['pick_ok', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines. A (same): u₀ = 1,
 * uₙ₊₁ = √(2uₙ + 3), ℓ = 3. B (twist): u₀ = 6, uₙ₊₁ = √(uₙ + 2), decreasing, ℓ = 2.
 */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  su1Q1: () => [
    ['u(1)=sqrt(2×1+3)=sqrt(5)', 'u(2)=sqrt(2u(1)+3)=sqrt(2sqrt(5)+3)'],
    ['u(1)=sqrt(6+2)=sqrt(8)', 'u(2)=sqrt(u(1)+2)=sqrt(sqrt(8)+2)'],
  ],
  su1Q2: () => [
    ['0<u(0)=1<=3', 'u(n+1)=sqrt(2u(n)+3)<=sqrt(9)=3', 'u(n+1)=sqrt(2u(n)+3)>0'],
    ['2<=u(0)=6<=6', 'u(n+1)=sqrt(u(n)+2)<=sqrt(8)<=6', 'u(n+1)=sqrt(u(n)+2)>=sqrt(4)=2'],
  ],
  su1Q3a: () => [
    ['u(n+1)^2-u(n)^2=2u(n)+3-u(n)^2=(3-u(n))(u(n)+1)'],
    ['u(n+1)^2-u(n)^2=u(n)+2-u(n)^2=(2-u(n))(u(n)+1)'],
  ],
  su1Q3b: () => [
    [
      'u(n+1)^2-u(n)^2=(3-u(n))(u(n)+1)>0',
      'u(n+1)-u(n)=(u(n+1)^2-u(n)^2)/(u(n+1)+u(n))>0',
    ],
    [
      'u(n+1)^2-u(n)^2=(2-u(n))(u(n)+1)<0',
      'u(n+1)-u(n)=(u(n+1)^2-u(n)^2)/(u(n+1)+u(n))<0',
    ],
  ],
  su1Q4a: () => [['u(n)<=3'], ['u(n)>=2']],
  su1Q4b: () => [
    [['sqrt(2x+3)=x', '2x+3=x^2', '(x-3)(x+1)=0', 'x=3'].join(IFF)],
    [['sqrt(x+2)=x', 'x+2=x^2', '(x-2)(x+1)=0', 'x=2'].join(IFF)],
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

  it('3.a: the square put under the root', () => {
    expect(slipAt('su1Q3a', 1, 'u(n+1)^2-u(n)^2=(3u(n)+4)^2-u(n)^2')).toEqual({
      reason: 'slip_first',
      slip: 'su1_root_square',
    });
  });

  it('3.a: the goal copied bare is not credited', () => {
    const r = playOn(ID, 'su1Q3a', [
      ...STEPS.su1Q3a().slice(0, 1),
      line('u(n+1)^2-u(n)^2=(4-u(n))(u(n)+1)'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'su1Q4b', [
      ...STEPS.su1Q4b().slice(0, 2),
      pick('k_two'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('msu1Q4b.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['su1Q1', 0],
    ['su1Q2', 1],
    ['su1Q3a', 1],
    ['su1Q3b', 1],
    ['su1Q4a', 1],
    ['su1Q4b', 1],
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
