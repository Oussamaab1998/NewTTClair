/**
 * 3s-fonctions-trigo-ex4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), the typical slips named at once, a wrong card
 * answered, «ما نعرفش», and how the board reads the lines a student writes
 * naturally on 2.a, 3.b and 4 (the three board gaps of stage 3).
 *
 * Templates: fn_parity, fn_rewrite, fn_sketch (picks only), fn_derivative,
 * fn_variation, trig_solve, fn_relation, fn_limit_lines, curve_read,
 * analysis_small (extension). Every line is «ref = target» of a graph the
 * exercise file writes (the templates check each target equal to its ref
 * when the graph is built), or the value the engine checked (5/4, the
 * limits 0, −1, −∞, the counts of 5.a, G(0) = 0).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-fonctions-trigo-ex3.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import FILE from '../../content/exercises/3s-fonctions-trigo-ex4.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-fonctions-trigo-ex4';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'tf4Q1a',
  'tf4Q1b',
  'tf4Q1c',
  'tf4Q2a',
  'tf4Q2b',
  'tf4Q3a',
  'tf4Q3b1',
  'tf4Q3b2',
  'tf4Q4a',
  'tf4Q4b',
  'tf4Q5a1',
  'tf4Q5a2',
  'tf4Q5b',
  'tf4Q6a',
  'tf4Q6b1',
  'tf4Q6b2',
  'tf4Q6c',
] as const;
type Q = (typeof QUESTIONS)[number];
/** 5.a (curve reading, in two questions) and 5.b (the sketch) have no similar question. */
const NO_SIMILAR = new Set<Q>(['tf4Q5a1', 'tf4Q5a2', 'tf4Q5b']);
type Card = { id: string; truth: string };
type MethodStep = {
  kind: string;
  plan: { cards: Array<{ id: string }> };
  picks?: Array<{ id: string; cards: Card[] }>;
  extras?: Array<{ id: string; after: string }>;
};

