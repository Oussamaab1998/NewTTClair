/**
 * D125 (docs/HELP_KINDS_PLAN.md): levels 1 and 2 in three kinds. The four
 * new pieces parse, a step without them is refused outside KINDS_PENDING,
 * and the number lines of the pieces are checked by the engine, «≈» lines
 * to the decimals they show.
 */
import {
  approxIssue,
  exampleSumIssues,
  figureIssues,
  KINDS_PENDING,
  kindIssues,
  latexToReal,
  type HelpInput,
} from './checks';
import { HELP_SOURCES } from './help';
import { KindsSchema, LadderSchema, type Kinds, type Ladder } from './schema';

const raw = HELP_SOURCES['4s-m-ln-ex1'] as {
  ladders: Record<string, Record<string, unknown>>;
};
/** The canvas's step: ln 1.a, lim φ(x) at 0⁺ with φ(x) = ln x − x + 1. */
// The pilot step has its own kinds: these tests start from it without them.
const lnStep = LadderSchema.parse(raw.ladders.ln1A1a1?.['mln1A1a1.c_rewrite']);
delete lnStep.kinds;
/** Its sentences, reused: these tests check the shape, not the words. */
const say1 = lnStep.idea.text[0]!;
const say2 = lnStep.example.rule;
const curve = {
  component: 'FunctionPlot' as const,
  props: { fn: 'expr:ln(x)', domain: [0.05, 4], range: [-3, 1.5] },
};

const KINDS: Kinds = {
  idea: {
    picture: { say: [say1], figure: curve },
    example: {
      lines: [
        { math: '\\ln 0{,}1 \\approx -2{,}30' },
        { say: say2, math: '\\ln 0{,}001 \\approx -6{,}91' },
      ],
      after: say2,
    },
  },
  example: {
    picture: { say: [say1, say2], figure: curve },
    rule: {
      lines: [
        { say: say1, math: '\\lim_{x \\to 0^{+}} \\ln x = -\\infty' },
        { math: 'a + (-\\infty) = -\\infty' },
      ],
      note: say2,
    },
  },
};

/** A help input with one step, enough for the rules that read only the help. */
const inputWith = (exerciseId: string, ladder: Ladder): HelpInput =>
  ({
    help: {
      exerciseId,
      contentVersion: 'test',
      reviewed: false,
      ladders: { q1: { f1: ladder } },
      glossary: [],
    },
  } as unknown as HelpInput);

test('the four kind pieces of the canvas step parse, on a real ladder', () => {
  expect(KindsSchema.safeParse(KINDS).success).toBe(true);
  expect(LadderSchema.safeParse({ ...lnStep, kinds: KINDS }).success).toBe(
    true,
  );
});

test('level 1 pieces stay short: one sentence, two number lines at most', () => {
  const long = structuredClone(KINDS);
  long.idea.picture.say.push(say2);
  expect(KindsSchema.safeParse(long).success).toBe(false);
  const lines = structuredClone(KINDS);
  lines.idea.example.lines.push({ math: '\\ln 0{,}01 \\approx -4{,}61' });
  expect(KindsSchema.safeParse(lines).success).toBe(false);
});

test('a step without kinds is refused, unless its exercise is pending', () => {
  expect(kindIssues(inputWith('new-exercise', lnStep))).toEqual([
    'q1/f1: no kinds (Dessin and Exemple for level 1, Dessin and Règle for level 2)',
  ]);
  expect(
    kindIssues(inputWith('new-exercise', { ...lnStep, kinds: KINDS })),
  ).toEqual([]);
  expect(kindIssues(inputWith('4s-m-exp-ex1', lnStep))).toEqual([]);
});

test('every pending exercise is a real exercise', () => {
  for (const id of KINDS_PENDING) {
    expect(HELP_SOURCES[id]).toBeDefined();
  }
});

test('the engine computes ln, exp, sqrt and fractions written in LaTeX', () => {
  expect(latexToReal('\\ln 0{,}001')).toBeCloseTo(Math.log(0.001), 9);
  expect(latexToReal('\\ln(2) + 1')).toBeCloseTo(Math.log(2) + 1, 9);
  expect(latexToReal('\\mathrm{e}^{2}')).toBeCloseTo(Math.exp(2), 9);
  expect(latexToReal('\\frac{1}{4}')).toBe(0.25);
  expect(latexToReal('\\ln x')).toBeNull();
});

test('a «≈» line is right to the decimals it shows', () => {
  expect(approxIssue('\\ln 0{,}1 \\approx -2{,}30')).toBeNull();
  expect(approxIssue('\\ln 0{,}01 \\approx -4{,}61')).toBeNull();
  expect(
    approxIssue('\\frac{1}{1{,}02} \\approx 1 - 0{,}02 = 0{,}98'),
  ).toBeNull();
  expect(approxIssue('\\ln 0{,}001 ≈ -6{,}91')).toBeNull();
  expect(approxIssue('\\ln 0{,}1 \\approx -2{,}31')).toMatch(/^false line/);
  // An approximation with letters is method, not a value: checked only in kind pieces.
  expect(approxIssue('k(x) \\approx 3 + x')).toBeNull();
  expect(approxIssue('k(x) \\approx 3 + x', true)).toMatch(/not a decimal/);
  expect(approxIssue('g(7{,}01) \\approx 49{,}14')).toBeNull();
  expect(approxIssue('g(7{,}01) \\approx 49{,}14', true)).toMatch(
    /cannot compute/,
  );
});

test('the number lines of the kind pieces are checked, and their figures drawn', () => {
  const wrong = structuredClone(KINDS);
  wrong.idea.example.lines[0] = { math: '\\ln 0{,}1 \\approx -2{,}40' };
  expect(exampleSumIssues(inputWith('x', { ...lnStep, kinds: KINDS }))).toEqual(
    [],
  );
  expect(
    exampleSumIssues(inputWith('x', { ...lnStep, kinds: wrong })),
  ).toHaveLength(1);
  const badFigure = structuredClone(KINDS);
  badFigure.example.picture.figure = {
    component: 'NoSuchPicture',
    props: {},
  } as unknown as Kinds['example']['picture']['figure'];
  expect(figureIssues(inputWith('x', { ...lnStep, kinds: badFigure }))).toEqual(
    [expect.stringMatching(/^q1\/f1: level 2 Dessin figure refused/)],
  );
});
