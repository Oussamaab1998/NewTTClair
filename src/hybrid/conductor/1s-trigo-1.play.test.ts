/**
 * 1s-trigo-1 «Cosinus, sinus, tangente et relations métriques» on the board,
 * every question with no AI (docs/NEW_EXERCISE.md, stage 4): the right cards
 * and lines to the recipe, the recipe and both similar questions; «ما نعرفش»
 * three times, the wrong cards (each named mistake with its own words) and a
 * wrong line on the way.
 *
 * The pack F2 pilot (docs/content/PACK_E2F2_PLAN.md): every line is judged on
 * the figure by engine.geoClaims (cos, sin and tan in degrees, F2.1). Every
 * number written here is measured on the exercise's own figures (the paper's
 * and each similar question's) by the same engine: lengths, ratios, angles,
 * the area of BDC; the exact forms (3√3, 6√3, 54 − 27√3/2…) are checked
 * against the engine's value, never trusted.
 */
import raw from '../../content/exercises/1s-trigo-1.json';
import { figureOf, readGeoSide, sideValues, type PointDef } from '../../engine/geoClaims';
import { checkBoards, openBoard, type WorkedBoard } from './board.testHelper';
import { line, pick } from './playKit';

interface GeoStep {
  ref?: string;
  claim?: string;
  knownWrong?: { expr?: string; claim?: string; id: string }[];
}
interface GeoArgs {
  figure: PointDef[];
  values?: GeoStep[];
  claims?: GeoStep[];
  ref?: string;
  knownWrong?: { expr: string; id: string }[];
}
interface Method {
  kind: string;
  graph: { template: string; args: GeoArgs };
  similar?: { graph: { args: GeoArgs } }[];
  plan: { cards: { id: string; key: string }[] };
  picks?: { id: string; cards: { id: string; truth: string; text: { math?: string } }[] }[];
}

const methodOf = (q: string): Method =>
  raw.parts
    .find(p => p.id === q)!
    .groups.flatMap(g => g.steps as unknown as Method[])
    .find(s => s.kind === 'method')!;

/** A figure's measure, by the engine (its first position: the drawn one). */
function measure(points: PointDef[], expr: string): number {
  const fig = figureOf(points);
  const side = readGeoSide(expr, fig);
  if (!side) {
    throw new Error(`the engine cannot read ${expr}`);
  }
  const v = sideValues(fig, side)[0]!;
  if (!Number.isFinite(v)) {
    throw new Error(`${expr} has no value on this figure`);
  }
  return v;
}

/** A measured decimal as he writes it (a comma, at most 4 places, no float noise). */
const dec = (v: number): string => `${Number(v.toFixed(4))}`.replace('.', ',');
/** Rounded to 0,01 with its zeros (5,20), as the approx cards want it. */
const dec2 = (v: number): string => v.toFixed(2).replace('.', ',');
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
/** a/b of two whole measures, reduced. */
function frac(a: number, b: number): string {
  const [x, y] = [Math.round(a), Math.round(b)];
  expect([a, b]).toEqual([x, y]);
  const g = gcd(x, y);
  return y / g === 1 ? `${x / g}` : `${x / g}/${y / g}`;
}

const PAPER = methodOf('tg1Q1a').graph.args.figure; // A, B, C, H
const PAPER5 = methodOf('tg1Q5a').graph.args.figure; // … and D on [AC], ang(ABD) = 30°
const simFig = (q: string, i: number): PointDef[] => methodOf(q).similar![i]!.graph.args.figure;
const SB = simFig('tg1Q1b', 0); // E, F, G, K: EF = 20, EG = 15
const SF = simFig('tg1Q3a', 0); // EF = 15, EG = 8
const S7 = simFig('tg1Q3b', 1); // EF = 24, EG = 7
const S60 = simFig('tg1Q5a', 0); // EF = 6, ang(EFP) = 60°
const S45 = simFig('tg1Q5a', 1); // EF = 5, ang(EFP) = 45°

const m = (expr: string) => measure(PAPER, expr);
const [AB, BH, BC, AC, HC, AH] = ['AB', 'BH', 'BC', 'AC', 'HC', 'AH'].map(m) as [
  number,
  number,
  number,
  number,
  number,
  number,
];
const [cosB, sinB] = [m('cos(ang(ABC))'), m('sin(ang(ABC))')];
const [angB, angC] = [m('ang(ABC)'), m('ang(ACB)')];
const m5 = (expr: string) => measure(PAPER5, expr);
const [angABD, AD, BD, areaBDC, angDBC] = ['ang(ABD)', 'AD', 'BD', 'aire(BDC)', 'ang(DBC)'].map(m5) as [
  number,
  number,
  number,
  number,
  number,
];

