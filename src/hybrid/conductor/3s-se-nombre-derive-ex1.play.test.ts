/**
 * 3s-se-nombre-derive-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions), the plan's typical wrong
 * lines named at once, «ما نعرفش» to the third level.
 *
 * Every expected value of a main question comes from the engine: a limit's
 * value and its rewritten form from the question's own graph (`LimitSpec`,
 * checked by the limit engine when the graph is built), a tangent's slope,
 * value and target from its exact nodes, and the named values (`fnAt`). The
 * other pieces of a line are the statement's own expressions.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, next, order, pick, playOn } from './playKit';

const ID = '3s-se-nombre-derive-ex1';
const entry = CATALOG.find(e => e.id === ID)!;
const INF = '∞';
const TO = '→';
const IFF = '⇔';

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const val = (id: string): string => fractionToPlain(loaded().values.get(id)!);
const m = (q: string): string => `m${q}`;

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
  const n = graphOf(ctxFor(ID, q), `${m(q)}.${card}`).nodes.find(
    x => x.id === id,
  );
  if (!n) {
    throw new Error(`${q}: no node ${id}`);
  }
  return n;
}

/** The limit engine's value of a question's limit, as he writes it. */
function limitValue(q: string): string {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? `+${INF}` : v === '-inf' ? `-${INF}` : v;
}
/** The rewritten form the limit node's builder checked (its first goal). */
const goalOf = (q: string): string =>
  nodeOf(q, 'c_rewrite', 'limit_form').limit!.goals[0]!;
function limOf(q: string): string {
  const s = nodeOf(q, 'c_limit', 'limit').limit!;
  const side = s.side === 'right' ? '⁺' : s.side === 'left' ? '⁻' : '';
  return `lim(x${TO}${String(s.point)}${side})`;
}
/** A tangent question's slope, value and target, from its exact nodes. */
function tangent(q: string) {
  return {
    slope: fractionToPlain(nodeOf(q, 'c_slope', 'slope').value!),
    value: fractionToPlain(nodeOf(q, 'c_value', 'value').value!),
    target: nodeOf(q, 'c_line', 'line').expr!.goals[0]!,
  };
}
/** A limit question in two lines: the rewritten form, then the value. */
function limitLines(q: string, body: string): StudentAct[] {
  const L = limOf(q);
  const g = goalOf(q);
  return [line(`${L}${body}=${L}(${g})`), line(`${L}(${g})=${limitValue(q)}`)];
}

const STEPS: Record<string, () => StudentAct[]> = {
  nd1Q1a: () => [...limitLines('nd1Q1a', '(f(x)-f(0))/x'), pick('k_der')],
  nd1Q1b: () => {
    const t = tangent('nd1Q1b');
    return [
      line(`3/(0+1)^2=${t.slope}`),
      line(`(2*0-1)/(0+1)=${t.value}`),
      line(`${t.slope}(x-0)+(${t.value})=${t.target}`),
    ];
  },
  nd1Q1c1: () => [
    pick('k_common'),
    line(
      `(2x-1)/(x+1)=((-1+3x)(1+x)-3x^2)/(1+x)=${
        nodeOf('nd1Q1c1', 'c_rewrite', 'rewrite_line').expr!.goals[0]!
      }`,
    ),
    pick('k_ok'),
  ],
  nd1Q1c2: () => {
    const g = nodeOf('nd1Q1c2', 'c_rewrite', 'relation_rewrite').expr!
      .goals[0]!;
    return [
      line(`-1+3x-(2x-1)/(x+1)=((-1+3x)(x+1)-(2x-1))/(x+1)=${g}`),
      line(`${g}<3x^2`),
      pick('k_ok'),
    ];
  },
  nd1Q1d1: () => [
    pick('k_quot'),
    line(nodeOf('nd1Q1d1', 'c_inner', 'inner_d').expr!.ref),
    line(
      `(2(x+1)-(2x-1)*1)/(x+1)^2=${
        nodeOf('nd1Q1d1', 'c_derive', 'deriv').expr!.ref
      }`,
    ),
  ],
  nd1Q1d2: () => [
    pick('k_slope'),
    line(`3/(x+1)^2=3${IFF}(x+1)^2=1${IFF}x(x+2)=0`),
    pick('k_ok'),
  ],
  nd1Q1d3: () => {
    const t = tangent('nd1Q1d3');
    return [
      line(`3/(-2+1)^2=${t.slope}`),
      pick('k_par'),
      line(`(2*(-2)-1)/(-2+1)=${t.value}`),
      line(`${t.slope}(x+2)+${t.value}=${t.target}`),
    ];
  },
  nd1Q2a: () => [...limitLines('nd1Q2a', '(g(x)-g(1))/(x-1)'), pick('k_der')],
  nd1Q2b: () => {
    const t = tangent('nd1Q2b');
    return [
      line(`1/(2*sqrt(1+3))=${t.slope}`),
      line(`sqrt(1+3)=${t.value}`),
      line(`(${t.slope})(x-1)+${t.value}=${t.target}`),
      pick('k_ok'),
    ];
  },
  nd1Q2c: () => [
    ...limitLines('nd1Q2c', '(g(x)-g(-3))/(x+3)'),
    pick('k_vert'),
  ],
  nd1Q3a: () => [
    ...limitLines('nd1Q3a', '(sqrt(x+7)-3)/(x-2)'),
    pick('k_up2'),
  ],
  nd1Q3b: () => [...limitLines('nd1Q3b', '((2x+1)^4-1)/x'), pick('k_vp0')],
  nd1Q4a: () => [
    pick('k_direct'),
    line(`${limOf('nd1Q4a')}φ(x)=${limitValue('nd1Q4a')}`),
    pick('k_cont'),
  ],
  nd1Q4b1: () => [
    ...limitLines('nd1Q4b1', '(φ(x)-φ(-2))/(x+2)'),
    pick('k_ok'),
  ],
  nd1Q4b2: () => [
    ...limitLines('nd1Q4b2', '(φ(x)-φ(-2))/(x+2)'),
    pick('k_ok'),
  ],
  nd1Q4c: () => {
    const t = tangent('nd1Q4c');
    return [
      line(`2*(-2)+1=${t.slope}`),
      line(`(-2-1)*(-2+2)=${t.value}`),
      line(`${t.slope}(x+2)+${t.value}=${t.target}`),
      pick('k_ok'),
    ];
  },
};

