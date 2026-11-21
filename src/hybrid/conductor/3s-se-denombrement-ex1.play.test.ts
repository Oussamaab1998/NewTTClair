/**
 * 3s-se-denombrement-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, pictures, recipe, the two similar questions), the plan's
 * typical wrong lines named, «ما نعرفش» to the third level. Every expected
 * value comes from the engine (the exercise's named values and its method
 * graphs), never typed by hand; the other numbers of a line are the
 * statement's own. A line written with a letter (n, x) has no value: the
 * engine judges it by sampling (n) or by equivalence (x).
 *
 * Question 4.c is a proof for every n: its method block has no lines frame
 * at all (three picks), the first of its kind; it plays to its recipe and
 * ends there (no similar question, a similar question is judged by lines).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. The pictures on the route
 * (CompareTwo, SlotsPattern) end when he has explored them.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { factorial } from '../../engine/combinatorics';
import { fractionToPlain } from '../../engine/format';
import type { GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-denombrement-ex1';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise, as he writes it. */
const v = (id: string): string => fractionToPlain(loaded().values.get(id)!);
const num = (id: string): number => Number(v(id));

function graphOf(ctx: QuestionCtx, frameId: string) {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** He has explored the picture (its gate opened). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  dn1q1a: () => [
    line(`60/4=${v('nM4')}`),
    line(`60/6=${v('nM6')}`),
    line(`60/12=${v('nM12')}`),
  ],
  dn1q1b: () => [
    pick('k_incl'),
    pick('k_common'),
    line(`${v('nM4')}+${v('nM6')}-${v('nM12')}=${v('nUnion')}`),
  ],
  dn1q1c: () => [
    pick('k_complement'),
    line(v('nUnion')),
    line(`60-${v('nUnion')}=${v('nNeither')}`),
  ],
  dn1q2a: () => [
    line(`6!=${v('f6')}`),
    line(`A(7,3)=7*6*5=${v('a73')}`),
    SEEN,
    line(`C(7,3)=${v('a73')}/3!=${v('c73')}`),
    line(`3!*C(7,3)=6*${v('c73')}=${v('check73')}`),
  ],
  dn1q2b: () => [
    pick('k_product'),
    pick('k_two'),
    line('(n+2)!/n!=(n+2)(n+1)n!/n!=(n+1)(n+2)'),
  ],
  dn1q2c: () => [
    line('C(n,2)=n(n-1)/2'),
    pick('k_n10'),
    line(`C(${v('nSol')},2)=${v('nSol')}*${num('nSol') - 1}/2=${v('c102')}`),
  ],
  dn1q3a: () => [
    line(`C(9,3)=${v('c93')}`),
    line(`C(9,4)=${v('c94')}`),
    line(`C(10,4)=C(9,3)+C(9,4)=${v('c93')}+${v('c94')}=${v('c104')}`),
  ],
  dn1q3b: () => [
    pick('k_leave'),
    pick('k_sym'),
    line(`C(10,6)=C(10,4)=${v('c106')}`),
  ],
  dn1q4a: () => [
    pick('k_x2'),
    pick('k_row4'),
    SEEN,
    line(
      `(x+2)^4=x^4+${v('bx3')}x^3+${v('bx2')}x^2+${v('bx1')}x+${v('bx0')}`,
    ),
  ],
  dn1q4b: () => [
    pick('k_2x'),
    pick('k_a3b3'),
    line(`C(6,3)*2^3*(-1)^3=${v('coefX3')}`),
  ],
  dn1q4c: () => [pick('k_binome'), pick('k_12'), pick('k_ones')],
  dn1q4d: () => [
    pick('k_n5'),
    line(`3^5=${v('s5')}`),
    line(
      `${[0, 1, 2, 3, 4, 5].map(k => v(`s5t${k}`)).join('+')}=${v('s5terms')}`,
    ),
  ],
  dn1q5a: () => [
    pick('k_sizes'),
    pick('k_11'),
    line(`2^6=${v('nParts')}`),
  ],
  dn1q5b: () => [
    line(`C(6,2)=${v('nParts2')}`),
    SEEN,
    line(`1+6=${v('nFewer')}`),
    line(`${v('nParts')}-1-6=${v('nAtLeast2')}`),
  ],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  dn1q1a: ['credit', 'credit', 'credit'],
  dn1q1b: ['pick_ok', 'pick_ok', 'credit'],
  dn1q1c: ['pick_ok', 'credit', 'credit'],
  dn1q2a: ['credit', 'credit', 'component_result', 'credit', 'credit'],
  dn1q2b: ['pick_ok', 'pick_ok', 'credit'],
  dn1q2c: ['credit', 'pick_ok', 'credit'],
  dn1q3a: ['credit', 'credit', 'credit'],
  dn1q3b: ['pick_ok', 'pick_ok', 'credit'],
  dn1q4a: ['pick_ok', 'pick_ok', 'component_result', 'credit'],
  dn1q4b: ['pick_ok', 'pick_ok', 'credit'],
  dn1q4c: ['pick_ok', 'pick_ok', 'pick_ok'],
  dn1q4d: ['pick_ok', 'credit', 'credit'],
  dn1q5a: ['pick_ok', 'pick_ok', 'credit'],
  dn1q5b: ['credit', 'component_result', 'credit', 'credit'],
};

