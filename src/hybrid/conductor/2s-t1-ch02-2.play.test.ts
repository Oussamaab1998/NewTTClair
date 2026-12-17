import raw from '../../content/exercises/2s-t1-ch02-2.json';
import { encodeTable, signTableOf, tableAnswer } from '../../engine/signTable';
import { roadView } from '../tour/tour';
import { namedSlipsOn, openBoard } from './board.testHelper';
import { dontKnow, line, next, order, pick } from './playKit';

const board = (q: string) => openBoard(raw.id, q);

function table(expr: string) {
  return encodeTable(tableAnswer(signTableOf({ factors: [{ expr }] })));
}
type Solution = {
  main: string[];
  wrong: string;
  practice: [string[], string[]];
};
const solutions: Record<string, Solution> = {
  en2A1a1: {
    main: ['7.5*30=225'],
    wrong: '7.5+30=37.5',
    practice: [['12*8=96'], ['6*11+13=79']],
  },
  en2A1a2: {
    main: ['6*30+54=180+54=234'],
    wrong: '6*30=180',
    practice: [['8*15+10=130'], ['12*11-17=115']],
  },
  en2A1a3: {
    main: ['7.5*60=450'],
    wrong: '225',
    practice: [['9*24=216'], ['6.5*18-7=110']],
  },
  en2A1a4: {
    main: ['6*60+54=414'],
    wrong: '360',
    practice: [['8*22+19=195'], ['9*32-14=274']],
  },
  en2A1b: { main: ['L>36'], wrong: 'L>=36', practice: [['L>12'], ['L<8']] },
  en2B1a: { main: ['x<30'], wrong: 'x<=30', practice: [['x<23'], ['x>17']] },
  en2B1b: {
    main: ['x*(60-2*x)=60*x-2*x^2=-2*x^2+60*x'],
    wrong: '60*x-2*x',
    practice: [['-3*x^2+42*x'], ['-x^2+17*x+60']],
  },
  en2B2a: {
    main: ['-2*(x-15)^2+450'],
    wrong: '-2*(x-15)^2+225',
    practice: [['-4*(x-6)^2+144'], ['3*(x+4)^2-43']],
  },
  en2B2b: {
    main: ['-2*(x-15)^2+450<=450'],
    wrong: '-2*(x-15)^2+450<450',
    practice: [['81-(x-9)^2<=81'], ['3*(x+4)^2+19>=19']],
  },
  en2B3a: {
    main: ["Δ'=(-15)^2-176=49", 'S={8;22}'],
    wrong: "Δ'=45",
    practice: [
      ["Δ'=16", 'S={6;14}'],
      ["Δ'=36", 'S={-10;2}'],
    ],
  },
  en2B3b1: {
    main: [table('x^2-30*x+180'), 'S=[15-3*sqrt(5);15+3*sqrt(5)]'],
    wrong: 'tableau x: 8;22 | p: + 0 - 0 +',
    practice: [
      [table('x^2-16*x+55'), 'S=[5;11]'],
      [table('-x^2+6*x+16'), 'S=]-∞;-2]∪[8;+∞['],
    ],
  },
  en2B3b2: {
    main: [
      '15-3*2.237=8.289<15-3*sqrt(5)<8.292=15-3*2.236',
      '15+3*2.236=21.708<15+3*sqrt(5)<21.711=15+3*2.237',
    ],
    wrong: '8.292<15-3*sqrt(5)<8.289',
    practice: [
      ['6-1.733=4.267<6-sqrt(3)<4.268', '6+1.732=7.732<6+sqrt(3)<7.733'],
      [
        '9-2*2.646=3.708<9-2*sqrt(7)<3.710',
        '9+2*2.645=14.290<9+2*sqrt(7)<14.292',
      ],
    ],
  },
  en2B4a: {
    main: ['x^2+3600-240*x+4*x^2=5*x^2-240*x+3600'],
    wrong: '5*x^2+3600',
    practice: [['2*x^2-32*x+256'], ['10*x^2+78*x+169']],
  },
  en2B4b: { main: ['x=18'], wrong: 'x=30', practice: [['x=4'], ['x=8']] },
  en2B4c1: {
    main: ['5*(x^2-48*x+576)+720=5*x^2-240*x+3600'],
    wrong: '5*x^2+3600',
    practice: [['2*x^2-12*x+26'], ['-4*x^2-40*x-91']],
  },
  en2B4c2: {
    main: ['5*(x-24)^2+720>=720'],
    wrong: '5*(x-24)^2+720>720',
    practice: [['3*(x-8)^2+13>=13'], ['29-4*(x+3)^2<=29']],
  },
  en2B4c3: {
    main: ['sqrt(720)=12*sqrt(5)'],
    wrong: '720',
    practice: [['10*sqrt(2)'], ['6*sqrt(3)']],
  },
};
test('all paper items have a tested route in paper order', () => {
  expect(raw.paper.parts.flatMap(p => p.questions.map(q => q.id))).toEqual(
    Object.keys(solutions),
  );
  expect(raw.parts.map(p => p.id)).toEqual(Object.keys(solutions));
});
describe.each(Object.entries(solutions))('%s', (q, solution) => {
  test('completes all cards, calculations, recipe and two independent practices', () => {
    const { ctx, send, at, state } = board(q);
    let index = 0;
    for (const step of ctx.tour!.question.steps) {
      expect(at()).toBe('m' + q + '.' + step.card);
      const frame = ctx.frames.get(at()!)!.frame;
      if (frame.type === 'cards') {
        expect(send(pick('k_ok')).reason).toBe('pick_ok');
      } else {
        expect(frame.type).toBe('lines');
        expect(send(line(solution.main[index++]!)).reason).toBe('credit');
      }
    }
    expect(index).toBe(solution.main.length);
    expect(roadView(ctx, state()).steps.every(s => s.status === 'done')).toBe(
      true,
    );
    expect(send(order(ctx.pack.recipe!.clean)).reason).toBe('recipe');
    for (const lines of solution.practice) {
      for (const l of lines) expect(send(line(l)).reason).toBe('similar_line');
      const review = send(next);
      expect(review.reason).toBe('similar_review');
      const verdicts = review.reply.flatMap(p =>
        p.kind === 'note' && p.note.kind === 'review' ? [p.note.outcome] : [],
      );
      expect(verdicts).toEqual(lines.map(() => 'credit'));
    }
    expect(state().done).toBe(true);
  });
  test('each distractor leaves its step open until the student corrects it', () => {
    const { ctx, send, at } = board(q);
    let index = 0;
    for (const step of ctx.tour!.question.steps) {
      const id = 'm' + q + '.' + step.card;
      if (ctx.frames.get(id)!.frame.type === 'cards') {
        expect(send(pick('k_bad1')).reason).toBe('pick_wrong');
        expect(at()).toBe(id);
        expect(send(pick('k_bad2')).reason).toBe('pick_again');
        expect(at()).toBe(id);
        expect(send(pick('k_ok')).reason).toBe('pick_ok');
      } else {
        expect(send(line(solution.main[index++]!)).reason).toBe('credit');
      }
    }
    expect(index).toBe(solution.main.length);
  });
  test('each known mistake is named: a card with its own feedback, a line under its id', () => {
    namedSlipsOn(raw, q, solution.main);
  });
  test('help and a wrong calculation keep the first line available', () => {
    const { ctx, send, at } = board(q);
    if (ctx.frames.get(at()!)!.frame.type === 'cards') send(pick('k_ok'));
    const frame = at();
    expect(ctx.frames.get(frame!)!.frame.type).toBe('lines');
    for (let k = 0; k < 3; k++) expect(send(dontKnow).reason).toBe('ladder');
    expect(at()).toBe(frame);
    expect(send(line(solution.wrong)).reason).not.toBe('credit');
    expect(at()).toBe(frame);
  });
});
test('the exact closed interval cannot be replaced by rounded decimal ends', () => {
  const b = board('en2B3b1');
  b.send(pick('k_ok'));
  b.send(line(table('x^2-30*x+180')));
  for (const set of ['S=[8.29;21.71]', 'S=]15-3*sqrt(5);15+3*sqrt(5)[']) {
    expect(b.send(line(set)).reason).not.toBe('credit');
    expect(b.at()).toBe('men2B3b1.c_solve');
  }
});

test('a root that collapses the enclosure cannot be kept, even alongside the valid root', () => {
  const b = board('en2B4b');
  b.send(pick('k_ok'));
  expect(b.send(line('x=18')).reason).toBe('credit');
  expect(b.send(pick('k_bad1')).reason).toBe('pick_wrong');
  expect(b.at()).toBe('men2B4b.c_conclude');
  expect(b.send(pick('k_bad2')).reason).toBe('pick_again');
  expect(b.at()).toBe('men2B4b.c_conclude');
  expect(b.send(pick('k_ok')).reason).toBe('pick_ok');
});
test('the supplied precision cannot justify a tighter, false lower bound', () => {
  const b = board('en2B3b2');
  b.send(pick('k_ok'));
  expect(b.send(line('8.292<15-3*sqrt(5)<8.293')).reason).not.toBe('credit');
  expect(b.at()).toBe('men2B3b2.c_compare');
});
