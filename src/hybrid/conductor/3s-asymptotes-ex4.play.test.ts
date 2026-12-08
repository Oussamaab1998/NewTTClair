/**
 * 3s-asymptotes-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical slips named at once
 * (docs/exercises/3S-ASYMPTOTES-EX4.md), «ما نعرفش» on a first step, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed when the graph was built (read
 * back with `limitReveal`), a rewrite line ends on its graph's goal, a chain
 * of equivalences starts on the graph's `start` and ends on its goals. The
 * steps before a goal are his work (a calculation). A curve after the last
 * card is looked at (a component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-se-asymptotes-ex1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const ID = '3s-asymptotes-ex4';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

const QUESTIONS = [
  'as4Q1a',
  'as4Q1b',
  'as4Q1c',
  'as4Q1d1',
  'as4Q1d2',
  'as4Q1e',
  'as4Q3a1',
  'as4Q3a2',
  'as4Q3a3',
  'as4Q3a4',
  'as4Q3b1',
  'as4Q3b2',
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
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

/** The whole limit line the engine confirmed (no forme indéterminée). */
const limitLine = (q: Q, frame = 'c_limit'): string =>
  limitReveal(nodeOf(q, frame, 'limit').limit!);
/** The rewriting alone, for the rewrite card. */
const rewriteLine = (q: Q, frame = 'c_rewrite'): string =>
  limitReveal(nodeOf(q, frame, 'limit_form').limit!);
const asWritten = (v: string): string =>
  v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
/** The engine's limit value as he writes it. */
const limitValue = (q: Q): string =>
  asWritten(nodeOf(q, 'c_limit', 'limit').limit!.value);
/** The first goal of an expression node. */
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
/** start ⇔ his middle lines ⇔ every goal of the chain. */
function chain(q: Q, frame: string, middle: string[]): string {
  const r = nodeOf(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
}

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
  as4Q1a: () => fi('as4Q1a', 'k_down'),
  as4Q1b: () => fi('as4Q1b', 'k_h'),
  as4Q1c: () => fi('as4Q1c', 'k_h'),
  as4Q1d1: () => noFi('as4Q1d1', 'k_up'),
  as4Q1d2: () => noFi('as4Q1d2', 'k_v'),
  as4Q1e: () => fi('as4Q1e', 'k_meet'),
  as4Q3a1: () => fi('as4Q3a1', 'k_h'),
  as4Q3a2: () => fi('as4Q3a2', 'k_h'),
  as4Q3a3: () => noFi('as4Q3a3', 'k_down'),
  as4Q3a4: () => noFi('as4Q3a4', 'k_v'),
  as4Q3b1: () => [
    pick('k_same'),
    line(
      `(2x-1)/(x-3)-2=(2x-1-2(x-3))/(x-3)=(2x-1-2x+6)/(x-3)=${goalOf(
        'as4Q3b1',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_ok'),
  ],
  as4Q3b2: () => [
    pick('k_diff'),
    line(chain('as4Q3b2', 'c_solve', ['x-3>0'])),
    pick('k_ok'),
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

/** Similar questions of the rewrite and inequality steps: his calculation, ending on the goal. */
const SIMILAR_LINES: Record<string, string[]> = {
  'mas4Q3b1.sim_same': [
    '(3x+1)/(x-2)-3=(3x+1-3(x-2))/(x-2)=(3x+1-3x+6)/(x-2)=7/(x-2)',
  ],
  'mas4Q3b1.sim_twist': [
    '(1-4x)/(x-1)+4=(1-4x+4(x-1))/(x-1)=(1-4x+4x-4)/(x-1)=-3/(x-1)',
  ],
  'mas4Q3b2.sim_same': ['4/(x-2)>0⇔x-2>0⇔x>2'],
  'mas4Q3b2.sim_twist': ['-2/(x+1)>0⇔x+1<0⇔x<-1'],
};

/** Limit similar questions: every limit the engine confirmed, in order. */
function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  return graphAt(ctx, frameId).nodes.flatMap(n =>
    n.limit && n.limit.stage === 'value' ? [limitReveal(n.limit)] : [],
  );
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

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

      const sims = similarsOf(ctx, q);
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

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const id of similarsOf(ctx, q)) {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, similarLines(ctx, id));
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
      }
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

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['as4Q1b', 'as4Q1e', 'as4Q3b1'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]()]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: the plan's slips are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });
  /** The engine's value, swapped for the slip's value at the end of the line. */
  const swapEnd = (l: string, value: string): string => {
    const right = asWritten(nodeOf('as4Q1d1', 'c_limit', 'limit').limit!.value);
    expect(l.endsWith(right)).toBe(true);
    return l.slice(0, l.length - right.length) + value;
  };

  it('1.a: the sign of −3x³ lost (+∞)', () => {
    expect(limitValue('as4Q1a')).toBe('-∞');
    expect(slipAt('as4Q1a', 1, '+∞')).toEqual(named('leading_sign'));
  });

  it('1.b and 3.a: ∞/∞ read as 1', () => {
    expect(slipAt('as4Q1b', 1, '1')).toEqual(named('fi_as_one'));
    expect(slipAt('as4Q3a1', 1, '1')).toEqual(named('fi_as_one'));
  });

  it('1.d: the side of −2 swapped (the sign of the infinity)', () => {
    expect(slipAt('as4Q1d1', 1, swapEnd(limitLine('as4Q1d1'), '-∞'))).toEqual(
      named('inf_sign'),
    );
  });

  it('1.e: √(x² + 1) read as x + 1 (limit 1)', () => {
    expect(slipAt('as4Q1e', 1, '1')).toEqual(named('sqrt_split_lim'));
  });

  it('3.b: the minus in front of 2(x − 3) kept on one term only', () => {
    // Named when he writes the wrong line alone (a chain from the printed
    // side, «f(x) − 2 = … = −7/(x − 3)», is not matched to the slip today).
    expect(slipAt('as4Q3b1', 1, '(2x-1-2x-6)/(x-3)')).toEqual(
      named('minus_distrib'),
    );
    expect(slipAt('as4Q3b1', 1, '-7/(x-3)')).toEqual(named('minus_distrib'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'as4Q3b2', [pick('k_always'), pick('k_diff')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mas4Q3b2.c_solve');
  });
});
