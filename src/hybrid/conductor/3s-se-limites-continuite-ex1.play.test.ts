/**
 * 3s-se-limites-continuite-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right lines and picks to the end
 * (trip, steps, pictures, recipe, similar questions), a typical wrong line
 * named at once, and «ما نعرفش».
 *
 * Every expected value comes from the engine: a limit's value, its point and
 * its rewritten form from the question's own graph (`LimitSpec`, checked by
 * the limit engine when the graph is built), the domain chain's start and
 * goal from the `fn_equiv` node, f's rewritten form from the `fn_rewrite`
 * node. The other pieces of a line are the statement's own expressions.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-se-limites-continuite-ex1';
const entry = CATALOG.find(e => e.id === ID)!;
const TO = '→';
const IFF = '⇔';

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

function nodeOf(q: string, card: string, id: string): GraphNode {
  const n = graphOf(ctxFor(ID, q), `${methodOf(q)}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

const spec = (q: string) => nodeOf(q, 'c_limit', 'limit').limit!;
/** The limit engine's value, as he writes it. */
const value = (q: string): string => spec(q).value;
/** The rewritten form the graph's builder checked (its first goal). */
const goal = (q: string): string =>
  nodeOf(q, 'c_rewrite', 'limit_form').limit!.goals[0]!;
/** lim(x→a) as he writes it. */
function limOf(q: string): string {
  const s = spec(q);
  const side = s.side === 'right' ? '⁺' : s.side === 'left' ? '⁻' : '';
  return `lim(x${TO}${String(s.point)}${side})`;
}
/** The two lines of a 0/0 limit: rewrite, then the value. */
function limitLines(q: string, expr: string): StudentAct[] {
  const L = limOf(q);
  return [
    line(`${L}${expr}=${L}(${goal(q)})`),
    line(`${L}(${goal(q)})=${value(q)}`),
  ];
}

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const F = '(x^2-3x+2)/(sqrt(x)-1)';

const STEPS: Record<string, () => StudentAct[]> = {
  lc1A1a: () => [
    ...limitLines('lc1A1a', '(x^3-8)/(x^2-4)'),
    pick('k_hole'),
    SEEN,
  ],
  lc1A1b: () => [
    ...limitLines('lc1A1b', '(sqrt(x+3)-2)/(x-1)'),
    pick('k_hole'),
    SEEN,
  ],
  lc1A1c: () => [
    ...limitLines('lc1A1c', 'sqrt((x^2-9)/(x-3))'),
    pick('k_hole'),
    SEEN,
  ],
  lc1A1d: () => [
    ...limitLines('lc1A1d', '(x^2+3x+2)/(abs(x)-1)'),
    pick('k_hole'),
    SEEN,
  ],
  lc1A2r: () => [
    ...limitLines('lc1A2r', '(2x^2+abs(x))/x'),
    pick('k_open'),
    SEEN,
  ],
  lc1A2l: () => [
    ...limitLines('lc1A2l', '(2x^2+abs(x))/x'),
    pick('k_open'),
    SEEN,
  ],
  lc1A2c: () => [pick('k_diff'), pick('k_none'), pick('k_no'), SEEN],
  lc1B1: () => {
    const e = nodeOf('lc1B1', 'c_solve', 'equiv').relation!;
    if (e.kind !== 'equiv') {
      throw new Error('not a chain of equivalences');
    }
    return [
      pick('k_both'),
      line(`${e.start}${IFF}sqrt(x)=1${IFF}${e.goals[0]!}`),
      pick('k_good'),
    ];
  },
  lc1B2: () => {
    const target = nodeOf('lc1B2', 'c_rewrite', 'rewrite_line').expr!.goals[0]!;
    return [
      pick('k_factor'),
      line(`${F}=(sqrt(x)-1)(sqrt(x)+1)(x-2)/(sqrt(x)-1)=${target}`),
      pick('k_df'),
    ];
  },
  lc1B3: () => [...limitLines('lc1B3', F), pick('k_hole'), SEEN],
  lc1B4: () => [pick('k_finite'), pick('k_yes'), pick('k_def'), SEEN],
  lc1B5: () => [pick('k_both'), pick('k_all'), pick('k_cont'), SEEN],
};

const LIMIT = ['credit', 'credit', 'pick_ok', 'component_result'];
const PICKS = ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'];
const REASONS: Record<string, string[]> = {
  lc1A1a: LIMIT,
  lc1A1b: LIMIT,
  lc1A1c: LIMIT,
  lc1A1d: LIMIT,
  lc1A2r: LIMIT,
  lc1A2l: LIMIT,
  lc1A2c: PICKS,
  lc1B1: ['pick_ok', 'credit', 'pick_ok'],
  lc1B2: ['pick_ok', 'credit', 'pick_ok'],
  lc1B3: LIMIT,
  lc1B4: PICKS,
  lc1B5: PICKS,
};

