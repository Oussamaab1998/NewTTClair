import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/4s-ea-espace-1.json';
import slips from '../../content/exercises/4s-ea-espace-1.misconceptions.json';
import help from '../../content/help/4s-ea-espace-1.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.4s-ea-espace-1.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  es1Q1a: {
    main: [
      'vec(AB).vec(AC)=3*0+(-2)*2+0*(-1)=-4',
      '-4/(sqrt(13)*sqrt(5))=-4/sqrt(65)',
    ],
    wrong: ['vec(AB).vec(AC)=4', '4/sqrt(65)'],
    practice: [['-18/sqrt(325)'], ['31/sqrt(962)']],
  },
  es1Q1b: {
    main: ['vec(AB)^^vec(AC)=(2;3;6)'],
    wrong: ['vec(AB)^^vec(AC)=(-2;-3;-6)'],
    practice: [['vec(UV)^^vec(UW)=(1;-39;-59)'], ['vec(UV)^^vec(UW)=(0;0;0)']],
  },
  es1Q1c: {
    main: ['sqrt(2^2+3^2+6^2)=7', '7/2'],
    wrong: ['49', '7'],
    practice: [['40'], ['99']],
  },
  es1Q2a: {
    main: [
      'vec(AD).vec(AB)=2*3+3*(-2)+6*0=0',
      'vec(AD).vec(AC)=2*0+3*2+6*(-1)=0',
    ],
    wrong: ['vec(AD).vec(AB)=12', 'vec(AD).vec(AC)=12'],
    practice: [['u.v=13'], ['u.v=-63']],
  },
  es1Q2b: {
    main: ['vec(AD)=vec(AB)^^vec(AC)=(2;3;6)'],
    wrong: ['vec(AD)=(-2;-3;-6)'],
    practice: [['vec(UV)=(-21;-5;3)'], ['vec(UV)=(-37;1;2)']],
  },
  es1Q2c: {
    main: ['AD=sqrt(4+9+36)=7', '(7/2)*7/3=49/6'],
    wrong: ['AD=49', '49/2'],
    practice: [['46'], ['216']],
  },
  es1Q3a: {
    main: ['vec(AB)^^vec(AD)=(-12;-18;13)', 'sqrt(637)/2=7*sqrt(13)/2'],
    wrong: ['vec(AB)^^vec(AD)=(12;18;-13)', '7*sqrt(13)'],
    practice: [['48'], ['111']],
  },
  es1Q3b: {
    main: ['AB=sqrt(9+4)=sqrt(13)', 'AB*AD/2=7*sqrt(13)/2'],
    wrong: ['AB=13', '7*sqrt(13)'],
    practice: [['50'], ['114']],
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

test('a reversed cross product is rejected even though it gives the same area', () => {
  const b = openBoard(raw.id, 'es1Q1b');
  b.send(pick('k_ok'));
  expect(b.send(line('vec(AB)^^vec(AC)=(-2;-3;-6)')).reason).not.toBe('credit');
  expect(b.send(line('vec(AB)^^vec(AC)=(2;3;6)')).reason).toBe('credit');
});
