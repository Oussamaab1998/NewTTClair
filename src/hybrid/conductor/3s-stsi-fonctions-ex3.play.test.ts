/**
 * 3s-stsi-fonctions-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named at once
 * (docs/exercises/3S-STSI-FONCTIONS-EX3.md), «ما نعرفش» to the third level,
 * and every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a letter
 * line ends on its node's goal, a system ends on the engine's set
 * (`systemReveal`), a limit line is the one the limit engine confirmed
 * (`limitReveal`), a derivative or a rewrite ends on its node's goal, a top
 * is its node's value, a count is its node's form, a chain of equivalences
 * starts on the graph's `start` and ends on its goals. The other pieces of a
 * line are his work (the number put in place of x, the rule applied).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-stsi-etude-ex4,
 * 3s-stsi-derivee-ex1, 3s-etude-ex3, 1s-sys-1.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { systemReveal } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-stsi-fonctions-ex3';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'sf3Q1a1',
  'sf3Q1a2',
  'sf3Q1a3',
  'sf3Q1a4',
  'sf3Q1b',
  'sf3Q2a1',
  'sf3Q2a2',
  'sf3Q2b1',
  'sf3Q2b2',
  'sf3Q3a1',
  'sf3Q3a2',
  'sf3Q3b',
  'sf3Q3c1',
  'sf3Q3c2',
  'sf3Q4a1',
  'sf3Q4a2',
  'sf3Q4b1',
  'sf3Q4b2',
  'sf3Q4c',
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
/** A value node: its exact value. */
const valueOf = (q: Q, frame: string, id: string): string =>
  fractionToPlain(nodeAt(q, frame, id).value!);
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** A letter line: the label, the value put in place (his work, the graph's ref), the goal. */
const letters = (q: Q, frame: string, label: string): string => {
  const r = ref(q, frame, 'lines');
  const g = goal(q, frame, 'lines');
  return r === g ? `${label}=${g}` : `${label}=${r}=${g}`;
};
/** His rewrite line: the printed side, then the graph's own goal. */
const rewrite = (q: Q, frame: string): string =>
  `${ref(q, frame, 'rewrite_line')}=${goal(q, frame, 'rewrite_line')}`;
/** His derivative line: the rule applied (his work), then the goal. */
const derive = (q: Q, frame: string, work: string): string =>
  `${work}=${goal(q, frame, 'deriv')}`;
/** A count read on the curve: the node's first form. */
const count = (q: Q, frame: string, id: string): string =>
  (nodeAt(q, frame, id) as { forms?: string[] }).forms![0]!;
/** The engine's set for a system graph. */
const setLine = (q: Q, frame: string): string =>
  systemReveal(nodeAt(q, frame, 'system').system!);

/** start ⇔ every goal of the graph, in its order. */
function chain(q: Q, frame: string): string {
  const r = nodeAt(q, frame, 'equiv').relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${q}/${frame}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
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
    `${slopeWork}=${s}`,
    `${valueWork}=${v}`,
    `(${s})(${shift})+(${v})=${goal(q, frame, 'line')}`,
  ];
}

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** His work on the system before the set: c replaced, then b removed (each line a right consequence, noted; the set gives the credit). */
const SYS_WORK = ['-a-b+2=4', 'a+b=-2', '3a+b-(a+b)=0-(-2)', '2a=2', 'a=1', 'b=-3'];

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  sf3Q1a1: () => [pick('k_ok'), line(letters('sf3Q1a1', 'c_compute', "f'(x)")), pick('k_ok')],
  sf3Q1a2: () => [pick('k_ok'), line(letters('sf3Q1a2', 'c_compute', 'f(0)')), pick('k_ok')],
  sf3Q1a3: () => [pick('k_ok'), line(letters('sf3Q1a3', 'c_compute', 'f(-1)')), pick('k_ok')],
  sf3Q1a4: () => [pick('k_ok'), line(letters('sf3Q1a4', 'c_compute', "f'(1)")), pick('k_ok')],
  sf3Q1b: () => [
    pick('k_ok'),
    ...[...SYS_WORK, setLine('sf3Q1b', 'c_solve')].map(line),
    pick('k_ok'),
  ],
  sf3Q2a1: () => [
    line(limitLine('sf3Q2a1', 'c_rewrite', 'limit_form')),
    line(limitLine('sf3Q2a1', 'c_limit')),
    pick('k_far'),
  ],
  sf3Q2a2: () => [
    line(limitLine('sf3Q2a2', 'c_rewrite', 'limit_form')),
    line(limitLine('sf3Q2a2', 'c_limit')),
    pick('k_far'),
  ],
  sf3Q2b1: () => [
    pick('k_poly'),
    line(goal('sf3Q2b1', 'c_inner', 'inner_d')),
    line(`3x^2-3*1=${goal('sf3Q2b1', 'c_derive', 'deriv')}`),
  ],
  sf3Q2b2: () => [
    pick('k_sign'),
    line(`(-1)^3-3(-1)+2=${valueOf('sf3Q2b2', 'c_top', 'top')}`),
    line(`1^3-3*1+2=${valueOf('sf3Q2b2', 'c_top2', 'top2')}`),
    pick('k_four'),
    pick('k_table'),
  ],
  sf3Q3a1: () => [
    pick('k_poly'),
    line(goal('sf3Q3a1', 'c_inner', 'inner_d')),
    line(derive('sf3Q3a1', 'c_derive', '3*2x')),
  ],
  sf3Q3a2: () => [
    pick('k_minus'),
    line(`0^3-3*0+2=${valueOf('sf3Q3a2', 'c_point', 'point')}`),
    pick('k_ok'),
    SEEN,
  ],
  sf3Q3b: () => [pick('k_rule'), line(rewrite('sf3Q3b', 'c_rewrite')), pick('k_center')],
  sf3Q3c1: () =>
    tangentLines('sf3Q3c1', 'c_line', '3(0-1)(0+1)', '0^3-3*0+2', 'x-0').map(line),
  sf3Q3c2: () => [pick('k_x'), line(chain('sf3Q3c2', 'c_solve')), pick('k_pos')],
  sf3Q4a1: () => [pick('k_rule'), line(rewrite('sf3Q4a1', 'c_rewrite')), pick('k_center')],
  sf3Q4a2: () => [pick('k_rule'), line(rewrite('sf3Q4a2', 'c_rewrite')), pick('k_center')],
  sf3Q4b1: () => [
    pick('k_h'),
    SEEN,
    line(count('sf3Q4b1', 'c_read1', 'read1')),
    line(count('sf3Q4b1', 'c_read2', 'read2')),
    line(count('sf3Q4b1', 'c_read3', 'read3')),
    pick('k_ok'),
  ],
  sf3Q4b2: () => [
    pick('k_h'),
    SEEN,
    line(count('sf3Q4b2', 'c_read1', 'read1')),
    line(count('sf3Q4b2', 'c_read2', 'read2')),
    pick('k_ok'),
  ],
  sf3Q4c: () => [pick('k_two'), pick('k_I'), SEEN, pick('k_curve')],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const PLP = ['pick_ok', 'credit', 'pick_ok'];
