/**
 * 4s-diffeq-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * similar questions), the plan's typical slips named at once
 * (docs/exercises/4S-DIFFEQ-EX1.md), «ما نعرفش» to the third level, and every
 * node of a question's graph named in its own words.
 *
 * Every expected result comes from the engine: the general solution, k, f,
 * the limit, y″ + ω²y, y(0), y′(0) and the identity are the graphs' own
 * references and goals (tpl.diffeq, fn_limit_lines, fn_rewrite).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-reciproques-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-diffeq-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'dq11a',
  'dq11b',
  'dq11c',
  'dq12a',
  'dq12b',
  'dq12c',
  'dq12d',
] as const;
type Q = (typeof QUESTIONS)[number];

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const methodOf = (q: string): string => `m${q}`;

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, StudentAct[]> = {
  dq11a: [pick('k_ok'), line('k*e^(-3x)+2/3'), pick('k_all')],
  dq11b: [
    pick('k_ok'),
    line('k*e^(-3x)+2/3'),
    line('1-2/3=1/3'),
    line('(1/3)e^(-3x)+2/3'),
    pick('k_one'),
  ],
  dq11c: [
    pick('k_ok'),
    line('lim(x→+∞)((1/3)e^(-3x)+2/3)=2/3'),
    pick('k_h'),
  ],
  dq12a: [
    line('-4cos(2x)-4sin(2x)+4(cos(2x)+sin(2x))=0'),
    line('cos(0)+sin(0)=1'),
    line('-2sin(0)+2cos(0)=2'),
    pick('k_vrai'),
  ],
  dq12b: [
    line('-4cos(2x)+4sin(2x)+4(cos(2x)-sin(2x))=0'),
    line('cos(0)-sin(0)=1'),
    line('-2sin(0)-2cos(0)=-2'),
    pick('k_faux'),
  ],
  dq12c: [
    pick('k_ok'),
    line('4(-(3/4)cos(x/2))+3cos(x/2)=0'),
    pick('k_vrai'),
  ],
  dq12d: [
    pick('k_ok'),
    line(
      'sqrt(2)cos(2x-pi/4)=sqrt(2)(cos(2x)*sqrt(2)/2+sin(2x)*sqrt(2)/2)=cos(2x)+sin(2x)',
    ),
    pick('k_vrai'),
  ],
};

/** The board's reason for each act: a line credits, a pick is right, a curve is seen. */
const reasonOf = (a: StudentAct): string =>
  a.kind === 'choice'
    ? 'pick_ok'
    : a.kind === 'component'
      ? 'component_result'
      : 'credit';

/** Each similar question solved alone: his lines, ending on the graph's result. */
const SIMILAR: Record<Q, [string[], string[]] | null> = {
  dq11a: [['k*e^(-2x)+3'], ['k*e^(x/2)-4']],
  dq11b: [
    ['k*e^(-2x)+3', '1-3=-2', '-2e^(-2x)+3'],
    ['k*e^(x)-1', '1+1=2', '2e^(x)-1'],
  ],
  dq11c: [['lim(x→+∞)(-2e^(-2x)+3)=3'], ['lim(x→-∞)(2e^(x)-1)=-1']],
  dq12a: [
    [
      '-9cos(3x)+9sin(3x)+9(cos(3x)-sin(3x))=0',
      'cos(0)-sin(0)=1',
      '-3sin(0)-3cos(0)=-3',
    ],
    [
      '-2cos(x)-sin(x)+(2cos(x)+sin(x))=0',
      '2cos(0)+sin(0)=2',
      '-2sin(0)+cos(0)=1',
    ],
  ],
  dq12b: [
    [
      '-9cos(3x)-9sin(3x)+9(cos(3x)+sin(3x))=0',
      'cos(0)+sin(0)=1',
      '-3sin(0)+3cos(0)=3',
    ],
    [
      '-4cos(2x)-sin(x)+4(cos(2x)+sin(x))=3sin(x)',
      'cos(0)+sin(0)=1',
      '-2sin(0)+cos(0)=1',
    ],
  ],
  dq12c: [
    ['9(-(5/9)sin(x/3))+5sin(x/3)=0'],
    ['-18sin(3x)+4*2sin(3x)=-10sin(3x)'],
  ],
  dq12d: [
    [
      'sqrt(2)sin(x+pi/4)=sqrt(2)(sin(x)cos(pi/4)+cos(x)sin(pi/4))=sin(x)+cos(x)',
    ],
    [
      '2cos(x-pi/3)=2(cos(x)cos(pi/3)+sin(x)sin(pi/3))=cos(x)+sqrt(3)sin(x)',
    ],
  ],
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q];
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, not yet reviewed', () => {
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
      const steps = STEPS[q];
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...steps.map(reasonOf)]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(SIMILAR[q] ? 2 : 0);
      const all = playOn(ID, q, [...steps, recipeAct(ctx, q), ...similarActs(q)]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(
        sims.length,
      );
      const s = SIMILAR[q];
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q]![i]!);
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({
          id,
          missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)),
        }).toEqual({ id, missing: [] });
      });
    }
  });

  it("every node of a question's graph is named in the exercise's words", () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const graph = ctx.frames.get(`${methodOf(q)}.plan`)!.graph!;
      const nodes = buildGraphFor(graph, { inputs: {} }).nodes.map(n => n.id);
      expect({ q, named: Object.keys(graph.names ?? {}).sort() }).toEqual({
        q,
        named: [...nodes].sort(),
      });
    }
  });
});

describe(`${ID}: the plan's slips are named at once`, () => {
  /** His line on a step, everything before it right: the board's reason and the slip it names. */
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q].slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: the sign of a, and −b/a, lost', () => {
    expect(slipAt('dq11a', 1, 'k*e^(3x)+2/3')).toEqual(named('dq1_sign_a'));
    expect(slipAt('dq11a', 1, 'k*e^(-3x)-2/3')).toEqual(named('dq1_sign_ba'));
  });

  it('1.b: k taken as one', () => {
    expect(slipAt('dq11b', 3, 'e^(-3x)+2/3')).toEqual(named('dq1_k_one'));
  });

  it('1.c: the exponential taken to +∞', () => {
    expect(slipAt('dq11c', 1, 'lim(x→+∞)((1/3)e^(-3x)+2/3)=+∞')).toEqual(
      named('dq1_exp_inf'),
    );
  });

  it('2.a: the minus sign of y″ lost', () => {
    expect(slipAt('dq12a', 0, '8cos(2x)+8sin(2x)')).toEqual(
      named('dq1_second_sign'),
    );
  });

  it('2.c: the factor one half out only once', () => {
    expect(slipAt('dq12c', 1, '-9cos(x/2)')).toEqual(named('dq1_chain_half'));
  });

  it('2.d: cos(a − b) with a minus', () => {
    expect(
      slipAt('dq12d', 1, 'sqrt(2)(cos(2x)cos(pi/4)-sin(2x)sin(pi/4))'),
    ).toEqual(named('dq1_cos_diff_sign'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dq11a', [pick('k_plus'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mdq11a.c_general');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dq11a', 1],
    ['dq11b', 3],
    ['dq11c', 1],
    ['dq12a', 1],
    ['dq12b', 2],
    ['dq12c', 1],
    ['dq12d', 0],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q].slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
