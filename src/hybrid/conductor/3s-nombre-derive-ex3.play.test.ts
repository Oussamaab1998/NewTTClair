/**
 * 3s-nombre-derive-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), wrong lines and wrong cards answered at once, and
 * «ما نعرفش» to the third level.
 *
 * The annex curve's formula is hidden: questions 1 and 2 are `curve_read`
 * (a read is the node's own form, a bare number), 3 is `fn_tangent` and
 * `analysis_small` `half_tangents` on the hidden pieces, 4 is `fn_limit_lines`
 * on a rate (his line is the limit of the rate, = f′(a) read before). The
 * read values are the engine's node forms; the tangent and limit lines are
 * the lines the engine credits (probed in docs/exercises/3S-NOMBRE-DERIVE-EX3.md).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-asymptotes-ex3.play.test.ts.
 */
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import type { StudentAct } from '../../ai/checks/autoCheck';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-nombre-derive-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = ['nd31a', 'nd31b', 'nd32', 'nd33a', 'nd33b', 'nd34a', 'nd34b', 'nd34c'] as const;
type Q = (typeof QUESTIONS)[number];
const READS: readonly Q[] = ['nd31a', 'nd31b', 'nd32'];

const methodOf = (q: string): string => `m${q}`;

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

/** A read's line: the node's own form (a bare number), from the engine. */
function form(n: GraphNode): string {
  const f = n.forms[0];
  if (f === undefined) {
    throw new Error(`${n.id}: no form`);
  }
  return f;
}
const readLines = (q: Q, frame: string): string[] =>
  graphAt(q, frame)
    .nodes.filter(n => /^read\d+$/.test(n.id))
    .map(form);

/** The lines of the questions that are not reads, main frame and similar questions. */
const LINES: Partial<Record<Q, { main: string[]; sim_same: string[]; sim_twist: string[] }>> = {
  nd33a: {
    main: ['1', '-1', '(x-2)-1=x-3'],
    sim_same: ['-2', '0', '-2(x-(-1))+0=-2x-2'],
    sim_twist: ['1', '1', '1(x-2)+1=x-1'],
  },
  nd33b: {
    main: ['2', '2(x-0)+(-1)=2x-1', '-1', '-1(x-0)-1=-x-1'],
    sim_same: ['2', '2(x-1)+0=2x-2', '-1', '-1(x-1)+0=-x+1'],
    sim_twist: ['-2', '-2(x-0)+1=-2x+1', '-1', '-1(x-0)+1=-x+1'],
  },
  nd34a: {
    main: ['lim(h→0)(f(2+h)-f(2))/h=1'],
    sim_same: ['lim(h→0)(g(3+h)-g(3))/h=1'],
    sim_twist: ['lim(h→0)(u(-1+h)-u(-1))/h=0'],
  },
  nd34b: {
    main: ['lim(x→-1)(f(x)-f(-1))/(x-(-1))=0'],
    sim_same: ['lim(x→-1)(g(x)-g(-1))/(x-(-1))=-2'],
    sim_twist: ['lim(x→2)(u(x)-u(2))/(x-2)=1'],
  },
  nd34c: {
    main: ['lim(x→0⁺)(f(x)-f(0))/(x-0)=-1'],
    sim_same: ['lim(x→1⁻)(g(x)-g(1))/(x-1)=2'],
    sim_twist: ['lim(x→0⁻)(u(x)-u(0))/(x-0)=-2'],
  },
};

const linesOf = (q: Q, frame: 'main' | 'sim_same' | 'sim_twist'): string[] =>
  READS.includes(q) ? readLines(q, frame === 'main' ? 'c_read1' : frame) : LINES[q]![frame];

/** The right first card and the right last card of each question (null: no first card). */
const PICKS: Record<Q, [string | null, string]> = {
  nd31a: ['k_ord', 'k_ok'],
  nd31b: ['k_tan', 'k_ok'],
  nd32: ['k_left', 'k_ok'],
  nd33a: [null, 'k_ok'],
  nd33b: [null, 'k_ok'],
  nd34a: ['k_rate', 'k_fp'],
  nd34b: ['k_rate', 'k_fp'],
  nd34c: ['k_rate', 'k_fp'],
};