/** His lines on the line cards, in plan order, then on each similar question. */
const LINES: Record<Q, { main: string[]; same: string[]; twist: string[] }> = {
  tf4Q1a: {
    main: ['sin(-x)^2+cos(-x)=sin(x)^2+cos(x)'],
    same: ['sin(-x)^2-2cos(-x)=sin(x)^2-2cos(x)'],
    twist: ['sin(-x)cos(-x)=-sin(x)cos(x)'],
  },
  tf4Q1b: {
    main: ['sin(x+2pi)^2+cos(x+2pi)=sin(x)^2+cos(x)'],
    same: ['cos(x+2pi)^2-sin(x+2pi)=cos(x)^2-sin(x)'],
    twist: ['sin(2(x+pi))+cos(2(x+pi))=sin(2x+2pi)+cos(2x+2pi)=sin(2x)+cos(2x)'],
  },
  tf4Q1c: {
    main: [],
    same: ['cos(π/2)^2-sin(π/2)^2=-1'],
    twist: ['2sin(π/2)=2'],
  },
  tf4Q2a: {
    main: ['cos(x)', '2sin(x)cos(x)-sin(x)=sin(x)(2cos(x)-1)'],
    same: ['-sin(x)', '-2sin(x)cos(x)+2cos(x)=2cos(x)(1-sin(x))'],
    twist: ['cos(x)', '2sin(x)*cos(x)-3*1=2sin(x)cos(x)-3'],
  },
  tf4Q2b: {
    main: ['sin(π/3)^2+cos(π/3)=3/4+1/2=5/4'],
    same: ['cos(π/6)^2+sin(π/6)=5/4'],
    twist: ['2cos(π)+cos(π)^2=-1'],
  },
  tf4Q3a: {
    main: ['sin(x)^2+cos(x)-1=1-cos(x)^2+cos(x)-1=cos(x)(1-cos(x))'],
    same: ['cos(x)^2+sin(x)-1=1-sin(x)^2+sin(x)-1=sin(x)(1-sin(x))'],
    twist: ['2sin(x)^2+cos(x)-2=2-2cos(x)^2+cos(x)-2=cos(x)(1-2cos(x))'],
  },
  tf4Q3b1: {
    main: ['S={0;π/2}'],
    same: ['S={0;π/3;π}'],
    twist: ['S={π/2;π;3π/2}'],
  },
  tf4Q3b2: {
    main: ['sin(x)^2+cos(x)-1=cos(x)(1-cos(x))', 'f(x)-1>0'],
    same: ['cos(x)^2+sin(x)-1=sin(x)(1-sin(x))', 'h(x)-1>0'],
    twist: ['2sin(x)^2+cos(x)-2=cos(x)(1-2cos(x))', 'u(x)-2<0'],
  },
  tf4Q4a: {
    main: ['lim(x→0)((f(x)-1)/x)=lim(x→0)((f(x)-f(0))/(x-0))=0'],
    same: ['lim(x→0)((h(x)-1)/x)=lim(x→0)(sin(x)/x-sin(x)*(sin(x)/x))=1'],
    twist: ['lim(x→0)(v(x)/x)=lim(x→0)(cos(x)*(sin(x)/x))=1'],
  },
  tf4Q4b: {
    main: ['lim(x→π/2)((f(x)-f(π/2))/(x-π/2))=-1'],
    same: ['lim(x→0)((h(x)-1)/x)=lim(x→0)(3sin(x)/x)=3'],
    twist: ['lim(x→0)(v(x)/x)=lim(x→0)(sin(x)*(sin(x)/x)-2sin(x)/x)=-2'],
  },
  tf4Q5a1: { main: ['0', '0', '1'], same: [], twist: [] },
  tf4Q5a2: { main: ['1', '2', '2'], same: [], twist: [] },
  tf4Q5b: { main: [], same: [], twist: [] },
  tf4Q6a: {
    main: [
      '(sin(x)^2+cos(x)-1)/sin(x)=cos(x)(1-cos(x))/sin(x)=cos(x)(1-cos(x))(1+cos(x))/(sin(x)(1+cos(x)))=cos(x)sin(x)^2/(sin(x)(1+cos(x)))=cos(x)sin(x)/(1+cos(x))',
    ],
    same: ['(1-cos(x))/sin(x)=(1-cos(x))(1+cos(x))/(sin(x)(1+cos(x)))=sin(x)^2/(sin(x)(1+cos(x)))=sin(x)/(1+cos(x))'],
    twist: ['(1-sin(x))/cos(x)=(1-sin(x))(1+sin(x))/(cos(x)(1+sin(x)))=cos(x)^2/(cos(x)(1+sin(x)))=cos(x)/(1+sin(x))'],
  },
  tf4Q6b1: {
    main: ['lim(x→0⁺) g(x)=0'],
    same: ['lim(x→0⁺) h(x)=0'],
    twist: ['lim(x→π/2) v(x)=1'],
  },
  tf4Q6b2: {
    main: ['lim(x→π⁻) g(x)=-∞'],
    same: ['lim(x→π⁻) h(x)=+∞'],
    twist: ['lim(x→0⁺) v(x)=-∞'],
  },
  tf4Q6c: {
    main: ['lim(x→0) g(x)=0', '0'],
    same: ['lim(x→0) h(x)=0', '0'],
    twist: ['lim(x→0) v(x)=2', '2'],
  },
};

/** He looks at the curve (FunctionPlot, read-only) and goes on. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const methodOf = (q: string): string => `m${q}`;

function methodStep(q: Q): MethodStep {
  const part = (FILE as unknown as { parts: Array<{ id: string; groups: Array<{ steps: unknown[] }> }> }).parts.find(
    p => p.id === q,
  );
  const step = part?.groups.flatMap(g => g.steps).find(s => (s as { kind?: string }).kind === 'method');
  if (!step) {
    throw new Error(`${q}: no method step`);
  }
  return step as MethodStep;
}

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

function cardOf(q: Q, cardId: string, truth: 'true' | 'false'): string {
  const p = methodStep(q).picks?.find(x => x.id === cardId);
  const c = p?.cards.find(k => k.truth === truth);
  if (!c) {
    throw new Error(`${q}/${cardId}: no ${truth} card`);
  }
  return c.id;
}

/** His acts to the recipe: the right card on each pick card, his lines on the line cards, a look at each curve. */
function stepsOf(q: Q, lines: readonly string[] = LINES[q].main): StudentAct[] {
  const m = methodStep(q);
  const picks = new Set((m.picks ?? []).map(p => p.id));
  const extras = new Set((m.extras ?? []).map(e => e.after));
  let i = 0;
  return m.plan.cards.flatMap(c => [
    picks.has(c.id) ? pick(cardOf(q, c.id, 'true')) : line(lines[i++]!),
    ...(extras.has(c.id) ? [SEEN] : []),
  ]);
}

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const similarsOf = (ctx: QuestionCtx, q: Q): Array<'same' | 'twist'> =>
  (['same', 'twist'] as const).filter(s => ctx.frames.has(`${methodOf(q)}.sim_${s}`));

