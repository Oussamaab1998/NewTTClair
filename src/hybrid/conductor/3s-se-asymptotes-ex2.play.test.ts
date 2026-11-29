/**
 * 3s-se-asymptotes-ex2 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), a typical wrong line
 * named, «ما نعرفش» to the third level.
 *
 * Every expected value comes from the engine, never typed by hand: a limit
 * line is the one the limit engine confirmed when the graph was built (read
 * back with `limitReveal`), a relation's sides are the graph's claim, a ⇔
 * chain ends on the graph's last goal, a rewriting ends on the graph's goal.
 * The other parts of a line are his work (the steps of a calculation).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { limitReveal } from '../../method/limitLine';
import { roadView } from '../tour/tour';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-asymptotes-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'la2_1a',
  'la2_1b',
  'la2_2a',
  'la2_2b',
  'la2_3a',
  'la2_3b',
  'la2_4a',
  'la2_4b',
  'la2_4c',
  'la2_4d',
  'la2_5a',
  'la2_5b',
] as const;
type Q = (typeof QUESTIONS)[number];

const methodOf = (q: string): string => `m${q}`;

function graphAt(ctx: QuestionCtx, frameId: string): Graph {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

function nodeOf(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The limit line the engine confirmed (its body, its rewritten form, its value). */
const limitLine = (q: Q, frame: string, id: string): string =>
  limitReveal(nodeOf(q, frame, id).limit!);
/** The engine's limit value as he writes it. */
const limitValue = (q: Q): string => {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
};
/** The first goal of an expression node (the form the question prints). */
const goalOf = (q: Q, frame: string, id: string): string =>
  nodeOf(q, frame, id).expr!.goals[0]!;
/** A claim's sides, as the graph holds them. */
const claimOf = (q: Q, frame: string) =>
  nodeOf(q, frame, 'relation').relation as unknown as {
    lhs: string;
    rel: string;
    rhs: string;
  };
/** The last goal of a ⇔ chain (x > the bound the engine confirmed). */
const chainEnd = (q: Q): string => {
  const e = nodeOf(q, 'c_solve', 'equiv').relation as unknown as {
    goals: string[];
  };
  return e.goals[e.goals.length - 1]!;
};