const methodOf = (q: string): string => `m${q.slice('dn1q'.length)}`;

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** n(n − 1)…(n − k + 1)/k!, the factorial computed by the engine. */
const fallingOverFactorial = (k: number): string =>
  `${['n', ...Array.from({ length: k - 1 }, (_, i) => `(n-${i + 1})`)].join(
    '',
  )}/${factorial(k)}`;
/** (n + 1)(n + 2)…(n + s). */
const risingProduct = (s: number): string =>
  Array.from({ length: s }, (_, i) => `(n+${i + 1})`).join('');

/** The right line of a step written with a letter, from its spec (a goal of the engine, else the formula of the template). */
function exprLine(x: GraphNode, args: Record<string, unknown>): string {
  const spec = x.expr!;
  if (spec.goals[0] !== undefined) {
    return `${spec.ref}=${spec.goals[0]}`;
  }
  if (typeof args.shift === 'number') {
    return `${spec.ref}=${risingProduct(args.shift)}`;
  }
  return `${spec.ref}=${fallingOverFactorial(Number(args.k))}`;
}

/** A similar question solved alone: its own graph's right lines (engine forms and values), then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  const f = ctx.frames.get(frameId)!.frame;
  const args = f.type === 'similar' ? f.slot.graph.args : {};
  return [
    ...graphOf(ctx, frameId)
      .nodes.filter(x => x.role !== 'support')
      .map(x =>
        line(
          x.expr
            ? exprLine(x, args)
            : `${x.forms[0]!}=${fractionToPlain(x.value)}`,
        ),
      ),
    { kind: 'continue' },
  ];
}

/** The similar questions of a question, in his route's order (4.c has none). */
const similarsOf = (ctx: QuestionCtx, q: string): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'recipe',
  'similar_line',
  'similar_review',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts).toHaveLength(14);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
  });

  it.each(Object.keys(STEPS))(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const m = methodOf(q);
      const steps = STEPS[q]!();
      // The steps: the trip first, then his picks and lines, each judged at once.
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]!]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      // Every step of the map is done, with his own line or pick.
      expect(
        roadView(toRecipe.ctx, toRecipe.state).steps.map(s => s.status),
      ).toEqual(roadView(toRecipe.ctx, toRecipe.state).steps.map(() => 'done'));
      // Then the recipe and the similar questions, alone.
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(q === 'dn1q4c' ? 0 : 2);
      const all = playOn(ID, q, [
        ...steps,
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
      // No AI on the way: only a picture asks for a remark, and it moves on without it.
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );

  it('4.c, a proof with no line: three picks, then the recipe ends the question', () => {
    const ctx = ctxFor(ID, 'dn1q4c');
    expect(
      [...ctx.frames.values()].filter(f => f.frame.type === 'lines'),
    ).toEqual([]);
    const r = playOn(ID, 'dn1q4c', [
      ...STEPS.dn1q4c!(),
      recipeAct(ctx, 'dn1q4c'),
    ]);
    expect(r.reasons).toEqual([
      'tour_done',
      'pick_ok',
      'pick_ok',
      'pick_ok',
      'recipe',
    ]);
    expect(r.state.done).toBe(true);
  });
});

