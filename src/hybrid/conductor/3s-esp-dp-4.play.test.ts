import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/3s-esp-dp-4.json';
import slips from '../../content/exercises/3s-esp-dp-4.misconceptions.json';
import help from '../../content/help/3s-esp-dp-4.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.3s-esp-dp-4.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  dp4Q1a: {
    main: ['AB/2=2/2=1', 'vec(AB).vec(AD)=2*0+0*2+0*0=0'],
    wrong: ['AB/2=2', '1'],
    practice: [['UV=105'], ['UV=170']],
  },
  dp4Q1b1: {
    main: ['B(2;0;0)', 'D(0;2;0)', 'E(0;0;2)'],
    wrong: ['B(1;0;0)', 'D(0;1;0)', 'E(0;0;1)'],
    practice: [['vec(UV)=(-21;-5;3)'], ['vec(UV)=(-37;1;2)']],
  },
  dp4Q1b2: {
    main: ['C(2;2;0)', 'F(2;0;2)', 'G(2;2;2)'],
    wrong: ['C(2;0;2)', 'F(0;2;2)', 'G(1;1;1)'],
    practice: [['vec(UV)=(-22;-5;3)'], ['vec(UV)=(-38;1;2)']],
  },
  dp4Q1b3: {
    main: ['I(1;0;0)', 'J(2;1;0)'],
    wrong: ['I(0;1;0)', 'J(1;1;0)'],
    practice: [['T(26;3;0)'], ['T(34;-1;-1)']],
  },
  dp4Q2a: {
    main: ['vec(IF)=(1;0;2)', 'k=1'],
    wrong: ['vec(IF)=(-1;0;-2)', 'k=-1'],
    practice: [['k=3'], ['k=-2']],
  },
  dp4Q2b: {
    main: ['n.vec(IJ)=2-2+0=0', 'n.vec(IF)=2+0-2=0'],
    wrong: ['1', '1'],
    practice: [['u.v=18'], ['u.v=-73']],
  },
  dp4Q2c: {
    main: ['2*(x-1)-2*y-z=0 ⇔ 2*x-2*y-z-2=0'],
    wrong: ['2*x-2*y-z+2=0'],
    practice: [['x+2*y-z-32=0'], ['-x+y+3*z+41=0']],
  },
  dp4Q3a: {
    main: ['2*0-2*0-0-2=-2'],
    wrong: ['0'],
    practice: [['28+2-(-1)-31=0'], ['41+2-(-1)+6=50']],
  },
  dp4Q3b: {
    main: ['z-2=0', 'x=2+t ; y=t ; z=2'],
    wrong: ['z-1=0', 'x=2-t ; y=t ; z=2'],
    practice: [['x=29+t ; y=1-2t ; z=3t'], ['x=42-t ; y=1 ; z=2t']],
  },
  dp4Q4a: {
    main: ['x=2+2*t ; y=-2*t ; z=-1*t'],
    wrong: ['x=2+2*t ; y=-2*t ; z=t'],
    practice: [['x=30+t ; y=1-2t ; z=3t'], ['x=43-t ; y=1 ; z=2t']],
  },
  dp4Q4b: {
    main: ['t=-2/9', 'K(14/9;4/9;2/9)'],
    wrong: ['t=2/9', 'K(14/9;4/9;-2/9)'],
    practice: [['J(4;31;-1)'], ['J(44;3;-1)']],
  },
  dp4Q4c: {
    main: ['BK=sqrt(36/81)=2/3'],
    wrong: ['BK=4/9'],
    practice: [['UV=160'], ['UV=225']],
  },
  dp4Q5a: {
    main: ['vec(IK).vec(JF)=0-4/9+4/9=0', 'vec(JK).vec(IF)=-4/9+0+4/9=0'],
    wrong: ['1', '1'],
    practice: [['u.v=25'], ['u.v=-87']],
  },
  dp4Q5b: {
    main: ['vec(FK).vec(IJ)=-4/9+4/9+0=0'],
    wrong: ['1'],
    practice: [['u.v=26'], ['u.v=-89']],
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

test('the projected point is reached with a negative parameter and positive length', () => {
  const b = openBoard(raw.id, 'dp4Q4b');
  b.send(pick('k_ok'));
  expect(b.send(line('t=2/9')).reason).not.toBe('credit');
  expect(b.send(line('t=-2/9')).reason).toBe('credit');
  expect(b.send(line('K(14/9;4/9;2/9)')).reason).toBe('credit');
  const c = openBoard(raw.id, 'dp4Q4c');
  c.send(pick('k_ok'));
  expect(c.send(line('BK=4/9')).reason).not.toBe('credit');
  expect(c.send(line('BK=2/3')).reason).toBe('credit');
});
