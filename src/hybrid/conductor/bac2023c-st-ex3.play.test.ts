/**
 * bac2023c-st-ex3 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's slips named
 * at once, «ما نعرفش» to the third level, and every node of a question's
 * graph named.
 *
 * Every expected value comes from the engine: a right line is its node's
 * worked form and exact value in the question's graph; a similar question is
 * solved from its own graph; the numbers checked are the exercise's named
 * values (engine `tree`). Nothing is typed by hand but the shape of a wrong
 * line.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: 3s-probabilites-ex3.play.test.ts,
 * bac2023c-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { replyForCards } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2023c-st-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const v = (id: string): string => fractionToPlain(loaded().values.get(id)!);

/** The method of each question (its frames are `<method>.<step>`). */
const METHOD: Record<string, string> = {
  b23st3q1: 'm1',
  b23st3q2a: 'm2a',
  b23st3q2b: 'm2b',
  b23st3q3: 'm3',
};
const QUESTIONS = Object.keys(METHOD);

function graphOf(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a) || !a.graph) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

function nodeOf(q: string, card: string, id: string): GraphNode {
  const n = graphOf(ctxFor(ID, q), `${METHOD[q]!}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${card}: no node ${id}`);
  }
  return n;
}

/** A node's exact value, as he writes it. */
const val = (q: string, card: string, id: string): string =>
  fractionToPlain(nodeOf(q, card, id).value);

/** His line for a node: a worked form of the graph, then its exact value. */
function work(n: GraphNode): string {
  const value = fractionToPlain(n.value);
  const form = n.forms.find(f => f !== value);
  return form === undefined ? value : `${form}=${value}`;
}

type Step = { pick: string } | { card: string; node: string };

/** The right acts of each question after the trip, card by card. */
const PLAN: Record<string, Step[]> = {
  b23st3q1: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
    { pick: 'k_comp' },
  ],
  b23st3q2a: [
    { card: 'c_after_a', node: 'f_given_a' },
    { card: 'c_after_na', node: 'f_given_na' },
    { pick: 'k_node' },
  ],
  b23st3q2b: [
    { card: 'c_a_and_f', node: 'a_and_f' },
    { card: 'c_na_and_f', node: 'na_and_f' },
    { card: 'c_f', node: 'f' },
  ],
  b23st3q3: [
    { card: 'c_cond', node: 'not_f' },
    { card: 'c_path', node: 'na_and_nf' },
    { card: 'c_back', node: 'na_given_nf' },
    { pick: 'k_diff' },
  ],
};

const steps = (q: string): StudentAct[] =>
  PLAN[q]!.map(s =>
    'pick' in s ? pick(s.pick) : line(work(nodeOf(q, s.card, s.node))),
  );
const reasonsOf = (q: string): string[] =>
  PLAN[q]!.map(s => ('pick' in s ? 'pick_ok' : 'credit'));

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${METHOD[q]!}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const simNodes = (ctx: QuestionCtx, frameId: string): GraphNode[] =>
  graphOf(ctx, frameId).nodes.filter(x => x.role !== 'support');

/** A similar question solved alone: its own graph's lines, then «نبعث». */
const similarActs = (ctx: QuestionCtx, frameId: string): StudentAct[] => [
  ...simNodes(ctx, frameId).map(x => line(work(x))),
  { kind: 'continue' },
];

