import type { StudentAct } from '../../ai/checks/autoCheck';
import { roadView } from '../tour/tour';
import { act, applyFallback, startQuestion, view } from './conductor';
import { ctxFor, dontKnow, line, next, order, pick } from './playKit';

/** Use the same registered content and help as the app, with no AI calls. */
export function openBoard(exerciseId: string, q: string) {
  const ctx = ctxFor(exerciseId, q);
  let state = startQuestion(ctx);
  function send(a: StudentAct) {
    const r = act(ctx, state, a);
    state = applyFallback(r.state, r.out);
    return r.out;
  }
  expect(send(next).reason).toBe('tour_done');
  return { ctx, send, at: () => view(ctx, state)?.frameId, state: () => state };
}

export interface WorkedBoard {
  /** One entry per written step. A system may take several lines on one step. */
  main: (string | string[])[];
  /** A single mistake on the first written step, or one per written step. */
  wrong: string | string[] | undefined;
  /** A plan card can also carry a follow-up choice. */
  after?: Record<string, string>;
  practice: string[][];
}

/** Pair the paper and two practice solutions with mistakes to correct. */
export function withMistakes<Q extends string>(
  solutions: Record<Q, [string[], string[], string[]]>,
  wrong: Record<Q, string | string[]>,
): Record<string, WorkedBoard> {
  const boards: Record<string, WorkedBoard> = {};
  for (const q in solutions) {
    const [main, ...practice] = solutions[q];
    boards[q] = { main, practice, wrong: wrong[q] };
  }
  return boards;
}

interface SlipCard {
  id: string;
  misconceptionId?: string;
}
interface SlipStep {
  kind?: string;
  id?: string;
  picks?: { id: string; cards?: SlipCard[] }[];
  graph?: { args?: { knownWrong?: { expr: string; id: string }[] } };
}

/** The method step of a question, read from the exercise file. */
function methodOf(exercise: unknown, q: string): SlipStep | undefined {
  const parts = (
    exercise as { parts: { id: string; groups?: { steps: SlipStep[] }[] }[] }
  ).parts;
  const part = parts.find(p => p.id === q);
  return part?.groups?.flatMap(g => g.steps).find(s => s.kind === 'method');
}

/** The wrong cards of a card step that carry a known mistake. */
export function slipCards(
  exercise: unknown,
  q: string,
  card: string,
): [string, string][] {
  const pickStep = methodOf(exercise, q)?.picks?.find(p => p.id === card);
  return (pickStep?.cards ?? []).flatMap(c =>
    c.misconceptionId ? [[c.id, c.misconceptionId] as [string, string]] : [],
  );
}

/** The known wrong lines of a question's written steps (named «mut.<id>»). */
export function slipLines(
  exercise: unknown,
  q: string,
): { expr: string; id: string }[] {
  return methodOf(exercise, q)?.graph?.args?.knownWrong ?? [];
}

type Board = ReturnType<typeof openBoard>;

/**
 * On a written step, writes each known wrong line not named yet. A line may
 * belong to another step (it then reads as wrong, or not at all): it must
 * never be credited nor move him. Named here: «slip_…», counted under
 * «mut.<id>», with its text the first time.
 */
function tryKnownLines(
  exercise: unknown,
  q: string,
  id: string,
  { send, at, state }: Board,
  named: Set<string>,
): void {
  for (const slip of slipLines(exercise, q)) {
    if (named.has(slip.id)) {
      continue;
    }
    const r = send(line(slip.expr));
    expect([q, slip.id, r.reason]).not.toEqual([q, slip.id, 'credit']);
    expect(at()).toBe(id);
    if (
      r.reason.startsWith('slip_') &&
      JSON.stringify(state()).includes(`mut.${slip.id}`)
    ) {
      named.add(slip.id);
      if (r.reason === 'slip_first') {
        expect([q, slip.id, r.reply.some(x => x.kind === 'feedback')]).toEqual([
          q,
          slip.id,
          true,
        ]);
      }
    }
  }
}

/** Every known wrong line of the question was named on some step. */
function expectAllNamed(
  exercise: unknown,
  q: string,
  named: Set<string>,
): void {
  const missing = slipLines(exercise, q)
    .map(s => s.id)
    .filter(s => !named.has(s));
  expect([q, missing]).toEqual([q, []]);
}

