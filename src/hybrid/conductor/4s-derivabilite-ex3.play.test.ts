/**
 * 4s-derivabilite-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and the proof chain of 3.b to the end
 * (trip, steps, pictures, recipe, the two similar questions), the plan's
 * typical slips named at once (docs/exercises/4S-DERIVABILITE-EX3.md),
 * «ما نعرفش» to the third level, and every node of a question's graph named
 * in its own words.
 *
 * Every expected result comes from the engine: the limits, f′(x), f″(x),
 * g′(x), the tangent and h(0) are the graphs' own references and goals. The
 * steps before a result are his work (a calculation). A curve after the last
 * card is looked at (a component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-derivabilite-ex1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { ProofAct } from '../../proof/state';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-derivabilite-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

const QUESTIONS = [
  'dv3Q1a1',
  'dv3Q1a2',
  'dv3Q1b1',
  'dv3Q1b2',
  'dv3Q2a',
  'dv3Q2b1',
  'dv3Q2b2',
  'dv3Q2c',
  'dv3Q3a',
  'dv3Q3b',
  'dv3Q3c',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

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

/** A derivative node's reference: f′(x), f″(x), g′(x). */
const DERIV = (q: Q): string => nodeOf(q, 'c_derive', 'deriv').expr!.ref;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  dv3Q1a1: () => [
    line('lim(x→+∞)f(x)=lim(x→+∞)1/sqrt(1/x^2+1)'),
    line('lim(x→+∞)1/sqrt(1/x^2+1)=1'),
    pick('k_h'),
    SEEN,
  ],
  dv3Q1a2: () => [
    line('lim(x→-∞)f(x)=lim(x→-∞)-1/sqrt(1/x^2+1)'),
    line('lim(x→-∞)-1/sqrt(1/x^2+1)=-1'),
    pick('k_h'),
    SEEN,
  ],
  dv3Q1b1: () => [
    pick('k_quot'),
    line('2x/(2sqrt(1+x^2))=x/sqrt(1+x^2)'),
    line(
      `(1*sqrt(1+x^2)-x*x/sqrt(1+x^2))/(sqrt(1+x^2))^2=((1+x^2)-x^2)/((1+x^2)sqrt(1+x^2))=${DERIV('dv3Q1b1')}`,
    ),
    SEEN,
  ],
  dv3Q1b2: () => [pick('k_pos'), pick('k_lims'), pick('k_inc'), SEEN],
  dv3Q2a: () => [
    pick('k_inv'),
    line('2x*sqrt(1+x^2)+(1+x^2)*x/sqrt(1+x^2)=3x*sqrt(1+x^2)'),
    line(
      `-3x*sqrt(1+x^2)/((1+x^2)sqrt(1+x^2))^2=${DERIV('dv3Q2a')}`,
    ),
    SEEN,
  ],
  dv3Q2b1: () => [pick('k_minus'), line('0/sqrt(1+0)=0'), pick('k_ok'), SEEN],
  dv3Q2b2: () => [
    line('1/((1+0)sqrt(1+0))=1'),
    line(`0/sqrt(1+0)=${nodeOf('dv3Q2b2', 'c_value', 'value').expr!.ref}`),
    line('1(x-0)+0=x'),
    SEEN,
  ],
  dv3Q2c: () => [
    pick('k_diff'),
    line(`x/sqrt(1+x^2)-x>0 ${IFF} x(1/sqrt(1+x^2)-1)>0 ${IFF} x<0`),
    pick('k_ok'),
    SEEN,
  ],
  dv3Q3a: () => [
    pick('k_comp'),
    line('1+tan(x)^2'),
    line(
      `(1+tan(x)^2)*1/((1+tan(x)^2)sqrt(1+tan(x)^2))=1/sqrt(1+tan(x)^2)=sqrt(cos(x)^2)=${DERIV('dv3Q3a')}`,
    ),
    SEEN,
  ],
  dv3Q3b: () => [
    ...proofStep('s1', ['q:3.a', 'an.derivees-usuelles']),
    ...proofStep('s2', ['q:3.a', 'an.derivees-usuelles']),
    ...proofStep('s3', ['step:s2', 'an.signe-derivee']),
    line('tan(0)/sqrt(1+tan(0)^2)-sin(0)=0'),
    pick('k_ok'),
    SEEN,
  ],
  dv3Q3c: () => [
    pick('k_ok'),
    line(
      'g(x)=tan(x)/sqrt(1+tan(x)^2)=tan(x)/sqrt(1/cos(x)^2)=tan(x)*cos(x)=sin(x)',
    ),
    pick('k_all'),
    SEEN,
  ],
};

