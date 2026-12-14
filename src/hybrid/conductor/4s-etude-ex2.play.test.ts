/**
 * 4s-etude-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the two similar questions), the plan's typical slips named at once
 * (docs/exercises/4S-ETUDE-EX2.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine: the limits, f′(x), the
 * tangent, α and the chain of 4.b are the graphs' own references and goals.
 * The steps before a result are his work (a calculation). A curve after the
 * last card is looked at (a component event).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-derivabilite-ex3.play.test.ts.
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

const ID = '4s-etude-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

const QUESTIONS = [
  'eu2Q1a',
  'eu2Q1b1',
  'eu2Q1b2',
  'eu2Q1c1',
  'eu2Q1c2',
  'eu2Q1c3',
  'eu2Q2a1',
  'eu2Q2a2',
  'eu2Q2b1',
  'eu2Q2b2',
  'eu2Q3a',
  'eu2Q3b',
  'eu2Q4a',
  'eu2Q4b',
  'eu2Q5',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m${q}`;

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

/** start ⇔ every goal of the graph, in its order. */
function chain(q: Q): string {
  const r = nodeOf(q, 'c_solve', 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}

const F = 'x+sqrt(x^2+2x+2)';
const B1 = '(2+2/x)/(-sqrt(1+2/x+2/x^2)-1)';
const C1 = '1/(sqrt(x^2+2x+2)+x+1)';
const DER = '1+(x+1)/sqrt((x+1)^2+1)';

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  eu2Q1a: () => [
    line('x^2+2x+2=(x+1)^2+1'),
    line('(x+1)^2+1>=1>0'),
    pick('k_R'),
    SEEN,
  ],
  eu2Q1b1: () => [
    pick('k_conj'),
    line(`${F}=(2x+2)/(sqrt(x^2+2x+2)-x)=${B1}`),
    pick('k_abs'),
    SEEN,
  ],
  eu2Q1b2: () => [
    line(`lim(x→-∞)f(x)=lim(x→-∞)${B1}`),
    line(`lim(x→-∞)${B1}=-1`),
    pick('k_h'),
    SEEN,
  ],
  eu2Q1c1: () => [
    pick('k_conj'),
    line(`${F}-(2x+1)=sqrt(x^2+2x+2)-(x+1)=${C1}`),
    pick('k_ok'),
    SEEN,
  ],
  eu2Q1c2: () => [
    line(`lim(x→+∞)(f(x)-(2x+1))=lim(x→+∞)${C1}`),
    line(`lim(x→+∞)${C1}=0`),
    pick('k_obl'),
    SEEN,
  ],
  eu2Q1c3: () => [
    line(`${F}-(2x+1)=sqrt((x+1)^2+1)-(x+1)`),
    line('sqrt((x+1)^2+1)-(x+1)>abs(x+1)-(x+1)>=0'),
    pick('k_above'),
    SEEN,
  ],
  eu2Q2a1: () => [
    pick('k_ok'),
    line('2x+2'),
    line(`1+2(x+1)/(2sqrt(x^2+2x+2))=${DER}`),
    SEEN,
  ],
  eu2Q2a2: () => [
    pick('k_band'),
    line(`${DER}<1+1=2`),
    line(`${DER}>1-1=0`),
    pick('k_ok'),
    SEEN,
  ],
  eu2Q2b1: () => [pick('k_pos'), pick('k_ends'), pick('k_inc'), SEEN],
  eu2Q2b2: () => [
    pick('k_ok'),
    line('lim(x→-∞)f(x)=-1'),
    line('lim(x→+∞)f(x)=+∞'),
    pick('k_J'),
    pick('k_ok'),
    SEEN,
  ],
  eu2Q3a: () => [
    line('-1+sqrt(1)=0'),
    line('1+0/sqrt(0+1)=1'),
    line('1(x+1)+0=x+1'),
    SEEN,
  ],
  eu2Q3b: () => [
    line(`${F}-(x+1)=sqrt((x+1)^2+1)-1`),
    line('sqrt((x+1)^2+1)-1>=sqrt(1)-1=0'),
    pick('k_touch'),
    SEEN,
  ],
  eu2Q4a: () => [
    pick('k_ok'),
    line('φ(1,5)<0<φ(1)'),
    line('1<α<1,5'),
    pick('k_one'),
    SEEN,
  ],
  eu2Q4b: () => [pick('k_pos'), line(chain('eu2Q4b')), pick('k_ok'), SEEN],
  eu2Q5: () => [pick('k_ok'), pick('k_ok'), pick('k_ok'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  eu2Q1a: ['credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q1b1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  eu2Q1b2: ['credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q1c1: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  eu2Q1c2: ['credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q1c3: ['credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q2a1: ['pick_ok', 'credit', 'credit', 'component_result'],
  eu2Q2a2: ['pick_ok', 'credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q2b1: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  eu2Q2b2: [
    'pick_ok',
    'credit',
    'credit',
    'pick_ok',
    'pick_ok',
    'component_result',
  ],
  eu2Q3a: ['credit', 'credit', 'credit', 'component_result'],
  eu2Q3b: ['credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q4a: ['pick_ok', 'credit', 'credit', 'pick_ok', 'component_result'],
  eu2Q4b: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  eu2Q5: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

const G1 = 'x+sqrt(x^2+4x+5)';
const H1 = 'x+sqrt(x^2-2x+3)';
const GB = '(4+5/x)/(-sqrt(1+4/x+5/x^2)-1)';
const HB = '(-2+3/x)/(-sqrt(1-2/x+3/x^2)-1)';
const GC = '1/(sqrt(x^2+4x+5)+x+2)';
const HC = '2/(sqrt(x^2-2x+3)+x-1)';
const TC = '1/(sqrt(x^2+6x+10)+x+3)';
const GD = '1+(x+2)/sqrt((x+2)^2+1)';
const HD = '1+(x-1)/sqrt((x-1)^2+2)';

/** Each similar question solved alone: his calculation, ending on the graph's result. */
const SIMILAR: Record<Q, [string[], string[]] | null> = {
  eu2Q1a: [
    ['x^2+4x+5=(x+2)^2+1', '(x+2)^2+1>=1>0'],
    ['x^2-6x+10=(x-3)^2+1', '(x-3)^2+1>=1>0'],
  ],
  eu2Q1b1: [
    [`${G1}=(4x+5)/(sqrt(x^2+4x+5)-x)=${GB}`],
    [`${H1}=(-2x+3)/(sqrt(x^2-2x+3)-x)=${HB}`],
  ],
  eu2Q1b2: [
    [`lim(x→-∞)g(x)=lim(x→-∞)${GB}`, `lim(x→-∞)${GB}=-2`],
    [`lim(x→-∞)h(x)=lim(x→-∞)${HB}`, `lim(x→-∞)${HB}=1`],
  ],
  eu2Q1c1: [
    [`${G1}-(2x+2)=sqrt(x^2+4x+5)-(x+2)=${GC}`],
    [`${H1}-(2x-1)=sqrt(x^2-2x+3)-(x-1)=${HC}`],
  ],
  eu2Q1c2: [
    [`lim(x→+∞)(g(x)-(2x+2))=lim(x→+∞)${GC}`, `lim(x→+∞)${GC}=0`],
    [`lim(x→+∞)(h(x)-(2x+3))=lim(x→+∞)${TC}`, `lim(x→+∞)${TC}=0`],
  ],
  eu2Q1c3: [
    [
      `${G1}-(2x+2)=sqrt((x+2)^2+1)-(x+2)`,
      'sqrt((x+2)^2+1)-(x+2)>abs(x+2)-(x+2)>=0',
    ],
    [
      `${H1}-(2x-1)=sqrt((x-1)^2+2)-(x-1)`,
      'sqrt((x-1)^2+2)-(x-1)>abs(x-1)-(x-1)>=0',
    ],
  ],
  eu2Q2a1: [
    ['2x+4', `1+(2x+4)/(2sqrt(x^2+4x+5))=${GD}`],
    ['2x-2', `1+(2x-2)/(2sqrt(x^2-2x+3))=${HD}`],
  ],
  eu2Q2a2: [
    [`${GD}<1+1=2`, `${GD}>1-1=0`],
    [`${HD}<1+1=2`, `${HD}>1-1=0`],
  ],
  eu2Q2b1: null,
  eu2Q2b2: [
    ['lim(x→-∞)g(x)=-2', 'lim(x→+∞)g(x)=+∞'],
    ['lim(x→-∞)h(x)=1', 'lim(x→+∞)h(x)=+∞'],
  ],
  eu2Q3a: [
    ['2+sqrt(4)=4', '1+0/sqrt(0+4)=1', '1(x-2)+4=x+2'],
    ['sqrt(1)=1', '2+0/sqrt(0+1)=2', '2(x-0)+1=2x+1'],
  ],
  eu2Q3b: [
    [
      'x+sqrt(x^2-4x+8)-(x+2)=sqrt((x-2)^2+4)-2',
      'sqrt((x-2)^2+4)-2>=sqrt(4)-2=0',
    ],
    ['2x+sqrt(x^2+1)-(2x+1)=sqrt(x^2+1)-1', 'sqrt(x^2+1)-1>=sqrt(1)-1=0'],
  ],
  eu2Q4a: [
    ['ψ(2,5)<0<ψ(2)', '2<α<2,5'],
    ['ψ(1)<0<ψ(0,5)', '0,5<α<1'],
  ],
  eu2Q4b: [
    [
      [
        'x+sqrt(x^2+4x+5)=3x',
        'sqrt(x^2+4x+5)=2x',
        'x^2+4x+5=4x^2',
        '3x^2-4x-5=0',
        'x=(2+sqrt(19))/3',
      ].join(IFF),
    ],
    [
      [
        'x+sqrt(x^2+2x+2)=4x',
        'sqrt(x^2+2x+2)=3x',
        'x^2+2x+2=9x^2',
        '4x^2-x-1=0',
        'x=(1+sqrt(17))/8',
      ].join(IFF),
    ],
  ],
  eu2Q5: null,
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

  it('f′, the tangent and α agree with the engine', () => {
    expect(nodeOf('eu2Q2a1', 'c_derive', 'deriv').expr!.ref).toBe(DER);
    expect(chain('eu2Q4b').endsWith('x=(1+sqrt(7))/3')).toBe(true);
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

  it('1.a: the constant of the forme canonique not corrected', () => {
    expect(slipAt('eu2Q1a', 0, '(x+1)^2+2')).toEqual(
      named('eu2_square_constant'),
    );
  });

  it('1.b: √(x²) = x kept for x < 0', () => {
    expect(slipAt('eu2Q1b1', 1, '(2+2/x)/(sqrt(1+2/x+2/x^2)-1)')).toEqual(
      named('eu2_abs_forgotten'),
    );
  });

  it('1.b: the limit 0 or +1 in −∞', () => {
    expect(slipAt('eu2Q1b2', 1, `lim(x→-∞)${B1}=0`)).toEqual(
      named('eu2_fi_zero'),
    );
    expect(slipAt('eu2Q1b2', 1, `lim(x→-∞)${B1}=1`)).toEqual(
      named('eu2_minus_lost'),
    );
  });

  it('1.c: the limit of the gap read as its numerator', () => {
    expect(slipAt('eu2Q1c2', 1, `lim(x→+∞)${C1}=1`)).toEqual(
      named('eu2_numerator_limit'),
    );
  });

  it('3.a: the tangent y = x − 1, and the point forgotten', () => {
    expect(slipAt('eu2Q3a', 2, 'x-1')).toEqual(named('tangent_sign'));
    expect(slipAt('eu2Q3a', 2, 'x')).toEqual(named('eu2_point_forgotten'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'eu2Q2b1', [pick('k_change'), pick('k_pos')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('meu2Q2b1.c_ends');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['eu2Q1a', 0],
    ['eu2Q1b1', 1],
    ['eu2Q1b2', 1],
    ['eu2Q1c1', 1],
    ['eu2Q1c2', 0],
    ['eu2Q1c3', 1],
    ['eu2Q2a1', 2],
    ['eu2Q2a2', 2],
    ['eu2Q2b1', 1],
    ['eu2Q2b2', 1],
    ['eu2Q3a', 2],
    ['eu2Q3b', 1],
    ['eu2Q4a', 1],
    ['eu2Q4b', 1],
    ['eu2Q5', 2],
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
