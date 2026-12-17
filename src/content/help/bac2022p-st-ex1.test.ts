import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import {
  cross,
  distToPlane,
  planeAt,
  footOnPlane,
  norm3,
  v3,
  type P3,
} from '../../engine/space';
import raw from '../exercises/bac2022p-st-ex1.json';
import slips from '../exercises/bac2022p-st-ex1.misconceptions.json';
import help from './bac2022p-st-ex1.json';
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
  C = point('C');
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
          ?.replace(/\\perp /g, '⊥')
          .replace(/\\in /g, '∈')
          .replace(/\s/g, '')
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
          expect(['A', 'B', 'C']).not.toContain(p.id);
      }
    }
  },
);
test('the two plane sections meet in the two endpoints of the common chord', () => {
  const E = point('E'),
    H = point('H'),
    P = { n: [1, 1, 1] as P3, d: 3 },
    Q = { n: [1, -5, 1] as P3, d: -3 };
  expect([A, B, C, E, H]).toEqual([
    [-1, -1, -1],
    [-2, -1, 0],
    [1, 1, -5],
    [1, 0, 2],
    [-1, -2, 0],
  ]);
  const n = cross(v3(A, B), v3(A, C));
  expect(n).toEqual([-2, -2, -2]);
  expect(footOnPlane(E, P)).toEqual(H);
  expect((norm3(n) * distToPlane(E, P)) / 6).toBeCloseTo(2, 10);
  expect(answer('bt2Q1d').picks.at(-1)).toBe('V=2');
  expect(planeAt(Q, E)).toBe(0);
  expect(norm3(cross(P.n, Q.n))).toBeGreaterThan(0);
  for (const m of [A, B]) {
    expect([planeAt(P, m), planeAt(Q, m)]).toEqual([0, 0]);
    expect(norm3(v3(H, m)) ** 2).toBeCloseTo(2, 10);
    expect(norm3(v3(E, m)) ** 2).toBeCloseTo(14, 10);
  }
  expect(answer('bt2Q3d').copy).toContain('ζ₁ ∩ ζ₂ = {A, B}');
});
test('the paper keeps its normal and the smaller circle has its own centre', () => {
  expect(raw.section).toBe('sciences-techniques');
  expect(raw.paper.source).toBe(
    'Bac Sciences techniques 2022, session principale, exercice 1',
  );
  expect(answer('bt2Q1b').picks.at(-1)).toBe('x+y+z+3=0');
  expect(answer('bt2Q1c').picks).toEqual(['HE=(2;2;2)', 'H']);
  expect(answer('bt2Q2a').picks.at(-1)).toBe('E(1;0;2),R=√14');
  expect(answer('bt2Q2b').picks).toEqual(['r²=R²-d²', 'H,r=√2']);
  expect(answer('bt2Q2c').picks.at(-1)).toBe('A∈ζ_1,B∈ζ_1');
  expect(answer('bt2Q3a').picks.at(-1)).toBe('P∩Q=(AB)');
  expect(answer('bt2Q3b').picks.at(-1)).toBe('E∈Q');
  expect(answer('bt2Q3c').picks).toEqual(['d=0', 'E,r=√14']);
  expect(answer('bt2Q3d').picks).toEqual([
    'S∩(AB)',
    'Au plus deux points distincts.',
  ]);
});