const proofReasons = (steps: number): string[] => [
  ...Array<string>(steps * 2 - 1).fill('proof_ok'),
  'proof_done',
];

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  dv3Q1a1: ['credit', 'credit', 'pick_ok', 'component_result'],
  dv3Q1a2: ['credit', 'credit', 'pick_ok', 'component_result'],
  dv3Q1b1: ['pick_ok', 'credit', 'credit', 'component_result'],
  dv3Q1b2: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  dv3Q2a: ['pick_ok', 'credit', 'credit', 'component_result'],
  dv3Q2b1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  dv3Q2b2: ['credit', 'credit', 'credit', 'component_result'],
  dv3Q2c: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  dv3Q3a: ['pick_ok', 'credit', 'credit', 'component_result'],
  dv3Q3b: [...proofReasons(3), 'credit', 'pick_ok', 'component_result'],
  dv3Q3c: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
};

/** Each similar question solved alone: his calculation, ending on the graph's result. */
const SIMILAR: Record<Q, [string[], string[]] | null> = {
  dv3Q1a1: [
    [
      'lim(x→+∞)g(x)=lim(x→+∞)2/sqrt(4/x^2+1)',
      'lim(x→+∞)2/sqrt(4/x^2+1)=2',
    ],
    [
      'lim(x→+∞)h(x)=lim(x→+∞)(1+1/x)/sqrt(1+3/x^2)',
      'lim(x→+∞)(1+1/x)/sqrt(1+3/x^2)=1',
    ],
  ],
  dv3Q1a2: [
    [
      'lim(x→-∞)g(x)=lim(x→-∞)-2/sqrt(4/x^2+1)',
      'lim(x→-∞)-2/sqrt(4/x^2+1)=-2',
    ],
    [
      'lim(x→-∞)h(x)=lim(x→-∞)(1/x-1)/(-sqrt(1+3/x^2))',
      'lim(x→-∞)(1/x-1)/(-sqrt(1+3/x^2))=1',
    ],
  ],
  dv3Q1b1: [
    [
      '2x/(2sqrt(4+x^2))=x/sqrt(4+x^2)',
      '(1*sqrt(4+x^2)-x*x/sqrt(4+x^2))/(sqrt(4+x^2))^2=((4+x^2)-x^2)/((4+x^2)sqrt(4+x^2))=4/((4+x^2)sqrt(4+x^2))',
    ],
    [
      '2x/(2sqrt(1+x^2))=x/sqrt(1+x^2)',
      '(1*sqrt(1+x^2)-(x+1)*x/sqrt(1+x^2))/(sqrt(1+x^2))^2=((1+x^2)-x^2-x)/((1+x^2)sqrt(1+x^2))=(1-x)/((1+x^2)sqrt(1+x^2))',
    ],
  ],
  dv3Q1b2: null,
  dv3Q2a: [
    [
      '2x*sqrt(4+x^2)+(4+x^2)*x/sqrt(4+x^2)=3x*sqrt(4+x^2)',
      '-4*3x*sqrt(4+x^2)/((4+x^2)sqrt(4+x^2))^2=-12x/((4+x^2)^2*sqrt(4+x^2))',
    ],
    [
      '2x/(2sqrt(1+x^2))=x/sqrt(1+x^2)',
      '-(x/sqrt(1+x^2))/(sqrt(1+x^2))^2=-x/((1+x^2)sqrt(1+x^2))',
    ],
  ],
  dv3Q2b1: null,
  dv3Q2b2: [
    ['4/((4+0)sqrt(4+0))=1/2', '0/sqrt(4+0)=0', '1/2(x-0)+0=1/2x'],
    ['(1-0)/((1+0)sqrt(1+0))=1', '(0+2)/sqrt(1+0)=2', '1(x-0)+2=x+2'],
  ],
  dv3Q2c: [
    [`x/sqrt(4+x^2)-x/2>0 ${IFF} x(1/sqrt(4+x^2)-1/2)>0 ${IFF} x<0`],
    [`x/sqrt(1+x^2)-x<0 ${IFF} x(1/sqrt(1+x^2)-1)<0 ${IFF} x>0`],
  ],
  dv3Q3a: [
    [
      '1+tan(x)^2',
      '(1+tan(x)^2)*(-tan(x))/((1+tan(x)^2)sqrt(1+tan(x)^2))=-tan(x)/sqrt(1+tan(x)^2)=-tan(x)*cos(x)=-sin(x)',
    ],
    [
      '1+tan(x)^2',
      '(1+tan(x)^2)*tan(x)/sqrt(1+tan(x)^2)=tan(x)*sqrt(1+tan(x)^2)=tan(x)/cos(x)=sin(x)/cos(x)^2',
    ],
  ],
  dv3Q3b: null,
  dv3Q3c: [
    ['h(x)=1/sqrt(1+tan(x)^2)=1/sqrt(1/cos(x)^2)=abs(cos(x))=cos(x)'],
    ['h(x)=sqrt(1+tan(x)^2)*sin(x)=sin(x)/abs(cos(x))=sin(x)/cos(x)=tan(x)'],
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

  it('f′, f″, g′, f(0) and the tangent agree with the engine', () => {
    expect(DERIV('dv3Q1b1')).toBe('1/((1+x^2)sqrt(1+x^2))');
    expect(DERIV('dv3Q3a')).toBe('cos(x)');
    expect(nodeOf('dv3Q2b2', 'c_value', 'value').expr!.ref).toBe('0');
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

  it('1.a in −∞: √(x²) = x kept for x < 0, and the limit 1', () => {
    expect(
      slipAt('dv3Q1a2', 0, 'lim(x→-∞)f(x)=lim(x→-∞)1/sqrt(1/x^2+1)'),
    ).toEqual(named('dv3_root_sign'));
    expect(slipAt('dv3Q1a2', 1, 'lim(x→-∞)-1/sqrt(1/x^2+1)=1')).toEqual(
      named('dv3_limit_sign'),
    );
  });

  it('1.b: u′v − uv′ swapped in f′', () => {
    expect(slipAt('dv3Q1b1', 2, '-1/((1+x^2)sqrt(1+x^2))')).toEqual(
      named('quotient_sign'),
    );
  });

  it('2.b: the tangent y = −x', () => {
    expect(slipAt('dv3Q2b2', 2, '-x')).toEqual(named('tangent_sign'));
  });

  it('3.a: |cos x| read as −cos x', () => {
    expect(slipAt('dv3Q3a', 2, '-cos(x)')).toEqual(named('dv3_abs_cos'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dv3Q1b1', [pick('k_split'), pick('k_quot')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mdv3Q1b1.c_inner');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dv3Q1a1', 0],
    ['dv3Q1a2', 1],
    ['dv3Q1b1', 2],
    ['dv3Q2a', 1],
    ['dv3Q2b1', 1],
    ['dv3Q2b2', 2],
    ['dv3Q2c', 1],
    ['dv3Q3a', 2],
    ['dv3Q3b', 6],
    ['dv3Q3c', 1],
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