describe(`${ID}: the plan's wrong lines are named at once`, () => {
  /** His line on a step, everything before it done right: the board's reason and the slip it names. */
  const slipAt = (q: string, before: number, raw: string) => {
    const r = playOn(ID, q, [...STEPS[q]!().slice(0, before), line(raw)]);
    const match = r.state.session.lines.at(-1)?.match as
      | { verdict?: string; slip?: string }
      | undefined;
    return { reason: r.reasons.at(-1), slip: match?.slip };
  };
  const named = (slip: string) => ({ reason: 'slip_first', slip });

  it('1.a: the multiples of 4 × 6 counted for the common multiples', () => {
    expect(slipAt('dn1q1a', 2, '2')).toEqual(named('lcm_as_product'));
  });

  it('1.b: the common multiples counted twice', () => {
    expect(
      slipAt('dn1q1b', 2, `${v('nM4')}+${v('nM6')}=${num('nM4') + num('nM6')}`),
    ).toEqual(named('intersection_not_removed'));
  });

  it('1.c: the common multiples removed twice, or the union given as the answer', () => {
    expect(
      slipAt(
        'dn1q1c',
        2,
        `60-${v('nM4')}-${v('nM6')}=${60 - num('nM4') - num('nM6')}`,
      ),
    ).toEqual(named('common_removed_twice'));
    expect(slipAt('dn1q1c', 2, v('nUnion'))).toMatchObject({
      slip: 'forgot_to_subtract',
    });
  });

  it('2.a: 6! read as a sum, a fourth factor in A(7,3), C(7,3) not divided', () => {
    expect(slipAt('dn1q2a', 0, `1+2+3+4+5+6=${1 + 2 + 3 + 4 + 5 + 6}`)).toEqual(
      named('factorial_as_sum'),
    );
    expect(slipAt('dn1q2a', 1, `7*6*5*4=${7 * 6 * 5 * 4}`)).toEqual(
      named('extra_factor'),
    );
    expect(slipAt('dn1q2a', 3, `7*6*5=${v('a73')}`)).toEqual(
      named('drop_division'),
    );
  });

  it('2.b: one factor kept instead of two', () => {
    expect(slipAt('dn1q2b', 2, 'n+2')).toMatchObject({
      slip: 'factorial_one_factor',
    });
  });

  it('2.c: the neighbour of the table checked', () => {
    expect(slipAt('dn1q2c', 2, `C(9,2)=${v('cn2_9')}`)).toEqual(
      named('table_neighbour'),
    );
  });

  it('3.a: Pascal with the wrong p, and C(10,4) computed without Pascal', () => {
    expect(
      slipAt('dn1q3a', 2, `C(9,4)+C(9,5)=${2 * num('c94')}`),
    ).toEqual(named('pascal_wrong_p'));
    // The trap (a right value by the road the question forbids): named, not
    // credited, and recorded as that slip in the session's line record (what
    // the AI digest and «Mes erreurs» read), never as a credit.
    const trap = playOn(ID, 'dn1q3a', [
      ...STEPS.dn1q3a!().slice(0, 2),
      line(`C(10,4)=${v('c104')}`),
    ]);
    expect(trap.reasons.at(-1)).toBe('slip_first');
    expect(trap.state.progress.slips).toEqual({ 'mut.pascal_not_used': 1 });
    expect(trap.state.session.credited.main).not.toContain('pascal');
    expect(trap.state.session.lines.at(-1)?.match).toMatchObject({
      verdict: 'slip',
      slip: 'pascal_not_used',
      node: 'pascal',
    });
    expect(trap.at).toBe('m3a.c_pascal');
  });

  it('4.a: the powers of 2 forgotten in the expansion', () => {
    expect(slipAt('dn1q4a', 3, 'x^4+4x^3+6x^2+4x+16')).toMatchObject({
      slip: 'binomial_powers_forgotten',
    });
  });

  it('4.b: the sign forgotten, (2x)³ read as x³ or as 2x³', () => {
    expect(slipAt('dn1q4b', 2, `C(6,3)*2^3=${-num('coefX3')}`)).toEqual(
      named('sign_forgotten'),
    );
    const c63 = factorial(6) / (factorial(3) * factorial(3));
    expect(slipAt('dn1q4b', 2, `C(6,3)=${c63}`)).toEqual(
      named('inner_coefficient_forgotten'),
    );
    expect(slipAt('dn1q4b', 2, `C(6,3)*2=${c63 * 2}`)).toEqual(
      named('inner_power_forgotten'),
    );
  });

  it('4.d: b taken as 1, and the power written again on the terms', () => {
    expect(slipAt('dn1q4d', 1, `2^5=${2 ** 5}`)).toEqual(
      named('b_taken_as_one'),
    );
    expect(slipAt('dn1q4d', 2, `3^5=${v('s5')}`)).toMatchObject({
      slip: 'terms_not_computed',
    });
  });

  it('5.a: base and exponent swapped, 2 × 6', () => {
    expect(slipAt('dn1q5a', 2, `6^2=${6 ** 2}`)).toEqual(
      named('base_exponent_swapped'),
    );
    expect(slipAt('dn1q5a', 2, `2*6=${2 * 6}`)).toEqual(named('adds_stages'));
  });

  it('5.b: the empty set forgotten, the parts with exactly 2 removed', () => {
    expect(
      slipAt('dn1q5b', 3, `${v('nParts')}-6=${num('nParts') - 6}`),
    ).toEqual(named('empty_part_forgotten'));
    expect(
      slipAt(
        'dn1q5b',
        3,
        `${v('nParts')}-${v('nParts2')}=${num('nParts') - num('nParts2')}`,
      ),
    ).toEqual(named('removed_wrong_parts'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'dn1q1b', [pick('k_sum'), pick('k_incl')]);
    expect(r.reasons).toEqual(['tour_done', 'pick_wrong', 'pick_ok']);
    expect(r.at).toBe('m1b.c_twice');
    const proof = playOn(ID, 'dn1q4c', [
      pick('k_binome'),
      pick('k_11'),
      pick('k_12'),
    ]);
    expect(proof.reasons).toEqual([
      'tour_done',
      'pick_ok',
      'pick_wrong',
      'pick_ok',
    ]);
    expect(proof.at).toBe('m4c.c_ones');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['dn1q1a', 0],
    ['dn1q2c', 1],
    ['dn1q4a', 3],
    ['dn1q4c', 0],
    ['dn1q5b', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]!().slice(0, before),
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

describe('every line he can write is named in the exercise words', () => {
  it('each node of each question graph has a name (never the urn words of a probability)', () => {
    const unnamed: string[] = [];
    for (const [key, a] of loaded().answers) {
      const r = a as ResolvedAnswer;
      if (r.kind !== 'method' || !('graph' in r) || !r.graph) {
        continue;
      }
      // The similar questions have their own statements: counting words (method.countNode).
      if (key.includes('.sim_')) {
        expect(r.graph.nodes.every(x => x.nameKey !== undefined)).toBe(true);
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
