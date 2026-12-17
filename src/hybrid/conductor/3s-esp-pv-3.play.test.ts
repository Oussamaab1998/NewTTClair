import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/3s-esp-pv-3.json';
import slips from '../../content/exercises/3s-esp-pv-3.misconceptions.json';
import help from '../../content/help/3s-esp-pv-3.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.3s-esp-pv-3.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  pv3Q1a: {
    main: ['vec(AB)^^vec(AC)=(-3;-2;1)'],
    wrong: ['vec(AB)^^vec(AC)=(3;2;-1)'],
    practice: [['u^^v=(1;-43;-65)'], ['u^^v=(5;-32;106)']],
  },
  pv3Q1b: {
    main: ['sqrt(9+4+1)/2=sqrt(14)/2'],
    wrong: ['sqrt(14)'],
    practice: [['44'], ['105']],
  },
  pv3Q2a: {
    main: ['n.vec(AB)=-3+2+1=0', 'n.vec(AC)=3-4+1=0'],
    wrong: ['n.vec(AB)=-4', 'n.vec(AC)=8'],
    practice: [['u.v=15'], ['u.v=-67']],
  },
  pv3Q2b: {
    main: ['-3*(x-1)-2*(y-1)+z=0 ⇔ 3*x+2*y-z-5=0'],
    wrong: ['3*x+2*y-z+5=0'],
    practice: [['x+2*y-z-29=0'], ['-x+y+3*z+38=0']],
  },
  pv3Q3a: {
    main: ['3*2+2*3-(-1)-5=8'],
    wrong: ['6'],
    practice: [['25+2-(-1)-28=0'], ['38+2-(-1)+6=47']],
  },
  pv3Q3b: {
    main: ['K(2/7;13/7;-3/7)', 'EK=sqrt(144+64+16)/7=4*sqrt(14)/7'],
    wrong: ['K(2/7;13/7;3/7)', 'EK=8'],
    practice: [['J(4;26;-1)'], ['J(39;3;-1)']],
  },
  pv3Q3c: {
    main: ['sqrt(14)/2*4*sqrt(14)/7/3=4/3'],
    wrong: ['4'],
    practice: [['54'], ['240']],
  },
  pv3Q4a: {
    main: ['vec(AB).w=1-2+1=0'],
    wrong: ['vec(AB).w=4'],
    practice: [['u.v=20'], ['u.v=-77']],
  },
  pv3Q4b: {
    main: ['vec(AB)^^vec(AM0)=(1;2;1)=w'],
    wrong: ['vec(AB)^^vec(AM0)=-w'],
    practice: [['u^^v=(1;-59;-89)'], ['u^^v=(5;-40;130)']],
  },
  pv3Q4c: {
    main: ['x=1+t ; y=2-1*t ; z=-2+t'],
    wrong: ['x=1+t ; y=2+t ; z=-2+t'],
    practice: [['x=30+t ; y=1-2t ; z=3t'], ['x=43-t ; y=1 ; z=2t']],
  },
  pv3Q4d: {
    main: ['3*(1+t)+2*(2-t)-(-2+t)-5=4'],
    wrong: ['0'],
    practice: [['1*(31+t)-1*t=31'], ['2*(44+t)-2*t=88']],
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

test('the opposite direction with a different parameter describes the same locus', () => {
  const b = openBoard(raw.id, 'pv3Q4c');
  b.send(pick('k_ok'));
  expect(b.send(line('x=1-k ; y=2+k ; z=-2-k')).reason).toBe('credit');
});
