/**
 * bac2024c-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical wrong lines named, «ما نعرفش».
 *
 * Every expected value comes from the engine: part 1's numbers are the
 * exercise's named values (the urn of 10 balls, the ball put back only after
 * a black 1), part 2's lines are the `int_lines` references and goals of the
 * questions' own method graphs (letters n and m, then k). Nothing is typed
 * by hand but the shape of a line (a product, a sum, a quotient).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = 'bac2024c-ex3';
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
  expr?: { ref?: string };
  relation?: { goals: string[] };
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

/** The right line of a graph node: the letters' reference, the equivalence's goal, or form = value. */
function rightLine(n: GraphNode): string {
  if (n.relation) {
    return n.relation.goals[0]!;
  }
  if (n.expr?.ref !== undefined) {
    return n.expr.ref;
  }
  return `${n.forms[0]!}=${fractionToPlain(n.value)}`;
}

/** The line of a step of the question itself (part 2: letters). */
const own = (q: string, frame: string, node: string): string =>
  rightLine(nodesOf(ctxFor(ID, q), frame).find(n => n.id === node)!);

const methodOf = (q: string): string => `m${q.slice('b24c3-'.length)}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  'b24c3-1a': () => [
    line(v('pA')),
    line(v('pBgA')),
    line(v('pBgNA')),
    pick('k_node'),
  ],
  'b24c3-1b': () => [
    line(`${v('pA')}*${v('pBgA')}=${v('pAB')}`),
    line(`${v('pNA')}*${v('pBgNA')}=${v('pNAB')}`),
    line(`${v('pAB')}+${v('pNAB')}=${v('pB')}`),
  ],
  'b24c3-1c': () => [
    pick('k_agb'),
    pick('k_q'),
    line(`(${v('pAB')})/(${v('pB')})=${v('pAgB')}`),
  ],
  'b24c3-2a': () => [
    line(own('b24c3-2a', 'm2a.c_total', 'line_step1')),
    line(own('b24c3-2a', 'm2a.c_pe', 'line_step2')),
    line(own('b24c3-2a', 'm2a.c_pf', 'line_step3')),
  ],
  'b24c3-2b': () => [
    line(own('b24c3-2b', 'm2b.c_inter', 'line_step1')),
    pick('k_prod'),
    line(own('b24c3-2b', 'm2b.c_eq', 'equiv_step3')),
    pick('k_both'),
  ],
  'b24c3-2c': () => [
    pick('k_par'),
    line(own('b24c3-2c', 'm2c.c_tot2', 'line_step2')),
    line(own('b24c3-2c', 'm2c.c_bound', 'equiv_step3')),
    pick('k_five'),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  'b24c3-1a': ['credit', 'credit', 'credit', 'pick_ok'],
  'b24c3-1b': ['credit', 'credit', 'credit'],
  'b24c3-1c': ['pick_ok', 'pick_ok', 'credit'],
  'b24c3-2a': ['credit', 'credit', 'credit'],
  'b24c3-2b': ['credit', 'pick_ok', 'credit', 'pick_ok'],
  'b24c3-2c': ['pick_ok', 'credit', 'credit', 'pick_ok'],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: its own graph's right lines, then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  return [
    ...nodesOf(ctx, frameId)
      .filter(x => x.role !== 'support')
      .map(x => line(rightLine(x))),
    { kind: 'continue' },
  ];
}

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
  it('loads, with its six questions and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(Object.keys(STEPS)).toEqual(
      loaded().exercise.parts.map(p => p.id),
    );
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it('the engine values of part 1 (the ball put back only after a black 1)', () => {
    expect(
      ['pA', 'pBgA', 'pBgNA', 'pAB', 'pNAB', 'pB', 'pAgB'].map(v),
    ).toEqual(['1/5', '1/5', '2/9', '1/25', '8/45', '49/225', '9/49']);
  });

  it.each(Object.keys(STEPS))(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]!();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]!]);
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
      expect(
        roadView(all.ctx, all.state).after.every(x => x.status === 'done'),
      ).toBe(true);
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('1a: the put-back rule on the wrong branch earns nothing', () => {
    // p(B/A) as if the ball stayed out (the p(B/Ā) urn), p(B/Ā) as if it went back.
    const r = playOn(ID, 'b24c3-1a', [
      line(v('pA')),
      line(v('pBgNA')),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m1a.c_after_a');
  });

  it('2a: the total without the five balls numbered 1 is a named slip', () => {
    const r = playOn(ID, 'b24c3-2a', [line('n+m')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('m2a.c_total');
    const last = r.state.session.lines.at(-1);
    expect(JSON.stringify(last)).toContain('b24c3_total_forgets_ones');
  });

  it('1c: the reversed condition is a wrong pick', () => {
    const r = playOn(ID, 'b24c3-1c', [pick('k_bga')]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
    expect(r.at).toBe('m1c.c_which');
  });

  it.each(['b24c3-1b', 'b24c3-2b'])(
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
