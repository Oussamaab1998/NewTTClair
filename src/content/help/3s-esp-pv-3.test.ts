import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import {
  add3,
  mul3,
  cross,
  dot3,
  planeAt,
  footOnPlane,
  norm3,
  v3,
  type P3,
} from '../../engine/space';
import raw from '../exercises/3s-esp-pv-3.json';
import slips from '../exercises/3s-esp-pv-3.misconceptions.json';
import help from './3s-esp-pv-3.json';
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
test('the normal, projection, volume and the entire parametric locus are consistent', () => {
  const K = point('K'),
    E = point('E'),
    base = point('M0'),
    ab = v3(A, B),
    n = cross(ab, v3(A, C));
  expect([A, B, C, E, K, base]).toEqual([
    [1, 1, 0],
    [2, 0, 1],
    [0, 3, 1],
    [2, 3, -1],
    [2 / 7, 13 / 7, -3 / 7],
    [1, 2, -2],
  ]);
  expect(n).toEqual([-3, -2, 1]);
  const P = { n: [3, 2, -1] as P3, d: -5 };
  expect([A, B, C, E].map(m => planeAt(P, m))).toEqual([0, 0, 0, 8]);
  expect(norm3(v3(K, footOnPlane(E, P)))).toBeCloseTo(0, 10);
  expect((norm3(n) * norm3(v3(E, K))) / 6).toBeCloseTo(4 / 3, 10);
  expect(answer('pv3Q3c').picks.at(-1)).toBe('V=4/3');
  expect(dot3(ab, P.n)).toBe(0);
  for (const t of [-5, 0, 0.5, 7]) {
    const m = add3(base, mul3(t, ab));
    expect(cross(ab, v3(A, m))).toEqual([1, 2, 1]);
    expect(planeAt(P, m)).toBe(4);
  }
  expect(answer('pv3Q4d').copy).toContain('strictement parallèle');
});
test('the proof distinguishes a necessary condition from a witness and a full locus', () => {
  expect(answer('pv3Q1b').picks.at(-1)).toBe('√14/2');
  expect(answer('pv3Q2a').copy).toContain('Réciproquement');
  expect(answer('pv3Q2b').picks.at(-1)).toBe('3x+2y-z-5=0');
  expect(answer('pv3Q3a').picks.at(-1)).toBe('E est hors du plan.');
  expect(answer('pv3Q3b').picks.at(-1)).toBe('4√14/7');
  expect(answer('pv3Q4a').picks.at(-1)).toBe('AB⊥w');
  expect(answer('pv3Q4b').picks.at(-1)).toBe('M_0∈Γ');
  expect(answer('pv3Q4c').picks).toEqual([
    'Une droite par M₀ de direction AB.',
    'AB∧M_0M=0',
  ]);
  expect(answer('pv3Q4d').picks.at(-1)).toBe(
    'La droite est strictement parallèle au plan.',
  );
});
