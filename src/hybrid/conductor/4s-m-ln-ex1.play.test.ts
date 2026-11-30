/**
 * 4s-m-ln-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, pictures,
 * recipe, the two similar questions), the plan's typical wrong lines named
 * at once (docs/exercises/BAC-M-LN-EX1.md, «Known wrong values»),
 * «ما نعرفش» to the third level, and every node named in the exercise's
 * words.
 *
 * Every expected value comes from the engine: a limit's value and its
 * rewritten form from the question's own graph (`LimitSpec`, checked by the
 * limit engine when the graph is built), f(1) and f′(1) from the tangent's
 * exact nodes and the exercise's named values (`fnAt`), φ(1) from the top
 * node, the encadrement's bounds from the graph (`printed`, checked against
 * α by the sign of f). The other pieces of a line are the statement's own
 * expressions (φ, f, the asked inequality), read from the graph arguments.
 *
 * Helpers: src/hybrid/conductor/playKit.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { fractionToPlain } from '../../engine/format';
import type { Fraction } from '../../engine/rational';
import type { Graph, GraphNode } from '../../method/graph';
import type { ProofAct } from '../../proof/state';
import { roadView } from '../tour/tour';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';
import type { QuestionCtx } from './conductor';

const ID = '4s-m-ln-ex1';
const entry = CATALOG.find(e => e.id === ID)!;
const INF = '∞';
const TO = '→';
const ALPHA = 'α';
const LE = '≤';
const GE = '≥';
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
/** An act on the proof chain of a frame (C1). */
const proof = (act: ProofAct): StudentAct => ({ kind: 'proof', act });
/** ln B.3's proof, right: each step's sentence then its reasons (s4 is his signs line). */
const B3_PROOF: StudentAct[] = [
  proof({ t: 'claim_pick', step: 's1', card: 's1_ok' }),
  proof({ t: 'reasons', step: 's1', refs: ['an.continuite-usuelles'] }),
  proof({ t: 'claim_pick', step: 's2', card: 's2_ok' }),
  proof({ t: 'reasons', step: 's2', refs: ['q:B.2.b'] }),
  proof({ t: 'claim_pick', step: 's3', card: 's3_ok' }),
  proof({
    t: 'reasons',
    step: 's3',
    refs: ['step:s1', 'step:s2', 'an.bijection', 'q:B.1'],
  }),
  proof({
    t: 'reasons',
    step: 's5',
    refs: ['step:s4', 'step:s2', 'an.monotone-ordre'],
  }),
];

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

/** The limit engine's value of a limit node, as he writes it (−∞, +∞, 0). */
function limitValue(q: string, card: string): string {
  const v = nodeOf(q, card, 'limit').limit!.value;
  return v === '+inf' ? `+${INF}` : v === '-inf' ? `-${INF}` : v;
}
/** The rewritten form a limit node's builder checked (its first goal). */
const goalOf = (q: string, card = 'c_rewrite'): string =>
  nodeOf(q, card, 'limit_form').limit!.goals[0]!;
