import { loadChecked } from '../../app/exercises';
import raw from '../../content/exercises/bac2022p-st-ex1.json';
import slips from '../../content/exercises/bac2022p-st-ex1.misconceptions.json';
import help from '../../content/help/bac2022p-st-ex1.json';
import { HELP_SOURCES } from '../../content/help/help';
import trips from '../../content/trips.bac2022p-st-ex1.json';
import { TripFileSchema } from '../tour/schema';
import { questionCtx } from './conductor';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import * as kit from './playKit';
import { line, pick } from './playKit';

const boards: Record<string, WorkedBoard> = {
  bt2Q1a: {
    main: ['vec(AB)^^vec(AC)=(-2;-2;-2)=-2*n'],
    wrong: ['vec(AB)^^vec(AC)=2*n'],
    practice: [['u^^v=(1;-39;-59)'], ['u^^v=(5;-30;100)']],
  },
  bt2Q1b: {
    main: ['(x+1)+(y+1)+(z+1)=0 ⇔ x+y+z+3=0'],
    wrong: ['x+y+z-3=0'],
    practice: [['x+2*y-z-25=0'], ['-x+y+3*z+34=0']],
  },
  bt2Q1c: {
    main: ['vec(HE)=(2;2;2)=2*n', '-1-2+0+3=0'],
    wrong: ['vec(HE)=-2*n', '-6'],
    practice: [['J(4;21;-1)'], ['J(34;3;-1)']],
  },
  bt2Q1d: {
    main: ['sqrt(12)/2=sqrt(3)', 'sqrt(3)*2*sqrt(3)/3=2'],
    wrong: ['2*sqrt(3)', '6'],
    practice: [['44'], ['210']],
  },
  bt2Q2a: {
    main: ['x^2+y^2+z^2-2*x-4*z-9=0 ⇔ (x-1)^2+y^2+(z-2)^2=14'],
    wrong: ['(x+1)^2+y^2+(z-2)^2=14'],
    practice: [['(x-1)^2+(y+2)^2+z^2=529'], ['(x+3)^2+y^2+(z-2)^2=1296']],
  },
  bt2Q2b: {
    main: ['sqrt(14-(2*sqrt(3))^2)=sqrt(2)'],
    wrong: ['sqrt(26)'],
    practice: [['96'], ['111']],
  },
  bt2Q2c: {
    main: ['HA^2=0+1+1=2', 'HB^2=1+1+0=2'],
    wrong: ['HA^2=4', 'HB^2=1'],
    practice: [['UV^2=15625'], ['UV^2=36100']],
  },
  bt2Q3a: {
    main: ['-1+5-1-3=0', '-2+5+0-3=0'],
    wrong: ['1', '1'],
    practice: [['26+2-(-1)-29=0'], ['39+2-(-1)+6=48']],
  },
  bt2Q3b: {
    main: ['1-5*0+2-3=0'],
    wrong: ['1'],
    practice: [['27+2-(-1)-30=0'], ['40+2-(-1)+6=49']],
  },
  bt2Q3c: {
    main: ['sqrt(14-0^2)=sqrt(14)'],
    wrong: ['14'],
    practice: [['112'], ['123']],
  },
  bt2Q3d: {
    main: ['EA^2=4+1+9=14', 'EB^2=9+1+4=14'],
    wrong: ['EA^2=12', 'EB^2=10'],
    practice: [['UV^2=21025'], ['UV^2=44100']],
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

test('checking A alone does not establish that both points belong to Q', () => {
  const b = openBoard(raw.id, 'bt2Q3a');
  b.send(pick('k_ok'));
  expect(b.send(line('-1+5-1-3=0')).reason).toBe('credit');
  expect(b.at()).toBe('mbt2Q3a.c_coords2');
  expect(b.send(line('-2+5+0-3=0')).reason).toBe('credit');
  expect(b.at()).toBe('mbt2Q3a.c_conclude');
});
