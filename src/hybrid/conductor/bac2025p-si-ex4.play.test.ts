/**
 * bac2025p-si-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, proof chains,
 * recipe, the two similar questions), typical wrong lines named at once
 * (docs/exercises/BAC2025P-SI-EX4.md), and «ما نعرفش».
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative,
 * a rewrite or a letter line ends on its node's goal, a claim is the graph's
 * own, the bounds of α are the ones the encadrement node prints. The other
 * pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 4s-exp-ex2 and
 * bac2024p-ex3 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { ProofAct } from '../../proof/state';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2025p-si-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b25si41a1',
  'b25si41a2',
  'b25si41b',
  'b25si41c',
  'b25si41d',
  'b25si42a',
  'b25si42b',
  'b25si42c',
  'b25si43a',
  'b25si43b',
  'b25si44a',
  'b25si44b',
  'b25si44c',
  'b25si44d',
  'b25si45a',
  'b25si45b',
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

const goal = (q: Q, frame: string, id: string): string =>
  nodeAt(q, frame, id).expr!.goals[0]!;
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** The claim of a num_claim graph, as the graph writes it. */
function claimOf(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'numbers').relation as { claim?: string };
  if (!r?.claim) {
    throw new Error(`${q}/${frame}: no claim`);
  }
  return r.claim;
}
/** The claim with its reason in the middle: (α ± ln α)·e^(…) > α·e^(…) > 0. */
function claimLine(q: Q, frame: string): string {
  const c = claimOf(q, frame);
  const m = /^\((.+)\)(e\^\(.+\))>0$/.exec(c);
  if (!m) {
    throw new Error(`${q}/${frame}: claim ${c}`);
  }
  return `(${m[1]})${m[2]}>α*${m[2]}>0`;
}
/** The bounds of α the encadrement node prints. */
function boundsOf(q: Q, frame: string): [string, string] {
  const r = nodeAt(q, frame, 'signs').relation as {
    bounds?: [string, string];
  };
  if (!r?.bounds) {
    throw new Error(`${q}/${frame}: no printed bounds`);
  }
  return r.bounds;
}

/** He has explored the plot (the extra after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** An act on the proof chain of a frame (C1). */
const proof = (a: ProofAct): StudentAct => ({ kind: 'proof', act: a });
const claim = (step: string, card: string): StudentAct =>
  proof({ t: 'claim_pick', step, card });
const reasons = (step: string, refs: string[]): StudentAct =>
  proof({ t: 'reasons', step, refs });
const proofRun = (n: number): string[] => [
  ...Array<string>(n - 1).fill('proof_ok'),
  'proof_done',
];

