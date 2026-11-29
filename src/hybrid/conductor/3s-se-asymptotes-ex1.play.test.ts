/**
 * 3s-se-asymptotes-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), and «ما نعرفش» on a first step.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed when the graph was built (read
 * back with `limitReveal`), and a rewrite or inequality line ends on its
 * graph's goal. The steps before a goal are his work (a calculation). A
 * curve after the last card is looked at (a component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const ID = '3s-se-asymptotes-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'la1A1a',
  'la1A1b',
  'la1A1c',
  'la1A1d1',
  'la1A1d2',
  'la1A3a',
  'la1A3b1',
  'la1A3b2',
  'la1B1',
  'la1B2a',
  'la1B2b',
  'la1B2c',
  'la1B2d',
  'la1B3a1',
  'la1B3a2',
  'la1B3b',
  'la1B3c',
  'la1B4a',
  'la1B4b',
  'la1B4c',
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

function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The whole limit line the engine confirmed (no forme indéterminée). */
const limitLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_limit', 'limit').limit!);
/** The rewriting alone, for the rewrite card. */
const rewriteLine = (q: Q): string =>
  limitReveal(nodeOf(q, 'c_rewrite', 'limit_form').limit!);
/** The engine's limit value as he writes it. */
const limitValue = (q: Q): string => {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
};
/** The first goal of an expression node. */
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
/** The goal of an equivalence chain. */
const equivGoal = (q: Q): string =>
  (nodeOf(q, 'c_solve', 'equiv').relation as unknown as { goals: string[] })
    .goals[0]!;

const fi = (q: Q, interpret: string): StudentAct[] => [
  line(rewriteLine(q)),
  line(limitValue(q)),
  pick(interpret),
];
const noFi = (q: Q, interpret: string): StudentAct[] => [
  pick('k_ok'),
  line(limitLine(q)),
  pick(interpret),
];

