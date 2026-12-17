import { angleIn, dist, dot, vec, type PointDef } from '../../engine/geo2d';
import { figureOf } from '../../engine/geoClaims';
import { GeometryCanvasPropsSchema } from '../../components/geometry/geometryCanvasSchema';
import { evaluateLine } from '../../method/frame';
import '../../method/library';
import { mutationsFor } from '../../method/mutations';
import { reviewSimilar } from '../../method/replies';
import { buildGraphFor } from '../../method/templates';
import exercise from '../exercises/1s-ang-1.json';
import errors from '../exercises/1s-ang-1.misconceptions.json';
import trips from '../trips.1s-ang-1.json';
import help from './1s-ang-1.json';
import { solutions } from '../fixtures/1s-ang-1';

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
  ['1i', 0, 'ang(ABC)+ang(ACB)=80', 'mut.an1_sum'],
  ['1ii', 0, 'ang(BAC)=100', 'mut.an1_third'],
  ['2a', 0, 'ang(ABD)=60', 'mut.an1_left'],
  ['2a', 1, 'ang(DBC)=60', 'mut.an1_right'],
  ['2b', 0, 'ang(ADB)=110', 'mut.an1_inner'],
  ['2b', 1, 'ang(BDC)=70', 'mut.an1_outer'],
  ['3a', 0, 'ang(EDB)=60', 'mut.an1_alternate'],
  ['3a', 1, 'EBD isocèle en B', 'mut.an1_apex'],
  ['3b', 0, 'ang(AED)=120', 'mut.an1_corrb'],
  ['3b', 1, 'ang(ADE)=60', 'mut.an1_corrc'],
  ['4a', 0, '(DF) // (BC)', 'mut.an1_parallel'],
  ['4b', 0, 'BEDF rectangle', 'mut.an1_para'],
  ['4b', 1, 'BEDF carré', 'mut.an1_rhomb'],
  ['5ai', 0, 'ang(EBF)=120', 'mut.an1_atb'],
  ['5ai', 1, 'ang(BED)=60', 'mut.an1_ate'],
  ['5aii', 0, 'ang(EDF)=120', 'mut.an1_atd'],
  ['5aii', 1, 'ang(DFB)=60', 'mut.an1_atf'],
  ['5b', 0, 'ang(BDF)=60', 'mut.an1_half'],
  ['5b', 1, '[DE) bissectrice de EDF^', 'mut.an1_ray'],
  ['5b', 2, '(EF) // (BD)', 'mut.an1_normal'],
] as const)('%s line %i diagnoses %s', (n, i, raw, misconceptionId) => {
  expect(mark('an1Q' + n, i, raw)).toMatchObject({
    kind: 'mutation',
    misconceptionId,
  });
  expect(errors.map(e => e.id)).toContain(misconceptionId);
});

test('the drawing follows the givens and hides all construction helpers', () => {
  for (const [index, part] of exercise.parts.entries()) {
    const m = method(part.id);
    for (const { graph, figure } of [
      { graph: m.graph, figure: part.figure },
      ...m.similar,
    ]) {
      const { points, objects, marks, steps } = GeometryCanvasPropsSchema.parse(
        figure.spec.props,
      );
      expect(points).toEqual(graph.args.figure);
      expect(marks).toEqual([]);
      const hidden = points.filter(p => p.hidden).map(p => p.id);
      expect(hidden.join('')).toBe(
        index < 2 ? 'UV' : index < 6 ? 'UVW' : 'UVWX',
      );
      const names = points.filter(p => !p.hidden).map(p => p.id);
      expect(names).toHaveLength(
        index < 2 ? 3 : index < 4 ? 4 : index < 6 ? 5 : 6,
      );
      if (index === 0) {
        expect(objects.filter(o => 'ray' in o)).toHaveLength(2);
        expect(steps?.map(st => st.show)).toEqual([
          ['base', names[0], names[1]],
          ['first'],
          ['second', names[2]],
        ]);
      }
      if (index >= 6) {
        expect(points[points.length - 1]).toEqual({
          id: names[5],
          inter: [
            [names[3], 'X'],
            [names[0], names[1]],
          ],
        });
      }
    }
  }
});

test.each([
  ['ABCDEF', 7, 60, 40, 1],
  ['PQRSTL', 8, 72, 46, 1],
  ['KLMNHG', 9, 56, 52, -1],
  ['IJKLMN', 6, 68, 49, 1],
] as const)(
  '%s constructs the bisector, point on the base and rhombus from the given angles',
  (letters, base, beta, gamma, sign) => {
    const [a, b, c, d, e, f] = letters.split('') as [
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    const paper = exercise.parts.find(p => p.id === 'an1Q5b')!;
    const practice = method(paper.id).similar;
    const props =
      [paper, ...practice].find(p => p.figure.spec.props.points[0]!.id === b)
        ?.figure.spec.props ??
      help.ladders.an1Q5b['man1Q5b.c_claim2'].kinds.idea.picture.figure.props;
    const { points } = GeometryCanvasPropsSchema.parse(props);
    const alpha = 180 - beta - gamma;
    expect(points.find(p => p.id === 'X')).toMatchObject({
      rotate: { of: c, about: d, deg: -sign * alpha },
    });
    const pos = figureOf(points as unknown as PointDef[]).positions[0]!;
    const xy = (key: string) => pos.get(key)!;
    const length = (u: string, v: string) => dist(xy(u), xy(v));
    const angle = (u: string, v: string, w: string) => angleIn(pos, u, v, w);
    expect(xy(a).y * sign).toBeGreaterThan(0);
    expect(length(b, c)).toBeCloseTo(base);
    expect(angle(a, b, c)).toBeCloseTo(beta);
    expect(angle(a, c, b)).toBeCloseTo(gamma);
    expect(angle(a, b, d)).toBeCloseTo(beta / 2);
    expect(angle(d, b, c)).toBeCloseTo(beta / 2);
    expect(angle(a, d, b) + angle(b, d, c)).toBeCloseTo(180);
    expect(angle(b, d, c) + beta / 2 + gamma).toBeCloseTo(180);
    expect(angle(c, d, f)).toBeCloseTo(alpha);
    expect(length(b, f) + length(f, c)).toBeCloseTo(base);
    expect(length(a, d) + length(d, c)).toBeCloseTo(length(a, c));
    expect(length(a, e) + length(e, b)).toBeCloseTo(length(a, b));
    for (const side of [length(e, d), length(d, f), length(f, b)])
      expect(side).toBeCloseTo(length(b, e));
    const corners = [
      angle(e, b, f),
      angle(b, e, d),
      angle(e, d, f),
      angle(d, f, b),
    ];
    [beta, 180 - beta, beta, 180 - beta].forEach((x, i) =>
      expect(corners[i]).toBeCloseTo(x),
    );
    expect(corners.reduce((sum, x) => sum + x, 0)).toBeCloseTo(360);
    expect(angle(e, d, b)).toBeCloseTo(beta / 2);
    expect(angle(b, d, f)).toBeCloseTo(beta / 2);
    expect(dot(vec(xy(e), xy(f)), vec(xy(b), xy(d)))).toBeCloseTo(0);
  },
);

test('two equal measures still require distinct angle names', () => {
  const id = 'an1Q2a';
  expect(mark(id, 1, 'ang(ABD)=60/2=30').kind).not.toBe('credit');
  expect(mark(id, 0, 'ang(DBC)=60/2=30').kind).not.toBe('credit');
});
