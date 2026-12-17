import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/bac2026p-st-ex2.json';
import slips from '../../content/exercises/bac2026p-st-ex2.misconceptions.json';
import help from '../../content/help/bac2026p-st-ex2.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.bac2026p-st-ex2.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  bt6Q1a: {
    main: ['AC=sqrt((-3)^2+0+0)=3'],
    wrong: ['AC=9'],
    practice: [['UV=100'], ['UV=165']],
  },
  bt6Q1b: {
    main: ['(x-3)^2+(y+1)^2+(z-1)^2=9 ⇔ x^2+y^2+z^2-6*x+2*y-2*z+2=0'],
    wrong: ['x^2+y^2+z^2-6*x+2*y-2*z-2=0'],
    practice: [['x^2+y^2+z^2-2*x+4*y-436=0'], ['x^2+y^2+z^2+6*x-4*z-1143=0']],
  },
  bt6Q2a: {
    main: ['AB^2=1+4+4=9'],
    wrong: ['AB^2=3'],
    practice: [['UV^2=12100'], ['UV^2=30625']],
  },
  bt6Q2b: {
    main: ['(x-2)-2*(y-1)+2*(z+1)=0 ⇔ x-2*y+2*z+2=0'],
    wrong: ['x-2*y+2*z-2=0'],
    practice: [['x+2*y-z-28=0'], ['-x+y+3*z+37=0']],
  },
  bt6Q3a: {
    main: ['x^2+y^2+z^2+2*y-2*z-2=0 ⇔ x^2+(y+1)^2+(z-1)^2=4'],
    wrong: ['x^2+(y-1)^2+(z+1)^2=4'],
    practice: [['(x-1)^2+(y+2)^2+z^2=576'], ['(x+3)^2+y^2+(z-2)^2=1369']],
  },
  bt6Q3b: {
    main: ['(0+2+2+2)/sqrt(1+4+4)=2'],
    wrong: ['6'],
    practice: [['25'], ['38']],
  },
  bt6Q3c: {
    main: ['-2/3-2/3-2/3+2=0', 'vec(CH)=(-2/3;4/3;-4/3)'],
    wrong: ['2', 'vec(CH)=(2/3;-4/3;4/3)'],
    practice: [['J(4;26;-1)'], ['J(39;3;-1)']],
  },
  bt6Q4a: {
    main: [
      '(x^2+y^2+z^2-6*x+2*y-2*z+2)-(x^2+y^2+z^2+2*y-2*z-2)=0 ⇔ -6*x+4=0 ⇔ 3*x-2=0',
    ],
    wrong: ['3*x+2=0'],
    practice: [['x-1=0'], ['x-2=0']],
  },
  bt6Q4b: {
    main: ['3*(2/3)-2=0', 'vec(CW)=(2/3;0;0)'],
    wrong: ['1', 'vec(CW)=(-2/3;0;0)'],
    practice: [['vec(UV)=(-27;-5;3)'], ['vec(UV)=(-43;1;2)']],
  },
  bt6Q4c: {
    main: ['CW=sqrt(4/9)=2/3', 'sqrt(4-(2/3)^2)=4*sqrt(2)/3'],
    wrong: ['CW=4/9', 'sqrt(4+4/9)'],
    practice: [['116'], ['126']],
  },
  bt6Q4d: {
    main: ['sqrt(9-(7/3)^2)=4*sqrt(2)/3'],
    wrong: ['sqrt(9-4/9)'],
    practice: [['120'], ['129']],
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

test('copying the given plane is insufficient without a derivation', () => {
  const b = openBoard(raw.id, 'bt6Q2b');
  b.send(pick('k_ok'));
  expect(b.send(line('x-2*y+2*z+2=0')).reason).not.toBe('credit');
  expect(b.send(line('(x-2)-2*(y-1)+2*(z+1)=0 ⇔ x-2*y+2*z+2=0')).reason).toBe(
    'credit',
  );
});