/** lim(x→a) as he writes it, for the question's point. */
function limOf(q: string, card: string): string {
  const s = nodeOf(q, card, 'limit').limit!;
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
const PHI = (): string =>
  (nodeOf('ln1A1a2', 'c_rewrite', 'limit_form').limit!.names ?? {})['φ']!;
const F = (): string => nodeOf('ln1B1a', 'c_limit', 'limit').limit!.names!.f!;

/** He has explored the picture. */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<string, () => StudentAct[]> = {
  ln1A1a1: () => [
    pick('k_none'),
    line(
      `${limOf('ln1A1a1', 'c_limit')}(${PHI()})=${limitValue(
        'ln1A1a1',
        'c_limit',
      )}`,
    ),
    pick('k_vertical'),
  ],
  ln1A1a2: () => {
    const L = limOf('ln1A1a2', 'c_limit');
    return [
      line(`${L}(${PHI()})=${L}${goalOf('ln1A1a2')}`),
      line(limitValue('ln1A1a2', 'c_limit')),
      pick('k_down'),
      SEEN,
    ];
  },
  ln1A1b: () => {
    const L = limOf('ln1A1b', 'c_limit');
    const g = goalOf('ln1A1b');
    return [
      line(`${L}(${PHI()})/(x-1)=${L}(${g})`),
      line(`${L}(${g})=1-1=${limitValue('ln1A1b', 'c_limit')}`),
      pick('k_tangent'),
    ];
  },
  ln1A1c1: () => {
    const d = nodeOf('ln1A1c1', 'c_derive', 'deriv').expr!;
    return [
      pick('k_sum'),
      line(nodeOf('ln1A1c1', 'c_inner', 'inner_d').expr!.ref),
      line(`1/x-1=${d.goals[0]!}`),
    ];
  },
  ln1A1c2: () => [
    pick('k_sign'),
    line(`ln(1)-1+1=${w(nodeOf('ln1A1c2', 'c_top', 'top').value)}`),
    pick('k_both'),
    pick('k_table'),
    SEEN,
  ],
  ln1A1d: () => {
    const c = nodeOf('ln1A1d', 'c_compare', 'relation').relation!;
    if (c.kind !== 'claim') {
      throw new Error('not a claim');
    }
    return [
      pick('k_max'),
      line(`${PHI()}${LE}${val('phi1')}`),
      line(`${c.lhs}${c.rel}${c.rhs}`),
      pick('k_equal'),
    ];
  },
  ln1A2: () => {
    const c = nodeOf('ln1A2', 'c_compare', 'relation').relation!;
    if (c.kind !== 'claim') {
      throw new Error('not a claim');
    }
    return [
      pick('k_flip'),
      line(`${c.lhs}${GE}x^2-x+1=(x-1/2)^2+3/4${c.rel}${c.rhs}`),
      pick('k_pos'),
    ];
  },
  ln1B1a: () => [
    pick('k_prod'),
    line(
      `${limOf('ln1B1a', 'c_limit')}(${F()})=${limitValue(
        'ln1B1a',
        'c_limit',
      )}`,
    ),
    pick('k_vertical'),
  ],
  ln1B1b1: () => {
    const L = limOf('ln1B1b1', 'c_limit');
    return [
      line(`${L}f(x)=${L}(${goalOf('ln1B1b1')})`),
      line(limitValue('ln1B1b1', 'c_limit')),
      pick('k_up'),
    ];
  },
  ln1B1b2: () => {
    const L = limOf('ln1B1b2', 'c_limit');
    return [
      line(`${L}(f(x)-(x-1))=${L}(${goalOf('ln1B1b2')})`),
      line(limitValue('ln1B1b2', 'c_limit')),
      pick('k_oblique'),
    ];
  },
  ln1B1c: () => {
    const e = nodeOf('ln1B1c', 'c_solve', 'equiv').relation!;
    if (e.kind !== 'equiv') {
      throw new Error('not a chain of equivalences');
    }
    return [
      pick('k_num'),
      line(`${e.start}${IFF}1+ln(x)>0${IFF}ln(x)>-1${IFF}${e.goals[0]!}`),
      pick('k_pos'),
    ];
  },
  ln1B2a: () => {
    const d = nodeOf('ln1B2a', 'c_derive', 'deriv').expr!;
    return [
      pick('k_quot'),
      line(nodeOf('ln1B2a', 'c_inner', 'inner_d').expr!.ref),
      line(`1+((1/x)*x-(1+ln(x)))/x^2=1-ln(x)/x^2=${d.ref}`),
    ];
  },
  ln1B2b: () => [pick('k_pos'), pick('k_ends'), pick('k_up')],
  ln1B3: () => {
    const s = nodeOf('ln1B3', 'c_signs', 'signs').relation!;
    if (s.kind !== 'signs' || !s.bounds) {
      throw new Error('no printed bounds');
    }
    const [lo, hi] = s.bounds;
    return [
      line(`f(${lo})<0`),
      line(`f(${hi})>0`),
      line(`${lo}<${ALPHA}<${hi}`),
      ...B3_PROOF,
    ];
  },
  ln1B4a: () => {
    const slope = w(nodeOf('ln1B4a', 'c_slope', 'slope').value);
    const value = w(nodeOf('ln1B4a', 'c_value', 'value').value);
    const target = nodeOf('ln1B4a', 'c_line', 'line').expr!.goals[0]!;
    return [
      line(`(1^2-ln(1))/1^2=${slope}`),
      pick('k_par'),
      line(`1-1+(1+ln(1))/1=${value}`),
      line(`${slope}(x-1)+${value}=${target}`),
    ];
  },
  ln1B4b: () => {
    const goal = nodeOf('ln1B4b', 'c_rewrite', 'relation_rewrite').expr!
      .goals[0]!;
    return [
      line(`${F()}-x=-1+(1+ln(x))/x=(-x+1+ln(x))/x=${goal}`),
      line(`${goal}${LE}0`),
      pick('k_below'),
    ];
  },
  ln1B5: () => [pick('k_two'), pick('k_pos'), pick('k_curve'), SEEN],
};

/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<string, string[]> = {
  ln1A1a1: ['pick_ok', 'credit', 'pick_ok'],
  ln1A1a2: ['credit', 'credit', 'pick_ok', 'component_result'],
  ln1A1b: ['credit', 'credit', 'pick_ok'],
  ln1A1c1: ['pick_ok', 'credit', 'credit'],
  ln1A1c2: ['pick_ok', 'credit', 'pick_ok', 'pick_ok', 'component_result'],
  ln1A1d: ['pick_ok', 'line_note', 'credit', 'pick_ok'],
  ln1A2: ['pick_ok', 'credit', 'pick_ok'],
  ln1B1a: ['pick_ok', 'credit', 'pick_ok'],
  ln1B1b1: ['credit', 'credit', 'pick_ok'],
  ln1B1b2: ['credit', 'credit', 'pick_ok'],
  ln1B1c: ['pick_ok', 'credit', 'pick_ok'],
  ln1B2a: ['pick_ok', 'credit', 'credit'],
  ln1B2b: ['pick_ok', 'pick_ok', 'pick_ok'],
  ln1B3: [
    'line_note',
    'credit',
    'credit',
    ...Array<'proof_ok'>(6).fill('proof_ok'),
    'proof_done',
  ],
  ln1B4a: ['credit', 'pick_ok', 'credit', 'credit'],
  ln1B4b: ['credit', 'credit', 'pick_ok'],
  ln1B5: ['pick_ok', 'pick_ok', 'pick_ok', 'component_result'],
};

/** Each similar question solved alone: same structure, then the twist. */
const SIMILAR: Record<string, [string[], string[]] | null> = {
  ln1A1a1: [
    [`lim(x${TO}0⁺)(ln(x)+x^2-3)=-${INF}`],
    [`lim(x${TO}0⁺)(2-ln(x))=+${INF}`],
  ],
  ln1A1a2: [
    [`lim(x${TO}+${INF})(ln(x)-2x)=lim(x${TO}+${INF})x(ln(x)/x-2)=-${INF}`],
    [`lim(x${TO}+${INF})(x-ln(x))=lim(x${TO}+${INF})x(1-ln(x)/x)=+${INF}`],
  ],
  ln1A1b: [
    [`lim(x${TO}1)(ln(x)+x-1)/(x-1)=lim(x${TO}1)(ln(x)/(x-1)+1)=1+1=2`],
    [`lim(x${TO}1)(ln(x)-2x+2)/(x-1)=lim(x${TO}1)(ln(x)/(x-1)-2)=1-2=-1`],
  ],
  ln1A1c1: [
    ['1/x', '1/x-2=(1-2x)/x'],
    ['1/x', '2/x-1=(2-x)/x'],
  ],
  ln1A1c2: [['ln(1)-1+2=1'], ['2*1-2ln(1)=2']],
  ln1A1d: [[`ln(x)+1=ln(x)-x+1+x${LE}0+x=x`], [`ln(x)${LE}x-1<x`]],
  ln1A2: [
    [`x^2+1-ln(x)${GE}x^2+1-x+1=(x-1/2)^2+7/4>0`],
    [`x-ln(x)${GE}x-x+1=1>0`],
  ],
  ln1B1a: [
    [`lim(x${TO}0⁺)(x+(2+ln(x))/x)=-${INF}`],
    [`lim(x${TO}0⁺)(1+(1-ln(x))/x)=+${INF}`],
  ],
  ln1B1b1: [
    [`lim(x${TO}+${INF})g(x)=lim(x${TO}+${INF})(x+2+3/x+ln(x)/x)=+${INF}`],
    [`lim(x${TO}+${INF})h(x)=lim(x${TO}+${INF})(2x-1/x-ln(x)/x)=+${INF}`],
  ],
  ln1B1b2: [
    [`lim(x${TO}+${INF})(g(x)-(x+2))=lim(x${TO}+${INF})(3/x+ln(x)/x)=0`],
    [`lim(x${TO}+${INF})(h(x)-2x)=lim(x${TO}+${INF})(-1/x-ln(x)/x)=0`],
  ],
  ln1B1c: [
    [`(2+ln(x))/x>0${IFF}2+ln(x)>0${IFF}ln(x)>-2${IFF}x>e^(-2)`],
    [`(1-ln(x))/x>0${IFF}1-ln(x)>0${IFF}ln(x)<1${IFF}x<e`],
  ],
  ln1B2a: [
    ['1/x', '1+((1/x)*x-(2+ln(x)))/x^2=(x^2-1-ln(x))/x^2'],
    ['1/x', '2-((1/x)*x-(1+ln(x)))/x^2=(2x^2+ln(x))/x^2'],
  ],
  ln1B2b: null,
  ln1B3: [
    ['g(1,55)<0<g(1,56)', `1,55<${ALPHA}<1,56`],
    ['h(0,56)<0<h(0,57)', `0,56<${ALPHA}<0,57`],
  ],
  ln1B4a: [
    ['2+(1-ln(1))/1^2=3', '2*1+ln(1)/1=2', '3(x-1)+2=3x-1'],
    ['1/1+2*1=3', 'ln(1)+1^2=1', '3(x-1)+1=3x-2'],
  ],
  ln1B4b: [
    ['2x-1+(1+ln(x))/x-2x=-1+(1+ln(x))/x=(ln(x)-x+1)/x', `(ln(x)-x+1)/x${LE}0`],
    ['x+2+(ln(x)-x+1)/x^2-(x+2)=(ln(x)-x+1)/x^2', `(ln(x)-x+1)/x^2${LE}0`],
  ],
  ln1B5: null,
};

/** The recipe he orders: the clean card of the question. */
function recipeAct(ctx: QuestionCtx, q: string): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

function similarActs(q: string): StudentAct[] {
  const s = SIMILAR[q];
  return s ? [...s[0].map(line), next(), ...s[1].map(line), next()] : [];
}
const next = (): StudentAct => ({ kind: 'continue' });

/** The reasons the board answers at once, with no AI. */
const INSTANT = new Set([
  'tour_done',
  'pick_ok',
  'credit',
  'line_note',
  'recipe',
  'similar_line',
  'similar_review',
  // The proof chain of B.3 (C1): the engine judges each act, no AI call.
  'proof_ok',
  'proof_done',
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
      // Every step of the map is done, with his own line or pick.
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      // Then the recipe and the similar questions, alone.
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
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        SIMILAR[q] ? SIMILAR[q]![0].length + SIMILAR[q]![1].length : 0,
      );
      // No AI on the way: only a picture asks for a remark, and it moves on without it.
      expect(
        all.reasons.filter(r => r !== 'component_result' && !INSTANT.has(r)),
      ).toEqual([]);
    },
  );

  it('every node of every graph of the exercise is named in its words', () => {
    const unnamed: string[] = [];
    // The content's names, read from the JSON: every node id of each built graph.
    const raw = entry.raw as {
      parts: {
        id: string;
        groups: {
          steps: { kind: string; id: string; graph?: { names?: object } }[];
        }[];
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
  it('φ(1) = 0, f(1) = f′(1) = 1: the named values and the graphs agree', () => {
    expect(nodeOf('ln1A1c2', 'c_top', 'top').value).toEqual(
      loaded().values.get('phi1'),
    );
    expect(nodeOf('ln1B4a', 'c_slope', 'slope').value).toEqual(
      loaded().values.get('fp1'),
    );
    expect(nodeOf('ln1B4a', 'c_value', 'value').value).toEqual(
      loaded().values.get('f1'),
    );
  });

  it("the limits are the limit engine's (checked when each graph is built)", () => {
    expect(
      [
        ['ln1A1a1', 'c_limit'],
        ['ln1A1a2', 'c_limit'],
        ['ln1A1b', 'c_limit'],
        ['ln1B1a', 'c_limit'],
        ['ln1B1b1', 'c_limit'],
        ['ln1B1b2', 'c_limit'],
      ].map(([q, c]) => limitValue(q!, c!)),
    ).toEqual([`-${INF}`, `-${INF}`, '0', `-${INF}`, `+${INF}`, '0']);
    // A forme indéterminée where the plan says so (a rewriting card with lines).
    expect(
      ['ln1A1a2', 'ln1A1b', 'ln1B1b1', 'ln1B1b2'].map(
        q => nodeOf(q, 'c_limit', 'limit').limit!.needsWork,
      ),
    ).toEqual([true, true, true, true]);
    expect(
      ['ln1A1a1', 'ln1B1a'].map(
        q => nodeOf(q, 'c_limit', 'limit').limit!.needsWork,
      ),
    ).toEqual([false, false]);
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
  const L0 = `lim(x${TO}0⁺)`;
  const LI = `lim(x${TO}+${INF})`;
  const L1 = `lim(x${TO}1)`;

  it('1.a: the sign of ∞, ln 0 taken as 0, the wrong point, «+∞ − ∞ = 0»', () => {
    expect(slipAt('ln1A1a1', 1, `${L0}(${PHI()})=+${INF}`)).toEqual(
      named('inf_sign'),
    );
    expect(slipAt('ln1A1a1', 1, `${L0}(${PHI()})=1`)).toEqual(
      named('ln_domain_forgotten'),
    );
    expect(slipAt('ln1A1a1', 1, `lim(x${TO}0)(${PHI()})=-${INF}`)).toEqual(
      named('lim_wrong_point'),
    );
    expect(slipAt('ln1A1a2', 1, `${LI}(${PHI()})=0`)).toEqual(
      named('fi_as_value'),
    );
    expect(slipAt('ln1A1a2', 0, `x(ln(x)/x-1+1/x)=-${INF}`)).toEqual(
      named('lim_dropped'),
    );
  });

  it('1.b: the known limit for the whole quotient; the value alone is a copy', () => {
    expect(slipAt('ln1A1b', 1, `${L1}(${goalOf('ln1A1b')})=1`)).toEqual(
      named('known_limit_misused'),
    );
    // The printed result with no work (D99, «0/0 = 0» by a wrong road): a
    // copy, never credited, never counted as a mistake.
    const copy = playOn(ID, 'ln1A1b', [
      line(`${L1}(${PHI()})/(x-1)=${limitValue('ln1A1b', 'c_limit')}`),
    ]);
    expect(copy.reasons.at(-1)).toBe('line_note');
    expect(copy.state.session.credited.main ?? []).toEqual([]);
    expect(copy.state.session.lines.at(-1)?.match?.verdict).not.toBe('slip');
    expect(copy.at).toBe('mln1A1b.c_rewrite');
  });

  it("1.c: φ′ with a lost sign, the constant's derivative kept, (ln x)′ wrong; ln 1 taken as 1", () => {
    expect(slipAt('ln1A1c1', 2, '1/x+1')).toEqual(named('linear_term_sign'));
    expect(slipAt('ln1A1c1', 2, '1/x')).toEqual(
      named('constant_derivative_kept'),
    );
    expect(slipAt('ln1A1c1', 2, '1/x^2-1')).toEqual(
      named('ln_derivative_wrong'),
    );
    expect(slipAt('ln1A1c2', 1, '1-1+1=1')).toEqual(named('ln_one_is_one'));
  });

  it('1.d and 2: the inequality reversed, not reversed when multiplied by −1, «≥ 0» for «> 0»', () => {
    expect(slipAt('ln1A1d', 1, `ln(x)${GE}x-1`)).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(slipAt('ln1A2', 1, `x^2-ln(x)${LE}x^2-x+1`)).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(slipAt('ln1A2', 1, `x^2-ln(x)${GE}x^2-x+1${GE}0`)).toEqual(
      named('strict_needed'),
    );
  });

  it('B.1: the sign of (−∞) × (+∞), the lim gone, the threshold e, the direction swapped', () => {
    expect(slipAt('ln1B1a', 1, `${L0}f(x)=+${INF}`)).toEqual(named('inf_sign'));
    expect(slipAt('ln1B1b1', 0, `x-1+1/x+ln(x)/x=+${INF}`)).toEqual(
      named('lim_dropped'),
    );
    expect(slipAt('ln1B1c', 1, `1+ln(x)>0${IFF}x>e`)).toEqual(
      named('ineq_false_somewhere'),
    );
    expect(slipAt('ln1B1c', 1, `ln(x)>-1${IFF}x<e^(-1)`)).toEqual(
      named('ineq_direction'),
    );
  });

  it('B.2.a: the quotient rule with +, the denominator not squared, (x − 1)′ dropped, (1 + ln x)′ = 1 + 1/x', () => {
    expect(slipAt('ln1B2a', 2, '(x^2+2+ln(x))/x^2')).toEqual(
      named('quotient_sign'),
    );
    expect(slipAt('ln1B2a', 2, '(x-ln(x))/x')).toEqual(
      named('den_not_squared'),
    );
    expect(slipAt('ln1B2a', 2, '-ln(x)/x^2')).toEqual(
      named('linear_term_dropped'),
    );
    expect(slipAt('ln1B2a', 2, '(x^2+x-ln(x))/x^2')).toEqual(
      named('constant_derivative_kept'),
    );
  });

  it('B.3 and B.4: one step off, the tangent with −f(1), the sign of −x lost, the position reversed', () => {
    const s = nodeOf('ln1B3', 'c_signs', 'signs').relation!;
    if (s.kind !== 'signs' || !s.bounds) {
      throw new Error('no printed bounds');
    }
    expect(slipAt('ln1B3', 2, `0,46<${ALPHA}<${s.bounds[0]}`)).toEqual(
      named('alpha_outside'),
    );
    const slope = w(nodeOf('ln1B4a', 'c_slope', 'slope').value);
    const value = w(nodeOf('ln1B4a', 'c_value', 'value').value);
    expect(slipAt('ln1B4a', 3, `${slope}(x-1)-${value}=x-2`)).toEqual(
      named('tangent_sign'),
    );
    expect(slipAt('ln1B4a', 2, '1-1+(1+1)/1=2')).toEqual(
      named('ln_one_is_one'),
    );
    expect(slipAt('ln1B4b', 0, '(x+1+ln(x))/x')).toEqual(
      named('common_denominator_sign'),
    );
    expect(slipAt('ln1B4b', 1, `(ln(x)-x+1)/x${GE}0`)).toEqual(
      named('ineq_false_somewhere'),
    );
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'ln1A1b', [
      ...STEPS.ln1A1b!().slice(0, 2),
      pick('k_asym'),
      pick('k_tangent'),
    ]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mln1A1b.recipe');
  });

  it('B.3 proof: a wrong sentence, the TVI for uniqueness, « vrai, mais pas assez », then right', () => {
    const lines = STEPS.ln1B3!().slice(0, 3);
    const r = playOn(ID, 'ln1B3', [
      ...lines,
      proof({ t: 'claim_pick', step: 's1', card: 's1_r' }),
      proof({ t: 'claim_pick', step: 's1', card: 's1_ok' }),
      proof({ t: 'reasons', step: 's1', refs: ['an.continuite-usuelles'] }),
      proof({ t: 'claim_pick', step: 's2', card: 's2_ok' }),
      // f' and its sign, without question A.2 (x² − ln x > 0): true, not enough.
      proof({ t: 'reasons', step: 's2', refs: ['q:B.2.a', 'an.signe-derivee'] }),
      proof({ t: 'reasons', step: 's2', refs: ['q:B.2.b'] }),
      proof({ t: 'claim_pick', step: 's3', card: 's3_ok' }),
      proof({ t: 'reasons', step: 's3', refs: ['an.tvi'] }),
    ]);
    expect(r.at).toBe('mln1B3.c_tvi');
    expect(r.reasons.slice(4)).toEqual([
      'proof_wrong',
      'proof_ok',
      'proof_ok',
      'proof_ok',
      'proof_not_enough',
      'proof_ok',
      'proof_ok',
      'proof_wrong',
    ]);
    const last = r.state.proofs?.['mln1B3.c_tvi']?.last;
    expect(last).toEqual({
      result: 'wrong',
      slot: 's3',
      misconceptionId: 'proof.tvi_for_unique',
    });
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['ln1A1a1', 0],
    ['ln1A1a2', 0],
    ['ln1A1b', 1],
    ['ln1A1c2', 1],
    ['ln1A1d', 1],
    ['ln1B1c', 1],
    ['ln1B3', 1],
    ['ln1B4a', 3],
    ['ln1B4b', 0],
    ['ln1B5', 2],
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
