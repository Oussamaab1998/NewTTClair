/**
 * The board pieces of 3s-se-probabilites-ex2 (docs/exercises/3S-SE-PROBABILITES-EX2.md,
 * «What is new» 7 to 10): the three-level tree of question 5 (full, on a step
 * card, tapped), a tree of question 2 with its paths named, the urn of 3 red
 * and 2 white balls, and the v1 components with the board's gate
 * (`explore`). Each live and as a replay of a recorded state. Demo-only data,
 * appended to the probability demo screen; `probabilitesEx2Demo.test.tsx`
 * checks they validate and render.
 */
import type { JsonObject } from '../../components/contract';
import type { DemoCase } from './ProbabilityDemoScreen';

/** The urn of the exercise: 3 red (value 1), 2 white (value 0). */
const URN = [
  ...['r1', 'r2', 'r3'].map(id => ({ id, value: 1, color: 'red' })),
  ...['b1', 'b2'].map(id => ({ id, value: 0, color: 'white' })),
];
const WITH = { balls: URN, draw: 'ordered_with_replacement', k: 2 };
const WITHOUT = { balls: URN, draw: 'ordered', k: 2 };
const AT_ONCE = { balls: URN, draw: 'simultaneous', k: 2 };
const SAME = { id: 'all_equal' };
const A_WHITE = { id: 'any_value', args: { value: 0 } };

/** Three games, G (2/5) or P (3/5) each time; `over` changes a branch by its id. */
const games = (over: Record<string, JsonObject> = {}): JsonObject[] => {
  const level = (prefix: string, depth: number): JsonObject[] =>
    (['g', 'p'] as const).map(x => {
      const id = prefix === '' ? x : `${prefix}.${x}`;
      return {
        id,
        latex: x.toUpperCase(),
        p: x === 'g' ? '2/5' : '3/5',
        ...over[id],
        ...(depth > 1 && { children: level(id, depth - 1) }),
      };
    });
  return level('', 3);
};
const GGG = ['g', 'g.g', 'g.g.g'];
const ONE_WIN = ['g', 'g.p', 'g.p.p', 'p', 'p.g', 'p.g.p', 'p.p', 'p.p.g'];

export const PROBABILITES_EX2_CASES: readonly DemoCase[] = [
  {
    title: 'ProbabilityTree (pr2q5: three games, three levels, every value and the name of every path)',
    spec: { component: 'ProbabilityTree', props: { branches: games() } },
    replay: {},
  },
  {
    title: 'ProbabilityTree (pr2q5a on a step card: GGG marked, values on its branches only, the names carry the reading)',
    spec: {
      component: 'ProbabilityTree',
      props: { compact: true, mark: GGG, branches: games() },
    },
    replay: {},
  },
  {
    title: 'ProbabilityTree (pr2q5c on a step card: GPP, PGP, PPG marked; the P branches still a "?")',
    spec: {
      component: 'ProbabilityTree',
      props: {
        compact: true,
        mark: ONE_WIN,
        branches: games(
          Object.fromEntries(
            ['p', 'g.p', 'p.p', 'g.g.p', 'g.p.p', 'p.g.p', 'p.p.p'].map(id => [id, { show: 'hidden' }]),
          ),
        ),
      },
    },
    replay: {},
  },
  {
    title: 'ProbabilityTree (three levels, tap the end of a path: its three values as a product, never the result)',
    spec: { component: 'ProbabilityTree', props: { branches: games() } },
    replay: { snapshot: { selected: 'g.p.p', tapped: ['g.g.g', 'g.p.p'], explored: null } },
  },
  {
    title: 'ProbabilityTree (pr2q2a on a step card: without replacement, after R asked, the paths named RR, RB, BR, BB)',
    spec: {
      component: 'ProbabilityTree',
      props: {
        compact: true,
        pathNames: true,
        mark: ['r.r', 'r.b'],
        ask: 'r.r',
        branches: [
          {
            id: 'r',
            latex: 'R',
            p: '3/5',
            show: 'found',
            children: [
              { id: 'r.r', latex: 'R', show: 'hidden' },
              { id: 'r.b', latex: 'B', show: 'hidden' },
            ],
          },
          {
            id: 'b',
            latex: 'B',
            p: '2/5',
            show: 'found',
            children: [
              { id: 'b.r', latex: 'R', show: 'hidden' },
              { id: 'b.b', latex: 'B', show: 'hidden' },
            ],
          },
        ],
      },
    },
    replay: {},
  },
  {
    title: 'Urn (3 red, 2 white: the letter B on a white ball with an outline; the board gate: explored once 2 balls are drawn)',
    spec: { component: 'Urn', props: { ...WITH, mode: 'select', explore: true } },
    replay: { snapshot: { selected: ['r1', 'b2'], explored: true } },
  },
  {
    title: 'OutcomeSpace (the 20 ordered draws without replacement, same colour marked; the board gate: the first tap)',
    spec: {
      component: 'OutcomeSpace',
      props: { ...WITHOUT, colorBy: 'event', event: SAME, explore: true },
    },
    replay: { snapshot: { focus: 'r1-r2', legend: null, expanded: true, explored: true } },
  },
  {
    title: 'EventPicker (G3: the same-colour draws among 10; the board gate: the first right check, or skipped after 3 wrong)',
    spec: {
      component: 'EventPicker',
      props: { ...AT_ONCE, event: SAME, explore: true, maxAttempts: 3 },
    },
    replay: {
      snapshot: {
        selected: ['r1-r2', 'r1-r3', 'r2-r3', 'b1-b2'],
        attempts: 1,
        done: true,
        lastExtra: [],
        lastMissed: 0,
        explored: true,
      },
    },
  },
  {
    title: 'ComplementView (pr2q1c: at least one white from no white, 25 draws; the board gate: the reveal)',
    spec: {
      component: 'ComplementView',
      props: {
        ...WITH,
        event: A_WHITE,
        labels: { event: 'W', complement: '\\bar{W}' },
        explore: true,
      },
    },
    replay: { snapshot: { revealed: true, showOutcomes: false, explored: true } },
  },
];