const INSTANT = new Set([
  'tour_done',
  'component_result',
  'dont_know',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its warm-up, every part in order, reviewed: false', () => {
    expect(entry.result.ok).toBe(true);
    if (!entry.result.ok) {
      return;
    }
    expect(entry.result.loaded.exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(entry.result.loaded.exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(entry.result.loaded.exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)('%s: the trip, every step, the recipe and the similar questions', q => {
    const ctx = ctxFor(ID, q);
    const m = methodOf(q);
    const steps = stepsOf(q);
    const toRecipe = playOn(ID, q, steps);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(NO_SIMILAR.has(q) ? 0 : 2);
    const all = playOn(ID, q, [
      ...steps,
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...LINES[q][s].map(line), { kind: 'continue' }]),
    ]);
    expect(all.state.done).toBe(true);
    expect(all.at).toBeNull();
    const tail = all.reasons.slice(toRecipe.reasons.length);
    expect(tail[0]).toBe('recipe');
    expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
    expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
  });

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const s of similarsOf(ctx, q)) {
        const a = answerAt(ctx, `${methodOf(q)}.sim_${s}`) as unknown as { graph: Graph; table: never };
        const r = reviewSimilar(a.graph, a.table, LINES[q][s]);
        const credited = new Set(
          r.reviews.flatMap(x => [
            ...(x.outcome === 'credit' && x.nodeId ? [x.nodeId] : []),
            ...((x as { also?: string[] }).also ?? []),
          ]),
        );
        expect({ q, s, missing: a.graph.nodes.map(n => n.id).filter(n => !credited.has(n)) }).toEqual({
          q,
          s,
          missing: [],
        });
      }
    }
  });

  it('«ما نعرفش» on the first step gives help with no AI, and the step still plays', () => {
    for (const q of ['tf4Q1a', 'tf4Q2b', 'tf4Q4a', 'tf4Q6c'] as const) {
      const r = playOn(ID, q, [dontKnow, ...stepsOf(q)]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: the typical slips are named at once`, () => {
  /** His line on the n-th line card (the cards before it right), the slip it names. */
  const slipAt = (q: Q, raw: string, nth = 0) => {
    const before = stepsOf(q);
    const lineIdx = before.flatMap((a, i) => (a.kind === 'line' ? [i] : []))[nth]!;
    const r = playOn(ID, q, [...before.slice(0, lineIdx), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { verdict?: string; slip?: string } | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1: (−sin x)² written −sin² x', () => {
    expect(slipAt('tf4Q1a', '-sin(x)^2+cos(x)')).toMatchObject(named('tf4_square_sign'));
  });

  it('2.a: (cos x)′ taken as + sin x', () => {
    expect(slipAt('tf4Q2a', '2sin(x)cos(x)+sin(x)', 1)).toMatchObject(named('tf4_cos_derivative_sign'));
  });

  it('3.a: sin² x replaced by 1 + cos² x', () => {
    expect(slipAt('tf4Q3a', 'cos(x)^2+cos(x)')).toMatchObject(named('tf4_pythagore_sign'));
  });

  it('4: the value f(0) given as the limit of the rate', () => {
    expect(slipAt('tf4Q4a', 'lim(x→0)((f(x)-f(0))/(x-0))=1')).toMatchObject(named('tf4_rate_value_f0'));
  });

  it('6.b: +∞ at π⁻ (the sign of the numerator lost)', () => {
    expect(slipAt('tf4Q6b2', 'lim(x→π⁻) g(x)=+∞')).toMatchObject(named('tf4_limit_sign'));
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    const first = methodStep('tf4Q1c').plan.cards[0]!.id;
    const r = playOn(ID, 'tf4Q1c', [pick(cardOf('tf4Q1c', first, 'false')), pick(cardOf('tf4Q1c', first, 'true'))]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
  });
});

describe(`${ID}: the lines a student writes naturally (stage 3 board gaps)`, () => {
  /** One line on the n-th line card, the cards before it right. */
  const lineAt = (q: Q, raw: string, nth = 0) => {
    const before = stepsOf(q);
    const lineIdx = before.flatMap((a, i) => (a.kind === 'line' ? [i] : []))[nth]!;
    const r = playOn(ID, q, [...before.slice(0, lineIdx), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as { verdict?: string } | undefined;
    return { reason: r.reasons.at(-1), verdict: match?.verdict };
  };

  it('2.a: f′(x) = 2 sin x cos x − sin x is a right step on the way, and the factored chain finishes', () => {
    for (const raw of ['2sin(x)cos(x)-sin(x)', "f'(x)=2sin(x)cos(x)-sin(x)"]) {
      expect({ raw, ...lineAt('tf4Q2a', raw, 1) }).toEqual({ raw, reason: 'line_note', verdict: 'support' });
    }
    for (const raw of ['2sin(x)cos(x)-sin(x)=sin(x)(2cos(x)-1)', "f'(x)=2sin(x)cos(x)-sin(x)=sin(x)(2cos(x)-1)"]) {
      expect({ raw, ...lineAt('tf4Q2a', raw, 1) }).toEqual({ raw, reason: 'credit', verdict: 'credit' });
    }
    const after = playOn(ID, 'tf4Q2a', [
      ...stepsOf('tf4Q2a').slice(0, 2),
      line('2sin(x)cos(x)-sin(x)'),
      line('2sin(x)cos(x)-sin(x)=sin(x)(2cos(x)-1)'),
    ]);
    expect(after.reasons.slice(-2)).toEqual(['line_note', 'credit']);
  });

  it('4: the rate written with f(0) or f(π/2) earns credit', () => {
    expect(lineAt('tf4Q4a', 'lim(x→0)((f(x)-f(0))/(x-0))=0')).toEqual({ reason: 'credit', verdict: 'credit' });
    expect(lineAt('tf4Q4b', 'lim(x→π/2)((f(x)-f(π/2))/(x-π/2))=-1')).toEqual({ reason: 'credit', verdict: 'credit' });
    expect(lineAt('tf4Q4b', 'lim(x→π/2)((f(x)-1)/(x-π/2))=lim(x→π/2)((f(x)-f(π/2))/(x-π/2))=-1')).toEqual({
      reason: 'credit',
      verdict: 'credit',
    });
  });

  it('4: the printed limit copied with its value alone shows no work (D99): no credit, no mistake', () => {
    for (const [q, raw] of [
      ['tf4Q4a', 'lim(x→0)((f(x)-1)/x)=0'],
      ['tf4Q4b', 'lim(x→π/2)((f(x)-1)/(x-π/2))=-1'],
    ] as const) {
      const r = lineAt(q, raw);
      expect({ raw, credit: r.reason === 'credit', mistake: r.reason === 'slip_first' }).toEqual({
        raw,
        credit: false,
        mistake: false,
      });
    }
  });

  it('3.b: f(x) − 1 expanded is credited, and «f(x) − 1 = …» too (names put in on x steps, 2026-12-17)', () => {
    for (const raw of ['sin(x)^2+cos(x)-1=cos(x)(1-cos(x))', 'cos(x)-cos(x)^2=cos(x)(1-cos(x))']) {
      expect({ raw, ...lineAt('tf4Q3b2', raw) }).toEqual({ raw, reason: 'credit', verdict: 'credit' });
    }
    expect(lineAt('tf4Q3b2', 'f(x)-1=cos(x)(1-cos(x))')).toEqual({ reason: 'credit', verdict: 'credit' });
  });
});
