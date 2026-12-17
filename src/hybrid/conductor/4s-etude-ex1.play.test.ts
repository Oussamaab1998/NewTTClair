/**
 * 4s-etude-ex1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right cards and lines to the recipe, the recipe and both
 * practices; «ما نعرفش» three times, wrong cards and a wrong line on the way;
 * every known mistake named.
 *
 * Every value comes from the exercise file or its engine: a limit line is the
 * one the limit engine confirmed (`limitReveal` of the graph's node), a
 * rewrite ends on its `target`, f′ on its `target`, the summits on `top` and
 * `top2`, the tangent on `valueExact` and `target` (the slope is `deriv` at
 * `at`), the counts on the `cases` of curve_read. The rest of a line is his
 * work.
 *
 * The loop is board.testHelper's checkBoards, plus the curve shown after 3.b
 * and 6 (the `x_graph` extra, a component he looks at), and the limits'
 * `valueSlips` named on their step: checkBoards expects only cards and lines,
 * and names only `knownWrong`.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import raw from '../../content/exercises/4s-etude-ex1.json';
import { stepKey, type ResolvedAnswer } from '../../content/loader';
import { limitReveal } from '../../method/limitLine';
import { roadView } from '../tour/tour';
import {
  openBoard,
  slipCards,
  slipLines,
  type WorkedBoard,
} from './board.testHelper';
import { ctxFor, dontKnow, line, next, order, pick } from './playKit';

/** The limit line the engine confirmed for a node of a frame (a step or a practice). */
function limitLine(q: string, frame: string, node = 'limit'): string {
  const ctx = ctxFor(raw.id, q);
  const a = ctx.loaded.answers.get(stepKey.main(q, `m${q}.${frame}`)) as
    | ResolvedAnswer
    | undefined;
  if (a?.kind !== 'method' || !('graph' in a)) {
    throw new Error(`${q}/${frame} has no graph`);
  }
  const n = a.graph.nodes.find(x => x.id === node);
  if (!n?.limit) {
    throw new Error(`${q}/${frame}: no limit node ${node}`);
  }
  return limitReveal(n.limit);
}
/** A line up to its first «=», or up to its last: what precedes a right side. */
const headOf = (l: string) => l.slice(0, l.indexOf('=') + 1);
const allButLast = (l: string) => l.slice(0, l.lastIndexOf('=') + 1);
const both = (f: (frame: string) => string[]): string[][] => [
  f('sim_same'),
  f('sim_twist'),
];

/** 1.a and 1.b: the factored form, then the limit. */
const atInfinity = (q: string): WorkedBoard => ({
  main: [limitLine(q, 'c_rewrite', 'limit_form'), limitLine(q, 'c_limit')],
  wrong: `${headOf(limitLine(q, 'c_rewrite', 'limit_form'))}1`,
  practice: both(s => [limitLine(q, s, 'limit_form'), limitLine(q, s)]),
});
/** One limit line (1.c, 1.d, 2.b). */
const oneLimit = (q: string, wrong: string): WorkedBoard => ({
  main: [limitLine(q, 'c_limit')],
  wrong: `${allButLast(limitLine(q, 'c_limit'))}${wrong}`,
  practice: both(s => [limitLine(q, s)]),
});

