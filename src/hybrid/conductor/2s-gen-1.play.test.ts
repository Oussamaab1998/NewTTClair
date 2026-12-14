/**
 * 2s-gen-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), typical slips refused, a wrong card answered, and
 * «ما نعرفش».
 *
 * Batch D5, 2nde Sciences, Généralités sur les fonctions: f(x) = (x² − 1)/(x² + 1)
 * with fn_relation, fn_value, fn_equiv, fn_parity, fn_rewrite, letter_lines,
 * fn_variation_def and curve_read (with its FunctionPlot). 5.b «pas de
 * maximum» is the first exercise to play a proof by contradiction
 * (`shape: 'contradiction'`) on the board: it is played to its end here.
 *
 * The lines are his work; the engine decides each one (credit is asserted,
 * never assumed). Values: docs/exercises/2S-GEN-1.md, check_t2_ch03.py.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 2s-fref-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import type { ReasonRef } from '../../proof/schema';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '2s-gen-1';
const entry = CATALOG.find(e => e.id === ID)!;

const QUESTIONS = [
  'ge1Q1a',
  'ge1Q1b',
  'ge1Q1c',
  'ge1Q2',
  'ge1Q2b',
  'ge1Q3',
  'ge1Q4a',
  'ge1Q4b',
  'ge1Q4c',
  'ge1Q5a',
  'ge1Q5b',
  'ge1Q5b2',
  'ge1Q5c',
  'ge1Q6a',
  'ge1Q6b',
] as const;
type Q = (typeof QUESTIONS)[number];
type Sim = 'same' | 'twist';

const methodOf = (q: string): string => `m${q}`;

function answerAt(ctx: QuestionCtx, frameId: string): ResolvedAnswer & { graph: Graph } {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as ResolvedAnswer | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a as ResolvedAnswer & { graph: Graph };
}

/** The right card is always `k_ok`. */
const P = pick('k_ok');
const L = (...raws: string[]): StudentAct[] => raws.map(line);

/** He looks at the curve (6.b's FunctionPlot, after the first card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const proof = (act: Extract<StudentAct, { kind: 'proof' }>['act']): StudentAct => ({ kind: 'proof', act });
const negation = (card: string) => proof({ t: 'negation', card });
const claim = (step: string, card: string) => proof({ t: 'claim_pick', step, card });
const why = (step: string, refs: ReasonRef[]) => proof({ t: 'reasons', step, refs });

/** 5.b «pas de maximum»: the negation, three steps and what it contradicts. */
const PROOF_5B2: StudentAct[] = [
  negation('n_ok'),
  claim('s1', 's1_ok'),
  why('s1', ['q:3']),
  why('s2', ['q:4.b']),
  claim('s3', 's3_ok'),
  why('s3', ['step:s1', 'step:s2']),
  why('contradicts', ['an.majoration-extremum']),
];

/** His acts to the recipe, in plan order. */
const STEPS: Record<Q, StudentAct[]> = {
  // rewrite (pick), compare, conclude (pick)
  ge1Q1a: [P, ...L('x^2+1>=1>0'), P],
  // replace (pick), value, conclude (pick)
  ge1Q1b: [P, ...L('(3-1)/(3+1)=2/4=1/2'), P],
  ge1Q1c: [P, ...L('(9-1)/(9+1)=8/10=4/5'), P],
  // rewrite (pick), solve, conclude (pick)
  ge1Q2: [P, ...L('2(x^2-1)=x^2+1⇔x^2=3⇔x=-sqrt(3) ou x=sqrt(3)'), P],
  ge1Q2b: [P, ...L('x^2-1=x^2+1⇔-1=1'), P],
  // domain (pick), f(−x), conclude (pick)
  ge1Q3: [P, ...L('((-x)^2-1)/((-x)^2+1)=(x^2-1)/(x^2+1)'), P],
  // idea (pick), rewrite, conclude (pick)
  ge1Q4a: [P, ...L('(x^2-1)/(x^2+1)=(x^2+1-2)/(x^2+1)=1-2/(x^2+1)'), P],
  ge1Q4b: [P, ...L('2/(b^2+1)-2/(a^2+1)=2(a^2-b^2)/((a^2+1)(b^2+1))=2(a-b)(a+b)/((a^2+1)(b^2+1))'), P],
  // sign on [0, +∞[, sign on ]−∞, 0], the table (pick)
  ge1Q4c: [...L('f(a)-f(b)<=0', 'f(a)-f(b)>=0'), P],
  // rewrite, compare, conclude (pick)
  ge1Q5a: [...L('(x^2-1)/(x^2+1)+1=(x^2-1+x^2+1)/(x^2+1)=2x^2/(x^2+1)', '2x^2/(x^2+1)>=0'), P],
  ge1Q5b: [...L('1-(1-2/(x^2+1))=2/(x^2+1)', '2/(x^2+1)>0'), P],
  // b (pick), the difference, the proof by contradiction
  ge1Q5b2: [P, ...L('2(2abs(a)+1)/(((abs(a)+1)^2+1)(a^2+1))'), ...PROOF_5B2],
  ge1Q5c: [P, ...L('(9-1)/(9+1)=8/10=4/5'), P],
  ge1Q6a: [P, ...L('5(x^2-1)<=3(x^2+1)⇔2x^2<=8⇔x^2<=4⇔-2<=x<=2'), P],
  // look (pick), the curve, the value at 2, the solutions, conclude (pick)
  ge1Q6b: [P, SEEN, ...L('3/5', 'S=[-2;2]'), P],
};

