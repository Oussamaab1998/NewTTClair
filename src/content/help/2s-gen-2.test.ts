import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/2s-gen-2.json';
import errors from '../exercises/2s-gen-2.misconceptions.json';
import trips from '../trips.2s-gen-2.json';
import help from './2s-gen-2.json';
import { solutions } from '../fixtures/2s-gen-2';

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

test('paper, boards, maps and help agree on the seven questions', () => {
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

test.each([
  ['1a', '2x^2+36', 'double'],
  ['1b', '24x-4x^2', 'half'],
  ['1c', '18', 'cancel'],
  ['2a', '2(a-b)(a+b+6)', 'minus'],
  ['3a', '2(x+3)^2', 'square'],
  ['3b', '2', 'invert'],
])('%s identifies the mistake in %s', (q, raw, name) => {
  const misconceptionId = 'mut.ge2_' + name;
  expect(mark('ge2Q' + q, 0, raw)).toMatchObject({
    kind: 'mutation',
    misconceptionId,
  });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['1a', '2x^2-12x+36'],
  ['1b', '12x-2x^2'],
  ['1c', '36'],
  ['2a', '2(a-b)(a+b-6)'],
  ['3a', '2(x-3)^2'],
])('%s requires working before the printed result', (q, raw) => {
  expect(mark('ge2Q' + q, 0, raw).kind).toBe('skipped');
});

test('checks both directions and the equality case at the minimum', () => {
  expect(mark('ge2Q2b', 0, 'f(a)-f(b)<=0').kind).not.toBe('credit');
  expect(mark('ge2Q2b', 1, 'f(a)-f(b)>=0').kind).not.toBe('credit');
  expect(mark('ge2Q3a', 1, '2(x-3)^2>0').kind).not.toBe('credit');
});

test('the table gives the actual heights, including both endpoints', () => {
  const table = method('ge2Q2b').picks[0]!.cards;
  const right = table.filter(c => c.truth === 'true');
  expect(right).toHaveLength(1);
  const area = (x: number) => x * x + (6 - x) * (6 - x);
  const [a, b, c] = [0, 3, 6].map(x => '\\val{n' + area(x) + '}');
  expect(right[0]!.text).toEqual({
    math: String.raw`x:\val{n0},\val{n3},\val{n6}\quad S:${a}\;\searrow\;${b}\;\nearrow\;${c}`,
  });
  expect(right[0]!.copy).toContain([a, '↘', b, '↗', c].join(' '));
  for (let x = 0; x <= 6; x += 0.25) {
    expect(area(x) + (4 * x * (6 - x)) / 2).toBe(36);
    expect(area(x) - 18).toBe(2 * (x - 3) ** 2);
  }
});

test('the figure marks equal offsets in order without revealing the minimum', () => {
  const points = exercise.parts[0]!.figure!.spec.props.points;
  const xy = (id: string) => points.find(p => p.id === id)!.at;
  const distance = (u: string, v: string) =>
    Math.hypot(xy(u)[0]! - xy(v)[0]!, xy(u)[1]! - xy(v)[1]!);
  const offset = distance('A', 'M');
  const side = distance('A', 'B');
  expect(offset).toBeGreaterThan(0);
  expect(offset).toBeLessThan(side);
  expect(offset).not.toBe(side / 2);
  for (const [start, point, end] of ['AMB', 'BNC', 'CPD', 'DQA']) {
    expect(distance(start!, point!)).toBe(offset);
    expect(distance(point!, end!)).toBe(side - offset);
  }
});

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
