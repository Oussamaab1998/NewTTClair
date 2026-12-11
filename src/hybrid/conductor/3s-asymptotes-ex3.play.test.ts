/**
 * 3s-asymptotes-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and readings to the end (trip, steps, recipe, the
 * two similar questions), a wrong reading refused, the plan's wrong picks
 * answered at once with their mistake, «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every question is a `curve_read` (pack C): the formula is hidden, he reads
 * the annex curve. Every expected line comes from the engine, never typed by
 * hand: a limit read is the line the limit engine confirmed (`limitReveal`),
 * a value or a count is the node's own form (a bare number).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-asymptotes-ex5.play.test.ts.
 */
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { StudentAct } from '../../ai/checks/autoCheck';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-asymptotes-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'as31ai',
  'as31aii',
  'as31b',
  'as31c',
  'as32a',
  'as32b',
  'as32c',
  'as33',
  'as34i',
  'as34ii',
  'as35',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** The graph of a frame of a question (a step's frame or a similar question). */
function graphAt(q: Q, frame: string): Graph {
  const ctx = ctxFor(ID, q);
  const a = ctx.loaded.answers.get(stepKey.main(q, `${methodOf(q)}.${frame}`)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${q}/${frame} has no graph`);
  }
  return a.graph;
}

/** His line for a read: the confirmed limit line, or the bare value / count. */
function readLine(n: GraphNode): string {
  if (n.limit) {
    return limitReveal(n.limit);
  }
  const f = n.forms[0];
  if (f === undefined) {
    throw new Error(`${n.id}: no form`);
  }
  return f;
}

/** The read nodes of a frame's graph, in their order (read1, read2, …). */
const readsOf = (q: Q, frame: string): GraphNode[] =>
  graphAt(q, frame).nodes.filter(n => /^read\d+$/.test(n.id));

const linesOf = (q: Q, frame: string): string[] => readsOf(q, frame).map(readLine);

/** The right look card and the right conclusion card of each question. */
const PICKS: Record<Q, [string, string]> = {
  as31ai: ['k_ends', 'k_ok'],
  as31aii: ['k_near', 'k_ok'],
  as31b: ['k_vert', 'k_ok'],
  as31c: ['k_gap', 'k_ok'],
  as32a: ['k_zero', 'k_ok'],
  as32b: ['k_neg', 'k_ok'],
  as32c: ['k_ok', 'k_ok'],
  as33: ['k_same_x', 'k_ok'],
  as34i: ['k_line', 'k_ok'],
  as34ii: ['k_line', 'k_ok'],
  as35: ['k_ok', 'k_ok'],
};

/** A wrong card on the look step and on the conclusion, with the mistake it names. */
const WRONG: Record<Q, [string, string]> = {
  as31ai: ['k_zero', 'k_swap'],
  as31aii: ['k_val', 'k_same'],
  as31b: ['k_hor', 'k_two'],
  as31c: ['k_same', 'k_b'],
  as32a: ['k_inf', 'k_signs'],
  as32b: ['k_pos', 'k_plus'],
  as32c: ['k_zero', 'k_plus'],
  as33: ['k_cross', 'k_swap'],
  as34i: ['k_vert', 'k_two'],
  as34ii: ['k_axis', 'k_one'],
  as35: ['k_pole', 'k_one'],
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS = (q: Q): StudentAct[] => [
  pick(PICKS[q][0]),
  ...linesOf(q, 'c_read1').map(line),
  pick(PICKS[q][1]),
];

const reasonsOf = (q: Q): string[] => [
  'pick_ok',
  ...readsOf(q, 'c_read1').map(() => 'credit'),
  'pick_ok',
];

const SIMS = ['sim_same', 'sim_twist'] as const;

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
const similarActs = (q: Q): StudentAct[] =>
  SIMS.flatMap(s => [...linesOf(q, s).map(line), next()]);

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
      const toRecipe = playOn(ID, q, STEPS(q));
      expect(toRecipe.reasons).toEqual(['tour_done', ...reasonsOf(q)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      SIMS.forEach(s => expect(ctx.frames.has(`${m}.${s}`)).toBe(true));
      const all = playOn(ID, q, [...STEPS(q), recipeAct(ctx, q), ...similarActs(q)]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        linesOf(q, 'sim_same').length + linesOf(q, 'sim_twist').length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const s of SIMS) {
        const a = ctx.loaded.answers.get(
          stepKey.main(q, `${methodOf(q)}.${s}`),
        ) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${q}.${s}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, linesOf(q, s));
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({
          id: `${q}.${s}`,
          missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)),
        }).toEqual({ id: `${q}.${s}`, missing: [] });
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
});

describe(`${ID}: wrong readings and wrong cards are answered at once`, () => {
  /** The engine's limit line with its value swapped for a wrong one. */
  const swapEnd = (l: string, wrong: string): string => l.replace(/[=][^=]+$/, `=${wrong}`);
  const lastReason = (q: Q, acts: StudentAct[]) => playOn(ID, q, acts).reasons.at(-1);

  /** His line on a read, everything before it right: the board's reason and the slip it names. */
  const atRead = (q: Q, i: number, wrong: string) => {
    const right = linesOf(q, 'c_read1');
    const r = playOn(ID, q, [
      pick(PICKS[q][0]),
      ...right.slice(0, i).map(line),
      line(swapEnd(right[i]!, wrong)),
    ]);
    const match = r.state.session.lines.at(-1)?.match as { slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  it('the sign of an infinity swapped is named at once', () => {
    expect(atRead('as31aii', 0, '+∞')).toEqual({ reason: 'slip_first', slip: 'inf_sign' });
    expect(atRead('as32b', 0, '+∞')).toEqual({ reason: 'slip_first', slip: 'inf_sign' });
    expect(atRead('as32c', 1, '+∞')).toEqual({ reason: 'slip_first', slip: 'inf_sign' });
  });

  it('a limit read with a wrong finite value is not credited', () => {
    // f(0) read for the limit at −∞; 1/(+∞) taken as +∞; f(x)/x read as the intercept.
    for (const [q, i, wrong] of [
      ['as31ai', 0, '0'],
      ['as32a', 0, '+∞'],
      ['as31c', 1, '2'],
    ] as const) {
      expect({ q, reason: atRead(q, i, wrong).reason }).toEqual({ q, reason: 'undiagnosed' });
    }
  });

  it('a wrong value or count is not credited', () => {
    expect(lastReason('as33', [pick('k_same_x'), line('2')])).not.toBe('credit');
    // m = 2: the limit is not reached, no solution.
    expect(lastReason('as34i', [pick('k_line'), line('1'), line('1')])).not.toBe('credit');
    // m > 5: two solutions on the right branch.
    expect(lastReason('as34ii', [pick('k_line'), line('1'), line('1')])).not.toBe('credit');
  });

  it.each(QUESTIONS)('%s: a wrong card is answered at once, the right one moves on', q => {
    const [look, conclude] = WRONG[q];
    const r = playOn(ID, q, [
      pick(look),
      pick(PICKS[q][0]),
      ...linesOf(q, 'c_read1').map(line),
      pick(conclude),
      pick(PICKS[q][1]),
    ]);
    expect(r.reasons[1]).toBe('pick_wrong');
    expect(r.reasons[2]).toBe('pick_ok');
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe(`${methodOf(q)}.recipe`);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['as31ai', 0],
    ['as31aii', 1],
    ['as31b', 2],
    ['as32b', 1],
    ['as33', 2],
    ['as34i', 3],
    ['as35', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS(q).slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