/** g written out at a number (g(1,3) is not readable on the board). */
const gAt = (x: string): string => `1+1/${x}-${x}-ln(${x})`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b25si41a1: () => [
    pick('k_none'),
    line(limitLine('b25si41a1', 'c_limit')),
    pick('k_vertical'),
  ],
  b25si41a2: () => [
    pick('k_none'),
    line(limitLine('b25si41a2', 'c_limit')),
    pick('k_vertical'),
  ],
  b25si41b: () => [
    pick('k_sum'),
    line(goal('b25si41b', 'c_inner', 'inner_d')),
    // The derivative of 1 first (0), then g′(x).
    line(`g'(x)=0-1/x^2-1-1/x=${goal('b25si41b', 'c_derive', 'deriv')}`),
    claim('s1', 's1_0'),
    reasons('s1', ['an.regles-inegalites']),
    claim('s2', 's2_0'),
    reasons('s2', ['step:s1', 'an.signe-derivee']),
  ],
  b25si41c: () => {
    const [lo, hi] = boundsOf('b25si41c', 'c_signs');
    return [
      // g decreases: g(hi) < 0 < g(lo).
      line(`${gAt(hi)}<0<${gAt(lo)}`),
      line(`${lo}<α<${hi}`),
      claim('s1', 's1_0'),
      reasons('s1', ['an.continuite-usuelles']),
      claim('s2', 's2_0'),
      reasons('s2', ['q:1.b']),
      claim('s3', 's3_0'),
      reasons('s3', ['step:s1', 'step:s2', 'an.bijection', 'q:1.a']),
    ];
  },
  b25si41d: () => [pick('k_dec'), pick('k_alpha'), pick('k_ok')],
  b25si42a: () => [
    pick('k_prod'),
    line(limitLine('b25si42a', 'c_limit')),
    pick('k_vertical'),
  ],
  b25si42b: () => [
    pick('k_split'),
    line(
      `(1+ln(x)/x)/(e^x/x)=((x+ln(x))/x)*(x/e^x)=(x+ln(x))/e^x=${goal('b25si42b', 'c_rewrite', 'rewrite_line')}`,
    ),
    pick('k_all'),
  ],
  b25si42c: () => [
    line(limitLine('b25si42c', 'c_rewrite', 'limit_form')),
    line(limitLine('b25si42c', 'c_limit')),
    pick('k_down'),
    SEEN,
  ],
  b25si43a: () => [
    pick('k_quot'),
    line(goal('b25si43a', 'c_inner', 'inner_d')),
    line(
      `f'(x)=(1+1/x)e^(-x)-(x+ln(x))e^(-x)=${goal('b25si43a', 'c_derive', 'deriv')}`,
    ),
  ],
  b25si43b: () => [pick('k_pos'), pick('k_ends'), pick('k_up')],
  b25si44a: () => [
    pick('k_sign'),
    line(claimLine('b25si44a', 'c_compare')),
    pick('k_pos'),
  ],
  b25si44b: () => [
    pick('k_two'),
    pick('k_ok'),
    claim('s1', 's1_0'),
    reasons('s1', ['an.derivable-continue']),
    claim('s2', 's2_0'),
    reasons('s2', ['q:3.b']),
    claim('s3', 's3_0'),
    reasons('s3', ['step:s1', 'step:s2', 'an.bijection', 'q:2.a']),
    claim('s4', 's4_0'),
    reasons('s4', ['step:s3', 'q:4.a']),
    claim('s5', 's5_0'),
    reasons('s5', ['q:3.b', 'q:2.c']),
  ],
  b25si44c: () => [
    pick('k_zero'),
    line(`ln(β)=${goal('b25si44c', 'c_compute', 'lines')}`),
    pick('k_ok'),
  ],
  b25si44d: () => [
    pick('k_sub'),
    line(
      `f'(β)=e^(-β)(1+1/β-β+β)=β(1+1/β)=${goal('b25si44d', 'c_compute', 'lines')}`,
    ),
    pick('k_ok'),
  ],
  // B(β ; 0) on the grid near (0,5 ; 0), the slope 1 + β about 1,5.
  b25si45a: () => [pick('k_ok'), line('(T):(0,5;0)(1;1)'), pick('k_eq')],
  b25si45b: () => [pick('k_two'), pick('k_max'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  b25si41a1: ['pick_ok', 'credit', 'pick_ok'],
  b25si41a2: ['pick_ok', 'credit', 'pick_ok'],
  b25si41b: ['pick_ok', 'credit', 'credit', ...proofRun(4)],
  b25si41c: ['credit', 'credit', ...proofRun(6)],
  b25si41d: ['pick_ok', 'pick_ok', 'pick_ok'],
  b25si42a: ['pick_ok', 'credit', 'pick_ok'],
  b25si42b: ['pick_ok', 'credit', 'pick_ok'],
  b25si42c: ['credit', 'credit', 'pick_ok', 'component_result'],
  b25si43a: ['pick_ok', 'credit', 'credit'],
  b25si43b: ['pick_ok', 'pick_ok', 'pick_ok'],
  b25si44a: ['pick_ok', 'credit', 'pick_ok'],
  b25si44b: ['pick_ok', 'pick_ok', ...proofRun(10)],
  b25si44c: ['pick_ok', 'credit', 'pick_ok'],
  b25si44d: ['pick_ok', 'credit', 'pick_ok'],
  b25si45a: ['pick_ok', 'credit', 'pick_ok'],
  b25si45b: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, limit line, claim, bounds).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  b25si41a1: () => [
    [limitLine('b25si41a1', 'sim_same')],
    [limitLine('b25si41a1', 'sim_twist')],
  ],
  b25si41a2: () => [
    [limitLine('b25si41a2', 'sim_same')],
    [limitLine('b25si41a2', 'sim_twist')],
  ],
  b25si41b: () => {
    const si = goal('b25si41b', 'sim_same', 'inner_d');
    const ti = goal('b25si41b', 'sim_twist', 'inner_d');
    return [
      [si, `u'(x)=0-3/x^2-2-1/x=${goal('b25si41b', 'sim_same', 'deriv')}`],
      [ti, `h'(x)=1+1/x^2+2(1/x)=${goal('b25si41b', 'sim_twist', 'deriv')}`],
    ];
  },
  b25si41c: () => {
    const [sl, sh] = boundsOf('b25si41c', 'sim_same');
    const [tl, th] = boundsOf('b25si41c', 'sim_twist');
    return [
      // u decreases, h increases.
      [`3-${sh}-ln(${sh})<0<3-${sl}-ln(${sl})`, `${sl}<α<${sh}`],
      [`${tl}+ln(${tl})-2<0<${th}+ln(${th})-2`, `${tl}<α<${th}`],
    ];
  },
  b25si42a: () => [
    [limitLine('b25si42a', 'sim_same')],
    [limitLine('b25si42a', 'sim_twist')],
  ],
  b25si42b: () => [
    [
      `(2+ln(x)/x)/(e^x/x)=((2x+ln(x))/x)*(x/e^x)=(2x+ln(x))/e^x=${goal('b25si42b', 'sim_same', 'rewrite_line')}`,
    ],
    [
      `(1-ln(x)/x)/(e^x/x)=((x-ln(x))/x)*(x/e^x)=(x-ln(x))/e^x=${goal('b25si42b', 'sim_twist', 'rewrite_line')}`,
    ],
  ],
  b25si42c: () => [
    [
      limitLine('b25si42c', 'sim_same', 'limit_form'),
      limitLine('b25si42c', 'sim_same'),
    ],
    [
      limitLine('b25si42c', 'sim_twist', 'limit_form'),
      limitLine('b25si42c', 'sim_twist'),
    ],
  ],
  b25si43a: () => {
    const si = goal('b25si43a', 'sim_same', 'inner_d');
    const ti = goal('b25si43a', 'sim_twist', 'inner_d');
    return [
      [
        si,
        `(${si})e^(-x)-(2x+ln(x))e^(-x)=${goal('b25si43a', 'sim_same', 'deriv')}`,
      ],
      [
        ti,
        `(${ti})e^(-x)-(x-ln(x))e^(-x)=${goal('b25si43a', 'sim_twist', 'deriv')}`,
      ],
    ];
  },
  b25si44a: () => [
    [claimLine('b25si44a', 'sim_same')],
    [claimLine('b25si44a', 'sim_twist')],
  ],
  b25si44c: () => [
    [`ln(β)=${goal('b25si44c', 'sim_same', 'lines')}`],
    [`ln(β)=${goal('b25si44c', 'sim_twist', 'lines')}`],
  ],
  b25si44d: () => [
    // 2β = −ln β, so e^(−2β) = β.
    [`e^(-2β)(1+1/β)=β(1+1/β)=${goal('b25si44d', 'sim_same', 'lines')}`],
    // βe^β = 2, so e^(−β) = β/2.
    [`e^(-β)(1+1/β)=(β/2)(1+1/β)=${goal('b25si44d', 'sim_twist', 'lines')}`],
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
  'proof_ok',
  'proof_done',
  // He looked at the plot after the last card: no AI call.
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips and its help', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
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
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph;
      if (!graph) {
        continue;
      }
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });
});

