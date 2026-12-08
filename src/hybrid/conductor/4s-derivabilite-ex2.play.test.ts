/**
 * 4s-derivabilite-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof chains to the end (trip, steps,
 * pictures, recipe, the two similar questions), the plan's typical slips
 * named at once (docs/exercises/4S-DERIVABILITE-EX2.md), «ما نعرفش» to the
 * third level, and every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine: f′(x) is the derivative node's
 * reference, b, c, d are the exercise's named values (`fnAt`) and the value
 * nodes', the equivalence ends on its graph's goals, a comparison ends on its
 * claim's sides. The steps before a result are his work (a calculation).
 * A curve after the last card is looked at (a component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 4s-m-ln-ex1.play.test.ts,
 * 3s-asymptotes-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { ProofAct } from '../../proof/state';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-derivabilite-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';
const LE = '<=';
const GE = '>=';

const QUESTIONS = [
  'dv2Q1a1',
  'dv2Q1a2',
  'dv2Q1b',
  'dv2Q2a',
  'dv2Q2b',
  'dv2Q3',
  'dv2Q4a1',
  'dv2Q4a2',
  'dv2Q4a3',
  'dv2Q4b',
  'dv2Q4c1',
  'dv2Q4c2',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const val = (id: string): string => fractionToPlain(loaded().values.get(id)!);

const methodOf = (q: string): string => `m${q}`;
/** An act on the proof chain of a frame (C1). */
const proof = (act: ProofAct): StudentAct => ({ kind: 'proof', act });
/** A right sentence, then its reasons. */
const proofStep = (step: string, refs: string[]): StudentAct[] => [
  proof({ t: 'claim_pick', step, card: `${step}_ok` }),
  proof({ t: 'reasons', step, refs }),
];

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's graph, by the card its line frame is. */
function nodeOf(q: Q, card: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The claim a comparison node checks, as he writes it. */
function claimOf(q: Q, card: string, id = 'relation') {
  const c = nodeOf(q, card, id).relation!;
  if (c.kind !== 'claim') {
    throw new Error(`${q}: not a claim`);
  }
  return c;
}

/** f′(x), the derivative node's reference. */
const DERIV = (): string => nodeOf('dv2Q1a1', 'c_derive', 'deriv').expr!.ref;
/** A value node's result: b, c, d. */
const VALUE = (q: Q): string => nodeOf(q, 'c_value', 'value').expr!.goals[0]!;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  dv2Q1a1: () => [
    pick('k_inv'),
    line(nodeOf('dv2Q1a1', 'c_inner', 'inner_d').expr!.ref),
    line(`0-1/(1+x)^2=${DERIV()}`),
    SEEN,
  ],
  dv2Q1a2: () => {
    const c = claimOf('dv2Q1a2', 'c_compare');
    return [
      pick('k_pos'),
      line(`${c.lhs}=1/(1+x)^2${LE}${c.rhs}`),
      pick('k_all'),
    ];
  },
  dv2Q1b: () => [
    pick('k_band'),
    line(`f(x)=1+1/(1+x)${LE}1+1/2=3/2${LE}2`),
    line(`f(x)=1+1/(1+x)${GE}1+1/3=4/3${GE}1`),
    pick('k_ok'),
    SEEN,
  ],
  dv2Q2a: () => [
    pick('k_dec'),
    pick('k_ok'),
    ...proofStep('s1', ['an.continuite-usuelles']),
    ...proofStep('s2', ['q:1.a', 'an.signe-derivee']),
    ...proofStep('s3', ['calc']),
    ...proofStep('s4', ['step:s1', 'step:s2', 'step:s3', 'an.solution-unique']),
    SEEN,
  ],
  dv2Q2b: () => {
    const e = nodeOf('dv2Q2b', 'c_solve', 'equiv').relation!;
    if (e.kind !== 'equiv') {
      throw new Error('not a chain of equivalences');
    }
    return [
      pick('k_mult'),
      line([e.start, ...e.goals].join(IFF)),
      pick('k_ok'),
    ];
  },
  dv2Q3: () => {
    const c = claimOf('dv2Q3', 'c_compare');
    return [
      ...proofStep('s1', ['an.derivees-usuelles']),
      ...proofStep('s2', ['q:1.a']),
      ...proofStep('s3', ['q:2.b']),
      ...proofStep('s4', [
        'step:s1',
        'step:s2',
        'step:s3',
        'an.accroissements-finis',
      ]),
      line(`${c.lhs}=abs(f(x)-f(sqrt(2)))${LE}${c.rhs}`),
      pick('k_all'),
    ];
  },
  dv2Q4a1: () => [
    pick('k_all'),
    line(`1+1/(1+3/2)=1+2/5=${VALUE('dv2Q4a1')}`),
    pick('k_in'),
    SEEN,
  ],
  dv2Q4a2: () => [
    pick('k_all'),
    line(`1+1/(1+${val('b')})=1+5/12=${VALUE('dv2Q4a2')}`),
    pick('k_in'),
    SEEN,
  ],
  dv2Q4a3: () => [
    pick('k_all'),
    line(`1+1/(1+${val('c')})=1+12/29=${VALUE('dv2Q4a3')}`),
    pick('k_in'),
    SEEN,
  ],
  dv2Q4b: () => [
    ...proofStep('s1', ['q:1.b', 'calc']),
    ...proofStep('s2', ['step:s1', 'q:3']),
    line(
      `abs(d-sqrt(2))${LE}1/4*abs(c-sqrt(2))${LE}(1/4)^2*abs(b-sqrt(2))${LE}(1/4)^3*abs(a-sqrt(2))`,
    ),
    pick('k_ok'),
  ],
  dv2Q4c1: () => [
    pick('k_rev'),
    line('0=3/2-1,5<3/2-sqrt(2)<3/2-1,4=0,1'),
    pick('k_ok'),
  ],
  dv2Q4c2: () => [
    pick('k_both'),
    line(`abs(d-sqrt(2))${LE}1/64*abs(a-sqrt(2))<1/64*0,1=1/640<0,002`),
    pick('k_ok'),
    SEEN,
  ],
};