const L = (p: string) => `lim(x${TO}${p})`;
/** The two similar questions, solved alone (their own numbers, checked by their graphs). */
const SIMILAR: Record<string, [string[], string[]]> = {
  nd1Q1a: [
    [`${L('0')}(g(x)-g(0))/x=${L('0')}5/(2(x+2))=5/4`],
    [`${L('2')}(h(x)-h(2))/(x-2)=${L('2')}(x-1)=1`],
  ],
  nd1Q1b: [
    ['5/(0+2)^2=5/4', '(3*0+1)/(0+2)=1/2', '(5/4)(x-0)+1/2=5x/4+1/2'],
    ['2*2-3=1', '2^2-3*2=-2', '1(x-2)-2=x-4'],
  ],
  nd1Q1c1: [
    ['(x+2)/(x+1)=((2-x)(1+x)+x^2)/(1+x)=2-x+x^2/(1+x)'],
    ['1/(1-x)=((1+x)(1-x)+x^2)/(1-x)=1+x+x^2/(1-x)'],
  ],
  nd1Q1c2: [
    ['(x+2)/(x+1)-(2-x)=x^2/(1+x)', 'x^2/(1+x)<x^2'],
    ['1/(1+x)-(1-x)=x^2/(1+x)', 'x^2/(1+x)<x^2'],
  ],
  nd1Q1d1: [
    ['1', '(3(x+2)-(3x+1)*1)/(x+2)^2=5/(x+2)^2'],
    ['2', '((2x-1)-(x+3)*2)/(2x-1)^2=-7/(2x-1)^2'],
  ],
  nd1Q1d2: [
    [`5/(x+2)^2=5${IFF}(x+2)^2=1${IFF}(x+1)(x+3)=0`],
    [`2/(x-1)^2=8${IFF}(x-1)^2=1/4${IFF}(2x-1)(2x-3)=0`],
  ],
  nd1Q1d3: [
    ['5/(-3+2)^2=5', '(3*(-3)+1)/(-3+2)=8', '5(x+3)+8=5x+23'],
    ['-2/(2-1)^2=-2', '2/(2-1)=2', '-2(x-2)+2=-2x+6'],
  ],
  nd1Q2a: [
    [`${L('4')}(h(x)-h(4))/(x-4)=${L('4')}1/(sqrt(x+5)+3)=1/6`],
    [`${L('4')}(u(x)-u(4))/(x-4)=${L('4')}2/(sqrt(2x+1)+3)=1/3`],
  ],
  nd1Q2b: [
    ['1/(2*sqrt(4+5))=1/6', 'sqrt(4+5)=3', '(1/6)(x-4)+3=x/6+7/3'],
    ['1/(2*sqrt(25))=1/10', 'sqrt(25)=5', '(1/10)(x-25)+5=x/10+5/2'],
  ],
  nd1Q2c: [
    [`${L('2⁺')}(h(x)-h(2))/(x-2)=${L('2⁺')}1/sqrt(x-2)=+${INF}`],
    [`${L('5⁻')}(u(x)-u(5))/(x-5)=${L('5⁻')}(-1/sqrt(5-x))=-${INF}`],
  ],
  nd1Q3a: [
    [`${L('3')}(sqrt(x+1)-2)/(x-3)=${L('3')}1/(sqrt(x+1)+2)=1/4`],
    [`${L('2')}(sqrt(4x+1)-3)/(x-2)=${L('2')}4/(sqrt(4x+1)+3)=2/3`],
  ],
  nd1Q3b: [
    [`${L('0')}((3x+1)^2-1)/x=${L('0')}(9x+6)=6`],
    [`${L('0')}((x+1)^3-1)/x=${L('0')}(x^2+3x+3)=3`],
  ],
  nd1Q4a: [[`${L('1')}g(x)=0`], [`${L('-1')}h(x)=0`]],
  nd1Q4b1: [
    [`${L('1⁺')}(g(x)-g(1))/(x-1)=${L('1⁺')}(x+3)=4`],
    [`${L('-1⁺')}(h(x)-h(-1))/(x+1)=${L('-1⁺')}x=-1`],
  ],
  nd1Q4b2: [
    [`${L('1⁻')}(g(x)-g(1))/(x-1)=${L('1⁻')}(-(x+3))=-4`],
    [`${L('-1⁻')}(h(x)-h(-1))/(x+1)=${L('-1⁻')}(-x)=1`],
  ],
  nd1Q4c: [
    ['2*1+2=4', '(1+3)*(1-1)=0', '4(x-1)+0=4x-4'],
    ['2*(-1)+1=-1', '(-1)*(-1+1)=0', '-1(x+1)+0=-x-1'],
  ],
};

