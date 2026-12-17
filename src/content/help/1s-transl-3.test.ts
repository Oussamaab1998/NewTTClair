import {
  makeModel,
  positionsOf,
  mid,
  dist,
  vec,
  centroid,
  type PointDef,
} from '../../engine/geo2d';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/1s-transl-3.json';
import errors from '../exercises/1s-transl-3.misconceptions.json';
import trips from '../trips.1s-transl-3.json';
import help from './1s-transl-3.json';
import { solutions } from '../fixtures/1s-transl-3';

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

test('paper, boards, maps and help agree on the eleven boards', () => {
  const ids = Object.keys(solutions);
  expect(ids).toHaveLength(11);
  expect(exercise.paper.parts.map(p => p.questions.length)).toEqual([11]);
  expect(
    Object.values(help.ladders).flatMap(q => Object.values(q)),
  ).toHaveLength(42);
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
  ['tl3Q1a', 0, 'vec(BE)=vec(BA)'],
  ['tl3Q1a', 1, 'vec(DF)=vec(DA)'],
  ['tl3Q1b', 0, 'E = A*B'],
  ['tl3Q1b', 1, 'F = A*D'],
  ['tl3Q2a', 0, 'vec(BE)=vec(CD)'],
  ['tl3Q2a', 1, 'BEDC parallélogramme'],
  ['tl3Q2b', 0, 'vec(DF)=vec(CB)'],
  ['tl3Q2b', 1, 'DFBC parallélogramme'],
  ['tl3Q2c', 0, 'vec(EC)=vec(FC)'],
  ['tl3Q2c', 1, 'E = C*F'],
  ['tl3Q3a', 0, 'OC = OB'],
  ['tl3Q3b', 0, 'HB = OB'],
  ['tl3Q3c', 0, 'H ∈ [BD]'],
  ['tl3Q3c', 1, 'H = B*D'],
  ['tl3Q4a', 0, 'G ∈ [AB]'],
  ['tl3Q4a', 1, 'AG = 1/3*AC'],
  ['tl3Q4b', 0, 'CG = 2/3*AC'],
  ['tl3Q4b', 1, 'CG = 1/3*CO'],
  ['tl3Q4c', 0, 'G ∈ [AO]'],
  ['tl3Q4c', 1, 'G centre de gravité de ABC'],
] as const)('%s line %i diagnoses %s', (id, i, raw) => {
  const misconceptionId = 'mut.tl3_' + id.slice(4) + 'w' + i;
  expect(mark(id, i, raw)).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.find(e => e.id === misconceptionId)?.why).toBeTruthy();
});

test.each([
  ['2a', 'vec(BE)=vec(DC)'],
  ['2b', 'vec(DF)=vec(BC)'],
  ['2c', 'vec(EC)=vec(CF)'],
] as const)('%s requires a common vector before accepting %s', (n, raw) => {
  expect(mark('tl3Q' + n, 0, raw).kind).toBe('skipped');
});

function choice(n: string, i: number) {
  return method('tl3Q' + n).picks[i]!.cards.find(c => c.truth === 'true')!.text;
}

test('the two parallelograms require non-alignment and consistent directions', () => {
  expect(choice('2a', 0)).toEqual({ math: 'D\\notin(BE)' });
  expect(choice('2b', 0)).toEqual({ math: 'B' });
  expect(choice('2c', 0)).toEqual({
    math: '\\overrightarrow{CF}=\\overrightarrow{BD}',
  });
  expect(mark('tl3Q1a', 0, 'vec(BE)=vec(AD)').kind).not.toBe('credit');
  expect(mark('tl3Q1a', 1, 'vec(DF)=vec(AB)').kind).not.toBe('credit');
});

test('the circle image needs the new centre and old radius, then membership before the midpoint', () => {
  expect(choice('3b', 0)).toEqual({ math: 'H,\\ OA' });
  expect(choice('3c', 0)).toEqual({ math: 'E,\\ C' });
  expect(choice('3c', 1)).toEqual({ math: 'EH=BO=OD=HC' });
  expect(solutions.tl3Q3c[0]).toEqual(['H ∈ [EC]', 'H = E*C']);
  expect(mark('tl3Q3c', 0, 'H = E*C').kind).not.toBe('credit');
});

test('the centroid argument changes reference length and establishes position from the original median', () => {
  expect(choice('4a', 1)).toEqual({ math: 'A' });
  expect(solutions.tl3Q4b[0]).toEqual(['CG = 1/3*AC', 'CG = 2/3*CO']);
  expect(mark('tl3Q4b', 0, 'CG = 2/3*CO').kind).not.toBe('credit');
  expect(mark('tl3Q4b', 1, 'CG = 1/3*AC').kind).not.toBe('credit');
  expect(choice('4c', 0)).toEqual({ math: 'AG>AO' });
  expect(choice('4c', 1)).toEqual({
    math: 'O=B*D,\\quad CG=\\frac{\\val{n2}}{\\val{n3}}CO',
  });
  expect(
    trips.questions.tl3Q4c.have.slice(1).map(h => 'carried' in h && h.carried),
  ).toEqual([
    { from: 'tl3Q4a', node: 'claim' },
    { from: 'tl3Q4a', node: 'claim2' },
    { from: 'tl3Q4b', node: 'claim2' },
  ]);
});

