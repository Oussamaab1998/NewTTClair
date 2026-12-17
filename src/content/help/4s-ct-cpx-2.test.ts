import { ComplexPlanePropsSchema } from '../../components/complex/complexPlaneSchema';
import { isSetOf } from '../../method/templatesComplexGeo';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/4s-ct-cpx-2.json';
import errors from '../exercises/4s-ct-cpx-2.misconceptions.json';
import { MethodStepSchema } from '../schema';
import trips from '../trips.4s-ct-cpx-2.json';
import help from './4s-ct-cpx-2.json';

// Written submissions for the paper and the two independent practice sets.
const solutions: Record<string, [string[], string[], string[]]> = {
  cx2Q1a: [
    ['1-(3+4i)+(-1+10i)+3-6i=0'],
    ['2^3-(4+6i)*2^2+(-7+22i)*2+22-20i=0'],
    ['(-1)^3+(4+5i)*(-1)^2+(-1+8i)*(-1)-4+3i=0'],
  ],
  cx2Q1b1: [['1-(3+4i)=-2-4i'], ['2-(4+6i)=-2-6i'], ['(4+5i)-1=3+5i']],
  cx2Q1b2: [['-(3-6i)=-3+6i'], ['-(22-20i)/2=-11+10i'], ['(-4+3i)/1=-4+3i']],
  cx2Q1b3: [
    ['(-3+6i)-(-2-4i)=-1+10i'],
    ['(-11+10i)-2*(-2-6i)=-7+22i'],
    ['(-4+3i)+(3+5i)=-1+8i'],
  ],
  cx2Q1b4: [
    ['z^3-(3+4i)z^2+(-1+10i)z+3-6i=(z-1)*(z^2-(2+4i)z-3+6i)'],
    ['z^3-(4+6i)z^2+(-7+22i)z+22-20i=(z-2)*(z^2-(2+6i)z-11+10i)'],
    ['z^3+(4+5i)z^2+(-1+8i)z-4+3i=(z+1)*(z^2+(3+5i)z-4+3i)'],
  ],
  cx2Q1c1: [
    ['(2-2i)^2=4-8i+4i^2=-8i'],
    ['(4-2i)^2=16-16i+4i^2=12-16i'],
    ['(3+3i)^2=9+18i+9i^2=18i'],
  ],
  cx2Q1c2: [
    ['Δ=(2+4i)^2-4*(-3+6i)=-8i', 'δ=2-2i', 'S={2+i;3i}'],
    ['Δ=(2+6i)^2-4*(-11+10i)=12-16i', 'δ=4-2i', 'S={3+2i;-1+4i}'],
    ['Δ=(3+5i)^2-4*(-4+3i)=18i', 'δ=3+3i', 'S={-i;-3-4i}'],
  ],
  cx2Q1c3: [['S={1;2+i;3i}'], ['S={2;3+2i;-1+4i}'], ['S={-1;-i;-3-4i}']],
  cx2Q2a: [
    ['(z_C-z_B)*conj(z_A-z_B)=-4i', 'ABC rectangle en B'],
    ['(z_C-z_B)*conj(z_A-z_B)=-10i', 'ABC rectangle en B'],
    ['(z_C-z_B)*conj(z_A-z_B)=6i', 'ABC rectangle en B'],
  ],
  cx2Q2b: [
    ['z_A+z_C-z_B=-1+2i', 'ABCD rectangle'],
    ['z_A+z_C-z_B=-2+2i', 'ABCD rectangle'],
    ['z_A+z_C-z_B=-4-3i', 'ABCD rectangle'],
  ],
  cx2Q2c: [
    ['abs(-1-i)*abs(-2+2i)=4'],
    ['abs(-1-2i)*abs(-4+2i)=10'],
    ['abs(-1+i)*abs(-3-3i)=6'],
  ],
  cx2Q3a1: [
    ['(z_A+z_C)/2=(1+3i)/2', 'abs(z_C-z_A)/2=sqrt(10)/2'],
    ['(z_A+z_C)/2=(1+4i)/2', 'abs(z_C-z_A)/2=5/2'],
    ['(z_A+z_C)/2=-2-2i', 'abs(z_C-z_A)/2=sqrt(5)'],
  ],
  cx2Q3a2: [
    [],
    ['abs(z_C-z_A)=5', 'abs(z_B-(z_A+z_C)/2)=5/2'],
    ['abs(z_C-z_A)=sqrt(20)', 'abs(z_B-(z_A+z_C)/2)=sqrt(5)'],
  ],
  cx2Q3b: [
    ['abs(2*z_B-1-3i)=sqrt(10)', 'abs(2*z_D-1-3i)=sqrt(10)'],
    ['abs(2*z_B-1-4i)=5', 'abs(2*z_D-1-4i)=3'],
    ['abs(2*z_B+4+4i)=6', 'abs(2*z_D+4+4i)=sqrt(20)'],
  ],
};
const methods = new Map(
  exercise.parts.map(
    p =>
      [
        p.id,
        MethodStepSchema.parse(
          p.groups[0]!.steps.find(s => s.kind === 'method'),
        ),
      ] as const,
  ),
);

