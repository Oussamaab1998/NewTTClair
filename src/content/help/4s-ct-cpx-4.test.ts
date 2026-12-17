import { ComplexPlanePropsSchema } from '../../components/complex/complexPlaneSchema';
import { isSetOf } from '../../method/templatesComplexGeo';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/4s-ct-cpx-4.json';
import errors from '../exercises/4s-ct-cpx-4.misconceptions.json';
import { MethodStepSchema } from '../schema';
import trips from '../trips.4s-ct-cpx-4.json';
import help from './4s-ct-cpx-4.json';

// Written submissions for the paper and the two independent practice sets.
const solutions: Record<string, [string[], string[], string[]]> = {
  cx4Q1a: [
    [
      'abs(1+i*sqrt(3))=2',
      'arg(1+i*sqrt(3))≡π/3[2π]',
      '1+i*sqrt(3)=2*e^(i*(π/3))',
    ],
    ['abs(sqrt(3)+i)=2', 'arg(sqrt(3)+i)≡π/6[2π]', 'sqrt(3)+i=2*e^(i*(π/6))'],
    [
      'abs(-1+sqrt(3)*i)=2',
      'arg(-1+sqrt(3)*i)≡2π/3[2π]',
      '-1+sqrt(3)*i=2*e^(i*(2π/3))',
    ],
  ],
  cx4Q1b: [
    ['abs(sqrt(3)-i)=2', 'arg(sqrt(3)-i)≡-π/6[2π]', 'sqrt(3)-i=2*e^(i*(-π/6))'],
    [
      'abs(1-sqrt(3)*i)=2',
      'arg(1-sqrt(3)*i)≡-π/3[2π]',
      '1-sqrt(3)*i=2*e^(i*(-π/3))',
    ],
    [
      'abs(-sqrt(3)-i)=2',
      'arg(-sqrt(3)-i)≡-5π/6[2π]',
      '-sqrt(3)-i=2*e^(i*(-5π/6))',
    ],
  ],
  cx4Q2a: [
    ['-i*(1+i*sqrt(3))=sqrt(3)-i'],
    ['-i*(2+3i)=3-2i'],
    ['-i*(-4-2i)=-2+4i'],
  ],
  cx4Q2b: [
    ['z_B/z_A=-i', 'OAB rectangle isocèle en O'],
    ['z_B/z_A=-i', 'OAB rectangle isocèle en O'],
    ['z_B/z_A=i', 'OAB rectangle isocèle en O'],
  ],
  cx4Q3a: [
    ['OACB carré'],
    ['z_A+z_B=5+i', 'OACB carré'],
    ['z_A+z_B=-5-3i', 'OACB carré'],
  ],
  cx4Q3b1: [
    ['z_A+z_B=1+sqrt(3)+i*(sqrt(3)-1)'],
    ['z_A+z_B=5+i'],
    ['z_A+z_B=-5-3i'],
  ],
  cx4Q3b2: [
    [
      'abs(1+sqrt(3)+i*(sqrt(3)-1))=2*sqrt(2)',
      'arg(1+sqrt(3)+i*(sqrt(3)-1))≡π/12[2π]',
      '1+sqrt(3)+i*(sqrt(3)-1)=2*sqrt(2)*e^(i*(π/12))',
    ],
    ['abs(2+2i)=2*sqrt(2)', 'arg(2+2i)≡π/4[2π]', '2+2i=2*sqrt(2)*e^(i*(π/4))'],
    [
      'abs(3-3i)=3*sqrt(2)',
      'arg(3-3i)≡-π/4[2π]',
      '3-3i=3*sqrt(2)*e^(i*(-π/4))',
    ],
  ],
  cx4Q3c1: [
    ['cos(pi/12)=(sqrt(6)+sqrt(2))/4'],
    ['cos(5pi/12)=(sqrt(6)-sqrt(2))/4'],
    ['cos(-pi/12)=(sqrt(6)+sqrt(2))/4'],
  ],
  cx4Q3c2: [
    ['sin(pi/12)=(sqrt(6)-sqrt(2))/4'],
    ['sin(5pi/12)=(sqrt(6)+sqrt(2))/4'],
    ['sin(-pi/12)=(sqrt(2)-sqrt(6))/4'],
  ],
  cx4Q3d1: [
    ['cos(7pi/12)=(sqrt(2)-sqrt(6))/4'],
    ['cos(11pi/12)=-(sqrt(6)+sqrt(2))/4'],
    ['cos(17pi/12)=(sqrt(2)-sqrt(6))/4'],
  ],
  cx4Q3d2: [
    ['sin(7pi/12)=(sqrt(6)+sqrt(2))/4'],
    ['sin(11pi/12)=(sqrt(6)-sqrt(2))/4'],
    ['sin(17pi/12)=-(sqrt(6)+sqrt(2))/4'],
  ],
  cx4Q4: [['(1+sqrt(3)+i*(sqrt(3)-1))^6=512i'], ['(1+i)^2=2i'], ['(1-i)^6=8i']],
  cx4Q5: [
    ['(z_A+z_B)/2=(1+sqrt(3)+i*(sqrt(3)-1))/2'],
    ['(z_A+z_B)/2=1', 'abs(z_M-z_A)-abs(z_M-z_B)=0'],
    ['(z_A+z_B)/2=1-i', 'abs(z_M-z_A)-abs(z_M-z_B)=-4'],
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

test('paper, boards, maps and help agree on the thirteen boards', () => {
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
  expect(picks).toHaveLength(24);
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
  ['cx4Q1a', 0, 'abs(1+i*sqrt(3))=4', 'moda'],
  ['cx4Q1a', 2, '1+i*sqrt(3)=e^(i*π/3)', 'expa'],
  ['cx4Q1b', 0, 'abs(sqrt(3)-i)=4', 'modb'],
  ['cx4Q1b', 2, 'sqrt(3)-i=2*e^(i*π/6)', 'expb'],
  ['cx4Q2a', 0, '-i*(1+i*sqrt(3))=-sqrt(3)-i', 'product'],
  ['cx4Q2b', 0, 'z_B/z_A=i', 'ratio'],
  ['cx4Q3b1', 0, 'z_A+z_B=1+sqrt(3)+i*(sqrt(3)+1)', 'add'],
  ['cx4Q3b2', 0, 'abs(1+sqrt(3)+i*(sqrt(3)-1))=8', 'modc'],
  ['cx4Q3b2', 2, '1+sqrt(3)+i*(sqrt(3)-1)=2*e^(i*π/12)', 'expc'],
  ['cx4Q3c1', 0, '(sqrt(6)-sqrt(2))/4', 'cos1'],
  ['cx4Q3c2', 0, '(sqrt(6)+sqrt(2))/4', 'sin1'],
  ['cx4Q3d1', 0, '(sqrt(6)-sqrt(2))/4', 'cos2'],
  ['cx4Q3d2', 0, '-(sqrt(6)+sqrt(2))/4', 'sin2'],
  ['cx4Q4', 0, '(1+sqrt(3)+i*(sqrt(3)-1))^6=512', 'power'],
  ['cx4Q5', 0, '(z_A+z_B)/2=1+sqrt(3)+i*(sqrt(3)-1)', 'mid'],
] as const)('%s line %i diagnoses %s', (id, i, raw, slip) => {
  const misconceptionId = 'mut.cx4_' + slip;
  expect(mark(id, i, raw)).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['cx4Q1a', 1, 'arg(1+i*sqrt(3))≡π/6[2π]'],
  ['cx4Q1b', 1, 'arg(sqrt(3)-i)≡π/6[2π]'],
  ['cx4Q2b', 1, 'OAB rectangle isocèle en A'],
  ['cx4Q2b', 1, 'OAB équilatéral'],
  ['cx4Q3a', 0, 'OABC carré'],
  ['cx4Q3b2', 1, 'arg(1+sqrt(3)+i*(sqrt(3)-1))≡π/4[2π]'],
  ['cx4Q3c1', 0, 'cos(pi/12)=0.966'],
  ['cx4Q3c2', 0, 'sin(pi/12)=(sqrt(6)+sqrt(2))/4'],
  ['cx4Q3d1', 0, 'cos(7pi/12)=(sqrt(6)-sqrt(2))/4'],
  ['cx4Q3d2', 0, 'sin(7pi/12)=-(sqrt(6)+sqrt(2))/4'],
  ['cx4Q4', 0, '(1+sqrt(3)+i*(sqrt(3)-1))^6=-512i'],
] as const)('%s line %i rejects %s', (id, i, raw) => {
  expect(mark(id, i, raw).kind).not.toBe('credit');
});
test.each([
  ['cx4Q3c1', '(1+sqrt(3))/(2*sqrt(2))'],
  ['cx4Q3c2', '(sqrt(3)-1)/(2*sqrt(2))'],
  ['cx4Q3d1', '-(sqrt(3)-1)/(2*sqrt(2))'],
  ['cx4Q3d2', '(1+sqrt(3))/(2*sqrt(2))'],
])('%s accepts the equivalent radical quotient', (id, raw) => {
  expect(mark(id, 0, raw).kind).toBe('credit');
});
function afterAnswer(id: string) {
  const m = method(id);
  const extra = m.extras[0]!;
  expect(extra.after).toBe(m.plan.cards.at(-1)!.id);
  const stage = extra.stages[0]!;
  if (stage.type !== 'component') throw new Error('Missing figure');
  expect(stage.component.component).toBe('ComplexPlane');
  return ComplexPlanePropsSchema.parse(stage.component.props);
}

test('the square follows the clockwise quarter turn and its diagonal bisects the angle', () => {
  const { points, objects, place } = afterAnswer('cx4Q3a');
  expect(place).toEqual([]);
  expect(objects).toContainEqual({ polygon: ['O', 'A', 'C', 'B'] });
  const [o, a, b, c] = points;
  expect(o).toEqual({ id: 'O', re: 0, im: 0 });
  expect(a).toEqual({ id: 'A', re: 1, im: Math.sqrt(3) });
  expect(b).toEqual({ id: 'B', re: a!.im, im: -a!.re });
  expect(c).toEqual({ id: 'C', re: a!.re + b!.re, im: a!.im + b!.im });
  const radius = Math.hypot(c!.re, c!.im);
  const angle = Math.atan2(c!.im, c!.re);
  expect(radius).toBeCloseTo(2 * Math.sqrt(2));
  expect(angle).toBeCloseTo(Math.PI / 12);
  expect(radius ** 6 * Math.cos(6 * angle)).toBeCloseTo(0);
  expect(radius ** 6 * Math.sin(6 * angle)).toBeCloseTo(512);
});
test('the engine, the choice and the drawing give the entire perpendicular bisector', () => {
  const points = {
    O: '0',
    A: '1+i*sqrt(3)',
    B: 'sqrt(3)-i',
    C: '1+sqrt(3)+i*(sqrt(3)-1)',
  };
  const condition = 'abs(z-z_A)=abs(z-z_B)';
  const m = method('cx4Q5');
  expect(m.graph.args.points).toEqual(points);
  expect(isSetOf(points, condition, { line: ['O', 'C'] })).toBe(true);
  expect(isSetOf(points, condition, { line: ['A', 'B'] })).toBe(false);
  expect(isSetOf(points, condition, { diameter: ['A', 'B'] })).toBe(false);
  const choice = m.picks
    .find(p => p.id === 'c_set')!
    .cards.find(card => card.truth === 'true')!;
  expect(choice.text.simple).toBe('Droite (OC).');
  const { objects, points: drawn } = afterAnswer('cx4Q5');
  expect(objects).toContainEqual({ line: ['O', 'C'] });
  expect(objects).toContainEqual({ segment: ['A', 'B'] });
  const [, a, b, c, h] = drawn;
  expect(h).toEqual({ id: 'H', re: c!.re / 2, im: c!.im / 2 });
  for (const t of [-2, 0, 0.5, 1, 3]) {
    const x = c!.re * t,
      y = c!.im * t;
    expect(Math.hypot(x - a!.re, y - a!.im)).toBeCloseTo(
      Math.hypot(x - b!.re, y - b!.im),
    );
  }
});
test('all 44 steps have separate read-only examples on the complex plane', () => {
  const ladders = Object.values(help.ladders).flatMap(steps =>
    Object.values(steps),
  );
  expect(ladders).toHaveLength(44);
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
