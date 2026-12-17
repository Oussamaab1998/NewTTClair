import { ComplexPlanePropsSchema } from '../../components/complex/complexPlaneSchema';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/4s-ct-cpx-3.json';
import errors from '../exercises/4s-ct-cpx-3.misconceptions.json';
import { MethodStepSchema } from '../schema';
import trips from '../trips.4s-ct-cpx-3.json';
import help from './4s-ct-cpx-3.json';

// Written submissions for the paper and the two independent practice sets.
const solutions: Record<string, [string[], string[], string[]]> = {
  cx3Q1a: [
    ['abs(sqrt(3)+i)=2', 'arg(sqrt(3)+i)≡π/6[2π]', 'sqrt(3)+i=2*e^(i*(π/6))'],
    [
      'abs(1+sqrt(3)*i)=2',
      'arg(1+sqrt(3)*i)≡π/3[2π]',
      '1+sqrt(3)*i=2*e^(i*(π/3))',
    ],
    [
      'abs(-sqrt(3)+i)=2',
      'arg(-sqrt(3)+i)≡5π/6[2π]',
      '-sqrt(3)+i=2*e^(i*(5π/6))',
    ],
  ],
  cx3Q1b: [
    ['abs(2i)=2', 'arg(2i)≡π/2[2π]', '2i=2*e^(i*(π/2))'],
    ['abs(5i)=5', 'arg(5i)≡π/2[2π]', '5i=5*e^(i*(π/2))'],
    ['abs(-3i)=3', 'arg(-3i)≡-π/2[2π]', '-3i=3*e^(i*(-π/2))'],
  ],
  cx3Q2a: [
    ['abs(z_A)=2', 'abs(z_B)=2'],
    ['abs(z_A)=5', 'abs(z_B)=7'],
    ['abs(z_A)=13', 'abs(z_B)=4'],
  ],
  cx3Q2b: [
    ['arg(z_B/z_A)≡π/3[2π]', 'OAB équilatéral'],
    ['arg(z_B/z_A)≡π/3[2π]', 'OAB équilatéral'],
    ['arg(z_B/z_A)≡-π/3[2π]', 'OAB équilatéral'],
  ],
  cx3Q3a: [
    ['OACB losange'],
    ['z_A+z_B=7+7i', 'OACB losange'],
    ['z_A+z_B=-4+8i', 'OACB losange'],
  ],
  cx3Q3b: [
    [
      'sqrt(3)+i+2i=sqrt(3)+3i',
      'abs(sqrt(3)+3i)=2*sqrt(3)',
      'arg(sqrt(3)+3i)≡π/3[2π]',
      'sqrt(3)+3i=2*sqrt(3)*e^(i*(π/3))',
    ],
    [
      '(2+i)+(1+2i)=3+3i',
      'abs(3+3i)=3*sqrt(2)',
      'arg(3+3i)≡π/4[2π]',
      '3+3i=3*sqrt(2)*e^(i*(π/4))',
    ],
    [
      '(-3+i)+(1+i)=-2+2i',
      'abs(-2+2i)=2*sqrt(2)',
      'arg(-2+2i)≡3π/4[2π]',
      '-2+2i=2*sqrt(2)*e^(i*(3π/4))',
    ],
  ],
  cx3Q3c: [
    ['z_A+z_B=sqrt(3)+3i', 'OACB parallélogramme'],
    ['z_A+z_B=2+5i', 'OACB parallélogramme'],
    ['z_A+z_B=-1+i', 'OACB parallélogramme'],
  ],
  cx3Q4a: [['(sqrt(3)+i)^6=-64'], ['(1+i)^4=-4'], ['(1-sqrt(3)*i)^3=-8']],
  cx3Q4b: [['x=kπ'], ['x=kπ/2'], ['x=π/2+kπ']],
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

test('paper, boards, maps and help agree on the nine boards', () => {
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
  expect(picks).toHaveLength(15);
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
  ['cx3Q1a', 0, 'abs(sqrt(3)+i)=4', 'moda'],
  ['cx3Q1a', 2, 'sqrt(3)+i=e^(i*π/6)', 'expa'],
  ['cx3Q1b', 0, 'abs(2i)=-2', 'modb'],
  ['cx3Q1b', 2, '2i=-2i', 'expb'],
  ['cx3Q2a', 0, 'abs(z_A)=sqrt(3)', 'oa'],
  ['cx3Q2a', 1, 'abs(z_B)=4', 'ob'],
  ['cx3Q3b', 0, 'sqrt(3)+i+2i=sqrt(3)-i', 'add'],
  ['cx3Q3b', 1, 'abs(sqrt(3)+3i)=12', 'modc'],
  ['cx3Q3b', 3, 'sqrt(3)+3i=2*e^(i*π/3)', 'expc'],
  ['cx3Q3c', 0, 'z_A+z_B=sqrt(3)-i', 'summit'],
  ['cx3Q4a', 0, '(sqrt(3)+i)^6=64', 'power'],
] as const)('%s line %i diagnoses %s', (id, i, raw, slip) => {
  const misconceptionId = 'mut.cx3_' + slip;
  expect(mark(id, i, raw)).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['cx3Q1a', 1, 'arg(sqrt(3)+i)≡π/3[2π]'],
  ['cx3Q1b', 1, 'arg(2i)≡-π/2[2π]'],
  ['cx3Q2b', 0, 'arg(z_B/z_A)≡-π/3[2π]'],
  ['cx3Q2b', 1, 'OAB rectangle en O'],
  ['cx3Q3a', 0, 'OACB carré'],
  ['cx3Q3a', 0, 'OABC losange'],
  ['cx3Q3b', 2, 'arg(sqrt(3)+3i)≡π/6[2π]'],
  ['cx3Q3b', 3, 'sqrt(3)+3i=2*sqrt(3)*e^(i*(π/6))'],
  ['cx3Q3c', 1, 'OACB rectangle'],
  ['cx3Q4b', 0, 'x=2kπ'],
  ['cx3Q4b', 0, 'x=π/2+kπ'],
] as const)('%s line %i rejects %s', (id, i, raw) => {
  expect(mark(id, i, raw).kind).not.toBe('credit');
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

test('the construction keeps both irrational abscissas off the snapping grid', () => {
  const { points, place, targets, objects } = afterAnswer('cx3Q3c');
  expect(place).toEqual([]);
  expect(targets).toBeUndefined();
  expect(points).toEqual([
    { id: 'O', re: 0, im: 0 },
    { id: 'A', re: Math.sqrt(3), im: 1 },
    { id: 'B', re: 0, im: 2 },
    { id: 'C', re: Math.sqrt(3), im: 3 },
  ]);
  expect(objects).toContainEqual({ circle: { centre: 'O', through: 'A' } });
  expect(objects).toContainEqual({ polygon: ['O', 'A', 'C', 'B'] });
});
test('the conclusion includes zero and both signs of the real powers', () => {
  const conclusion = method('cx3Q4b').picks.find(p => p.id === 'c_conclude')!;
  expect(conclusion.cards.find(c => c.truth === 'true')!.text.math).toBe(
    'n=\\val{n6}k,\\quad k\\in\\mathbb{N}',
  );
  expect(exercise.values.n6.args.expr).toBe('2*3');
  // Multiply by a/2 each time to avoid growth and preserve the argument.
  let re = 1,
    im = 0;
  for (let n = 0; n <= 36; n++) {
    expect(Math.abs(im) < 1e-10).toBe(n % 6 === 0);
    if (n === 6) expect(re * 2 ** 6).toBeCloseTo(-64);
    [re, im] = [(re * Math.sqrt(3) - im) / 2, (re + im * Math.sqrt(3)) / 2];
  }
});
test('all 34 steps have separate read-only examples on the complex plane', () => {
  const ladders = Object.values(help.ladders).flatMap(steps =>
    Object.values(steps),
  );
  expect(ladders).toHaveLength(34);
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
