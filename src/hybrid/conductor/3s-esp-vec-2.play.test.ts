import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/3s-esp-vec-2.json';
import slips from '../../content/exercises/3s-esp-vec-2.misconceptions.json';
import help from '../../content/help/3s-esp-vec-2.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.3s-esp-vec-2.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  ev2Q1a: {
    main: ['vec(AB)=(1;1;-2)', 'vec(AC)=(-1;3;-1)'],
    wrong: ['vec(AB)=(-1;-1;2)', 'vec(AC)=(1;-3;1)'],
    practice: [['vec(UV)=(-16;-5;3)'], ['vec(UV)=(-32;1;2)']],
  },
  ev2Q1b: {
    main: ['k=-1', '3-(-1)*1=4'],
    wrong: ['k=1', '0'],
    practice: [['k=3'], ['k=-2']],
  },
  ev2Q1c: {
    main: ['I(1;2;1/2)', 'G(1;4/3;1)', 'vec(AG)=2/3*vec(AI)=(0;4/3;-1)'],
    wrong: ['I(1;2;1)', 'G(1;2;1)', 'vec(AG)=(0;2;-3/2)'],
    practice: [['T(21;3;1)'], ['T(29;-1;0)']],
  },
  ev2Q2a: {
    main: ['a=0', 'b=0', 'c=0'],
    wrong: ['a=1', 'b=3', 'c=-1'],
    practice: [
      ['a=20', 'b=2'],
      ['a=-33', 'b=3'],
    ],
  },
  ev2Q2b: {
    main: ['a=1', 'b=1', 'c=2'],
    wrong: ['a=3', 'b=-1', 'c=-2'],
    practice: [
      ['a=21', 'b=2'],
      ['a=-34', 'b=3'],
    ],
  },
  ev2Q3a: {
    main: ['b=-1', 'a=2', '-2*2-(-1)=-3'],
    wrong: ['b=1', 'a=4', '-5'],
    practice: [
      ['a=22', 'b=2'],
      ['a=-35', 'b=3'],
    ],
  },
  ev2Q3b: {
    main: ['b=-1', 'a=1', 'm=3'],
    wrong: ['b=1', 'a=-1', 'm=2'],
    practice: [
      ['a=23', 'b=2'],
      ['a=-36', 'b=3'],
    ],
  },
  ev2Q4a: {
    main: ['vec(AB)+vec(AC)=(0;4;-3)'],
    wrong: ['vec(AB)+vec(AC)=(0;4;3)'],
    practice: [['vec(UV)=(-23;-5;3)'], ['vec(UV)=(-39;1;2)']],
  },
  ev2Q4b: {
    main: ['b=1/4', 'a=-3/4', '-2*(-3/4)-1/4=5/4'],
    wrong: ['b=-1/4', 'a=3/4', '-2'],
    practice: [
      ['a=25', 'b=2'],
      ['a=-38', 'b=3'],
    ],
  },
};

// Only supply the unregistered exercise. Keep the runner, judges and help resolver real.
const result = loadChecked(raw, slips);
const tour = TripFileSchema.parse(trips);
const previous = HELP_SOURCES[raw.id];
beforeAll(() => {
  if (previous !== undefined) return;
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

test('the first components do not by themselves establish coplanarity', () => {
  const board = openBoard(raw.id, 'ev2Q3a');
  board.send(pick('k_ok'));
  expect(board.send(line('b=-1')).reason).toBe('credit');
  expect(board.send(line('a=2')).reason).toBe('credit');
  expect(board.at()).toBe('mev2Q3a.c_coords3');
  expect(board.send(line('-5')).reason).not.toBe('credit');
  expect(board.send(line('-2*2-(-1)=-3')).reason).toBe('credit');
});
