import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/2s-t1-ch03-2.json';
import errors from '../exercises/2s-t1-ch03-2.misconceptions.json';
import trips from '../trips.2s-t1-ch03-2.json';
import help from './2s-t1-ch03-2.json';
import { solutions } from '../fixtures/2s-t1-ch03-2';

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

test('paper, boards, maps and help agree on the six boards', () => {
  const ids = Object.keys(solutions);
  expect(ids).toHaveLength(6);
  expect(exercise.paper.parts.map(p => p.questions.length)).toEqual([6]);
  expect(
    Object.values(help.ladders).flatMap(q => Object.values(q)),
  ).toHaveLength(20);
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
  ['p32Q1a', 0, 'g(1)=1-2+5+6=10'],
  ['p32Q1b', 0, '1-2-5+6=1'],
  ['p32Q1b', 1, '(x-1)(x^2+x-6)'],
  ['p32Q2a', 0, 'x^2-x-6=(x+3)(x-2)'],
  ['p32Q2bi', 0, 'x^3-2x^2-5x+6=(x-1)(x+3)(x-2)'],
  ['p32Q2bii', 0, 'S={-2;3}'],
  [
    'p32Q3',
    0,
    'tableau x: -2;1;3 | r1: + 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +',
  ],
  ['p32Q3', 1, 'S=]-∞;-2[∪]1;3['],
] as const)(
  '%s rejects an incorrect submission on line %i',
  (id, index, raw) => {
    expect(['mutation', 'mismatch', 'expr_wrong']).toContain(
      mark(id, index, raw).kind,
    );
  },
);
test.each([
  ['1a', 0, 'g(1)=1-2+5+6=10'],
  ['1b', 1, '(x-1)(x^2+x-6)'],
  ['2a', 0, '(x+3)(x-2)'],
  ['2bi', 0, '(x-1)(x+3)(x-2)'],
] as const)('%s explains the specific sign error', (n, i, raw) => {
  const misconceptionId = 'mut.p32_' + n + 'w' + i;
  expect(mark('p32Q' + n, i, raw)).toMatchObject({
    kind: 'mutation',
    misconceptionId,
  });
  expect(errors.find(e => e.id === misconceptionId)?.why).toBeTruthy();
});
test('the root needs a substitution before the quotient', () => {
  expect(mark('p32Q1a', 0, 'g(1)=0').kind).toBe('skipped');
  expect(mark('p32Q1b', 0, 'g(1)=0').kind).not.toBe('credit');
  expect(mark('p32Q1b', 0, '1-2-5+6=0')).toMatchObject({
    kind: 'credit',
    node: { id: 'check' },
  });
});
test('the full cubic needs the first factor, in any order', () => {
  expect(mark('p32Q2bi', 0, '(x-3)(x+2)').kind).not.toBe('credit');
  expect(mark('p32Q2bi', 0, '(x+2)(x-1)(x-3)').kind).toBe('credit');
});
test.each(['S={-2;1}', 'S={1;3}', 'S={-2;1;3;0}', 'S={2;1;3}'])(
  'zero product excludes the incorrect root list %s',
  raw => {
    expect(mark('p32Q2bii', 0, raw).kind).not.toBe('credit');
  },
);
test.each([
  'S=]-∞;-2[∪[1;3]',
  'S=]-∞;-2]∪]1;3]',
  'S=]-∞;-2]∪[1;3[',
  'S=[-2;1]∪[3;+∞[',
])('the non-strict inequality rejects %s', raw => {
  expect(mark('p32Q3', 1, raw).kind).not.toBe('credit');
});
test('the sign table checks the final product separately from the factors', () => {
  const answer = solutions.p32Q3[0][0]!;
  const changed = answer.replace('p: - 0 + 0 - 0 +', 'p: + 0 - 0 + 0 -');
  expect(changed).not.toBe(answer);
  expect(mark('p32Q3', 0, changed).kind).toBe('expr_wrong');
  expect(method('p32Q3').graph.args).toMatchObject({
    typedX: true,
    label: 'P(x)',
  });
});
test('the comparison with zero retains the three roots', () => {
  expect(mark('p32Q3', 1, 'S=]-∞;-2[∪]1;3[')).toMatchObject({
    kind: 'mutation',
    misconceptionId: 'mut.ineq_strict',
  });
});
test('independent evaluations agree on every interval and boundary', () => {
  const p = (x: number) => x ** 3 - 2 * x ** 2 - 5 * x + 6;
  for (let i = -16; i <= 16; i++) {
    const x = i / 2;
    expect(p(x)).toBeCloseTo((x - 1) * (x * x - x - 6));
    expect(p(x)).toBeCloseTo((x - 1) * (x - 3) * (x + 2));
    expect(p(x) === 0).toBe([-2, 1, 3].includes(x));
    expect(p(x) <= 0).toBe(x <= -2 || (x >= 1 && x <= 3));
  }
});
test('the worked example uses another cubic and the same breakpoints across its graph and table', () => {
  const picture =
    help.ladders.p32Q3['mp32Q3.c_table'].kinds.idea.picture.figure;
  expect(picture.component).toBe('TableBuilder');
  const { model } = picture.props;
  const roots = model.points.map(p => p.value);
  expect(roots).toEqual([-5, 4, 7]);
  const h = (x: number) => x ** 3 - 6 * x ** 2 - 27 * x + 140;
  for (const x of roots) expect(h(x)).toBe(0);
  expect(model.rows.at(-1)?.signs).toEqual(
    [-6, 0, 5, 8].map(x => (h(x) < 0 ? '-' : '+')),
  );
  const graph =
    help.ladders.p32Q2bii['mp32Q2bii.c_solve'].kinds.idea.picture.figure;
  expect(graph.props.fn).toBe('expr:x^3-6x^2-27x+140');
  expect(graph.props.markers.map(m => m.at)).toEqual(roots);
});