/** His acts to the recipe; a curve frame after the last card is passed with «continue». */
const STEPS_RAW: Record<Q, () => StudentAct[]> = {
  la1A1a: () => noFi('la1A1a', 'k_up'),
  la1A1b: () => fi('la1A1b', 'k_h'),
  la1A1c: () => fi('la1A1c', 'k_down'),
  la1A1d1: () => noFi('la1A1d1', 'k_down'),
  la1A1d2: () => noFi('la1A1d2', 'k_v'),
  la1A3a: () => [
    pick('k_conj'),
    line(
      `sqrt(x^2+4x)-x=(x^2+4x-x^2)/(sqrt(x^2+4x)+x)=${goalOf(
        'la1A3a',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_div'),
  ],
  la1A3b1: () => fi('la1A3b1', 'k_gap'),
  la1A3b2: () => fi('la1A3b2', 'k_obl'),
  la1B1: () => [
    pick('k_split'),
    line(
      `(2x^2-3x-1)/(x-2)=((2x+1)(x-2)+1)/(x-2)=${goalOf(
        'la1B1',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_ok'),
  ],
  la1B2a: () => fi('la1B2a', 'k_ok'),
  la1B2b: () => fi('la1B2b', 'k_ok'),
  la1B2c: () => noFi('la1B2c', 'k_down'),
  la1B2d: () => noFi('la1B2d', 'k_v'),
  la1B3a1: () => fi('la1B3a1', 'k_obl'),
  la1B3a2: () => fi('la1B3a2', 'k_obl'),
  la1B3b: () => [
    pick('k_diff'),
    line(`1/(x-2)>0⇔x-2>0⇔${equivGoal('la1B3b')}`),
    pick('k_ok'),
  ],
  la1B3c: () => [
    pick('k_abs'),
    line(`1/abs(x-2)<0.01⇔${equivGoal('la1B3c')}`),
    pick('k_ok'),
  ],
  la1B4a: () => [
    pick('k_both'),
    line(`2*2+1=${goalOf('la1B4a', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  la1B4b: () => [
    pick('k_mid'),
    line(`2*2-x=${goalOf('la1B4b', 'c_rewrite', 'rewrite_line')}`),
    pick('k_ok'),
  ],
  la1B4c: () => [
    pick('k_calc'),
    line(
      `2(4-x)+1+1/((4-x)-2)=9-2x-1/(x-2)=${goalOf(
        'la1B4c',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_centre'),
  ],
};

const hasPlot = (q: Q): boolean =>
  ctxFor(ID, q).frames.has(`${methodOf(q)}.x_plot`);
const STEPS: Record<Q, () => StudentAct[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    () => [...STEPS_RAW[q](), ...(hasPlot(q) ? [SEEN] : [])],
  ]),
) as Record<Q, () => StudentAct[]>;

const FI_REASONS = ['credit', 'credit', 'pick_ok'];
const PICK_LINE_PICK = ['pick_ok', 'credit', 'pick_ok'];
const REASONS: Record<Q, string[]> = Object.fromEntries(
  QUESTIONS.map(q => [
    q,
    [
      ...(STEPS_RAW[q]()[0]!.kind === 'line' ? FI_REASONS : PICK_LINE_PICK),
      ...(hasPlot(q) ? ['component_result'] : []),
    ],
  ]),
) as Record<Q, string[]>;

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** Similar questions of rewrite and inequality steps: his calculation, ending on the goal. */
const SIMILAR_LINES: Record<string, string[]> = {
  'mla1A3a.sim_same': [
    'sqrt(x^2+6x)-x=(x^2+6x-x^2)/(sqrt(x^2+6x)+x)=6x/(sqrt(x^2+6x)+x)',
  ],
  'mla1A3a.sim_twist': [
    'x-sqrt(x^2-2x)=(x^2-(x^2-2x))/(x+sqrt(x^2-2x))=2x/(x+sqrt(x^2-2x))',
  ],
  'mla1B1.sim_same': ['(3x^2-5x+1)/(x-1)=((3x-2)(x-1)-1)/(x-1)=3x-2-1/(x-1)'],
  'mla1B1.sim_twist': ['(x^2+x+3)/(x+1)=(x(x+1)+3)/(x+1)=x+3/(x+1)'],
  'mla1B3b.sim_same': ['1/(x-1)>0⇔x-1>0⇔x>1'],
  'mla1B3b.sim_twist': ['-2/(x+3)>0⇔x+3<0⇔x<-3'],
  'mla1B3c.sim_same': ['1/abs(x-3)<0.1⇔abs(x-3)>10'],
  'mla1B3c.sim_twist': ['2/abs(x+1)<0.01⇔abs(x+1)>200'],
  'mla1B4a.sim_same': ['3*1-2=1'],
  'mla1B4a.sim_twist': ['-(-3)+4=7'],
  'mla1B4b.sim_same': ['2*1-x=2-x'],
  'mla1B4b.sim_twist': ['2*(-3)-x=-6-x'],
  'mla1B4c.sim_same': ['3(2-x)-2-1/((2-x)-1)=4-3x+1/(x-1)=2-(3x-2-1/(x-1))'],
  'mla1B4c.sim_twist': [
    '-(-6-x)+4+2/((-6-x)+3)=10+x-2/(x+3)=14-(-x+4+2/(x+3))',
  ],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit && n.limit.stage === 'value' ? [limitReveal(n.limit)] : [],
  );
}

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
  it('loads, with its warm-up, every part in order', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([
      ...QUESTIONS,
    ]);
    expect(
      entry.result.loaded.exercise.warmup?.start.length,
    ).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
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
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );

      const sims = ['sim_same', 'sim_twist']
        .map(s => `${m}.${s}`)
        .filter(id => ctx.frames.has(id));
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((id): StudentAct[] => [
          ...similarLines(ctx, id).map(line),
          { kind: 'continue' },
        ]),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['la1A1b', 'la1B1'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});
