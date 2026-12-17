import { loadChecked } from '../../app/exercises';
import raw from '../exercises/2s-t1-ch02-2.json';
import mistakes from '../exercises/2s-t1-ch02-2.misconceptions.json';
import help from './2s-t1-ch02-2.json';
import { HelpFileSchema } from './schema';

const result = loadChecked(raw, mistakes);
if (!result.ok) throw new Error(result.errors.join('\n'));
const parts = result.loaded.exercise.parts;
const ladders = HelpFileSchema.parse(help).ladders;
const slips = new Set(mistakes.map(m => m.id));
const length = (x: number) => 60 - 2 * x;
const area = (x: number) => x * length(x);
const diagonalSquared = (x: number) => x * x + length(x) ** 2;

test('all displayed values resolve and every named calculation error has feedback', () => {
  expect(JSON.stringify(result.loaded.exercise)).not.toContain('\\val{');
  for (const [key, [n, d]] of result.loaded.values) {
    expect(n / d).toBe(Number(key.slice(1)));
  }
  for (const part of raw.parts) {
    const method = part.groups[0]!.steps.find(s => s.kind === 'method')!;
    const { args } = method.graph!;
    if (!('knownWrong' in args)) continue;
    for (const slip of args.knownWrong) {
      expect(slips.has('mut.' + slip.id)).toBe(true);
    }
  }
});

function answer(id: string) {
  const part = parts.find(p => p.id === id)!;
  const cards = part.groups.flatMap(g =>
    g.steps.flatMap(s =>
      s.kind === 'mframe' && s.frame.type === 'cards' ? [s.frame.cards] : [],
    ),
  );
  const picks = cards.map(options => {
    const correct = options.filter(o => o.truth === 'true');
    expect(correct).toHaveLength(1);
    return correct[0]!.text
      .math!.replace(/\s/g, '')
      .replace(/\\times/g, '×')
      .replace(/\^\{2\}/g, '²')
      .replace(/\\sqrt\{(\d+)\}/g, '√$1')
      .replace(/\\leq/g, '≤')
      .replace(/\\geq/g, '≥');
  });
  return { picks, copy: part.writeup!.modelFr.join(' ') };
}

test.each(parts.map(p => p.id))(
  '%s connects each step to three distinct questions and the right error explanations',
  id => {
    const part = raw.parts.find(p => p.id === id)!;
    const method = part.groups[0]!.steps.find(s => s.kind === 'method')!;
    const steps = ladders[id]!;
    expect(Object.keys(steps)).toEqual(
      method.plan!.cards.map(c => 'm' + id + '.' + c.id),
    );
    expect(new Set(method.recipe!.pool.map(c => c.text.simple)).size).toBe(
      method.recipe!.pool.length,
    );
    for (const [frame, ladder] of Object.entries(steps)) {
      const questions = ladder.questions!;
      expect(new Set(questions.map(q => q.ask.simple)).size).toBe(3);
      const card = method.picks!.find(c => frame === 'm' + id + '.' + c.id);
      const refs = questions.flatMap(q =>
        q.misconception ? [q.misconception] : [],
      );
      for (const ref of refs) expect(slips.has(ref)).toBe(true);
      if (card) {
        expect(ladder.method.fill).toBeUndefined();
        expect(new Set(refs)).toEqual(
          new Set(
            card.cards.flatMap(c =>
              c.misconceptionId ? [c.misconceptionId] : [],
            ),
          ),
        );
      } else expect(ladder.method.fill).toBeDefined();
      expect(JSON.stringify(ladder)).not.toContain('\\val{');
    }
  },
);

test('illustrations use a different enclosure, sign polynomial and named model functions', () => {
  const seen = new Set<string>();
  for (const steps of Object.values(help.ladders)) {
    for (const { kinds } of Object.values(steps)) {
      for (const {
        picture: { figure },
      } of [kinds.idea, kinds.example]) {
        seen.add(figure.component);
        const props = figure.props;
        if ('fn' in props) {
          expect(props.name).toBe('h');
          expect(props.fn).not.toMatch(/60|240|3600|450|720/);
        } else if ('model' in props) {
          expect(props.reveal).toBe(true);
          expect(
            props.model.points.map((p: { value: number }) => p.value),
          ).toEqual([-7, 4]);
          expect(props.model.rows[0]).toMatchObject({
            expr: 'x^2+3*x-28',
            signs: ['+', '-', '+'],
            marks: ['0', '0'],
          });
        } else {
          expect(props.points.map((p: { at: number[] }) => p.at)).toEqual([
            [0, 4],
            [7, 4],
            [7, 0],
            [0, 0],
          ]);
          expect(props.marks).toEqual(
            expect.arrayContaining([
              expect.objectContaining({ text: 'mur' }),
              expect.objectContaining({ text: '4 m' }),
              expect.objectContaining({ text: '7 m' }),
            ]),
          );
        }
      }
    }
  }
  expect(seen).toEqual(
    new Set(['GeometryCanvas', 'TableBuilder', 'FunctionPlot']),
  );
});

