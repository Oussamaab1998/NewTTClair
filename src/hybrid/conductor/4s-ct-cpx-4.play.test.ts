/**
 * 4s-ct-cpx-4 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right cards and lines to the recipe, the recipe and both
 * practices; «ما نعرفش» three times, wrong cards and a wrong line on the way;
 * every known mistake named.
 *
 * Every value is read from the exercise file (the steps' `ref` and `goals`,
 * the points, the trig_exact `target`s) and judged by
 * src/method/complexLine.ts and the trig_exact template.
 *
 * The loop is board.testHelper's checkBoards, plus the figure 3.a and 5 show
 * (the `x_exact` extra, a component he looks at): checkBoards expects only
 * cards and lines.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import raw from '../../content/exercises/4s-ct-cpx-4.json';
import { roadView } from '../tour/tour';
import {
  openBoard,
  slipCards,
  slipLines,
  type WorkedBoard,
} from './board.testHelper';
import { dontKnow, line, next, order, pick } from './playKit';

const C = '1+sqrt(3)+i*(sqrt(3)-1)';

const SOLUTIONS: Record<string, WorkedBoard> = {
  cx4Q1a: {
    main: [
      'abs(1+i*sqrt(3))=sqrt(1+3)=2',
      'arg(1+i*sqrt(3))≡π/3[2π]',
      '1+i*sqrt(3)=2*e^(i*π/3)',
    ],
    wrong: [
      'abs(1+i*sqrt(3))=1+3',
      'arg(1+i*sqrt(3))≡π/6[2π]',
      '1+i*sqrt(3)=2*e^(i*π/6)',
    ],
    practice: [
      ['abs(sqrt(3)+i)=2', 'arg(sqrt(3)+i)≡π/6[2π]', 'sqrt(3)+i=2*e^(i*π/6)'],
      [
        'abs(-1+sqrt(3)*i)=2',
        'arg(-1+sqrt(3)*i)≡2π/3[2π]',
        '-1+sqrt(3)*i=2*e^(i*2π/3)',
      ],
    ],
  },
  cx4Q1b: {
    main: [
      'abs(sqrt(3)-i)=sqrt(3+1)=2',
      'arg(sqrt(3)-i)≡-π/6[2π]',
      'sqrt(3)-i=2*e^(-i*π/6)',
    ],
    wrong: [
      'abs(sqrt(3)-i)=3-1',
      'arg(sqrt(3)-i)≡π/6[2π]',
      'sqrt(3)-i=2*e^(-i*π/3)',
    ],
    practice: [
      [
        'abs(1-sqrt(3)*i)=2',
        'arg(1-sqrt(3)*i)≡-π/3[2π]',
        '1-sqrt(3)*i=2*e^(-i*π/3)',
      ],
      [
        'abs(-sqrt(3)-i)=2',
        'arg(-sqrt(3)-i)≡-5π/6[2π]',
        '-sqrt(3)-i=2*e^(-i*5π/6)',
      ],
    ],
  },
  cx4Q2a: {
    main: ['-i*(1+i*sqrt(3))=-i-i^2*sqrt(3)=sqrt(3)-i'],
    wrong: '-i*(1+i*sqrt(3))=-i-sqrt(3)*i',
    practice: [['-i*(2+3i)=-2i-3i^2=3-2i'], ['-i*(-4-2i)=4i+2i^2=-2+4i']],
  },
  cx4Q2b: {
    main: [
      'z_B/z_A=(sqrt(3)-i)/(1+i*sqrt(3))=-i',
      'OAB rectangle isocèle en O',
    ],
    wrong: 'z_B/z_A=1',
    practice: [
      ['z_B/z_A=(3-2i)/(2+3i)=-i', 'OAB rectangle isocèle en O'],
      ['z_B/z_A=(-1-4i)/(-4+i)=i', 'OAB rectangle isocèle en O'],
    ],
  },
  cx4Q3a: {
    main: ['OACB carré'],
    wrong: 'OACB losange',
    practice: [
      ['z_A+z_B=5+i', 'OACB carré'],
      ['z_A+z_B=-5-3i', 'OACB carré'],
    ],
  },
  cx4Q3b1: {
    main: [`z_A+z_B=1+i*sqrt(3)+sqrt(3)-i=${C}`],
    wrong: 'z_A+z_B=1+sqrt(3)',
    practice: [['z_A+z_B=5+i'], ['z_A+z_B=-5-3i']],
  },
  cx4Q3b2: {
    main: [
      `abs(${C})=sqrt((1+sqrt(3))^2+(sqrt(3)-1)^2)=sqrt(8)=2*sqrt(2)`,
      `arg(${C})≡π/12[2π]`,
      `${C}=2*sqrt(2)*e^(i*π/12)`,
    ],
    wrong: [`abs(${C})=2`, `arg(${C})≡π/6[2π]`, `${C}=2*sqrt(2)*e^(i*π/6)`],
    practice: [
      ['abs(2+2i)=2*sqrt(2)', 'arg(2+2i)≡π/4[2π]', '2+2i=2*sqrt(2)*e^(i*π/4)'],
      [
        'abs(3-3i)=3*sqrt(2)',
        'arg(3-3i)≡-π/4[2π]',
        '3-3i=3*sqrt(2)*e^(-i*π/4)',
      ],
    ],
  },
  cx4Q3c1: {
    main: ['cos(π/12)=(1+sqrt(3))/(2*sqrt(2))=(sqrt(6)+sqrt(2))/4'],
    wrong: 'cos(π/12)=1/2',
    practice: [
      ['cos(5π/12)=(sqrt(3)-1)/(2*sqrt(2))=(sqrt(6)-sqrt(2))/4'],
      ['cos(-π/12)=(1+sqrt(3))/(2*sqrt(2))=(sqrt(6)+sqrt(2))/4'],
    ],
  },
  cx4Q3c2: {
    main: ['sin(π/12)=(sqrt(3)-1)/(2*sqrt(2))=(sqrt(6)-sqrt(2))/4'],
    wrong: 'sin(π/12)=1/2',
    practice: [
      ['sin(5π/12)=(1+sqrt(3))/(2*sqrt(2))=(sqrt(6)+sqrt(2))/4'],
      ['sin(-π/12)=-(sqrt(3)-1)/(2*sqrt(2))=(sqrt(2)-sqrt(6))/4'],
    ],
  },
  cx4Q3d1: {
    main: ['cos(7π/12)=-sin(π/12)=(sqrt(2)-sqrt(6))/4'],
    wrong: 'cos(7π/12)=sin(π/12)',
    practice: [
      ['cos(11π/12)=-cos(π/12)=-(sqrt(6)+sqrt(2))/4'],
      ['cos(17π/12)=-sin(π/12)=(sqrt(2)-sqrt(6))/4'],
    ],
  },
  cx4Q3d2: {
    main: ['sin(7π/12)=cos(π/12)=(sqrt(6)+sqrt(2))/4'],
    wrong: 'sin(7π/12)=sin(π/12)',
    practice: [
      ['sin(11π/12)=sin(π/12)=(sqrt(6)-sqrt(2))/4'],
      ['sin(17π/12)=-cos(π/12)=-(sqrt(6)+sqrt(2))/4'],
    ],
  },
  cx4Q4: {
    main: [`(${C})^6=(2*sqrt(2)*e^(i*π/12))^6=512*e^(i*π/2)=512i`],
    wrong: `(${C})^6=8*e^(i*π/2)`,
    practice: [
      ['(1+i)^2=1+2i+i^2=2i'],
      ['(1-i)^6=(sqrt(2)*e^(-i*π/4))^6=8*e^(-i*3π/2)=8i'],
    ],
  },
  cx4Q5: {
    main: [`(z_A+z_B)/2=(${C})/2`],
    wrong: '(z_A+z_B)/2=1+i',
    practice: [
      ['(z_A+z_B)/2=1', 'abs(z_M-z_A)-abs(z_M-z_B)=abs(3+4i)-abs(-3+4i)=0'],
      ['(z_A+z_B)/2=1-i', 'abs(z_M-z_A)-abs(z_M-z_B)=abs(2i)-abs(6i)=-4'],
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
