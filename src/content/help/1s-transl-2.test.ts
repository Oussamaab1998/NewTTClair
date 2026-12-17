import {
  makeModel,
  positionsOf,
  mid,
  dist,
  vec,
  type PointDef,
  type Carrier,
  snapOn,
  carrierKey,
  encodeOn,
} from '../../engine/geo2d';
import { figureBox, fitView } from '../../components/geometry/geoView';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/1s-transl-2.json';
import errors from '../exercises/1s-transl-2.misconceptions.json';
import trips from '../trips.1s-transl-2.json';
import help from './1s-transl-2.json';
import { solutions } from '../fixtures/1s-transl-2';

function method(id: string) {
  const step = exercise.parts
    .find(p => p.id === id)!
    .groups[0]!.steps.find(s => s.kind === 'method');
  if (!step?.graph || !step.plan || !step.picks || !step.similar) {
    throw new Error('Missing method for ' + id);
  }
  return {
    id: step.id,
    graph: step.graph,
    similar: step.similar,
    plan: step.plan,
    picks: step.picks,
    builtFrames: step.builtFrames,
  };
}

function mark(id: string, index: number, raw: string) {
  const graph = buildGraphFor(method(id).graph, { inputs: {} });
  const credited = new Set(graph.nodes.slice(0, index).map(n => n.id));
  return evaluateLine({
    graph,
    card: graph.nodes[index]!.planCard,
    raw,
    credited,
    accepted: [],
    table: mutationsFor(graph),
  }).outcome;
}

test('paper, boards, maps and help agree on the seven boards', () => {
  const ids = Object.keys(solutions);
  expect(ids).toHaveLength(7);
  expect(exercise.paper.parts.map(p => p.questions.length)).toEqual([7]);
  expect(
    Object.values(help.ladders).flatMap(q => Object.values(q)),
  ).toHaveLength(22);
  expect(exercise.paper.parts.flatMap(p => p.questions.map(q => q.id))).toEqual(
    ids,
  );
  expect(exercise.parts.map(p => p.id)).toEqual(ids);
  expect(Object.keys(trips.questions)).toEqual(ids);
  expect(Object.keys(help.ladders)).toEqual(ids);
  for (const { have } of Object.values(trips.questions)) {
    for (const item of have) {
      if (!('carried' in item)) continue;
      const { from, node } = item.carried;
      const source = buildGraphFor(method(from).graph, { inputs: {} });
      expect(source.nodes.map(n => n.id)).toContain(node);
    }
  }
});

test.each(Object.entries(solutions))(
  '%s credits every written answer on its own card and both practices',
  (id, [paper, ...practice]) => {
    const m = method(id);
    const graph = buildGraphFor(m.graph, { inputs: {} });
    expect(m.builtFrames).toEqual(graph.nodes.map(n => 'c_' + n.planCard));
    expect(paper).toHaveLength(graph.nodes.length);
    paper.forEach((raw, i) =>
      expect(mark(id, i, raw)).toMatchObject({
        kind: 'credit',
        node: { id: graph.nodes[i]!.id },
      }),
    );
    expect(m.similar).toHaveLength(2);
    m.similar.forEach(({ graph: spec }, i) => {
      const g = buildGraphFor(spec, { inputs: {} });
      const { reviews } = reviewSimilar(g, mutationsFor(g), practice[i]!);
      expect(reviews.map(r => r.outcome)).toEqual(g.nodes.map(() => 'credit'));
      expect(reviews.map(r => r.nodeId)).toEqual(g.nodes.map(n => n.id));
    });
  },
);

test('all choices and help belong to the intended steps', () => {
  const ids = errors.map(e => e.id);
  for (const [id, ladders] of Object.entries(help.ladders)) {
    const m = method(id);
    expect(Object.keys(ladders)).toEqual(
      m.plan.cards.map(c => m.id + '.' + c.id),
    );
    for (const ladder of Object.values(ladders)) {
      expect(ladder.questions).toHaveLength(3);
      expect(
        new Set(
          ladder.questions.map(
            (q: { ask: { simple: string } }) => q.ask.simple,
          ),
        ).size,
      ).toBe(3);
    }
    for (const pick of m.picks) {
      expect(pick.cards.filter(c => c.truth === 'true')).toHaveLength(1);
      for (const c of pick.cards) {
        if (c.truth === 'false') {
          expect(
            'misconceptionId' in c && ids.includes(c.misconceptionId!),
          ).toBe(true);
        }
      }
    }
  }
});