/** The board's reason for each right act: a line is credited, a pick is right. */
const reasonsOf = (acts: StudentAct[]): string[] =>
  acts.map(a => (a.kind === 'line' ? 'credit' : 'pick_ok'));

function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${m(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}
const similarActs = (q: string): StudentAct[] => {
  const s = SIMILAR[q]!;
  return [...s[0].map(line), next, ...s[1].map(line), next];
};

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
  it('loads, with its warm-up, every question in the paper order', () => {
    expect(entry.result.ok).toBe(true);
    expect(loaded().exercise.parts.map(p => p.id)).toEqual(QUESTIONS);
    expect(loaded().exercise.warmup?.start.length).toBeGreaterThanOrEqual(3);
    expect(loaded().exercise.reviewed).toBe(false);
  });

  it.each(QUESTIONS)(
    '%s: the trip, every step, the recipe and the similar questions',
    q => {
      const ctx = ctxFor(ID, q);
      const steps = STEPS[q]!();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...reasonsOf(steps)]);
      expect(toRecipe.at).toBe(`${m(q)}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const all = playOn(ID, q, [
        ...steps,
        recipeAct(ctx, q),
        ...similarActs(q),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );
});

describe(`${ID}: the numbers come from the engine`, () => {
  it('the named values and the tangent nodes agree', () => {
    expect(nodeOf('nd1Q1b', 'c_slope', 'slope').value).toEqual(
      loaded().values.get('fp0'),
    );
    expect(nodeOf('nd1Q1b', 'c_value', 'value').value).toEqual(
      loaded().values.get('f0'),
    );
    expect(nodeOf('nd1Q1d3', 'c_slope', 'slope').value).toEqual(
      loaded().values.get('fpm2'),
    );
    expect(nodeOf('nd1Q1d3', 'c_value', 'value').value).toEqual(
      loaded().values.get('fm2'),
    );
    expect([val('approx'), val('sq402'), val('sq396'), val('phim2')]).toEqual([
      '-97/100',
      '401/200',
      '199/100',
      '0',
    ]);
  });

  it("the limits are the limit engine's", () => {
    expect(
      [
        'nd1Q1a',
        'nd1Q2a',
        'nd1Q2c',
        'nd1Q3a',
        'nd1Q3b',
        'nd1Q4a',
        'nd1Q4b1',
        'nd1Q4b2',
      ].map(limitValue),
    ).toEqual(['3', '1/4', `+${INF}`, '1/6', '8', '0', '-3', '3']);
    expect(nodeOf('nd1Q4a', 'c_limit', 'limit').limit!.needsWork).toBe(false);
    expect(nodeOf('nd1Q3b', 'c_limit', 'limit').limit!.needsWork).toBe(true);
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

  it('the value for the nombre dérivé, the inner factor forgotten', () => {
    expect(slipAt('nd1Q1a', 1, `${L('0')}(${goalOf('nd1Q1a')})=-1`)).toEqual(
      named('value_for_derivative'),
    );
    expect(slipAt('nd1Q3b', 1, `${L('0')}(${goalOf('nd1Q3b')})=4`)).toEqual(
      named('chain_factor_dropped'),
    );
  });

  it('the tangent with −f(a), the quotient rule with +, the denominator not squared, the other side', () => {
    expect(slipAt('nd1Q1b', 2, '3(x-0)-(-1)=3x+1')).toEqual(
      named('tangent_sign'),
    );
    expect(slipAt('nd1Q1d1', 2, '(4x+1)/(x+1)^2')).toEqual(
      named('quotient_sign'),
    );
    expect(slipAt('nd1Q1d1', 2, '3/(x+1)')).toEqual(named('den_not_squared'));
    expect(slipAt('nd1Q4c', 2, '3(x+2)+0=3x+6')).toEqual(
      named('tangent_side_swapped'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'nd1Q4b2', [
      ...STEPS.nd1Q4b2!().slice(0, 2),
      pick('k_der'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mnd1Q4b2.recipe');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['nd1Q1a', 0],
    ['nd1Q1c1', 1],
    ['nd1Q1d2', 1],
    ['nd1Q2b', 3],
    ['nd1Q4a', 0],
    ['nd1Q4c', 2],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...STEPS[q]!().slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
