import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/3s-esp-dp-3.json';
import slips from '../../content/exercises/3s-esp-dp-3.misconceptions.json';
import help from '../../content/help/3s-esp-dp-3.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.3s-esp-dp-3.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  dp3Q1: {
    main: ['(1+m)+(1-m)=2'],
    wrong: ['0'],
    practice: [['20*(1-t)+20*t+3=23'], ['33*(1-t)+33*t-2=31']],
  },
  dp3Q2a: {
    main: ['(2-a)-a-(2-2*a)=0', 'x=α ; y=2-α ; z=2-2*α'],
    wrong: ['2', 'x=α ; y=2-α ; z=2+2*α'],
    practice: [['x=21+t ; y=1-2t ; z=3t'], ['x=34-t ; y=1 ; z=2t']],
  },
  dp3Q2b: {
    main: ['(1+m)*a+(1-m)*(2-a)+m*(2-2*a)-2=0'],
    wrong: ['2'],
    practice: [['1*(22+t)-1*t=22'], ['2*(35+t)-2*t=70']],
  },
  dp3Q2c: {
    main: ['(1+m)*0+(1-m)*0+m*0-2=-2'],
    wrong: ['0'],
    practice: [['23+2-(-1)-26=0'], ['36+2-(-1)+6=45']],
  },
  dp3Q3a: {
    main: ['b=1/2', 'a=3/2', '2-2*(3/2)-(1+1/2)=-5/2'],
    wrong: ['b=-1/2', 'a=1/2', '0'],
    practice: [
      ['a=24', 'b=2'],
      ['a=-37', 'b=3'],
    ],
  },
  dp3Q3b1: {
    main: ['0-2=-2', '(m+2)*((1-2*m)/(m+2))+2*m-1=0'],
    wrong: ['2', '1'],
    practice: [['t=25'], ['t=-38']],
  },
  dp3Q3b2: {
    main: ['(-2+2)*b+2*(-2)-1=-5'],
    wrong: ['0'],
    practice: [['26*(1-t)+26*t+3=29'], ['39*(1-t)+39*t-2=37']],
  },
  dp3Q4a: {
    main: ['2-1=1'],
    wrong: ['0'],
    practice: [['t=27'], ['t=-40']],
  },
  dp3Q4b: {
    main: ['m=1/4', '5*x+3*y+z-8=0'],
    wrong: ['m=-1/4', '5*x+3*y+z-2=0'],
    practice: [['x+1*y+2*z-28=0'], ['x-1*y+2*z-37=0']],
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

test('the exceptional branch keeps the constant even when the coefficient vanishes', () => {
  const b = openBoard(raw.id, 'dp3Q3b2');
  b.send(pick('k_ok'));
  expect(b.send(line('0')).reason).not.toBe('credit');
  expect(b.send(line('(-2+2)*b+2*(-2)-1=-5')).reason).toBe('credit');
});
test('a shifted parameter gives the same common line', () => {
  const b = openBoard(raw.id, 'dp3Q2a');
  b.send(pick('k_ok'));
  expect(b.send(line('(2-a)-a-(2-2*a)=0')).reason).toBe('credit');
  expect(b.send(line('x=1+t ; y=1-t ; z=-2*t')).reason).toBe('credit');
});