describe(`${ID}: wrong lines and «ما نعرفش»`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a and 2.a: the sign of an infinite limit', () => {
    for (const q of ['b25si41a1', 'b25si42a'] as const) {
      const lim = limitLine(q, 'c_limit');
      const wrong = lim.endsWith('+∞')
        ? lim.replace(/\+∞$/, '-∞')
        : lim.replace(/-∞$/, '+∞');
      expect(slipAt(q, 1, wrong)).toEqual(named('inf_sign'));
    }
  });

  it("1.b: (1/x)' taken as +1/x², the minus before ln x lost", () => {
    expect(slipAt('b25si41b', 2, "g'(x)=1/x^2-1-1/x")).toEqual(
      named('b25si4_inverse_derivative'),
    );
    expect(slipAt('b25si41b', 2, "g'(x)=-1/x^2-1+1/x")).toEqual(
      named('b25si4_ln_sign_lost'),
    );
  });

  it('2.c: the numerator taken for the limit', () => {
    const lim = limitLine('b25si42c', 'c_limit');
    expect(lim.endsWith('=0')).toBe(true);
    expect(slipAt('b25si42c', 1, lim.replace(/=0$/, '=1'))).toEqual(
      named('b25si4_numerator_as_limit'),
    );
  });

  it("3.a: one term of the product, (e^(-x))' taken as +e^(-x)", () => {
    expect(slipAt('b25si43a', 2, "f'(x)=(1+1/x)e^(-x)")).toEqual(
      named('b25si4_product_one_term'),
    );
    expect(
      slipAt('b25si43a', 2, "f'(x)=(1+1/x)e^(-x)+(x+ln(x))e^(-x)"),
    ).toEqual(named('b25si4_exp_derivative_sign'));
  });

  it('«ما نعرفش» on a line step opens the help ladder, not the answer', () => {
    const r = playOn(ID, 'b25si41b', [
      ...STEPS.b25si41b().slice(0, 2),
      dontKnow,
    ]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('mb25si41b.c_derive');
  });
});
