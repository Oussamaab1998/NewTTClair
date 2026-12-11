/**
 * 3s-generalites-ex3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks and lines to the end (trip, steps, recipe, the
 * two similar questions), wrong reads and wrong picks answered at once,
 * «ما نعرفش» to the third level, and every node of a question's graph named.
 *
 * Every question is a curve_read (pack C): the student reads 𝒞_f (x³ − 3x on
 * [−2, 2]) and writes bare numbers or a set. Every expected line comes from
 * the engine's graph (a node's first form, or its relation's goal), and every
 * right pick from the card the content marks true, never typed by hand.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 3s-generalites-ex4.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import type { Graph, GraphNode } from '../../method/graph';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { roadView } from '../tour/tour';
import type { QuestionCtx } from './conductor';
import { ctxFor, dontKnow, line, order, pick, playOn } from './playKit';

const ID = '3s-generalites-ex3';
const entry = CATALOG.find(e => e.id === ID)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const QUESTIONS = [
  'gn3Q1a',
  'gn3Q1b',
  'gn3Q2',
  'gn3Q3',
  'gn3Q4a',
  'gn3Q4b',
  'gn3Q4c',
  'gn3Q5',
  'gn3Q6a',
  'gn3Q6b',
  'gn3Q7',
  'gn3Q8a',
  'gn3Q8b',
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

/** What he writes for a node: its first form, or the goal of its chain (a set). */
function writtenFor(n: GraphNode): string {
  const form = (n as { forms?: string[] }).forms?.[0];
  if (form) {
    return form;
  }
  const r = n.relation;
  if (r?.kind === 'equiv' && r.goals.length > 0) {
    return r.goals[r.goals.length - 1]!;
  }
  throw new Error(`${n.id}: nothing to write`);
}

interface Card {
  id: string;
  truth?: string;
}

/** The steps of a question, in the plan's order: a pick or a read line each. */
function stepsOf(q: Q): { acts: StudentAct[]; reasons: string[] } {
  const ctx = ctxFor(ID, q);
  const acts: StudentAct[] = [];
  const reasons: string[] = [];
  for (const [fid, fr] of ctx.frames) {
    const f = fr.frame as { type?: string; key?: string; cards?: Card[] };
    if (f.type === 'cards') {
      const right = (f.cards ?? []).filter(c => c.truth === 'true');
      expect({ fid, right: right.length }).toEqual({ fid, right: 1 });
      acts.push(pick(right[0]!.id));
      reasons.push('pick_ok');
    } else if (f.type === 'lines') {
      const n = graphAt(ctx, fid).nodes.find(x => x.planCard === f.key);
      if (!n) {
        throw new Error(`${fid}: no node for ${f.key}`);
      }
      acts.push(line(writtenFor(n)));
      reasons.push('credit');
    }
  }
  return { acts, reasons };
}

const similarsOf = (ctx: QuestionCtx, q: Q): string[] =>
  ['sim_same', 'sim_twist']
    .map(s => `${methodOf(q)}.${s}`)
    .filter(id => ctx.frames.has(id));

/** His lines on a similar question: one per node of its graph. */
const similarLines = (ctx: QuestionCtx, id: string): string[] =>
  graphAt(ctx, id).nodes.map(writtenFor);

function recipeAct(ctx: QuestionCtx, q: Q): StudentAct {
  const f = ctx.frames.get(`${methodOf(q)}.recipe`)!.frame;
  if (f.type !== 'recipe') {
    throw new Error('no recipe');
  }
  return order([...f.clean]);
}

