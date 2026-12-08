/**
 * 4s-suites-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/4S-SUITES-EX1.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * The values are never decided here: a line is the student's work, and the
 * board credits it only when the sequence engine agrees (`seq_*` templates:
 * terms by `termExact`, the ratio by `natureOf`, limits by `confirmsLimit`,
 * the threshold on the whole-number grid). Where a line ends on a graph goal
 * (the closed form of Sₙ, a limit value) it is read from the graph.
 *
 * Pack E limits met (plan, «Pack E findings»): a limit line substitutes 0 for
 * vₙ («lim uₙ = 2(1 + 0)/(1 − 0) = 2»), since a `seq_lines` limit step reads
 * only its target's names; the identity of 2.c is written from the vₙ side.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-nombre-derive-ex5.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-suites-ex1';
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
  'su2Q1a',
  'su2Q1b',
  'su2Q2a',
  'su2Q2b',
  'su2Q2c1',
  'su2Q2c2',
  'su2Q3a',
  'su2Q3b',
  'su2Q4',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** The nodes of a frame's graph (a step's frame or a similar question). */
const nodesOf = (q: Q, frame: string): GraphNode[] =>
  graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes;

/** The first goal of the graph's line node on a card (a closed form). */
function goalOn(q: Q, frame: string): string {
  const n = nodesOf(q, frame).find(x => x.expr?.goals.length);
  if (!n) {
    throw new Error(`${q}/${frame}: no line node with a goal`);
  }
  return n.expr!.goals[0]!;
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  su2Q1a: () => [
    pick('k_ok'),
    line('u(1)=(3+4)/(3+1)=7/4'),
    line('u(2)=(7/4+4)/(7/4+1)=23/11'),
  ],
  su2Q1b: () => [
    line('u(0)=3>0'),
    line('u(n+1)=(u(n)+4)/(u(n)+1)>0'),
    pick('k_ok'),
  ],
  su2Q2a: () => [
    pick('k_ok'),
    line('v(n+1)=(2-u(n))/(3(u(n)+2))=(-1/3)v(n)'),
    line('v(0)=(3-2)/(3+2)=1/5'),
  ],
  su2Q2b: () => [
    pick('k_ok'),
    line('v(n)=(1/5)(-1/3)^n'),
    line('v(1)=(1/5)(-1/3)=-1/15'),
  ],
  su2Q2c1: () => [
    pick('k_ok'),
    line(
      '2(1+v(n))/(1-v(n))=(2(u(n)+2)+2(u(n)-2))/((u(n)+2)-(u(n)-2))=u(n)',
    ),
    pick('k_ok'),
  ],
  su2Q2c2: () => [
    pick('k_ok'),
    line(`${LIM}v(n)=0`),
    line(`${LIM}u(n)=(2(1+0))/(1-0)=2`),
  ],
  su2Q3a: () => [
    pick('k_ok'),
    pick('k_ok'),
    line(`S(n)=(1/5)(1-(-1/3)^(n+1))/(4/3)=${goalOn('su2Q3a', 'c_sum')}`),
  ],
  su2Q3b: () => [
    pick('k_ok'),
    line(`${LIM}(-1/3)^(n+1)=0`),
    line(`${LIM}S(n)=(3/20)(1-0)=3/20`),
  ],
  su2Q4: () => [
    line('(1/5)(1/3)^n'),
    line(['(1/5)(1/3)^n<1/10000', '3^n>2000', 'n>=7'].join(IFF)),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  su2Q1a: ['pick_ok', 'credit', 'credit'],
  su2Q1b: ['credit', 'credit', 'pick_ok'],
  su2Q2a: ['pick_ok', 'credit', 'credit'],
  su2Q2b: ['pick_ok', 'credit', 'credit'],
  su2Q2c1: ['pick_ok', 'credit', 'pick_ok'],
  su2Q2c2: ['pick_ok', 'credit', 'credit'],
  su2Q3a: ['pick_ok', 'pick_ok', 'credit'],
  su2Q3b: ['pick_ok', 'credit', 'credit'],
  su2Q4: ['credit', 'credit', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines. A (same): u₀ = 1,
 * uₙ₊₁ = (uₙ + 6)/(uₙ + 2), vₙ = (uₙ − 2)/(uₙ + 3). B (twist): u₀ = 2,
 * uₙ₊₁ = (3uₙ + 2)/(uₙ + 4), vₙ = (uₙ − 1)/(uₙ + 2), and uₙ ≥ 1 on 1.b.
 */
const SIMILAR: Record<Q, () => [string[], string[]]> = {
  su2Q1a: () => [
    ['u(1)=(1+6)/(1+2)=7/3', 'u(2)=(7/3+6)/(7/3+2)=25/13'],
    ['u(1)=(6+2)/(2+4)=4/3', 'u(2)=(4+2)/(4/3+4)=9/8'],
  ],
  su2Q1b: () => [
    ['u(0)=1>0', 'u(n+1)=(u(n)+6)/(u(n)+2)>0'],
    ['u(0)=2>=1', 'u(n+1)=(3u(n)+2)/(u(n)+4)=1+(2u(n)-2)/(u(n)+4)>=1'],
  ],
  su2Q2a: () => [
    ['v(n+1)=(2-u(n))/(4(u(n)+3))=(-1/4)v(n)', 'v(0)=(1-2)/(1+3)=-1/4'],
    ['v(n+1)=(2u(n)-2)/(5(u(n)+2))=(2/5)v(n)', 'v(0)=(2-1)/(2+2)=1/4'],
  ],
  su2Q2b: () => [
    ['v(n)=(-1/4)(-1/4)^n', 'v(1)=(-1/4)(-1/4)=1/16'],
    ['v(n)=(1/4)(2/5)^n', 'v(1)=(1/4)(2/5)=1/10'],
  ],
  su2Q2c1: () => [
    [
      '(3v(n)+2)/(1-v(n))=(3(u(n)-2)+2(u(n)+3))/((u(n)+3)-(u(n)-2))=u(n)',
    ],
    ['(1+2v(n))/(1-v(n))=((u(n)+2)+2(u(n)-1))/((u(n)+2)-(u(n)-1))=u(n)'],
  ],
  su2Q2c2: () => [
    [`${LIM}v(n)=0`, `${LIM}u(n)=(3*0+2)/(1-0)=2`],
    [`${LIM}v(n)=0`, `${LIM}u(n)=(1+2*0)/(1-0)=1`],
  ],
  su2Q3a: () => [
    [`S(n)=(-1/4)(1-(-1/4)^(n+1))/(5/4)=${goalOn('su2Q3a', 'sim_same')}`],
    [`S(n)=(1/4)(1-(2/5)^(n+1))/(3/5)=${goalOn('su2Q3a', 'sim_twist')}`],
  ],
  su2Q3b: () => [
    [`${LIM}(-1/4)^(n+1)=0`, `${LIM}S(n)=(-1/5)(1-0)=-1/5`],
    [`${LIM}(2/5)^(n+1)=0`, `${LIM}S(n)=(5/12)(1-0)=5/12`],
  ],
  su2Q4: () => [
    ['(1/4)^(n+1)', ['(1/4)^(n+1)<1/1000', '4^(n+1)>1000', 'n>=4'].join(IFF)],
    ['(1/4)(2/5)^n', ['(1/4)(2/5)^n<1/500', '(5/2)^n>125', 'n>=6'].join(IFF)],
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

  it('2.a: the sign of the ratio lost', () => {
    // Written alone: after a right middle, a slip gets only a line_note.
    expect(slipAt('su2Q2a', 1, 'v(n+1)=(1/3)v(n)')).toEqual(
      named('su2_ratio_sign'),
    );
  });

  it('3.a: n terms counted instead of n + 1', () => {
    expect(slipAt('su2Q3a', 2, 'S(n)=(3/20)(1-(-1/3)^n)')).toEqual(
      named('su2_sum_count'),
    );
  });

  it('3.b: the sum read as going to 0 like its terms', () => {
    expect(slipAt('su2Q3b', 2, `${LIM}S(n)=0`)).toEqual(
      named('su2_sum_limit_zero'),
    );
  });

  it('4: the sign kept inside the absolute value', () => {
    expect(slipAt('su2Q4', 0, '(1/5)(-1/3)^n')).toEqual(
      named('su2_abs_kept_sign'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'su2Q4', [
      ...STEPS.su2Q4().slice(0, 2),
      pick('k_six'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('msu2Q4.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['su2Q1a', 1],
    ['su2Q1b', 1],
    ['su2Q2a', 1],
    ['su2Q2b', 1],
    ['su2Q2c1', 1],
    ['su2Q2c2', 2],
    ['su2Q3a', 2],
    ['su2Q3b', 1],
    ['su2Q4', 1],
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
