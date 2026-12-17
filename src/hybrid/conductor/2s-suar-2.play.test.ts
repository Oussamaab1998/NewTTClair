/**
 * 2s-suar-2 «Deux offres d'emploi» on the board, every question with no AI
 * (docs/NEW_EXERCISE.md, stage 4): the right cards and lines to the recipe,
 * the recipe and both similar questions; «ما نعرفش» three times, the wrong
 * cards (each named mistake with its own words) and a wrong line on the way.
 *
 * Every number of a line comes from the sequence engine (src/engine/sequences.ts,
 * pack E2 letters a, b, A, B), on the sequences the exercise file itself
 * gives its graphs; the file's `values` are checked against it too.
 */
import raw from '../../content/exercises/2s-suar-2.json';
import { runEngineCall } from '../../engine/calls';
import { makeSystem, termValue, type SequenceSystem } from '../../engine/sequences';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import { line, pick } from './playKit';

interface SeqStep {
  card: string;
  kind: string;
  ref?: string;
  knownWrong?: { expr: string; id: string }[];
}
interface Method {
  kind: string;
  graph: { template: string; args: { sequences?: unknown; steps?: SeqStep[] } };
  similar?: { graph: { args: { sequences?: unknown; steps?: { start?: string }[] } } }[];
  plan: { cards: { id: string; key: string }[] };
}

const methodOf = (q: string): Method =>
  raw.parts
    .find(p => p.id === q)!
    .groups.flatMap(g => g.steps as unknown as Method[])
    .find(s => s.kind === 'method')!;

/** The sequences of the paper (1.a) and of a question's two similar questions. */
const PAPER = makeSystem(methodOf('sa2Q1a').graph.args.sequences);
const practiceOf = (q: string): SequenceSystem[] =>
  methodOf(q).similar!.map(s => makeSystem(s.graph.args.sequences));

const t = (sys: SequenceSystem, name: string, k: number): number => termValue(sys, name, k);
/** The difference of an arithmetic sequence, read from two terms. */
const r = (sys: SequenceSystem, name: string): number => t(sys, name, 2) - t(sys, name, 1);
/** Its term of rank 0 (aₙ = a₀ + rn): a₁ − r. */
const zero = (sys: SequenceSystem, name: string): number => t(sys, name, 1) - r(sys, name);
const signed = (v: number): string => (v < 0 ? `${v}` : `+${v}`);

const [L, P] = [PAPER, practiceOf];
const [sameQ1, twistQ1] = P('sa2Q1a');
const [sameQ3, twistQ3] = P('sa2Q3a');

/** A line aₖ = aₖ₋₁ + r = … (1.a). */
const nextLine = (sys: SequenceSystem, n: string, k: number) =>
  `${n}(${k})=${n}(${k - 1})${signed(r(sys, n))}=${t(sys, n, k - 1)}${signed(r(sys, n))}=${t(sys, n, k)}`;
/** aₙ = a₁ + r(n − 1) = a₀ + rn (1.b). */
const generalLine = (sys: SequenceSystem, n: string) =>
  `${n}(n)=${n}(1)${signed(r(sys, n))}(n-1)=${t(sys, n, 1)}${signed(r(sys, n))}(n-1)=${zero(sys, n)}${signed(r(sys, n))}n`;
/** A far term by the general term (2.a). */
const farLine = (sys: SequenceSystem, n: string, k: number) =>
  `${n}(${k})=${zero(sys, n)}${signed(r(sys, n))}×${k}=${t(sys, n, k)}`;
/** The sum Sₙ = n(s₁ + sₙ)/2 to its expanded form (3.a). */
const sumLine = (sys: SequenceSystem, S: string, n: string) => {
  const [a1, a0, d] = [t(sys, n, 1), zero(sys, n), r(sys, n)];
  // n(a₁ + a₀ + dn)/2 = (d/2)n² + ((a₁ + a₀)/2)n
  const [sq, lin] = [d / 2, (a1 + a0) / 2];
  const expanded = sq < 0 ? `${lin}n${signed(sq)}n^2` : `${sq}n^2${signed(lin)}n`;
  return `${S}(n)=n(${a1}${signed(a0)}${signed(d)}n)/2=${expanded}`;
};
/** A sum's value Sₖ by its closed form (3.b). */
const sumValue = (sys: SequenceSystem, S: string, n: string, k: number) => {
  const [a1, a0, d] = [t(sys, n, 1), zero(sys, n), r(sys, n)];
  return `${S}(${k})=${d / 2}×${k}^2${signed((a1 + a0) / 2)}×${k}=${t(sys, S, k)}`;
};
/** The first rank where s > s' (2.b): a chain of ⇔ to n > k. */
const firstRank = (left: string, right: string, dn: number, rhs: number) =>
  `${left}>${right}⇔${dn}n>${rhs}⇔n>${rhs / dn}`;

