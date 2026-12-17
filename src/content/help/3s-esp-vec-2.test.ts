import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import { spaceFigOf, type SpaceFigArg } from '../../method/spaceLine';
import {
  v3,
  add3,
  mid3,
  centre3,
  mul3,
  coplanarVectors,
  type P3,
} from '../../engine/space';
import raw from '../exercises/3s-esp-vec-2.json';
import slips from '../exercises/3s-esp-vec-2.misconceptions.json';
import help from './3s-esp-vec-2.json';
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
test('the midpoint, centroid, basis and two membership tests agree', () => {
  const a = point('A'),
    b = point('B'),
    c = point('C'),
    ab = v3(a, b),
    ac = v3(a, c),
    w: P3 = [1, 0, 1];
  expect([a, b, c]).toEqual([
    [1, 0, 2],
    [2, 1, 0],
    [0, 3, 1],
  ]);
  expect(point('I')).toEqual(mid3(b, c));
  expect(point('G')).toEqual(centre3([a, b, c]));
  expect(v3(a, point('G'))).toEqual(mul3(2 / 3, v3(a, point('I'))));
  expect(coplanarVectors(ab, ac, w)).toBe(false);
  expect(add3(add3(ab, ac), mul3(2, w))).toEqual([2, 4, -1]);
  expect(answer('ev2Q2b').picks.at(-1)).toBe('(1;1;2)');
  expect(add3(mul3(2, ab), mul3(-1, ac))).toEqual(v3(a, point('D')));
  expect(add3(a, v3(ac, ab))).toEqual([3, -2, 1]);
  expect(answer('ev2Q3b').copy).toContain('m = 3');
  expect(add3(ab, ac)).toEqual(point('H'));
  expect(coplanarVectors(ab, ac, v3(a, point('O')))).toBe(false);
  expect(answer('ev2Q4b').copy).toContain('strictement parallèle');
});
