/**
 * 3s-probabilites-ex3 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once, «ما نعرفش» to the third level, and every node of a
 * question's graph named in its own words.
 *
 * Every expected value comes from the engine: a right line is its node's
 * worked form and exact value in the question's graph; a similar question
 * is solved from its own graph. The other numbers of a wrong line are the
 * statement's own (9 sweets, 4 mint, 5 not mint, 3 drawn), read from the
 * exercise's experiments.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-se-probabilites-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { frac } from '../../engine/rational';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-probabilites-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m_${q}`;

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
  const n = graphOf(ctxFor(ID, q), `${methodOf(q)}.${card}`).nodes.find(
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
  const v = fractionToPlain(n.value);
  const form = n.forms.find(f => f !== v);
  return form === undefined ? v : `${form}=${v}`;
}

/** A statement's urn, read from the exercise: mint has value 1, orange value 3. */
function urn(name: string) {
  const e = loaded().exercise.experiments![name]!;
  const mint = e.urn.filter(b => b.value === 1).length;
  const orange = e.urn.filter(b => b.value === 3).length;
  return { n: e.urn.length, k: e.k, mint, orange };
}

type Step = { pick: string } | { card: string; node: string };

/** The right acts of each question after the trip, card by card. */
const PLAN: Record<string, Step[]> = {
  pb3q1a: [
    { pick: 'k_group' },
    { pick: 'k_divide' },
    { card: 'c_product', node: 'result' },
  ],
  pb3q1bA: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { pick: 'k_two' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb3q1bB: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb3q1bC: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb3q1bD: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb3q2a: [
    { pick: 'k_ordered' },
    { pick: 'k_down' },
    { card: 'c_product', node: 'result' },
  ],
  pb3q2b: [
    { pick: 'k_ordered' },
    { card: 'c_first', node: 'first' },
    { card: 'c_product', node: 'result' },
    { card: 'c_ratio', node: 'ratio' },
  ],
  pb3q2c: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
    { pick: 'k_equal' },
  ],
  pb3q2d: [
    { pick: 'k_ordered' },
    { card: 'c_first', node: 'first' },
    { card: 'c_rest', node: 'rest' },
    { card: 'c_product', node: 'result' },
    { card: 'c_ratio', node: 'ratio' },
  ],
  pb3q3a: [
    { pick: 'k_back' },
    { pick: 'k_same' },
    { card: 'c_product', node: 'result' },
  ],
  pb3q3b: [
    { pick: 'k_indep' },
    { card: 'c_win', node: 'win' },
    { card: 'c_branch', node: 'branch' },
  ],
  pb3q3c: [
    { pick: 'k_back' },
    { card: 'c_none', node: 'none' },
    { card: 'c_subtract', node: 'result' },
    { card: 'c_ratio', node: 'ratio' },
  ],
};
const QUESTIONS = Object.keys(PLAN);

const steps = (q: string): StudentAct[] =>
  PLAN[q]!.map(s =>
    'pick' in s ? pick(s.pick) : line(work(nodeOf(q, s.card, s.node))),
  );
const reasonsOf = (q: string): string[] =>
  PLAN[q]!.map(s => ('pick' in s ? 'pick_ok' : 'credit'));

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const simNodes = (ctx: QuestionCtx, frameId: string): GraphNode[] =>
  graphOf(ctx, frameId).nodes.filter(x => x.role !== 'support');

/** A similar question solved alone: its own graph's lines, then «نبعث». */
const similarActs = (ctx: QuestionCtx, frameId: string): StudentAct[] => [
  ...simNodes(ctx, frameId).map(x =>
    line(`${x.forms[0]!}=${fractionToPlain(x.value)}`),
  ),
  { kind: 'continue' },
];

