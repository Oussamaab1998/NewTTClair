import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/4s-ea-espace-2.json';
import slips from '../../content/exercises/4s-ea-espace-2.misconceptions.json';
import help from '../../content/help/4s-ea-espace-2.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.4s-ea-espace-2.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  es2Q1a: {
    main: ['x = 1 + t ; y = -2 + t ; z = 2t'],
    wrong: 'x=t ; y=t ; z=2t',
    practice: [['x=4+2t ; y=5-t ; z=6+3t'], ['x=-5 ; y=7+2t ; z=8-t']],
  },
  es2Q1b: {
    main: [['3 = 1 + t', 't = 2']],
    wrong: 't = -2',
    practice: [['t=6'], ['t=-4']],
  },
  es2Q2a: {
    main: [
      'n.u = 2*1 + (-1)*1 + 1*2 = 3',
      [
        '2(1 + t) - (-2 + t) + 2t - 1 = 0',
        '3 + 3t = 0',
        't = -1',
        'I(0 ; -3 ; -2)',
      ],
    ],
    wrong: ['n.u=5', 'I(2;-1;2)'],
    practice: [
      ['n.u=1', 'J(6;13;13)'],
      ['n.u=-2', 'J(0;3;10)'],
    ],
  },
  es2Q2b: {
    main: ["n'.u = 1 + 1 - 2 = 0", '1 - 2 - 0 + 4 = 3'],
    wrong: ["n'.u=4", '1-2-0+4=0'],
    practice: [
      ['n.u=0', '2+2*3-7=1'],
      ['n.u=-1', '5+2-7=0'],
    ],
  },
  es2Q2c: {
    main: ['abs(1 - 2 - 0 + 4)/sqrt(1 + 1 + 1) = 3/sqrt(3) = sqrt(3)'],
    wrong: '3',
    practice: [['30/5=6'], ['4/sqrt(3)']],
  },
  es2Q3a: {
    main: ["n.n' = 2 - 1 - 1 = 0"],
    wrong: "n.n'=2",
    practice: [['n.u = 0'], ['n.u = 7']],
  },
  es2Q3b: {
    main: ['2*(-1) - s + 3 + s - 1 = 0', '-1 + s - 3 - s + 4 = 0'],
    wrong: ['2*(-1)-s+3+s-1=1', '-1+s-(3+s)+4=2'],
    practice: [['s+4-s-4=0'], ['2*s-1-2*(s+4)+7=-2']],
  },
  es2Q4a: {
    main: [
      [
        'x^2 + y^2 + z^2 - 2x + 4y - 4 = 0',
        '(x - 1)^2 - 1 + (y + 2)^2 - 4 + z^2 - 4 = 0',
        '(x - 1)^2 + (y + 2)^2 + z^2 = 9',
      ],
    ],
    wrong: '(x-1)^2+(y-2)^2+z^2=9',
    practice: [['(x-4)^2+(y+3)^2+z^2=25'], ['(x+2)^2+y^2+(z-3)^2=36']],
  },
  es2Q4b: {
    main: ['AB^2 = 2^2 + 2^2 + 4^2 = 24'],
    wrong: 'AB^2=8',
    practice: [['AB^2=3^2+2^2+1=14'], ['AB^2=4^2+1+4=21']],
  },
  es2Q4c: {
    main: [
      'r = sqrt(9 - 3) = sqrt(6)',
      [
        '(1 + k) + (-2 + k) - (-k) + 4 = 0',
        '3 + 3k = 0',
        'k = -1',
        'K(0 ; -3 ; 1)',
      ],
    ],
    wrong: ['r=6', 'K(2;-1;-1)'],
    practice: [
      ['sqrt(100-36)=8', 'J(5;7;2)'],
      ['sqrt(36-16)=2*sqrt(5)', 'J(3;4;7)'],
    ],
  },
};

// Only supply the unregistered exercise. Keep the runner, judges and help resolver real.
const result = loadChecked(raw, slips);
const tour = TripFileSchema.parse(trips);
const previous = HELP_SOURCES[raw.id];
beforeAll(() => {
  Object.assign(HELP_SOURCES, { [raw.id]: help });
  jest.spyOn(kit, 'ctxFor').mockImplementation((id, q) => {
    if (id !== raw.id) throw new Error(id);
    if (!result.ok) throw new Error(result.errors.join('\n'));
    return {
      ...questionCtx(
        result.loaded,
        raw as Parameters<typeof questionCtx>[1],
        q,
      ),
      tour: { overview: tour.overview, question: tour.questions[q]! },
    };
  });
});
afterAll(() => {
  jest.restoreAllMocks();
  if (previous === undefined) Reflect.deleteProperty(HELP_SOURCES, raw.id);
  else Object.assign(HELP_SOURCES, { [raw.id]: previous });
});
checkBoards(raw, boards, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

test('a wrong distance of 3 triggers the named error about the missing root', () => {
  const b = openBoard(raw.id, 'es2Q2c');
  b.send(pick('k_ok'));
  expect(b.send(line('3')).reason).toBe('slip_first');
  expect(JSON.stringify(b.state())).toContain('mut.sp_no_root');
  expect(b.at()).toBe('mes2Q2c.c_coords');
});
test('a different parameter and the opposite direction describe the same line', () => {
  const b = openBoard(raw.id, 'es2Q1a');
  b.send(pick('k_ok'));
  expect(b.send(line('x=1-k ; y=-2-k ; z=-2k')).reason).toBe('credit');
});
test('a correct plane identity leaves the other substitution to be checked', () => {
  const b = openBoard(raw.id, 'es2Q3b');
  b.send(pick('k_ok'));
  expect(b.send(line('2*(-1)-s+3+s-1=0')).reason).toBe('credit');
  expect(b.at()).toBe('mes2Q3b.c_coords2');
  expect(b.send(line('-1+s-3-s+4=0')).reason).toBe('credit');
  expect(b.at()).toBe('mes2Q3b.c_conclude');
});
test('the printed sphere equation is support until it is in centre form', () => {
  const b = openBoard(raw.id, 'es2Q4a');
  b.send(pick('k_ok'));
  expect(b.send(line('x^2+y^2+z^2-2x+4y-4=0')).reason).toBe('line_note');
  expect(b.send(line('(x-1)^2+(y+2)^2+z^2=3')).reason).not.toBe('credit');
  expect(b.send(line('(x-1)^2+(y+2)^2+z^2=9')).reason).toBe('credit');
});
