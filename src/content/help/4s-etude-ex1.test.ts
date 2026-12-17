import { GridPlacerPropsSchema } from '../../components/analysis/gridSchema';
import { evaluateReal, parseExpression } from '../../engine/expression';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/4s-etude-ex1.json';
import errors from '../exercises/4s-etude-ex1.misconceptions.json';
import { MethodStepSchema } from '../schema';
import trips from '../trips.4s-etude-ex1.json';
import help from './4s-etude-ex1.json';

// Written submissions for the paper and the two independent practice functions.
const solutions: Record<string, [string[], string[], string[]]> = {
  eu1Q1a: [
    [
      'lim(x→-∞)f(x)=lim(x→-∞)x*(1+3/x^2)/(1+1/x)',
      'lim(x→-∞)x*(1+3/x^2)/(1+1/x)=-∞',
    ],
    [
      'lim(x→-∞)f(x)=lim(x→-∞)x*(1+12/x^2)/(1+2/x)',
      'lim(x→-∞)x*(1+12/x^2)/(1+2/x)=-∞',
    ],
    [
      'lim(x→-∞)f(x)=lim(x→-∞)x*(1+16/x^2)/(1-3/x)',
      'lim(x→-∞)x*(1+16/x^2)/(1-3/x)=-∞',
    ],
  ],
  eu1Q1b: [
    [
      'lim(x→+∞)f(x)=lim(x→+∞)x*(1+3/x^2)/(1+1/x)',
      'lim(x→+∞)x*(1+3/x^2)/(1+1/x)=+∞',
    ],
    [
      'lim(x→+∞)f(x)=lim(x→+∞)x*(1+12/x^2)/(1+2/x)',
      'lim(x→+∞)x*(1+12/x^2)/(1+2/x)=+∞',
    ],
    [
      'lim(x→+∞)f(x)=lim(x→+∞)x*(1+16/x^2)/(1-3/x)',
      'lim(x→+∞)x*(1+16/x^2)/(1-3/x)=+∞',
    ],
  ],
  eu1Q1c: [['lim(x→-1⁻)f(x)=-∞'], ['lim(x→-2⁻)f(x)=-∞'], ['lim(x→3⁻)f(x)=-∞']],
  eu1Q1d: [['lim(x→-1⁺)f(x)=+∞'], ['lim(x→-2⁺)f(x)=+∞'], ['lim(x→3⁺)f(x)=+∞']],
  eu1Q2a1: [
    ['x^2+3=x^2-1+4=(x-1)(x+1)+4'],
    ['x^2+12=x^2-4+16=(x-2)(x+2)+16'],
    ['x^2+16=x^2-9+25=(x+3)(x-3)+25'],
  ],
  eu1Q2a2: [
    ['(x^2+3)/(x+1)=x-1+4/(x+1)'],
    ['(x^2+12)/(x+2)=x-2+16/(x+2)'],
    ['(x^2+16)/(x-3)=x+3+25/(x-3)'],
  ],
  eu1Q2b1: [
    ['lim(x→-∞)4/(x+1)=0'],
    ['lim(x→-∞)16/(x+2)=0'],
    ['lim(x→-∞)25/(x-3)=0'],
  ],
  eu1Q2b2: [
    ['lim(x→+∞)4/(x+1)=0'],
    ['lim(x→+∞)16/(x+2)=0'],
    ['lim(x→+∞)25/(x-3)=0'],
  ],
  eu1Q2c1: [
    ['(x^2+3)/(x+1)-(x-1)=4/(x+1)', '4/(x+1)<0'],
    ['(x^2+12)/(x+2)-(x-2)=16/(x+2)', '16/(x+2)<0'],
    ['(x^2+16)/(x-3)-(x+3)=25/(x-3)', '25/(x-3)<0'],
  ],
  eu1Q2c2: [
    ['(x^2+3)/(x+1)-(x-1)=4/(x+1)', '4/(x+1)>0'],
    ['(x^2+12)/(x+2)-(x-2)=16/(x+2)', '16/(x+2)>0'],
    ['(x^2+16)/(x-3)-(x+3)=25/(x-3)', '25/(x-3)>0'],
  ],
  eu1Q3a: [
    [
      '2x',
      '(2x(x+1)-(x^2+3))/(x+1)^2=(2x^2+2x-x^2-3)/(x+1)^2=(x^2+2x-3)/(x+1)^2',
    ],
    [
      '2x',
      '(2x(x+2)-(x^2+12))/(x+2)^2=(2x^2+4x-x^2-12)/(x+2)^2=(x^2+4x-12)/(x+2)^2',
    ],
    [
      '2x',
      '(2x(x-3)-(x^2+16))/(x-3)^2=(2x^2-6x-x^2-16)/(x-3)^2=(x^2-6x-16)/(x-3)^2',
    ],
  ],
  eu1Q3b: [
    ['-6', '2'],
    ['-12', '4'],
    ['-4', '16'],
  ],
  eu1Q4: [
    ['((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)=-4'],
    ['((-4-x)^2+12)/(-2-x)+(x^2+12)/(x+2)=-8'],
    ['((6-x)^2+16)/(3-x)+(x^2+16)/(x-3)=12'],
  ],
  eu1Q5: [
    ['-3', '3', '-3(x-0)+3=-3x+3'],
    ['-15', '13', '-15(x+1)+13=-15x-2'],
    ['-24', '-20', '-24(x-2)-20=-24x+28'],
  ],
  eu1Q6: [
    [],
    ['-3', '-14', '-3(x+4)-14=-3x-26'],
    ['-24', '32', '-24(x-4)+32=-24x+128'],
  ],
  eu1Q7: [
    ['2', '1', '0', '1', '2'],
    ['2', '1', '0', '1', '2'],
    ['2', '1', '0', '1', '2'],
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

test('paper, boards, maps and help agree on the sixteen boards', () => {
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

test.each([
  ['eu1Q1a', 1, 'lim(x→-∞)x*(1+3/x^2)/(1+1/x)=+∞', 'neglim'],
  ['eu1Q1b', 1, 'lim(x→+∞)x*(1+3/x^2)/(1+1/x)=-∞', 'poslim'],
  ['eu1Q1c', 0, 'lim(x→-1⁻)f(x)=+∞', 'leftlim'],
  ['eu1Q1d', 0, 'lim(x→-1⁺)f(x)=-∞', 'rightlim'],
  ['eu1Q2b1', 0, 'lim(x→-∞)4/(x+1)=-∞', 'minuszero'],
  ['eu1Q2b2', 0, 'lim(x→+∞)4/(x+1)=+∞', 'pluszero'],
] as const)('%s line %i diagnoses %s', (id, i, raw, slip) => {
  const misconceptionId = 'mut.eu1_' + slip;
  expect(mark(id, i, raw)).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test.each([
  ['eu1Q2a2', 0, '(x^2+3)/(x+1)=x-1+3/(x+1)'],
  ['eu1Q2c1', 1, '4/(x+1)>0'],
  ['eu1Q2c2', 1, '4/(x+1)<0'],
  ['eu1Q3a', 1, '(2x(x+1)+(x^2+3))/(x+1)^2'],
  ['eu1Q3b', 0, '6'],
  ['eu1Q3b', 1, '-6'],
  ['eu1Q4', 0, '((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)=-2'],
  ['eu1Q5', 2, '3x+3'],
  ['eu1Q7', 1, '2'],
  ['eu1Q7', 2, '1'],
  ['eu1Q7', 3, '2'],
] as const)('%s rejects a wrong answer at index %i (%s)', (id, i, raw) => {
  expect(mark(id, i, raw).kind).not.toBe('credit');
});

test('each choice has one answer and named feedback on both distractors', () => {
  const picks = exercise.parts.flatMap(p => method(p.id).picks!);
  expect(picks).toHaveLength(25);
  for (const pick of picks) {
    expect(pick.cards.filter(c => c.truth === 'true')).toHaveLength(1);
    expect(pick.cards).toHaveLength(3);
    for (const card of pick.cards) {
      if (card.truth === 'false')
        expect(errors.map(e => e.id)).toContain(card.misconceptionId);
    }
  }
});

function checkBranches(props: unknown, pole: number, c: number) {
  const grid = GridPlacerPropsSchema.parse(props);
  expect(grid.targets).toBeUndefined();
  expect(grid.curves).toHaveLength(2);
  expect(grid.curves[0]!.to).toBeLessThan(pole);
  expect(grid.curves[1]!.from).toBeGreaterThan(pole);
  expect(grid.lines).toContainEqual(
    expect.objectContaining({ slope: null, x0: pole }),
  );
  expect(grid.placed).toBe('I(' + pole + ';' + 2 * pole + ')');
  const radius = Math.sqrt(c + pole * pole);
  const extrema = [pole - radius, pole + radius];
  expect(grid.points.map(p => p.x)).toEqual(extrema);
  grid.curves.forEach(({ fn }, i) => {
    const ast = parseExpression(fn.slice(5), { variables: ['x'] });
    if (!ast.ok) throw new Error(fn);
    for (const x of [extrema[i]!, pole + (i === 0 ? -1 : 1)]) {
      const y = evaluateReal(ast.ast, { x });
      expect(y).toBeCloseTo((x * x + c) / (x - pole));
      expect(y + evaluateReal(ast.ast, { x: 2 * pole - x })).toBeCloseTo(
        4 * pole,
      );
    }
    expect(grid.points[i]!.y).toBeCloseTo(2 * extrema[i]!);
  });
  return grid;
}

test('the sketch separates the two branches, shows both asymptotes and the tangent at zero', () => {
  const stage = method('eu1Q6').extras[0]!.stages[0]!;
  if (stage.type !== 'component') throw new Error('Missing sketch');
  const plot = stage.component;
  expect(plot.component).toBe('GridPlacer');
  const grid = checkBranches(plot.props, -1, 3);
  expect(grid.lines).toEqual([
    { label: 'V', slope: null, x0: -1, y0: 0 },
    { label: 'Δ', slope: 1, x0: 0, y0: -1 },
    { label: 'T', slope: -3, x0: 0, y0: 3 },
  ]);
});

test('the reading boards use the right pole and both extrema for each function', () => {
  checkBranches(
    exercise.parts.find(p => p.id === 'eu1Q7')!.figure!.spec.props,
    -1,
    3,
  );
  const [a, b] = method('eu1Q7').similar!;
  checkBranches(a!.figure!.spec.props, -2, 12);
  checkBranches(b!.figure!.spec.props, 3, 16);
});

test('the five horizontal line examples use a different function and the indicated number of intersections', () => {
  const reads = Object.values(help.ladders.eu1Q7);
  expect(reads).toHaveLength(5);
  for (const [i, step] of reads.entries()) {
    const fig = step.kinds.example.picture.figure;
    const grid = checkBranches(fig.props, 5, 56);
    const m = grid.lines.find(l => l.slope === 0)!.y0;
    // g(x)=m gives x² - mx + 56 + 5m = 0. The pole is never a root.
    const disc = m * m - 4 * (56 + 5 * m);
    expect(disc === 0 ? 1 : disc > 0 ? 2 : 0).toBe([2, 1, 0, 1, 2][i]);
  }
});