const similarsOf = (ctx: QuestionCtx, q: string): string[] =>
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
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, reviewed: false, with its warm-up and its twelve questions', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.reviewed).toBe(false);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(QUESTIONS).toEqual(loaded().exercise.parts.map(p => p.id));
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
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
  it('the three draws of the same box: groups, ordered, with replacement', () => {
    const s = urn('simultane');
    const total1 = Number(val('pb3q1a', 'c_product', 'result'));
    const total2 = Number(val('pb3q2a', 'c_product', 'result'));
    const total3 = Number(val('pb3q3a', 'c_product', 'result'));
    expect(total2).toBe(s.n * (s.n - 1) * (s.n - 2));
    expect(total1 * 3 * 2).toBe(total2);
    expect(total3).toBe(s.n ** 3);
    for (const q of ['pb3q1bA', 'pb3q1bB', 'pb3q1bC', 'pb3q1bD']) {
      expect({ q, total: val(q, 'c_total', 'total') }).toEqual({
        q,
        total: String(total1),
      });
    }
    expect(val('pb3q2c', 'c_total', 'total')).toBe(String(total2));
  });

  it('2.c: exactly two mint is the same probability with or without order (p(F) = p(D))', () => {
    expect(val('pb3q2c', 'c_ratio', 'result')).toBe(
      val('pb3q1bD', 'c_ratio', 'result'),
    );
  });
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...steps(q).slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: the order kept (no division), the sweets put back', () => {
    const s = urn('simultane');
    const ord = s.n * (s.n - 1) * (s.n - 2);
    expect(slipAt('pb3q1a', 2, `${s.n}*${s.n - 1}*${s.n - 2}=${ord}`)).toEqual(
      named('drop_division'),
    );
    expect(slipAt('pb3q1a', 2, `${s.n}^3=${s.n ** 3}`)).toEqual(
      named('repeats_allowed'),
    );
  });

  it('1.b: the fraction upside down, ordered draws over groups, the opposite given', () => {
    const total = val('pb3q1bA', 'c_total', 'total');
    expect(
      slipAt('pb3q1bA', 3, `${total}/${val('pb3q1bA', 'c_fav', 'fav')}`),
    ).toEqual(named('swap_numerator_denominator'));
    const ord = val('pb3q2a', 'c_product', 'result');
    const fav = val('pb3q1bB', 'c_fav', 'fav');
    expect(
      slipAt(
        'pb3q1bB',
        2,
        `${fav}/${ord}=${fractionToPlain(frac(Number(fav), Number(ord)))}`,
      ),
    ).toEqual(named('ordered_instead_of_groups'));
    const none = val('pb3q1bC', 'c_fav', 'none');
    const opp = `${none}/${total}`;
    expect(
      slipAt(
        'pb3q1bC',
        2,
        `${opp}=${fractionToPlain(frac(Number(none), Number(total)))}`,
      ),
    ).toEqual(named('forgot_one_minus'));
  });

  it('2.a: the sweets put back, the order dropped', () => {
    const s = urn('sans_remise');
    expect(slipAt('pb3q2a', 2, `${s.n}*${s.n}*${s.n}=${s.n ** 3}`)).toEqual(
      named('repeats_allowed'),
    );
    expect(
      slipAt(
        'pb3q2a',
        2,
        `${s.n}*${s.n - 1}*${s.n - 2}/(3*2*1)=${val(
          'pb3q1a',
          'c_product',
          'result',
        )}`,
      ),
    ).toEqual(named('order_ignored'));
  });

  it('2.d: the other places chosen among all the sweets', () => {
    const s = urn('sans_remise');
    expect(slipAt('pb3q2d', 2, `${s.n}*${s.n - 1}=${s.n * (s.n - 1)}`)).toEqual(
      named('rest_among_all'),
    );
  });

  it('3.a: the base and the exponent swapped', () => {
    const s = urn('avec_remise');
    expect(slipAt('pb3q3a', 2, `${s.k}^${s.n}=${s.k ** s.n}`)).toEqual(
      named('base_exponent_swapped'),
    );
  });

  it('3.b: the failure taken for the success (own slip), the draws added', () => {
    const s = urn('avec_remise');
    const q = `${s.n - s.mint}/${s.n}`;
    const qqq = fractionToPlain(frac((s.n - s.mint) ** 3, s.n ** 3));
    expect(slipAt('pb3q3b', 2, `${q}*${q}*${q}=${qqq}`)).toEqual(
      named('swaps_success_failure'),
    );
    const p = val('pb3q3b', 'c_win', 'win');
    const sum = fractionToPlain(frac(3 * s.mint, s.n));
    expect(slipAt('pb3q3b', 2, `${p}+${p}+${p}=${sum}`)).toEqual(
      named('adds_instead_of_multiplies'),
    );
  });

  it('3.c: the opposite given for «at least one orange»', () => {
    expect(slipAt('pb3q3c', 2, val('pb3q3c', 'c_none', 'none'))).toEqual(
      named('forgot_to_subtract'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'pb3q2c', [
      ...steps('pb3q2c').slice(0, 3),
      pick('k_bigger'),
      pick('k_equal'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('m_pb3q2c.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['pb3q1a', 2],
    ['pb3q1bA', 1],
    ['pb3q1bD', 1],
    ['pb3q2c', 1],
    ['pb3q2d', 2],
    ['pb3q3b', 2],
    ['pb3q3c', 3],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...steps(q).slice(0, before),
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

describe(`${ID}: every line he can write is named in the exercise words`, () => {
  it('each node of each question graph has a name', () => {
    const unnamed: string[] = [];
    for (const [key, a] of loaded().answers) {
      const r = a as ResolvedAnswer;
      if (r.kind !== 'method' || !('graph' in r) || !r.graph) {
        continue;
      }
      if (key.includes('.sim_')) {
        continue;
      }
      for (const x of r.graph.nodes) {
        if (x.name === undefined) {
          unnamed.push(`${key} ${x.id}`);
        }
      }
    }
    expect(unnamed).toEqual([]);
  });
});
