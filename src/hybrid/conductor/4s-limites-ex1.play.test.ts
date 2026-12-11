/**
 * 4s-limites-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the two
 * similar questions), wrong lines refused, the plan's wrong cards answered at
 * once, «ما نعرفش» to the third level, and every node of a question's graph
 * named in its own words.
 *
 * Pack C with the formula hidden: `curve_read` (questions 1, 2, 3, 4.a, 5.a),
 * `fn_limit_lines` (4.b, f of an inner function) and `analysis_small`
 * extension (5.b). Every expected line comes from the engine, never typed by
 * hand: a limit is the line the limit engine confirmed (`limitReveal`), a
 * value or a count is the node's own form (a bare number).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-asymptotes-ex3 and
 * 3s-limites-ex3 play tests.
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

const ID = '4s-limites-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'lc11ai',
  'lc11aii',
  'lc11b',
  'lc11c',
  'lc12a',
  'lc12b',
  'lc13a',
  'lc13b',
  'lc14a',
  'lc14bi',
  'lc14bii',
  'lc14biii',
  'lc15a',
  'lc15b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

/** The question's first line card: its frame holds the graph of every line. */
const LINE_FRAME: Record<Q, string> = {
  lc11ai: 'c_read1',
  lc11aii: 'c_read1',
  lc11b: 'c_read1',
  lc11c: 'c_read1',
  lc12a: 'c_read1',
  lc12b: 'c_read1',
  lc13a: 'c_read1',
  lc13b: 'c_read1',
  lc14a: 'c_read1',
  lc14bi: 'c_limit',
  lc14bii: 'c_limit',
  lc14biii: 'c_limit',
  lc15a: 'c_read1',
  lc15b: 'c_left',
};

/** The right card of the first pick (null: the question starts on a line) and of the last. */
const PICKS: Record<Q, [string | null, string]> = {
  lc11ai: ['k_ends', 'k_ok'],
  lc11aii: ['k_near', 'k_ok'],
  lc11b: ['k_gap', 'k_ok'],
  lc11c: ['k_ok', 'k_ok'],
  lc12a: ['k_y', 'k_ok'],
  lc12b: ['k_y', 'k_ok'],
  lc13a: ['k_line', 'k_ok'],
  lc13b: ['k_line', 'k_ok'],
  lc14a: ['k_ok', 'k_ok'],
  lc14bi: ['k_zero', 'k_ok'],
  lc14bii: ['k_right', 'k_ok'],
  lc14biii: ['k_inf', 'k_ok'],
  lc15a: ['k_ok', 'k_ok'],
  lc15b: [null, 'k_ok'],
};

/** A wrong card on the first pick (null: none) and on the last. */
const WRONG: Record<Q, [string | null, string]> = {
  lc11ai: ['k_zero', 'k_swap'],
  lc11aii: ['k_val', 'k_both'],
  lc11b: ['k_slope', 'k_b'],
  lc11c: ['k_ab', 'k_nobar'],
  lc12a: ['k_x', 'k_open'],
  lc12b: ['k_ends', 'k_rev'],
  lc13a: ['k_vert', 'k_one'],
  lc13b: ['k_branch', 'k_three'],
  lc14a: ['k_x', 'k_two'],
  lc14bi: ['k_inf', 'k_inner'],
  lc14bii: ['k_left', 'k_left'],
  lc14biii: ['k_minf', 'k_zero'],
  lc15a: ['k_pole', 'k_zero'],
  lc15b: [null, 'k_inf'],
};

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

/** His line for a node: the confirmed limit line, or the bare value / count. */
function lineOf(n: GraphNode): string {
  if (n.limit) {
    return limitReveal(n.limit);
  }
  const f = n.forms[0];
  if (f === undefined) {
    throw new Error(`${n.id}: no form`);
  }
  return f;
}

const linesOf = (q: Q, frame: string): string[] => graphAt(q, frame).nodes.map(lineOf);
const mainLines = (q: Q): string[] => linesOf(q, LINE_FRAME[q]);

