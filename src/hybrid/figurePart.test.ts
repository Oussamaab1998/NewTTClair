/**
 * A question's own figure (docs/exercises/3S-SE-PROBABILITES-EX2.md, «What
 * is new» 7): the tree he builds in a question, shared by the questions that
 * follow (`sameAs`), filled from the nodes of the questions that draw it and
 * never from another question's same node; a third level filled the same
 * way; the loader's checks. Built on the tree fixture's exercise, its one
 * question copied three times (t1 draws its own tree, t2 shares it, t3 has
 * none).
 */
import { resolveSpec } from '../components/registry';
import { loadExercise, type LoadedExercise } from '../content/loader';
import type { PartFigure } from '../content/schema';
import { questionCtx, startQuestion, type QuestionCtx } from './conductor/conductor';
import fixture from './conductor/__fixtures__/treeMini.json';
import type { ConductorState } from './conductor/types';
import { foundFigure, questionFigure, stepFigure, type TreeProps } from './figure';

type Json = Record<string, unknown>;
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** t1's own tree: two branches name t1's two nodes (3/10 and 2/5), the third is printed. */
const OWN = {
  component: 'ProbabilityTree',
  props: {
    branches: [
      { id: 'x', latex: 'X', show: 'blank', node: 'a_and_f' },
      { id: 'y', latex: 'Y', show: 'blank', node: 'na_and_f' },
      { id: 'z', latex: 'Z', p: '3/10' },
    ],
  },
};
const OWN_FIGURE: PartFigure = { spec: OWN as never, marks: { a_and_f: ['x'], na_and_f: ['y'] } };

/** A copy of the fixture's question under another id (its block ids made unique). */
function copyOf(part: Json, id: string): Json {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      return v.map(walk);
    }
    if (v && typeof v === 'object') {
      return Object.fromEntries(
        Object.entries(v).map(([k, x]) => [k, k === 'blockId' && typeof x === 'string' ? `${x}_${id}` : walk(x)]),
      );
    }
    return v;
  };
  return { ...(walk(part) as Json), id };
}

let version = 0;
/** The fixture with three questions: t1, t2, t3, each with the figure given (null: none). */
function raw(figures: Record<string, unknown>, o: { exerciseFigure?: boolean } = {}): Json {
  const ex = clone(fixture.exercise) as unknown as Json & {
    parts: Json[];
    paper: { parts: { questions: Json[] }[] };
  };
  if (!o.exerciseFigure) {
    delete ex.figure;
  }
  // Its own id and version: the tutor packs are cached by them.
  ex.id = 'tree-mini-parts';
  ex.contentVersion = `parts-${version++}`;
  const t1 = ex.parts[0]!;
  ex.parts = [t1, copyOf(t1, 't2'), copyOf(t1, 't3')].map(p =>
    figures[p.id as string] === undefined ? p : { ...p, figure: figures[p.id as string] },
  );
  const q = ex.paper.parts[0]!.questions[0]!;
  ex.paper.parts[0]!.questions = ['t1', 't2', 't3'].map((id, i) => ({ ...q, id, label: String(i + 1) }));
  return ex;
}

function load(ex: Json): LoadedExercise {
  const r = loadExercise(ex, fixture.misconceptions);
  if (!r.ok) {
    throw new Error(r.errors.join('\n'));
  }
  return r.loaded;
}
const errorsOf = (ex: Json): string[] => {
  const r = loadExercise(ex, fixture.misconceptions);
  return r.ok ? [] : r.errors;
};

const SHARED = { sameAs: 't1', marks: { na_and_f: ['y', 'z'] } };
const FAMILY = raw({ t1: OWN_FIGURE, t2: SHARED });
const loaded = load(FAMILY);
const ctxOf = (q: string, l: LoadedExercise = loaded, r: Json = FAMILY): QuestionCtx =>
  questionCtx(l, r as never, q);

/** The state on a lines frame of the route (the trip passed), with what he was credited and what is carried. */
function on(ctx: QuestionCtx, frameId: string, credited: string[] = [], carried: ConductorState['carried'] = {}) {
  const s = startQuestion(ctx);
  const route = [...ctx.frames.keys()];
  return {
    ...s,
    route,
    at: route.indexOf(frameId),
    tour: s.tour ? { ...s.tour, at: 1 } : null,
    carried,
    session: { ...s.session, credited: { main: credited } },
  } as ConductorState;
}
const propsOf = (f: { spec: { props: unknown } } | null) => f!.spec.props as TreeProps;
type E = { id: string; p?: string; show?: string; children?: E[] };
const edge = (p: TreeProps, id: string): E => {
  const all = (es: readonly E[]): E[] => es.flatMap(e => [e, ...(e.children ? all(e.children) : [])]);
  return all(p.branches as E[]).find(e => e.id === id)!;
};