const s = (fig: PointDef[]) => (expr: string) => measure(fig, expr);
const [sb, sf, s7, s60, s45] = [SB, SF, S7, S60, S45].map(s) as [
  (e: string) => number,
  (e: string) => number,
  (e: string) => number,
  (e: string) => number,
  (e: string) => number,
];

/** The relations of 1.b to 2.b, on a figure E, F, G (right in E) with its height foot K. */
const hypLine = (f: (e: string) => number) =>
  `FG=EF^2/FK=${dec(f('EF') ** 2)}/${dec(f('FK'))}=${dec(f('FG'))}`;
const legLine = (f: (e: string) => number) =>
  `EG=sqrt(FG^2-EF^2)=sqrt(${dec(f('FG') ** 2)}-${dec(f('EF') ** 2)})=${dec(f('EG'))}`;

const SOLUTIONS: Record<string, WorkedBoard> = {
  tg1Q1a: {
    main: ['cos(ang(ABC))=BH/AB', 'cos(ang(ABC))=AB/BC'],
    // tan B and sin B: never credited as cos B.
    wrong: ['cos(ang(ABC))=AH/BH', 'cos(ang(ABC))=AC/BC'],
    practice: [
      ['cos(ang(EFG))=FK/EF', 'cos(ang(EFG))=EF/FG'],
      ['sin(ang(EFG))=EK/EF', 'sin(ang(EFG))=EG/FG'],
    ],
  },
  tg1Q1b: {
    main: [
      `BC=AB^2/BH=${dec(AB ** 2)}/${dec(BH)}=${dec(BC)}`,
      `AC=sqrt(BC^2-AB^2)=sqrt(${dec(BC ** 2)}-${dec(AB ** 2)})=sqrt(${dec(AC ** 2)})=${dec(AC)}`,
    ],
    wrong: [`BC=${dec(AB + BH)}`, `AC=${dec(BC + AB)}`],
    practice: [
      [hypLine(sb), legLine(sb)],
      [`EF=sqrt(FK*FG)=sqrt(${dec(sb('FK'))}*${dec(sb('FG'))})=${dec(sb('EF'))}`],
    ],
  },
  tg1Q2a: {
    main: [`HC=BC-BH=${dec(BC)}-${dec(BH)}=${dec(HC)}`, `AH=AB*AC/BC=${dec(AB * AC)}/${dec(BC)}=${dec(AH)}`],
    wrong: [`HC=${dec(BC)}`, `AH=${dec(AB)}`],
    practice: [
      [
        `KG=FG-FK=${dec(sb('FG'))}-${dec(sb('FK'))}=${dec(sb('KG'))}`,
        `EK=EF*EG/FG=${dec(sb('EF') * sb('EG'))}/${dec(sb('FG'))}=${dec(sb('EK'))}`,
      ],
      [`GK=FG-FK=${dec(sb('FG'))}-${dec(sb('FK'))}=${dec(sb('GK'))}`],
    ],
  },
  tg1Q2b: {
    main: [`AH^2=${dec(AH)}^2=${dec(AH ** 2)}`, `HB*HC=${dec(BH)}*${dec(HC)}=${dec(BH * HC)}`],
    wrong: [`AH^2=${dec(AH)}`, `HB*HC=${dec(BC)}`],
    practice: [
      [
        `EK^2=${dec(sb('EK'))}^2=${dec(sb('EK') ** 2)}`,
        `KF*KG=${dec(sb('KF'))}*${dec(sb('KG'))}=${dec(sb('KF') * sb('KG'))}`,
      ],
      [
        `EF^2=${dec(sb('EF'))}^2=${dec(sb('EF') ** 2)}`,
        `FK*FG=${dec(sb('FK'))}*${dec(sb('FG'))}=${dec(sb('FK') * sb('FG'))}`,
      ],
    ],
  },
  tg1Q3a: {
    main: [
      `cos(ang(ABC))=AB/BC=${dec(AB)}/${dec(BC)}=${dec(cosB)}`,
      `sin(ang(ABC))=AC/BC=${dec(AC)}/${dec(BC)}=${dec(sinB)}`,
      `tan(ang(ABC))=AC/AB=${dec(AC)}/${dec(AB)}=${frac(AC, AB)}`,
    ],
    // tan B for cos B, cos B for sin B, cos B for tan B.
    wrong: [`cos(ang(ABC))=${frac(AC, AB)}`, `sin(ang(ABC))=${dec(cosB)}`, `tan(ang(ABC))=${dec(cosB)}`],
    practice: [
      [
        `cos(ang(EFG))=EF/FG=${frac(sf('EF'), sf('FG'))}`,
        `sin(ang(EFG))=EG/FG=${frac(sf('EG'), sf('FG'))}`,
        `tan(ang(EFG))=EG/EF=${frac(sf('EG'), sf('EF'))}`,
      ],
      [
        `cos(ang(EGF))=EG/FG=${frac(sf('EG'), sf('FG'))}`,
        `sin(ang(EGF))=EF/FG=${frac(sf('EF'), sf('FG'))}`,
        `tan(ang(EGF))=EF/EG=${frac(sf('EF'), sf('EG'))}`,
      ],
    ],
  },
  tg1Q3b: {
    main: [dec2(angB), dec2(angC)],
    // The calculator in radians: cos⁻¹(0,6) ≈ 0,93.
    wrong: [dec2((angB * Math.PI) / 180), dec2((angC * Math.PI) / 180)],
    practice: [[dec2(sf('ang(EFG)')), dec2(sf('ang(EGF)'))], [dec2(s7('ang(EGF)'))]],
  },
  tg1Q3c: {
    main: [`sin(ang(ACB))=cos(ang(ABC))=${dec(cosB)}`, `cos(ang(ACB))=sin(ang(ABC))=${dec(sinB)}`],
    wrong: [`sin(ang(ACB))=${dec(sinB)}`, `cos(ang(ACB))=${dec(cosB)}`],
    practice: [
      [
        `sin(ang(EGF))=cos(ang(EFG))=${frac(sf('EF'), sf('FG'))}`,
        `cos(ang(EGF))=sin(ang(EFG))=${frac(sf('EG'), sf('FG'))}`,
      ],
      [`cos(ang(EFG))=EF/FG=${frac(s7('EF'), s7('FG'))}`],
    ],
  },
  tg1Q4: {
    main: [
      `tan(ang(ACB))=AB/AC=${dec(AB)}/${dec(AC)}=${dec(m('tan(ang(ACB))'))}`,
      `tan(ang(BAH))=BH/AH=${dec(BH)}/${dec(AH)}=${dec(m('tan(ang(BAH))'))}`,
    ],
    wrong: [`tan(ang(ACB))=${dec(cosB)}`, `tan(ang(BAH))=${dec(AH / AB)}`],
    practice: [
      [`tan(ang(EFG))=EG/EF=${frac(sf('EG'), sf('EF'))}`],
      [`tan(ang(FEK))=FK/EK=${dec(sb('FK'))}/${dec(sb('EK'))}=${frac(sb('FK'), sb('EK'))}`],
    ],
  },
  tg1Q5a: {
    main: [
      `AD=AB*tan(ang(ABD))=${dec(AB)}*tan(${dec(angABD)})=${dec(AB)}*sqrt(3)/3=3*sqrt(3)`,
      dec2(AD),
      `BD=AB/cos(ang(ABD))=${dec(AB)}/cos(${dec(angABD)})=${dec(AB)}/(sqrt(3)/2)=18/sqrt(3)=6*sqrt(3)`,
    ],
    // sin for tan, 5,19 (cut, not rounded: 5,196…), the leg for the hypotenuse.
    wrong: [`AD=${dec(AB)}*sin(${dec(angABD)})`, (Math.floor(AD * 100) / 100).toFixed(2).replace('.', ','), `BD=${dec(AB)}`],
    practice: [
      [
        `EP=EF*tan(ang(EFP))=${dec(s60('EF'))}*tan(${dec(s60('ang(EFP)'))})=6*sqrt(3)`,
        `FP=EF/cos(ang(EFP))=${dec(s60('EF'))}/cos(${dec(s60('ang(EFP)'))})=${dec(s60('FP'))}`,
      ],
      [`FP=EF/cos(ang(EFP))=${dec(s45('EF'))}/cos(${dec(s45('ang(EFP)'))})=5*sqrt(2)`],
    ],
  },
  tg1Q5b: {
    main: [
      `aire(BDC)=1/2*DC*AB=1/2*(${dec(AC)}-3*sqrt(3))*${dec(AB)}=${dec((AC * AB) / 2)}-${dec(3 * AB)}*sqrt(3)/2`,
      dec2(areaBDC),
    ],
    // The whole of ABC, and the rounding to one place.
    wrong: [`aire(BDC)=${dec(AC * AB)}`, dec2(areaBDC).slice(0, -1)],
    practice: [
      [`aire(FPG)=1/2*PG*EF=1/2*(${dec(s60('EG'))}-6*sqrt(3))*${dec(s60('EF'))}=36-18*sqrt(3)`],
      [`aire(FPG)=1/2*PG*EF=1/2*${dec(s45('PG'))}*${dec(s45('EF'))}=${dec(s45('aire(FPG)'))}`],
    ],
  },
  tg1Q5c: {
    main: [dec2(angDBC)],
    // ABD added to ABC instead of taken away.
    wrong: [dec2(angB + angABD)],
    practice: [[dec2(s45('ang(PFG)'))], [dec2(s60('ang(PFG)'))]],
  },
};

