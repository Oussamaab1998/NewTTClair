import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/3s-esp-dp-1.json';
import slips from '../../content/exercises/3s-esp-dp-1.misconceptions.json';
import help from '../../content/help/3s-esp-dp-1.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.3s-esp-dp-1.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  dp1Q1a: {
    main: ['x=2+t ; y=-1+2*t ; z=-2*t'],
    wrong: ['x=2+t ; y=-1+2*t ; z=2*t'],
    practice: [['x=19+t ; y=1-2t ; z=3t'], ['x=32-t ; y=1 ; z=2t']],
  },
  dp1Q1b: {
    main: ['t=3', 't=-2', '-2*(-2)=4'],
    wrong: ['t=-3', 't=2', '3'],
    practice: [['t=20'], ['t=-33']],
  },
  dp1Q2a: {
    main: ['2-1+0-1=0', '3+1-2-1=1'],
    wrong: ['2', '0'],
    practice: [['21+2-(-1)-24=0'], ['34+2-(-1)+6=43']],
  },
  dp1Q2b: {
    main: ['1+2-2=1', 't=0'],
    wrong: ['0', 't=1'],
    practice: [['t=22'], ['t=-35']],
  },
  dp1Q3: {
    main: ['(1+t)+(1-t)+2-1=3'],
    wrong: ['0'],
    practice: [['1*(23+t)-1*t=23'], ['2*(36+t)-2*t=72']],
  },
  dp1Q4: {
    main: ['x+y+z-2=0'],
    wrong: ['x+y+z+2=0'],
    practice: [['x+1*y+2*z-24=0'], ['x-1*y+2*z-33=0']],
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

test('a reparametrisation and a nonzero plane multiple receive credit', () => {
  const a = openBoard(raw.id, 'dp1Q1a');
  a.send(pick('k_ok'));
  expect(a.send(line('x=2-k ; y=-1-2*k ; z=2*k')).reason).toBe('credit');
  const b = openBoard(raw.id, 'dp1Q4');
  b.send(pick('k_ok'));
  expect(b.send(line('2*x+2*y+2*z-4=0')).reason).toBe('credit');
});
