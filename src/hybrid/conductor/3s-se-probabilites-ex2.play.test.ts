/**
 * 3s-se-probabilites-ex2 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, pictures, recipe, the two similar questions), the plan's
 * typical wrong lines and traps named, «ما نعرفش» to the third level. Every
 * expected value comes from the engine (the exercise's named values and its
 * method graphs), never typed by hand; the other numbers of a line are the
 * statement's own (3 red balls, 2 white ones, 3 games), read from the
 * exercise's urn.
 *
 * Question 4 has no lines frame at all (three picks, as Dénombrement Ex1's
 * 4.c): it plays to its recipe and ends there. Each board picture of a
 * v1 component (Urn, OutcomeSpace, EventPicker, ComplementView) sets
 * `explore` and ends when he has explored it; the containers (CompareTwo,
 * PredictReveal) end with one act too. The trees of questions 1, 2 and 5
 * are the questions' own figures: filled from his credited nodes, or from
 * the values an earlier question of the same figure carried.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { isGate, resolveSpec } from '../../components/registry';
import {
  partContext,
  stepKey,
  type ResolvedAnswer,
} from '../../content/loader';
import type { Experiment } from '../../engine/calls';
import { fractionToPlain } from '../../engine/format';
import { enumerateOutcomes } from '../../engine/probability';
import { add, frac, mul, sub, type Fraction } from '../../engine/rational';
import { foundFigure, stepFigure, type TreeProps } from '../figure';
import { roadView, type Carried } from '../tour/tour';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-probabilites-ex2';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

/** A named engine value of the exercise. */
const val = (id: string): Fraction => loaded().values.get(id)!;
/** A named engine value, as he writes it. */
const v = (id: string): string => fractionToPlain(val(id));
const w = (f: Fraction): string => fractionToPlain(f);