describe('the numbers of the paper, by the engine', () => {
  test('the measures of the figure are the paper\'s', () => {
    expect([AB, BH, BC, AC]).toEqual([9, 5.4, 15, 12].map(v => expect.closeTo(v, 9)));
    expect([dec(HC), dec(AH), dec(AH ** 2), dec(BH * HC)]).toEqual(['9,6', '7,2', '51,84', '51,84']);
    expect([dec(cosB), dec(sinB), frac(AC, AB)]).toEqual(['0,6', '0,8', '4/3']);
    expect(angABD).toBeCloseTo(30, 9);
  });

  test('each exact form written is the engine\'s value', () => {
    const same = (fig: PointDef[], ref: string, form: string) =>
      expect([ref, measure(fig, ref)]).toEqual([ref, expect.closeTo(measure(fig, form), 9)]);
    same(PAPER5, 'AD', '3*sqrt(3)');
    same(PAPER5, 'BD', '6*sqrt(3)');
    same(PAPER5, 'BD', '18/sqrt(3)');
    same(PAPER5, 'aire(BDC)', '54-27*sqrt(3)/2');
    same(PAPER5, 'tan(ang(ABD))', 'sqrt(3)/3');
    same(PAPER5, 'cos(ang(ABD))', 'sqrt(3)/2');
    same(S60, 'EP', '6*sqrt(3)');
    same(S60, 'aire(FPG)', '36-18*sqrt(3)');
    same(S45, 'FP', '5*sqrt(2)');
  });

  test('every conclusion card shows the engine\'s rounded values', () => {
    const okMath = (q: string): string =>
      methodOf(q)
        .picks!.find(p => p.id === 'c_conclude')!
        .cards.find(c => c.truth === 'true')!.text.math ?? '';
    const tex = (v: number) => dec2(v).replace(',', '{,}');
    const shown: [string, number[]][] = [
      ['tg1Q3b', [angB, angC]],
      ['tg1Q5a', [AD, BD]],
      ['tg1Q5b', [areaBDC]],
      ['tg1Q5c', [angDBC]],
    ];
    for (const [q, values] of shown) {
      for (const v of values) {
        expect([q, okMath(q).includes(tex(v))]).toEqual([q, true]);
      }
    }
    // 3.b and 5.c read 53,13° and 36,87°, then 53,13° − 30° = 23,13°.
    expect([dec2(angB), dec2(angC), dec2(angDBC)]).toEqual(['53,13', '36,87', '23,13']);
  });
});

