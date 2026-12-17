/**
 * 4s-ct-cpx-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right cards and lines to the recipe, the recipe and both
 * practices; «ما نعرفش» three times, wrong cards and a wrong line on the way;
 * every known mistake named.
 *
 * Every value is read from the exercise file (the steps' `ref` and `goals`,
 * the points, the trig equation) and judged by src/method/complexLine.ts and
 * the trig_solve template.
 *
 * The loop is board.testHelper's checkBoards, plus the figure 3.c shows after
 * its claim (the `x_exact` extra, a component he looks at): checkBoards
 * expects only cards and lines.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import raw from '../../content/exercises/4s-ct-cpx-3.json';
import { roadView } from '../tour/tour';
import {
  openBoard,
  slipCards,
  slipLines,
  type WorkedBoard,
} from './board.testHelper';
import { dontKnow, line, next, order, pick } from './playKit';

const SOLUTIONS: Record<string, WorkedBoard> = {
  cx3Q1a: {
    main: [
      'abs(sqrt(3)+i)=sqrt(3+1)=2',
      'arg(sqrt(3)+i)≡π/6[2π]',
      'sqrt(3)+i=2*e^(i*π/6)',
    ],
    wrong: [
      'abs(sqrt(3)+i)=3+1',
      'arg(sqrt(3)+i)≡π/3[2π]',
      'sqrt(3)+i=2*e^(i*π/3)',
    ],
    practice: [
      [
        'abs(1+sqrt(3)*i)=2',
        'arg(1+sqrt(3)*i)≡π/3[2π]',
        '1+sqrt(3)*i=2*e^(i*π/3)',
      ],
      [
        'abs(-sqrt(3)+i)=2',
        'arg(-sqrt(3)+i)≡5π/6[2π]',
        '-sqrt(3)+i=2*e^(i*5π/6)',
      ],
    ],
  },
  cx3Q1b: {
    main: ['abs(2i)=2', 'arg(2i)≡π/2[2π]', '2i=2*e^(i*π/2)'],
    wrong: ['abs(2i)=4', 'arg(2i)≡0[2π]', '2i=2*e^(i*π)'],
    practice: [
      ['abs(5i)=5', 'arg(5i)≡π/2[2π]', '5i=5*e^(i*π/2)'],
      ['abs(-3i)=3', 'arg(-3i)≡-π/2[2π]', '-3i=3*e^(-i*π/2)'],
    ],
  },
  cx3Q2a: {
    main: ['abs(z_A)=abs(sqrt(3)+i)=2', 'abs(z_B)=abs(2i)=2'],
    wrong: ['abs(z_A)=3', 'abs(z_B)=-2'],
    practice: [
      ['abs(z_A)=abs(3+4i)=5', 'abs(z_B)=abs(7i)=7'],
      ['abs(z_A)=abs(-12+5i)=13', 'abs(z_B)=abs(-4i)=4'],
    ],
  },
  cx3Q2b: {
    main: ['arg(z_B/z_A)≡π/2-π/6≡π/3[2π]', 'OAB équilatéral'],
    wrong: 'arg(z_B/z_A)≡2π/3[2π]',
    practice: [
      ['arg(z_B/z_A)≡π/3[2π]', 'OAB équilatéral'],
      ['arg(z_B/z_A)≡-π/3[2π]', 'OAB équilatéral'],
    ],
  },
  cx3Q3a: {
    main: ['OACB losange'],
    wrong: 'OACB carré',
    practice: [
      ['z_A+z_B=7+7i', 'OACB losange'],
      ['z_A+z_B=-4+8i', 'OACB losange'],
    ],
  },
  cx3Q3b: {
    main: [
      'sqrt(3)+i+2i=sqrt(3)+3i',
      'abs(sqrt(3)+3i)=sqrt(3+9)=2*sqrt(3)',
      'arg(sqrt(3)+3i)≡π/3[2π]',
      'sqrt(3)+3i=2*sqrt(3)*e^(i*π/3)',
    ],
    wrong: [
      'sqrt(3)+i+2i=sqrt(3)+2i',
      'abs(sqrt(3)+3i)=sqrt(3)+3',
      'arg(sqrt(3)+3i)≡π/6[2π]',
      'sqrt(3)+3i=2*sqrt(3)*e^(i*π/6)',
    ],
    practice: [
      [
        '(2+i)+(1+2i)=3+3i',
        'abs(3+3i)=3*sqrt(2)',
        'arg(3+3i)≡π/4[2π]',
        '3+3i=3*sqrt(2)*e^(i*π/4)',
      ],
      [
        '(-3+i)+(1+i)=-2+2i',
        'abs(-2+2i)=2*sqrt(2)',
        'arg(-2+2i)≡3π/4[2π]',
        '-2+2i=2*sqrt(2)*e^(i*3π/4)',
      ],
    ],
  },
  cx3Q3c: {
    main: ['z_A+z_B=sqrt(3)+i+2i=sqrt(3)+3i', 'OACB parallélogramme'],
    wrong: 'z_A+z_B=sqrt(3)+2i',
    practice: [
      ['z_A+z_B=2+5i', 'OACB parallélogramme'],
      ['z_A+z_B=-1+i', 'OACB parallélogramme'],
    ],
  },
  cx3Q4a: {
    main: ['(sqrt(3)+i)^6=(2*e^(i*π/6))^6=64*e^(i*π)=-64'],
    wrong: '(sqrt(3)+i)^6=2^6=64*i',
    practice: [
      ['(1+i)^4=(2i)^2=-4'],
      ['(1-sqrt(3)*i)^3=(2*e^(-i*π/3))^3=8*e^(-i*π)=-8'],
    ],
  },
  cx3Q4b: {
    main: ['x=kπ,k∈ℤ'],
    wrong: 'x=π/2+kπ,k∈ℤ',
    practice: [['x=kπ/2,k∈ℤ'], ['x=π/2+kπ,k∈ℤ']],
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
