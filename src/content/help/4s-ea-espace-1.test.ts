import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import { cross, dot3, norm3, v3, type P3 } from '../../engine/space';
import raw from '../exercises/4s-ea-espace-1.json';
import slips from '../exercises/4s-ea-espace-1.misconceptions.json';
import help from './4s-ea-espace-1.json';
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
test('the height, signed angle, volume and both computations of the area agree', () => {
  const D = point('D'),
    ab = v3(A, B),
    ac = v3(A, C),
    ad = v3(A, D);
  expect([A, B, C, D]).toEqual([
    [1, 1, 1],
    [4, -1, 1],
    [1, 3, 0],
    [3, 4, 7],
  ]);
  expect(dot3(ab, ac) / (norm3(ab) * norm3(ac))).toBeCloseTo(
    -4 / Math.sqrt(65),
    10,
  );
  expect(answer('es1Q1a').copy).toContain('−4/√65');
  expect(cross(ab, ac)).toEqual(ad);
  expect([dot3(ab, ad), dot3(ac, ad)]).toEqual([0, 0]);
  expect((norm3(cross(ab, ac)) * norm3(ad)) / 6).toBeCloseTo(49 / 6, 10);
  expect(answer('es1Q2c').picks.at(-1)).toBe('V=49/6');
  expect(cross(ab, ad)).toEqual([-12, -18, 13]);
  expect(norm3(cross(ab, ad)) / 2).toBeCloseTo((norm3(ab) * norm3(ad)) / 2, 10);
  for (const id of ['es1Q3a', 'es1Q3b'])
    expect(answer(id).copy).toContain('7√13 / 2');
});
test('both area routes end on the same exact result with different starting facts', () => {
  expect(answer('es1Q1a').picks.at(-1)).toBe('L’angle en A est obtus.');
  expect(answer('es1Q1c').picks).toEqual(['N/2', '7/2']);
  expect(answer('es1Q2a').picks.at(-1)).toBe('(AD)⊥(ABC)');
  expect(answer('es1Q2b').picks.at(-1)).toBe('AD=AB∧AC');
  expect(answer('es1Q3a').picks).toEqual(['AB∧AD', '7√13/2']);
  expect(answer('es1Q3b').picks).toEqual(['AB⊥AD', '7√13/2']);
});
