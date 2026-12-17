import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/3s-suites-reservoir.json';
import errors from '../exercises/3s-suites-reservoir.misconceptions.json';
import trips from '../trips.3s-suites-reservoir.json';
import help from './3s-suites-reservoir.json';

// Independent submissions for the paper, the decreasing practice and the
// increasing practice. The last one starts below its fixed point.
const solutions: Record<string, [string[], string[], string[]]> = {
  sr4Q1: [
    ['u(1)=2*39/3+4=30', 'u(2)=2*30/3+4=24'],
    ['u(1)=64/2+8=40', 'u(2)=40/2+8=28'],
    ['u(1)=3/3+14=15', 'u(2)=15/3+14=19'],
  ],
  sr4Q2a: [
    ['v(n+1)=u(n+1)-12=2u(n)/3-8=(2/3)(u(n)-12)=(2/3)v(n)', 'v(0)=39-12=27'],
    ['v(n+1)=u(n+1)-16=u(n)/2-8=(u(n)-16)/2=(1/2)v(n)', 'v(0)=64-16=48'],
    ['v(n+1)=u(n+1)-21=u(n)/3-7=(u(n)-21)/3=(1/3)v(n)', 'v(0)=3-21=-18'],
  ],
  sr4Q2b: [
    ['v(n)=27(2/3)^n', 'u(n)=12+27(2/3)^n'],
    ['v(n)=48(1/2)^n', 'u(n)=16+48(1/2)^n'],
    ['v(n)=-18(1/3)^n', 'u(n)=21-18(1/3)^n'],
  ],
  sr4Q3a: [
    ['lim(n→+∞)v(n)=0', 'lim(n→+∞)u(n)=12'],
    ['lim(n→+∞)v(n)=0', 'lim(n→+∞)u(n)=16'],
    ['lim(n→+∞)v(n)=0', 'lim(n→+∞)u(n)=21'],
  ],
  sr4Q3b: [
    ['u(n+1)-u(n)=-9(2/3)^n', 'u(n+1)-u(n)<0'],
    ['u(n+1)-u(n)=-24(1/2)^n', 'u(n+1)-u(n)<0'],
    ['u(n+1)-u(n)=12(1/3)^n', 'u(n+1)-u(n)>0'],
  ],
  sr4Q4: [
    ['S(n)=81(1-(2/3)^(n+1))', 'lim(n→+∞)(2/3)^(n+1)=0', 'lim(n→+∞)S(n)=81'],
    ['S(n)=96(1-(1/2)^(n+1))', 'lim(n→+∞)(1/2)^(n+1)=0', 'lim(n→+∞)S(n)=96'],
    ['S(n)=-27(1-(1/3)^(n+1))', 'lim(n→+∞)(1/3)^(n+1)=0', 'lim(n→+∞)S(n)=-27'],
  ],
  sr4Q5: [
    ['u(3)=2*24/3+4=20', 'u(4)=2*20/3+4=52/3'],
    ['u(3)=28/2+8=22', 'u(4)=22/2+8=19'],
    ['u(3)=19/3+14=61/3', 'u(4)=61/9+14=187/9'],
  ],
};

function method(id: string) {
  return exercise.parts
    .find(p => p.id === id)!
    .groups[0]!.steps.find(s => s.kind === 'method')!;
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

test('paper, boards, maps and help agree on the seven questions', () => {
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
  ['sr4Q2a', 0, 'v(n+1)=3v(n)/2', 'inverse'],
  ['sr4Q2b', 0, 'v(n)=27(2/3)^(n+1)', 'shift'],
  ['sr4Q2b', 1, 'u(n)=v(n)-12', 'back'],
  ['sr4Q3a', 0, 'lim(n→+∞)v(n)=27', 'decay'],
  ['sr4Q3a', 1, 'lim(n→+∞)u(n)=0', 'stable'],
  ['sr4Q3b', 0, 'u(n+1)-u(n)=9(2/3)^n', 'reverse'],
  ['sr4Q4', 0, 'S(n)=81(1-(2/3)^n)', 'count'],
  ['sr4Q4', 2, 'lim(n→+∞)S(n)=0', 'sumlim'],
] as const)('%s line %i diagnoses %s', (id, i, raw, slip) => {
  const misconceptionId = 'mut.sr4_' + slip;
  expect(mark(id, i, raw)).toMatchObject({ kind: 'mutation', misconceptionId });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test('rejects keeping a third, reversing the sign and rounding the threshold volume', () => {
  expect(mark('sr4Q1', 0, 'u(1)=17').kind).not.toBe('credit');
  expect(mark('sr4Q3b', 1, 'u(n+1)-u(n)>0').kind).not.toBe('credit');
  expect(mark('sr4Q5', 1, 'u(4)=17.33').kind).not.toBe('credit');
});
