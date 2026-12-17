import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/2s-gan-4.json';
import errors from '../exercises/2s-gan-4.misconceptions.json';
import trips from '../trips.2s-gan-4.json';
import help from './2s-gan-4.json';
import { solutions } from '../fixtures/2s-gan-4';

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
  ['1a', 0, 'I(4;2)', 'mut.gan4_mid'],
  ['1a', 1, 'AB=100', 'mut.gan4_distance'],
  ['1a', 2, 'IA=10', 'mut.gan4_radius'],
  ['1b', 0, '(x-2)^2+(y-1)^2=5', 'mut.gan4_centre'],
  ['1b', 1, 'x^2+y^2-4x-2y+5=0', 'mut.gan4_expand'],
  ['2a', 0, 'IC=25', 'mut.gan4_ic'],
  ['2a', 1, 'ACB rectangle en A', null],
  ['2b', 0, 'vec(IC)=(4;-3)', 'mut.gan4_vector'],
  ['2b', 1, '-4x+3y+5=0', 'mut.gan4_line'],
  ['2c', 0, 'vec(AB)=(-6;-8)', 'mut.gan4_ab'],
  ['2c', 1, '(IC) // (AB)', null],
  ['3a', 0, '3x+4y-10=0', 'mut.gan4_tangent'],
  ['3b', 0, '-4*1+3*8-20=8', 'mut.gan4_sub'],
  ['3b', 1, 'IE=50', 'mut.gan4_ie'],
  ['3c', 0, 'CE=25', 'mut.gan4_ce'],
  ['3c', 1, 'ICE rectangle isocèle en I', null],
] as const)('%s line %i rejects %s', (q, index, raw, id) => {
  const outcome = mark('gan4Q' + q, index, raw);
  if (id) {
    expect(outcome).toMatchObject({ kind: 'mutation', misconceptionId: id });
    expect(errors.map(e => e.id)).toContain(id);
  } else {
    expect(outcome.kind).toBe('expr_wrong');
  }
});

test('each equation form earns its own credit', () => {
  expect(mark('gan4Q1b', 0, 'x^2+y^2-4x-2y-20=0')).not.toMatchObject({
    kind: 'credit',
    node: { id: 'equation' },
  });
  expect(mark('gan4Q1b', 1, '(x-2)^2+(y-1)^2=25').kind).not.toBe('credit');
});

test('the contact point alone does not pick the tangent', () => {
  expect(mark('gan4Q3a', 0, 'x+y-2=0').kind).not.toBe('credit');
  expect(mark('gan4Q3a', 0, '4x-3y+20=0').kind).toBe('credit');
  expect(mark('gan4Q3b', 0, '0').kind).not.toBe('credit');
});

test('the three drawings reveal only the points available on each board', () => {
  for (const part of exercise.parts) {
    const n = part.id.slice('gan4Q'.length);
    const boards = [part, ...method(part.id).similar];
    expect(boards).toHaveLength(3);
    for (const { figure } of boards) {
      const { points, grid, objects, marks } = figure.spec.props;
      const visible = points.filter(p => !('hidden' in p && p.hidden));
      const names =
        n === '1a'
          ? 'AB'
          : n === '1b'
          ? 'ABI'
          : ['3b', '3c'].includes(n)
          ? 'ABICE'
          : 'ABIC';
      expect(visible.map(p => p.id).join('')).toBe(names);
      expect(objects.some(o => 'circle' in o)).toBe(n !== '1a');
      expect(objects.some(o => 'line' in o)).toBe(names.includes('E'));
      expect(marks).toHaveLength(0);
      expect(grid.x[1]! - grid.x[0]!).toBe(grid.y[1]! - grid.y[0]!);
      for (const pt of visible) {
        if (!('at' in pt) || !pt.at)
          throw new Error('Expected plotted coordinates');
        expect(pt.at[0]).toBeGreaterThan(grid.x[0]!);
        expect(pt.at[0]).toBeLessThan(grid.x[1]!);
        expect(pt.at[1]).toBeGreaterThan(grid.y[0]!);
        expect(pt.at[1]).toBeLessThan(grid.y[1]!);
      }
    }
  }
});

// Recompute the geometry from the displayed coordinates alone. This catches
// a drawing or practice with correct syntax but inconsistent point data.
test.each([0, 1, 2])(
  'diagram %i agrees with the diameter, bisector and tangent',
  index => {
    const paper = exercise.parts.find(p => p.id === 'gan4Q3c')!;
    const { points, grid } = [paper, ...method(paper.id).similar][index]!.figure
      .spec.props;
    function xy(id: string) {
      const p = points.find(pt => pt.id === id)!;
      if (!('at' in p) || !p.at) throw new Error(id);
      return [p.at[0]!, p.at[1]!] as const;
    }
    function delta(from: string, to: string) {
      const [x, y] = xy(from);
      const [u, v] = xy(to);
      return [u - x, v - y] as const;
    }
    function squared(from: string, to: string) {
      const [x, y] = delta(from, to);
      return x * x + y * y;
    }
    expect(delta('A', 'I')).toEqual(delta('I', 'B'));
    const r2 = squared('I', 'A');
    expect(squared('I', 'C')).toBe(r2);
    expect(squared('C', 'A')).toBe(squared('C', 'B'));
    expect(squared('C', 'A') + squared('C', 'B')).toBe(squared('A', 'B'));
    const [a, b] = delta('I', 'C');
    const [dx, dy] = delta('C', 'E');
    expect(a * dx + b * dy).toBe(0);
    expect(squared('C', 'E')).toBe(r2);
    expect(squared('I', 'E')).toBe(2 * r2);
    const [h, k] = xy('I');
    const r = Math.sqrt(r2);
    expect(h - r).toBeGreaterThan(grid.x[0]!);
    expect(h + r).toBeLessThan(grid.x[1]!);
    expect(k - r).toBeGreaterThan(grid.y[0]!);
    expect(k + r).toBeLessThan(grid.y[1]!);
    if (index === 0) expect(xy('E')).toEqual([1, 8]);
  },
);