function graphOf(ctx: QuestionCtx, frameId: string) {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, frameId)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${ctx.questionId}/${frameId} has no graph`);
  }
  return a.graph;
}

/** A node of a question's method graph: the engine's value on that question's experiment. */
function node(q: string, frameId: string, id: string): Fraction {
  return graphOf(ctxFor(ID, q), frameId).nodes.find(x => x.id === id)!.value;
}
const n = (q: string, frameId: string, id: string): string =>
  w(node(q, frameId, id));

/** The statement's urn, read from the exercise: reds (value 1), whites (value 0). */
function urn(name: string) {
  const e = loaded().exercise.experiments![name]!;
  const reds = e.urn.filter(b => b.value === 1).length;
  return { reds, whites: e.urn.length - reds, balls: e.urn.length };
}

/** He has explored the picture (its gate opened). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  pr2q1a: () => [
    SEEN,
    line(v('p1R1')),
    line(v('p1B1')),
    line(v('pRapresR1')),
    line(v('pBapresR1')),
    line(`${v('p1R1')}*${v('pRapresR1')}=${v('pRR1')}`),
    line(`${v('p1R1')}*${v('pBapresR1')}=${v('pRB1')}`),
    line(`${v('p1B1')}*${v('pRapresB1')}=${v('pBR1')}`),
    line(`${v('p1B1')}*${v('pBapresB1')}=${v('pBB1')}`),
    SEEN,
    line(
      `${v('pRR1')}+${v('pRB1')}+${v('pBR1')}+${v('pBB1')}=${n(
        'pr2q1a',
        'm1a.c_check',
        'check',
      )}`,
    ),
  ],
  pr2q1b: () => [
    pick('k_rr_bb'),
    SEEN,
    line(v('pRR1')),
    line(v('pBB1')),
    line(`${v('pRR1')}+${v('pBB1')}=${v('pG1')}`),
  ],
  pr2q1c: () => [
    pick('k_none'),
    SEEN,
    line(v('pAucuneB1')),
    line(`1-${v('pAucuneB1')}=${v('pAuMoinsB1')}`),
  ],
  pr2q2a: () => {
    const u = urn('sans_remise');
    // The urn after one ball is out, as he reads it (2/4 after a red, 3/4 after a white).
    const afterR = `${u.reds - 1}/${u.balls - 1}`;
    const afterRw = `${u.whites}/${u.balls - 1}`;
    const afterB = `${u.reds}/${u.balls - 1}`;
    const afterBw = `${u.whites - 1}/${u.balls - 1}`;
    return [
      line(v('p1R2')),
      line(v('p1B2')),
      line(afterR),
      line(afterRw),
      line(afterB),
      line(afterBw),
      pick('k_depends'),
      line(`${v('p1R2')}*${afterR}=${v('pRR2')}`),
      line(`${v('p1R2')}*${afterRw}=${v('pRB2')}`),
      line(`${v('p1B2')}*${afterB}=${v('pBR2')}`),
      line(`${v('p1B2')}*${afterBw}=${v('pBB2')}`),
      SEEN,
      line(
        `${v('pRR2')}+${v('pRB2')}+${v('pBR2')}+${v('pBB2')}=${n(
          'pr2q2a',
          'm2a.c_check',
          'check',
        )}`,
      ),
    ];
  },
  pr2q2b: () => {
    // 3/10 + 1/10 = 4/10 = 2/5: the sum before it is reduced (one denominator).
    const [a, d] = val('pRR2');
    const four = `${a + val('pBB2')[0] * (d / val('pBB2')[1])}/${d}`;
    return [
      pick('k_rr_bb'),
      line(v('pRR2')),
      line(v('pBB2')),
      line(`${v('pRR2')}+${v('pBB2')}=${four}=${v('pG2')}`),
    ];
  },
  pr2q2c: () => [
    pick('k_rb_bb'),
    SEEN,
    line(v('pRB2')),
    line(v('pBB2')),
    line(`${v('pRB2')}+${v('pBB2')}=${v('p2B2')}`),
    pick('k_equal'),
  ],
  pr2q3a: () => {
    const u = urn('simultane');
    return [
      pick('k_group'),
      pick('k_twice'),
      SEEN,
      line(`C(${u.balls},2)=${v('nSimul')}`),
    ];
  },
  pr2q3b: () => {
    const u = urn('simultane');
    return [
      line(v('nSimul')),
      line(
        `C(${u.reds},2)+C(${u.whites},2)=${v('nRR3')}+${v('nBB3')}=${v('nG3')}`,
      ),
      line(`${v('nG3')}/${v('nSimul')}=${v('pG3')}`),
      pick('k_equal'),
      SEEN,
    ];
  },
  pr2q4: () => [SEEN, SEEN, pick('k_vals'), pick('k_with'), pick('k_more')],
  pr2q5a: () => {
    const p = v('pG3');
    return [pick('k_mult'), line(p), line(`${p}*${p}*${p}=${v('p5GGG')}`)];
  },
  pr2q5b: () => {
    const q = v('qG3');
    return [
      pick('k_lose_all'),
      line(`1-${v('pG3')}=${q}`),
      line(`${q}*${q}*${q}=${v('p5PPP')}`),
      line(`1-${v('p5PPP')}=${v('p5AuMoins')}`),
    ];
  },
  pr2q5c: () => {
    const [p, q] = [v('pG3'), v('qG3')];
    const count = n('pr2q5c', 'm5c.c_count', 'count');
    return [
      pick('k_three'),
      line(`${p}*${q}*${q}=${v('p5GPP')}`),
      line(count),
      line(`${count}*${v('p5GPP')}=${v('p5Une')}`),
    ];
  },
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  pr2q1a: [
    'component_result',
    'line_note',
    'credit',
    'line_note',
    'credit',
    'line_note',
    'line_note',
    'line_note',
    'credit',
    'component_result',
    'credit',
  ],
  pr2q1b: ['pick_ok', 'component_result', 'line_note', 'credit', 'credit'],
  pr2q1c: ['pick_ok', 'component_result', 'credit', 'credit'],
  pr2q2a: [
    'line_note',
    'credit',
    'line_note',
    'credit',
    'line_note',
    'credit',
    'pick_ok',
    'line_note',
    'line_note',
    'line_note',
    'credit',
    'component_result',
    'credit',
  ],
  pr2q2b: ['pick_ok', 'line_note', 'credit', 'credit'],
  pr2q2c: [
    'pick_ok',
    'component_result',
    'line_note',
    'line_note',
    'credit',
    'pick_ok',
  ],
  pr2q3a: ['pick_ok', 'pick_ok', 'component_result', 'credit'],
  pr2q3b: ['credit', 'credit', 'credit', 'pick_ok', 'component_result'],
  pr2q4: [
    'component_result',
    'component_result',
    'pick_ok',
    'pick_ok',
    'pick_ok',
  ],
  pr2q5a: ['pick_ok', 'credit', 'credit'],
  pr2q5b: ['pick_ok', 'line_note', 'credit', 'credit'],
  pr2q5c: ['pick_ok', 'credit', 'credit', 'credit'],
};

const methodOf = (q: string): string => `m${q.slice('pr2q'.length)}`;

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

/** A similar question solved alone: its own graph's right lines (engine forms and values), then «نبعث». */
function similarActs(ctx: QuestionCtx, frameId: string): StudentAct[] {
  return [
    ...graphOf(ctx, frameId)
      .nodes.filter(x => x.role !== 'support')
      .map(x => line(`${x.forms[0]!}=${fractionToPlain(x.value)}`)),
    { kind: 'continue' },
  ];
}

/** The similar questions of a question, in his route's order (4 has none). */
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
  it('loads, with its trips, its help and its warm-up', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts).toHaveLength(12);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(Object.keys(STEPS)).toEqual(loaded().exercise.parts.map(p => p.id));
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
      expect(sims).toHaveLength(q === 'pr2q4' ? 0 : 2);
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

  it('4, a choice with no line: three picks after the pictures, then the recipe ends the question', () => {
    const ctx = ctxFor(ID, 'pr2q4');
    expect(
      [...ctx.frames.values()].filter(f => f.frame.type === 'lines'),
    ).toEqual([]);
    const r = playOn(ID, 'pr2q4', [...STEPS.pr2q4!(), recipeAct(ctx, 'pr2q4')]);
    expect(r.reasons).toEqual([
      'tour_done',
      'component_result',
      'component_result',
      'pick_ok',
      'pick_ok',
      'pick_ok',
      'recipe',
    ]);
    expect(r.state.done).toBe(true);
  });

  it('every board picture is drawable on its question, and each v1 component holds its stage (explore)', () => {
    const V1 = ['Urn', 'OutcomeSpace', 'EventPicker', 'ComplementView'];
    const seen: string[] = [];
    for (const q of loaded().exercise.parts.map(p => p.id)) {
      const ctx = ctxFor(ID, q);
      const experiment = partContext(loaded().exercise, q).experiment;
      for (const [id, f] of ctx.frames) {
        if (f.frame.type !== 'repair') {
          continue;
        }
        for (const st of f.frame.stages) {
          if (st.type !== 'component') {
            continue;
          }
          const spec = st.component;
          const r = resolveSpec(spec, experiment);
          expect({ id, ok: r.ok }).toEqual({ id, ok: true });
          if (V1.includes(spec.component)) {
            expect({ id, explore: spec.props.explore }).toEqual({
              id,
              explore: true,
            });
            expect(isGate(spec.component, spec.props)).toBe(true);
          }
          seen.push(`${q}:${spec.component}`);
        }
      }
    }
    expect(seen).toEqual([
      'pr2q1a:Urn',
      'pr2q1a:OutcomeSpace',
      'pr2q1b:EventPicker',
      'pr2q1c:ComplementView',
      'pr2q2a:OutcomeSpace',
      'pr2q2c:OutcomeSpace',
      'pr2q3a:CompareTwo',
      'pr2q3b:CompareTwo',
      'pr2q4:PredictReveal',
      'pr2q4:CompareTwo',
    ]);
  });
});

describe(`${ID}: the numbers`, () => {
  it("question 5's three games are the 10 simultaneous draws of question 3, a winning one of value 1", () => {
    const e = loaded().exercise.experiments!;
    const sim = e.simultane! as Experiment;
    const draws = enumerateOutcomes(sim.urn, sim.draw, sim.k);
    const games = e.trois_parties!;
    expect(games.draw).toBe('ordered_with_replacement');
    expect(games.k).toBe(3);
    expect(games.urn.map(b => b.id).sort()).toEqual(
      draws.map(d => d.balls.map(b => b.id).join('')).sort(),
    );
    for (const d of draws) {
      const id = d.balls.map(b => b.id).join('');
      const same = d.balls.every(b => b.value === d.balls[0]!.value);
      expect({ id, value: games.urn.find(b => b.id === id)!.value }).toEqual({
        id,
        value: same ? 1 : 0,
      });
    }
  });

  it("question 5's values (on the three games) are the board's nodes (from p carried from 3.b)", () => {
    const p = node('pr2q3b', 'm3b.c_ratio', 'result');
    expect(val('pG3')).toEqual(p);
    expect(node('pr2q5a', 'm5a.c_win', 'win')).toEqual(p);
    expect(node('pr2q5a', 'm5a.c_branch', 'branch')).toEqual(val('p5GGG'));
    expect(node('pr2q5b', 'm5b.c_none', 'lose')).toEqual(val('qG3'));
    expect(node('pr2q5b', 'm5b.c_none', 'none')).toEqual(val('p5PPP'));
    expect(node('pr2q5b', 'm5b.c_result', 'result')).toEqual(val('p5AuMoins'));
    expect(node('pr2q5c', 'm5c.c_seq', 'seq')).toEqual(val('p5GPP'));
    expect(node('pr2q5c', 'm5c.c_law', 'result')).toEqual(val('p5Une'));
  });

  it("the trees' nodes are the exercise's values (with and without replacement)", () => {
    for (const [q, s, f] of [
      ['pr2q1a', '1', 'm1a.c_paths'],
      ['pr2q2a', '2', 'm2a.c_paths'],
    ] as const) {
      for (const [id, value] of [
        ['rr', `pRR${s}`],
        ['rb', `pRB${s}`],
        ['br', `pBR${s}`],
        ['bb', `pBB${s}`],
      ] as const) {
        expect({ q, id, v: node(q, f, id) }).toEqual({ q, id, v: val(value) });
      }
    }
    expect(node('pr2q1b', 'm1b.c_add', 'same')).toEqual(val('pG1'));
    expect(node('pr2q2b', 'm2b.c_add', 'same')).toEqual(val('pG2'));
    expect(node('pr2q2c', 'm2c.c_add', 'second')).toEqual(val('p2B2'));
    expect(node('pr2q3a', 'm3a.c_product', 'result')).toEqual(val('nSimul'));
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
  const u = () => urn('avec_remise');
  const R = () => val('p1R1');
  const B = () => val('p1B1');

  it('1.a: reds over whites, the ball kept out, branches added, RB and BR as one, the second level summed', () => {
    expect(slipAt('pr2q1a', 1, `${u().reds}/${u().whites}`)).toEqual(
      named('colours_ratio'),
    );
    expect(slipAt('pr2q1a', 3, `${u().reds - 1}/${u().balls - 1}`)).toEqual(
      named('removal_assumed'),
    );
    expect(
      slipAt('pr2q1a', 5, `${w(R())}+${w(R())}=${w(add(R(), R()))}`),
    ).toEqual(named('adds_along_path'));
    const mixed = add(mul(R(), B()), mul(B(), R()));
    expect(
      slipAt(
        'pr2q1a',
        5,
        `${w(R())}*${w(B())}+${w(B())}*${w(R())}=${w(mixed)}`,
      ),
    ).toEqual(named('one_of_each_for_path'));
    const column = add(add(R(), B()), add(R(), B()));
    expect(
      slipAt(
        'pr2q1a',
        10,
        `${w(R())}+${w(B())}+${w(R())}+${w(B())}=${w(column)}`,
      ),
    ).toEqual(named('sums_a_column'));
  });

  it('1.b: the opposite event, the issues multiplied', () => {
    const rb = val('pRB1');
    expect(
      slipAt('pr2q1b', 4, `${v('pRB1')}+${v('pBR1')}=${w(add(rb, rb))}`),
    ).toEqual(named('complement_event_given'));
    expect(
      slipAt(
        'pr2q1b',
        4,
        `${v('pRR1')}*${v('pBB1')}=${w(mul(val('pRR1'), val('pBB1')))}`,
      ),
    ).toEqual(named('multiplies_paths'));
  });

  it('1.c: the opposite given as the answer, the whites of the two draws added, «no red»', () => {
    expect(slipAt('pr2q1c', 3, v('pAucuneB1'))).toEqual(
      named('forgot_one_minus'),
    );
    expect(
      slipAt('pr2q1c', 3, `${w(B())}+${w(B())}=${w(add(B(), B()))}`),
    ).toEqual(named('adds_whites'));
    expect(
      slipAt('pr2q1c', 3, `1-${v('pBB1')}=${w(sub(frac(1), val('pBB1')))}`),
    ).toEqual(named('colour_swapped'));
  });

  it('2.a: the full urn again, the colour not removed, the total not reduced', () => {
    const s = urn('sans_remise');
    expect(slipAt('pr2q2a', 2, v('p1R2'))).toEqual(
      named('replacement_assumed'),
    );
    expect(slipAt('pr2q2a', 2, `${s.reds}/${s.balls - 1}`)).toEqual(
      named('colour_not_removed'),
    );
    expect(slipAt('pr2q2a', 4, `${s.whites - 1}/${s.balls}`)).toEqual(
      named('total_not_reduced'),
    );
    expect(
      slipAt(
        'pr2q2a',
        7,
        `${v('p1R2')}*${v('p1R2')}=${w(mul(val('p1R2'), val('p1R2')))}`,
      ),
    ).toEqual(named('replacement_assumed'));
  });

  it("2.b: 1.b's tree, and the trap 1 − 3/5 (a right value by a wrong road: named, never credited)", () => {
    expect(
      slipAt('pr2q2b', 3, `${v('pRR1')}+${v('pBB1')}=${v('pG1')}`),
    ).toEqual(named('replacement_assumed'));
    const trap = playOn(ID, 'pr2q2b', [
      ...STEPS.pr2q2b!().slice(0, 3),
      line(`1-${v('p1R2')}=${v('pG2')}`),
    ]);
    expect(trap.reasons.at(-1)).toBe('slip_first');
    expect(trap.state.session.lines.at(-1)?.match).toMatchObject({
      verdict: 'slip',
      slip: 'complement_of_first_branch',
    });
    expect(trap.state.session.credited.main).not.toContain('same');
    expect(trap.at).toBe('m2b.c_add');
  });

  it('2.c: exactly one white, at least one white', () => {
    const rb = val('pRB2');
    expect(
      slipAt(
        'pr2q2c',
        4,
        `${v('pRB2')}+${v('pBR2')}=${w(add(rb, val('pBR2')))}`,
      ),
    ).toEqual(named('exactly_one_white'));
    const three = add(add(rb, val('pBR2')), val('pBB2'));
    expect(
      slipAt('pr2q2c', 4, `${v('pRB2')}+${v('pBR2')}+${v('pBB2')}=${w(three)}`),
    ).toEqual(named('at_least_for_second'));
  });

  it('3.a: the order kept, the balls put back, and the trap 5 × 2', () => {
    const s = urn('simultane');
    expect(
      slipAt(
        'pr2q3a',
        3,
        `${s.balls}*${s.balls - 1}=${s.balls * (s.balls - 1)}`,
      ),
    ).toEqual(named('drop_division'));
    expect(slipAt('pr2q3a', 3, `${s.balls}^2=${s.balls ** 2}`)).toEqual(
      named('repeats_allowed'),
    );
    const trap = slipAt('pr2q3a', 3, `${s.balls}*2=${v('nSimul')}`);
    expect(trap).toEqual(named('n_times_k'));
  });

  it('3.b: the balls counted instead of the draws, the fraction upside down', () => {
    const s = urn('simultane');
    expect(slipAt('pr2q3b', 1, `${s.reds}+${s.whites}=${s.balls}`)).toEqual(
      named('counts_balls_not_draws'),
    );
    expect(slipAt('pr2q3b', 2, `${v('nSimul')}/${v('nG3')}`)).toMatchObject({
      reason: 'slip_first',
      slip: 'swap_numerator_denominator',
    });
  });

  it('5.a: a game forgotten, the games added, win and lose swapped', () => {
    const p = val('pG3');
    const q = val('qG3');
    expect(slipAt('pr2q5a', 2, `${w(p)}*${w(p)}=${w(mul(p, p))}`)).toEqual(
      named('game_forgotten'),
    );
    expect(
      slipAt('pr2q5a', 2, `${w(p)}+${w(p)}+${w(p)}=${w(add(add(p, p), p))}`),
    ).toEqual(named('adds_instead_of_multiplies'));
    expect(
      slipAt('pr2q5a', 2, `${w(q)}*${w(q)}*${w(q)}=${w(mul(mul(q, q), q))}`),
    ).toEqual(named('swaps_success_failure'));
  });

  it('5.b: the opposite taken as «win all three», PPP given as the answer', () => {
    expect(
      slipAt('pr2q5b', 3, `1-${v('p5GGG')}=${w(sub(frac(1), val('p5GGG')))}`),
    ).toEqual(named('complement_of_all'));
    expect(slipAt('pr2q5b', 3, v('p5PPP'))).toEqual(named('forgot_one_minus'));
  });

  it('5.c: one path for the three, a game forgotten', () => {
    expect(slipAt('pr2q5c', 3, v('p5GPP'))).toEqual(
      named('one_sequence_as_P_X_k'),
    );
    const two = mul(val('pG3'), val('qG3'));
    expect(
      slipAt('pr2q5c', 3, `3*${v('pG3')}*${v('qG3')}=${w(mul(frac(3), two))}`),
    ).toEqual(named('game_forgotten'));
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'pr2q2a', [
      ...STEPS.pr2q2a!().slice(0, 6),
      pick('k_urn'),
      pick('k_depends'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('m2a.c_paths');
    const best = playOn(ID, 'pr2q4', [
      SEEN,
      SEEN,
      pick('k_vals'),
      pick('k_all'),
      pick('k_with'),
    ]);
    expect(best.reasons.slice(-3)).toEqual([
      'pick_ok',
      'pick_wrong',
      'pick_ok',
    ]);
    expect(best.at).toBe('m4.c_conclude');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['pr2q1a', 1],
    ['pr2q1c', 0],
    ['pr2q2a', 6],
    ['pr2q3b', 2],
    ['pr2q4', 2],
    ['pr2q5c', 1],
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

describe(`${ID}: the questions' own trees fill from the credited nodes`, () => {
  type E = { id: string; p?: string; show?: string; children?: E[] };
  const edges = (p: TreeProps): E[] => {
    const all = (es: readonly E[]): E[] =>
      es.flatMap(e => [e, ...(e.children ? all(e.children) : [])]);
    return all(p.branches as E[]);
  };
  const edge = (p: TreeProps, id: string): E =>
    edges(p).find(e => e.id === id)!;
  const propsOf = (f: { spec: { props: unknown } } | null) =>
    f!.spec.props as TreeProps;

  it("1.a: the first level fills from his lines, the second level's value is drawn on its two branches", () => {
    const r = playOn(ID, 'pr2q1a', STEPS.pr2q1a!().slice(0, 3));
    expect(r.at).toBe('m1a.c_second');
    const p = propsOf(stepFigure(r.ctx, r.state));
    expect(p.mark).toEqual(['r.r', 'r.b', 'b.r', 'b.b']);
    expect(edge(p, 'r')).toMatchObject({ show: 'found', p: v('p1R1') });
    expect(edge(p, 'b')).toMatchObject({ show: 'found', p: v('p1B1') });
    expect(edge(p, 'r.r').show).toBe('hidden');
    const done = playOn(ID, 'pr2q1a', STEPS.pr2q1a!().slice(0, 5));
    const f = propsOf(foundFigure(done.ctx, done.state));
    for (const [id, value] of [
      ['r.r', 'pRapresR1'],
      ['b.r', 'pRapresB1'],
      ['r.b', 'pBapresR1'],
      ['b.b', 'pBapresB1'],
    ] as const) {
      expect(edge(f, id)).toMatchObject({ show: 'found', p: v(value) });
    }
    expect(resolveSpec(foundFigure(done.ctx, done.state)!.spec).ok).toBe(true);
  });

  it("1.b draws 1.a's tree, filled from what 1.a carried; 2.c draws 2.a's tree with its own marks", () => {
    const carried: Carried = Object.fromEntries(
      (
        [
          ['first_r', 'm1a.c_first'],
          ['first_b', 'm1a.c_first'],
          ['second_r', 'm1a.c_second'],
          ['second_b', 'm1a.c_second'],
        ] as const
      ).map(([id, f]) => {
        const value = n('pr2q1a', f, id);
        return [`pr2q1a/${id}`, { line: value, value }];
      }),
    );
    const r = playOn(ID, 'pr2q1b', STEPS.pr2q1b!().slice(0, 2), { carried });
    expect(r.at).toBe('m1b.c_paths');
    const p = propsOf(stepFigure(r.ctx, r.state));
    expect(p.mark).toEqual(['r', 'r.r', 'b', 'b.b']);
    expect(edge(p, 'r.r')).toMatchObject({ show: 'found', p: v('pRapresR1') });
    expect(edge(p, 'b.b')).toMatchObject({ show: 'found', p: v('pBapresB1') });
    const c = playOn(ID, 'pr2q2c', STEPS.pr2q2c!().slice(0, 2));
    expect(c.at).toBe('m2c.c_add');
    expect(propsOf(stepFigure(c.ctx, c.state)).mark).toEqual([
      'r',
      'r.b',
      'b',
      'b.b',
    ]);
  });

  it('5: the three-level tree, G filled from 5.a, P from 5.b; 5.c draws it whole from what they carried', () => {
    const a = playOn(ID, 'pr2q5a', STEPS.pr2q5a!().slice(0, 2));
    const pa = propsOf(stepFigure(a.ctx, a.state));
    expect(pa.mark).toEqual(['g', 'g.g', 'g.g.g']);
    expect(edge(pa, 'g.g.g')).toMatchObject({ show: 'found', p: v('pG3') });
    expect(edge(pa, 'p.p.p').p).toBeUndefined();
    const carried: Carried = {
      'pr2q5a/win': { line: v('pG3'), value: n('pr2q5a', 'm5a.c_win', 'win') },
      'pr2q5b/lose': {
        line: `1-${v('pG3')}=${v('qG3')}`,
        value: n('pr2q5b', 'm5b.c_none', 'lose'),
      },
    };
    const c = playOn(ID, 'pr2q5c', STEPS.pr2q5c!().slice(0, 1), { carried });
    const f = foundFigure(c.ctx, c.state)!;
    const pc = propsOf(f);
    expect(edges(pc)).toHaveLength(14);
    for (const e of edges(pc)) {
      expect({ id: e.id, show: e.show, p: e.p }).toEqual({
        id: e.id,
        show: 'found',
        p: e.id.endsWith('g') ? v('pG3') : v('qG3'),
      });
    }
    expect(resolveSpec(f.spec).ok).toBe(true);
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
      // The similar questions have their own statements: the templates' own words
      // (a key per node), or the urn words of num_same and binomial_term, which fit them.
      if (key.includes('.sim_')) {
        const own = ['num_same', 'binomial_term'].includes(
          r.graph.template ?? '',
        );
        expect({
          key,
          named: own || r.graph.nodes.every(x => x.nameKey !== undefined),
        }).toEqual({
          key,
          named: true,
        });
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