/** His lines on each similar question. */
const SIMILAR: Record<Q, Record<Sim, string[]>> = {
  ge1Q1a: { same: ['x^2+4>=4>0'], twist: ['2x^2+7>=7>0'] },
  ge1Q1b: { same: ['(5+1)/(5+3)=6/8=3/4'], twist: ['(2*2-1)/(2+2)=3/4'] },
  ge1Q1c: { same: ['(1+1)/(1+3)=2/4=1/2'], twist: ['(16-4)/(16+4)=12/20=3/5'] },
  ge1Q2: {
    same: ['3(x^2-2)=x^2+2⇔2x^2=8⇔x^2=4⇔x=-2 ou x=2'],
    twist: ['x^2-1=0⇔x^2=1⇔x=-1 ou x=1'],
  },
  ge1Q2b: { same: ['x^2-3=x^2+3⇔-3=3'], twist: ['2x^2+1=2(x^2+1)⇔2x^2+1=2x^2+2⇔1=2'] },
  ge1Q3: {
    same: ['((-x)^2+2)/((-x)^2+5)=(x^2+2)/(x^2+5)'],
    // odd: the chain must end on −g(x) written whole
    twist: ['(-x)/((-x)^2+1)=-x/(x^2+1)=-(x/(x^2+1))'],
  },
  ge1Q4a: {
    same: ['(x^2+4)/(x^2+1)=(x^2+1+3)/(x^2+1)=1+3/(x^2+1)'],
    twist: ['(2x^2+1)/(x^2+2)=(2x^2+4-3)/(x^2+2)=2-3/(x^2+2)'],
  },
  ge1Q4b: {
    same: ['3/(a^2+1)-3/(b^2+1)=3(b^2-a^2)/((a^2+1)(b^2+1))=3(b-a)(b+a)/((a^2+1)(b^2+1))'],
    twist: ['1/(b^2+3)-1/(a^2+3)=(a^2-b^2)/((a^2+3)(b^2+3))=(a-b)(a+b)/((a^2+3)(b^2+3))'],
  },
  ge1Q4c: {
    same: ['g(a)-g(b)<=0', 'g(a)-g(b)>=0'],
    twist: ['g(a)-g(b)>=0', 'g(a)-g(b)<=0'],
  },
  ge1Q5a: {
    same: ['(x^2-3)/(x^2+3)+1=(x^2-3+x^2+3)/(x^2+3)=2x^2/(x^2+3)', '2x^2/(x^2+3)>=0'],
    twist: ['2-(x^2+2)/(x^2+1)=(2x^2+2-x^2-2)/(x^2+1)=x^2/(x^2+1)', 'x^2/(x^2+1)>=0'],
  },
  ge1Q5b: {
    same: ['2-(2-3/(x^2+1))=3/(x^2+1)', '3/(x^2+1)>0'],
    twist: ['1+4/(x^2+2)-1=4/(x^2+2)', '4/(x^2+2)>0'],
  },
  ge1Q5b2: {
    same: ['3(2abs(a)+1)/(((abs(a)+1)^2+2)(a^2+2))'],
    twist: ['2(2abs(a)+2)/(((abs(a)+2)^2+1)(a^2+1))'],
  },
  ge1Q5c: { same: ['(16-4)/(16+4)=12/20=3/5'], twist: ['(16-2)/(16+2)=14/18=7/9'] },
  ge1Q6a: {
    same: ['5(x^2-4)<=3(x^2+4)⇔2x^2<=32⇔x^2<=16⇔-4<=x<=4'],
    twist: ['x^2-9<=0⇔x^2<=9⇔-3<=x<=3'],
  },
  ge1Q6b: { same: ['0', 'S=[-2;2]'], twist: ['0', 'S=]-∞;-1]∪[1;+∞['] },
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const similarsOf = (ctx: QuestionCtx, q: Q): Sim[] =>
  (['same', 'twist'] as const).filter(s => ctx.frames.has(`${methodOf(q)}.sim_${s}`));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'component_result',
  'dont_know',
  'pick_ok',
  'credit',
  'line_note',
  'proof_ok',
  'proof_done',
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
    const toRecipe = playOn(ID, q, STEPS[q]);
    expect(toRecipe.reasons[0]).toBe('tour_done');
    expect(toRecipe.reasons).not.toContain('pick_wrong');
    expect(toRecipe.at).toBe(`${m}.recipe`);
    const road = roadView(toRecipe.ctx, toRecipe.state);
    expect(road.steps.map(s => s.status)).toEqual(road.steps.map(() => 'done'));

    const sims = similarsOf(ctx, q);
    expect(sims).toHaveLength(2);
    const all = playOn(ID, q, [
      ...STEPS[q],
      recipeAct(ctx, q),
      ...sims.flatMap((s): StudentAct[] => [...SIMILAR[q][s].map(line), { kind: 'continue' }]),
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
        const r = reviewSimilar(a.graph, a.table, SIMILAR[q][s]);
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
    for (const q of ['ge1Q1a', 'ge1Q4c', 'ge1Q6b'] as const) {
      const r = playOn(ID, q, [dontKnow, ...STEPS[q]]);
      expect(r.at).toBe(`${methodOf(q)}.recipe`);
    }
  });
});