const D = 'sqrt(x^2+2x+5)';

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  la2_1a: () => [
    pick('k_root'),
    line(
      `sqrt((x-(-1))^2+(0-2)^2)=sqrt(x^2+2x+1+4)=${goalOf(
        'la2_1a',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_all'),
  ],
  la2_1b: () => {
    const c = claimOf('la2_1b', 'c_compare');
    const form = goalOf('la2_1b', 'c_rewrite', 'relation_rewrite');
    return [
      line(`${c.lhs}=x^2+2x+1+4=${form}`),
      line(`${form}≥4${c.rel}${c.rhs}`),
      pick('k_both'),
    ];
  },
  la2_2a: () => [
    pick('k_canon'),
    line(
      `sqrt(((-2-x)+1)^2+4)=sqrt((-x-1)^2+4)=sqrt((x+1)^2+4)=${goalOf(
        'la2_2a',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_axis'),
    pick('k_same'),
  ],
  la2_2b: () => {
    const c = claimOf('la2_2b', 'c_compare');
    return [
      pick('k_canon'),
      line(`${c.lhs}=sqrt((x+1)^2+4)${c.rel}sqrt(4)=${c.rhs}`),
      pick('k_H'),
    ];
  },
  la2_3a: () => [
    pick('k_no_fi'),
    line(limitLine('la2_3a', 'c_limit', 'limit')),
    pick('k_far'),
  ],
  la2_3b: () => [
    line(limitLine('la2_3b', 'c_rewrite', 'limit_form')),
    line(limitValue('la2_3b')),
    pick('k_far'),
  ],
  la2_4a: () => {
    const c = claimOf('la2_4a', 'c_compare');
    return [
      pick('k_root'),
      line(`${c.lhs}=sqrt((x+1)^2+4)${c.rel}sqrt((x+1)^2)=${c.rhs}`),
      pick('k_both'),
      pick('k_strict'),
    ];
  },
  la2_4b: () => [
    pick('k_conj'),
    line(
      `${D}-(x+1)=(x^2+2x+5-(x+1)^2)/(${D}+x+1)=${goalOf(
        'la2_4b',
        'c_rewrite',
        'rewrite_line',
      )}`,
    ),
    pick('k_all'),
  ],
  la2_4c: () => [
    line(limitLine('la2_4c', 'c_rewrite', 'limit_form')),
    line(limitValue('la2_4c')),
    pick('k_oblique'),
    pick('k_above'),
  ],
  la2_4d: () => [
    line(limitLine('la2_4d', 'c_rewrite', 'limit_form')),
    line(limitValue('la2_4d')),
    pick('k_oblique'),
    pick('k_sym'),
  ],
  la2_5a: () => [
    pick('k_pos'),
    line(
      `f(x)-(x+1)<0,1⇔f(x)<x+1,1⇔x^2+2x+5<(x+1,1)^2⇔3,79<0,2x⇔${chainEnd(
        'la2_5a',
      )}`,
    ),
    pick('k_after'),
  ],
  la2_5b: () => {
    const c = claimOf('la2_5b', 'c_compare');
    return [
      pick('k_bigger'),
      line(`${c.lhs}${c.rel}25+1,1=${c.rhs}`),
      pick('k_frame'),
    ];
  },
};

/** The board's reason for each of those acts, after the trip. */
const REASONS: Record<Q, string[]> = {
  la2_1a: ['pick_ok', 'credit', 'pick_ok'],
  la2_1b: ['credit', 'credit', 'pick_ok'],
  la2_2a: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  la2_2b: ['pick_ok', 'credit', 'pick_ok'],
  la2_3a: ['pick_ok', 'credit', 'pick_ok'],
  la2_3b: ['credit', 'credit', 'pick_ok'],
  la2_4a: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  la2_4b: ['pick_ok', 'credit', 'pick_ok'],
  la2_4c: ['credit', 'credit', 'pick_ok', 'pick_ok'],
  la2_4d: ['credit', 'credit', 'pick_ok', 'pick_ok'],
  la2_5a: ['pick_ok', 'credit', 'pick_ok'],
  la2_5b: ['pick_ok', 'credit', 'pick_ok'],
};

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** Questions with a picture after their last step, and the board's reason for «continue». */
const PLOT: Partial<Record<Q, string>> = {
  la2_1b: 'component_result',
  la2_2a: 'component_result',
  la2_2b: 'component_result',
  la2_3a: 'component_result',
  la2_3b: 'component_result',
  la2_4a: 'component_result',
  la2_4c: 'component_result',
  la2_4d: 'component_result',
  la2_5a: 'component_result',
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: the lines he writes (the values are the graph's). */
const SIMILAR_LINES: Record<string, string[]> = {
  // A line that starts with «sqrt(…)=» loses that side (read as a label
  // like «f(x)=», src/method/exprLine.ts): his first side is written with
  // nested brackets, as he does when he replaces x by a bracket.
  'mla2_1a.sim_same': [
    'sqrt((x-(-2))^2+(0-3)^2)=sqrt(x^2+4x+4+9)=sqrt(x^2+4x+13)',
  ],
  'mla2_1a.sim_twist': [
    'sqrt((x-(-3))^2+(0-1)^2)=sqrt(x^2+6x+9+1)=sqrt(x^2+6x+10)',
  ],
  'mla2_1b.sim_same': ['x^2-4x+7=x^2-4x+4+3=(x-2)^2+3', '(x-2)^2+3≥3>0'],
  'mla2_1b.sim_twist': ['x^2+6x+11=x^2+6x+9+2=(x+3)^2+2', '(x+3)^2+2≥2>0'],
  'mla2_2a.sim_same': ['sqrt(((4-x)-2)^2+3)=sqrt((2-x)^2+3)=sqrt(x^2-4x+7)'],
  'mla2_2a.sim_twist': [
    'sqrt(((-6-x)+3)^2+2)=sqrt((-x-3)^2+2)=sqrt(x^2+6x+11)',
  ],
  'mla2_2b.sim_same': ['g(x)=sqrt((x-2)^2+9)≥sqrt(9)=3'],
  'mla2_2b.sim_twist': ['g(x)=sqrt((x+3)^2+1)≥sqrt(1)=1'],
  'mla2_4a.sim_same': ['g(x)=sqrt((x-2)^2+9)>sqrt((x-2)^2)=abs(x-2)'],
  'mla2_4a.sim_twist': ['g(x)=sqrt((x+3)^2+1)>sqrt((x+3)^2)=abs(x+3)'],
  'mla2_4b.sim_same': [
    'sqrt(x^2-4x+13)-(x-2)=(x^2-4x+13-(x-2)^2)/(sqrt(x^2-4x+13)+x-2)=9/(sqrt(x^2-4x+13)+x-2)',
  ],
  'mla2_4b.sim_twist': [
    'sqrt(x^2+6x+10)+x+3=(x^2+6x+10-(x+3)^2)/(sqrt(x^2+6x+10)-x-3)=1/(sqrt(x^2+6x+10)-x-3)',
  ],
  'mla2_5a.sim_same': [
    'g(x)-(x-2)<0,1⇔g(x)<x-1,9⇔x^2-4x+13<(x-1,9)^2⇔9,39<0,2x⇔x>46,95',
  ],
  'mla2_5a.sim_twist': [
    'g(x)-(x+3)<0,1⇔g(x)<x+3,1⇔x^2+6x+10<(x+3,1)^2⇔0,39<0,2x⇔x>1,95',
  ],
  'mla2_5b.sim_same': ['g(50)<50-1,9=48,1'],
  'mla2_5b.sim_twist': ['g(5)<5+3,1=8,1'],
};

function similarLines(ctx: QuestionCtx, frameId: string): string[] {
  const hand = SIMILAR_LINES[frameId];
  if (hand) {
    return hand;
  }
  // A limit: every line the engine confirmed, the rewriting then the value.
  const g = graphAt(ctx, frameId);
  return g.nodes.flatMap(n => (n.limit ? [limitReveal(n.limit)] : []));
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
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, unreviewed', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      // A picture after the last step: he explores it.
      const steps = [...STEPS[q](), ...(q in PLOT ? [SEEN] : [])];
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual([
        'tour_done',
        ...REASONS[q],
        ...(q in PLOT ? [PLOT[q]!] : []),
      ]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state);
      expect(road.steps.map(s => s.status)).toEqual(
        road.steps.map(() => 'done'),
      );
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...sims.flatMap((id): StudentAct[] => [
          ...similarLines(ctx, id).map(line),
          { kind: 'continue' },
        ]),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('names a typical wrong line: x − (−1) written x − 1 (1.a)', () => {
    const r = playOn(ID, 'la2_1a', [
      pick('k_root'),
      line('sqrt((x-1)^2+4)'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.state.done).toBe(false);
  });

  it('a wrong card is not taken (2.b: the minimum at O)', () => {
    const r = playOn(ID, 'la2_2b', [
      pick('k_canon'),
      line('f(x)=sqrt((x+1)^2+4)≥sqrt(4)=2'),
      pick('k_O'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('pick_ok');
  });

  it('«ما نعرفش» three times opens the three help levels, with no AI', () => {
    const r = playOn(ID, 'la2_4c', [dontKnow, dontKnow, dontKnow]);
    expect(r.reasons.slice(1)).toHaveLength(3);
    expect(r.reasons.filter(x => /llm|ai_/.test(x))).toEqual([]);
  });
});
