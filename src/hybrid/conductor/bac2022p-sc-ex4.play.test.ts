/**
 * bac2022p-sc-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, proof chains,
 * recipe, the two similar questions), typical wrong lines named at once
 * (docs/exercises/BAC2022P-SC-EX4.md), and «ما نعرفش».
 *
 * Every result comes from the engine, never typed by hand: a line on the
 * question is the help's own fill line (its blank filled with the fill's
 * answer, checked as credited at stage 3), a similar line ends on its
 * node's goal or is the limit line the limit engine confirmed
 * (`limitReveal`). The other pieces of a line are his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: bac2025p-si-ex4 play test.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import HELP from '../../content/help/bac2022p-sc-ex4.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import type { ProofAct } from '../../proof/state';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2022p-sc-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b22se4A1',
  'b22se4A2',
  'b22se4B1a',
  'b22se4B1b',
  'b22se4B1c',
  'b22se4B2a',
  'b22se4B2b1',
  'b22se4B2b2',
  'b22se4B3a',
  'b22se4B3b',
  'b22se4B4a',
  'b22se4B4b',
  'b22se4B4c',
  'b22se4B5a',
  'b22se4B5b',
  'b22se4B6a',
  'b22se4B6b1',
  'b22se4B6b2',
  'b22se4B6b3',
  'b22se4B6b4',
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
/** The chain of an equivalence node: start ⇔ goal ⇔ … */
function equivLine(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation as {
    start?: string;
    goals?: string[];
  };
  if (!r?.start || !r.goals) {
    throw new Error(`${q}/${frame}: no equivalence`);
  }
  return [r.start, ...r.goals].join('⇔');
}

interface Fill {
  template: string;
  answer: string[];
}
type Ladders = Record<string, Record<string, { method: { fill?: Fill } }>>;
/** The help's fill line of a card, its blank filled with the fill's answer. */
function fillLine(q: Q, card: string): string {
  const f = (HELP.ladders as unknown as Ladders)[q]?.[`${methodOf(q)}.${card}`]
    ?.method.fill;
  if (!f) {
    throw new Error(`${q}/${card}: no fill line in the help`);
  }
  let i = 0;
  return f.template.replace(/\{\}/g, () => f.answer[i++]!);
}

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

const OK = pick('k_ok');

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b22se4A1: () => [OK, line(fillLine('b22se4A1', 'c_top')), OK, OK],
  b22se4A2: () => [OK, line(fillLine('b22se4A2', 'c_compare')), OK],
  b22se4B1a: () => [OK, line(fillLine('b22se4B1a', 'c_limit')), OK],
  b22se4B1b: () => [
    line(fillLine('b22se4B1b', 'c_rewrite')),
    line(fillLine('b22se4B1b', 'c_limit')),
    OK,
  ],
  b22se4B1c: () => [OK, line(fillLine('b22se4B1c', 'c_solve')), OK],
  b22se4B2a: () => [OK, line(fillLine('b22se4B2a', 'c_rewrite')), OK],
  b22se4B2b1: () => [OK, line(fillLine('b22se4B2b1', 'c_limit')), OK],
  b22se4B2b2: () => [OK, line(fillLine('b22se4B2b2', 'c_rewrite')), OK],
  b22se4B3a: () => [
    OK,
    line(fillLine('b22se4B3a', 'c_inner')),
    line(fillLine('b22se4B3a', 'c_derive')),
  ],
  b22se4B3b: () => [OK, line(fillLine('b22se4B3b', 'c_top')), OK, OK],
  b22se4B4a: () => [
    OK,
    line(fillLine('b22se4B4a', 'c_top')),
    OK,
    claim('s1', 's1_ok'),
    reasons('s1', ['an.continuite-usuelles']),
    claim('s2', 's2_ok'),
    reasons('s2', ['step:s1', 'an.bijection']),
    claim('s3', 's3_ok'),
    reasons('s3', ['step:s2', 'an.solution-unique']),
    claim('s4', 's4_ok'),
    reasons('s4', ['an.continuite-usuelles', 'an.bijection']),
    claim('s5', 's5_ok'),
    reasons('s5', ['step:s4', 'an.solution-unique']),
  ],
  b22se4B4b: () => [
    OK,
    line(fillLine('b22se4B4b', 'c_inner')),
    line(fillLine('b22se4B4b', 'c_derive')),
  ],
  b22se4B4c: () => [
    OK,
    line(fillLine('b22se4B4c', 'c_solve')),
    claim('s1', 's1_ok'),
    reasons('s1', ['q:4.b', 'an.exp-proprietes']),
    claim('s2', 's2_ok'),
    reasons('s2', ['q:4.a', 'an.signe-monotone-zero']),
    claim('s3', 's3_ok'),
    reasons('s3', ['step:s1', 'step:s2']),
    claim('s4', 's4_ok'),
    reasons('s4', ['step:s3', 'an.point-inflexion']),
  ],
  b22se4B5a: () => [OK, line(fillLine('b22se4B5a', 'c_place1')), OK],
  b22se4B5b: () => [OK, line(fillLine('b22se4B5b', 'c_top')), OK],
  b22se4B6a: () => [
    OK,
    line(fillLine('b22se4B6a', 'c_compare')),
    line(fillLine('b22se4B6a', 'c_bound')),
    OK,
  ],
  b22se4B6b1: () => [
    OK,
    line(fillLine('b22se4B6b1', 'c_primitive')),
    line(fillLine('b22se4B6b1', 'c_value')),
    OK,
  ],
  b22se4B6b2: () => [
    OK,
    OK,
    line(fillLine('b22se4B6b2', 'c_int1')),
    line(fillLine('b22se4B6b2', 'c_int2')),
    OK,
  ],
  b22se4B6b3: () => [
    line(fillLine('b22se4B6b3', 'c_rewrite')),
    line(fillLine('b22se4B6b3', 'c_limit')),
    OK,
  ],
  b22se4B6b4: () => [OK, line(fillLine('b22se4B6b4', 'c_limit')), OK],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const P = 'pick_ok';
