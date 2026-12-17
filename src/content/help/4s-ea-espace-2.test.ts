import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import {
  add3,
  colinear,
  distToPlane,
  dot3,
  footOnPlane,
  linePlane,
  mul3,
  norm3,
  planeAt,
  planeOf,
  v3,
  type P3,
} from '../../engine/space';
import raw from '../exercises/4s-ea-espace-2.json';
import slips from '../exercises/4s-ea-espace-2.misconceptions.json';
import help from './4s-ea-espace-2.json';
import { HelpFileSchema } from './schema';

const result = loadChecked(raw, slips);
if (!result.ok) throw new Error(result.errors.join('\n'));
const { exercise } = result.loaded;
const { ladders } = HelpFileSchema.parse(help);
const space = raw.parts[0]!.groups[0]!.steps.find(s => s.kind === 'method')!
  .graph!.args;
const point = (id: string) =>
  space.points.find(p => p.id === id)!.at as unknown as P3;
const A = point('A'),
  B = point('B'),
  I = point('I'),
  K = point('K');
const u = space.named.u as unknown as P3;
const P = { n: space.named.n as unknown as P3, d: -1 };
const Q = { n: space.named["n'"] as unknown as P3, d: 4 };
function answer(id: string) {
  const part = exercise.parts.find(p => p.id === id)!;
  const picks = part.groups.flatMap(g =>
    g.steps.flatMap(s => {
      if (s.kind !== 'mframe' || s.frame.type !== 'cards') return [];
      const correct = s.frame.cards.filter(c => c.truth === 'true');
      expect(correct).toHaveLength(1);
      const text = correct[0]!.text;
      return [
        text.math
          ?.replace(/\s/g, '')
          .replace(/\\sqrt\{(\d+)\}/g, '√$1')
          .replace(/\^\{2\}/g, '²') ?? text.simple,
      ];
    }),
  );
  return { picks, copy: part.writeup!.modelFr.join(' ') };
}