const [a0, ra, b0, rb] = [zero(L, 'a'), r(L, 'a'), zero(L, 'b'), r(L, 'b')];

/**
 * A similar question of 2.b, «p+qn>c+dn» (or «p+qn<c»), from its own
 * `start`, solved to n alone: (q − d)n vs c − p, divided (the sign turns
 * when q − d < 0). The integer bound is checked whole.
 */
function solvedStart(start: string): string {
  const m = /^(-?\d+)([+-]\d+)n([<>])(-?\d+)(?:([+-]\d+)n)?$/.exec(start);
  if (!m) {
    throw new Error(`not a first-degree start: ${start}`);
  }
  const [p, q, rel, c, d] = [Number(m[1]), Number(m[2]), m[3]!, Number(m[4]), Number(m[5] ?? 0)];
  const [k, rhs] = [q - d, c - p];
  const flip = (x: string) => (x === '<' ? '>' : '<');
  const bound = rhs / k;
  if (!Number.isInteger(bound)) {
    throw new Error(`not a whole bound: ${start}`);
  }
  return `${start}⇔${k}n${rel}${rhs}⇔n${k < 0 ? flip(rel) : rel}${bound}`;
}
const practice2b = methodOf('sa2Q2b').similar!.map(s => [solvedStart(s.graph.args.steps![0]!.start!)]);

const SOLUTIONS: Record<string, WorkedBoard> = {
  sa2Q1a: {
    main: [nextLine(L, 'a', 2), nextLine(L, 'a', 3), nextLine(L, 'b', 2), nextLine(L, 'b', 3)],
    wrong: [
      `a(2)=${t(L, 'a', 1) * ra}`,
      `a(3)=${t(L, 'a', 1) + ra}`,
      `b(2)=${t(L, 'b', 1) * rb}`,
      `b(3)=${t(L, 'b', 1) + rb}`,
    ],
    practice: [
      [nextLine(sameQ1!, 'u', 2), nextLine(sameQ1!, 'u', 3)],
      [nextLine(twistQ1!, 'w', 2), nextLine(twistQ1!, 'w', 3)],
    ],
  },
  sa2Q1b: {
    main: [generalLine(L, 'a'), generalLine(L, 'b')],
    wrong: [`a(n)=${t(L, 'a', 1)}${signed(ra)}n`, `b(n)=${t(L, 'b', 1)}${signed(rb)}n`],
    practice: [[generalLine(P('sa2Q1b')[0]!, 'u')], [generalLine(P('sa2Q1b')[1]!, 'w')]],
  },
  sa2Q2a: {
    main: [farLine(L, 'a', 26), farLine(L, 'b', 26)],
    wrong: [`a(26)=${t(L, 'a', 1) + ra * 26}`, `b(26)=${t(L, 'b', 1) + rb * 26}`],
    practice: [[farLine(P('sa2Q2a')[0]!, 'u', 20)], [farLine(P('sa2Q2a')[1]!, 'w', 30)]],
  },
  sa2Q2b: {
    main: [firstRank(`${a0}+${ra}n`, `${b0}+${rb}n`, ra - rb, b0 - a0)],
    // The bound itself, «n ≥ 26»: a known slip of the strict sign, never credited.
    wrong: `${a0}+${ra}n>${b0}+${rb}n⇔n≥${(b0 - a0) / (ra - rb)}`,
    practice: practice2b,
  },
  sa2Q3a: {
    main: [sumLine(L, 'A', 'a'), sumLine(L, 'B', 'b')],
    // The n + 1 terms slip.
    wrong: ['A(n)=(n+1)(a(1)+a(n))/2', 'B(n)=(n+1)(b(1)+b(n))/2'],
    practice: [[sumLine(sameQ3!, 'S', 'u')], [sumLine(twistQ3!, 'T', 'w')]],
  },
  sa2Q3b: {
    main: [sumValue(L, 'A', 'a', 24), sumValue(L, 'B', 'b', 24)],
    wrong: [`A(24)=6×24+794×24`, `B(24)=3×24+947×24`],
    practice: [[sumValue(P('sa2Q3b')[0]!, 'S', 'u', 20)], [sumValue(P('sa2Q3b')[1]!, 'T', 'w', 30)]],
  },
};

