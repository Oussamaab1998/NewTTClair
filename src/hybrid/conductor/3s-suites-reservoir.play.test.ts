/**
 * 3s-suites-reservoir on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right cards and lines to the recipe,
 * the recipe and both practices; «ما نعرفش» three times, wrong cards and a
 * wrong line on the way; every known mistake named.
 *
 * Every value is read from the exercise file (u₀ and f of each `sequences`,
 * the `goals`, the limits' `value`) and judged by the sequence engine
 * (`seq_*` templates).
 *
 * The loop is board.testHelper's checkBoards, except for the named lines:
 * a known wrong line here belongs to one step (`card` in seq_lines, the
 * relation in seq_basic), and a limit's `valueSlips` are mistakes too, so
 * each is written on its own step, as he would write it.
 */
import raw from '../../content/exercises/3s-suites-reservoir.json';
import { roadView } from '../tour/tour';
import { openBoard, slipCards, type WorkedBoard } from './board.testHelper';
import { dontKnow, line, next, order, pick } from './playKit';

const LIM = 'lim(n→+∞)';

const SOLUTIONS: Record<string, WorkedBoard> = {
  sr4Q1: {
    main: ['u(1)=(2/3)(39)+4=30', 'u(2)=(2/3)(30)+4=24'],
    wrong: ['u(1)=(2/3)(39)=26', 'u(2)=(2/3)(30)=20'],
    practice: [
      ['u(1)=(1/2)(64)+8=40', 'u(2)=(1/2)(40)+8=28'],
      ['u(1)=(1/3)(3)+14=15', 'u(2)=(1/3)(15)+14=19'],
    ],
  },
  sr4Q2a: {
    main: [
      'v(n+1)=u(n+1)-12=(2/3)u(n)+4-12=(2/3)(u(n)-12)=(2/3)v(n)',
      'v(0)=u(0)-12=39-12=27',
    ],
    wrong: ['v(n+1)=(2/3)u(n)+4', 'v(0)=39'],
    practice: [
      [
        'v(n+1)=u(n+1)-16=(1/2)u(n)+8-16=(1/2)(u(n)-16)=(1/2)v(n)',
        'v(0)=64-16=48',
      ],
      [
        'v(n+1)=u(n+1)-21=(1/3)u(n)+14-21=(1/3)(u(n)-21)=(1/3)v(n)',
        'v(0)=3-21=-18',
      ],
    ],
  },
  sr4Q2b: {
    main: ['v(n)=v(0)(2/3)^n=27(2/3)^n', 'u(n)=v(n)+12=12+27(2/3)^n'],
    wrong: ['v(n)=27n', 'u(n)=27(2/3)^n'],
    practice: [
      ['v(n)=48(1/2)^n', 'u(n)=16+48(1/2)^n'],
      ['v(n)=-18(1/3)^n', 'u(n)=21-18(1/3)^n'],
    ],
  },
  sr4Q3a: {
    main: [`${LIM}v(n)=0`, `${LIM}u(n)=12+0=12`],
    wrong: [`${LIM}v(n)=+∞`, `${LIM}u(n)=+∞`],
    practice: [
      [`${LIM}v(n)=0`, `${LIM}u(n)=16`],
      [`${LIM}v(n)=0`, `${LIM}u(n)=21`],
    ],
  },
  sr4Q3b: {
    main: ['u(n+1)-u(n)=27(2/3)^(n+1)-27(2/3)^n=-9(2/3)^n', 'u(n+1)-u(n)<0'],
    wrong: ['u(n+1)-u(n)=(2/3)^n', 'u(n+1)-u(n)>0'],
    practice: [
      ['u(n+1)-u(n)=-24(1/2)^n', 'u(n+1)-u(n)<0'],
      ['u(n+1)-u(n)=12(1/3)^n', 'u(n+1)-u(n)>0'],
    ],
  },
  sr4Q4: {
    main: [
      'S(n)=27(1-(2/3)^(n+1))/(1-2/3)=81(1-(2/3)^(n+1))',
      `${LIM}(2/3)^(n+1)=0`,
      `${LIM}S(n)=81(1-0)=81`,
    ],
    wrong: ['S(n)=27(1-(2/3)^(n+1))', `${LIM}(2/3)^(n+1)=1`, `${LIM}S(n)=+∞`],
    practice: [
      ['S(n)=96(1-(1/2)^(n+1))', `${LIM}(1/2)^(n+1)=0`, `${LIM}S(n)=96`],
      ['S(n)=-27(1-(1/3)^(n+1))', `${LIM}(1/3)^(n+1)=0`, `${LIM}S(n)=-27`],
    ],
  },
  sr4Q5: {
    main: ['u(3)=(2/3)(24)+4=20', 'u(4)=(2/3)(20)+4=52/3'],
    wrong: ['u(3)=(2/3)(24)=16', 'u(4)=20'],
    practice: [
      ['u(3)=(1/2)(28)+8=22', 'u(4)=(1/2)(22)+8=19'],
      ['u(3)=(1/3)(19)+14=61/3', 'u(4)=(1/3)(61/3)+14=187/9'],
    ],
  },
};

