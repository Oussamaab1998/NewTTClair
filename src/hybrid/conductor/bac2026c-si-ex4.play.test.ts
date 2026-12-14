/**
 * bac2026c-si-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named at once
 * (docs/exercises/BAC2026C-SI-EX4.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed (`limitReveal`), a derivative,
 * a rewrite, a primitive or an integral ends on its node's goal, the region
 * of II.4c is its node's target. The work before a result is his.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: the bac2023p-si-ex4 and
 * 4sab-int-5 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { encodeRegion } from '../../engine/area';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2026c-si-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'b26csi4I1',
  'b26csi4I2a1',
  'b26csi4I2a2',
  'b26csi4I2b1',
  'b26csi4I2b2',
  'b26csi4I2c',
  'b26csi4II1a',
  'b26csi4II1b',
  'b26csi4II2',
  'b26csi4II3',
  'b26csi4II4a',
  'b26csi4II4b',
  'b26csi4II4c1',
  'b26csi4II4c2',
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
/** The limit line the engine confirmed for a limit node. */
const limitLine = (q: Q, frame: string, id = 'limit'): string =>
  limitReveal(nodeAt(q, frame, id).limit!);
/** The region of II.4c: the four borders the engine checked. */
const regionOf = (q: Q, frame: string): string =>
  encodeRegion(nodeAt(q, frame, 'region').area!.target);

