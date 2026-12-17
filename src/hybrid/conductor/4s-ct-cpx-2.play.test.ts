/**
 * 4s-ct-cpx-2 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right cards and lines to the recipe, the recipe and both
 * practices; «ما نعرفش» three times, wrong cards and a wrong line on the way;
 * every known mistake named.
 *
 * Every value is read from the exercise file (the steps' `ref` and `goals`,
 * the equations' `deltaGoal`, `sqrtGoal` and `solutions`, the points) and
 * judged by src/method/complexLine.ts.
 *
 * The loop is board.testHelper's checkBoards, plus the figure some questions
 * show between two steps (an `x_view` extra, a ComplexPlane he looks at):
 * checkBoards expects only cards and lines.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import raw from '../../content/exercises/4s-ct-cpx-2.json';
import { roadView } from '../tour/tour';
import {
  openBoard,
  slipCards,
  slipLines,
  type WorkedBoard,
} from './board.testHelper';
import { dontKnow, line, next, order, pick } from './playKit';

const P = 'z^3-(3+4i)z^2+(-1+10i)z+3-6i';
const P0 = 'z^3-(4+6i)z^2+(-7+22i)z+22-20i';
const P1 = 'z^3+(4+5i)z^2+(-1+8i)z-4+3i';

const SOLUTIONS: Record<string, WorkedBoard> = {
  cx2Q1a: {
    main: ['1-(3+4i)+(-1+10i)+3-6i=0'],
    wrong: '1-(3+4i)+(-1+10i)+3-6i=2',
    practice: [
      ['2^3-(4+6i)*2^2+(-7+22i)*2+22-20i=0'],
      ['(-1)^3+(4+5i)*(-1)^2+(-1+8i)*(-1)-4+3i=0'],
    ],
  },
  cx2Q1b1: {
    main: ['1-(3+4i)=-2-4i'],
    wrong: '1-(3+4i)=4+4i',
    practice: [['2-(4+6i)=-2-6i'], ['(4+5i)-1=3+5i']],
  },
  cx2Q1b2: {
    main: ['-(3-6i)=-3+6i'],
    wrong: '-(3-6i)=3+6i',
    practice: [['-(22-20i)/2=-11+10i'], ['(-4+3i)/1=-4+3i']],
  },
  cx2Q1b3: {
    main: ['(-3+6i)-(-2-4i)=-1+10i'],
    wrong: '(-3+6i)-(-2-4i)=-5+2i',
    practice: [['(-11+10i)-2*(-2-6i)=-7+22i'], ['(-4+3i)+(3+5i)=-1+8i']],
  },
  cx2Q1b4: {
    main: [`${P}=(z-1)(z^2-(2+4i)z-3+6i)`],
    wrong: `${P}=(z+1)(z^2-(2+4i)z-3+6i)`,
    practice: [
      [`${P0}=(z-2)(z^2-(2+6i)z-11+10i)`],
      [`${P1}=(z+1)(z^2+(3+5i)z-4+3i)`],
    ],
  },
  cx2Q1c1: {
    main: ['(2-2i)^2=4-8i+4i^2=-8i'],
    wrong: '(2-2i)^2=4-8i',
    practice: [['(4-2i)^2=16-16i+4i^2=12-16i'], ['(3+3i)^2=9+18i+9i^2=18i']],
  },
  cx2Q1c2: {
    main: [
      'Δ=(2+4i)^2-4(-3+6i)=4+16i-16+12-24i=-8i',
      'δ=2-2i',
      ['z_1=(2+4i+2-2i)/2=2+i', 'z_2=(2+4i-2+2i)/2=3i'],
    ],
    wrong: 'Δ=(2+4i)^2+4(-3+6i)',
    practice: [
      [
        'Δ=(2+6i)^2-4(-11+10i)=12-16i',
        'δ=4-2i',
        'z_1=(2+6i+4-2i)/2=3+2i',
        'z_2=(2+6i-4+2i)/2=-1+4i',
      ],
      [
        'Δ=(3+5i)^2-4(-4+3i)=18i',
        'δ=3+3i',
        'z_1=(-3-5i+3+3i)/2=-i',
        'z_2=(-3-5i-3-3i)/2=-3-4i',
      ],
    ],
  },
  cx2Q1c3: {
    main: [`${P}=0 ⟺ (z-1)(z^2-(2+4i)z-3+6i)=0 ⟺ z=1 ou z=2+i ou z=3i`],
    wrong: `${P}=0 ⟺ z=1`,
    practice: [
      [`${P0}=0 ⟺ (z-2)(z^2-(2+6i)z-11+10i)=0 ⟺ z=2 ou z=3+2i ou z=-1+4i`],
      [`${P1}=0 ⟺ (z+1)(z^2+(3+5i)z-4+3i)=0 ⟺ z=-1 ou z=-i ou z=-3-4i`],
    ],
  },
  cx2Q2a: {
    main: [
      '(z_C-z_B)*conj(z_A-z_B)=(-2+2i)(-1+i)=2-2i-2i+2i^2=-4i',
      'ABC rectangle en B',
    ],
    wrong: '(z_C-z_B)*conj(z_A-z_B)=-4',
    practice: [
      ['(z_C-z_B)*conj(z_A-z_B)=(-4+2i)(-1+2i)=-10i', 'ABC rectangle en B'],
      ['(z_C-z_B)*conj(z_A-z_B)=(-3-3i)(-1-i)=6i', 'ABC rectangle en B'],
    ],
  },
  cx2Q2b: {
    main: ['z_D=z_A+z_C-z_B=1+3i-2-i=-1+2i', 'ABCD rectangle'],
    wrong: 'z_D=z_A+z_B-z_C=3-2i',
    practice: [
      ['z_D=z_A+z_C-z_B=-2+2i', 'ABCD rectangle'],
      ['z_D=z_A+z_C-z_B=-4-3i', 'ABCD rectangle'],
    ],
  },
  cx2Q2c: {
    main: ['abs(-1-i)*abs(-2+2i)=sqrt(2)*sqrt(8)=4'],
    wrong: 'abs(-1-i)*abs(-2+2i)=8',
    practice: [
      ['abs(-1-2i)*abs(-4+2i)=sqrt(5)*sqrt(20)=10'],
      ['abs(-1+i)*abs(-3-3i)=sqrt(2)*sqrt(18)=6'],
    ],
  },
  cx2Q3a1: {
    main: ['(z_A+z_C)/2=(1+3i)/2', 'abs(z_C-z_A)/2=abs(-1+3i)/2=sqrt(10)/2'],
    wrong: ['(z_A+z_C)/2=(1-3i)/2', 'abs(z_C-z_A)/2=5'],
    practice: [
      ['(z_A+z_C)/2=(1+4i)/2', 'abs(z_C-z_A)/2=abs(-3+4i)/2=5/2'],
      ['(z_A+z_C)/2=-2-2i', 'abs(z_C-z_A)/2=abs(-2-4i)/2=sqrt(5)'],
    ],
  },
  cx2Q3a2: {
    main: [],
    wrong: undefined,
    practice: [
      ['abs(z_C-z_A)=abs(-3+4i)=5', 'abs(z_B-(z_A+z_C)/2)=abs(5/2)=5/2'],
      [
        'abs(z_C-z_A)=abs(-2-4i)=sqrt(20)',
        'abs(z_B-(z_A+z_C)/2)=abs(2+i)=sqrt(5)',
      ],
    ],
  },
  cx2Q3b: {
    main: [
      'abs(2*z_B-1-3i)=abs(3-i)=sqrt(10)',
      'abs(2*z_D-1-3i)=abs(-3+i)=sqrt(10)',
    ],
    wrong: ['abs(2*z_B-1-3i)=10', 'abs(2*z_D-1-3i)=10'],
    practice: [
      ['abs(2*z_B-1-4i)=abs(5)=5', 'abs(2*z_D-1-4i)=abs(3)=3'],
      ['abs(2*z_B+4+4i)=abs(6i)=6', 'abs(2*z_D+4+4i)=abs(-4-2i)=sqrt(20)'],
    ],
  },
};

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
    const answer = solution.main[index++]!;
    const lines = Array.isArray(answer) ? answer : [answer];
    for (const intermediate of lines.slice(0, -1)) {
      expect([id, send(line(intermediate)).reason]).toEqual([id, 'line_note']);
      expect(at()).toBe(id);
    }
    expect([id, send(line(lines.at(-1)!)).reason]).toEqual([id, 'credit']);
  }
  expect(index).toBe(solution.main.length);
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
