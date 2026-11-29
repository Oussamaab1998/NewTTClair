/**
 * 3s-se-etude-fonctions-ex1 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, picture, recipe, the two similar questions), the plan's
 * typical wrong lines named at once, and every node named in the
 * exercise's words.
 *
 * Every expected value comes from the engine: a limit's value and its
 * rewritten form from the question's own graph (checked by the limit engine
 * when the graph is built), f(1), f(0), f(−2) and f′ at 0 and −2 from the
 * exercise's named values (`fnAt`) and the graphs' exact nodes. The other
 * pieces of a line are the statement's own expressions (f, its form
 * x + 1 + 4/(x + 1), the printed f′).
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Fraction } from '../../engine/rational';
import type { Graph, GraphNode } from '../../method/graph';
import { roadView } from '../tour/tour';
import { ctxFor, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '3s-se-etude-fonctions-ex1';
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

/** A named engine value of the exercise, as he writes it. */
const val = (id: string): string => fractionToPlain(loaded().values.get(id)!);
const w = (f: Fraction): string => fractionToPlain(f);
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

/** The limit engine's value of a limit node, as he writes it. */
function limitValue(q: string): string {
  const v = nodeOf(q, 'c_limit', 'limit').limit!.value;
  return v === '+inf' ? `+${INF}` : v === '-inf' ? `-${INF}` : v;
}
/** lim(x→a) as he writes it, for the question's point. */
function limOf(q: string): string {
  const s = nodeOf(q, 'c_limit', 'limit').limit!;
  const at =
    s.point === '+inf'
      ? `+${INF}`
      : s.point === '-inf'
      ? `-${INF}`
      : `${String(s.point)}${
          s.side === 'right' ? '⁺' : s.side === 'left' ? '⁻' : ''
        }`;
  return `lim(x${TO}${at})`;
}
const goalOf = (q: string): string =>
  nodeOf(q, 'c_rewrite', 'limit_form').limit!.goals[0]!;

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