const proofReasons = (steps: number): string[] => [
  ...Array<string>(steps * 2 - 1).fill('proof_ok'),
  'proof_done',
];

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  dv2Q1a1: ['pick_ok', 'credit', 'credit', 'component_result'],
  dv2Q1a2: ['pick_ok', 'credit', 'pick_ok'],
  dv2Q1b: ['pick_ok', 'credit', 'credit', 'pick_ok', 'component_result'],
  dv2Q2a: ['pick_ok', 'pick_ok', ...proofReasons(4), 'component_result'],
  dv2Q2b: ['pick_ok', 'credit', 'pick_ok'],
  dv2Q3: [...proofReasons(4), 'credit', 'pick_ok'],
  dv2Q4a1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  dv2Q4a2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  dv2Q4a3: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  dv2Q4b: [...proofReasons(2), 'credit', 'pick_ok'],
  dv2Q4c1: ['pick_ok', 'credit', 'pick_ok'],
  dv2Q4c2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
};

/** Each similar question solved alone: his calculation, ending on the graph's result. */
const SIMILAR: Record<Q, [string[], string[]] | null> = {
  dv2Q1a1: [
    ['1', '0-1/(2+x)^2=-1/(2+x)^2'],
    ['2', '0-3*2/(2x+1)^2=-6/(2x+1)^2'],
  ],
  dv2Q1a2: [
    [`abs(-1/(2+x)^2)=1/(2+x)^2${LE}1/4`],
    [`abs(-6/(2x+1)^2)=6/(2x+1)^2${LE}6/9=2/3`],
  ],
  dv2Q1b: [
    [
      `g(x)=1+1/(2+x)${LE}1+1/2=3/2${LE}2`,
      `g(x)=1+1/(2+x)${GE}1+1/4=5/4${GE}1`,
    ],
    [`h(x)=3-2/(1+x)${LE}3-2/4=5/2${LE}3`, `h(x)=3-2/(1+x)${GE}3-2/2=2${GE}1`],
  ],
  dv2Q2a: null,
  dv2Q2b: [
    [`1+2/(1+x)=x${IFF}x^2=3${IFF}x=sqrt(3)`],
    [`2+1/(2+x)=x${IFF}x^2=5${IFF}x=sqrt(5)`],
  ],
  dv2Q3: [
    [`abs(g(x)-sqrt(3))=abs(g(x)-g(sqrt(3)))${LE}1/2*abs(x-sqrt(3))`],
    [`abs(h(x)-sqrt(5))=abs(h(x)-h(sqrt(5)))${LE}1/16*abs(x-sqrt(5))`],
  ],
  dv2Q4a1: [['2+1/(1+1/3)=2+3/4=11/4'], ['1+2/(1+3/2)=1+4/5=9/5']],
  dv2Q4a2: [['2+1/(1+2/3)=2+3/5=13/5'], ['1+2/(1+1/3)=1+3/2=5/2']],
  dv2Q4a3: [['2+1/(1+5/4)=2+4/9=22/9'], ['1+2/(1+3/4)=1+8/7=15/7']],
  dv2Q4b: [
    [
      `abs(d-sqrt(3))${LE}1/2*abs(c-sqrt(3))${LE}(1/2)^2*abs(b-sqrt(3))${LE}(1/2)^3*abs(a-sqrt(3))`,
    ],
    [`abs(c-sqrt(5))${LE}1/16*abs(b-sqrt(5))${LE}(1/16)^2*abs(a-sqrt(5))`],
  ],
  dv2Q4c1: [['0<2-1,8<2-sqrt(3)<2-1,7=0,3'], ['0<2,2-2<sqrt(5)-2<2,3-2=0,3']],
  dv2Q4c2: [
    [`abs(d-sqrt(3))${LE}1/8*abs(a-sqrt(3))<1/8*0,3=0,0375<0,04`],
    [`abs(c-sqrt(5))${LE}1/256*abs(a-sqrt(5))<1/256*0,3<0,002`],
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
  // The proof chains of 2.a, 3 and 4.b (C1): the engine judges each act.
  'proof_ok',
  'proof_done',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, not yet reviewed', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('b, c, d: the named values and the value nodes agree', () => {
    expect([VALUE('dv2Q4a1'), VALUE('dv2Q4a2'), VALUE('dv2Q4a3')]).toEqual([
      val('b'),
      val('c'),
      val('d'),
    ]);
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
      // Every step of the map is done, with his own line, pick or proof.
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
      const s = SIMILAR[q];
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      // No AI on the way.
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
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: (1/v)′ without its minus, the denominator not squared', () => {
    // Written alone: a slip inside a chain from the printed side is only noted.
    expect(slipAt('dv2Q1a1', 2, '1/(1+x)^2')).toEqual(named('quotient_sign'));
    expect(slipAt('dv2Q1a1', 2, '-1/(1+x)')).toEqual(named('den_not_squared'));
  });

  it('4.a: 1 over a fraction not turned over (b, c, d)', () => {
    expect(slipAt('dv2Q4a1', 1, '5/3')).toEqual(named('dv2_fraction_inverse'));
    expect(slipAt('dv2Q4a2', 1, '12/7')).toEqual(named('dv2_fraction_inverse'));
    expect(slipAt('dv2Q4a3', 1, '29/17')).toEqual(
      named('dv2_fraction_inverse'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dv2Q1b', [pick('k_way'), pick('k_band')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mdv2Q1b.c_compare');
  });

  it('2.a proof: a wrong sentence, then the TVI given for uniqueness', () => {
    const r = playOn(ID, 'dv2Q2a', [
      ...STEPS.dv2Q2a().slice(0, 2),
      proof({ t: 'claim_pick', step: 's1', card: 's1_r' }),
      ...proofStep('s1', ['an.continuite-usuelles']),
      ...proofStep('s2', ['q:1.a', 'an.signe-derivee']),
      ...proofStep('s3', ['calc']),
      proof({ t: 'claim_pick', step: 's4', card: 's4_ok' }),
      proof({
        t: 'reasons',
        step: 's4',
        refs: ['step:s1', 'step:s3', 'an.tvi'],
      }),
    ]);
    expect(r.at).toBe('mdv2Q2a.c_table');
    expect(r.reasons.slice(3)).toEqual([
      'proof_wrong',
      ...Array<string>(7).fill('proof_ok'),
      'proof_wrong',
    ]);
    expect(r.state.proofs?.['mdv2Q2a.c_table']?.last).toEqual({
      result: 'wrong',
      slot: 's4',
      misconceptionId: 'dv2_tvi_unique',
    });
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dv2Q1a1', 1],
    ['dv2Q1a2', 1],
    ['dv2Q1b', 1],
    ['dv2Q2b', 1],
    ['dv2Q3', 8],
    ['dv2Q4a1', 1],
    ['dv2Q4b', 4],
    ['dv2Q4c1', 1],
    ['dv2Q4c2', 1],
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
