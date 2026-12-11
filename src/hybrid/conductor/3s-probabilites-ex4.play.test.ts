/**
 * 3s-probabilites-ex4 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), typical wrong lines
 * named at once, «ما نعرفش» to the third level.
 *
 * Every expected value comes from the engine: a right line is its node's
 * worked form and exact value in the question's graph (Partie A), or the
 * `int_lines` reference or goal of the node (Partie B, letter n). A.3.a is
 * three picks on earlier results (compare_results, no similar question).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-denombrement-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-probabilites-ex4';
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

/** A node's value (numerator over denominator). */
const val = (q: string, card: string, id: string): number => {
  const [n, d] = node(q, card, id).value;
  return n / d;
};

type Step = { pick: string } | { card: string; node: string; raw?: string };

/** B.1's pₙ is given: he writes the division with the halves, then the printed form. */
const PN_LINE =
  '((n^2-n+6)/2)/((n+3)(n+2)/2)=(n^2-n+6)/((n+2)(n+3))';

/** The right acts of each question after the trip, card by card. */
const PLAN: Record<string, Step[]> = {
  pb4a1: [
    { pick: 'k_set' },
    { pick: 'k_divide' },
    { card: 'c_product', node: 'result' },
  ],
  pb4a2A: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb4a2B: [
    { card: 'c_total', node: 'total' },
    { pick: 'k_34' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb4a2b: [
    { pick: 'k_both' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'ratio' },
    { card: 'c_union', node: 'union' },
  ],
  pb4a3a: [{ pick: 'k_234' }, { pick: 'k_notB' }, { pick: 'k_comp' }],
  pb4a3b: [
    { card: 'c_total', node: 'total' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
    { pick: 'k_equal' },
  ],
  pb4a4: [
    { card: 'c_total', node: 'total' },
    { pick: 'k_atleast_red' },
    { card: 'c_fav', node: 'fav' },
    { card: 'c_ratio', node: 'result' },
  ],
  pb4b1: [
    { card: 'c_step1', node: 'line_step1' },
    { card: 'c_step2', node: 'line_step2' },
    { card: 'c_step3', node: 'line_step3', raw: PN_LINE },
    { card: 'c_step4', node: 'line_step4' },
  ],
  pb4b2: [
    { pick: 'k_pos' },
    { card: 'c_step2', node: 'equiv_step2' },
    { pick: 'k_both' },
  ],
  pb4b3: [
    { card: 'c_step1', node: 'equiv_step1' },
    { pick: 'k_out' },
    { pick: 'k_ok' },
  ],
};
const QUESTIONS = Object.keys(PLAN);

const steps = (q: string): StudentAct[] =>
  PLAN[q]!.map(s =>
    'pick' in s
      ? pick(s.pick)
      : line(s.raw ?? rightLine(node(q, s.card, s.node))),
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
      // A.3.a compares earlier results: no similar question.
      expect(sims).toHaveLength(q === 'pb4a3a' ? 0 : 2);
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
  it('Partie A: one total, A and B equally likely, the union, C the contrary of B', () => {
    const total = val('pb4a1', 'c_product', 'result');
    for (const q of ['pb4a2A', 'pb4a2B', 'pb4a3b', 'pb4a4']) {
      expect({ q, total: val(q, 'c_total', 'total') }).toEqual({ q, total });
    }
    const pA = val('pb4a2A', 'c_ratio', 'result');
    const pB = val('pb4a2B', 'c_ratio', 'result');
    expect(pA).toBe(pB);
    const pAB = val('pb4a2b', 'c_ratio', 'ratio');
    expect(val('pb4a2b', 'c_union', 'union')).toBeCloseTo(pA + pB - pAB, 12);
    // A.3.b's count gives 1 − p(B), as A.3.a deduces.
    expect(val('pb4a3b', 'c_ratio', 'result')).toBeCloseTo(1 - pB, 12);
    expect(val('pb4a4', 'c_fav', 'fav')).toBe(
      total - val('pb4a4', 'c_fav', 'none'),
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

  it('1: the order kept, no division', () => {
    expect(lastAt('pb4a1', 2, '7*6=42')).toEqual({
      reason: 'slip_first',
      slip: 'drop_division',
    });
  });

  it('B.1: the total squared, the whites forgotten', () => {
    expect(lastAt('pb4b1', 0, '(n+3)^2/2')).toEqual({
      reason: 'slip_first',
      slip: 'pb4_total_squares',
    });
    expect(lastAt('pb4b1', 1, '3').reason).toBe('slip_first');
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'pb4a3a', [
      pick('k_234'),
      pick('k_notA'),
      pick('k_notB'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['pb4a1', 2],
    ['pb4a2A', 1],
    ['pb4a2b', 3],
    ['pb4a3a', 1],
    ['pb4a4', 2],
    ['pb4b1', 2],
    ['pb4b2', 1],
    ['pb4b3', 0],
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
