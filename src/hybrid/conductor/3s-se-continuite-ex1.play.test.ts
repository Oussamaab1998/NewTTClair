/**
 * 3s-se-continuite-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions where the question has
 * lines), the plan's typical wrong lines named at once
 * (docs/exercises/3S-SE-CONTINUITE-EX1.md, «Misconceptions»), and every
 * node named in the exercise's words.
 *
 * Every expected value comes from the engine: f(1) and the value of x + 2
 * at 2 from the top nodes (checked against the expression when the graph is
 * built) and the exercise's named values (`fnAt`), the inequalities from the
 * relation nodes (checked on their interval), the simplified forms from the
 * rewrite nodes' goals (checked against the fraction).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import { ctxFor, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-continuite-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m${q}`;

function graphOf(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's graph, by the card its line frame is. */
function nodeOf(q: string, card: string, id: string): GraphNode {
  const n = graphOf(ctxFor(ID, q), `${methodOf(q)}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The top node's value, as he writes it. */
const top = (q: string, card: string): string =>
  fractionToPlain(nodeOf(q, card, 'top').value);

/** The claim of a relation node, as he writes it (x+3≥4). */
function claim(q: string): string {
  const c = nodeOf(q, 'c_compare', 'relation').relation!;
  if (c.kind !== 'claim') {
    throw new Error('not a claim');
  }
  return `${c.lhs}${c.rel}${c.rhs}`;
}

/** The printed target of a rewrite node. */
const target = (q: string): string => {
  const goals = nodeOf(q, 'c_rewrite', 'rewrite_line').expr!.goals;
  return goals[0]!;
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  ct1A1: () => [pick('k_sqrt'), line(claim('ct1A1')), pick('k_cont')],
  ct1A2: () => [
    pick('k_equal'),
    line(`sqrt(1+3)=sqrt(4)=${top('ct1A2', 'c_f1')}`),
    pick('k_m'),
    pick('k_m2'),
  ],
  ct1A3: () => [pick('k_poly'), pick('k_sqrt'), pick('k_all')],
  ct1B1a: () => [
    pick('k_same'),
    line(`(x^2-4)/(x-2)=(x-2)(x+2)/(x-2)=${target('ct1B1a')}`),
    pick('k_right'),
  ],
  ct1B1b: () => [
    pick('k_opp'),
    line(`(x^2-4)/(2-x)=(x-2)(x+2)/(2-x)=-(x+2)=${target('ct1B1b')}`),
    pick('k_left'),
  ],
  ct1B2: () => [
    line(`2+2=${top('ct1B2', 'c_value')}`),
    pick('k_same'),
    pick('k_cont'),
  ],
  ct1B3a: () => [pick('k_x6'), line(claim('ct1B3a')), pick('k_all')],
  ct1B3b: () => [pick('k_small'), pick('k_not'), pick('k_no')],
  ct1B4: () => [pick('k_full'), pick('k_open'), pick('k_jump')],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  ct1A1: ['pick_ok', 'credit', 'pick_ok'],
  ct1A2: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  ct1A3: ['pick_ok', 'pick_ok', 'pick_ok'],
  ct1B1a: ['pick_ok', 'credit', 'pick_ok'],
  ct1B1b: ['pick_ok', 'credit', 'pick_ok'],
  ct1B2: ['credit', 'pick_ok', 'pick_ok'],
  ct1B3a: ['pick_ok', 'credit', 'pick_ok'],
  ct1B3b: ['pick_ok', 'pick_ok', 'pick_ok'],
  ct1B4: ['pick_ok', 'pick_ok', 'pick_ok'],
};

/** Each similar question solved alone: same structure, then the twist (none for an all-pick question). */
const SIMILAR: Record<string, [string[], string[]] | null> = {
  ct1A1: [['x+7≥9'], ['2x-1≥1']],
  ct1A2: [['sqrt(2+7)=sqrt(9)=3'], ['sqrt(0+9)=sqrt(9)=3']],
  ct1A3: null,
  ct1B1a: [
    ['(x^2-9)/(x-3)=(x-3)(x+3)/(x-3)=x+3'],
    ['(x^2+2x-3)/(x-1)=(x-1)(x+3)/(x-1)=x+3'],
  ],
  ct1B1b: [
    ['(x^2-9)/(3-x)=(x-3)(x+3)/(3-x)=-x-3'],
    ['(x^2+2x-3)/(1-x)=(x-1)(x+3)/(1-x)=-x-3'],
  ],
  ct1B2: [['3+3=6'], ['-1-1=-2']],
  ct1B3a: [['x+9>11'], ['x+3>4']],
  ct1B3b: null,
  ct1B4: null,
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: string): StudentAct[] {
  const s = SIMILAR[q];
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}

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

const QUESTIONS = Object.keys(STEPS);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual(QUESTIONS);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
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
      const sims = ['sim_same', 'sim_twist']
        .map(s => `${m}.${s}`)
        .filter(id => ctx.frames.has(id));
      expect(sims).toHaveLength(SIMILAR[q] ? 2 : 0);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        SIMILAR[q] ? SIMILAR[q]![0].length + SIMILAR[q]![1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('every node of every graph of the exercise is named in its words', () => {
    const unnamed: string[] = [];
    const raw = entry.raw as {
      parts: {
        id: string;
        groups: {
          steps: { kind: string; id: string; graph?: { names?: object } }[];
        }[];
      }[];
    };
    for (const part of raw.parts) {
      const ctx = ctxFor(ID, part.id);
      const m = part.groups[0]!.steps.find(s => s.kind === 'method')!;
      const names = Object.keys(m.graph?.names ?? {});
      const nodes = new Set<string>();
      for (const id of ctx.frames.keys()) {
        const a = ctx.loaded.answers.get(stepKey.main(part.id, id)) as
          | ResolvedAnswer
          | undefined;
        if (a?.kind === 'method' && a.frame === 'lines') {
          a.graph.nodes.forEach(n => nodes.add(n.id));
        }
      }
      for (const n of nodes) {
        if (!names.includes(n)) {
          unnamed.push(`${part.id}: ${n}`);
        }
      }
    }
    expect(unnamed).toEqual([]);
  });
});

describe(`${ID}: the numbers come from the engine`, () => {
  it('f(1) = √4 and x + 2 at 2: the named values and the graphs agree', () => {
    const v = loaded().values;
    expect(nodeOf('ct1A2', 'c_f1', 'top').value).toEqual(v.get('f1'));
    // m = 2 because P(1) = m must equal f(1), and with m = 2, P(1) = f(1).
    expect(v.get('p1')).toEqual(v.get('f1'));
    expect(nodeOf('ct1B2', 'c_value', 'top').value).toEqual(v.get('gr2'));
    // The jump: the two half-lines end at different heights.
    expect(v.get('gl2')).not.toEqual(v.get('gr2'));
  });
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]!().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('A.2: the square root forgotten', () => {
    expect(slipAt('ct1A2', 1, '1+3')).toEqual(named('ct1_sqrt_forgotten'));
  });

  it('B.1: the absolute value removed with the wrong sign', () => {
    expect(slipAt('ct1B1a', 1, '-x-2')).toEqual(named('ct1_abs_sign'));
    expect(slipAt('ct1B1b', 1, 'x+2')).toEqual(named('ct1_abs_sign'));
  });

  it('B.2: the left expression at 2', () => {
    expect(slipAt('ct1B2', 0, '-2-2')).toEqual(named('ct1_wrong_piece'));
  });
});
