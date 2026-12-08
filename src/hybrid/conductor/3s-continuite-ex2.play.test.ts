/**
 * 3s-continuite-ex2 on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right picks and lines to the end
 * (trip, steps, recipe, the two similar questions where the question has
 * lines), the plan's typical wrong line named at once
 * (docs/exercises/3S-CONTINUITE-EX2.md), «ما نعرفش» to the third level, and
 * every node of a question's graph named in its own words.
 *
 * Every expected value comes from the engine, never typed by hand: f(0),
 * f(1), f(−1), f(2) are the value nodes' exact values (checked against the
 * expression when the graph is built), the bounds of α and β are the signs
 * node's (checked: one change of sign on the interval), the equivalence
 * starts on the graph's `start` and ends on its goals. The sign of a bound
 * is read from the expression by the safe parser.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Models:
 * 3s-se-continuite-ex1.play.test.ts, 3s-se-fonction-derivee-ex1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { evaluateReal, parseExpression } from '../../engine/expression';
import { fractionToPlain } from '../../engine/format';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-continuite-ex2';
const entry = CATALOG.find(e => e.id === ID)!;
const IFF = '⇔';

/** He looks at the curve (the extras frame after the last card). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'ct2Q1',
  'ct2Q2',
  'ct2Q3a1',
  'ct2Q3a2',
  'ct2Q3b',
  'ct2Q4',
  'ct2Q5a1',
  'ct2Q5a2',
  'ct2Q5a3',
  'ct2Q5b1',
  'ct2Q5b2',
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

const graphOf = (q: Q, frame: string): Graph =>
  graphAt(ctxFor(ID, q), `${methodOf(q)}.${frame}`);

function nodeIn(g: Graph, id: string, where: string): GraphNode {
  const n = g.nodes.find(x => x.id === id);
  if (!n) {
    throw new Error(`${where}: no node ${id}`);
  }
  return n;
}

/** The value of a number at x, by the safe parser. */
function valueAt(expr: string, x: number): number {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new Error(`${expr} does not read`);
  }
  return evaluateReal(p.ast, { x });
}

/** The value node's line: his replaced form, then the engine's exact value. */
function valueLine(g: Graph, where: string): string {
  const e = nodeIn(g, 'value', where).expr!;
  return `${e.ref}=${e.goals[0]!}`;
}
const valueLineOf = (q: Q, frame: string): string =>
  valueLine(graphOf(q, frame), `${q}/${frame}`);

/** The raw graph args of a question or of one of its similar questions. */
function argsOf(q: Q, sim?: 'same' | 'twist'): Record<string, unknown> {
  const raw = entry.raw as {
    parts: {
      id: string;
      groups: {
        steps: {
          kind: string;
          graph?: { args: Record<string, unknown> };
          similar?: { id: string; graph: { args: Record<string, unknown> } }[];
        }[];
      }[];
    }[];
  };
  const m = raw.parts
    .find(p => p.id === q)!
    .groups[0]!.steps.find(s => s.kind === 'method')!;
  if (!sim) {
    return m.graph!.args;
  }
  return m.similar!.find(s => s.id === sim)!.graph.args;
}

/** The encadrement's lines: the sign at each bound, then lo < α < hi. */
function rootLines(g: Graph, args: Record<string, unknown>, where: string): string[] {
  const signs = nodeIn(g, 'signs', where).relation as unknown as {
    g: string;
    interval: [number, number];
  };
  const [lo, hi] = signs.interval;
  const name = String(args.name);
  const c = typeof args.constant === 'string' ? args.constant : 'α';
  const sign = (b: number) => (valueAt(signs.g, b) > 0 ? '>' : '<');
  return [
    `${name}(${lo})${sign(lo)}0`,
    `${name}(${hi})${sign(hi)}0`,
    `${lo}<${c}<${hi}`,
  ];
}
const rootLinesOf = (q: Q): string[] =>
  rootLines(graphOf(q, 'c_signs'), argsOf(q), q);

/** start ⇔ every goal of the graph's equivalence. */
function chain(g: Graph, where: string): string {
  const r = nodeIn(g, 'equiv', where).relation!;
  if (r.kind !== 'equiv') {
    throw new Error(`${where}: not a chain of equivalences`);
  }
  return [r.start, ...r.goals].join(IFF);
}

