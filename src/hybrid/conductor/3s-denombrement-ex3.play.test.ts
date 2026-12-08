/**
 * 3s-denombrement-ex3 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once, «ما نعرفش» to the third level, and every node of a
 * question's graph named in its own words.
 *
 * Every expected value comes from the engine: a right line is its node's
 * worked form and exact value in the question's graph; a similar question
 * is solved from its own graph. The other numbers of a wrong line are the
 * statement's own (10 digits, 4 places, 5 letters, 8 answers), read from the
 * exercise's experiments.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-probabilites-ex3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-denombrement-ex3';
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

/** A statement's experiment, read from the exercise: its size and its k. */
function exp(name: string) {
  const e = loaded().exercise.experiments![name]!;
  return { n: e.urn.length, k: e.k };
}

type Step = { pick: string } | { card: string; node: string };

/** The right acts of each question after the trip, card by card. */
const PLAN: Record<string, Step[]> = {
  dn3q1a: [
    { pick: 'k_rep' },
    { pick: 'k_same' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q1b: [
    { pick: 'k_dist' },
    { pick: 'k_down' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q1c: [
    { pick: 'k_dist' },
    { card: 'c_first', node: 'first' },
    { card: 'c_rest', node: 'rest' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q1d: [
    { pick: 'k_rep' },
    { card: 'c_none', node: 'none' },
    { card: 'c_subtract', node: 'result' },
  ],
  dn3q2a: [
    { pick: 'k_perm' },
    { pick: 'k_down' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q2b: [
    { pick: 'k_perm' },
    { card: 'c_first', node: 'first' },
    { card: 'c_rest', node: 'rest' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q2c: [
    { card: 'c_choose', node: 'choose' },
    { card: 'c_choose2', node: 'choose2' },
    { card: 'c_fill', node: 'fill' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q3a: [
    { pick: 'k_rep' },
    { pick: 'k_two' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q3b: [
    { card: 'c_choose', node: 'choose' },
    { card: 'c_fill', node: 'fill' },
    { card: 'c_product', node: 'result' },
  ],
  dn3q3c: [
    { pick: 'k_rep' },
    { card: 'c_none', node: 'none' },
    { card: 'c_subtract', node: 'result' },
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
  it('loads, reviewed: false, with its warm-up and its ten questions', () => {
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
  it('the code: all codes, all different, an even first digit, at least one zero', () => {
    const c = exp('code');
    const all = Number(val('dn3q1a', 'c_product', 'result'));
    const distinct = Number(val('dn3q1b', 'c_product', 'result'));
    expect(all).toBe(c.n ** c.k);
    expect(distinct).toBe(c.n * (c.n - 1) * (c.n - 2) * (c.n - 3));
    // Half the digits are even: half the codes with different digits.
    expect(Number(val('dn3q1c', 'c_product', 'result')) * 2).toBe(distinct);
    expect(Number(val('dn3q1d', 'c_subtract', 'result'))).toBe(
      all - (c.n - 1) ** c.k,
    );
  });

  it('the grid: all grids, exactly three «Vrai», at least one «Vrai»', () => {
    const g = exp('grille');
    const all = Number(val('dn3q3a', 'c_product', 'result'));
    expect(all).toBe(g.n ** g.k);
    expect(Number(val('dn3q3b', 'c_product', 'result'))).toBe(
      (g.k * (g.k - 1) * (g.k - 2)) / 6,
    );
    expect(Number(val('dn3q3c', 'c_subtract', 'result'))).toBe(all - 1);
  });

  it('the word: all the words of LIVRE, a vowel first, the words of ANANAS', () => {
    const w = exp('livre');
    const words = Number(val('dn3q2a', 'c_product', 'result'));
    expect(words).toBe(120);
    expect(w.n).toBe(5);
    expect(Number(val('dn3q2b', 'c_product', 'result'))).toBe(
      (2 * words) / w.n,
    );
    // ANANAS: 6 letters, 3 A, 2 N, 1 S: 6! / (3! 2!) = 60.
    expect(Number(val('dn3q2c', 'c_product', 'result'))).toBe(720 / (6 * 2));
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

  it('1.a: the base and the exponent swapped, the stages added', () => {
    const c = exp('code');
    expect(slipAt('dn3q1a', 2, `${c.k}^${c.n}=${c.k ** c.n}`)).toEqual(
      named('base_exponent_swapped'),
    );
    expect(slipAt('dn3q1a', 2, `${c.n}*${c.k}=${c.n * c.k}`)).toEqual(
      named('adds_stages'),
    );
  });

  it('1.b: the digits used again, the order dropped', () => {
    const c = exp('code');
    expect(
      slipAt(
        'dn3q1b',
        2,
        `${c.n}^${c.k}=${val('dn3q1a', 'c_product', 'result')}`,
      ),
    ).toEqual(named('repeats_allowed'));
    expect(slipAt('dn3q1b', 2, `C(${c.n},${c.k})=210`)).toEqual(
      named('order_ignored'),
    );
  });

  it('2.a: the letters used again', () => {
    const w = exp('livre');
    expect(slipAt('dn3q2a', 2, `${w.n}^${w.n}=${w.n ** w.n}`)).toEqual(
      named('repeats_allowed'),
    );
  });

  it('2.c and 3.b: the places chosen in order (no division)', () => {
    expect(slipAt('dn3q2c', 0, '6*5*4=120')).toEqual(named('drop_division'));
    const g = exp('grille');
    expect(
      slipAt(
        'dn3q3b',
        0,
        `${g.k}*${g.k - 1}*${g.k - 2}=${g.k * (g.k - 1) * (g.k - 2)}`,
      ),
    ).toEqual(named('drop_division'));
  });

  it('3.a: the base and the exponent swapped, the stages added', () => {
    const g = exp('grille');
    expect(slipAt('dn3q3a', 2, `${g.k}^${g.n}=${g.k ** g.n}`)).toEqual(
      named('base_exponent_swapped'),
    );
    expect(slipAt('dn3q3a', 2, `${g.n}*${g.k}=${g.n * g.k}`)).toEqual(
      named('adds_stages'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dn3q1a', [pick('k_dist'), pick('k_rep')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dn3q1a', 2],
    ['dn3q1c', 1],
    ['dn3q1d', 2],
    ['dn3q2b', 2],
    ['dn3q2c', 0],
    ['dn3q3b', 1],
    ['dn3q3c', 1],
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
