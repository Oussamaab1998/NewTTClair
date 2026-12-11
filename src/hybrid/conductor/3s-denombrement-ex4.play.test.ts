/**
 * 3s-denombrement-ex4 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), typical wrong lines
 * named at once, «ما نعرفش» to the third level.
 *
 * Every expected value comes from the engine: a right line is its node's
 * worked form and exact value in the question's graph (Partie A, B4), or the
 * `int_lines` reference or goal of the node (B1, B2, letters n and k). B3 is
 * a proof made of three picks.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-denombrement-ex3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-denombrement-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m_${q}`;

interface Node {
  id: string;
  role: string;
  value: [number, number];
  forms: string[];
  expr?: { ref?: string; goals?: string[] };
  relation?: { goals: string[] };
}

function nodesOf(ctx: QuestionCtx, frameId: string): Node[] {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | (ResolvedAnswer & { graph?: { nodes: Node[] } })
    | undefined;
  if (!a?.graph) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph.nodes;
}

/** The right line of a node: the goal, the letters' reference, or form = value. */
function rightLine(n: Node): string {
  if (n.relation) {
    return n.relation.goals[0]!;
  }
  if (n.expr?.ref !== undefined) {
    // A « Montrer que » with its printed form: the product, then the goal.
    const g = n.expr.goals?.[0];
    return g === undefined ? n.expr.ref : `${n.expr.ref}=${g}`;
  }
  const v = fractionToPlain(n.value);
  const form = n.forms.find(f => f !== v);
  return form === undefined ? v : `${form}=${v}`;
}