describe(`${ID}: 5.b «pas de maximum», the proof by contradiction on the board`, () => {
  const before = [P, ...L('2(2abs(a)+1)/(((abs(a)+1)^2+1)(a^2+1))')];

  it('plays to its end: every slot answered at once, then the recipe', () => {
    const r = playOn(ID, 'ge1Q5b2', [...before, ...PROOF_5B2]);
    expect(r.reasons.slice(1)).toEqual([
      'pick_ok',
      'credit',
      ...PROOF_5B2.slice(0, -1).map(() => 'proof_ok'),
      'proof_done',
    ]);
    expect(r.at).toBe('mge1Q5b2.recipe');
  });

  it('the wrong negation («pas de maximum» supposed) is refused and stays on the proof', () => {
    const r = playOn(ID, 'ge1Q5b2', [...before, negation('n_none')]);
    expect(r.reasons.at(-1)).toBe('proof_wrong');
    expect(r.at).toBe('mge1Q5b2.c_conclude');
  });

  it('f(|a|) = −f(a) (centre taken for the axis) is refused', () => {
    const r = playOn(ID, 'ge1Q5b2', [...before, negation('n_ok'), claim('s1', 's1_neg')]);
    expect(r.reasons.at(-1)).toBe('proof_wrong');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('the parity given as what is contradicted is not accepted', () => {
    const r = playOn(ID, 'ge1Q5b2', [...before, ...PROOF_5B2.slice(0, -1), why('contradicts', ['an.parite'])]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });
});

describe(`${ID}: slips refused at once`, () => {
  /** His last line: the board's reason and the step it stays on. */
  const lastLine = (q: Q, acts: StudentAct[]) => {
    const r = playOn(ID, q, acts);
    return { reason: r.reasons.at(-1), at: r.at };
  };

  it('1.b: (√3)² taken as √3 is not credited', () => {
    const r = lastLine('ge1Q1b', [P, ...L('(sqrt(3)-1)/(sqrt(3)+1)=1/2')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mge1Q1b.c_value');
  });

  it('2: only the positive root does not finish', () => {
    const r = lastLine('ge1Q2', [P, ...L('2(x^2-1)=x^2+1⇔x^2=3⇔x=sqrt(3)')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mge1Q2.c_solve');
  });

  it('6.a: the bound with one side only does not finish', () => {
    const r = lastLine('ge1Q6a', [P, ...L('5(x^2-1)<=3(x^2+1)⇔2x^2<=8⇔x^2<=4⇔x<=2')]);
    expect(r.reason).not.toBe('credit');
    expect(r.at).toBe('mge1Q6a.c_solve');
  });

  it('a wrong card is answered at once, and the right one moves on', () => {
    // the numerator taken for the denominator
    const r = playOn(ID, 'ge1Q1a', [pick('k_num'), P]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mge1Q1a.c_compare');
  });
});
