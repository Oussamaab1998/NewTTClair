/**
 * 4s-primitives-ex2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof chain to the end (trip, steps,
 * recipe, the similar questions), the plan's typical wrong lines named at
 * once (docs/exercises/4S-PRIMITIVES-EX2.md), «ما نعرفش» to the third level,
 * and every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: a
 * derivative, a primitive or a result is its node's goal (checked when the
 * graph is built), a constant is its node's exact value, the triplet of 1.b
 * is the engine's solution of the system. The other pieces of a line are
 * his work.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models: the 4s-primitives-ex1
 * and 4s-derivabilite-ex2 play tests.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { systemSolution } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import type { ProofAct } from '../../proof/state';
import { passTour } from '../tour/passTour';
import { roadView } from '../tour/tour';
import {
  act,
  applyFallback,
  startQuestion,
  view,
  type QuestionCtx,
} from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '4s-primitives-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = ['pr21a', 'pr21b', 'pr22a', 'pr22b', 'pr23'] as const;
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

/** A node of a frame's graph (a step's frame or a similar question). */
function nodeAt(q: Q, frame: string, id: string): GraphNode {
  const n = graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}/${frame}: no node ${id}`);
  }
  return n;
}

const goal = (q: Q, frame: string, id: string, i = 0): string =>
  nodeAt(q, frame, id).expr!.goals[i]!;
const valueOf = (q: Q, frame: string, id: string): string => {
  const n = nodeAt(q, frame, id);
  return n.value !== undefined ? fractionToPlain(n.value) : n.expr!.goals[0]!;
};

/** An act on the proof chain of a frame. */
const proof = (a: ProofAct): StudentAct => ({ kind: 'proof', act: a });
const proofStep = (step: string, refs: string[]): StudentAct[] => [
  proof({ t: 'claim_pick', step, card: `${step}_ok` }),
  proof({ t: 'reasons', step, refs }),
];

/** F, found in 1.b (the content's primitive of 2.a, checked by F′ = f). */
const F0 = '(2/15)(3x^2-4x+8)sqrt(x+1)';
/** 1.a: his first line (the product rule), then the printed form. */
const D1 = "F'(x)=(2ax+b)sqrt(x+1)+(ax^2+bx+c)/(2sqrt(x+1))";
/** The triplet of 1.b from the engine: a, b, c in the system's order. */
function triplet(q: Q, frame: string): string {
  const sol = systemSolution(nodeAt(q, frame, 'system').system!);
  if (sol.kind !== 'unique') {
    throw new Error(`${q}/${frame}: no unique solution`);
  }
  return `S={(${sol.values.map(fractionToPlain).join(';')})}`;
}

const STEPS: Record<Q, () => StudentAct[]> = {
  pr21a: () => [
    pick('k_prod'),
    line(D1),
    line(`F'(x)=${goal('pr21a', 'c_compute', 'lines')}`),
    pick('k_ok'),
  ],
  pr21b: () => [
    pick('k_ident'),
    line('5a=2'),
    line('4a+3b=0'),
    line('2b+c=0'),
    line(triplet('pr21b', 'c_solve')),
    pick('k_ok'),
  ],
  pr22a: () => [
    pick('k_plus'),
    line(valueOf('pr22a', 'c_constant', 'constant')),
    line(`H(x)=${goal('pr22a', 'c_result', 'result')}`),
    pick('k_unique'),
  ],
  pr22b: () => [
    pick('k_ok'),
    pick('k_ok'),
    ...proofStep('s1', ['given:primitive']),
    ...proofStep('s2', ['step:s1', 'an.signe-derivee']),
    ...proofStep('s3', ['step:s2', 'given:annule', 'an.signe-monotone-zero']),
  ],
  pr23: () => [
    pick('k_ok'),
    line(`K(x)=${goal('pr23', 'c_primitive', 'primitive')}`),
    pick('k_ok'),
  ],
};

const proofReasons = (steps: number): string[] => [
  ...Array<string>(steps * 2 - 1).fill('proof_ok'),
  'proof_done',
];

const REASONS: Record<Q, string[]> = {
  pr21a: ['pick_ok', 'line_note', 'credit', 'pick_ok'],
  pr21b: [
    'pick_ok',
    'line_note',
    'line_note',
    'line_note',
    'credit',
    'pick_ok',
  ],
  pr22a: ['pick_ok', 'credit', 'credit', 'pick_ok'],
  pr22b: ['pick_ok', 'pick_ok', ...proofReasons(3)],
  pr23: ['pick_ok', 'credit', 'pick_ok'],
};

