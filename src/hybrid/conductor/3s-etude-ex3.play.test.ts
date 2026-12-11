/**
 * 3s-etude-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the plan's typical wrong lines named at once
 * (docs/exercises/3S-ETUDE-EX3.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a rewrite ends
 * on its node's goal, a derivative is its node's goal, a value is its node's
 * exact value, a chain of equivalences starts on the graph's `start` and ends
 * on its goals, a count is its node's first form. The other pieces of a line
 * are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-etude-ex4,
 * 3s-stsi-derivee-ex1 and 3s-generalites-ex3 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-etude-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'et3Q1a',
  'et3Q1b',
  'et3Q2a',
  'et3Q2b',
  'et3Q3a',
  'et3Q3b',
  'et3Q3c1',
  'et3Q3c2',
  'et3Q4a1',
  'et3Q4a2',
  'et3Q4b1',
  'et3Q4b2',
  'et3Q4b3',
  'et3Q5',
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

/** A node of a frame's graph (a step's frame or a similar question). */
function nodeAt(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

const goal = (q: Q, frame: string, id: string, i = 0): string =>
  nodeAt(q, frame, id).expr!.goals[i]!;
const ref = (q: Q, frame: string, id: string): string =>
  nodeAt(q, frame, id).expr!.ref;
/** A value node: its exact value, or its expression's goal. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.value !== undefined ? fractionToPlain(n.value) : n.expr!.goals[0]!;
};
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** His rewrite line: the printed side, then the graph's own goal. */
const rewrite = (q: Q, frame: string): string =>
  `${ref(q, frame, 'rewrite_line')}=${goal(q, frame, 'rewrite_line')}`;
/** His derivative line: the rule applied (his work), the developed form, then the factored goal. */
const derive = (q: Q, frame: string, work: string): string =>
  `${work}=${goal(q, frame, 'deriv', 1)}=${goal(q, frame, 'deriv')}`;
/** A count read on the curve: the node's first form. */
const count = (q: Q, frame: string, id: string): string =>
  (nodeAt(q, frame, id) as { forms?: string[] }).forms![0]!;

/** start ⇔ every goal of the graph, in its order. */
function chain(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}

/** A tangent's three lines: g′(a), g(a), then the line. */
function tangentLines(q: Q, frame: string, shift: string): string[] {
  const s = valueOf(q, frame, 'slope');
  const v = valueOf(q, frame, 'value');
  return [s, v, `(${s})(${shift})+(${v})=${goal(q, frame, 'line')}`];
}

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  et3Q1a: () => [
    line(limitLine('et3Q1a', 'c_rewrite', 'limit_form')),
    line(limitLine('et3Q1a', 'c_limit')),
    pick('k_far'),
  ],
  et3Q1b: () => [pick('k_none'), line(limitLine('et3Q1b', 'c_limit')), pick('k_go')],
  et3Q2a: () => [
    pick('k_poly'),
    line(goal('et3Q2a', 'c_inner', 'inner_d')),
    line(derive('et3Q2a', 'c_derive', '3x^2+3*2x')),
  ],
  et3Q2b: () => [
    pick('k_sign'),
    line(`(-2)^3+3(-2)^2-1=${valueOf('et3Q2b', 'c_top', 'top')}`),
    line(`0^3+3*0^2-1=${valueOf('et3Q2b', 'c_top2', 'top2')}`),
    pick('k_four'),
    pick('k_table'),
  ],
  et3Q3a: () => [pick('k_rule'), line(rewrite('et3Q3a', 'c_rewrite')), pick('k_center')],
  et3Q3b: () => tangentLines('et3Q3b', 'c_line', 'x+1').map(line),
  et3Q3c1: () => [pick('k_rule'), line(rewrite('et3Q3c1', 'c_rewrite')), pick('k_center')],
  et3Q3c2: () => [pick('k_x'), line(chain('et3Q3c2', 'c_solve')), pick('k_pos')],
  et3Q4a1: () => [pick('k_rule'), line(rewrite('et3Q4a1', 'c_rewrite')), pick('k_center')],
  et3Q4a2: () => [pick('k_rule'), line(rewrite('et3Q4a2', 'c_rewrite')), pick('k_center')],
  et3Q4b1: () => [pick('k_slope'), line(chain('et3Q4b1', 'c_solve')), pick('k_AB')],
  et3Q4b2: () => [pick('k_slope'), line(chain('et3Q4b2', 'c_solve')), pick('k_AB')],
  et3Q4b3: () => [
    pick('k_h'),
    SEEN,
    line(count('et3Q4b3', 'c_read1', 'read1')),
    line(count('et3Q4b3', 'c_read2', 'read2')),
    line(count('et3Q4b3', 'c_read3', 'read3')),
    pick('k_ok'),
  ],
  et3Q5: () => [pick('k_two'), pick('k_I'), SEEN, pick('k_curve')],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  et3Q1a: ['credit', 'credit', 'pick_ok'],
  et3Q1b: ['pick_ok', 'credit', 'pick_ok'],
  et3Q2a: ['pick_ok', 'credit', 'credit'],
  et3Q2b: ['pick_ok', 'credit', 'credit', 'pick_ok', 'pick_ok'],
  et3Q3a: ['pick_ok', 'credit', 'pick_ok'],
  et3Q3b: ['credit', 'credit', 'credit'],
  et3Q3c1: ['pick_ok', 'credit', 'pick_ok'],
  et3Q3c2: ['pick_ok', 'credit', 'pick_ok'],
  et3Q4a1: ['pick_ok', 'credit', 'pick_ok'],
  et3Q4a2: ['pick_ok', 'credit', 'pick_ok'],
  et3Q4b1: ['pick_ok', 'credit', 'pick_ok'],
  et3Q4b2: ['pick_ok', 'credit', 'pick_ok'],
  et3Q4b3: ['pick_ok', 'component_result', 'credit', 'credit', 'credit', 'pick_ok'],
  et3Q5: ['pick_ok', 'pick_ok', 'component_result', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own. The questions led by picks only
 * (2.b, 5) have no similar question (as sf1B2b and et4B4b).
 */
const twice = (f: (frame: string) => string[]): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];
const SIMILAR: Record<Q, (() => [string[], string[]]) | null> = {
  et3Q1a: () =>
    twice(s => [limitLine('et3Q1a', s, 'limit_form'), limitLine('et3Q1a', s)]),
  et3Q1b: () => twice(s => [limitLine('et3Q1b', s)]),
  // x³ − 3x² + 4; −x³ + 6x² − 2.
  et3Q2a: () => [
    [goal('et3Q2a', 'sim_same', 'inner_d'), derive('et3Q2a', 'sim_same', '3x^2-3*2x')],
    [goal('et3Q2a', 'sim_twist', 'inner_d'), derive('et3Q2a', 'sim_twist', '-3x^2+6*2x')],
  ],
  et3Q2b: null,
  et3Q3a: () => twice(s => [rewrite('et3Q3a', s)]),
  // x³ − 3x² + 2 at 1; x³ + 3x² − 4 at 0.
  et3Q3b: () => [
    tangentLines('et3Q3b', 'sim_same', 'x-1'),
    tangentLines('et3Q3b', 'sim_twist', 'x-0'),
  ],
  et3Q3c1: () => twice(s => [rewrite('et3Q3c1', s)]),
  et3Q3c2: () => twice(s => [chain('et3Q3c2', s)]),
  et3Q4a1: () => twice(s => [rewrite('et3Q4a1', s)]),
  et3Q4a2: () => twice(s => [rewrite('et3Q4a2', s)]),
  et3Q4b1: () => twice(s => [chain('et3Q4b1', s)]),
  et3Q4b2: () => twice(s => [chain('et3Q4b2', s)]),
  et3Q4b3: () =>
    twice(s => ['read1', 'read2', 'read3'].map(n => count('et3Q4b3', s, n))),
  et3Q5: null,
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
  const s = SIMILAR[q]?.();
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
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
      // Every step of the map is done, with his own line or pick.
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      // Then the recipe and the similar questions, alone.
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(SIMILAR[q] ? 2 : 0);
      const all = playOn(ID, q, [...steps, recipeAct(ctx, q), ...similarActs(q)]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
      const s = SIMILAR[q]?.();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]?.();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s![i]!);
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

  it('2.a: the exponent kept, the constant kept, a coefficient lost', () => {
    expect(slipAt('et3Q2a', 1, '3x^3')).toEqual(named('power_keeps_exponent'));
    expect(slipAt('et3Q2a', 2, '3x^2+6x-1')).toEqual(named('et3_constant_kept'));
    expect(slipAt('et3Q2a', 2, '3x^2+3x')).toEqual(named('et3_coefficient_lost'));
  });

  it('3.b: the tangent with no shift', () => {
    const s = valueOf('et3Q3b', 'c_line', 'slope');
    const v = valueOf('et3Q3b', 'c_line', 'value');
    expect(slipAt('et3Q3b', 2, `(${s})x+(${v})=-3x+1`)).toEqual(
      named('sf1_tangent_no_shift'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'et3Q2b', [pick('k_inv'), pick('k_sign')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    const t = playOn(ID, 'et3Q4b3', [pick('k_v'), pick('k_h')]);
    expect(t.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['et3Q1a', 0],
    ['et3Q1b', 1],
    ['et3Q2a', 2],
    ['et3Q2b', 1],
    ['et3Q3a', 1],
    ['et3Q3b', 2],
    ['et3Q3c1', 1],
    ['et3Q3c2', 1],
    ['et3Q4a2', 1],
    ['et3Q4b1', 1],
    ['et3Q4b3', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]().slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