const STEPS = (q: Q): StudentAct[] => {
  const [first, last] = PICKS[q];
  return [...(first ? [pick(first)] : []), ...mainLines(q).map(line), pick(last)];
};

const reasonsOf = (q: Q): string[] => [
  ...(PICKS[q][0] ? ['pick_ok'] : []),
  ...mainLines(q).map(() => 'credit'),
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

  it('the engine gives the lines the plan expects', () => {
    expect(mainLines('lc11ai')).toEqual(['lim(x→-∞)f(x)=-∞', 'lim(x→+∞)f(x)=+∞']);
    expect(mainLines('lc13a')).toEqual(['2', '1', '0']);
    expect(mainLines('lc14bi')).toEqual(['lim(x→+∞)f(1/x)=-2']);
    expect(mainLines('lc14bii')).toEqual(['lim(x→0)f(1+x^2)=+∞']);
    expect(mainLines('lc15b')).toEqual(['lim(x→1⁻)h(x)=0', 'lim(x→1⁺)h(x)=0', '0']);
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

describe(`${ID}: wrong lines and wrong cards are answered at once`, () => {
  /** The engine's limit line with its value swapped for a wrong one. */
  const swapEnd = (l: string, wrong: string): string => l.replace(/[=][^=]+$/, `=${wrong}`);

  /** His line on a node, everything before it right: the board's reason and the slip it names. */
  const atLine = (q: Q, i: number, wrong: string) => {
    const right = mainLines(q);
    const first = PICKS[q][0];
    const r = playOn(ID, q, [
      ...(first ? [pick(first)] : []),
      ...right.slice(0, i).map(line),
      line(right[i]!.startsWith('lim') ? swapEnd(right[i]!, wrong) : wrong),
    ]);
    const match = r.state.session.lines.at(-1)?.match as { slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  it('the sign of an infinity swapped is named at once', () => {
    expect(atLine('lc11ai', 0, '+∞')).toEqual({ reason: 'slip_first', slip: 'inf_sign' });
    expect(atLine('lc11aii', 1, '-∞')).toEqual({ reason: 'slip_first', slip: 'inf_sign' });
  });

  it('the composite slips (inner limit only, wrong side) are named at once', () => {
    expect(atLine('lc14bi', 0, '0')).toEqual({
      reason: 'slip_first',
      slip: 'lc1_comp_inner_only',
    });
    expect(atLine('lc14bii', 0, '-∞')).toEqual({
      reason: 'slip_first',
      slip: 'lc1_comp_side',
    });
  });

  it('a wrong value or count is not credited', () => {
    // f(0) read as 0; m < −2 read as one solution; the extension read as 1.
    expect(atLine('lc11c', 0, '0').reason).not.toBe('credit');
    expect(atLine('lc13a', 0, '1').reason).not.toBe('credit');
    expect(atLine('lc15b', 2, '1').reason).not.toBe('credit');
    // a limit at 1 read as a value
    expect(atLine('lc11aii', 0, '-2').reason).not.toBe('credit');
  });

  it.each(QUESTIONS)('%s: a wrong card is answered at once, the right one moves on', q => {
    const [first, last] = WRONG[q];
    const r = playOn(ID, q, [
      ...(first ? [pick(first)] : []),
      ...(PICKS[q][0] ? [pick(PICKS[q][0])] : []),
      ...mainLines(q).map(line),
      pick(last),
      pick(PICKS[q][1]),
    ]);
    if (first) {
      expect(r.reasons[1]).toBe('pick_wrong');
      expect(r.reasons[2]).toBe('pick_ok');
    }
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe(`${methodOf(q)}.recipe`);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['lc11ai', 0],
    ['lc11aii', 1],
    ['lc11b', 2],
    ['lc12b', 1],
    ['lc13a', 3],
    ['lc14a', 2],
    ['lc14bii', 1],
    ['lc15b', 0],
    ['lc15b', 2],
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
