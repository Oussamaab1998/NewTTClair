import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { judgeSystemLine } from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/2s-t1-ch05-3.json';
import errors from '../exercises/2s-t1-ch05-3.misconceptions.json';
import trips from '../trips.2s-t1-ch05-3.json';
import help from './2s-t1-ch05-3.json';
import { solutions } from '../fixtures/2s-t1-ch05-3';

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

test('paper, boards, maps and help agree on the eight questions', () => {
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
  ['1a', 0, 'vec(AB)=(-3;-1)', 'ab'],
  ['1a', 1, 'vec(AC)=(3;1)', 'ac'],
  ['1b', 0, 'det(vec(AB),vec(AC))=10', 'det'],
  ['1c', 0, 'D(4;4)', 'point'],
  ['3a', 0, 'AB=10', 'length'],
  ['3a', 1, 'AC=10', 'lengthC'],
  ['3b', 0, 'I(6;8)', 'mid'],
  ['3b', 1, 'vec(AI)=(-2;-2)', 'ai'],
  ['3b', 2, 'vec(BC)=(2;-2)', 'bc'],
] as const)('%s line %i diagnoses %s', (id, index, raw, tag) => {
  const misconceptionId = 'mut.c53_' + tag;
  expect(mark('c53Q' + id, index, raw)).toMatchObject({
    kind: 'mutation',
    misconceptionId,
  });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['1c', 1, 'ABCD parallélogramme'],
  ['2', 0, 'S={(2;1)}'],
  ['3a', 2, 'ABC isocèle en B'],
  ['3b', 3, '(AI) // (BC)'],
  ['4a', 0, 'S={3}'],
  ['4a', 0, 'S={-2}'],
  ['4b', 0, 'm=-2/5'],
  ['4b', 0, 'm=5/2'],
] as const)(
  '%s rejects a wrong or incomplete answer on line %i: %s',
  (id, index, raw) => {
    expect(['mutation', 'expr_wrong', 'mismatch']).toContain(
      mark('c53Q' + id, index, raw).kind,
    );
  },
);

test('the two equal lengths each need their own side name', () => {
  expect(mark('c53Q3a', 1, 'AB=sqrt(10)').kind).not.toBe('credit');
  expect(mark('c53Q3a', 0, 'AC=sqrt(10)')).not.toMatchObject({
    kind: 'credit',
    node: { id: 'coords' },
  });
});

test('the basis coefficients can be obtained by substitution before submitting the pair', () => {
  const graph = buildGraphFor(method('c53Q2').graph, { inputs: {} });
  const spec = graph.nodes[0]!.system!;
  const accepted: string[] = [];
  for (const raw of [
    'y=5-3x',
    'x+3(5-3x)=7',
    '-8x=-8',
    'x=1',
    'y=5-3*1',
    'y=2',
  ]) {
    expect(judgeSystemLine(spec, accepted, raw)).toMatchObject({
      kind: 'accepted',
      final: false,
    });
    accepted.push(raw);
  }
  expect(judgeSystemLine(spec, accepted, 'S={(1;2)}')).toMatchObject({
    kind: 'accepted',
    final: true,
  });
});

test('the figures supply only the given points in the orthonormal frame', () => {
  for (const part of exercise.parts) {
    const m = method(part.id);
    if (m.graph.template !== 'repere_values') continue;
    for (const board of [
      { figure: part.figure, graph: m.graph },
      ...m.similar,
    ]) {
      const args = board.graph.args;
      if (
        !('figure' in board) ||
        !board.figure ||
        !('figure' in args) ||
        !args.figure
      ) {
        throw new Error('Missing figure on ' + part.id);
      }
      const props = board.figure.spec.props;
      expect(props.vectors).toHaveLength(0);
      expect(props.grid).toBeDefined();
      expect(props.points.map(pt => pt.id)).toEqual(['A', 'B', 'C']);
      expect(props.points).toEqual(args.figure.slice(0, 3));
    }
  }
});
