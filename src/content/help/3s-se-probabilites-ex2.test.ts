/**
 * The help of 3s-se-probabilites-ex2 (one urn of 3 red and 2 white balls,
 * two balls drawn with replacement, without, at once; the best way; three
 * games), checked where the generic test (help.test.ts) cannot go:
 * - every formula of the file is drawn by the math renderer;
 * - every solved line of a small example is true (fractions, products,
 *   C_{n}^{p});
 * - the coincidence scan: no value a small example states or computes is a
 *   value of the exercise or of its similar questions (every node of every
 *   question's route, every engine value), computed with the engine and the
 *   method graphs; the paper's own numbers (3 red, 2 white, 5 balls, the
 *   certain event 1) and the small whole numbers (up to 10) and a half (as
 *   the generic check) excepted;
 * - levels 1 and 2 never hold the step's own result, level 3 gives the
 *   operands and never the result (on a chip or in its text);
 * - a card step's levels never copy the right card;
 * - the line to fill earns credit on its step (a step of two values, a
 *   tree's two branches or its four issues, takes one line per value: the
 *   filled line credits one of them);
 * - the glossary: at least six entries, every match is something the screen
 *   shows, no number of the exercise in it, no reading that asks;
 * - the owner's words that the shared lexicon does not hold yet.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { credit } from '../../ai/session/state';
import { CATALOG } from '../../app/exercises';
import type { Fraction } from '../../engine/rational';
import { sameRat } from '../../engine/rationalFormat';
import {
  act,
  questionCtx,
  startQuestion,
  type QuestionCtx,
} from '../../hybrid/conductor/conductor';
import { isTouring } from '../../hybrid/tour/tour';
import { parseLatexSubset } from '../../lesson/math/latexSubset';
import { evalChain } from '../../method/lineChain';
import exRaw from '../exercises/3s-se-probabilites-ex2.json';
import tripsRaw from '../trips.3s-se-probabilites-ex2.json';
import { stepKey, type ResolvedAnswer } from '../loader';
import type { Rich } from '../schema';
import { helpFor } from './help';
import type { Ladder } from './schema';

const EX = '3s-se-probabilites-ex2';
const QUESTIONS = exRaw.parts.map(p => p.id);
/** The paper's own numbers: 3 red balls, 2 white ones, 5 in all, two balls drawn, three games; and 1, the certain event (every check of a tree sums to it). */
const PAPER: Fraction[] = [1, 2, 3, 5].map(x => [x, 1]);
/** Small whole numbers and a half come up in every example: they give nothing away (as help/checks.ts). */
const trivial = (v: Fraction): boolean =>
  (v[1] === 1 && Math.abs(v[0]) <= 10) || sameRat(v, [1, 2]);

const entry = CATALOG.find(e => e.id === EX)!;
const help = helpFor(EX)!;

function loaded() {
  if (!entry.result.ok) {
    throw new Error(entry.result.errors.join('\n'));
  }
  return entry.result.loaded;
}

const ctxOf = (q: string): QuestionCtx =>
  questionCtx(loaded(), entry.raw as never, q);

function answerOf(ctx: QuestionCtx, id: string) {
  const a = ctx.loaded.answers.get(stepKey.main(ctx.questionId, id)) as
    | ResolvedAnswer
    | undefined;
  return a?.kind === 'method' && 'graph' in a ? a : null;
}

// ---------------------------------------------------------------------------
// Reading the help's LaTeX.