interface SeqStep {
  kind: string;
  ref?: string;
  target?: string;
  card?: string;
  knownWrong?: { expr: string; id: string }[];
  valueSlips?: { value: string; id: string }[];
}
interface SeqMethod {
  kind?: string;
  graph?: {
    template: string;
    args: { steps?: SeqStep[]; knownWrong?: { expr: string; id: string }[] };
  };
}

/**
 * The known wrong lines of a question, each on its own step, written as he
 * would: «v(n)=27(2/3)^(n+1)», «lim(n→+∞)v(n)=27», «v(n+1)=3v(n)/2».
 */
function namedLines(q: string): Record<string, { raw: string; id: string }[]> {
  const part = raw.parts.find(p => p.id === q)!;
  const method = part.groups
    .flatMap(g => g.steps as SeqMethod[])
    .find(s => s.kind === 'method')!;
  const { template, args } = method.graph!;
  const out: Record<string, { raw: string; id: string }[]> = {};
  const add = (card: string, rawLine: string, id: string) =>
    (out[`m${q}.c_${card}`] ??= []).push({ raw: rawLine, id });
  if (template === 'seq_basic') {
    for (const w of args.knownWrong ?? []) {
      add('relation', `v(n+1)=${w.expr}`, w.id);
    }
  }
  for (const step of args.steps ?? []) {
    for (const w of step.knownWrong ?? []) {
      add(step.card!, `${step.ref}=${w.expr}`, w.id);
    }
    for (const w of step.valueSlips ?? []) {
      add(step.card!, `${LIM}${step.target}=${w.value}`, w.id);
    }
  }
  return out;
}

test('every known wrong line of the file is written on a step', () => {
  const ids = raw.parts.flatMap(p =>
    Object.values(namedLines(p.id)).flatMap(list => list.map(s => s.id)),
  );
  expect(ids.sort()).toEqual(
    [
      'sr4_back',
      'sr4_count',
      'sr4_decay',
      'sr4_inverse',
      'sr4_reverse',
      'sr4_shift',
      'sr4_stable',
      'sr4_sumlim',
    ].sort(),
  );
});

const [CORRECT, FIRST, SECOND] = ['k0', 'k1', 'k2'];

/** Every step in his order, to the recipe; `recover` adds help and mistakes on each. */
function play(q: string, solution: WorkedBoard, recover: boolean) {
  const board = openBoard(raw.id, q);
  const { ctx, at, send } = board;
  const visited: string[] = [];
  const named = namedLines(q);
  let index = 0;
  while (at() !== `m${q}.recipe`) {
    const id = at()!;
    expect(visited).not.toContain(id);
    visited.push(id);
    const frame = ctx.frames.get(id)!.frame;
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
    if (recover) {
      // Every known wrong line of this step: named at once, he stays.
      for (const slip of named[id] ?? []) {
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
        delete named[id];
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
  if (recover) {
    expect(named).toEqual({});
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