function method(id: string) {
  return methods.get(id)!;
}

function mark(id: string, index: number, raw: string) {
  const graph = buildGraphFor(method(id).graph!, { inputs: {} });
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

test('paper, boards, maps and help agree on the fourteen boards', () => {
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
      const source = buildGraphFor(method(from).graph!, { inputs: {} });
      expect(source.nodes.map(n => n.id)).toContain(node);
    }
  }
});

test.each(Object.entries(solutions))(
  '%s credits every written answer on its own card and both practices',
  (id, [paper, ...practice]) => {
    const m = method(id);
    const graph = buildGraphFor(m.graph!, { inputs: {} });
    expect(m.builtFrames).toEqual(graph.nodes.map(n => 'c_' + n.planCard));
    expect(paper).toHaveLength(graph.nodes.length);
    paper.forEach((raw, i) =>
      expect(mark(id, i, raw)).toMatchObject({
        kind: 'credit',
        node: { id: graph.nodes[i]!.id },
      }),
    );
    expect(m.similar).toHaveLength(2);
    m.similar!.forEach(({ graph: spec }, i) => {
      const g = buildGraphFor(spec, { inputs: {} });
      const { reviews } = reviewSimilar(g, mutationsFor(g), practice[i]!);
      expect(reviews.map(r => r.outcome)).toEqual(g.nodes.map(() => 'credit'));
      expect(reviews.map(r => r.nodeId)).toEqual(g.nodes.map(n => n.id));
    });
  },
);

test('each choice has one answer and named feedback on both distractors', () => {
  const picks = exercise.parts.flatMap(p => method(p.id).picks!);
  expect(picks).toHaveLength(28);
  for (const pick of picks) {
    expect(pick.cards.filter(c => c.truth === 'true')).toHaveLength(1);
    expect(pick.cards).toHaveLength(3);
    for (const card of pick.cards) {
      if (card.truth === 'false')
        expect(errors.map(e => e.id)).toContain(card.misconceptionId);
    }
  }
});

test.each([
  ['cx2Q1b1', 0, '1-(3+4i)=-4-4i', 'coef'],
  ['cx2Q1b2', 0, '-(3-6i)=3-6i', 'constant'],
  ['cx2Q1b3', 0, '(-3+6i)-(-2-4i)=1-10i', 'check'],
  ['cx2Q1c1', 0, '(2-2i)^2=8-8i', 'square'],
  ['cx2Q2a', 0, '(z_C-z_B)*conj(z_A-z_B)=4i', 'orth'],
  ['cx2Q2b', 0, 'z_A+z_C-z_B=1-2i', 'fourth'],
  ['cx2Q2c', 0, 'abs(-1-i)*abs(-2+2i)=2', 'area'],
  ['cx2Q3a1', 0, '(z_A+z_C)/2=1+3i', 'middle'],
  ['cx2Q3a1', 1, 'abs(z_C-z_A)/2=sqrt(10)', 'radius'],
] as const)('%s line %i diagnoses %s', (id, i, raw, slip) => {
  const misconceptionId = 'mut.cx2_' + slip;
  expect(mark(id, i, raw)).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['cx2Q1a', 0, '1-(3+4i)+(-1+10i)+3-6i=1'],
  ['cx2Q1b4', 0, 'z^3-(3+4i)z^2+(-1+10i)z+3-6i=(z+1)*(z^2-(2+4i)z-3+6i)'],
  ['cx2Q1c1', 0, '(2-2i)^2=-8i'],
  ['cx2Q1c2', 0, 'Δ=8i'],
  ['cx2Q1c2', 1, 'δ=2+2i'],
  ['cx2Q1c2', 2, 'S={1;2+i;3i}'],
  ['cx2Q1c3', 0, 'S={2+i;3i}'],
  ['cx2Q1c3', 0, 'S={1;2-i;3i}'],
  ['cx2Q2a', 1, 'ABC rectangle en A'],
  ['cx2Q2b', 1, 'ABCD carré'],
  ['cx2Q2b', 1, 'ABDC rectangle'],
  ['cx2Q3b', 0, 'abs(2*z_B-1-3i)=sqrt(10)/2'],
  ['cx2Q3b', 1, 'abs(2*z_D-1-3i)=sqrt(10)/2'],
] as const)(
  '%s rejects a wrong or incomplete answer at index %i (%s)',
  (id, i, raw) => {
    expect(mark(id, i, raw).kind).not.toBe('credit');
  },
);

