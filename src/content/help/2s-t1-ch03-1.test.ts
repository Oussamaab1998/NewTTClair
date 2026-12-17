import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/2s-t1-ch03-1.json';
import errors from '../exercises/2s-t1-ch03-1.misconceptions.json';
import trips from '../trips.2s-t1-ch03-1.json';
import help from './2s-t1-ch03-1.json';
import { solutions } from '../fixtures/2s-t1-ch03-1';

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

test('paper, boards, maps and help agree on the eleven boards', () => {
  const ids = Object.keys(solutions);
  expect(ids).toHaveLength(11);
  expect(exercise.paper.parts.map(p => p.questions.length)).toEqual([
    1, 4, 2, 4,
  ]);
  expect(
    Object.values(help.ladders).flatMap(q => Object.values(q)),
  ).toHaveLength(36);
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
  ['p31Q1', 0, 'a=3'],
  ['p31Q2a', 0, '54-27-33+6=1'],
  ['p31Q2a', 1, '(x-3)(2x^2-3x-2)'],
  ['p31Q2bi', 0, '2x^3-3x^2-11x+6=(x-3)(x-2)(2x+1)'],
  ['p31Q2bii', 0, 'S={-2;2;3}'],
  [
    'p31Q3',
    0,
    'tableau x: -2;1/2;3 | r1: + 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +',
  ],
  ['p31Q3', 1, 'S=[-2;1/2]∪[3;+∞['],
  ['p31Q4a', 0, 'x^2*(2x^3-3x^2)-2x^5=-3x^2'],
  ['p31Q4b', 0, '(3^2+1)*0-2*3^5=0'],
  ['p31Q5a', 0, 'S={3}'],
  ['p31Q5b', 0, '(x-3)(x+2)(2x-1)/(x^2-9)=(x+2)(2x-1)/(x-3)'],
  [
    'p31Q5c',
    0,
    'tableau x: -3;-2;1/2 | r1: + . - 0 + . + | r2: - . - . - 0 + | r3: - 0 + . + . + | p: - ‖ + 0 - 0 +',
  ],
  ['p31Q5c', 1, 'S=]-∞;-3]∪[-2;1/2]'],
  ['p31Q5d', 0, 'S={-2;1/2;3}'],
] as const)('%s rejects the checked error on line %i', (id, index, raw) => {
  expect(['mutation', 'mismatch', 'expr_wrong']).toContain(
    mark(id, index, raw).kind,
  );
});
test.each([
  ['2a', 1, '(x-3)(2x^2-3x-2)'],
  ['2bi', 0, '(x-3)(x-2)(2x+1)'],
  ['4a', 0, '-3x^2'],
  ['4b', 0, '0'],
  ['5b', 0, '(x+2)(2x-1)/(x-3)'],
] as const)(
  '%s gives a specific explanation on written card %i for %s',
  (n, i, raw) => {
    const misconceptionId = 'mut.p31_' + n + 'w' + i;
    expect(mark('p31Q' + n, i, raw)).toMatchObject({
      kind: 'mutation',
      misconceptionId,
    });
    expect(errors.find(e => e.id === misconceptionId)?.why).toBeTruthy();
  },
);
test('the parameter stays unknown until solved, then a numeric check precedes the quotient', () => {
  expect(exercise.paper.parts[0]!.intro[0]!.math).toContain('+ax');
  expect(method('p31Q1').graph.args).toMatchObject({
    variable: 'a',
    goals: ['a=-3'],
  });
  expect(mark('p31Q2a', 0, 'g(3)=0').kind).not.toBe('credit');
  expect(mark('p31Q2a', 0, '54-27-33+6=0')).toMatchObject({
    kind: 'credit',
    node: { id: 'check' },
  });
  expect(mark('p31Q2a', 1, '(x-3)(2x^2+3x+2)').kind).not.toBe('credit');
});
test('the full product retains the first factor and the leading two', () => {
  expect(mark('p31Q2bi', 0, '(x+2)(2x-1)').kind).not.toBe('credit');
  expect(mark('p31Q2bi', 0, '(x-3)(x+2)(x-1/2)').kind).not.toBe('credit');
  expect(mark('p31Q2bi', 0, '(2x-1)(x-3)(x+2)').kind).toBe('credit');
});
test('the high terms cancel and the separate fifth power survives evaluation', () => {
  const result = (id: string) =>
    method(id)
      .picks.at(-1)!
      .cards.find(c => c.truth === 'true')!.text;
  expect(result('p31Q4a')).toEqual({ math: '\\val{n4},\\ -\\val{n3}' });
  expect(mark('p31Q4a', 0, '2x^5').kind).not.toBe('credit');
  expect(mark('p31Q4b', 0, '486').kind).not.toBe('credit');
  expect(result('p31Q4b')).toMatchObject({
    simple: 'Non, car la valeur obtenue est non nulle.',
  });
});
test('the original domain is a required choice before cancelling', () => {
  const m = method('p31Q5b');
  expect(m.plan.cards.map(c => c.key)).toEqual(['idea', 'rewrite', 'conclude']);
  expect(m.plan.cards[1]!.needs).toContain(m.picks[0]!.id);
  expect(m.picks[0]!.cards.find(c => c.truth === 'true')!.text).toEqual({
    math: 'x\\ne-\\val{n3},\\ x\\ne\\val{n3}',
  });
  for (const id of ['p31Q5c', 'p31Q5d'])
    expect(method(id).graph.args).toMatchObject({ exclude: [-3, 3] });
});
test.each(['S=[-2;1/2[∪]3;+∞[', 'S=]-2;1/2]∪]3;+∞[', 'S=]-2;1/2[∪[3;+∞['])(
  'strict positivity rejects %s',
  raw => {
    expect(mark('p31Q3', 1, raw).kind).not.toBe('credit');
  },
);
test.each([
  'S=]-∞;-3]∪[-2;1/2]',
  'S=]-∞;-3[∪]-2;1/2]',
  'S=]-∞;-3[∪[-2;1/2[',
  'S=]-∞;-3[∪[-2;3]',
])('the rational inequality rejects %s', raw => {
  expect(mark('p31Q5c', 1, raw).kind).not.toBe('credit');
});
test.each(['S={-2;1/2;3}', 'S={-3;-2;1/2}', 'S={-2}', 'S={1/2}'])(
  'the antecedents exclude both forbidden values and retain both zeros, rejecting %s',
  raw => {
    expect(mark('p31Q5d', 0, raw).kind).not.toBe('credit');
  },
);
test.each([
  ['3', 'P(x)', 'p: - 0 + 0 - 0 +', 'p: + 0 - 0 + 0 -'],
  ['5c', 'R(x)', 'p: - ‖ + 0 - 0 +', 'p: - 0 + 0 - 0 +'],
] as const)(
  '%s checks the final sign row for %s separately',
  (n, label, valid, invalid) => {
    const id = n === '3' ? 'p31Q3' : 'p31Q5c';
    expect(method(id).graph.args).toMatchObject({ typedX: true, label });
    const raw = solutions[id][0][0]!;
    expect(raw).toContain(valid);
    expect(mark(id, 0, raw.replace(valid, invalid)).kind).toBe('expr_wrong');
  },
);
test('the polynomial, Q and the original fraction agree with the worked answers at and between boundaries', () => {
  const p = (x: number) => 2 * x ** 3 - 3 * x ** 2 - 11 * x + 6;
  const q = (x: number) => (x * x + 1) * p(x) - 2 * x ** 5;
  expect(q(3)).toBe(-486);
  for (let i = -32; i <= 32; i++) {
    const x = i / 4;
    expect(p(x) === (x - 3) * (x + 2) * (2 * x - 1)).toBe(true);
    expect(q(x)).toBe(-3 * x ** 4 - 9 * x ** 3 + 3 * x * x - 11 * x + 6);
    expect(p(x) > 0).toBe((x > -2 && x < 0.5) || x > 3);
    if (x === 3 || x === -3) continue;
    const f = p(x) / (x * x - 9);
    expect(f).toBeCloseTo(((x + 2) * (2 * x - 1)) / (x + 3));
    expect(f <= 0).toBe(x < -3 || (x >= -2 && x <= 0.5));
    expect(f === 0).toBe(x === -2 || x === 0.5);
  }
});
test('the examples use a separate cubic and distinguish the pole from the two permitted zeros', () => {
  const p =
    help.ladders.p31Q3['mp31Q3.c_table'].kinds.idea.picture.figure.props.model;
  const r =
    help.ladders.p31Q5c['mp31Q5c.c_table'].kinds.idea.picture.figure.props
      .model;
  const h = (x: number) => 3 * x ** 3 - 5 * x ** 2 - 58 * x + 40;
  expect(p.points.map(t => t.value)).toEqual([-4, 2 / 3, 5]);
  for (const t of p.points) expect(h(t.value)).toBeCloseTo(0);
  expect(r.points.map(t => t.value)).toEqual([-5, -4, 2 / 3]);
  expect(r.rows.at(-1)?.marks).toEqual(['‖', '0', '0']);
  expect(p.rows.at(-1)?.signs).toEqual(
    [-5, 0, 1, 6].map(x => (h(x) < 0 ? '-' : '+')),
  );
  expect(r.rows.at(-1)?.signs).toEqual(
    [-6, -4.5, 0, 1].map(x => (h(x) / (x * x - 25) < 0 ? '-' : '+')),
  );
});
