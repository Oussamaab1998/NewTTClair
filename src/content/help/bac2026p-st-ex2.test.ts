import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import {
  distToPlane,
  planeAt,
  footOnPlane,
  norm3,
  v3,
  type P3,
} from '../../engine/space';
import raw from '../exercises/bac2026p-st-ex2.json';
import slips from '../exercises/bac2026p-st-ex2.misconceptions.json';
import help from './bac2026p-st-ex2.json';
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
test('the two tangent points and both section radii follow from the printed centres', () => {
  const H = point('H'),
    omega = point('W'),
    P = { n: [1, -2, 2] as P3, d: 2 },
    Q = { n: [3, 0, 0] as P3, d: -2 };
  expect([A, B, C, H, omega]).toEqual([
    [3, -1, 1],
    [2, 1, -1],
    [0, -1, 1],
    [-2 / 3, 1 / 3, -1 / 3],
    [2 / 3, -1, 1],
  ]);
  for (const [centre, r, contact] of [
    [A, 3, B],
    [C, 2, H],
  ] as const) {
    expect(distToPlane(centre, P)).toBeCloseTo(r, 10);
    expect(norm3(v3(contact, footOnPlane(centre, P)))).toBeCloseTo(0, 10);
    expect(norm3(v3(omega, footOnPlane(centre, Q)))).toBeCloseTo(0, 10);
    expect(r * r - distToPlane(centre, Q) ** 2).toBeCloseTo(32 / 9, 10);
  }
  for (const m of [A, B, C, H, omega]) {
    const diff = norm3(v3(A, m)) ** 2 - 9 - (norm3(v3(C, m)) ** 2 - 4);
    expect(diff).toBeCloseTo(-2 * planeAt(Q, m), 10);
  }
  expect(answer('bt6Q4a').copy).toContain('Inversement');
  expect(answer('bt6Q4d').copy).toContain('4√2/3');
});
test('the common plane alone is insufficient and the final answer is the section circle', () => {
  expect(raw.section).toBe('sciences-techniques');
  expect(raw.paper.source).toBe(
    'Bac Sciences techniques 2026, session principale, exercice 2',
  );
  expect(answer('bt6Q1a').picks.at(-1)).toBe('R=3');
  expect(answer('bt6Q2b').picks).toEqual(['AB', 'x-2y+2z+2=0']);
  expect(answer('bt6Q3a').picks.at(-1)).toBe('C(0;-1;1),R=2');
  expect(answer('bt6Q3b').picks.at(-1)).toBe('Le plan est tangent à S′.');
  expect(answer('bt6Q3c').picks).toEqual(['H∈P', 'CH=(-2/3)n']);
  expect(answer('bt6Q4a').picks.at(-1)).toBe("M∈S',M∈Q");
  expect(answer('bt6Q4b').picks.at(-1)).toBe('(AC)⊥Q');
  expect(answer('bt6Q4c').picks.at(-1)).toBe('Ω,r=4√2/3');
  expect(answer('bt6Q4d').picks).toEqual(["S'∩Q", "S∩S'=Γ"]);
});