test.each([
  ['tl2Q1', 0, 'ABDC parallélogramme'],
  ['tl2Q2', 0, 'I = A*B'],
  ['tl2Q3', 0, 'E[(BC)]6/12'],
  ['tl2Q3a', 0, 'vec(CE)=vec(DA)'],
  ['tl2Q3b', 0, 'vec(AC)=vec(ED)'],
  ['tl2Q4a', 0, 'vec(AD)=vec(CB)'],
  ['tl2Q4a', 1, 'vec(CE)=vec(CB)'],
  ['tl2Q4b', 0, 'DE = BC'],
] as const)('%s line %i diagnoses %s', (id, i, raw) => {
  const outcome = mark(id, i, raw);
  if (id === 'tl2Q3') {
    expect(outcome.kind).toBe('expr_wrong');
    return;
  }
  const misconceptionId = 'mut.tl2_' + id.slice(4) + 'w' + i;
  expect(outcome).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.map(err => err.id)).toContain(misconceptionId);
});

test('the midpoint and construction must be linked through vector BC', () => {
  expect(mark('tl2Q3a', 0, 'vec(CE)=vec(AD)').kind).toBe('skipped');
  expect(mark('tl2Q3a', 0, 'vec(CE)=vec(BC)=vec(AD)').kind).toBe('credit');
});

test('the images follow B,A,C in 4a and A,B,C in 4b', () => {
  const answer = (id: string, i: number) =>
    method(id).picks[i]!.cards.find(c => c.truth === 'true')!.text;
  expect(answer('tl2Q4a', 1)).toEqual({ math: 'C,\\ D,\\ E' });
  expect(answer('tl2Q4b', 0)).toEqual({ math: 'D,\\ C,\\ E' });
});

test.each([
  [0, 'ABCDEI'],
  [1, 'PQRSTJ'],
  [2, 'KLMNFH'],
] as const)(
  'version %i hides the constructions and keeps the midpoint target reachable in %s',
  (index, names) => {
    const [a, b, c, d, e, i] = names.split('') as [
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    const version = (id: string) => {
      const part = exercise.parts.find(p => p.id === id)!;
      const m = method(id);
      return [{ graph: m.graph, figure: part.figure }, ...m.similar][index]!;
    };
    const visible = (id: string) =>
      version(id).figure.spec.props.points.map(p => p.id);
    expect(visible('tl2Q1')).not.toContain(d);
    expect(visible('tl2Q2')).toContain(d);
    expect(visible('tl2Q3')).not.toContain(e);
    expect(visible('tl2Q3a')).toContain(e);
    const { graph } = version('tl2Q3');
    const carrier: Carrier = { line: index === 2 ? [c, b] : [b, c] };
    expect(graph.args).toMatchObject({
      place: [{ points: [{ id: e, on: carrier }] }],
    });
    const defs = graph.args.figure as unknown as PointDef[];
    expect(defs.find(p => p.id === e)).toMatchObject({ hidden: true });
    expect(defs.filter(p => 'free' in p && p.free).map(p => p.id)).toEqual([
      a,
      b,
      c,
    ]);
    const positions = positionsOf(makeModel(defs));
    for (const pos of positions) {
      const A = pos.get(a)!,
        B = pos.get(b)!,
        C = pos.get(c)!,
        D = pos.get(d)!,
        E = pos.get(e)!,
        I = pos.get(i)!;
      expect(dist(vec(A, D), vec(B, C))).toBeLessThan(1e-8);
      expect(dist(vec(C, E), vec(B, C))).toBeLessThan(1e-8);
      expect(dist(mid(A, C), I)).toBeLessThan(1e-8);
      expect(dist(mid(B, D), I)).toBeLessThan(1e-8);
      expect(dist(mid(B, E), C)).toBeLessThan(1e-8);
      expect(dist(D, E)).toBeCloseTo(dist(A, C));
    }
    const first = positions[0]!;
    const target = first.get(e)!;
    const { x, y } = fitView(
      figureBox(first, visible('tl2Q3'), []),
      320,
      230,
      20,
    ).px(target);
    expect(Math.min(x, 320 - x, y, 230 - y)).toBeGreaterThanOrEqual(19);
    const t = snapOn(first, carrier, target);
    expect(
      encodeOn([{ id: e, on: carrierKey(carrier), t, n: 12, circle: false }]),
    ).toBe(solutions.tl2Q3[index][0]);
  },
);