test('each order pays delivery once and both suppliers tie only at the crossing', () => {
  const first = (L: number) => 7.5 * L;
  const second = (L: number) => 6 * L + 54;
  for (const [i, L] of [30, 60].entries()) {
    expect(answer('en2A1a' + (2 * i + 1)).picks).toEqual([
      '7.5×' + L,
      first(L) + 'D',
    ]);
    expect(answer('en2A1a' + (2 * i + 2)).picks).toEqual([
      '6×' + L + '+54',
      second(L) + 'D',
    ]);
  }
  const threshold = 54 / (7.5 - 6);
  const { copy, picks } = answer('en2A1b');
  expect(copy).toContain('L = ' + threshold);
  expect(copy).toContain(first(threshold) + ' D');
  expect(first(threshold)).toBe(second(threshold));
  expect(first(threshold - 1)).toBeLessThan(second(threshold - 1));
  expect(first(threshold + 1)).toBeGreaterThan(second(threshold + 1));
  expect(picks).toEqual(['6L+54<7.5L', 'f<g,f=g,f>g']);
});

test('the wall removes one side and the maximum and both areas of 352 use that same constraint', () => {
  expect(answer('en2B1a').picks).toEqual(['60-2x', 'x\\in]0;30[']);
  expect(answer('en2B1b').picks).toEqual(['x(60-2x)', 'A(x)=-2x²+60x']);
  expect(answer('en2B2a').picks[1]).toBe('-2(x-15)²+450');
  const widths = Array.from({ length: 29 }, (_, i) => i + 1);
  const best = Math.max(...widths.map(area));
  const x = widths.find(w => area(w) === best)!;
  expect(answer('en2B2b').picks[1]).toBe(
    best + 'm²,' + x + 'm×' + length(x) + 'm',
  );
  expect(answer('en2B3a').picks).toEqual([
    widths
      .filter(w => area(w) === 352)
      .map(w => w + 'm×' + length(w) + 'm')
      .join(','),
  ]);
});

test('rounding the exact ends to the nearest centimetre gives two inadmissible widths', () => {
  const needed = 30 * 12;
  const offset = Math.sqrt((area(15) - needed) / 2);
  const ends = [15 - offset, 15 + offset];
  expect(answer('en2B3b1').picks).toEqual(['x²-30x+180≤0', '[15-3√5;15+3√5]']);
  expect(offset).toBeCloseTo(3 * Math.sqrt(5), 12);
  const { copy, picks } = answer('en2B3b2');
  expect(picks[1]).toBe(ends.map(w => w.toFixed(2) + 'm').join(','));
  for (const [i, end] of ends.entries()) {
    expect(area(end)).toBeCloseTo(needed, 10);
    const rounded = Number(end.toFixed(2));
    expect(area(rounded)).toBeLessThan(needed);
    expect(copy).toContain(area(rounded).toFixed(4));
    const inside = rounded + (i === 0 ? 0.01 : -0.01);
    expect(area(inside)).toBeGreaterThan(needed);
    expect(copy).toContain(inside.toFixed(2) + ' m');
  }
});

test('Pythagoras gives two algebraic roots but only one enclosure, and the minimum is a length', () => {
  expect(answer('en2B4a').picks).toEqual([
    'd²=x²+(60-2x)²',
    'd²=5x²-240x+3600',
  ]);
  const widths = Array.from({ length: 31 }, (_, i) => i);
  expect(widths.filter(x => diagonalSquared(x) === 900)).toEqual([18, 30]);
  expect(length(30)).toBe(0);
  expect(answer('en2B4b').picks[1]).toBe('x=18,60-2×30=0');
  for (const x of widths)
    expect(diagonalSquared(x)).toBe(5 * (x - 24) ** 2 + 720);
  const min = Math.min(...widths.map(diagonalSquared));
  const x = widths.find(w => diagonalSquared(w) === min)!;
  expect(answer('en2B4c1').picks[1]).toBe('d²=5(x-' + x + ')²+' + min);
  expect(answer('en2B4c2').picks[1]).toBe('x=' + x + ',d²=' + min);
  const final = answer('en2B4c3');
  expect(final.picks).toEqual([
    'd≥√' + min,
    Math.sqrt(min / 5) + '√5m,' + x + 'm×' + length(x) + 'm',
  ]);
  expect(final.copy).toContain(Math.sqrt(min).toFixed(2) + ' m');
});