test.each(raw.parts.map(p => p.id))(
  '%s has distinct trip labels, complete help and separate read-only models',
  id => {
    const part = raw.parts.find(p => p.id === id)!;
    const method = part.groups[0]!.steps.find(s => s.kind === 'method')!;
    const frames = ladders[id]!;
    const cards = method.plan!.cards;
    expect(new Set(cards.map(c => c.short.simple)).size).toBe(cards.length);
    expect(Object.keys(frames)).toEqual(cards.map(c => 'm' + id + '.' + c.id));
    const screen = SolidViewerPropsSchema.parse(part.figure.spec.props);
    expect(screen.pick).toBe(true);
    for (const p of screen.points) expect(p).toMatchObject({ at: point(p.id) });
    for (const [key, ladder] of Object.entries(frames)) {
      expect(new Set(ladder.questions!.map(q => q.ask.simple)).size).toBe(3);
      expect(JSON.stringify(ladder)).not.toContain('\\val{');
      const pick = method.picks!.find(c => 'm' + id + '.' + c.id === key);
      if (pick) {
        const ids = new Set(
          pick.cards.flatMap(c =>
            c.misconceptionId ? [c.misconceptionId] : [],
          ),
        );
        expect(
          new Set(
            ladder.questions!.flatMap(q =>
              q.misconception ? [q.misconception] : [],
            ),
          ),
        ).toEqual(ids);
        for (const slip of ids)
          expect(slips.find(m => m.id === slip)?.why).toBeTruthy();
        expect(ladder.method.fill).toBeUndefined();
      } else expect(ladder.method.fill).toBeDefined();
      for (const kind of [ladder.kinds!.idea, ladder.kinds!.example]) {
        const figure = kind.picture.figure;
        expect(figure.component).toBe('SolidViewer');
        const model = SolidViewerPropsSchema.parse(figure.props);
        expect(model.pick).toBe(false);
        expect(model.segments.length).toBeGreaterThan(0);
        for (const p of model.points)
          expect(['A', 'B', 'I', 'K']).not.toContain(p.id);
      }
    }
  },
);
test('the coordinates and normals throughout match the printed problem', () => {
  expect([A, B, u, P.n, Q.n]).toEqual([
    [1, -2, 0],
    [3, 0, 4],
    [1, 1, 2],
    [2, -1, 1],
    [1, 1, -1],
  ]);
  for (const part of raw.parts) {
    const args = part.groups[0]!.steps.find(s => s.kind === 'method')!.graph!
      .args;
    expect(args.named).toEqual(space.named);
    expect(args.points.slice(0, 4)).toEqual(space.points);
    expect(args).not.toHaveProperty('cross');
  }
  expect(exercise).not.toHaveProperty('section');
  expect(JSON.stringify(exercise)).not.toContain('\\val{');
});
test('the line passes through A and B, meets P once and misses the parallel plane', () => {
  expect(answer('es2Q1a').picks[1]).toBe('M(1;-2;0)');
  const t = (B[0] - A[0]) / u[0];
  expect(add3(A, mul3(t, u))).toEqual(B);
  expect(answer('es2Q1b').picks[1]).toBe('y=' + B[1] + ',z=' + B[2]);
  expect(dot3(P.n, u)).toBe(3);
  expect(linePlane({ p: A, u }, P)).toEqual(I);
  expect(answer('es2Q2a').copy).toContain('I(0, −3, −2)');
  expect(dot3(Q.n, u)).toBe(0);
  expect(planeAt(Q, A)).toBe(3);
  expect(linePlane({ p: A, u }, Q)).toBeNull();
  expect(answer('es2Q2b').picks[1]).toContain('strictement parallèle');
  expect(distToPlane(A, Q)).toBeCloseTo(Math.sqrt(3), 12);
  expect(answer('es2Q2c').picks[1]).toBe("d(A,P')=√3");
});
test('hidden witnesses describe the printed perpendicular planes and their common line', () => {
  const q = raw.parts.find(p => p.id === 'es2Q3b')!;
  const pts = q.groups[0]!.steps.find(s => s.kind === 'method')!.graph!.args
    .points;
  const C = pts.find(p => p.id === 'C')!.at as unknown as P3;
  const D = pts.find(p => p.id === 'D')!.at as unknown as P3;
  expect(colinear(planeOf(C, D, I).n, P.n)).toBe(true);
  expect(colinear(planeOf(C, D, K).n, Q.n)).toBe(true);
  expect(dot3(P.n, Q.n)).toBe(0);
  expect(answer('es2Q3a').picks[1]).toBe("P\\perpP'");
  expect(answer('es2Q3b').picks[1]).toBe("P∩P'=D");
  expect(C).toEqual([-1, 0, 3]);
  expect(v3(C, D)).toEqual([0, 1, 1]);
  for (const plane of [P, Q]) {
    expect(planeAt(plane, C)).toBe(0);
    expect(dot3(plane.n, v3(C, D))).toBe(0);
  }
});
test('the centre, radius, exterior point and circular section agree with the sphere equation', () => {
  const r2 = dot3(A, A) + 4;
  expect(answer('es2Q4a').picks[1]).toBe('A(1;-2;0),R=' + Math.sqrt(r2));
  const ab2 = dot3(v3(A, B), v3(A, B));
  expect(ab2).toBeGreaterThan(r2);
  expect(answer('es2Q4b').picks[1]).toContain('extérieur');
  expect(answer('es2Q4b').copy).toContain(String(ab2));
  expect(footOnPlane(A, Q)).toEqual(K);
  expect(planeAt(Q, K)).toBe(0);
  expect(colinear(v3(A, K), Q.n)).toBe(true);
  const d = norm3(v3(A, K));
  expect(d).toBeLessThan(Math.sqrt(r2));
  const section2 = r2 - dot3(v3(A, K), v3(A, K));
  expect(answer('es2Q4c').picks).toEqual([
    expect.stringContaining('Un cercle'),
    'K(' + K.join(';') + '),r=√' + section2,
  ]);
});
