import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/1s-somvec-2.json';
import errors from '../exercises/1s-somvec-2.misconceptions.json';
import trips from '../trips.1s-somvec-2.json';
import help from './1s-somvec-2.json';
import { solutions } from '../fixtures/1s-somvec-2';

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

test('paper, boards, maps and help agree on the six questions', () => {
  const ids = Object.keys(solutions);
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
  ['1u', 0, 'vec(AB)+vec(CA)+vec(BC)=vec(AC)', 'mut.sv2_loop'],
  ['1vw', 0, 'vec(MB)-vec(MA)+vec(BC)=vec(CA)', 'mut.sv2_diff'],
  ['1vw', 1, 'vec(AB)-vec(CB)-vec(DC)=vec(DA)', 'mut.sv2_twice'],
  ['2a', 0, 'ABCD parallélogramme', 'mut.sv2_first'],
  ['2b', 0, 'vec(AE)=vec(BC)', 'mut.sv2_equal'],
  ['2b', 1, 'AECB parallélogramme', 'mut.sv2_second'],
  ['2c', 0, 'vec(BD)=vec(CA)', 'mut.sv2_bd'],
  ['2c', 1, 'vec(BE)=vec(AC)', 'mut.sv2_be'],
  ['2c', 2, 'D = B*E', 'mut.sv2_middle'],
  ['3', 0, 'vec(ED)=2vec(CA)', 'mut.sv2_double'],
  ['3', 1, '(ED) ⟂ (AC)', 'mut.sv2_parallel'],
  ['3', 2, 'ED=AC', 'mut.sv2_length'],
] as const)('%s line %i diagnoses %s', (n, i, raw, misconceptionId) => {
  expect(mark('sv2Q' + n, i, raw)).toMatchObject({
    kind: 'mutation',
    misconceptionId,
  });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['1u', 0, 'vec(AB)+vec(CA)+vec(BC)=vec(0)'],
  ['1vw', 0, 'vec(MB)-vec(MA)+vec(BC)=vec(AC)'],
  ['1vw', 1, 'vec(AB)-vec(CB)-vec(DC)=vec(AD)'],
  ['2b', 0, 'vec(AE)=vec(CB)'],
  ['2c', 0, 'vec(BD)=vec(AC)'],
  ['2c', 1, 'vec(BE)=vec(CA)'],
  ['3', 0, 'vec(ED)=2vec(AC)'],
] as const)('%s line %i requires intermediate steps for %s', (n, i, raw) => {
  expect(mark('sv2Q' + n, i, raw).kind).toBe('skipped');
});

test('arbitrary points stay free until the triangle construction starts', () => {
  for (const part of exercise.parts) {
    const m = method(part.id);
    for (const { figure, graph } of [
      { figure: part.figure, graph: m.graph },
      ...m.similar,
    ]) {
      const props = figure.spec.props;
      expect(props).not.toHaveProperty('grid');
      expect(props.marks).toHaveLength(0);
      expect(props.points).toEqual(graph.args.figure);
      if (part.id.startsWith('sv2Q1')) {
        expect(props.points).toHaveLength(5);
        expect(props.objects).toHaveLength(0);
        expect(props.points.every(p => 'free' in p && p.free)).toBe(true);
      } else {
        expect(props.points.filter(p => 'free' in p && p.free)).toHaveLength(3);
      }
    }
  }
});

test.each(['ABCDE', 'PQRST', 'KLNHF'])(
  'the translations in %s give both parallelograms, the midpoint and the doubled length',
  names => {
    const index = ['ABCDE', 'PQRST', 'KLNHF'].indexOf(names);
    const [a, b, c, d, e] = names.split('') as [
      string,
      string,
      string,
      string,
      string,
    ];
    for (const part of exercise.parts.slice(2)) {
      const { points } = [part, ...method(part.id).similar][index]!.figure.spec
        .props;
      const positions = new Map<string, [number, number]>();
      function delta(from: string, to: string) {
        const [x, y] = positions.get(from)!;
        const [u, v] = positions.get(to)!;
        return [u - x, v - y] as const;
      }
      for (const p of points) {
        if ('at' in p && p.at) positions.set(p.id, [p.at[0]!, p.at[1]!]);
        else if ('translate' in p && p.translate) {
          const { of, by } = p.translate;
          const [x, y] = positions.get(of)!;
          const [dx, dy] = delta(by[0]!, by[1]!);
          positions.set(p.id, [x + dx, y + dy]);
        } else throw new Error('Unexpected point construction');
      }
      const [x, y] = delta(a, c);
      const [u, v] = delta(a, b);
      expect(u * y - v * x).not.toBe(0);
      if (part.id !== 'sv2Q2b' || index === 0)
        expect(delta(b, d)).toEqual([x, y]);
      if (part.id !== 'sv2Q2a') {
        expect(delta(a, e)).toEqual(delta(c, b));
        expect(delta(b, e)).toEqual(delta(c, a));
      }
      if (part.id === 'sv2Q2c' || part.id === 'sv2Q3') {
        expect(delta(e, b)).toEqual(delta(b, d));
        const [r, s] = delta(e, d);
        expect([r, s]).toEqual([2 * x, 2 * y]);
        expect(r * y - s * x).toBe(0);
        expect(r * r + s * s).toBe(4 * (x * x + y * y));
      }
    }
  },
);
