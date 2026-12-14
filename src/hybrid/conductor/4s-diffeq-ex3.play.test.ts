/**
 * 4s-diffeq-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * similar questions), the plan's typical slips named at once
 * (docs/exercises/4S-DIFFEQ-EX3.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine: the solutions q and p, k, the
 * thresholds in t, p′, the limit, the integral and the mean are the graphs'
 * own references and goals. No question has an extras frame.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-reciproques-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-diffeq-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'dq3A1',
  'dq3A2',
  'dq3A3a',
  'dq3A3b',
  'dq3B1',
  'dq3B2a1',
  'dq3B2a2',
  'dq3B2b',
  'dq3B3a',
  'dq3B3b',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m${q}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, StudentAct[]> = {
  dq3A1: [
    pick('k_ay'),
    line('y(t)=c*e^(-kt)'),
    line('15'),
    line('q(t)=15e^(-kt)'),
    pick('k_ok'),
  ],
  dq3A2: [
    pick('k_60'),
    line('15e^(-k)=9⇔e^(-k)=3/5⇔-k=ln(3/5)⇔k=ln(5/3)'),
    pick('k_ok'),
  ],
  dq3A3a: [
    pick('k_pow'),
    line('15e^(-kt)=15(e^(-k))^t=15*0.6^t'),
    pick('k_ok'),
  ],
  dq3A3b: [
    pick('k_ok'),
    line('15*0.6^t<2⇔0.6^t<2/15⇔t*ln(0.6)<ln(2/15)⇔t>ln(2/15)/ln(0.6)'),
    pick('k_ok'),
  ],
  dq3B1: [
    pick('k_ab'),
    line('y(t)=c*e^(-kt)+3/k'),
    line('-3/k'),
    line('p(t)=-(3/k)e^(-kt)+3/k=(3/k)(1-e^(-kt))'),
    pick('k_ok'),
  ],
  dq3B2a1: [
    pick('k_ok'),
    line("p'(t)=(3/k)(k*e^(-kt))=3e^(-kt)"),
    pick('k_up'),
  ],
  dq3B2a2: [
    pick('k_ok'),
    line('lim(t→+∞)(3/k)(1-e^(-kt))=(3/k)(1-0)=3/k'),
    pick('k_ok'),
  ],
  dq3B2b: [
    pick('k_ok'),
    line(
      '(3/k)(1-e^(-kt))>=5⇔1-e^(-kt)>=5k/3⇔e^(-kt)<=1-5k/3⇔-kt<=ln(1-5k/3)⇔t>=-ln(1-5k/3)/k',
    ),
    pick('k_ok'),
  ],
  dq3B3a: [
    pick('k_ok'),
    line('F(t)=(3/k)(t+e^(-kt)/k)'),
    line('F(10)-F(0)=(3/k)(10+e^(-10k)/k)-(3/k)(1/k)=(3/k)(10-(1-e^(-10k))/k)'),
    pick('k_ok'),
  ],
  dq3B3b: [
    pick('k_ok'),
    line('(1/10)*(3/k)(10-(1-e^(-10k))/k)=(3/k)(1-(1-e^(-10k))/(10k))'),
    pick('k_ok'),
  ],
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
  dq3A1: [
    ['y(t)=c*e^(-kt)', '20', 'q(t)=20e^(-kt)'],
    ['y(t)=c*e^(kt)', '8', 'N(t)=8e^(kt)'],
  ],
  dq3A2: [
    ['20e^(-k)=15⇔e^(-k)=3/4⇔-k=ln(3/4)⇔k=ln(4/3)'],
    ['4e^k=8⇔e^k=2⇔k=ln(2)'],
  ],
  dq3A3a: [['20e^(-kt)=20(e^(-k))^t=20*0.75^t'], ['4e^(kt)=4(e^k)^t=4*2^t']],
  dq3A3b: [
    ['20*0.75^t<3⇔0.75^t<3/20⇔t*ln(0.75)<ln(3/20)⇔t>ln(3/20)/ln(0.75)'],
    ['4*2^t>100⇔2^t>25⇔t*ln(2)>ln(25)⇔t>ln(25)/ln(2)'],
  ],
  dq3B1: [
    ['y(t)=c*e^(-kt)+2/k', '-2/k', 'p(t)=(2/k)(1-e^(-kt))'],
    ['y(t)=c*e^(-kt)+3/k', '1-3/k', 'p(t)=(1-3/k)e^(-kt)+3/k'],
  ],
  dq3B2a1: [
    ["p'(t)=(2/k)(k*e^(-kt))=2e^(-kt)"],
    ["g'(t)=-4*(-1/2)e^(-t/2)=2e^(-t/2)"],
  ],
  dq3B2a2: [
    ['lim(t→+∞)(2/k)(1-e^(-kt))=(2/k)(1-0)=2/k'],
    ['lim(t→+∞)(4-4e^(-t/2))=4-0=4'],
  ],
  dq3B2b: [
    [
      '(2/k)(1-e^(-kt))>=5⇔1-e^(-kt)>=5k/2⇔e^(-kt)<=1-5k/2⇔-kt<=ln(1-5k/2)⇔t>=-ln(1-5k/2)/k',
    ],
    ['4-4e^(-t/2)>=3⇔e^(-t/2)<=1/4⇔-t/2<=ln(1/4)⇔t>=-2ln(1/4)'],
  ],
  dq3B3a: [
    [
      'F(t)=(3/k)(t+e^(-kt)/k)',
      'F(5)-F(0)=(3/k)(5+e^(-5k)/k)-(3/k)(1/k)=(3/k)(5-(1-e^(-5k))/k)',
    ],
    ['F(t)=4t+8e^(-t/2)', 'F(2)-F(0)=8+8e^(-1)-8=8/e'],
  ],
  dq3B3b: [
    ['(1/5)*(3/k)(5-(1-e^(-5k))/k)=(3/k)(1-(1-e^(-5k))/(5k))'],
    ['(1/2)*8/e=4/e'],
  ],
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
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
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

  it('A.1: the sign of a lost (c e^(kt))', () => {
    expect(slipAt('dq3A1', 1, 'y(t)=c*e^(kt)')).toEqual(named('dq3_exp_sign'));
  });

  it('A.3.b: the sense kept when dividing by ln(0,6) < 0', () => {
    expect(
      slipAt(
        'dq3A3b',
        1,
        '15*0.6^t<2⇔0.6^t<2/15⇔t*ln(0.6)<ln(2/15)⇔t<ln(2/15)/ln(0.6)',
      ),
    ).toEqual(named('ineq_direction'));
  });

  it('B.1: the constant solution with the wrong sign', () => {
    expect(slipAt('dq3B1', 1, 'y(t)=c*e^(-kt)-3/k')).toEqual(
      named('dq3_particular_sign'),
    );
  });

  it('B.2.a: a minus lost, and −k forgotten, in (e^(−kt))′', () => {
    expect(slipAt('dq3B2a1', 1, "p'(t)=-3e^(-kt)")).toEqual(
      named('dq3_chain_sign'),
    );
    expect(slipAt('dq3B2a1', 1, "p'(t)=(3/k)e^(-kt)")).toEqual(
      named('dq3_chain_forgot'),
    );
  });

  it('B.3.a: F(0) taken as zero', () => {
    expect(slipAt('dq3B3a', 2, '(3/k)(10+e^(-10k)/k)')).toEqual(
      named('dq3_forgot_lower'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dq3A1', [pick('k_apos'), pick('k_ay')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mdq3A1.c_general');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dq3A1', 0],
    ['dq3A1', 2],
    ['dq3A2', 1],
    ['dq3A3a', 1],
    ['dq3A3b', 1],
    ['dq3B1', 3],
    ['dq3B2a1', 1],
    ['dq3B2a2', 1],
    ['dq3B2b', 0],
    ['dq3B3a', 1],
    ['dq3B3b', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q].slice(0, before),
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
