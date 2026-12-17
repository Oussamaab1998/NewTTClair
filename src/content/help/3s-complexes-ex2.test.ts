import { ComplexPlanePropsSchema } from '../../components/complex/complexPlaneSchema';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import { isSetOf } from '../../method/templatesComplexGeo';
import exercise from '../exercises/3s-complexes-ex2.json';
import { solutions } from '../fixtures/complexesEx2';
import help from './3s-complexes-ex2.json';

function method(id: string) {
  return exercise.parts
    .find(p => p.id === id)!
    .groups[0]!.steps.find(s => s.kind === 'method')!;
}
test('the paper, practice and help cover the same thirteen questions', () => {
  const ids = Object.keys(solutions);
  expect(exercise.paper.parts.flatMap(p => p.questions.map(q => q.id))).toEqual(
    ids,
  );
  expect(Object.keys(help.ladders)).toEqual(ids);
  expect(exercise.parts.map(p => p.id)).toEqual(ids);
});

test.each(Object.entries(solutions))(
  '%s accepts both independent practice solutions',
  (id, cases) => {
    const practice = method(id).similar!;
    expect(practice).toHaveLength(2);
    practice.forEach(({ graph }, i) => {
      const g = buildGraphFor(graph, { inputs: {} });
      const { reviews } = reviewSimilar(g, mutationsFor(g), cases[i]!);
      expect(reviews.map(r => r.outcome)).toEqual(g.nodes.map(() => 'credit'));
      expect(reviews.map(r => r.nodeId)).toEqual(g.nodes.map(n => n.id));
    });
  },
);

test.each(Object.entries(help.ladders))(
  '%s shows only separate, read-only models',
  (_id, steps) => {
    const targets = [
      [1, 1],
      [3, 2],
      [0, 3],
      [2, 4],
      [1.5, 2.5],
      [0, 2],
    ];
    for (const { kinds } of Object.values(steps)) {
      for (const { picture } of [kinds.idea, kinds.example]) {
        expect(picture.figure.component).toBe('ComplexPlane');
        const {
          grid,
          place,
          targets: answers,
          points,
        } = ComplexPlanePropsSchema.parse(picture.figure.props);
        expect(place).toEqual([]);
        expect(answers).toBeUndefined();
        expect(points.length).toBeGreaterThan(1);
        for (const p of points) {
          expect(targets).not.toContainEqual([p.re, p.im]);
          expect(p.re).toBeGreaterThanOrEqual(grid.re[0]!);
          expect(p.re).toBeLessThanOrEqual(grid.re[1]!);
          expect(p.im).toBeGreaterThanOrEqual(grid.im[0]!);
          expect(p.im).toBeLessThanOrEqual(grid.im[1]!);
        }
      }
    }
  },
);

test('the two locus descriptions match the actual affixes', () => {
  const { points } = method('cp2Q5a').graph!.args;
  expect(isSetOf(points, 'abs(z-z_B)=abs(z-z_C)', { line: ['A', 'D'] })).toBe(
    true,
  );
  expect(isSetOf(points, 'abs(z-z_B)=abs(z-z_C)', { line: ['B', 'C'] })).toBe(
    false,
  );
  for (const through of ['A', 'B', 'C', 'D', 'K']) {
    expect(
      isSetOf({ ...points, K: '2i' }, 'abs(2z-3-5i)=sqrt(10)', {
        circle: { centre: 'W', through },
      }),
    ).toBe(true);
  }
});
test('the Cartesian proof requires an equivalent intermediate line', () => {
  const graph = buildGraphFor(method('cp2Q4c').graph!, { inputs: {} });
  for (const raw of [
    'abs(z-3-2i)=abs(z-3i) ⟺ y=3x-2',
    '(x-3)^2+(y-2)^2=x^2+(y-3)^2 ⟺ y=3x+2',
  ]) {
    expect(
      evaluateLine({
        graph,
        raw,
        card: 'step1',
        table: mutationsFor(graph),
        credited: new Set(),
        accepted: [],
      }).outcome.kind,
    ).not.toBe('credit');
  }
});
