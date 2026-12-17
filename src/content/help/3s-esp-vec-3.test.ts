import { loadChecked } from '../../app/exercises';
import { SolidViewerPropsSchema } from '../../components/space/solidViewerSchema';
import { spaceFigOf, type SpaceFigArg } from '../../method/spaceLine';
import {
  dist3,
  v3,
  add3,
  mul3,
  centre3,
  mid3,
  coplanarVectors,
  type P3,
} from '../../engine/space';
import raw from '../exercises/3s-esp-vec-3.json';
import slips from '../exercises/3s-esp-vec-3.misconceptions.json';
import help from './3s-esp-vec-3.json';
import { HelpFileSchema } from './schema';

const result = loadChecked(raw, slips);
if (!result.ok) throw new Error(result.errors.join('\n'));
const { exercise } = result.loaded;
const { ladders } = HelpFileSchema.parse(help);
const space = raw.parts[0]!.groups[0]!.steps.find(s => s.kind === 'method')!
  .graph!.args;
const positions = spaceFigOf(space as unknown as SpaceFigArg).positions;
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
test('identities vary t independently of the six tetrahedron positions', () => {
  expect(positions).toHaveLength(6);
  for (const pos of positions) {
    const A = pos.get('A')!,
      B = pos.get('B')!,
      C = pos.get('C')!,
      D = pos.get('D')!,
      I = mid3(A, B),
      J = mid3(C, D),
      G = centre3([B, C, D]);
    const near = (u: P3, v: P3) => expect(dist3(u, v)).toBeLessThan(1e-8);
    for (const t of [0.01, 0.25, 0.4, 0.5, 2 / 3, 0.97]) {
      const step = (a: P3, b: P3) => add3(a, mul3(t, v3(a, b)));
      const M = step(A, C),
        N = step(B, C),
        P = step(B, D),
        Q = step(A, D);
      near(v3(M, N), mul3(1 - t, v3(A, B)));
      near(v3(Q, P), v3(M, N));
      near(v3(M, Q), mul3(t, v3(C, D)));
      near(v3(N, P), v3(M, Q));
      near(mid3(M, P), mid3(N, Q));
      near(mid3(M, P), step(I, J));
      expect(coplanarVectors(v3(M, N), v3(M, Q), v3(M, G))).toBe(t === 2 / 3);
      if (t === 2 / 3) near(mid3(N, P), G);
    }
  }
  expect(answer('ev3Q5b').copy).toContain(']IJ[');
  expect(answer('ev3Q6b').copy).toContain('−bt = 1/3 − t');
  expect(answer('ev3Q6c1').copy).toContain('si et seulement si t = 2/3');
  expect(answer('ev3Q6c2').picks.at(-1)).toBe('G est le milieu de NP.');
});
test('the moving points stay symbolic until the final midpoint check', () => {
  for (const part of raw.parts) {
    const g = part.groups[0]!.steps.find(s => s.kind === 'method')!.graph!
      .args as unknown as SpaceFigArg & {
      values: { free?: string[]; given?: boolean }[];
    };
    if (part.id !== 'ev3Q6c2')
      expect(g.points!.some(p => 'MNPQ'.includes(p.id))).toBe(false);
    if (
      ['1a', '1b', '2', '3', '4b2', '4b3', '5a', '5b', '6b'].includes(
        part.id.slice(4),
      )
    ) {
      expect(g.values.some(v => v.free?.includes('t') && v.given)).toBe(true);
    }
    if (part.id === 'ev3Q6b')
      expect(g.values[0]!.free).toEqual(['a', 'b', 't']);
  }
});
