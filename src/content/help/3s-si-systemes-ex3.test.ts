import { GridPlacerPropsSchema } from '../../components/analysis/gridSchema';
import { PartWholeBarPropsSchema } from '../../components/probability2/schemas';
import { cramer } from '../../engine/linearSystem';
import { frac } from '../../engine/rational';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import {
  judgeSystemLine,
  systemRows,
  systemSolution,
} from '../../method/systemLine';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/3s-si-systemes-ex3.json';
import { calculations, practice } from '../fixtures/systemesEx3';
import help from './3s-si-systemes-ex3.json';

function method(id: string) {
  return exercise.parts
    .find(p => p.id === id)!
    .groups[0]!.steps.find(s => s.kind === 'method')!;
}

function system(id: string) {
  return buildGraphFor(method(id).graph!, { inputs: {} }).nodes[0]!.system!;
}

test.each([
  ['sy3Q1a', 0, 'none', 'Droites parallèles distinctes.'],
  ['sy3Q1b', -7, 'unique', 'Droites sécantes.'],
  ['sy3Q1c', 0, 'infinite', 'Droites confondues.'],
] as const)(
  '%s justifies its classification with the actual coefficients',
  (id, d, kind, answer) => {
    const spec = system(id);
    expect(spec.cramer).toBe(true);
    expect(cramer(systemRows(spec)).D).toEqual(frac(d));
    expect(systemSolution(spec).kind).toBe(kind);
    const end = method(id).picks!.find(p => p.id === 'c_conclude')!;
    expect(
      end.cards.filter(c => c.truth === 'true').map(c => c.text.simple),
    ).toEqual([answer]);
  },
);

test('classification uses the same second system without giving its solution pair', () => {
  expect(system('sy3Q1b').equations).toEqual(system('sy3Q2').equations);
  const middle = method('sy3Q1b').picks!.find(p => p.id === 'c_solve')!;
  expect(middle.cards.find(c => c.truth === 'true')?.text).toMatchObject({
    math: 'D=-\\val{n7}',
  });
  expect(method('sy3Q1b').builtFrames).toEqual([]);
});

test.each(Object.entries(calculations))(
  '%s accepts intermediate equations and only finishes on the solution set',
  (id, lines) => {
    const spec = system(id);
    lines.forEach((line, i) => {
      expect(judgeSystemLine(spec, lines.slice(0, i), line)).toEqual({
        kind: 'accepted',
        final: i === lines.length - 1,
      });
    });
  },
);

test.each([
  ['sy3Q1a', 'D=8', 'sys_det_plus'],
  ['sy3Q1a', '-4x+2y=3', 'sys_rhs_not_multiplied'],
  ['sy3Q1b', 'Dx=-7', 'sys_cramer_column'],
  ['sy3Q2', 'x=5+3y', 'sys_sign_moved'],
  ['sy3Q3', 'S={(21;24)}', 'sys_couple_swapped'],
])('%s recognises the specific error in %s', (id, line, slip) => {
  expect(judgeSystemLine(system(id), [], line)).toMatchObject({
    kind: 'wrong',
    slip,
  });
});

test('a single example cannot describe the whole family', () => {
  const spec = system('sy3Q1c');
  expect(judgeSystemLine(spec, [], '(3;0)')).toEqual({
    kind: 'accepted',
    final: false,
  });
  expect(judgeSystemLine(spec, [], 'S={(3;0)}').kind).toBe('wrong');
  expect(judgeSystemLine(spec, [], 'S={(2y-3;y),y∈ℝ}').kind).toBe('wrong');
});

test('both the number sold and the takings constrain the ticket counts', () => {
  const spec = system('sy3Q3');
  expect(spec.unknowns).toEqual(['a', 'b']);
  const pairs = [];
  for (let a = 0; a <= 45; a++) {
    const b = 45 - a;
    if (6 * a + 4 * b === 228) pairs.push([a, b]);
  }
  expect(pairs).toEqual([[24, 21]]);
  expect(systemSolution(spec)).toMatchObject({
    kind: 'unique',
    values: pairs[0]!.map(v => frac(v)),
  });
  for (const line of ['a+b=228', '4a+6b=228', '6a+4b=45']) {
    expect(judgeSystemLine(spec, [], line).kind).toBe('wrong');
  }
});

test.each(Object.entries(practice))(
  '%s checks both practice variants independently',
  (id, answers) => {
    const variants = method(id).similar!;
    expect(variants).toHaveLength(2);
    variants.forEach(({ graph }, i) => {
      const g = buildGraphFor(graph, { inputs: {} });
      const lines = answers[i]!;
      const { reviews } = reviewSimilar(g, mutationsFor(g), lines);
      expect(reviews.at(-1)).toMatchObject({
        outcome: 'credit',
        nodeId: 'system',
      });
      lines.forEach((line, k) =>
        expect(
          judgeSystemLine(g.nodes[0]!.system!, lines.slice(0, k), line),
        ).toEqual({ kind: 'accepted', final: k === lines.length - 1 }),
      );
    });
  },
);

test.each(Object.entries(help.ladders))(
  '%s uses labelled examples separate from the main problem',
  (id, frames) => {
    const picks = method(id).picks!;
    expect(Object.keys(frames)).toHaveLength(
      picks.length + method(id).builtFrames!.length,
    );
    for (const { kinds } of Object.values(frames)) {
      for (const { picture } of [kinds.idea, kinds.example]) {
        const { component, props } = picture.figure;
        if (id === 'sy3Q3') {
          expect(component).toBe('PartWholeBar');
          const bar = PartWholeBarPropsSchema.parse(props);
          expect(bar.mode).toBe('feedback');
          expect(['12', '49']).toContain(bar.whole);
          continue;
        }
        expect(component).toBe('GridPlacer');
        const grid = GridPlacerPropsSchema.parse(props);
        expect(grid.targets).toBeUndefined();
        const [, x, y] = /^P\((-?\d+);(-?\d+)\)$/.exec(grid.placed!)!;
        const hits = grid.lines.filter(
          line => line.y0 + line.slope! * (Number(x) - line.x0) === Number(y),
        );
        expect(hits).toHaveLength(id === 'sy3Q1a' ? 1 : grid.lines.length);
        expect([Number(x), Number(y)]).not.toEqual([2, 1]);
      }
    }
  },
);