/** Each similar question solved alone: same structure, then the twist. */
const SIMILAR: Record<string, [string[], string[]] | null> = {
  lc1A1a: [
    [`lim(x${TO}3)(x^3-27)/(x^2-9)=lim(x${TO}3)(x^2+3x+9)/(x+3)=9/2`],
    [`lim(x${TO}-1)(x^3+1)/(x^2-1)=lim(x${TO}-1)(x^2-x+1)/(x-1)=-3/2`],
  ],
  lc1A1b: [
    [`lim(x${TO}5)(sqrt(x+4)-3)/(x-5)=lim(x${TO}5)1/(sqrt(x+4)+3)=1/6`],
    [`lim(x${TO}1)(x-1)/(sqrt(x+8)-3)=lim(x${TO}1)(sqrt(x+8)+3)=6`],
  ],
  lc1A1c: [
    [`lim(x${TO}2)sqrt((x^2-4)/(x-2))=lim(x${TO}2)sqrt(x+2)=2`],
    [`lim(x${TO}1)sqrt((x^2+x-2)/(x-1))=lim(x${TO}1)sqrt(x+2)=sqrt(3)`],
  ],
  lc1A1d: [
    [`lim(x${TO}-3)(x^2+4x+3)/(abs(x)-3)=lim(x${TO}-3)(-(x+1))=2`],
    [`lim(x${TO}3)(x^2-x-6)/(abs(x)-3)=lim(x${TO}3)(x+2)=5`],
  ],
  lc1A2r: [
    [`lim(x${TO}0⁺)(x^2+2abs(x))/x=lim(x${TO}0⁺)(x+2)=2`],
    [`lim(x${TO}0⁺)(x^2-3abs(x))/x=lim(x${TO}0⁺)(x-3)=-3`],
  ],
  lc1A2l: [
    [`lim(x${TO}0⁻)(x^2+2abs(x))/x=lim(x${TO}0⁻)(x-2)=-2`],
    [`lim(x${TO}0⁻)(x^2-3abs(x))/x=lim(x${TO}0⁻)(x+3)=3`],
  ],
  lc1A2c: null,
  lc1B1: [
    [`sqrt(x)-2=0${IFF}sqrt(x)=2${IFF}x=4`],
    [`3-sqrt(x)=0${IFF}sqrt(x)=3${IFF}x=9`],
  ],
  lc1B2: [
    [
      '(x^2-5x+4)/(sqrt(x)-1)=(sqrt(x)-1)(sqrt(x)+1)(x-4)/(sqrt(x)-1)=(x-4)(sqrt(x)+1)',
    ],
    ['(x-9)/(sqrt(x)-3)=(sqrt(x)-3)(sqrt(x)+3)/(sqrt(x)-3)=sqrt(x)+3'],
  ],
  lc1B3: [
    [`lim(x${TO}1)(x^2-5x+4)/(sqrt(x)-1)=lim(x${TO}1)(x-4)(sqrt(x)+1)=-6`],
    [`lim(x${TO}4)(x-4)/(sqrt(x)-2)=lim(x${TO}4)(sqrt(x)+2)=4`],
  ],
  lc1B4: null,
  lc1B5: null,
};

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

/** The reason of the act after the right acts before it (the `i`-th act). */
function reasonAt(q: string, i: number, wrong: StudentAct): string {
  const r = playOn(ID, q, [...STEPS[q]!().slice(0, i), wrong]);
  return r.reasons[r.reasons.length - 1]!;
}

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual(
      QUESTIONS,
    );
    expect(
      entry.result.loaded.exercise.warmup?.start.length,
    ).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it("the limits are the engine's (checked when each graph is built)", () => {
    expect(QUESTIONS.filter(q => REASONS[q] === LIMIT).map(value)).toEqual([
      '3',
      '1/4',
      'sqrt(6)',
      '-1',
      '1',
      '-1',
      '-2',
    ]);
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
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );

  it('typical wrong lines are named at once, never credited', () => {
    // 0/0 read as 0; the two sides swapped; the root dropped.
    for (const [q, i, raw] of [
      ['lc1A1a', 1, `lim(x${TO}2)(x^2+2x+4)/(x+2)=0`],
      ['lc1A2r', 1, `lim(x${TO}0⁺)(2x+1)=-1`],
      ['lc1A1c', 1, `lim(x${TO}3)sqrt(x+3)=6`],
    ] as const) {
      expect([q, reasonAt(q, i, line(raw))]).not.toEqual([q, 'credit']);
    }
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    expect(reasonAt('lc1A1a', 2, pick('k_asym'))).not.toBe('pick_ok');
    expect(reasonAt('lc1A2c', 1, pick('k_right'))).not.toBe('pick_ok');
    expect(reasonAt('lc1B4', 2, pick('k_zero'))).not.toBe('pick_ok');
  });

  it('«ما نعرفش» gives the three levels, then the answer, with no AI', () => {
    for (const q of ['lc1A1a', 'lc1B1', 'lc1A2c']) {
      const r = playOn(ID, q, [dontKnow, dontKnow, dontKnow, dontKnow]);
      expect([q, r.reasons.slice(-4)]).toEqual([
        q,
        ['ladder', 'ladder', 'ladder', 'reveal'],
      ]);
    }
  });
});