const next = (): StudentAct => ({ kind: 'continue' });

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
      const { acts, reasons } = stepsOf(q);
      const toRecipe = playOn(ID, q, acts);
      expect(toRecipe.reasons).toEqual(['tour_done', ...reasons]);
      expect(toRecipe.at).toBe(`${m}.recipe`);
      const road = roadView(toRecipe.ctx, toRecipe.state).steps;
      expect(road.map(s => s.status)).toEqual(road.map(() => 'done'));
      const sims = similarsOf(ctx, q);
      expect(sims).toHaveLength(2);
      const simLines = sims.map(id => similarLines(ctx, id));
      const all = playOn(ID, q, [
        ...acts,
        recipeAct(ctx, q),
        ...simLines[0]!.map(line),
        next(),
        ...simLines[1]!.map(line),
        next(),
      ]);
      expect(all.state.done).toBe(true);
      expect(all.at).toBeNull();
      const tail = all.reasons.slice(toRecipe.reasons.length);
      expect(tail[0]).toBe('recipe');
      expect(tail.filter(r => r === 'similar_review')).toHaveLength(2);
      expect(tail.filter(r => r === 'similar_line')).toHaveLength(
        simLines[0]!.length + simLines[1]!.length,
      );
      expect(all.reasons.filter(r => !INSTANT.has(r))).toEqual([]);
    },
  );

  it('each similar question: his lines credit every node of its graph', () => {
    for (const q of QUESTIONS) {
      const ctx = ctxFor(ID, q);
      for (const id of similarsOf(ctx, q)) {
        const a = ctx.loaded.answers.get(stepKey.main(q, id)) as ResolvedAnswer;
        if (a.kind !== 'method' || !('table' in a)) {
          throw new Error(`${id}: no graph`);
        }
        const r = reviewSimilar(a.graph, a.table, similarLines(ctx, id));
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
      }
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

describe(`${ID}: wrong reads and wrong picks are answered at once`, () => {
  /** The board's answer to a wrong line on the first read step. */
  const wrongAt = (q: Q, raw: string) => {
    const { acts } = stepsOf(q);
    const r = playOn(ID, q, [acts[0]!, line(raw)]);
    return r.reasons.at(-1);
  };

  // A number with no named mistake is «undiagnosed»; a near miss gets a
  // note; a wrong set is named at once by the engine's mutation.
  it.each([
    ['gn3Q1b', '-1', 'undiagnosed'], // the abscissa written for f(−1)
    ['gn3Q1b', '-2', 'line_note'], // the sign lost
    ['gn3Q3', '-1', 'undiagnosed'], // the abscissa of the minimum
    ['gn3Q5', '2', 'line_note'], // a tangent point forgotten: 2 instead of 3
    ['gn3Q6a', 'S={0;2}', 'slip_first'], // A forgotten
    ['gn3Q6b', 'S=[0;2]', 'slip_first'], // the lone point −2 forgotten
    ['gn3Q8b', '2', 'undiagnosed'], // f(x) = 1 counted wrong
  ] as const)('%s: «%s» is not credited (%s)', (q, raw, reason) => {
    expect({ q, raw, reason: wrongAt(q, raw) }).toEqual({ q, raw, reason });
  });

  it('a wrong pick is answered at once, and the right one moves on', () => {
    const ctx = ctxFor(ID, 'gn3Q1a');
    const look = ctx.frames.get('mgn3Q1a.c_look')!.frame as { cards?: Card[] };
    const wrong = look.cards!.find(c => c.truth !== 'true')!;
    const right = look.cards!.find(c => c.truth === 'true')!;
    const r = playOn(ID, 'gn3Q1a', [pick(wrong.id), pick(right.id)]);
    expect(r.reasons.slice(-2)).toEqual(['pick_wrong', 'pick_ok']);
    expect(r.at).toBe('mgn3Q1a.c_read1');
  });
});

describe(`${ID}: «ما نعرفش» gives the three help levels, never an AI call`, () => {
  it.each([
    ['gn3Q1a', 0],
    ['gn3Q1b', 2],
    ['gn3Q3', 1],
    ['gn3Q5', 3],
    ['gn3Q6b', 1],
    ['gn3Q7', 4],
    ['gn3Q8b', 3],
  ] as const)('%s: on a step after %i acts', (q, before) => {
    const r = playOn(ID, q, [
      ...stepsOf(q).acts.slice(0, before),
      dontKnow,
      dontKnow,
      dontKnow,
      dontKnow,
    ]);
    expect(r.reasons.slice(-4)).toEqual(['ladder', 'ladder', 'ladder', 'reveal']);
  });
});