test.each([
  [0, 'ABCDEFOHG'],
  [1, 'PQRSTUIJK'],
  [2, 'KLMNPQIJS'],
] as const)(
  'version %i constructs the figures from three free vertices in %s',
  (index, names) => {
    const [a, b, c, d, e, f, o, h, g] = names.split('') as [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    const version = (n: string) => {
      const part = exercise.parts.find(p => p.id === 'tl3Q' + n)!;
      const m = method(part.id);
      return [{ graph: m.graph, figure: part.figure }, ...m.similar][index]!;
    };
    const visible = (n: string) =>
      version(n)
        .figure.spec.props.points.filter(pt => !('hidden' in pt && pt.hidden))
        .map(pt => pt.id);
    for (const part of exercise.parts) {
      const { graph, figure } = version(part.id.slice(4));
      const pts = figure.spec.props.points;
      expect(pts.filter(p => 'free' in p && p.free).map(p => p.id)).toEqual([
        a,
        b,
        d,
      ]);
      expect(
        pts.map(({ id, ...def }) => {
          const p: Record<string, unknown> = { id, ...def };
          delete p.hidden;
          return p;
        }),
      ).toEqual(graph.args.figure);
      expect(figure.spec.props.marks).toHaveLength(0);
    }
    expect(visible('1a')).not.toContain(e);
    expect(visible('1a')).not.toContain(f);
    expect(visible('1b')).toEqual(expect.arrayContaining([e, f]));
    expect(visible('3b')).not.toContain(h);
    expect(visible('4a')).not.toContain(g);
    expect(visible('4b')).toContain(g);
    expect(version('3a').figure.spec.props.objects).toContainEqual({
      circle: { centre: o, through: index === 2 ? c : a },
    });
    expect(version('3b').figure.spec.props.objects).toContainEqual({
      circle: { centre: o, through: a },
    });
    const positions = (n: string) =>
      positionsOf(
        makeModel(version(n).graph.args.figure as unknown as PointDef[]),
      );
    for (const pos of positions('3c')) {
      const A = pos.get(a)!,
        B = pos.get(b)!,
        C = pos.get(c)!,
        D = pos.get(d)!,
        E = pos.get(e)!,
        F = pos.get(f)!,
        O = pos.get(o)!,
        H = pos.get(h)!;
      expect(dist(vec(A, B), vec(B, E))).toBeLessThan(1e-8);
      expect(dist(vec(A, D), vec(D, F))).toBeLessThan(1e-8);
      expect(dist(vec(E, C), vec(B, D))).toBeLessThan(1e-8);
      expect(dist(vec(C, F), vec(B, D))).toBeLessThan(1e-8);
      expect(dist(mid(E, F), C)).toBeLessThan(1e-8);
      expect(dist(mid(B, D), O)).toBeLessThan(1e-8);
      expect(dist(O, A)).toBeCloseTo(dist(O, C));
      const image = index === 2 ? D : B;
      expect(dist(vec(O, H), vec(A, image))).toBeLessThan(1e-8);
      expect(dist(H, image)).toBeCloseTo(dist(O, A));
      expect(dist(H, mid(index === 2 ? F : E, C))).toBeLessThan(1e-8);
    }
    for (const pos of positions('4c')) {
      const A = pos.get(a)!,
        B = pos.get(b)!,
        C = pos.get(c)!,
        D = pos.get(d)!,
        O = pos.get(o)!,
        G = pos.get(g)!;
      expect(dist(A, G)).toBeCloseTo((2 * dist(A, C)) / 3);
      expect(dist(A, G)).toBeGreaterThan(dist(A, O));
      expect(dist(C, G)).toBeCloseTo(dist(A, C) / 3);
      expect(dist(C, G)).toBeCloseTo((2 * dist(C, O)) / 3);
      expect(dist(C, G) + dist(G, O)).toBeCloseTo(dist(C, O));
      expect(dist(centroid([B, C, D]), G)).toBeLessThan(1e-8);
    }
  },
);

test('the worked examples use their own two circles and the two triangles share the same centroid', () => {
  const fig = help.ladders.tl3Q3b['mtl3Q3b.c_claim'].kinds.idea.picture.figure;
  expect(fig.props.objects.filter(p => 'circle' in p)).toEqual([
    { circle: { centre: 'J', through: 'U' }, style: 'solid' },
    { circle: { centre: 'L', through: 'V' }, style: 'dashed' },
  ]);
  const defs = fig.props.points as unknown as PointDef[];
  for (const pos of positionsOf(makeModel(defs))) {
    expect(dist(pos.get('J')!, pos.get('U')!)).toBeCloseTo(
      dist(pos.get('L')!, pos.get('V')!),
    );
    expect(
      dist(pos.get('T')!, centroid(['V', 'W', 'X'].map(k => pos.get(k)!))),
    ).toBeLessThan(1e-8);
  }
});