describe('questionFigure', () => {
  it('a question draws its own figure, or the one it shares with its own marks; the questions that draw it are its family', () => {
    expect(questionFigure(loaded, 't1')).toEqual({ figure: OWN_FIGURE, family: ['t1', 't2'] });
    expect(questionFigure(loaded, 't2')).toEqual({
      figure: { spec: OWN, marks: SHARED.marks },
      family: ['t1', 't2'],
    });
    expect(questionFigure(loaded, 't3')).toBeNull();
  });

  it("a question without one falls back on the exercise's figure (any earlier question fills it)", () => {
    const l = load(raw({ t1: OWN_FIGURE }, { exerciseFigure: true }));
    expect(questionFigure(l, 't3')).toEqual({ figure: l.exercise.figure, family: null });
    expect(questionFigure(l, 't1')!.figure.spec).toEqual(OWN);
  });
});

describe("stepFigure and foundFigure on a question's figure", () => {
  it('t1: its own tree, compact, a "?" on each branch he has not written, the step marked and asked', () => {
    const ctx = ctxOf('t1');
    const f = stepFigure(ctx, on(ctx, 'm1.c_af'));
    const p = propsOf(f);
    expect(p.compact).toBe(true);
    expect(p.mark).toEqual(['x']);
    expect(p.ask).toBe('x');
    expect(edge(p, 'x')).toEqual({ id: 'x', latex: 'X', show: 'hidden', node: 'a_and_f' });
    expect(edge(p, 'z')).toMatchObject({ p: '3/10' });
    expect(resolveSpec(f!.spec).ok).toBe(true);
    // credited here: the engine's value of his node
    const done = propsOf(stepFigure(ctx, on(ctx, 'm1.c_naf', ['a_and_f', 'na_and_f'])));
    expect(edge(done, 'x')).toMatchObject({ show: 'found', p: '3/10' });
    expect(edge(done, 'y')).toMatchObject({ show: 'found', p: '2/5' });
    expect(resolveSpec(stepFigure(ctx, on(ctx, 'm1.c_naf', ['a_and_f', 'na_and_f']))!.spec).ok).toBe(true);
  });

  it("t2: t1's tree with t2's marks, filled from what t1 carried, never from another question's same node", () => {
    const ctx = ctxOf('t2');
    const s = on(ctx, 'm1.c_naf', [], {
      't1/a_and_f': { line: '3/5*1/2=3/10', value: '3/10' },
      // the same node id in a question that does not draw this tree
      't3/na_and_f': { line: '1/7', value: '1/7' },
    });
    const p = propsOf(stepFigure(ctx, s));
    expect(p.mark).toEqual(['y', 'z']);
    expect(p.ask).toBe('y');
    expect(edge(p, 'x')).toMatchObject({ show: 'found', p: '3/10' });
    expect(edge(p, 'y')).toMatchObject({ show: 'hidden' });
    expect(edge(p, 'y').p).toBeUndefined();
    // his own credit in t2 fills it
    expect(edge(propsOf(stepFigure(ctx, { ...s, session: { ...s.session, credited: { main: ['na_and_f'] } } })), 'y')).toMatchObject({
      show: 'found',
      p: '2/5',
    });
    // «اللي لقيناه»: the same filling, full size, nothing marked
    const found = propsOf(foundFigure(ctx, { ...s, done: true }));
    expect(found.compact).toBe(false);
    expect(found.mark).toEqual([]);
    expect(edge(found, 'x')).toMatchObject({ show: 'found', p: '3/10' });
  });

  it('a question with no figure, in an exercise without one, has none', () => {
    const ctx = ctxOf('t3');
    expect(stepFigure(ctx, on(ctx, 'm1.c_af'))).toBeNull();
    expect(foundFigure(ctx, on(ctx, 'm1.c_af'))).toBeNull();
  });

  it("the exercise's figure, for a question without its own: filled from any earlier question, as before", () => {
    const r = raw({ t1: OWN_FIGURE }, { exerciseFigure: true });
    const l = load(r);
    const ctx = ctxOf('t3', l, r);
    const p = propsOf(stepFigure(ctx, on(ctx, 'm1.c_af', [], { 't2/not_a': { line: '1-3/5=2/5', value: '2/5' } })));
    expect(p.mark).toEqual(['a', 'a.f']);
    expect(edge(p, 'na')).toMatchObject({ show: 'found', p: '2/5' });
  });

  it('a card that gives two branches: the "?" asked is a marked branch of one of its nodes', () => {
    const ctx = ctxOf('t1');
    const graph = ctx.pack.main!.graph;
    // a supporting node of the card a_and_f, drawn on a branch the content marks
    const side = { ...graph.nodes[0]!, id: 'side', planCard: 'a_and_f', value: [1, 4] as [number, number] };
    const tree = {
      component: 'ProbabilityTree',
      props: {
        branches: [
          { id: 'u', latex: 'U', node: 'side' },
          { id: 'v', latex: 'V', p: '3/4' },
        ],
      },
    };
    const two: QuestionCtx = {
      ...ctx,
      pack: { ...ctx.pack, main: { ...ctx.pack.main!, graph: { ...graph, nodes: [...graph.nodes, side] } } },
      loaded: {
        ...ctx.loaded,
        exercise: {
          ...ctx.loaded.exercise,
          parts: ctx.loaded.exercise.parts.map(p =>
            p.id === 't1' ? { ...p, figure: { spec: tree as never, marks: { a_and_f: ['u'] } } } : p,
          ),
        },
      },
    };
    expect(propsOf(stepFigure(two, on(two, 'm1.c_af'))).ask).toBe('u');
    expect(edge(propsOf(stepFigure(two, on(two, 'm1.c_af', ['side']))), 'u')).toMatchObject({ show: 'found', p: '1/4' });
  });

  it('a third level: its branches are filled from the nodes too, and a "?" at that level is asked', () => {
    const ctx = ctxOf('t1');
    const games = {
      component: 'ProbabilityTree',
      props: {
        branches: ['g', 'p'].map(a => ({
          id: a,
          latex: a.toUpperCase(),
          p: '1/2',
          children: ['g', 'p'].map(b => ({
            id: `${a}.${b}`,
            latex: b.toUpperCase(),
            p: '1/2',
            children: [
              { id: `${a}.${b}.g`, latex: 'G', ...(a === 'g' && b === 'g' ? { node: 'a_and_f', show: 'blank' } : { p: '3/10' }) },
              { id: `${a}.${b}.p`, latex: 'P', p: '7/10' },
            ],
          })),
        })),
      },
    };
    const deep: QuestionCtx = {
      ...ctx,
      loaded: {
        ...ctx.loaded,
        exercise: {
          ...ctx.loaded.exercise,
          parts: ctx.loaded.exercise.parts.map(p =>
            p.id === 't1' ? { ...p, figure: { spec: games as never, marks: { a_and_f: ['g', 'g.g', 'g.g.g'] } } } : p,
          ),
        },
      },
    };
    const before = stepFigure(deep, on(deep, 'm1.c_af'));
    expect(propsOf(before).ask).toBe('g.g.g');
    expect(edge(propsOf(before), 'g.g.g').show).toBe('hidden');
    expect(resolveSpec(before!.spec).ok).toBe(true);
    const after = stepFigure(deep, on(deep, 'm1.c_af', ['a_and_f']));
    expect(edge(propsOf(after), 'g.g.g')).toMatchObject({ show: 'found', p: '3/10' });
    expect(propsOf(after).ask).toBeUndefined();
    expect(after!.signature).not.toBe(before!.signature);
    expect(resolveSpec(after!.spec).ok).toBe(true);
  });
});

