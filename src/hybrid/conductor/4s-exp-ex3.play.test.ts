/**
 * 4s-exp-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and the proof chain to the end (trip,
 * steps, recipe, the two similar questions), the plan's typical wrong lines
 * named at once (docs/exercises/4S-EXP-EX3.md), «ما نعرفش» to the third
 * level, and every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative,
 * a top or a point is its node's goal or exact value, a chain of
 * equivalences starts on the graph's `start` and ends on its goals. The
 * other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: the 4s-ln-ex3 and
 * 4s-derivabilite-ex2 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { ProofAct } from '../../proof/state';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-exp-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'xp2A1a',
  'xp2A1b',
  'xp2A2',
  'xp2B1a1',
  'xp2B1a2',
  'xp2B1b',
  'xp2B1c1',
  'xp2B1c2',
  'xp2B2a',
  'xp2B2b',
  'xp2B3a1',
  'xp2B3a2',
  'xp2B3b',
  'xp2B4a',
  'xp2B4b1',
  'xp2B4b2',
  'xp2B5',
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
/** A value node: its exact value, or its expression's goal. */
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  // An exact value that is no fraction (e⁻², e + 1) lives in the goals.
  return n.expr?.goals[0] ?? fractionToPlain(n.value!);
};
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);

/** start ⇔ his middle lines ⇔ every goal of the graph, in its order. */
const chain = (q: Q, frame: string, middle: string[] = []): string => {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...middle, ...r.goals].join(IFF);
};

/** He has explored the plot (the extra after its card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** An act on the proof chain of a frame. */
const proof = (act: ProofAct): StudentAct => ({ kind: 'proof', act });
const proofStep = (step: string, refs: string[]): StudentAct[] => [
  proof({ t: 'claim_pick', step, card: `${step}_ok` }),
  proof({ t: 'reasons', step, refs }),
];
const proofReasons = (steps: number): string[] => [
  ...Array<string>(steps * 2 - 1).fill('proof_ok'),
  'proof_done',
];

/** A derivative: the inner derivative, then his rule line ending on the goal. */
function derive(q: Q, frame: string, work: (inner: string) => string): string[] {
  const inner = goal(q, frame, 'inner_d');
  return [inner, `${work(inner)}=${goal(q, frame, 'deriv')}`];
}

