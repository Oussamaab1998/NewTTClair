import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import { spaceFigOf, type SpaceFigArg } from '../../method/spaceLine';
import { type P3 } from '../../engine/space';
import raw from '../exercises/3s-esp-dp-3.json';
import slips from '../exercises/3s-esp-dp-3.misconceptions.json';
import help from './3s-esp-dp-3.json';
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
test('all family members contain D, including the exceptional parallel member', () => {
  const f = (m: number, [x, y, z]: P3) => (1 + m) * x + (1 - m) * y + m * z - 2;
  const d = (a: number): P3 => [a, 2 - a, 2 - 2 * a];
  const delta = (b: number): P3 => [1 + b, b, 1 + b];
  expect([point('U'), point('V'), point('F'), point('H')]).toEqual([
    d(0),
    d(1),
    delta(0),
    delta(1),
  ]);
  expect(d(1.5)).toEqual([1.5, 0.5, -1]);
  expect(delta(0.5)).toEqual([1.5, 0.5, 1.5]);
  for (const m of [-9, -2, -1, 0, 0.25, 1, 7]) {
    expect(f(m, point('O'))).toBe(-2);
    for (const a of [-5, 0, 1 / 3, 6]) {
      expect(f(m, d(a))).toBeCloseTo(0, 10);
      expect(f(m, delta(a))).toBeCloseTo((m + 2) * a + 2 * m - 1, 10);
    }
    if (m !== -2) expect(f(m, delta((1 - 2 * m) / (m + 2)))).toBeCloseTo(0, 10);
  }
  expect(f(0.25, point('E'))).toBe(0);
  expect(answer('dp3Q3b1').copy).toContain('(1 − 2m)/(m + 2)');
  expect(answer('dp3Q3b2').copy).toContain('aucun point commun');
  expect(answer('dp3Q4b').picks.at(-1)).toBe('5x+3y+z-8=0');
});
