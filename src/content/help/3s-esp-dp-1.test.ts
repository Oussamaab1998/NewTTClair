import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import { spaceFigOf, type SpaceFigArg } from '../../method/spaceLine';
import { v3, add3, mul3, type P3 } from '../../engine/space';
import raw from '../exercises/3s-esp-dp-1.json';
import slips from '../exercises/3s-esp-dp-1.misconceptions.json';
import help from './3s-esp-dp-1.json';
import { HelpFileSchema } from './schema';

const result = loadChecked(raw, slips);
if (!result.ok) throw new Error(result.errors.join('\n'));
const { exercise } = result.loaded;
const { ladders } = HelpFileSchema.parse(help);
const space = raw.parts[0]!.groups[0]!.steps.find(s => s.kind === 'method')!
  .graph!.args;
const positions = spaceFigOf(space as unknown as SpaceFigArg).positions;
const point = (id: string) => positions[0]!.get(id)!;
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
    expect(screen.segments.length).toBeGreaterThan(0);
    expect(method.graph!.args).not.toHaveProperty('cross');
    expect(raw).not.toHaveProperty('section');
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
test('the third coordinate excludes D and the parallel line misses the plane', () => {
  const A = point('A'),
    B = point('B'),
    u = v3(A, B);
  expect([A, B]).toEqual([
    [2, -1, 0],
    [3, 1, -2],
  ]);
  expect(add3(A, mul3(3, u))).toEqual(point('C'));
  expect(add3(A, mul3(-2, u))).toEqual([0, -5, 4]);
  expect(point('D')).toEqual([0, -5, 3]);
  const f = ([x, y, z]: P3) => x + y + z - 1;
  expect([f(A), f(B)]).toEqual([0, 1]);
  for (const t of [-13, -1, 0, 0.25, 8]) {
    expect(f(add3(A, mul3(t, u)))).toBe(t);
    expect(f(add3(point('F'), mul3(t, [1, -1, 0])))).toBe(3);
  }
  expect(answer('dp1Q1b').picks.at(-1)).toBe('Seul C appartient à (AB).');
  expect(answer('dp1Q4').picks.at(-1)).toBe('x+y+z-2=0');
});