/** The right acts of each question, from his first step to the recipe. */
const STEPS: Record<Q, () => StudentAct[]> = {
  ct2Q1: () => [pick('k_poly'), pick('k_all'), pick('k_ok')],
  ct2Q2: () => [pick('k_ok'), pick('k_ok'), pick('k_ok')],
  ct2Q3a1: () => [
    pick('k_all'),
    line(valueLineOf('ct2Q3a1', 'c_value')),
    pick('k_neg'),
  ],
  ct2Q3a2: () => [
    pick('k_all'),
    line(valueLineOf('ct2Q3a2', 'c_value')),
    pick('k_pos'),
  ],
  ct2Q3b: () => [pick('k_ok'), ...rootLinesOf('ct2Q3b').map(line), pick('k_one')],
  // A question with a curve after its last pick: he looks at the curve.
  ct2Q4: () => [pick('k_ok'), pick('k_ok'), pick('k_ok'), SEEN],
  ct2Q5a1: () => [pick('k_ok'), pick('k_ok'), pick('k_ok')],
  ct2Q5a2: () => [
    pick('k_all'),
    line(valueLineOf('ct2Q5a2', 'c_value')),
    pick('k_ok'),
  ],
  ct2Q5a3: () => [
    pick('k_all'),
    line(valueLineOf('ct2Q5a3', 'c_value')),
    pick('k_ok'),
  ],
  ct2Q5b1: () => [
    pick('k_ok'),
    line(chain(graphOf('ct2Q5b1', 'c_solve'), 'ct2Q5b1')),
    pick('k_ok'),
  ],
  ct2Q5b2: () => [pick('k_ok'), ...rootLinesOf('ct2Q5b2').map(line), pick('k_one')],
};

const PICKS = ['pick_ok', 'pick_ok', 'pick_ok'];
const VALUE = ['pick_ok', 'credit', 'pick_ok'];
const ROOT = ['pick_ok', 'line_note', 'credit', 'credit', 'pick_ok'];
/** The board's reason for each of those acts, after the trip («نبداو»). */
const REASONS: Record<Q, string[]> = {
  ct2Q1: PICKS,
  ct2Q2: PICKS,
  ct2Q3a1: VALUE,
  ct2Q3a2: VALUE,
  ct2Q3b: ROOT,
  ct2Q4: [...PICKS, 'component_result'],
  ct2Q5a1: PICKS,
  ct2Q5a2: VALUE,
  ct2Q5a3: VALUE,
  ct2Q5b1: VALUE,
  ct2Q5b2: ROOT,
};

/** A similar question's lines, solved alone: every result is its graph's own. */
function similarLines(q: Q, sim: 'same' | 'twist'): string[] {
  const g = graphOf(q, `sim_${sim}`);
  const where = `${q}/sim_${sim}`;
  if (g.template === 'fn_encadrement') {
    // Alone, one line for both signs, as on the copy: g(a) < 0 < g(b).
    const [s1, s2, frame] = rootLines(g, argsOf(q, sim), where);
    const neg = s1!.endsWith('<0') ? s1! : s2!;
    const pos = neg === s1 ? s2! : s1!;
    return [`${neg}<${pos.replace(/>0$/, '')}`, frame!];
  }
  if (g.template === 'fn_equiv') {
    return [chain(g, where)];
  }
  return [valueLine(g, where)];
}

const HAS_SIMILAR = new Set<Q>([
  'ct2Q3a1',
  'ct2Q3a2',
  'ct2Q3b',
  'ct2Q5a2',
  'ct2Q5a3',
  'ct2Q5b1',
  'ct2Q5b2',
]);
const SIMILAR = (q: Q): [string[], string[]] | null =>
  HAS_SIMILAR.has(q) ? [similarLines(q, 'same'), similarLines(q, 'twist')] : null;

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });
function similarActs(q: Q): StudentAct[] {
  const s = SIMILAR(q);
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
  'component_result',
]);

describe(`${ID} on the board, no AI`, () => {
  it('loads, with its trips, its help and its warm-up', () => {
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
      const steps = STEPS[q]();
      const toRecipe = playOn(ID, q, steps);
      expect(toRecipe.reasons).toEqual(['tour_done', ...REASONS[q]]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      const s = SIMILAR(q);
      expect(sims).toHaveLength(s ? 2 : 0);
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
        s ? s[0].length + s[1].length : 0,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      const s = SIMILAR(q);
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
});

describe(`${ID}: the numbers come from the engine`, () => {
  it('f(0), f(1), f(−1), f(2): the named values and the graphs agree', () => {
    const v = loaded().values;
    const at = (q: Q) =>
      nodeIn(graphOf(q, 'c_value'), 'value', q).expr!.goals[0];
    const named = (k: string) => fractionToPlain(v.get(k)!);
    expect(at('ct2Q3a1')).toBe(named('f0'));
    expect(at('ct2Q3a2')).toBe(named('f1'));
    expect(at('ct2Q5a2')).toBe(named('fm1'));
    expect(at('ct2Q5a3')).toBe(named('f2'));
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

  it('5.a: (−1)³ read as 1, so f(−1) = −1', () => {
    expect(slipAt('ct2Q5a2', 1, '-1')).toEqual({
      reason: 'slip_first',
      slip: 'ct2_odd_power_sign',
    });
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const r = playOn(ID, 'ct2Q3b', [pick('k_signs'), pick('k_ok')]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mct2Q3b.c_signs');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['ct2Q1', 0],
    ['ct2Q3a1', 1],
    ['ct2Q3b', 1],
    ['ct2Q5a2', 1],
    ['ct2Q5b1', 1],
    ['ct2Q5b2', 0],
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