describe('the numbers of the paper, by the engine', () => {
  test('the file\'s values are the sequence engine\'s', () => {
    const value = (id: string): number => {
      const out = runEngineCall(
        (raw.values as unknown as Record<string, { fn: string; args: unknown }>)[id]!,
        {} as never,
      );
      if (!out.ok) {
        throw new Error(`${id}: ${JSON.stringify(out)}`);
      }
      return out.value[0] / out.value[1];
    };
    expect([value('n800'), value('n950')]).toEqual([t(L, 'a', 1), t(L, 'b', 1)]);
    expect([value('n12'), value('n6')]).toEqual([ra, rb]);
    expect([value('n788'), value('n944')]).toEqual([a0, b0]);
    expect([value('a2'), value('a3'), value('b2'), value('b3')]).toEqual([
      t(L, 'a', 2),
      t(L, 'a', 3),
      t(L, 'b', 2),
      t(L, 'b', 3),
    ]);
    expect([value('a26'), value('b26'), value('a27'), value('b27')]).toEqual([
      t(L, 'a', 26),
      t(L, 'b', 26),
      t(L, 'a', 27),
      t(L, 'b', 27),
    ]);
    // 2.b: equal at 26, A ahead from 27 on.
    expect(t(L, 'a', 26)).toBe(t(L, 'b', 26));
    expect(t(L, 'a', 25)).toBeLessThan(t(L, 'b', 25));
    expect(t(L, 'a', 27)).toBeGreaterThan(t(L, 'b', 27));
    expect(value('n27')).toBe((b0 - a0) / (ra - rb) + 1);
    expect([value('A24'), value('B24'), value('d24')]).toEqual([
      t(L, 'A', 24),
      t(L, 'B', 24),
      t(L, 'B', 24) - t(L, 'A', 24),
    ]);
    // 3.a: the printed forms 6n² + 794n and 3n² + 947n are the sums.
    for (const n of [1, 2, 10, 24, 60]) {
      expect(t(L, 'A', n)).toBe(6 * n * n + value('n794') * n);
      expect(t(L, 'B', n)).toBe(3 * n * n + value('n947') * n);
    }
  });
});

checkBoards(raw, SOLUTIONS, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

/**
 * The known wrong lines of a step (`knownWrong` of a seq_lines step: 1.b
 * aₙ = 800 + 12n, 3.a with n + 1 terms), each written on its own step as he
 * would: named at once under «mut.<id>», he stays, then the right line.
 */
describe.each(['sa2Q1b', 'sa2Q3a'])('%s: every known wrong line is named', q => {
  test('named on its step, then corrected', () => {
    const steps = methodOf(q).graph.args.steps ?? [];
    const board = openBoard(raw.id, q);
    const { ctx, send, at, state } = board;
    const right = SOLUTIONS[q]!.main;
    let index = 0;
    const named: string[] = [];
    for (const { card } of ctx.tour!.question.steps) {
      const id = `m${q}.${card}`;
      expect(at()).toBe(id);
      if (ctx.frames.get(id)!.frame.type === 'cards') {
        expect(send(pick('k_ok')).reason).toBe('pick_ok');
        continue;
      }
      const key = methodOf(q).plan.cards.find(c => c.id === card)?.key;
      const step = steps.find(s => s.card === key)!;
      for (const slip of step.knownWrong ?? []) {
        const r = send(line(`${step.ref}=${slip.expr}`));
        expect([id, slip.id, r.reason]).toEqual([id, slip.id, expect.stringMatching(/^slip_/)]);
        expect(at()).toBe(id);
        expect(JSON.stringify(state()).includes(`mut.${slip.id}`)).toBe(true);
        named.push(slip.id);
      }
      expect(send(line(right[index++] as string)).reason).toBe('credit');
    }
    expect(named).toEqual(steps.flatMap(s => (s.knownWrong ?? []).map(w => w.id)));
    expect(at()).toBe(`m${q}.recipe`);
  });
});