const C = 'credit';
const REASONS: Record<Q, string[]> = {
  b22se4A1: [P, C, P, P],
  b22se4A2: [P, C, P],
  b22se4B1a: [P, C, P],
  b22se4B1b: [C, C, P],
  b22se4B1c: [P, C, P],
  b22se4B2a: [P, C, P],
  b22se4B2b1: [P, C, P],
  b22se4B2b2: [P, C, P],
  b22se4B3a: [P, C, C],
  b22se4B3b: [P, C, P, P],
  b22se4B4a: [P, C, P, ...proofRun(10)],
  b22se4B4b: [P, C, C],
  b22se4B4c: [P, C, ...proofRun(8)],
  b22se4B5a: [P, C, P],
  b22se4B5b: [P, C, P],
  b22se4B6a: [P, C, C, P],
  b22se4B6b1: [P, C, C, P],
  b22se4B6b2: [P, P, C, C, P],
  b22se4B6b3: [C, C, P],
  b22se4B6b4: [P, C, P],
};

const lim2 = (q: Q, s: string): string[] => [
  limitLine(q, s, 'limit_form'),
  limitLine(q, s),
];

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, limit line, equivalence).
 * 5.a (placing A and B) has none: the board does not review placed points
 * in a similar question.
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  b22se4A1: () => [
    [`g(-1)=3+(-1)e^(-1)=${goal('b22se4A1', 'sim_same', 'top')}`],
    [`k(-1)=2-(-1)e^(-1)=${goal('b22se4A1', 'sim_twist', 'top')}`],
  ],
  b22se4A2: () => [['3+xe^x>=3-e^(-1)>0'], ['2-xe^x<=2-(-1)e^(-1)=2+e^(-1)']],
  b22se4B1a: () => [
    [limitLine('b22se4B1a', 'sim_same')],
    [limitLine('b22se4B1a', 'sim_twist')],
  ],
  b22se4B1b: () => [
    lim2('b22se4B1b', 'sim_same'),
    lim2('b22se4B1b', 'sim_twist'),
  ],
  b22se4B1c: () => [
    [equivLine('b22se4B1c', 'sim_same')],
    [equivLine('b22se4B1c', 'sim_twist')],
  ],
  b22se4B2a: () => [
    [
      `-2x+ln(1+xe^(2x))=ln(e^(-2x))+ln(1+xe^(2x))=ln(e^(-2x)(1+xe^(2x)))=${goal(
        'b22se4B2a',
        'sim_same',
        'rewrite_line',
      )}`,
    ],
    [
      `x+ln(1-xe^(-x))=ln(e^x)+ln(1-xe^(-x))=ln(e^x(1-xe^(-x)))=${goal(
        'b22se4B2a',
        'sim_twist',
        'rewrite_line',
      )}`,
    ],
  ],
  b22se4B2b1: () => [
    [limitLine('b22se4B2b1', 'sim_same')],
    [limitLine('b22se4B2b1', 'sim_twist')],
  ],
  b22se4B2b2: () => [
    [`ln(x+2e^(-x))/x=${goal('b22se4B2b2', 'sim_same', 'rewrite_line')}`],
    [`ln(x^2+e^(-x))/x=${goal('b22se4B2b2', 'sim_twist', 'rewrite_line')}`],
  ],
  b22se4B3a: () => {
    const si = goal('b22se4B3a', 'sim_same', 'inner_d');
    const ti = goal('b22se4B3a', 'sim_twist', 'inner_d');
    return [
      [si, `-2+(${si})/(1+xe^(2x))=${goal('b22se4B3a', 'sim_same', 'deriv')}`],
      [ti, `1+(${ti})/(1-xe^(-x))=${goal('b22se4B3a', 'sim_twist', 'deriv')}`],
    ];
  },
  b22se4B3b: () => [['2-0+ln(1+0*e^0)=2'], ['0-1+ln(1-0*e^0)=-1']],
  b22se4B4a: () => [['0+3-e^0=2'], ['e^0-0-2=-1']],
  b22se4B4b: () => [
    [
      `e^x+xe^x=${goal('b22se4B4b', 'sim_same', 'inner_d')}`,
      `(e^x(2+xe^x)-(e^x-1)(1+x)e^x)/(2+xe^x)^2=${goal(
        'b22se4B4b',
        'sim_same',
        'deriv',
      )}`,
    ],
    [
      `e^x+xe^x=${goal('b22se4B4b', 'sim_twist', 'inner_d')}`,
      `(e^x(1+xe^x)-(e^x+1)(1+x)e^x)/(1+xe^x)^2=${goal(
        'b22se4B4b',
        'sim_twist',
        'deriv',
      )}`,
    ],
  ],
  b22se4B4c: () => [
    [equivLine('b22se4B4c', 'sim_same')],
    [equivLine('b22se4B4c', 'sim_twist')],
  ],
  b22se4B5b: () => [['ln(1+0^2)=0'], ['e^0-0=1']],
  b22se4B6a: () => [
    [
      'g(x)=ln(x+e^(-2x))<=ln(x+x*e^(-2))=ln(x)+ln(1+e^(-2))',
      'g(x)=ln(x+e^(-2x))>=ln(x)',
    ],
    ['h(x)=ln(x+1/x)<=ln(x+x)=ln(x)+ln(2)', 'h(x)=ln(x+1/x)>=ln(x)'],
  ],
  b22se4B6b1: () => [
    [
      `F(x)=${goal('b22se4B6b1', 'sim_same', 'primitive')}`,
      `F(λ)-F(1)=${goal('b22se4B6b1', 'sim_same', 'value')}`,
    ],
    [
      `F(x)=${goal('b22se4B6b1', 'sim_twist', 'primitive')}`,
      `F(λ)-F(1)=${goal('b22se4B6b1', 'sim_twist', 'value')}`,
    ],
  ],
  b22se4B6b2: () => [
    [
      `F(λ)-F(1)=${goal('b22se4B6b2', 'sim_same', 'integrate1')}`,
      `F(λ)-F(1)=${goal('b22se4B6b2', 'sim_same', 'integrate2')}`,
    ],
    [
      `F(λ)-F(1)=${goal('b22se4B6b2', 'sim_twist', 'integrate1')}`,
      `F(λ)-F(1)=${goal('b22se4B6b2', 'sim_twist', 'integrate2')}`,
    ],
  ],
  b22se4B6b3: () => [
    lim2('b22se4B6b3', 'sim_same'),
    lim2('b22se4B6b3', 'sim_twist'),
  ],
  b22se4B6b4: () => [
    [limitLine('b22se4B6b4', 'sim_same')],
    [limitLine('b22se4B6b4', 'sim_twist')],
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

  it('1.a: minus x at minus infinity taken as minus infinity', () => {
    const lim = fillLine('b22se4B1a', 'c_limit');
    expect(lim.endsWith('+∞')).toBe(true);
    expect(slipAt('b22se4B1a', 1, lim.replace(/\+∞$/, '-∞'))).toEqual(
      named('b22se4_b1_minus_x_sign'),
    );
  });

  it("3.a: (ln v)' written without v'", () => {
    expect(slipAt('b22se4B3a', 2, "f'(x)=-1+1/(1+xe^x)")).toEqual(
      named('b22se4_b3_inner_forgotten'),
    );
  });

  it('6.a: ln of a sum split as a sum of ln', () => {
    expect(slipAt('b22se4B6a', 1, 'f(x)=ln(x+e^(-x))=ln(x)-x')).toEqual(
      named('b22se4_b6_ln_sum'),
    );
  });

  it('6.b: the derivative of ln x taken for a primitive', () => {
    expect(slipAt('b22se4B6b1', 1, 'F(x)=1/x')).toEqual(
      named('b22se4_b6_primitive_ln'),
    );
  });

  it('«ما نعرفش» on a line step opens the help ladder, not the answer', () => {
    const r = playOn(ID, 'b22se4B6b1', [
      ...STEPS.b22se4B6b1().slice(0, 1),
      dontKnow,
    ]);
    expect(r.reasons.at(-1)).toBe('ladder');
    expect(r.at).toBe('mb22se4B6b1.c_primitive');
  });
});
