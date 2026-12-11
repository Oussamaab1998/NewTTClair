/**
 * 4s-variables-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named, «ما نعرفش».
 *
 * Every expected value comes from the engine: the exercise's named values
 * (two balls drawn at once from 4 white and 2 red, X = 5 × reds − 3, T
 * uniform on [0 ; 6]) and the lines of the questions' own method graphs.
 * Nothing is typed by hand but the shape of a line (the operations he writes).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-probabilites-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-variables-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const v = (id: string): string => fractionToPlain(loaded().values.get(id)!);

interface GraphNode {
  id: string;
  role: string;
  value: [number, number];
  forms: string[];
  expr?: { ref?: string; goals?: string[] };
  relation?: { kind: string; claim?: string };
}

function nodesOf(ctx: QuestionCtx, frameId: string): GraphNode[] {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | (ResolvedAnswer & { graph?: { nodes: GraphNode[] } })
    | undefined;
  if (!a?.graph) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph.nodes;
}

const QUESTIONS = [
  'va1q1',
  'va1q2',
  'va1q3a',
  'va1q3b',
  'va1q4a',
  'va1q4b',
  'va1q5a',
  'va1q5b',
  'va1q5c',
] as const;
type Q = (typeof QUESTIONS)[number];

/** va1q3a → m3a. */
const methodOf = (q: Q): string => `m${q.slice(4)}`;

