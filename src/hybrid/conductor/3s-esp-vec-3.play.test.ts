import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/3s-esp-vec-3.json';
import slips from '../../content/exercises/3s-esp-vec-3.misconceptions.json';
import help from '../../content/help/3s-esp-vec-3.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.3s-esp-vec-3.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  ev3Q1a: {
    main: [
      '-t*vec(AC)+vec(AB)+t*vec(BC)-((1-t)*vec(AB))=-t*vec(AC)+t*vec(AB)+t*vec(BC)=(0;0;0)',
      '-t*vec(AD)+vec(AB)+t*vec(BD)-((1-t)*vec(AB))=-t*vec(AD)+t*vec(AB)+t*vec(BD)=(0;0;0)',
    ],
    wrong: ['vec(AB)=(0;0;0)', 'vec(AD)=(0;0;0)'],
    practice: [['18*(1-t)+18*t+3=21'], ['31*(1-t)+31*t-2=29']],
  },
  ev3Q1b: {
    main: [
      '-t*vec(AC)+t*vec(AD)-(t*vec(CD))=t*(vec(AD)-vec(AC)-vec(CD))=(0;0;0)',
      '-t*vec(BC)+t*vec(BD)-(t*vec(CD))=t*(vec(BD)-vec(BC)-vec(CD))=(0;0;0)',
    ],
    wrong: ['vec(CD)=(0;0;0)', 'vec(BC)=(0;0;0)'],
    practice: [['19*(1-t)+19*t+3=22'], ['32*(1-t)+32*t-2=30']],
  },
  ev3Q2: {
    main: [
      '-t*vec(AC)+vec(AB)+t*vec(BC)-(-t*vec(AD)+vec(AB)+t*vec(BD))=t*(vec(AD)-vec(AC)+vec(BC)-vec(BD))=(0;0;0)',
    ],
    wrong: ['vec(AB)=(0;0;0)'],
    practice: [['20*(1-t)+20*t+3=23'], ['33*(1-t)+33*t-2=31']],
  },
  ev3Q3: {
    main: [
      '(1-t)*vec(AB)/(1-t)-(vec(AB))=((1-t)/(1-t)-1)*vec(AB)=(0;0;0)',
      't*vec(CD)/t-(vec(CD))=(t/t-1)*vec(CD)=(0;0;0)',
    ],
    wrong: ['vec(AB)=(0;0;0)', 'vec(CD)=(0;0;0)'],
    practice: [['21*(1-t)+21*t+3=24'], ['34*(1-t)+34*t-2=32']],
  },
  ev3Q4a: {
    main: ['A(0;0;0)'],
    wrong: ['A(1;1;1)'],
    practice: [['vec(UV)=(-21;-5;3)'], ['vec(UV)=(-37;1;2)']],
  },
  ev3Q4b1: {
    main: ['B(1;0;0)', 'C(0;1;0)', 'D(0;0;1)'],
    wrong: ['B(0;1;0)', 'C(0;0;1)', 'D(1;0;0)'],
    practice: [['vec(UV)=(-22;-5;3)'], ['vec(UV)=(-38;1;2)']],
  },
  ev3Q4b2: {
    main: [
      't*vec(AC)-((0;t;0))=t*(0;1;0)-((0;t;0))=(0;0;0)',
      'vec(AB)+t*vec(BC)-((1-t;t;0))=(1;0;0)+t*(-1;1;0)-((1-t;t;0))=(0;0;0)',
    ],
    wrong: ['vec(AB)=(0;0;0)', 'vec(AB)=(0;0;0)'],
    practice: [['24*(1-t)+24*t+3=27'], ['37*(1-t)+37*t-2=35']],
  },
  ev3Q4b3: {
    main: [
      'vec(AB)+t*vec(BD)-((1-t;0;t))=(1;0;0)+t*(-1;0;1)-((1-t;0;t))=(0;0;0)',
      't*vec(AD)-((0;0;t))=t*(0;0;1)-((0;0;t))=(0;0;0)',
    ],
    wrong: ['vec(AB)=(0;0;0)', 'vec(AB)=(0;0;0)'],
    practice: [['25*(1-t)+25*t+3=28'], ['38*(1-t)+38*t-2=36']],
  },
  ev3Q5a: {
    main: [
      'I(1/2;0;0)',
      'J(0;1/2;1/2)',
      '(t*vec(AC)+vec(AB)+t*vec(BD))/2-(((1-t)/2;t/2;t/2))=((0;t;0)+(1-t;0;t))/2-(((1-t)/2;t/2;t/2))=(0;0;0)',
    ],
    wrong: ['I(1;0;0)', 'J(0;1;1)', 'vec(AB)=(0;0;0)'],
    practice: [['T(28;3;0)'], ['T(36;-1;-1)']],
  },
  ev3Q5b: {
    main: [
      '((1-t)/2;t/2;t/2)-vec(AI)-(t*vec(IJ))=(-t/2;t/2;t/2)-t*vec(IJ)=(0;0;0)',
    ],
    wrong: ['vec(IJ)=(0;0;0)'],
    practice: [['27*(1-t)+27*t+3=30'], ['40*(1-t)+40*t-2=38']],
  },
  ev3Q6a: {
    main: ['G(1/3;1/3;1/3)'],
    wrong: ['G(1/2;1/2;1/2)'],
    practice: [['T(30;3;1)'], ['T(38;-1;0)']],
  },
  ev3Q6b: {
    main: [
      'a*(1-t)*vec(AB)+b*t*vec(CD)-((a*(1-t);-b*t;b*t))=a*(1-t;0;0)+b*(0;-t;t)-(a*(1-t);-b*t;b*t)=(0;0;0)',
    ],
    wrong: ['vec(AB)=(0;0;0)'],
    practice: [
      ['a=29', 'b=2'],
      ['a=-42', 'b=3'],
    ],
  },
  ev3Q6c1: {
    main: ['t=2/3', 'b=1/2', 'a=1'],
    wrong: ['t=1/3', 'b=2', 'a=3'],
    practice: [
      ['a=30', 'b=2'],
      ['a=-43', 'b=3'],
    ],
  },
  ev3Q6c2: {
    main: ['N(1/3;2/3;0)', 'P(1/3;0;2/3)', '(vec(AN)+vec(AP))/2=(1/3;1/3;1/3)'],
    wrong: ['N(2/3;1/3;0)', 'P(2/3;0;1/3)', '(1/2;1/2;1/2)'],
    practice: [['T(33;3;0)'], ['T(41;-1;-1)']],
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

test('neither a bare zero nor a construction valid only at the displayed ratio proves the identity', () => {
  const b = openBoard(raw.id, 'ev3Q1a');
  b.send(pick('k_ok'));
  expect(b.send(line('(0;0;0)')).reason).not.toBe('credit');
  expect(
    b.send(
      line(
        '-t*vec(AC)+vec(AB)+t*vec(BC)-(3/5)*vec(AB)=(2/5-t)*vec(AB)=(0;0;0)',
      ),
    ).reason,
  ).not.toBe('credit');
  expect(b.at()).toBe('mev3Q1a.c_coords');
});
test('the solutions for the coefficients follow the compatibility condition', () => {
  const b = openBoard(raw.id, 'ev3Q6c1');
  b.send(pick('k_ok'));
  for (const l of ['t=2/3', 'b=1/2', 'a=1'])
    expect(b.send(line(l)).reason).toBe('credit');
});