const similarsOf = (ctx: QuestionCtx, q: string): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${METHOD[q]!}.${s}`)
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
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, reviewed: false, with its warm-up and its four questions', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.reviewed).toBe(false);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(QUESTIONS).toEqual(loaded().exercise.parts.map(p => p.id));
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = METHOD[q]!;
      const toRecipe = playOn(ID, q, steps(q));
      expect(toRecipe.reasons).toEqual(['tour_done', ...reasonsOf(q)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps(q),
        recipeAct(ctx, q),
        ...sims.flatMap(id => similarActs(ctx, id)),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      // Each similar question credits every one of its nodes.
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        sims.reduce((t, id) => t + simNodes(ctx, id).length, 0),
      );
      expect(
        roadView(all.ctx, all.state).after.every(x => x.status === 'done'),
      ).toBe(true);
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );
});

describe(`${ID}: the numbers`, () => {
  it('the graphs agree with the exercise values (p(A), p(B/A), p(B/Ā), p(B), p(A/B̄))', () => {
    expect(val('b23st3q1', 'c_ratio', 'result')).toBe(v('pA'));
    expect(val('b23st3q2a', 'c_after_a', 'f_given_a')).toBe(v('pBgA'));
    expect(val('b23st3q2a', 'c_after_na', 'f_given_na')).toBe(v('pBgNA'));
    expect(val('b23st3q2b', 'c_f', 'f')).toBe(v('pB'));
    expect(val('b23st3q3', 'c_cond', 'not_f')).toBe(v('pNB'));
    expect(val('b23st3q3', 'c_back', 'na_given_nf')).toBe(v('pAgNB'));
  });

  it('the paper prints 2/5, 13/25 and 0,49: the engine finds them', () => {
    expect([v('pBgA'), v('pBgNA'), v('pB')]).toEqual(['2/5', '13/25', '49/100']);
  });
});

describe(`${ID}: the plan's slips are named at once`, () => {
  /** The pick step of each question that has one. */
  const PICK_AT: Record<string, string> = {
    b23st3q1: 'm1.p_not_a',
    b23st3q2a: 'm2a.c_tree',
    b23st3q3: 'm3.p_order',
  };
  /**
   * A wrong pick: the board answers at once (`pick_wrong`, he stays on the
   * step), and the option names its slip, a slip of the exercise's library,
   * with a warning shown at once.
   */
  const wrongPick = (q: string, option: string) => {
    const before = PLAN[q]!.findIndex(s => 'pick' in s);
    const r = playOn(ID, q, [...steps(q).slice(0, before), pick(option)]);
    const ctx = ctxFor(ID, q);
    const f = ctx.frames.get(PICK_AT[q]!)!.frame;
    if (f.type !== 'cards') {
      throw new Error(`${q}: ${PICK_AT[q]!} is not a pick`);
    }
    const reply = replyForCards(f, option, {
      graph: graphOf(ctx, PICK_AT[q]!),
      lines: {},
      misconceptions: ctx.loaded.misconceptions,
      shown: [],
    })!;
    const slip = reply.verdict.misconceptionId;
    return {
      reason: r.reasons.at(-1),
      at: r.at,
      slip,
      inLibrary: slip !== undefined && ctx.loaded.misconceptions.has(slip),
      warned: reply.parts.some(
        x => x.kind === 'feedback' && x.tone === 'warning',
      ),
    };
  };
  const named = (q: string, slip: string) => ({
    reason: 'pick_wrong',
    at: PICK_AT[q]!,
    slip,
    inLibrary: true,
    warned: true,
  });

  it('1: p(Ā) as two numbers, or as one face against three', () => {
    expect(wrongPick('b23st3q1', 'k_numbers')).toEqual(
      named('b23st3q1', 'b23st3_numbers_not_faces'),
    );
    expect(wrongPick('b23st3q1', 'k_odds')).toEqual(
      named('b23st3q1', 'b23st3_odds_not_probability'),
    );
  });

  it('2.a: the B branches adding to 1, the same draw under A and Ā', () => {
    expect(wrongPick('b23st3q2a', 'k_column')).toEqual(
      named('b23st3q2a', 'mut.sums_a_column'),
    );
    expect(wrongPick('b23st3q2a', 'k_same')).toEqual(
      named('b23st3q2a', 'b23st3_same_draw'),
    );
  });

  it('3: the tree branch taken for the answer, the quotient upside down', () => {
    expect(wrongPick('b23st3q3', 'k_same')).toEqual(
      named('b23st3q3', 'mut.condition_for_reverse'),
    );
    expect(wrongPick('b23st3q3', 'k_inverse')).toEqual(
      named('b23st3q3', 'mut.quotient_upside_down'),
    );
  });

  it('2.a: the value alone is not credited (Montrer que)', () => {
    const r = playOn(ID, 'b23st3q2a', [line(v('pBgA'))]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m2a.c_after_a');
  });

  it('3: the quotient upside down written as a line earns nothing', () => {
    const r = playOn(ID, 'b23st3q3', [
      ...steps('b23st3q3').slice(0, 2),
      line(`(${val('b23st3q3', 'c_cond', 'not_f')})/(${val('b23st3q3', 'c_path', 'na_and_nf')})`),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m3.c_back');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'b23st3q2a', [
      ...steps('b23st3q2a').slice(0, 2),
      pick('k_column'),
      pick('k_node'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('m2a.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['b23st3q1', 0],
    ['b23st3q2a', 1],
    ['b23st3q2b', 2],
    ['b23st3q3', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...steps(q).slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});

describe(`${ID}: every node he can write is named`, () => {
  // Counting nodes carry the exercise's own words (`names`); tree nodes are
  // named by the exam's notation (`label`: p(B/A), p(A ∩ B̄)...), like every
  // tree exercise in the app.
  it('each node of each question graph has a name or an exam label', () => {
    const unnamed: string[] = [];
    for (const [key, a] of loaded().answers) {
      const r = a as ResolvedAnswer;
      if (r.kind !== 'method' || !('graph' in r) || !r.graph) {
        continue;
      }
      for (const x of r.graph.nodes) {
        if (x.name === undefined && x.label === undefined) {
          unnamed.push(`${key} ${x.id}`);
        }
      }
    }
    expect(unnamed).toEqual([]);
  });

  it('the counting question names its nodes in the exercise words', () => {
    const g = graphOf(ctxFor(ID, 'b23st3q1'), 'm1.c_total');
    expect(g.nodes.filter(x => x.name === undefined)).toEqual([]);
  });
});