/** A tangent's three lines: f′(a) worked, f(a) worked, then the line. */
function tangentLines(
  q: Q,
  frame: string,
  slopeWork: string,
  valueWork: string,
  shift: string,
): string[] {
  const s = valueOf(q, frame, 'slope');
  const v = valueOf(q, frame, 'value');
  return [
    slopeWork ? `${slopeWork}=${s}` : s,
    valueWork ? `${valueWork}=${v}` : v,
    `(${s})(${shift})+${v}=${goal(q, frame, 'line')}`,
  ];
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  xp2A1a: () => [
    pick('k_sum'),
    ...derive('xp2A1a', 'c_derive', () => 'e^x+1-0').map(line),
  ],
  xp2A1b: () => [pick('k_pos'), pick('k_bar'), pick('k_up'), SEEN],
  xp2A2: () => [
    pick('k_all'),
    line(`e^0+0-1=${valueOf('xp2A2', 'c_value', 'value')}`),
    pick('k_sign'),
    SEEN,
  ],
  xp2B1a1: () => [
    pick('k_terms'),
    line(limitLine('xp2B1a1', 'c_limit')),
    pick('k_up'),
  ],
  xp2B1a2: () => [
    line(limitLine('xp2B1a2', 'c_rewrite', 'limit_form')),
    line(limitLine('xp2B1a2', 'c_limit')),
    pick('k_obl'),
  ],
  xp2B1b: () => [
    pick('k_num'),
    line(chain('xp2B1b', 'c_solve')),
    pick('k_pos'),
  ],
  xp2B1c1: () => [
    pick('k_terms'),
    line(limitLine('xp2B1c1', 'c_limit')),
    pick('k_up'),
  ],
  xp2B1c2: () => [
    line(limitLine('xp2B1c2', 'c_rewrite', 'limit_form')),
    line(limitLine('xp2B1c2', 'c_limit')),
    pick('k_para'),
    SEEN,
  ],
  xp2B2a: () => [
    pick('k_quot'),
    ...derive('xp2B2a', 'c_derive', () => '1*(1-e^(-x))+x*e^(-x)').map(line),
  ],
  xp2B2b: () => [
    pick('k_g'),
    line(`0*(1-e^0)=${valueOf('xp2B2b', 'c_top', 'top')}`),
    pick('k_ends'),
    pick('k_min'),
    SEEN,
  ],
  xp2B3a1: () => [
    pick('k_quot'),
    ...derive('xp2B3a1', 'c_derive', i => `0+1*e^(-x)+(x-1)(${i})`).map(line),
  ],
  xp2B3a2: () => [
    pick('k_all'),
    line(valueOf('xp2B3a2', 'c_point', 'point')),
    pick('k_sign'),
    SEEN,
  ],
  xp2B3b: () =>
    tangentLines('xp2B3b', 'c_line', '', '', 'x-2').map(
      line,
    ),
  xp2B4a: () => [
    pick('k_g'),
    SEEN,
    line(valueOf('xp2B4a', 'c_read1', 'read1')),
    pick('k_min'),
    ...proofStep('s1', ['q:B.2.b']),
    ...proofStep('s2', ['step:s1', 'an.bijection']),
    ...proofStep('s3', ['q:B.2.b', 'an.bijection']),
    ...proofStep('s4', ['step:s2', 'step:s3', 'calc']),
  ],
  xp2B4b1: () => [
    pick('k_ok'),
    line('φ(1,3)<0<φ(1,4)'),
    line('1,3<α<1,4'),
    pick('k_one'),
  ],
  xp2B4b2: () => [
    pick('k_ok'),
    line('φ(-0,8)<0<φ(-0,9)'),
    line('-0,9<β<-0,8'),
    pick('k_one'),
  ],
  xp2B5: () => [pick('k_two'), pick('k_min'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  xp2A1a: ['pick_ok', 'credit', 'credit'],
  xp2A1b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  xp2A2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  xp2B1a1: ['pick_ok', 'credit', 'pick_ok'],
  xp2B1a2: ['credit', 'credit', 'pick_ok'],
  xp2B1b: ['pick_ok', 'credit', 'pick_ok'],
  xp2B1c1: ['pick_ok', 'credit', 'pick_ok'],
  xp2B1c2: ['credit', 'credit', 'pick_ok', 'component_result'],
  xp2B2a: ['pick_ok', 'credit', 'credit'],
  xp2B2b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  xp2B3a1: ['pick_ok', 'credit', 'credit'],
  xp2B3a2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  xp2B3b: ['credit', 'credit', 'credit'],
  xp2B4a: [
    'pick_ok',
    'component_result',
    'credit',
    'pick_ok',
    ...proofReasons(4),
  ],
  xp2B4b1: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  xp2B4b2: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  xp2B5: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

const limits = (q: Q, form: boolean): [string[], string[]] => {
  const two = (s: string) =>
    form
      ? [limitLine(q, s, 'limit_form'), limitLine(q, s)]
      : [limitLine(q, s)];
  return [two('sim_same'), two('sim_twist')];
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, exact value, limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  xp2A1a: () => [
    derive('xp2A1a', 'sim_same', () => 'e^x+3-0'),
    derive('xp2A1a', 'sim_twist', () => '2e^x-1+0'),
  ],
  xp2A2: () => [
    [`e^0+2*0-1=${valueOf('xp2A2', 'sim_same', 'value')}`],
    [`e^1+1=${valueOf('xp2A2', 'sim_twist', 'value')}`],
  ],
  xp2B1a1: () => limits('xp2B1a1', false),
  xp2B1a2: () => limits('xp2B1a2', true),
  xp2B1b: () => [[chain('xp2B1b', 'sim_same')], [chain('xp2B1b', 'sim_twist')]],
  xp2B1c1: () => limits('xp2B1c1', false),
  xp2B1c2: () => limits('xp2B1c2', true),
  xp2B2a: () => [
    derive('xp2B2a', 'sim_same', () => '1*(2-e^(-x))+x*e^(-x)'),
    derive('xp2B2a', 'sim_twist', i => `1*e^x+x*${i}`),
  ],
  xp2B2b: () => [
    [`0*(1-e^0)=${valueOf('xp2B2b', 'sim_same', 'top')}`],
    [`(-1)e^(-1)=${valueOf('xp2B2b', 'sim_twist', 'top')}`],
  ],
  xp2B3a1: () => [
    derive('xp2B3a1', 'sim_same', i => `0+1*e^(-x)+(x-3)(${i})`),
    derive('xp2B3a1', 'sim_twist', i => `1*e^x+(x+1)${i}`),
  ],
  xp2B3b: () => [
    tangentLines('xp2B3b', 'sim_same', '1+(1-1)e^(-1)', '1*(1-e^(-1))', 'x-1'),
    tangentLines('xp2B3b', 'sim_twist', '(1+1)e^1', '1*e^1', 'x-1'),
  ],
  xp2B4a: () => [
    [valueOf('xp2B4a', 'sim_same', 'read1')],
    [valueOf('xp2B4a', 'sim_twist', 'read1')],
  ],
  xp2B4b1: () => [
    ['ψ(2,2)<0<ψ(2,3)', '2,2<α<2,3'],
    ['h(0,4)<0<h(0,5)', '0,4<α<0,5'],
  ],
  xp2B4b2: () => [
    ['ψ(-1)<0<ψ(-1,1)', '-1,1<β<-1'],
    ['h(-0,5)<0<h(-0,6)', '-0,6<β<-0,5'],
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
  'proof_ok',
  'proof_done',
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

  it('2.a and 3.a: the minus of (e^(−x))′ lost', () => {
    expect(slipAt('xp2B2a', 2, '1-e^(-x)-x*e^(-x)')).toEqual(
      named('xp2_inner_sign'),
    );
    expect(slipAt('xp2B3a1', 2, 'x*e^(-x)')).toEqual(named('xp2_inner_sign2'));
  });

  it('3.b: the point forgotten in the tangent', () => {
    expect(slipAt('xp2B3b', 2, '(1+e^(-2))x+2-2e^(-2)')).toEqual(
      named('xp2_point_forgotten'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'xp2B2b', [pick('k_pos'), pick('k_g')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mxp2B2b.c_top');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['xp2A1a', 1],
    ['xp2A2', 1],
    ['xp2B1a2', 1],
    ['xp2B2a', 2],
    ['xp2B2b', 1],
    ['xp2B3a2', 1],
    ['xp2B3b', 2],
    ['xp2B4a', 2],
    ['xp2B4b1', 1],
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