/** He has explored the plot (the extra after its card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  b26csi4I1: () => [
    pick('k_prod'),
    line(
      `f'(x)=a*ln(x+3)+(ax+b)*1/(x+3)=${goal('b26csi4I1', 'c_compute', 'lines')}`,
    ),
    pick('k_ok'),
  ],
  b26csi4I2a1: () => [
    pick('k_ok'),
    line(`a*ln(1)+(-2a+b)/1=${goal('b26csi4I2a1', 'c_compute', 'lines')}`),
    pick('k_ok'),
  ],
  b26csi4I2a2: () => [pick('k_ok'), line('S={(1;0)}'), pick('k_ok')],
  b26csi4I2b1: () => [
    pick('k_ok'),
    line(limitLine('b26csi4I2b1', 'c_limit')),
    pick('k_none'),
  ],
  b26csi4I2b2: () => [
    line(limitLine('b26csi4I2b2', 'c_rewrite', 'limit_form')),
    line(limitLine('b26csi4I2b2', 'c_limit')),
    pick('k_vert'),
  ],
  b26csi4I2c: () => [
    pick('k_ok'),
    line(limitLine('b26csi4I2c', 'c_limit')),
    pick('k_ok'),
  ],
  b26csi4II1a: () => [pick('k_ok'), SEEN, line('0'), pick('k_ok')],
  b26csi4II1b: () => [pick('k_ok'), SEEN, pick('k_ok'), pick('k_ok')],
  b26csi4II2: () => [pick('k_ok'), pick('k_ok'), pick('k_min'), SEEN],
  b26csi4II3: () => [pick('k_ok'), pick('k_ok'), pick('k_ok'), SEEN],
  b26csi4II4a: () => [
    pick('k_ok'),
    line(goal('b26csi4II4a', 'c_du', 'du')),
    line(goal('b26csi4II4a', 'c_v', 'v')),
    line(
      `u(0)v(0)-u(-2)v(-2)=0-2ln(1)=${goal('b26csi4II4a', 'c_boundary', 'boundary')}`,
    ),
    line('I=0-1/2*J'),
    pick('k_ok'),
  ],
  b26csi4II4b: () => [
    pick('k_ok'),
    line(
      'x^2/(x+3)=(x^2-9+9)/(x+3)=((x-3)(x+3)+9)/(x+3)=x-3+9/(x+3)',
    ),
    pick('k_ok'),
  ],
  b26csi4II4c1: () => [
    pick('k_ok'),
    line(`F(x)=${goal('b26csi4II4c1', 'c_primitive', 'primitive')}`),
    line(
      `F(0)-F(-2)=9ln(3)-(2+6)=${goal('b26csi4II4c1', 'c_value', 'value')}`,
    ),
    pick('k_ok'),
  ],
  b26csi4II4c2: () => [
    line(regionOf('b26csi4II4c2', 'c_value')),
    pick('k_neg'),
    line(`K=-I=1/2*J=${goal('b26csi4II4c2', 'c_value', 'value')}`),
    pick('k_ok'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  b26csi4I1: ['pick_ok', 'credit', 'pick_ok'],
  b26csi4I2a1: ['pick_ok', 'credit', 'pick_ok'],
  b26csi4I2a2: ['pick_ok', 'credit', 'pick_ok'],
  b26csi4I2b1: ['pick_ok', 'credit', 'pick_ok'],
  b26csi4I2b2: ['credit', 'credit', 'pick_ok'],
  b26csi4I2c: ['pick_ok', 'credit', 'pick_ok'],
  b26csi4II1a: ['pick_ok', 'component_result', 'credit', 'pick_ok'],
  b26csi4II1b: ['pick_ok', 'component_result', 'pick_ok', 'pick_ok'],
  b26csi4II2: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  b26csi4II3: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
  b26csi4II4a: ['pick_ok', 'credit', 'credit', 'credit', 'credit', 'pick_ok'],
  b26csi4II4b: ['pick_ok', 'credit', 'pick_ok'],
  b26csi4II4c1: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  b26csi4II4c2: ['credit', 'pick_ok', 'credit', 'pick_ok'],
};

const limits = (q: Q, rewrite: boolean): [string[], string[]] => {
  const lines = (s: string) =>
    rewrite ? [limitLine(q, s, 'limit_form'), limitLine(q, s)] : [limitLine(q, s)];
  return [lines('sim_same'), lines('sim_twist')];
};

/**
 * Each similar question solved alone, his lines: the work is his, every
 * result is the similar graph's own (its goal, its limit line).
 */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  b26csi4I1: () => [
    [`g'(x)=a*ln(x+1)+(ax+b)*1/(x+1)=${goal('b26csi4I1', 'sim_same', 'lines')}`],
    [`h'(x)=a*ln(2x+1)+(ax+b)*2/(2x+1)=${goal('b26csi4I1', 'sim_twist', 'lines')}`],
  ],
  b26csi4I2a1: () => [
    [`a*ln(1)+(-a+b)/1=${goal('b26csi4I2a1', 'sim_same', 'lines')}`],
    [`a*ln(1)+(0+b)/1=${goal('b26csi4I2a1', 'sim_twist', 'lines')}`],
  ],
  b26csi4I2a2: () => [['-3a=6', 'S={(-2;0)}'], ['3a=3', 'S={(1;2)}']],
  b26csi4I2b1: () => limits('b26csi4I2b1', false),
  b26csi4I2b2: () => limits('b26csi4I2b2', true),
  b26csi4I2c: () => limits('b26csi4I2c', false),
  b26csi4II1a: () => [['0'], ['0']],
  b26csi4II4a: () => [
    [
      goal('b26csi4II4a', 'sim_same', 'du'),
      goal('b26csi4II4a', 'sim_same', 'v'),
      `u(1)v(1)-u(0)v(0)=1/2*ln(2)-0=${goal('b26csi4II4a', 'sim_same', 'boundary')}`,
      `J=${goal('b26csi4II4a', 'sim_same', 'result')}`,
    ],
    [
      goal('b26csi4II4a', 'sim_twist', 'du'),
      goal('b26csi4II4a', 'sim_twist', 'v'),
      `u(1)v(1)-u(0)v(0)=e-0=${goal('b26csi4II4a', 'sim_twist', 'boundary')}`,
      `J=${goal('b26csi4II4a', 'sim_twist', 'result')}`,
    ],
  ],
  b26csi4II4b: () => [
    [`x-1+1/(x+1)=((x-1)(x+1)+1)/(x+1)=${goal('b26csi4II4b', 'sim_same', 'rewrite_line')}`],
    [`x+2+4/(x-2)=((x+2)(x-2)+4)/(x-2)=${goal('b26csi4II4b', 'sim_twist', 'rewrite_line')}`],
  ],
  b26csi4II4c1: () => [
    [
      `F(x)=${goal('b26csi4II4c1', 'sim_same', 'primitive')}`,
      `F(1)-F(0)=${goal('b26csi4II4c1', 'sim_same', 'value')}`,
    ],
    [
      `F(x)=${goal('b26csi4II4c1', 'sim_twist', 'primitive')}`,
      `F(1)-F(0)=${goal('b26csi4II4c1', 'sim_twist', 'value')}`,
    ],
  ],
  b26csi4II4c2: () => [
    [
      `F(x)=${goal('b26csi4II4c2', 'sim_same', 'primitive')}`,
      `F(1)-F(-1)=${goal('b26csi4II4c2', 'sim_same', 'value')}`,
    ],
    [
      `F(x)=${goal('b26csi4II4c2', 'sim_twist', 'primitive')}`,
      `F(0)-F(-1)=${goal('b26csi4II4c2', 'sim_twist', 'value')}`,
    ],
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
      // II.1b, II.2 and II.3 are picks only, with no similar question.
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
    const missing: Record<string, string[]> = {};
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]?.();
      if (!s) {
        continue;
      }
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s[i]!);
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        const left = a.graph.nodes.map(n => n.id).filter(n => !credited.has(n));
        if (left.length > 0) {
          missing[id] = left;
        }
      });
    }
    expect(missing).toEqual({});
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

  it('II.4c: the region is chosen on the AreaUnderCurve screen (the axis on top)', () => {
    expect(regionOf('b26csi4II4c2', 'c_value')).toBe('haut=axe; bas=C; x=-2..0');
    const r = playOn(ID, 'b26csi4II4c2', [line('haut=C; bas=axe; x=-2..0')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mb26csi4II4c2.c_region');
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

  it('I.1: (ln(x + 3))′ written 1/x', () => {
    expect(slipAt('b26csi4I1', 1, 'a*ln(x+3)+(ax+b)/x')).toEqual(
      named('b26csi4_ln_inner'),
    );
  });

  it('II.4c: the area taken as I, a negative number', () => {
    expect(slipAt('b26csi4II4c2', 2, '4-9/2*ln(3)')).toEqual(
      named('b26csi4_area_sign'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'b26csi4II1a', [pick('k_f'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['b26csi4I1', 1],
    ['b26csi4I2a2', 1],
    ['b26csi4I2b2', 0],
    ['b26csi4I2c', 0],
    ['b26csi4II1a', 2],
    ['b26csi4II2', 1],
    ['b26csi4II4a', 0],
    ['b26csi4II4a', 4],
    ['b26csi4II4b', 1],
    ['b26csi4II4c2', 0],
    ['b26csi4II4c2', 2],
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
