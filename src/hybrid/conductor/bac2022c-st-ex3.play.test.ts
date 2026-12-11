/**
 * bac2022c-st-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named at once
 * (docs/exercises/BAC2022C-ST-EX3.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * The values are never decided here: a line is the student's work, and the
 * board credits it only when the sequence engine agrees (`seq_*` templates,
 * `fn_equiv` for ℓ = f(ℓ) written in x).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-suites-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2022c-st-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b22st3Q1a',
  'b22st3Q1b',
  'b22st3Q1c',
  'b22st3Q1d',
  'b22st3Q2a',
  'b22st3Q2b',
  'b22st3Q2c',
  'b22st3Q3a',
  'b22st3Q3b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b22st3Q1a: () => [
    line('0<u(0)=3/2<2'),
    line('u(n+1)=sqrt(3u(n)^2+4)/2<sqrt(16)/2=2'),
    line('u(n+1)=sqrt(3u(n)^2+4)/2>0'),
  ],
  b22st3Q1b: () => [
    pick('k_ok'),
    line('u(n+1)^2-u(n)^2=(3u(n)^2+4)/4-u(n)^2=(4-u(n)^2)/4'),
    pick('k_ok'),
  ],
  b22st3Q1c: () => [
    pick('k_ok'),
    line('u(n+1)^2-u(n)^2=(4-u(n)^2)/4>0'),
    line('u(n+1)-u(n)=(u(n+1)^2-u(n)^2)/(u(n+1)+u(n))>0'),
    pick('k_ok'),
  ],
  b22st3Q1d: () => [
    pick('k_ok'),
    line(['sqrt(3x^2+4)/2=x', '3x^2+4=4x^2', 'x^2=4', 'x=2'].join(IFF)),
    pick('k_ok'),
  ],
  b22st3Q2a: () => [
    pick('k_ok'),
    line('v(n+1)=u(n+1)^2-4=(3u(n)^2+4)/4-4=(3u(n)^2-12)/4=(3/4)(u(n)^2-4)=(3/4)v(n)'),
    line('v(0)=u(0)^2-4=9/4-4=-7/4'),
  ],
  b22st3Q2b: () => [
    pick('k_ok'),
    line('v(n)=v(0)(3/4)^n=(-7/4)(3/4)^n'),
    line('v(1)=(-7/4)(3/4)=-21/16'),
  ],
  b22st3Q2c: () => [
    pick('k_ok'),
    line('u(n)=sqrt(v(n)+4)=sqrt(4-(7/4)(3/4)^n)'),
    pick('k_ok'),
  ],
  b22st3Q3a: () => [
    pick('k_ok'),
    pick('k_ok'),
    line('S(n)=4(n+1)+v(0)(1-(3/4)^(n+1))/(1-3/4)=4(n+1)-7(1-(3/4)^(n+1))'),
  ],
  b22st3Q3b: () => [
    pick('k_ok'),
    line('lim(n→+∞)(3/4)^(n+1)=0'),
    line('lim(n→+∞)S(n)/n=lim(n→+∞)(-7(1-(3/4)^(n+1))/n+4+4/n)=0+4=4'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  b22st3Q1a: ['credit', 'credit', 'credit'],
  b22st3Q1b: ['pick_ok', 'credit', 'pick_ok'],
  b22st3Q1c: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  b22st3Q1d: ['pick_ok', 'credit', 'pick_ok'],
  b22st3Q2a: ['pick_ok', 'credit', 'credit'],
  b22st3Q2b: ['pick_ok', 'credit', 'credit'],
  b22st3Q2c: ['pick_ok', 'credit', 'pick_ok'],
  b22st3Q3a: ['pick_ok', 'pick_ok', 'credit'],
  b22st3Q3b: ['pick_ok', 'credit', 'credit'],
};

/**
 * Each similar question solved alone, his lines. A (same): u₀ = 1,
 * uₙ₊₁ = √(5uₙ² + 36)/3, ℓ = 3, vₙ = uₙ² − 9 (q = 5/9). B (twist): u₀ = 6,
 * uₙ₊₁ = √(uₙ² + 27)/2, decreasing, ℓ = 3, vₙ = uₙ² − 9 (q = 1/4).
 */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  b22st3Q1a: () => [
    ['0<u(0)=1<=3', 'u(n+1)=sqrt(5u(n)^2+36)/3<=sqrt(81)/3=3', 'u(n+1)=sqrt(5u(n)^2+36)/3>0'],
    ['3<=u(0)=6<=6', 'u(n+1)=sqrt(u(n)^2+27)/2<=sqrt(63)/2<=6', 'u(n+1)=sqrt(u(n)^2+27)/2>=sqrt(36)/2=3'],
  ],
  b22st3Q1b: () => [
    ['u(n+1)^2-u(n)^2=(5u(n)^2+36)/9-u(n)^2=(36-4u(n)^2)/9'],
    ['u(n+1)^2-u(n)^2=(u(n)^2+27)/4-u(n)^2=(27-3u(n)^2)/4'],
  ],
  b22st3Q1c: () => [
    ['u(n+1)^2-u(n)^2=(36-4u(n)^2)/9>0', 'u(n+1)-u(n)=(u(n+1)^2-u(n)^2)/(u(n+1)+u(n))>0'],
    ['u(n+1)^2-u(n)^2=(27-3u(n)^2)/4<0', 'u(n+1)-u(n)=(u(n+1)^2-u(n)^2)/(u(n+1)+u(n))<0'],
  ],
  b22st3Q1d: () => [
    [['sqrt(5x^2+36)/3=x', '5x^2+36=9x^2', 'x^2=9', 'x=3'].join(IFF)],
    [['sqrt(x^2+27)/2=x', 'x^2+27=4x^2', 'x^2=9', 'x=3'].join(IFF)],
  ],
  b22st3Q2a: () => [
    ['v(n+1)=u(n+1)^2-9=(5u(n)^2+36)/9-9=(5u(n)^2-45)/9=(5/9)(u(n)^2-9)=(5/9)v(n)', 'v(0)=u(0)^2-9=1-9=-8'],
    ['v(n+1)=u(n+1)^2-9=(u(n)^2+27)/4-9=(u(n)^2-9)/4=(1/4)v(n)', 'v(0)=u(0)^2-9=36-9=27'],
  ],
  b22st3Q2b: () => [
    ['v(n)=v(0)(5/9)^n=-8(5/9)^n', 'v(1)=-8(5/9)=-40/9'],
    ['v(n)=v(0)(1/4)^n=27(1/4)^n', 'v(1)=27(1/4)=27/4'],
  ],
  b22st3Q2c: () => [
    ['u(n)=sqrt(v(n)+9)=sqrt(9-8(5/9)^n)'],
    ['u(n)=sqrt(v(n)+9)=sqrt(9+27(1/4)^n)'],
  ],
  b22st3Q3a: () => [
    ['S(n)=9(n+1)+v(0)(1-(5/9)^(n+1))/(1-5/9)=9(n+1)-18(1-(5/9)^(n+1))'],
    ['S(n)=9(n+1)+v(0)(1-(1/4)^(n+1))/(1-1/4)=9(n+1)+36(1-(1/4)^(n+1))'],
  ],
  b22st3Q3b: () => [
    ['lim(n→+∞)(5/9)^(n+1)=0', 'lim(n→+∞)S(n)/n=lim(n→+∞)(-18(1-(5/9)^(n+1))/n+9+9/n)=0+9=9'],
    ['lim(n→+∞)(1/4)^(n+1)=0', 'lim(n→+∞)S(n)/n=lim(n→+∞)(36(1-(1/4)^(n+1))/n+9+9/n)=0+9=9'],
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

  it('1.b: the 2 of the denominator not squared', () => {
    expect(slipAt('b22st3Q1b', 1, 'u(n+1)^2-u(n)^2=(3u(n)^2+4)/2-u(n)^2')).toEqual({
      reason: 'slip_first',
      slip: 'b22st3_square_half',
    });
  });

  it('2.a: the ratio upside down', () => {
    expect(slipAt('b22st3Q2a', 1, 'v(n+1)=(4/3)v(n)')).toEqual({
      reason: 'slip_first',
      slip: 'b22st3_ratio_inverted',
    });
  });

  it('1.b: the goal copied bare is not credited', () => {
    const r = playOn(ID, 'b22st3Q1b', [
      ...STEPS.b22st3Q1b().slice(0, 1),
      line('u(n+1)^2-u(n)^2=(4-u(n)^2)/4'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'b22st3Q1d', [
      ...STEPS.b22st3Q1d().slice(0, 2),
      pick('k_two'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mb22st3Q1d.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['b22st3Q1a', 1],
    ['b22st3Q1b', 1],
    ['b22st3Q1c', 2],
    ['b22st3Q1d', 1],
    ['b22st3Q2a', 1],
    ['b22st3Q2b', 1],
    ['b22st3Q2c', 1],
    ['b22st3Q3a', 2],
    ['b22st3Q3b', 2],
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