/** A node of the question's own graph, read on one of its line steps. */
function node(q: Q, card: string, id: string): GraphNode {
  const n = nodesOf(ctxFor(ID, q), `${methodOf(q)}.${card}`).find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** A calculation he writes: its first form = the engine's value. */
const calc = (n: GraphNode, form = 0): string =>
  `${n.forms[form]!}=${fractionToPlain(n.value)}`;

/**
 * A comparison he works out (the claim restated alone is not his work):
 * the similar questions of 3.b, keyed by their claim.
 */
const WORKED: Record<string, string> = {
  '2/9>0': '2/9-0=2/9>0',
  '7/6-1>0': '7/6-1=1/6>0',
};

/** The right lines of a similar question, from its own graph. */
function similarLines(n: GraphNode[]): string[] {
  return n
    .filter(x => x.role !== 'support')
    .map(x => {
      if (x.relation?.kind === 'numbers') {
        const c = x.relation.claim!;
        if (!(c in WORKED)) {
          throw new Error(`no worked line for ${c}`);
        }
        return WORKED[c]!;
      }
      if (x.expr?.ref !== undefined) {
        return `${x.expr.ref}=${x.expr.goals![0]!}`;
      }
      return x.forms.length > 0 && x.forms[0] !== fractionToPlain(x.value)
        ? `${x.forms[0]!}=${fractionToPlain(x.value)}`
        : fractionToPlain(x.value);
    });
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  va1q1: () => [
    pick('k_012'),
    line(calc(node('va1q1', 'c_values', 'v_m3'))),
    line(calc(node('va1q1', 'c_values', 'v_2'))),
    line(calc(node('va1q1', 'c_values', 'v_7'))),
    pick('k_gains'),
  ],
  va1q2: () => [
    pick('k_gains'),
    line(`C(4,2)/C(6,2)=${v('pXm3')}`),
    line(`C(4,1)*C(2,1)/C(6,2)=${v('pX2')}`),
    line(`C(2,2)/C(6,2)=${v('pX7')}`),
    line(`${v('pXm3')}+${v('pX2')}+${v('pX7')}=1`),
  ],
  va1q3a: () => [
    pick('k_weighted'),
    line(calc(node('va1q3a', 'c_products', 'xp_m3'))),
    line(calc(node('va1q3a', 'c_products', 'xp_2'))),
    line(calc(node('va1q3a', 'c_products', 'xp_7'))),
    line(`${node('va1q3a', 'c_mean', 'mean').forms[1]!}=${v('eX')}`),
  ],
  va1q3b: () => [
    pick('k_sign'),
    line(`${node('va1q3a', 'c_mean', 'mean').forms[1]!}=${node('va1q3b', 'c_compare', 'numbers').relation!.claim!}`),
    pick('k_fav'),
  ],
  va1q4a: () => [
    pick('k_right'),
    line(calc(node('va1q4a', 'c_square', 'square'))),
    line(`9-(${v('eX')})^2=${v('vX')}`),
  ],
  va1q4b: () => {
    const n = node('va1q4b', 'c_compute', 'value');
    return [
      pick('k_root'),
      line(`${n.expr!.ref!}=${n.expr!.goals![0]!}`),
      line(node('va1q4b', 'c_compute', 'approx').forms[0]!),
      pick('k_both'),
    ];
  },
  va1q5a: () => [
    pick('k_len'),
    pick('k_35'),
    line(calc(node('va1q5a', 'c_value', 'value'))),
  ],
  va1q5b: () => [
    pick('k_len'),
    pick('k_46'),
    line(calc(node('va1q5b', 'c_value', 'value'))),
  ],
  va1q5c: () => [
    pick('k_quot'),
    pick('k_both'),
    line(calc(node('va1q5c', 'c_inter', 'inter'))),
    line(calc(node('va1q5c', 'c_inter', 'given'))),
    line(calc(node('va1q5c', 'c_inter', 'quotient'))),
  ],
};

/**
 * The board's reason for each of those acts, after the trip («نبداو»).
 * `line_note`: a part credited, its step not complete yet.
 */
const REASONS: Record<Q, string[]> = {
  va1q1: ['pick_ok', 'line_note', 'line_note', 'credit', 'pick_ok'],
  va1q2: ['pick_ok', 'line_note', 'line_note', 'credit', 'credit'],
  va1q3a: ['pick_ok', 'line_note', 'line_note', 'credit', 'credit'],
  va1q3b: ['pick_ok', 'credit', 'pick_ok'],
  va1q4a: ['pick_ok', 'credit', 'credit'],
  va1q4b: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  va1q5a: ['pick_ok', 'pick_ok', 'credit'],
  va1q5b: ['pick_ok', 'pick_ok', 'credit'],
  va1q5c: ['pick_ok', 'pick_ok', 'credit', 'credit', 'credit'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: its own graph's right lines, then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  return [
    ...similarLines(nodesOf(ctx, frameId)).map(line),
    { kind: 'continue' },
  ];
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
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its nine questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('the engine values (the law of X, E, V, the uniform T)', () => {
    expect(['pXm3', 'pX2', 'pX7', 'eX', 'vX'].map(v)).toEqual([
      '2/5',
      '8/15',
      '1/15',
      '1/3',
      '80/9',
    ]);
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
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap(id => similarActs(ctx, id)),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('1: counting from one red (no red forgotten) is a wrong pick', () => {
    const r = playOn(ID, 'va1q1', [pick('k_12')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m1.c_reds');
  });

  it('3.a: the plain average of the values is a wrong pick', () => {
    const r = playOn(ID, 'va1q3a', [pick('k_plain')]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m3a.c_formula');
  });

  it('3.b: «favorable» read as «he wins every time» is a wrong pick', () => {
    const r = playOn(ID, 'va1q3b', [
      ...STEPS.va1q3b().slice(0, 2),
      pick('k_always'),
    ]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m3b.c_conclude');
  });

  it('4.b: the rounded value written with = is a wrong pick', () => {
    const r = playOn(ID, 'va1q4b', [
      ...STEPS.va1q4b().slice(0, 3),
      pick('k_eq'),
    ]);
    expect(r.reasons.at(-1)).toBe('pick_wrong');
    expect(r.at).toBe('m4b.c_conclude');
  });

  it('5.c: the quotient upside down is not credited', () => {
    const r = playOn(ID, 'va1q5c', [
      ...STEPS.va1q5c().slice(0, 4),
      line(`(${fractionToPlain(node('va1q5c', 'c_inter', 'given').value)})/(${fractionToPlain(node('va1q5c', 'c_inter', 'inter').value)})`),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m5c.c_quotient');
  });

  it.each(['va1q1', 'va1q3b', 'va1q5c'] as const)(
    '%s: «ما نعرفش» three times opens the three help levels, with no AI, on the same step',
    q => {
      const first = playOn(ID, q, []).at;
      const r = playOn(ID, q, [dontKnow, dontKnow, dontKnow]);
      expect(r.reasons.slice(1)).toHaveLength(3);
      expect(r.reasons.filter(x => /llm|ai_/.test(x))).toEqual([]);
      expect(r.at).toBe(first);
    },
  );
});