function node(q: string, card: string, id: string): Node {
  const n = nodesOf(ctxFor(ID, q), `${methodOf(q)}.${card}`).find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${card}: no node ${id}`);
  }
  return n;
}

/** A node's exact value, as he writes it. */
const val = (q: string, card: string, id: string): number =>
  Number(fractionToPlain(node(q, card, id).value));

type Step = { pick: string } | { card: string; node: string };

/** The right acts of each question after the trip, card by card. */
const PLAN: Record<string, Step[]> = {
  dn4a1a: [
    { card: 'c_first', node: 'first' },
    { card: 'c_second', node: 'second' },
    { card: 'c_product', node: 'total' },
  ],
  dn4a1b: [
    { pick: 'k_two' },
    { pick: 'k_one' },
    { card: 'c_cases', node: 'fav' },
  ],
  dn4a1c: [
    { pick: 'k_three' },
    { card: 'c_cases', node: 'case_2_0' },
    { card: 'c_cases', node: 'case_1_1' },
    { card: 'c_cases', node: 'case_0_2' },
    { card: 'c_sum', node: 'fav' },
  ],
  dn4a1d: [
    { pick: 'k_none' },
    { card: 'c_none', node: 'none' },
    { card: 'c_result', node: 'result' },
  ],
  dn4a1e: [
    { pick: 'k_three' },
    { card: 'c_cases', node: 'case_0_0' },
    { card: 'c_cases', node: 'case_1_1' },
    { card: 'c_cases', node: 'case_2_2' },
    { card: 'c_sum', node: 'fav' },
  ],
  dn4a2a: [
    { pick: 'k_arr' },
    { pick: 'k_down' },
    { card: 'c_product', node: 'result' },
  ],
  dn4a2b: [
    { pick: 'k_arr' },
    { card: 'c_first', node: 'first' },
    { card: 'c_product', node: 'result' },
  ],
  dn4a2c: [
    { pick: 'k_arr' },
    { card: 'c_reds', node: 'fav_red' },
    { card: 'c_blacks', node: 'fav_black' },
    { card: 'c_fav', node: 'fav' },
  ],
  dn4b1: [
    { pick: 'k_set' },
    { pick: 'k_2n' },
    { card: 'c_count', node: 'line_step3' },
  ],
  dn4b2: [
    { pick: 'k_mult' },
    { card: 'c_girls', node: 'line_step2' },
    { card: 'c_boys', node: 'line_step3' },
    { card: 'c_product', node: 'line_step4' },
  ],
  dn4b3: [{ pick: 'k_central' }, { pick: 'k_sq' }, { pick: 'k_once' }],
  dn4b4: [
    { pick: 'k_both' },
    { card: 'c_central', node: 'central' },
    { card: 'c_terms', node: 'terms' },
  ],
};
const QUESTIONS = Object.keys(PLAN);

const steps = (q: string): StudentAct[] =>
  PLAN[q]!.map(s =>
    'pick' in s ? pick(s.pick) : line(rightLine(node(q, s.card, s.node))),
  );
/** A card's last line finishes it (credit); its earlier lines are credited quietly (line_note). */
const reasonsOf = (q: string): string[] =>
  PLAN[q]!.map((s, i, all) => {
    if ('pick' in s) {
      return 'pick_ok';
    }
    const next = all[i + 1];
    return next && 'card' in next && next.card === s.card
      ? 'line_note'
      : 'credit';
  });

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const simNodes = (ctx: QuestionCtx, frameId: string): Node[] =>
  nodesOf(ctx, frameId).filter(x => x.role !== 'support');

/** A similar question solved alone: its own graph's right lines, then «نبعث». */
const similarActs = (ctx: QuestionCtx, frameId: string): StudentAct[] => [
  ...simNodes(ctx, frameId).map(x => line(rightLine(x))),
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
      // B3 is a proof for every n: no similar question (judged by lines).
      expect(sims).toHaveLength(q === 'dn4b3' ? 0 : 2);
      const all = playOn(ID, q, [
        ...steps(q),
        recipeAct(ctx, q),
        ...sims.flatMap(id => similarActs(ctx, id)),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(
        roadView(all.ctx, all.state).after.every(x => x.status === 'done'),
      ).toBe(true);
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );
});

describe(`${ID}: the numbers`, () => {
  it('the two urns: all results, the cases add up, the contrary', () => {
    const total = val('dn4a1a', 'c_product', 'total');
    expect(total).toBe(
      val('dn4a1a', 'c_product', 'first') *
        val('dn4a1a', 'c_product', 'second'),
    );
    expect(val('dn4a1d', 'c_result', 'result')).toBe(
      total - val('dn4a1d', 'c_result', 'none'),
    );
    // Exactly two reds: the three cases add up.
    expect(val('dn4a1c', 'c_sum', 'fav')).toBe(
      ['case_2_0', 'case_1_1', 'case_0_2']
        .map(id => val('dn4a1c', 'c_sum', id))
        .reduce((a, b) => a + b, 0),
    );
    // «Autant»: the case 2 = 2 is A1.b's four reds.
    expect(val('dn4a1e', 'c_sum', 'case_2_2')).toBe(
      val('dn4a1b', 'c_cases', 'fav'),
    );
  });

  it('the draws from U₁: one red in three places is three times A2.b', () => {
    expect(val('dn4a2c', 'c_fav', 'fav')).toBe(
      3 * val('dn4a2b', 'c_product', 'result'),
    );
  });

  it('B4: both sides of the identity are equal for n = 4', () => {
    expect(val('dn4b4', 'c_terms', 'terms')).toBe(
      val('dn4b4', 'c_central', 'central'),
    );
  });
});

describe(`${ID}: wrong acts are answered at once`, () => {
  const lastAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...steps(q).slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };

  it('1.a: the two urns added', () => {
    const a = val('dn4a1a', 'c_product', 'first');
    const b = val('dn4a1a', 'c_product', 'second');
    expect(lastAt('dn4a1a', 2, `${a}+${b}=${a + b}`).reason).not.toBe('credit');
  });

  it('B1: the groups counted with order', () => {
    expect(lastAt('dn4b1', 2, 'A(2n,n)')).toEqual({
      reason: 'slip_first',
      slip: 'ordered_instead_of_groups',
    });
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dn4a2a', [pick('k_group'), pick('k_arr')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dn4a1a', 0],
    ['dn4a1c', 1],
    ['dn4a1d', 1],
    ['dn4a2c', 1],
    ['dn4b1', 2],
    ['dn4b2', 1],
    ['dn4b4', 1],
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
      const r = a as ResolvedAnswer & {
        graph?: { nodes: { id: string; name?: unknown }[] };
      };
      if (r.kind !== 'method' || !r.graph || key.includes('.sim_')) {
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