/** A trip with choices and written steps, followed by the recipe and both practices. */
export function checkBoards(
  exercise: {
    id: string;
    parts: { id: string }[];
    paper: { parts: { questions: { id: string }[] }[] };
  },
  solutions: Record<string, WorkedBoard>,
  [correct, first, second]: [string, string, string],
  options: { namedSlips?: boolean } = {},
) {
  test('plays every paper question in order', () => {
    const ids = Object.keys(solutions);
    expect(
      exercise.paper.parts.flatMap(p => p.questions.map(q => q.id)),
    ).toEqual(ids);
    expect(exercise.parts.map(p => p.id)).toEqual(ids);
  });

  describe.each(Object.entries(solutions))('%s', (q, solution) => {
    function play(recover: boolean) {
      const board = openBoard(exercise.id, q);
      const { ctx, at, send } = board;
      let index = 0;
      const named = new Set<string>();
      const cards = ctx.tour!.question.steps.flatMap(({ card }) => {
        const extra = solution.after?.[card];
        return extra ? [card, extra] : [card];
      });
      for (const card of cards) {
        const id = `m${q}.${card}`;
        expect(at()).toBe(id);
        const frame = ctx.frames.get(id)!.frame;
        if (recover) {
          for (let level = 1; level <= 3; level++) {
            expect(send(dontKnow).reason).toBe('ladder');
            expect(at()).toBe(id);
          }
        }
        if (frame.type === 'cards') {
          if (recover) {
            expect(send(pick(first)).reason).toBe('pick_wrong');
            expect(at()).toBe(id);
            expect(send(pick(second)).reason).toBe('pick_again');
            expect(at()).toBe(id);
            if (options.namedSlips) {
              // Every wrong card with a known mistake: refused, with its own
              // feedback (not the plain «faux»); the mistake is in the library.
              for (const [cardId, slip] of slipCards(exercise, q, card)) {
                const r = send(pick(cardId));
                expect([q, card, cardId, r.reason]).toEqual([
                  q,
                  card,
                  cardId,
                  'pick_again',
                ]);
                expect(at()).toBe(id);
                expect([
                  q,
                  cardId,
                  r.reply.some(x => x.kind === 'feedback'),
                ]).toEqual([q, cardId, true]);
                expect([
                  q,
                  slip,
                  board.ctx.loaded.misconceptions.has(slip),
                ]).toEqual([q, slip, true]);
              }
            }
          }
          expect(send(pick(correct)).reason).toBe('pick_ok');
          continue;
        }
        expect(frame.type).toBe('lines');
        if (recover && (index === 0 || Array.isArray(solution.wrong))) {
          const mistake = Array.isArray(solution.wrong)
            ? solution.wrong[index]
            : solution.wrong;
          expect(mistake).toBeDefined();
          expect(send(line(mistake!)).reason).not.toBe('credit');
          expect(at()).toBe(id);
        }
        if (recover && options.namedSlips) {
          tryKnownLines(exercise, q, id, board, named);
        }
        const answer = solution.main[index++]!;
        const lines = Array.isArray(answer) ? answer : [answer];
        for (const intermediate of lines.slice(0, -1)) {
          expect(send(line(intermediate)).reason).toBe('line_note');
          expect(at()).toBe(id);
        }
        expect(send(line(lines.at(-1)!)).reason).toBe('credit');
      }
      expect(index).toBe(solution.main.length);
      if (recover && options.namedSlips) {
        expectAllNamed(exercise, q, named);
      }
      expect(at()).toBe(`m${q}.recipe`);
      expect(
        roadView(ctx, board.state()).steps.every(s => s.status === 'done'),
      ).toBe(true);
      return board;
    }

    test('finishes the recipe and earns credit on both practices', () => {
      const { ctx, send, state } = play(false);
      expect(send(order(ctx.pack.recipe!.clean)).reason).toBe('recipe');
      expect(solution.practice).toHaveLength(2);
      for (const lines of solution.practice) {
        expect(state().done).toBe(false);
        for (const raw of lines)
          expect(send(line(raw)).reason).toBe('similar_line');
        const review = send(next);
        expect(review.reason).toBe('similar_review');
        const results = review.reply.flatMap(p =>
          p.kind === 'note' && p.note.kind === 'review' ? [p.note] : [],
        );
        expect(results.map(r => r.outcome)).toEqual(lines.map(() => 'credit'));
        // An intermediate equation can be correct without solving the system.
        expect(results.at(-1)?.nodeId).toBeDefined();
      }
      expect(state().done).toBe(true);
    });

    test('keeps steps open through help and mistakes, then accepts corrections', () => {
      if (Array.isArray(solution.wrong)) {
        expect(solution.wrong).toHaveLength(solution.main.length);
      }
      play(true);
    });
  });
}

/**
 * Walks a question with its right acts (one credited line per written step)
 * and, on the way, makes every known mistake of the exercise file: a wrong
 * card with a misconception gets its own feedback, a known wrong line is
 * named under «mut.<id>». For tests that do not use checkBoards.
 */
export function namedSlipsOn(
  exercise: { id: string },
  q: string,
  rightLines: readonly string[],
  correct = 'k_ok',
): void {
  const board = openBoard(exercise.id, q);
  const { ctx, send, at } = board;
  const named = new Set<string>();
  let index = 0;
  for (const step of ctx.tour!.question.steps) {
    const id = `m${q}.${step.card}`;
    expect(at()).toBe(id);
    const frame = ctx.frames.get(id)!.frame;
    if (frame.type === 'cards') {
      for (const [cardId, slip] of slipCards(exercise, q, step.card)) {
        const r = send(pick(cardId));
        expect([
          q,
          cardId,
          ['pick_wrong', 'pick_again'].includes(r.reason),
        ]).toEqual([q, cardId, true]);
        expect(at()).toBe(id);
        expect([q, cardId, r.reply.some(x => x.kind === 'feedback')]).toEqual([
          q,
          cardId,
          true,
        ]);
        expect([q, slip, ctx.loaded.misconceptions.has(slip)]).toEqual([
          q,
          slip,
          true,
        ]);
      }
      expect(send(pick(correct)).reason).toBe('pick_ok');
      continue;
    }
    tryKnownLines(exercise, q, id, board, named);
    expect(send(line(rightLines[index++]!)).reason).toBe('credit');
  }
  expect(index).toBe(rightLines.length);
  expectAllNamed(exercise, q, named);
  expect(at()).toBe(`m${q}.recipe`);
}
