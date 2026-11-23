/**
 * The help of 4s-m-exp-ex1 (src/content/help/4s-m-exp-ex1.json): the checks
 * the generic help test (help.test.ts) cannot do for this exercise.
 * - a ladder for every step of his route, in his order;
 * - no small example uses the exercise's functions g or f, and levels 1 and
 *   2 never show a step's own result (a limit value or α's bounds on our
 *   function, the printed forms he has to reach);
 * - each line to fill ends on the engine's value: a limit line on the value
 *   the limit engine confirmed for its node, α's encadrement on the bounds
 *   it confirmed;
 * - the glossary covers the symbols and French words of the paper, and a
 *   long press on the paper finds them.
 */
import { CATALOG } from '../../app/exercises';
import {
  questionCtx,
  type QuestionCtx,
} from '../../hybrid/conductor/conductor';
import { helpedFrames } from './checks';
import { glossaryMatches, helpFor } from './help';
import type { Rich } from '../schema';
import type { Ladder } from './schema';
import { stepKey, type ResolvedAnswer } from '../loader';

const ID = '4s-m-exp-ex1';
const help = helpFor(ID)!;
const entry = CATALOG.find(e => e.id === ID)!;

function ctxOf(q: string): QuestionCtx {
  if (!entry.result.ok) {
    throw new Error(`${ID} does not load`);
  }
  return questionCtx(entry.result.loaded, entry.raw as never, q);
}

const QUESTIONS = Object.keys(help.ladders);

const texts = (r: Rich | undefined): string[] =>
  r === undefined
    ? []
    : [
        ...(r.ar ?? []).map(x => ('ar' in x ? x.ar : x.fr)),
        ...(r.fr !== undefined ? [r.fr] : []),
        ...(r.math !== undefined ? [r.math] : []),
      ];
const squash = (s: string): string => s.replace(/\s+/g, '');

/** Everything levels 1 and 2 show (words and formulas). */
function firstLevels(l: Ladder): string[] {
  return [
    ...l.idea.text.flatMap(texts),
    ...(l.idea.legend ?? []).flatMap(x => [x.math, ...texts(x.text)]),
    ...l.example.story.flatMap(texts),
    ...(l.example.legend ?? []).flatMap(x => [x.math, ...texts(x.text)]),
    ...l.example.lines.flatMap(x => [x.math, ...texts(x.say)]),
    ...texts(l.example.rule),
    ...texts(l.example.bridge),
  ].map(squash);
}

/** The exercise's functions and results, as the screen writes them. */
const OURS = [
  'e^{x}-x-1',
  '\\frac{e^{x}+1}{e^{x}-1}',
  '\\frac{2}{e^{x}-1}',
  '\\frac{2e^{x}}{e^{x}-1}',
  '1{,}54',
  '1{,}55',
  '\\frac{e^{2x}+1}{\\left(e^{x}-1\\right)^{2}}',
];

describe(`${ID} help: the file`, () => {
  it('parses, unreviewed, with a ladder for each step of his route, in his order', () => {
    expect(help.reviewed).toBe(false);
    expect(QUESTIONS).toEqual(
      (entry.raw as { parts: { id: string }[] }).parts.map(p => p.id),
    );
    for (const q of QUESTIONS) {
      expect(Object.keys(help.ladders[q]!)).toEqual(helpedFrames(ctxOf(q)));
    }
  });
});

describe(`${ID} help: what each level gives`, () => {
  it('no small example uses the functions of the exercise or its results', () => {
    const found = QUESTIONS.flatMap(q =>
      Object.entries(help.ladders[q]!).flatMap(([id, l]) =>
        firstLevels(l).flatMap(t =>
          OURS.filter(o => t.includes(squash(o))).map(o => `${q}/${id}: ${o}`),
        ),
      ),
    );
    expect(found).toEqual([]);
  });

  it('levels 1 and 2 never write a line to fill filled with its answer', () => {
    const found = QUESTIONS.flatMap(q =>
      Object.entries(help.ladders[q]!).flatMap(([id, l]) => {
        const fill = l.method.fill;
        if (!fill) {
          return [];
        }
        let i = 0;
        const filled = squash(
          fill.template.replace(/\{\}/g, () => fill.answer[i++] ?? ''),
        );
        return firstLevels(l).some(t => t.includes(filled))
          ? [`${q}/${id}`]
          : [];
      }),
    );
    expect(found).toEqual([]);
  });
});

describe(`${ID} help: the lines to fill end on the engine's values`, () => {
  const graphOf = (q: string, frame: string) => {
    const a = ctxOf(q).loaded.answers.get(stepKey.main(q, frame)) as
      | ResolvedAnswer
      | undefined;
    if (a?.kind !== 'method' || !('graph' in a)) {
      throw new Error(`${q}/${frame}: no graph`);
    }
    return a.graph;
  };

  it('a limit line ends on the value the limit engine confirmed', () => {
    let seen = 0;
    for (const q of QUESTIONS) {
      for (const [frame, l] of Object.entries(help.ladders[q]!)) {
        const fill = l.method.fill;
        if (
          !fill ||
          !/^lim\(/.test(fill.template) ||
          !fill.template.endsWith('={}')
        ) {
          continue;
        }
        const node = graphOf(q, frame).nodes.find(n => n.id === 'limit')!;
        const v = node.limit!.value;
        const written = v === '+inf' ? '+∞' : v === '-inf' ? '-∞' : v;
        expect({ q, answer: fill.answer.at(-1) }).toEqual({
          q,
          answer: written,
        });
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThanOrEqual(8);
  });

  it("α's encadrement is the one the engine confirmed", () => {
    const fill = help.ladders.exp1B4!['mB4.c_frame']!.method.fill!;
    const signs = graphOf('exp1B4', 'mB4.c_frame').nodes.find(
      n => n.id === 'signs',
    )!.relation as unknown as { bounds: [string, string] };
    expect(fill.answer).toEqual(signs.bounds);
  });
});

describe(`${ID} help: the glossary`, () => {
  it('has the symbols and the French words of the paper', () => {
    const ids = help.glossary.map(e => e.id);
    for (const id of [
      'lim',
      'fi',
      'impaire',
      'rstar',
      'side',
      'asymptote',
      'encadrement',
    ]) {
      expect(ids).toContain(id);
    }
    expect(help.glossary.filter(g => /[?؟]/.test(g.reading ?? ''))).toEqual([]);
  });

  it('a long press on the paper finds its entries', () => {
    const ids = (pressed: string) =>
      glossaryMatches(ID, pressed).map(e => e.id);
    expect(ids('Montrer que f est impaire.')).toEqual(
      expect.arrayContaining(['verifier', 'impaire']),
    );
    expect(ids('\\lim_{x \\to 0^{-}} f(x)')).toEqual(
      expect.arrayContaining(['lim', 'side']),
    );
    expect(
      ids('Δ : y = −x + 1 est une asymptote à (C) au voisinage de +∞'),
    ).toEqual(expect.arrayContaining(['asymptote', 'voisinage']));
    expect(ids('ℝ*')).toContain('rstar');
    expect(ids('1,54 < α < 1,55')).toContain('encadrement');
  });
});