checkBoards(raw, SOLUTIONS, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true });

/**
 * The known wrong lines of each written step (the `knownWrong` of a value or
 * claim of geo_values / geo_claims, which checkBoards does not read), each
 * written on its own step as he would: named at once under «mut.<id>», he
 * stays, then the right line.
 */
const STEP_SLIPS = ['tg1Q1a', 'tg1Q1b', 'tg1Q2a', 'tg1Q2b', 'tg1Q3a', 'tg1Q3c', 'tg1Q4', 'tg1Q5a'];
describe.each(STEP_SLIPS)('%s: every known wrong line is named', q => {
  test('named on its step, then corrected', () => {
    const args = methodOf(q).graph.args;
    const steps = [...(args.claims ?? []), ...(args.values ?? [])];
    const board = openBoard(raw.id, q);
    const { ctx, send, at, state } = board;
    const right = SOLUTIONS[q]!.main;
    let index = 0;
    let written = 0;
    const named: string[] = [];
    for (const { card } of ctx.tour!.question.steps) {
      const id = `m${q}.${card}`;
      expect(at()).toBe(id);
      if (ctx.frames.get(id)!.frame.type === 'cards') {
        expect(send(pick('k_ok')).reason).toBe('pick_ok');
        continue;
      }
      const key = methodOf(q).plan.cards.find(c => c.id === card)?.key ?? '';
      // compute, compute2, claim… carry a step; an approx card has none of its own.
      if (!key.startsWith('approx')) {
        const step = steps[written++]!;
        for (const slip of step.knownWrong ?? []) {
          const text = slip.claim ?? `${step.ref}=${slip.expr}`;
          const r = send(line(text));
          expect([id, slip.id, r.reason]).toEqual([id, slip.id, expect.stringMatching(/^slip_/)]);
          expect(at()).toBe(id);
          expect(JSON.stringify(state()).includes(`mut.${slip.id}`)).toBe(true);
          named.push(slip.id);
        }
      }
      expect(send(line(right[index++] as string)).reason).toBe('credit');
    }
    expect(named).toEqual(steps.flatMap(st => (st.knownWrong ?? []).map(w => w.id)));
    expect(at()).toBe(`m${q}.recipe`);
  });
});