/** One side of a LaTeX formula as the board's plain text, or null (a letter, a word). */
function plainSide(side: string): string | null {
  let s = side
    .replace(/([CA])_\{(\d+)\}\^\{(\d+)\}/g, '$1($2,$3)')
    .replace(/\\left|\\right/g, '')
    .replace(/\\ldots/g, '')
    .replace(/\{,\}/g, '.')
    .replace(/\\[,;!: ]/g, ' ')
    .replace(/\\times|\\cdot/g, '*')
    .replace(/\\div/g, '/');
  for (let i = 0; i < 8 && /\\frac/.test(s); i += 1) {
    s = s.replace(
      /\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g,
      (_m, a: string, b: string) => `((${a})/(${b}))`,
    );
  }
  s = s.replace(/[{}]/g, m => (m === '{' ? '(' : ')')).trim();
  if (s === '' || /\\/.test(s) || /[B-Zb-z]/.test(s.replace(/[CA]\(/g, ''))) {
    return null;
  }
  return s;
}

function valueOf(side: string): Fraction | null {
  const p = plainSide(side);
  if (p === null) {
    return null;
  }
  const r = evalChain(p, { allowPow: true });
  return r.kind === 'bare' || r.kind === 'unfinished' ? r.value : null;
}

const RELATION = /(=|\\neq|<|>)/;

/** The items of a formula (a list «a, b», «a \quad b»), each split at its relations. */
function items(latex: string): { sides: string[]; rels: string[] }[] {
  return latex
    .replace(/\\[,;!: ]/g, ' ')
    .split(/\\quad|,(?![^(]*\))|;/)
    .map(item => {
      const parts = item.split(RELATION);
      const sides: string[] = [];
      const rels: string[] = [];
      parts.forEach((p, i) => (i % 2 === 0 ? sides.push(p) : rels.push(p)));
      return { sides, rels };
    })
    .filter(it => it.sides.some(x => x.trim() !== ''));
}

/** The values a formula states or computes, each side of each item. */
function valuesIn(latex: string): Fraction[] {
  return items(latex).flatMap(it =>
    it.sides.flatMap(side => {
      const v = valueOf(side);
      return v ? [v] : [];
    }),
  );
}

const mathOf = (r: Rich | undefined): string[] =>
  r?.math !== undefined ? [r.math] : [];

/** Every formula of a level. */
function levelMath(l: Ladder, level: 1 | 2 | 3): string[] {
  if (level === 1) {
    return [
      ...l.idea.text.flatMap(mathOf),
      ...(l.idea.legend ?? []).map(x => x.math),
    ];
  }
  if (level === 2) {
    return [
      ...l.example.story.flatMap(mathOf),
      ...(l.example.legend ?? []).map(x => x.math),
      ...mathOf(l.example.rule),
      ...mathOf(l.example.bridge),
      ...l.example.lines.flatMap(x => [x.math, ...mathOf(x.say)]),
    ];
  }
  return [
    ...l.method.text.flatMap(mathOf),
    ...(l.method.formula !== undefined ? [l.method.formula] : []),
    ...(l.method.fill?.lead !== undefined ? [l.method.fill.lead] : []),
  ];
}

const levelValues = (l: Ladder, level: 1 | 2 | 3): Fraction[] =>
  levelMath(l, level).flatMap(valuesIn);

const show = (v: Fraction): string =>
  v[1] === 1 ? `${v[0]}` : `${v[0]}/${v[1]}`;
const has = (xs: readonly Fraction[], v: Fraction): boolean =>
  xs.some(x => sameRat(x, v));
const notPaper = (xs: readonly Fraction[]): Fraction[] =>
  xs.filter(v => !has(PAPER, v));

const richText = (r: Rich): string =>
  [
    ...(r.ar ?? []).map(run => ('ar' in run ? run.ar : run.fr)),
    r.fr ?? '',
  ].join('');

function ladderRich(l: Ladder): Rich[] {
  return [
    ...l.idea.text,
    ...(l.idea.legend ?? []).map(x => x.text),
    ...l.example.story,
    ...(l.example.legend ?? []).map(x => x.text),
    ...l.example.lines.flatMap(x => (x.say ? [x.say] : [])),
    l.example.rule,
    l.example.bridge,
    ...l.method.text,
  ];
}

// ---------------------------------------------------------------------------
// The exercise's values, from the engine.

/** Each frame of every question's route, with the values of its nodes. */
function routeValues(): {
  key: string;
  q: string;
  id: string;
  result: Fraction[];
  all: Fraction[];
}[] {
  return QUESTIONS.flatMap(q => {
    const ctx = ctxOf(q);
    return startQuestion(ctx).route.map(id => {
      const f = ctx.frames.get(id)?.frame;
      const a = answerOf(ctx, id);
      // A step written with a letter (n, x) has no value: nothing to guard.
      const nodes = (
        !a
          ? []
          : f?.type === 'similar'
          ? a.graph.nodes
          : f?.type === 'lines'
          ? a.graph.nodes.filter(n => n.planCard === f.key)
          : []
      ).filter(n => n.expr === undefined);
      return {
        key: `${q}/${id}`,
        q,
        id,
        all: nodes.map(n => n.value),
        result: nodes.filter(n => n.main).map(n => n.value),
      };
    });
  });
}

const ROUTE = routeValues();
/** Every value of the exercise and of its similar questions (and every named engine value). */
const ALL: Fraction[] = [
  ...ROUTE.flatMap(r => r.all),
  ...[...loaded().values.values()],
];
const resultOf = (key: string): Fraction[] =>
  notPaper(ROUTE.find(r => r.key === key)?.result ?? []);

const LADDERS = Object.entries(help.ladders).flatMap(([q, byFrame]) =>
  Object.entries(byFrame).map(([id, l]) => ({ q, id, key: `${q}/${id}`, l })),
);

// ---------------------------------------------------------------------------

describe(`${EX} help: the content`, () => {
  it('loads, every question has its ladders, nothing is reviewed yet', () => {
    expect(help.reviewed).toBe(false);
    expect(
      LADDERS.map(x => x.q).filter((q, i, a) => a.indexOf(q) === i),
    ).toEqual(QUESTIONS);
    expect(LADDERS).toHaveLength(42);
  });

  it('every formula of the file is drawn by the math renderer', () => {
    const all: string[] = [
      ...LADDERS.flatMap(({ l }) => [
        ...levelMath(l, 1),
        ...levelMath(l, 2),
        ...levelMath(l, 3),
      ]),
      ...help.glossary.flatMap(g =>
        [...g.meaning, ...(g.use ?? [])].flatMap(mathOf),
      ),
      ...help.glossary.flatMap(g =>
        g.match.filter(m => /[\\_^(!]/.test(m) || m.length <= 2),
      ),
    ];
    const bad = all.filter(m => {
      try {
        parseLatexSubset(m);
        return false;
      } catch {
        return true;
      }
    });
    expect(bad).toEqual([]);
  });

  it('the scan reads the formulas as the screen shows them', () => {
    const read = (latex: string) => valuesIn(latex).map(show);
    expect(read('\\frac{4}{7} \\times \\frac{4}{7} = \\frac{16}{49}')).toEqual([
      '16/49',
      '16/49',
    ]);
    expect(read('C_{4}^{2} + C_{3}^{2} = 6 + 3 = 9')).toEqual(['9', '9', '9']);
    expect(read('1 - \\frac{16}{49} = \\frac{33}{49}')).toEqual([
      '33/49',
      '33/49',
    ]);
    expect(read('C_{7}^{2} = \\frac{7 \\times 6}{2} = 21')).toEqual([
      '21',
      '21',
      '21',
    ]);
    // Two values that differ are two values; paths and events written with letters hold none.
    expect(read('\\frac{3}{7} \\neq \\frac{4}{7}')).toEqual(['3/7', '4/7']);
    expect(read('TM,\\ MT')).toEqual([]);
    expect(read('\\{PP,\\ FF\\}')).toEqual([]);
  });

  it('the scan knows the values it guards (the engine, not a copy)', () => {
    for (const [id, v] of loaded().values) {
      expect({ id, known: has(ALL, v) }).toEqual({ id, known: true });
    }
    // Similar questions too: every node of every similar question's graph.
    const similar = ROUTE.filter(r => r.id.includes('.sim_'));
    expect(similar).toHaveLength(22);
    for (const r of similar) {
      expect(r.all.length).toBeGreaterThan(0);
      expect(r.all.every(v => has(ALL, v))).toBe(true);
    }
    expect(resultOf('pr2q1b/m1b.c_add')).toEqual([loaded().values.get('pG1')]);
    // A check that sums to the certain event has nothing to hide.
    expect(resultOf('pr2q1a/m1a.c_check')).toEqual([]);
  });

  it('every solved line of a small example is true (fractions, products, C_{n}^{p})', () => {
    const wrong: string[] = [];
    let checked = 0;
    for (const { key, l } of LADDERS) {
      for (const line of l.example.lines) {
        for (const it of items(line.math)) {
          for (let i = 0; i < it.rels.length; i += 1) {
            if (it.rels[i] !== '=') {
              continue;
            }
            const a = valueOf(it.sides[i]!);
            const b = valueOf(it.sides[i + 1]!);
            if (a && b) {
              checked += 1;
              if (!sameRat(a, b)) {
                wrong.push(`${key}: ${line.math}`);
              }
            }
          }
        }
      }
    }
    expect(wrong).toEqual([]);
    expect(checked).toBeGreaterThan(30);
  });

  it('no value of a small example is a value of the exercise or of its similar questions', () => {
    const hits: string[] = [];
    for (const { key, l } of LADDERS) {
      for (const v of notPaper(levelValues(l, 2))) {
        if (!trivial(v) && has(ALL, v)) {
          hits.push(`${key}: ${show(v)}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('levels 1 and 2 never hold the step result', () => {
    const hits: string[] = [];
    for (const { key, l } of LADDERS) {
      const result = resultOf(key);
      for (const level of [1, 2] as const) {
        for (const v of levelValues(l, level)) {
          if (has(result, v)) {
            hits.push(`${key} level ${level}: ${show(v)}`);
          }
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it('level 3 gives the operands, never the result (not on a chip, not in its text)', () => {
    const hits: string[] = [];
    for (const { key, l } of LADDERS) {
      const result = resultOf(key);
      const operands = (l.method.fill?.answer ?? []).slice(0, -1);
      const chips = (l.method.fill?.chips ?? [])
        // An operand equal to the result (× 1) is the operand, not the result.
        .filter(c => !operands.includes(c))
        .flatMap(c => {
          const r = evalChain(c);
          return r.kind === 'bare' || r.kind === 'unfinished' ? [r.value] : [];
        });
      for (const v of [...levelValues(l, 3), ...chips]) {
        if (has(result, v)) {
          hits.push(`${key}: ${show(v)}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });

  it("the line to fill, filled with its answer, computes the engine's result", () => {
    const bad: string[] = [];
    for (const { key, l } of LADDERS) {
      const fill = l.method.fill;
      const result = ROUTE.find(r => r.key === key)?.result ?? [];
      // A step written with a letter ends on a formula: the board judges it (the next test).
      if (!fill || result.length === 0) {
        continue;
      }
      const last = evalChain(fill.answer.at(-1) ?? '');
      if (last.kind !== 'bare' || !result.some(r => sameRat(r, last.value))) {
        bad.push(`${key}: the answer's result is not the engine's`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('a card step never copies the right card', () => {
    const copied: string[] = [];
    const squash = (s: string) => s.replace(/[\s.,:،]/g, '');
    let cardSteps = 0;
    for (const { q, id, key, l } of LADDERS) {
      const f = ctxOf(q).frames.get(id)?.frame;
      if (f?.type !== 'cards') {
        continue;
      }
      cardSteps += 1;
      const right = f.cards.find(c => c.truth === 'true')!;
      const card = squash(richText(right.text));
      for (const r of ladderRich(l)) {
        if (card.length > 0 && squash(richText(r)).includes(card)) {
          copied.push(`${key}: ${richText(r)}`);
        }
      }
      if (right.text.math !== undefined) {
        const m = squash(right.text.math);
        for (const x of [1, 2, 3] as const) {
          if (levelMath(l, x).some(y => squash(y).includes(m))) {
            copied.push(`${key} level ${x}: ${right.text.math}`);
          }
        }
      }
    }
    expect(cardSteps).toBe(15);
    expect(copied).toEqual([]);
  });

  it('chips are distinct values', () => {
    for (const { key, l } of LADDERS) {
      const chips = l.method.fill?.chips ?? [];
      expect({ key, n: new Set(chips).size }).toEqual({ key, n: chips.length });
    }
  });
});

// ---------------------------------------------------------------------------

/** The question with the trip passed and every line step before `frameId` his. */
function stateAt(ctx: QuestionCtx, frameId: string) {
  let s = startQuestion(ctx);
  if (isTouring(ctx, s)) {
    s = act(ctx, s, { kind: 'continue' }).state;
  }
  const at = s.route.indexOf(frameId);
  for (const id of s.route.slice(0, at)) {
    const f = ctx.frames.get(id)?.frame;
    const a = answerOf(ctx, id);
    if (f?.type !== 'lines' || !a) {
      continue;
    }
    for (const n of a.graph.nodes) {
      if (n.planCard === f.key) {
        credit(s.session, 'main', n.id);
      }
    }
  }
  s.at = at;
  return s;
}

const fillLine = (template: string, answer: readonly string[]): string => {
  let i = 0;
  return template.replace(/\{\}/g, () => answer[i++] ?? '');
};

describe(`${EX} help: the line to fill`, () => {
  it.each(
    LADDERS.filter(x => x.l.method.fill).map(
      x => [x.key, x] as [string, (typeof LADDERS)[number]],
    ),
  )('%s: the filled line earns credit on its step', (_key, { q, id, l }) => {
    const fill = l.method.fill!;
    const ctx = ctxOf(q);
    const s = stateAt(ctx, id);
    const before = (s.session.credited.main ?? []).length;
    const a: StudentAct = {
      kind: 'line',
      raw: fillLine(fill.template, fill.answer),
    };
    const r = act(ctx, s, a);
    const after = (r.state.session.credited.main ?? []).length;
    // A step of two values (a tree's branches, its issues): one line per value.
    const values = ctx.frames.get(id)!.frame;
    const nodes =
      values.type === 'lines'
        ? answerOf(ctx, id)!.graph.nodes.filter(
            n => n.planCard === values.key && n.main,
          ).length
        : 0;
    expect({
      line: a.raw,
      credited: after > before,
      advanced: r.out.advanced,
    }).toEqual({ line: a.raw, credited: true, advanced: nodes <= 1 });
  });
});

// ---------------------------------------------------------------------------

/** Every string of the exercise and its trip, without spaces: what the screen can show. */
function screenTexts(): string {
  const out: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') {
      out.push(v);
    } else if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v && typeof v === 'object') {
      Object.values(v).forEach(walk);
    }
  };
  walk(exRaw);
  walk(tripsRaw);
  walk(help.ladders);
  return out.join('\n').replace(/\s+/g, '');
}

describe(`${EX} help: the glossary`, () => {
  it('has at least six entries, and a pressed text names one entry exactly', () => {
    expect(help.glossary.length).toBeGreaterThanOrEqual(6);
    const keys = help.glossary.flatMap(g =>
      g.match.map(m => m.replace(/\s+/g, '')),
    );
    expect(keys.filter((k, i) => keys.indexOf(k) !== i)).toEqual([]);
  });

  it('covers the notation and the French words of the paper', () => {
    const keys = new Set(help.glossary.flatMap(g => g.match));
    for (const m of [
      'avec remise',
      'sans remise',
      'simultané',
      'arbre de choix',
      'issue',
      'événement contraire',
      'au moins',
      'exactement',
      'indépendantes',
      'RR',
      'G₁',
      'GGG',
      'C_{5}^{2}',
      'favorable',
    ]) {
      expect(keys).toContain(m);
    }
  });

  it('every match is something the screen shows', () => {
    const screen = screenTexts();
    const unseen = help.glossary.flatMap(g =>
      g.match.filter(m => !screen.includes(m.replace(/\s+/g, ''))),
    );
    expect(unseen).toEqual([]);
  });

  it('holds no number of the exercise, and its readings do not ask', () => {
    const numbers = help.glossary.flatMap(g =>
      [...g.meaning, ...(g.use ?? [])].flatMap(mathOf).flatMap(valuesIn),
    );
    expect(notPaper(numbers).map(show)).toEqual([]);
    expect(
      help.glossary.filter(g => /[?؟]/.test(g.reading ?? '')).map(g => g.id),
    ).toEqual([]);
  });
});

/** The owner's word list (STUDENT_TEST_PLAN.md) beyond the shared lexicon. */
const OWNER_BANNED = [
  'بس',
  'لكن',
  'هل',
  'مزيان',
  'دوك',
  'هاذا',
  'الاتنين',
  'علمًا',
  'علما',
  'نجمعو',
  'جزء',
];
const AR = '\\u0600-\\u06FF';
const bannedWord = (w: string): RegExp =>
  new RegExp(`(^|[^${AR}])(?:و|ف|ب|ل)?${w}(?![${AR}])`, 'u');

test("the help keeps to the owner's word list", () => {
  const texts = [
    ...LADDERS.flatMap(({ l }) => ladderRich(l)).map(richText),
    ...help.glossary.flatMap(e =>
      [...e.meaning, ...(e.use ?? [])].map(richText),
    ),
  ];
  const bad = texts.flatMap(t =>
    OWNER_BANNED.filter(w => bannedWord(w).test(t)).map(w => `«${w}»: ${t}`),
  );
  expect(bad).toEqual([]);
});