/** Each similar question solved alone: every result is the similar graph's own. */
const SIMILAR: Partial<Record<Q, () => [string[], string[]]>> = {
  pr21a: () => [
    [
      `G'(x)=(2ax+b)sqrt(x+2)+(ax^2+bx+c)/(2sqrt(x+2))=${goal(
        'pr21a',
        'sim_same',
        'lines',
      )}`,
    ],
    [
      `G'(x)=a*sqrt(x+1)+(ax+b)/(2sqrt(x+1))=${goal(
        'pr21a',
        'sim_twist',
        'lines',
      )}`,
    ],
  ],
  pr21b: () => [
    ['5a=2', '8a+3b=0', '4b+c=0', triplet('pr21b', 'sim_same')],
    ['3a=2', '2a+b=0', triplet('pr21b', 'sim_twist')],
  ],
  pr22a: () => [
    [
      valueOf('pr22a', 'sim_same', 'constant'),
      `H(x)=${goal('pr22a', 'sim_same', 'result')}`,
    ],
    [
      valueOf('pr22a', 'sim_twist', 'constant'),
      `H(x)=${goal('pr22a', 'sim_twist', 'result')}`,
    ],
  ],
  pr23: () => [
    [`G(x)=${goal('pr23', 'sim_same', 'primitive')}+k`],
    [`G(x)=${goal('pr23', 'sim_twist', 'primitive')}+k`],
  ],
};

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR[q]?.();
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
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
  'proof_ok',
  'proof_done',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual([...QUESTIONS]);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it('F(0) = 16/15, so k = −16/15 in 2.a', () => {
    expect(valueOf('pr22a', 'c_constant', 'constant')).toBe('-16/15');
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
      const s = SIMILAR[q]?.();
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR[q]?.();
      similarsOf(ctx, q).forEach((id, i) => {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, s![i]!);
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

  it('1.b: the three equations are never shown before he writes them', () => {
    // The system is not printed in the wording: he finds it by identification.
    // The graph's label holds it; it must not reach the screen or a reply
    // while he solves (it is read back only on a line with no «=»).
    const ctx = ctxFor(ID, 'pr21b');
    let s = startQuestion(ctx, {});
    const shown: string[] = [];
    const acts = [...passTour(ctx), pick('k_ident'), line('5a=2')];
    for (const a of acts) {
      shown.push(JSON.stringify(view(ctx, s)));
      const r = act(ctx, s, a);
      // His line is drawn as he wrote it; a credit note with a label only
      // says «right, go on» (MethodNoteView), the label itself is not drawn.
      for (const x of r.out.reply) {
        if (x.kind === 'student') {
          shown.push(JSON.stringify(x.content));
        }
      }
      s = applyFallback(r.state, r.out);
    }
    shown.push(JSON.stringify(view(ctx, s)));
    for (const text of shown) {
      expect(text).not.toContain('4a+3b = 0');
      expect(text).not.toContain('2b+c = 0');
    }
  });

  it('3: any primitive of k is right; «+ k» is not read, k being the function', () => {
    const K = goal('pr23', 'c_primitive', 'primitive');
    const at = (raw: string) =>
      playOn(ID, 'pr23', [pick('k_ok'), line(raw)]).reasons.at(-1);
    expect(at(`K(x)=${K}+5`)).toBe('credit');
    // The paper names its function k, so the graph declares no constant
    // letter (docs/exercises/4S-PRIMITIVES-EX2.md, Decisions).
    expect(at(`K(x)=${K}+k`)).toBe('unreadable');
  });
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  const slipAt = (q: Q, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: the product taken factor by factor, the root without its one half', () => {
    expect(slipAt('pr21a', 1, "F'(x)=(2ax+b)/(2sqrt(x+1))")).toEqual(
      named('pr2_product_as_product'),
    );
    expect(
      slipAt('pr21a', 1, "F'(x)=(2ax+b)sqrt(x+1)+(ax^2+bx+c)/sqrt(x+1)"),
    ).toEqual(named('pr2_sqrt_half'));
  });

  it('2.a: the constant with the wrong sign', () => {
    expect(slipAt('pr22a', 2, `H(x)=${F0}+16/15`)).toEqual(
      named('pr2_constant_sign'),
    );
  });

  it('3: the primitive of 2/√(x + 1) halved', () => {
    expect(slipAt('pr23', 1, `K(x)=${F0}-2sqrt(x+1)`)).toEqual(
      named('pr2_root_half'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'pr21b', [pick('k_half'), pick('k_ident')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mpr21b.c_solve');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['pr21a', 0],
    ['pr21a', 1],
    ['pr21b', 1],
    ['pr22a', 1],
    ['pr22a', 2],
    ['pr22b', 0],
    ['pr23', 1],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]().slice(0, before),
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