/** A wrong first card (if any) and a wrong last card. */
const WRONG: Record<Q, [string | null, string]> = {
  nd31a: ['k_abs', 'k_slope'],
  nd31b: ['k_ord', 'k_e'],
  nd32: ['k_right', 'k_cont'],
  nd33a: [null, 'k_sign'],
  nd33b: [null, 'k_sides'],
  nd34a: ['k_plug', 'k_f2'],
  nd34b: ['k_plus', 'k_f'],
  nd34c: ['k_plug', 'k_left'],
};

const first = (q: Q): StudentAct[] => (PICKS[q][0] ? [pick(PICKS[q][0])] : []);
const STEPS = (q: Q): StudentAct[] => [...first(q), ...linesOf(q, 'main').map(line), pick(PICKS[q][1])];
const reasonsOf = (q: Q): string[] => [
  ...(PICKS[q][0] ? ['pick_ok'] : []),
  ...linesOf(q, 'main').map(() => 'credit'),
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
const similarActs = (q: Q): StudentAct[] => SIMS.flatMap(s => [...linesOf(q, s).map(line), next()]);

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

  it('the reads are the engine values of the annex', () => {
    expect(readLines('nd31a', 'c_read1')).toEqual(['-2', '-1', '-1']);
    expect(readLines('nd31b', 'c_read1')).toEqual(['0', '0', '1']);
    expect(readLines('nd32', 'c_read1')).toEqual(['2', '-1']);
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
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
  });

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const s of SIMS) {
        const a = ctx.loaded.answers.get(stepKey.main(q, `${methodOf(q)}.${s}`)) as ResolvedAnswer;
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
        const open = a.graph.nodes
          .map(n => n.id)
          .filter(n => !credited.has(n))
          // the rewrite of a rate is a pick on the main board, not a line
          .filter(n => n !== 'limit_form');
        expect({ id: `${q}.${s}`, open }).toEqual({ id: `${q}.${s}`, open: [] });
      }
    }
  });

  it("every node of a question's graph is named in the exercise's words", () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({ q, named: [...nodes].sort() });
    }
  });
});

describe(`${ID}: wrong lines and wrong cards are answered at once`, () => {
  const last = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    const match = r.state.session.lines.at(-1)?.match as { slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  it('a wrong read is not credited', () => {
    expect(last('nd31a', [pick('k_ord'), line('-1')]).reason).not.toBe('credit');
    expect(last('nd31b', [pick('k_tan'), line('0'), line('0'), line('3')]).reason).not.toBe('credit');
  });

  it('the tangent with x + 2 is named (tangent_sign)', () => {
    expect(last('nd33a', [line('1'), line('-1'), line('(x+2)-1=x+1')])).toEqual({
      reason: 'slip_first',
      slip: 'tangent_sign',
    });
  });

  it('the half-tangents with the sides swapped are named', () => {
    expect(last('nd33b', [line('2'), line('-x-1')])).toEqual({
      reason: 'slip_first',
      slip: 'nd3_sides_swapped',
    });
  });

  it('the limit of the rate taken as f(a), or the other side, is named', () => {
    expect(last('nd34b', [pick('k_rate'), line('lim(x→-1)(f(x)-f(-1))/(x-(-1))=-2')])).toEqual({
      reason: 'slip_first',
      slip: 'nd3_rate_is_value',
    });
    expect(last('nd34c', [pick('k_rate'), line('lim(x→0⁺)(f(x)-f(0))/(x-0)=2')])).toEqual({
      reason: 'slip_first',
      slip: 'nd3_wrong_side',
    });
  });

  it.each(QUESTIONS)('%s: a wrong card is answered at once, the right one moves on', q => {
    const [w1, w2] = WRONG[q];
    const acts = [
      ...(w1 ? [pick(w1)] : []),
      ...first(q),
      ...linesOf(q, 'main').map(line),
      pick(w2),
      pick(PICKS[q][1]),
    ];
    const r = playOn(ID, q, acts);
    if (w1) {
      expect(r.reasons.slice(1, 3)).toEqual(['pick_wrong', 'pick_ok']);
    }
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe(`${methodOf(q)}.recipe`);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['nd31a', 0],
    ['nd31b', 2],
    ['nd32', 3],
    ['nd33a', 2],
    ['nd33b', 1],
    ['nd34a', 0],
    ['nd34b', 1],
    ['nd34c', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [...STEPS(q).slice(0, before), dontKnow, dontKnow, dontKnow, dontKnow]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