const SOLUTIONS: Record<string, WorkedBoard> = {
  eu1Q1a: atInfinity('eu1Q1a'),
  eu1Q1b: atInfinity('eu1Q1b'),
  eu1Q1c: oneLimit('eu1Q1c', '0'),
  eu1Q1d: oneLimit('eu1Q1d', '0'),
  eu1Q2a1: {
    main: ['x^2+3=x^2-1+4=(x-1)(x+1)+4'],
    wrong: 'x^2+3=(x-1)(x+1)+3',
    practice: [
      ['x^2+12=x^2-4+16=(x-2)(x+2)+16'],
      ['x^2+16=x^2-9+25=(x+3)(x-3)+25'],
    ],
  },
  eu1Q2a2: {
    main: ['f(x)=((x-1)(x+1)+4)/(x+1)=x-1+4/(x+1)'],
    wrong: 'f(x)=x+1+4/(x+1)',
    practice: [
      ['f(x)=((x-2)(x+2)+16)/(x+2)=x-2+16/(x+2)'],
      ['f(x)=((x+3)(x-3)+25)/(x-3)=x+3+25/(x-3)'],
    ],
  },
  eu1Q2b1: oneLimit('eu1Q2b1', '4'),
  eu1Q2b2: oneLimit('eu1Q2b2', '4'),
  eu1Q2c1: {
    main: ['(x^2+3)/(x+1)-(x-1)=4/(x+1)', 'f(x)-(x-1)<0'],
    wrong: ['(x^2+3)/(x+1)-(x-1)=4/(x-1)', 'f(x)-(x-1)>0'],
    practice: [
      ['(x^2+12)/(x+2)-(x-2)=16/(x+2)', 'f(x)-(x-2)<0'],
      ['(x^2+16)/(x-3)-(x+3)=25/(x-3)', 'f(x)-(x+3)<0'],
    ],
  },
  eu1Q2c2: {
    main: ['(x^2+3)/(x+1)-(x-1)=4/(x+1)', 'f(x)-(x-1)>0'],
    wrong: ['(x^2+3)/(x+1)-(x-1)=4/(x-1)', 'f(x)-(x-1)<0'],
    practice: [
      ['(x^2+12)/(x+2)-(x-2)=16/(x+2)', 'f(x)-(x-2)>0'],
      ['(x^2+16)/(x-3)-(x+3)=25/(x-3)', 'f(x)-(x+3)>0'],
    ],
  },
  eu1Q3a: {
    main: [
      '2x',
      '(2x(x+1)-(x^2+3)*1)/(x+1)^2=(2x^2+2x-x^2-3)/(x+1)^2=(x^2+2x-3)/(x+1)^2',
    ],
    wrong: ['2x+3', '(2x(x+1)+(x^2+3))/(x+1)^2'],
    practice: [
      [
        '2x',
        '(2x(x+2)-(x^2+12)*1)/(x+2)^2=(2x^2+4x-x^2-12)/(x+2)^2=(x^2+4x-12)/(x+2)^2',
      ],
      [
        '2x',
        '(2x(x-3)-(x^2+16)*1)/(x-3)^2=(2x^2-6x-x^2-16)/(x-3)^2=(x^2-6x-16)/(x-3)^2',
      ],
    ],
  },
  // Summits: f(−3) = −6 and f(1) = 2; (x²+12)/(x+2) at −6 and 2; (x²+16)/(x−3) at −2 and 8.
  eu1Q3b: {
    main: ['((-3)^2+3)/(-3+1)=-6', '(1^2+3)/(1+1)=2'],
    wrong: ['((-3)^2+3)/(-3+1)=6', '(1^2+3)/(1+1)=4'],
    practice: [
      ['((-6)^2+12)/(-6+2)=-12', '(2^2+12)/(2+2)=4'],
      ['((-2)^2+16)/(-2-3)=-4', '(8^2+16)/(8-3)=16'],
    ],
  },
  eu1Q4: {
    main: [
      '((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)=(-(x^2+4x+7)+x^2+3)/(x+1)=(-4x-4)/(x+1)=-4',
    ],
    wrong: '((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)=4',
    practice: [
      [
        '((-4-x)^2+12)/(-2-x)+(x^2+12)/(x+2)=(-(x^2+8x+28)+x^2+12)/(x+2)=(-8x-16)/(x+2)=-8',
      ],
      [
        '((6-x)^2+16)/(3-x)+(x^2+16)/(x-3)=(-(x^2-12x+52)+x^2+16)/(x-3)=(12x-36)/(x-3)=12',
      ],
    ],
  },
  // f′(a), f(a), then the line, as 3s-etude-ex3's tangents.
  eu1Q5: {
    main: ['-3', '3', '(-3)(x-0)+(3)=-3x+3'],
    wrong: ['-1', '0', '(-3)(x-0)+(3)=3x+3'],
    practice: [
      ['-15', '13', '(-15)(x+1)+(13)=-15x-2'],
      ['-24', '-20', '(-24)(x-2)+(-20)=-24x+28'],
    ],
  },
  eu1Q6: {
    main: [],
    wrong: undefined,
    practice: [
      ['-3', '-14', '(-3)(x+4)+(-14)=-3x-26'],
      ['-24', '32', '(-24)(x-4)+(32)=-24x+128'],
    ],
  },
  // Solutions of f(x) = m: m < −6, m = −6, −6 < m < 2, m = 2, m > 2.
  eu1Q7: {
    main: ['2', '1', '0', '1', '2'],
    wrong: ['3', '2', '1', '0', '1'],
    practice: [
      ['2', '1', '0', '1', '2'],
      ['2', '1', '0', '1', '2'],
    ],
  },
};