describe("the loader checks a question's figure", () => {
  it('accepts the family', () => {
    expect(errorsOf(FAMILY)).toEqual([]);
  });

  it('sameAs names another question with a figure of its own', () => {
    expect(errorsOf(raw({ t1: OWN_FIGURE, t2: { sameAs: 't2' } }))).toEqual([
      't2: figure: sameAs t2 must name another question with a figure of its own',
    ]);
    expect(errorsOf(raw({ t1: OWN_FIGURE, t2: { sameAs: 't3' } }))).toEqual([
      't2: figure: sameAs t3 must name another question with a figure of its own',
    ]);
    expect(errorsOf(raw({ t1: { sameAs: 't2' }, t2: { sameAs: 't1' } }))).toHaveLength(2);
  });

  it('marks are keyed by the plan cards of the question and name branches of the tree', () => {
    expect(errorsOf(raw({ t1: { ...OWN_FIGURE, marks: { nope: ['x'], a_and_f: ['w'] } } }))).toEqual([
      't1: figure: marks.nope is not a plan card of t1',
      't1: figure: marks.a_and_f names no branch w',
    ]);
    expect(errorsOf(raw({ t1: OWN_FIGURE, t2: { sameAs: 't1', marks: { split: ['q'] } } }))).toEqual([
      't2: figure: marks.split names no branch q',
    ]);
  });

  it('a branch names a node of a question that draws the figure; the tree is valid', () => {
    const typo = clone(OWN_FIGURE) as unknown as { spec: { props: { branches: Json[] } } };
    typo.spec.props.branches[0]!.node = 'not_a';
    expect(errorsOf(raw({ t1: typo }))).toEqual([
      't1: figure: branch x names node not_a, a node of no question that draws this figure',
    ]);
    const bad = clone(OWN_FIGURE) as unknown as { spec: { props: { branches: Json[] } } };
    bad.spec.props.branches[2]!.p = '11/10';
    expect(errorsOf(raw({ t1: bad }))[0]).toMatch(/^t1: figure: ProbabilityTree invalid_props/);
  });
});