const lim2a = (q: string): StudentAct[] => {
  const L = limOf(q);
  return [line(`${L}f(x)=${L}(${goalOf(q)})`), line(limitValue(q)), pick('k_go')];
};
const pole = (q: string): StudentAct[] => [
  pick('k_side'),
  line(`${limOf(q)}f(x)=${limitValue(q)}`),
  pick('k_go'),
];
const asym = (q: string, k: string): StudentAct[] => {
  const L = limOf(q);
  return [line(`${L}(f(x)-(x+1))=${L}(${goalOf(q)})`), line(limitValue(q)), pick(k)];
};
function tangent(q: string, a: string, slopeLine: string, valueLine: string): StudentAct[] {
  const slope = w(nodeOf(q, 'c_slope', 'slope').value);
  const value = w(nodeOf(q, 'c_value', 'value').value);
  const target = nodeOf(q, 'c_line', 'line').expr!.goals[0]!;
  const lineAct = line(`${slope}(x-${a})+${value}=${target}`);
  return q === 'ef1Q5b1'
    ? [line(`${slopeLine}=${slope}`), pick('k_par'), line(`${valueLine}=${value}`), lineAct]
    : [line(`${slopeLine}=${slope}`), line(`${valueLine}=${value}`), lineAct, pick('k_sym')];
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  ef1Q1a: () => [pick('k_den'), line(`x+1=0${IFF}x=-1`), pick('k_D')],
  ef1Q1b: () => [
    pick('k_ident'),
    line(`f(x)=((x+1)^2+4)/(x+1)=${nodeOf('ef1Q1b', 'c_rewrite', 'rewrite_line').expr!.goals[0]!}`),
    pick('k_abc'),
  ],
  ef1Q2a1: () => lim2a('ef1Q2a1'),
  ef1Q2a2: () => lim2a('ef1Q2a2'),
  ef1Q2a3: () => pole('ef1Q2a3'),
  ef1Q2a4: () => pole('ef1Q2a4'),
  ef1Q2b1: () => asym('ef1Q2b1', 'k_both'),
  ef1Q2b2: () => asym('ef1Q2b2', 'k_obl'),
  ef1Q2c1: () => [line('x+1+4/(x+1)-(x+1)=4/(x+1)'), line('4/(x+1)>0'), pick('k_good')],
  ef1Q2c2: () => [line('x+1+4/(x+1)-(x+1)=4/(x+1)'), line('4/(x+1)<0'), pick('k_good')],
  ef1Q3a: () => {
    const d = nodeOf('ef1Q3a', 'c_derive', 'deriv').expr!;
    return [
      pick('k_quot'),
      line(nodeOf('ef1Q3a', 'c_inner', 'inner_d').expr!.ref),
      line(`((2x+2)(x+1)-(x^2+2x+5)*1)/(x+1)^2=(x^2+2x-3)/(x+1)^2=${d.ref}`),
    ];
  },
  ef1Q3b: () => [
    pick('k_sign'),
    line(`1+1+4/2=${val('f1')}`),
    pick('k_four'),
    pick('k_table'),
  ],
  ef1Q4: () => [
    pick('k_rule'),
    line('(-2-x)+1+4/((-2-x)+1)=-(x+1)-4/(x+1)'),
    pick('k_center'),
  ],
  ef1Q5a: () => {
    const e = nodeOf('ef1Q5a', 'c_solve', 'equiv').relation!;
    if (e.kind !== 'equiv') {
      throw new Error('not a chain of equivalences');
    }
    return [
      pick('k_slope'),
      line(`${e.start}${IFF}(x-1)(x+3)=-3(x+1)^2${IFF}${e.goals[0]!}${IFF}${e.goals[1]!}`),
      pick('k_AB'),
    ];
  },
  ef1Q5b1: () => tangent('ef1Q5b1', '0', '(0-1)(0+3)/(0+1)^2', '0+1+4/(0+1)'),
  ef1Q5b2: () => tangent('ef1Q5b2', '(-2)', '(-2-1)(-2+3)/(-2+1)^2', '-2+1+4/(-2+1)'),
  ef1Q6: () => [pick('k_two'), pick('k_I'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  ef1Q1a: ['pick_ok', 'credit', 'pick_ok'],
  ef1Q1b: ['pick_ok', 'credit', 'pick_ok'],
  ef1Q2a1: ['credit', 'credit', 'pick_ok'],
  ef1Q2a2: ['credit', 'credit', 'pick_ok'],
  ef1Q2a3: ['pick_ok', 'credit', 'pick_ok'],
  ef1Q2a4: ['pick_ok', 'credit', 'pick_ok'],
  ef1Q2b1: ['credit', 'credit', 'pick_ok'],
  ef1Q2b2: ['credit', 'credit', 'pick_ok'],
  ef1Q2c1: ['credit', 'credit', 'pick_ok'],
  ef1Q2c2: ['credit', 'credit', 'pick_ok'],
  ef1Q3a: ['pick_ok', 'credit', 'credit'],
  ef1Q3b: ['pick_ok', 'credit', 'pick_ok', 'pick_ok'],
  ef1Q4: ['pick_ok', 'credit', 'pick_ok'],
  ef1Q5a: ['pick_ok', 'credit', 'pick_ok'],
  ef1Q5b1: ['credit', 'pick_ok', 'credit', 'credit'],
  ef1Q5b2: ['credit', 'credit', 'credit', 'pick_ok'],
  ef1Q6: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/** Each similar question solved alone: same structure, then the twist. */
const SIMILAR: Record<string, [string[], string[]] | null> = {
  ef1Q1a: [[`x-2=0${IFF}x=2`], [`3x+6=0${IFF}x=-2`]],
  ef1Q1b: [
    ['g(x)=((x+2)^2+3)/(x+2)=x+2+3/(x+2)'],
    ['h(x)=((2x+1)(x-1)-3)/(x-1)=2x+1-3/(x-1)'],
  ],
  ef1Q2a1: [
    [`lim(x${TO}-${INF})g(x)=lim(x${TO}-${INF})(x+2+3/(x+2))=-${INF}`],
    [`lim(x${TO}-${INF})u(x)=lim(x${TO}-${INF})(-x+1+2/(x-2))=+${INF}`],
  ],
  ef1Q2a2: [
    [`lim(x${TO}+${INF})g(x)=lim(x${TO}+${INF})(x+2+3/(x+2))=+${INF}`],
    [`lim(x${TO}+${INF})u(x)=lim(x${TO}+${INF})(-x+1+2/(x-2))=-${INF}`],
  ],
  ef1Q2a3: [[`lim(x${TO}-2⁻)g(x)=-${INF}`], [`lim(x${TO}1⁺)h(x)=-${INF}`]],
  ef1Q2a4: [[`lim(x${TO}-2⁺)g(x)=+${INF}`], [`lim(x${TO}1⁻)h(x)=+${INF}`]],
  ef1Q2b1: [
    [`lim(x${TO}+${INF})(g(x)-(x+2))=lim(x${TO}+${INF})(3/(x+2))=0`],
    [`lim(x${TO}+${INF})(h(x)-(2x+1))=lim(x${TO}+${INF})(-3/(x-1))=0`],
  ],
  ef1Q2b2: [
    [`lim(x${TO}-${INF})(g(x)-(x+2))=lim(x${TO}-${INF})(3/(x+2))=0`],
    [`lim(x${TO}-${INF})(h(x)-(2x+1))=lim(x${TO}-${INF})(-3/(x-1))=0`],
  ],
  ef1Q2c1: [
    ['x+2+3/(x+2)-(x+2)=3/(x+2)', '3/(x+2)>0'],
    ['2x+1-3/(x-1)-(2x+1)=-3/(x-1)', '-3/(x-1)<0'],
  ],
  ef1Q2c2: [
    ['x+2+3/(x+2)-(x+2)=3/(x+2)', '3/(x+2)<0'],
    ['2x+1-3/(x-1)-(2x+1)=-3/(x-1)', '-3/(x-1)>0'],
  ],
  ef1Q3a: [
    ['1', '((2x+4)(x+2)-(x^2+4x+7))/(x+2)^2=(x^2+4x+1)/(x+2)^2'],
    ['1', '((4x-1)(x-1)-(2x^2-x-4))/(x-1)^2=(2x^2-4x+5)/(x-1)^2'],
  ],
  ef1Q3b: null,
  ef1Q4: [
    ['(-4-x)+2+3/((-4-x)+2)=-(x+2)-3/(x+2)'],
    ['2(2-x)+1-3/((2-x)-1)=6-(2x+1-3/(x-1))'],
  ],
  ef1Q5a: [
    [`(x^2+4x+1)/(x+2)^2=-2${IFF}x^2+4x+1=-2(x+2)^2${IFF}x^2+4x+3=0`],
    [`(2x^2-4x+5)/(x-1)^2=5${IFF}2x^2-4x+5=5(x-1)^2${IFF}x^2-2x=0`],
  ],
  ef1Q5b1: [
    ['(1-4+1)/(-1+2)^2=-2', '(1-4+7)/(-1+2)=4', '-2(x+1)+4=-2x+2'],
    ['(0-0+5)/(0-1)^2=5', '(0-0-4)/(0-1)=4', '5(x-0)+4=5x+4'],
  ],
  ef1Q5b2: [
    ['(9-12+1)/(-3+2)^2=-2', '(9-12+7)/(-3+2)=-4', '-2(x+3)-4=-2x-10'],
    ['(8-8+5)/(2-1)^2=5', '(8-2-4)/(2-1)=2', '5(x-2)+2=5x-8'],
  ],
  ef1Q6: null,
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
      const all = playOn(ID, q, [...steps, recipeAct(ctx, q), ...similarActs(q)]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(sims.length);
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        SIMILAR[q] ? SIMILAR[q]![0].length + SIMILAR[q]![1].length : 0,
      );
      expect(all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r))).toEqual([]);
    },
  );

  it('every node of every graph of the exercise is named in its words', () => {
    const unnamed: string[] = [];
    const raw = entry.raw as {
      parts: {
        id: string;
        groups: { steps: { kind: string; graph?: { names?: object } }[] }[];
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
  it('f(1), f(0), f(−2), f′(0), f′(−2): the named values and the graphs agree', () => {
    expect(nodeOf('ef1Q3b', 'c_top', 'top').value).toEqual(loaded().values.get('f1'));
    expect(nodeOf('ef1Q5b1', 'c_value', 'value').value).toEqual(loaded().values.get('f0'));
    expect(nodeOf('ef1Q5b2', 'c_value', 'value').value).toEqual(loaded().values.get('fm2'));
    expect(nodeOf('ef1Q5b1', 'c_slope', 'slope').value).toEqual(loaded().values.get('fp0'));
    expect(nodeOf('ef1Q5b2', 'c_slope', 'slope').value).toEqual(loaded().values.get('fpm2'));
  });

  it("the limits are the limit engine's (checked when each graph is built)", () => {
    expect(
      ['ef1Q2a1', 'ef1Q2a2', 'ef1Q2a3', 'ef1Q2a4', 'ef1Q2b1', 'ef1Q2b2'].map(limitValue),
    ).toEqual([`-${INF}`, `+${INF}`, `-${INF}`, `+${INF}`, '0', '0']);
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

  it('2.a: ∞/∞ read as 1, the sign at −∞, the side at −1', () => {
    const L = limOf('ef1Q2a1');
    expect(slipAt('ef1Q2a1', 0, `${L}f(x)=1`)).toEqual(named('fi_as_one'));
    expect(slipAt('ef1Q2a1', 1, `+${INF}`)).toEqual(named('dominant_sign'));
    expect(slipAt('ef1Q2a3', 1, `${limOf('ef1Q2a3')}f(x)=+${INF}`)).toEqual(named('pole_side'));
  });

  it('3.a: the denominator not squared, the quotient rule upside down', () => {
    expect(slipAt('ef1Q3a', 2, '(x^2+2x-3)/(x+1)')).toEqual(named('den_not_squared'));
    expect(slipAt('ef1Q3a', 2, '(-x^2-2x+3)/(x+1)^2')).toEqual(named('quotient_sign'));
  });

  it('5.b: the sign in y = f′(a)(x − a) + f(a)', () => {
    expect(slipAt('ef1Q5b1', 3, '-3x-5')).toEqual(named('tangent_sign'));
  });
});