const SHOW: Record<string, string> = { '+inf': '+∞', '-inf': '-∞' };

/** The limits' `valueSlips`, each written on the step of its limit node. */
function namedLimits(q: string): Record<string, { raw: string; id: string }[]> {
  const part = raw.parts.find(p => p.id === q)!;
  const method = part.groups
    .flatMap(g => g.steps as { kind?: string; graph?: unknown }[])
    .find(s => s.kind === 'method')!;
  const graph = method.graph as {
    template: string;
    args: { valueSlips?: { value: string; id: string }[] };
  };
  if (graph.template !== 'fn_limit_lines') {
    return {};
  }
  const right = limitLine(q, 'c_limit');
  const head = allButLast(right);
  return {
    [`m${q}.c_limit`]: (graph.args.valueSlips ?? []).map(s => ({
      raw: head + (SHOW[s.value] ?? s.value),
      id: s.id,
    })),
  };
}

test('every limit slip of the file is written on a step', () => {
  const ids = raw.parts.flatMap(p =>
    Object.values(namedLimits(p.id)).flatMap(list => list.map(s => s.id)),
  );
  expect(ids).toEqual([
    'eu1_neglim',
    'eu1_poslim',
    'eu1_leftlim',
    'eu1_rightlim',
    'eu1_minuszero',
    'eu1_pluszero',
  ]);
});

/** He looks at the figure an extra step shows (a component, nothing to answer). */
const SEEN: StudentAct = {
  kind: 'component',
  events: [{ name: 'explored', payload: {} }],
  result: null,
};
const [CORRECT, FIRST, SECOND] = ['k0', 'k1', 'k2'];

