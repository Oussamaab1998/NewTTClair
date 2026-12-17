import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/1s-repere-1.json';
import errors from '../exercises/1s-repere-1.misconceptions.json';
import trips from '../trips.1s-repere-1.json';
import help from './1s-repere-1.json';
import { solutions } from '../fixtures/1s-repere-1';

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

test('paper, boards, maps and help agree on the fifteen questions', () => {
  const ids = Object.keys(solutions);
  expect(ids).toHaveLength(15);
  expect(exercise.paper.parts.map(p => p.questions.length)).toEqual([6, 9]);
  expect(
    Object.values(help.ladders).flatMap(q => Object.values(q)),
  ).toHaveLength(54);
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
  ['rp1Q1ai', 0, '-3+4=-7'],
  ['rp1Q1ai', 1, '1-3/2*4=7'],
  ['rp1Q1aii', 0, 'A(-3) B(1) C(-4)'],
  ['rp1Q1b', 0, '1-(-3)=-4'],
  ['rp1Q1b', 1, '-3-(-5)=-2'],
  ['rp1Q1b', 2, '1-(-5)=-6'],
  ['rp1Q2ai', 0, '(1-5)/2=-4'],
  ['rp1Q2ai', 1, '-3-(-2)=1'],
  ['rp1Q2ai', 2, '1-(-2)=-3'],
  ['rp1Q2aii', 0, 'k=-3'],
  ['rp1Q2b', 0, 'S={1}'],
  ['rp1Q3', 0, 'vec(PQ)=(-4;-1)'],
  ['rp1Q3', 1, 'vec(QR)=(-1;-4)'],
  ['rp1Q4a', 0, 'S=(2;0)'],
  ['rp1Q4b', 0, 'H=(3;1)'],
  ['rp1Q5ai', 0, 'PQ=sqrt(15)'],
  ['rp1Q5ai', 1, 'QR=17'],
  ['rp1Q5aii', 0, 'PR=10'],
  ['rp1Q5aii', 1, 'QS=6'],
  ['rp1Q5b', 0, 'PQRS carré'],
  ['rp1Q5c', 0, '5sqrt(2)*3sqrt(2)/2=30'],
  ['rp1Q6a', 0, 'x=11'],
  ['rp1Q6b', 0, 'R=(8;6)'],
  ['rp1Q6b', 1, 'T = P*R'],
] as const)('%s rejects error on written step %i (%s)', (id, index, raw) => {
  const out = mark(id, index, raw);
  expect(['mutation', 'mismatch', 'expr_wrong']).toContain(out.kind);
  if (out.kind === 'mutation') {
    expect(errors.map(e => e.id)).toContain(out.misconceptionId);
  }
});
test('the three abscissas use a graduated line, with B at the unit point', () => {
  const m = method('rp1Q1aii');
  expect(m.graph.args).toMatchObject({ axis: { from: -6, to: 2, step: 1 } });
  expect(mark('rp1Q1aii', 0, 'C(-5) A(-3) B(1)').kind).toBe('credit');
  expect(mark('rp1Q1aii', 0, 'A(-3) B(0) C(-5)').kind).toBe('expr_wrong');
});
test('a length cannot replace a signed coefficient, and both directions from K are needed', () => {
  expect(mark('rp1Q2ai', 1, '-3-(-2)=1').kind).not.toBe('credit');
  expect(mark('rp1Q2aii', 0, 'k=1/3').kind).not.toBe('credit');
  expect(mark('rp1Q2b', 0, 'S={-5}').kind).not.toBe('credit');
  expect(mark('rp1Q2b', 0, 'S={1;-5}').kind).toBe('credit');
});
test('equal side lengths still require the intended segment on each line', () => {
  expect(mark('rp1Q5ai', 1, 'QR=sqrt(1+16)=sqrt(17)')).toMatchObject({
    kind: 'credit',
    node: { id: 'coords2' },
  });
  expect(mark('rp1Q5ai', 1, 'PQ=sqrt(16+1)=sqrt(17)').kind).not.toBe('credit');
});
test('neither the fourth vertex nor the centre is drawn in advance', () => {
  for (const [id, omit] of [
    ['rp1Q4a', ['S', 'D']],
    ['rp1Q4b', ['H', 'I']],
  ] as const) {
    const part = exercise.parts.find(p => p.id === id)!;
    const figures = [
      part.figure,
      ...method(id).similar.map(p => ('figure' in p ? p.figure : undefined)),
    ];
    expect(figures).toHaveLength(3);
    for (const figure of figures) {
      expect(figure?.spec.component).toBe('GeometryCanvas');
      for (const name of omit)
        expect(figure?.spec.props.points.map(p => p.id)).not.toContain(name);
    }
  }
});
test.each([0, 1, 2])(
  'independent distance and midpoint checks for version %i',
  i => {
    function figure(id: string) {
      const m = method(id);
      const g = i === 0 ? m.graph : m.similar[i - 1]!.graph;
      const args = g.args;
      if (!('figure' in args) || !args.figure) throw Error('Missing figure');
      return args.figure.map(p => p.at);
    }
    const [a, b, c, d] = figure('rp1Q5b');
    const sq = (u: number[], v: number[]) =>
      (u[0]! - v[0]!) ** 2 + (u[1]! - v[1]!) ** 2;
    expect(sq(a!, b!)).toBe(sq(c!, d!));
    expect(sq(a!, b!) === sq(b!, c!)).toBe(i !== 2);
    expect(sq(a!, c!) === sq(b!, d!)).toBe(i === 2);
    if (i === 0) {
      expect(sq(a!, b!)).toBe(17);
      expect(Math.sqrt(sq(a!, c!) * sq(b!, d!)) / 2).toBe(15);
    }
    const pts = figure('rp1Q6b');
    const end = pts[pts.length - 1]!;
    expect(pts[pts.length - 2]).toEqual(
      pts[0]!.map((v, j) => (v + end[j]!) / 2),
    );
  },
);

test.each([
  ['1ai', ['-7', '7']],
  ['1b', ['-4', '-2', '-6']],
  ['2ai', ['-4', '1', '-3']],
  ['3', ['vec(PQ)=(-4;-1)', 'vec(QR)=(-1;-4)']],
  ['4a', ['S=(2;0)']],
  ['4b', ['H=(3;1)']],
  ['5ai', ['PQ=sqrt(15)', 'QR=17']],
  ['5aii', ['PR=10', 'QS=6']],
  ['5c', ['30']],
  ['6b', ['R=(8;6)']],
] as const)(
  '%s attaches feedback to the specific wrong result',
  (id, lines) => {
    lines.forEach((raw, index) => {
      const misconceptionId = 'mut.rp1_' + id + 'w' + index;
      expect(mark('rp1Q' + id, index, raw)).toMatchObject({
        kind: 'mutation',
        misconceptionId,
      });
      expect(errors.find(e => e.id === misconceptionId)?.why).toBeTruthy();
    });
  },
);
