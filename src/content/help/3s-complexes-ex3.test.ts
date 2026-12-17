import { ComplexPlanePropsSchema } from '../../components/complex/complexPlaneSchema';
import { sameAngle } from '../../engine/complex';
import { complexRefValues } from '../../method/complexLine';
import exercise from '../exercises/3s-complexes-ex3.json';
import help from './3s-complexes-ex3.json';

const boards = Object.entries(help.ladders);
const root3 = Math.sqrt(3);
const paperPoints = [
  [root3, 1],
  [1, -1],
  [2, 2 * root3],
  [root3 + 1, 1 - root3],
  [(root3 - 1) / 2, (root3 + 1) / 2],
] as const;

test.each(boards)(
  '%s has read-only pictures with their own named points',
  (_id, steps) => {
    for (const { kinds } of Object.values(steps)) {
      for (const { picture } of [kinds.idea, kinds.example]) {
        expect(picture.figure.component).toBe('ComplexPlane');
        const { points, place, targets } = ComplexPlanePropsSchema.parse(
          picture.figure.props,
        );
        expect(place).toEqual([]);
        expect(targets).toBeUndefined();
        expect(points.some(p => p.id === 'P')).toBe(true);
        for (const p of points) {
          expect(
            paperPoints.some(([x, y]) => Math.hypot(x - p.re, y - p.im) < 1e-9),
          ).toBe(false);
        }
        const unit = points.find(p => p.id === 'U');
        if (unit) {
          const p = points.find(point => point.id === 'P')!;
          expect(Math.hypot(unit.re, unit.im)).toBeCloseTo(1);
          expect(Math.atan2(unit.im, unit.re)).toBeCloseTo(
            Math.atan2(p.im, p.re),
          );
        }
      }
    }
  },
);

// An equivalent angle written differently would give away the answer too.
// Compare the worked angles modulo a turn with the main and both practice graphs.
test.each(boards)('%s uses other angles in examples', (q, steps) => {
  const method = exercise.parts
    .find(p => p.id === q)!
    .groups[0]!.steps.find(s => s.kind === 'method')!;
  const graphs = [method.graph!, ...method.similar!.map(s => s.graph)];
  const angles = graphs.flatMap(g =>
    g.args.steps.flatMap(s => {
      if (!('angle' in s && s.angle)) return [];
      const value = complexRefValues({ ref: s.goals[0]! });
      expect(value).toHaveLength(1);
      return [value![0]!.re];
    }),
  );
  const examples = Object.values(steps).flatMap(l => [
    ...l.example.lines,
    ...l.kinds.idea.example.lines,
  ]);
  const found = examples.flatMap(({ math }) => [
    ...math.matchAll(/\\equiv\s*(-?)\\frac\{(\d*)\\pi\}\{(\d+)\}/g),
  ]);
  expect(found.length > 0).toBe(angles.length > 0);
  for (const [, sign, num, den] of found) {
    const angle =
      ((sign === '-' ? -1 : 1) * Number(num || 1) * Math.PI) / Number(den);
    expect(angles.some(target => sameAngle(angle, target))).toBe(false);
  }
});