/** Every step in his order, to the recipe; `recover` adds help and mistakes on each. */
function play(q: string, solution: WorkedBoard, recover: boolean) {
  const board = openBoard(raw.id, q);
  const { ctx, at, send } = board;
  const visited: string[] = [];
  const limits = namedLimits(q);
  let index = 0;
  while (at() !== `m${q}.recipe`) {
    const id = at()!;
    expect(visited).not.toContain(id);
    visited.push(id);
    const frame = ctx.frames.get(id)!.frame;
    if (frame.type === 'repair') {
      expect(send(SEEN).reason).toBe('component_result');
      continue;
    }
    const card = id.slice(`m${q}.`.length);
    if (recover) {
      for (let level = 1; level <= 3; level++) {
        expect(send(dontKnow).reason).toBe('ladder');
        expect(at()).toBe(id);
      }
    }
    if (frame.type === 'cards') {
      if (recover) {
        expect(send(pick(FIRST)).reason).toBe('pick_wrong');
        expect(send(pick(SECOND)).reason).toBe('pick_again');
        // Every wrong card with a known mistake: its own feedback, in the library.
        for (const [cardId, slip] of slipCards(raw, q, card)) {
          const r = send(pick(cardId));
          expect([q, cardId, r.reason]).toEqual([q, cardId, 'pick_again']);
          expect(at()).toBe(id);
          expect([q, cardId, r.reply.some(x => x.kind === 'feedback')]).toEqual(
            [q, cardId, true],
          );
          expect([q, slip, ctx.loaded.misconceptions.has(slip)]).toEqual([
            q,
            slip,
            true,
          ]);
        }
      }
      expect(send(pick(CORRECT)).reason).toBe('pick_ok');
      continue;
    }
    expect([id, frame.type]).toEqual([id, 'lines']);
    if (recover && (index === 0 || Array.isArray(solution.wrong))) {
      const mistake = Array.isArray(solution.wrong)
        ? solution.wrong[index]
        : solution.wrong;
      expect(mistake).toBeDefined();
      expect([id, send(line(mistake!)).reason]).not.toEqual([id, 'credit']);
      expect(at()).toBe(id);
    }
    if (recover && index === 0) {
      // Every known wrong line of the question: named at once, he stays.
      for (const slip of slipLines(raw, q)) {
        const r = send(line(slip.expr));
        expect([q, slip.id, r.reason]).toEqual([
          q,
          slip.id,
          expect.stringMatching(/^slip_/),
        ]);
        expect(at()).toBe(id);
        expect(JSON.stringify(board.state()).includes(`mut.${slip.id}`)).toBe(
          true,
        );
      }
    }
    if (recover) {
      // A limit's known wrong value: named at once, he stays.
      for (const slip of limits[id] ?? []) {
        const r = send(line(slip.raw));
        expect([q, slip.id, r.reason]).toEqual([
          q,
          slip.id,
          expect.stringMatching(/^slip_/),
        ]);
        expect(at()).toBe(id);
        expect([
          slip.id,
          JSON.stringify(board.state()).includes(`mut.${slip.id}`),
        ]).toEqual([slip.id, true]);
      }
      delete limits[id];
    }
    const answer = solution.main[index++]!;
    const lines = Array.isArray(answer) ? answer : [answer];
    for (const intermediate of lines.slice(0, -1)) {
      expect([id, send(line(intermediate)).reason]).toEqual([id, 'line_note']);
      expect(at()).toBe(id);
    }
    expect([id, send(line(lines.at(-1)!)).reason]).toEqual([id, 'credit']);
  }
  expect(index).toBe(solution.main.length);
  if (recover) {
    expect(limits).toEqual({});
  }
  expect(
    roadView(ctx, board.state()).steps.every(s => s.status === 'done'),
  ).toBe(true);
  return board;
}

test('plays every paper question in order', () => {
  const ids = Object.keys(SOLUTIONS);
  expect(raw.paper.parts.flatMap(p => p.questions.map(q => q.id))).toEqual(ids);
  expect(raw.parts.map(p => p.id)).toEqual(ids);
  expect(raw.reviewed).toBe(false);
});

describe.each(Object.entries(SOLUTIONS))('%s', (q, solution) => {
  test('finishes the recipe and earns credit on both practices', () => {
    const { ctx, send, state } = play(q, solution, false);
    expect(send(order(ctx.pack.recipe!.clean)).reason).toBe('recipe');
    expect(solution.practice).toHaveLength(2);
    for (const lines of solution.practice) {
      expect(state().done).toBe(false);
      for (const rawLine of lines) {
        expect([rawLine, send(line(rawLine)).reason]).toEqual([
          rawLine,
          'similar_line',
        ]);
      }
      const review = send(next);
      expect(review.reason).toBe('similar_review');
      const results = review.reply.flatMap(p =>
        p.kind === 'note' && p.note.kind === 'review' ? [p.note] : [],
      );
      expect(results.map(r => [r.outcome, r.raw])).toEqual(
        lines.map(l => ['credit', l]),
      );
    }
    expect(state().done).toBe(true);
  });

  test('keeps steps open through help and mistakes, then accepts corrections', () => {
    if (Array.isArray(solution.wrong)) {
      expect(solution.wrong).toHaveLength(solution.main.length);
    }
    play(q, solution, true);
  });
});