const REASONS: Record<Q, string[]> = {
  sf3Q1a1: PLP,
  sf3Q1a2: PLP,
  sf3Q1a3: PLP,
  sf3Q1a4: PLP,
  sf3Q1b: ['pick_ok', ...SYS_WORK.map(() => 'line_note'), 'credit', 'pick_ok'],
  sf3Q2a1: ['credit', 'credit', 'pick_ok'],
  sf3Q2a2: ['credit', 'credit', 'pick_ok'],
  sf3Q2b1: ['pick_ok', 'credit', 'credit'],
  sf3Q2b2: ['pick_ok', 'credit', 'credit', 'pick_ok', 'pick_ok'],
  sf3Q3a1: ['pick_ok', 'credit', 'credit'],
  sf3Q3a2: ['pick_ok', 'credit', 'pick_ok', 'component_result'],
  sf3Q3b: PLP,
  sf3Q3c1: ['credit', 'credit', 'credit'],
  sf3Q3c2: PLP,
  sf3Q4a1: PLP,
  sf3Q4a2: PLP,
  sf3Q4b1: ['pick_ok', 'component_result', 'credit', 'credit', 'credit', 'pick_ok'],
  sf3Q4b2: ['pick_ok', 'component_result', 'credit', 'credit', 'pick_ok'],
  sf3Q4c: ['pick_ok', 'pick_ok', 'component_result', 'pick_ok'],
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own. The questions led by picks only and the
 * table (2.b, 3.a inflection, 4.c) have no similar question.
 */
const twice = (f: (frame: string) => string[]): [string[], string[]] => [
  f('sim_same'),
  f('sim_twist'),
];
const SIMILAR: Record<Q, (() => [string[], string[]]) | null> = {
  sf3Q1a1: () => [[letters('sf3Q1a1', 'sim_same', "g'(x)")], [letters('sf3Q1a1', 'sim_twist', "h'(x)")]],
  sf3Q1a2: () => [[letters('sf3Q1a2', 'sim_same', 'g(0)')], [letters('sf3Q1a2', 'sim_twist', 'h(2)')]],
  sf3Q1a3: () => [[letters('sf3Q1a3', 'sim_same', 'g(1)')], [letters('sf3Q1a3', 'sim_twist', 'h(-2)')]],
  sf3Q1a4: () => [[letters('sf3Q1a4', 'sim_same', "g'(2)")], [letters('sf3Q1a4', 'sim_twist', "h'(-1)")]],
  // c = 1, a + b + c = 3, 3a + b = 0; c = 3, a − b + c = 1, a + b = 4.
  sf3Q1b: () => [
    ['a+b+1=3', 'a+b=2', '2a=-2', 'a=-1', setLine('sf3Q1b', 'sim_same')],
    ['a-b+3=1', 'a-b=-2', '2a=2', 'a=1', setLine('sf3Q1b', 'sim_twist')],
  ],
  sf3Q2a1: () => [
    [limitLine('sf3Q2a1', 'sim_same')],
    [limitLine('sf3Q2a1', 'sim_twist', 'limit_form'), limitLine('sf3Q2a1', 'sim_twist')],
  ],
  sf3Q2a2: () =>
    twice(s => [limitLine('sf3Q2a2', s, 'limit_form'), limitLine('sf3Q2a2', s)]),
  // g(x) = 2x³ + 3x² − 36x + 5; g(x) = −x³ + 6x² − 9x + 4.
  sf3Q2b1: () => [
    [goal('sf3Q2b1', 'sim_same', 'inner_d'), derive('sf3Q2b1', 'sim_same', '3*2x^2+2*3x-36')],
    [goal('sf3Q2b1', 'sim_twist', 'inner_d'), derive('sf3Q2b1', 'sim_twist', '-3x^2+2*6x-9')],
  ],
  sf3Q2b2: null,
  // g′(x) = 3x² − 12x; h′(x) = 3x² + 6x.
  sf3Q3a1: () => [
    [goal('sf3Q3a1', 'sim_same', 'inner_d'), derive('sf3Q3a1', 'sim_same', '3*2x-12')],
    [goal('sf3Q3a1', 'sim_twist', 'inner_d'), derive('sf3Q3a1', 'sim_twist', '3*2x+6')],
  ],
  sf3Q3a2: null,
  sf3Q3b: () => twice(s => [rewrite('sf3Q3b', s)]),
  // g(x) = x³ − 6x + 1 at 0; h(x) = −x³ + 6x² − 9x + 4 at 2.
  sf3Q3c1: () => [
    tangentLines('sf3Q3c1', 'sim_same', '3*0^2-6', '0^3-6*0+1', 'x-0'),
    tangentLines('sf3Q3c1', 'sim_twist', '-3*2^2+12*2-9', '-2^3+6*2^2-9*2+4', 'x-2'),
  ],
  sf3Q3c2: () => twice(s => [chain('sf3Q3c2', s)]),
  sf3Q4a1: () => twice(s => [rewrite('sf3Q4a1', s)]),
  sf3Q4a2: () => twice(s => [rewrite('sf3Q4a2', s)]),
  sf3Q4b1: () => twice(s => ['read1', 'read2', 'read3'].map(n => count('sf3Q4b1', s, n))),
  sf3Q4b2: () => twice(s => ['read1', 'read2'].map(n => count('sf3Q4b2', s, n))),
  sf3Q4c: null,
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

  it('the system and the tops come from the engine', () => {
    expect(setLine('sf3Q1b', 'c_solve')).toBe('S={(1;-3;2)}');
    expect(valueOf('sf3Q2b2', 'c_top', 'top')).toBe('4');
    expect(valueOf('sf3Q2b2', 'c_top2', 'top2')).toBe('0');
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

  it('1.a: c kept in f′, the exponent kept, (−1)³ taken positive', () => {
    expect(slipAt('sf3Q1a1', 1, "f'(x)=3a*x^2+b+c")).toEqual(named('sf3_constant_kept'));
    expect(slipAt('sf3Q1a1', 1, "f'(x)=3a*x^3+b")).toEqual(named('sf3_power_kept'));
    expect(slipAt('sf3Q1a3', 1, 'f(-1)=a-b+c')).toEqual(named('sf3_cube_of_negative'));
  });

  it('2.b: −3x derived as −3x; 4.a: the double product forgotten', () => {
    expect(slipAt('sf3Q2b1', 2, '3x^2-3x')).toEqual(named('sf3_linear_kept'));
    expect(slipAt('sf3Q4a1', 1, '(x^2+1)(x+2)')).toEqual(named('sf3_square_no_double'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'sf3Q1a2', [pick('k_w1'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['sf3Q1a1', 1],
    ['sf3Q1a3', 0],
    ['sf3Q1b', 1],
    ['sf3Q2a1', 0],
    ['sf3Q2b1', 2],
    ['sf3Q2b2', 1],
    ['sf3Q3a2', 1],
    ['sf3Q3b', 1],
    ['sf3Q3c1', 2],
    ['sf3Q4a2', 1],
    ['sf3Q4b1', 3],
    ['sf3Q4b2', 2],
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