function afterAnswer(id: string) {
  const m = method(id);
  const extra = m.extras[0]!;
  expect(extra.after).toBe(m.plan.cards.at(-1)!.id);
  const stage = extra.stages[0]!;
  if (stage.type !== 'component') throw new Error('Missing figure');
  expect(stage.component.component).toBe('ComplexPlane');
  return ComplexPlanePropsSchema.parse(stage.component.props);
}
test('the fourth vertex only appears after the construction', () => {
  expect(method('cx2Q2a').graph.args.points).not.toHaveProperty('D');
  expect(afterAnswer('cx2Q2a').points.map(p => p.id)).toEqual(['A', 'B', 'C']);
  const m = method('cx2Q2b');
  expect(m.graph.args.points).toMatchObject({ D: 'z_A+z_C-z_B' });
  expect(afterAnswer('cx2Q2b').points).toEqual([
    { id: 'A', re: 1, im: 0 },
    { id: 'B', re: 2, im: 1 },
    { id: 'C', re: 0, im: 3 },
    { id: 'D', re: -1, im: 2 },
  ]);
});
test('the diameter card and the diagram agree with the original locus', () => {
  const points = { A: '1', B: '2+i', C: '3i', D: '-1+2i' };
  const condition = 'abs(2z-1-3i)=sqrt(10)';
  expect(isSetOf(points, condition, { diameter: ['A', 'C'] })).toBe(true);
  expect(isSetOf(points, condition, { diameter: ['A', 'B'] })).toBe(false);
  expect(isSetOf(points, condition, { line: ['A', 'C'] })).toBe(false);
  const card = method('cx2Q3a2')
    .picks.find(p => p.id === 'c_set')!
    .cards.find(c => c.truth === 'true')!;
  expect(card.text.simple).toContain('[AC]');
  for (const id of ['cx2Q3a2', 'cx2Q3b']) {
    const { objects, points: drawn } = afterAnswer(id);
    expect(objects).toContainEqual({ circle: { centre: 'W', through: 'A' } });
    const centre = drawn.find(p => p.id === 'W')!;
    expect(centre).toMatchObject({ re: 0.5, im: 1.5 });
    const vertices = drawn.filter(p => p.id !== 'W');
    expect(vertices.map(p => p.id)).toEqual(['A', 'B', 'C', 'D']);
    for (const { re, im } of vertices)
      expect((2 * re - 1) ** 2 + (2 * im - 3) ** 2).toBe(10);
  }
});
test('all 47 steps have separate read-only examples on the complex plane', () => {
  const ladders = Object.values(help.ladders).flatMap(steps =>
    Object.values(steps),
  );
  expect(ladders).toHaveLength(47);
  for (const step of ladders) {
    expect(step.questions).toHaveLength(3);
    for (const { picture } of [step.kinds.idea, step.kinds.example]) {
      expect(picture.figure.component).toBe('ComplexPlane');
      const { points, grid, targets, place } = ComplexPlanePropsSchema.parse(
        picture.figure.props,
      );
      expect(place).toEqual([]);
      expect(targets).toBeUndefined();
      for (const p of points) {
        expect(['A', 'B', 'C', 'D']).not.toContain(p.id);
        expect(p.re).toBeGreaterThanOrEqual(grid.re[0]!);
        expect(p.re).toBeLessThanOrEqual(grid.re[1]!);
        expect(p.im).toBeGreaterThanOrEqual(grid.im[0]!);
        expect(p.im).toBeLessThanOrEqual(grid.im[1]!);
      }
    }
  }
});
