/**
 * 1s-ang-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * a typical wrong line named at once, and «ما نعرفش».
 *
 * Pack G1, second exercise: the figure question places C on the circle (a
 * placement line judged with the model), the other lines are judged on the
 * figure by engine.geo2d / geoClaims. The values written here are the
 * engine's: BAC = 30, BC = 4, AOC = 120, AOI = 60, ABD = ACD = OCA = 30,
 * AEC = 60, AE = AC = √48 = 4√3.
 *
 * 1.a, 1.b and 5.d are two board parts each (the claim, then the values):
 * geo_claims puts its value cards before its claim cards.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-thales-2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { apply, emptyEditor, toLine, type Key } from '../../lesson/lines/editor';
import { padLayers } from '../../lesson/worksheet/keys';
import { stepNotationOf } from '../../method/graph';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-ang-3';

/** The right idea, his lines, the right conclusion: each one credited, to the recipe. */
function playsToRecipe(q: string, idea: string, lines: string[]): void {
  const acts: StudentAct[] = [pick(idea), ...lines.map(line), pick('k_ok')];
  const r = playOn(ID, q, acts);
  expect(r.reasons.slice(-acts.length)).toEqual(['pick_ok', ...lines.map(() => 'credit'), 'pick_ok']);
  expect(r.at).toBe(`m${q}.recipe`);
}

/** A typical wrong line: its slip is named at once, he stays on the step. */
function namedAtOnce(q: string, idea: string, before: string[], wrong: string, step: string): void {
  const r = playOn(ID, q, [pick(idea), ...before.map(line), line(wrong)]);
  expect(r.reasons.at(-1)).toBe('slip_first');
  expect(r.at).toBe(`m${q}.${step}`);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('the figure: C on the circle, placed where ABC is 60°', () => {
    playsToRecipe('an3Q0', 'k_circle', ['C[CO]60°']);
  });

  it('the figure: C placed on the wrong side is not credited', () => {
    const r = playOn(ID, 'an3Q0', [pick('k_circle'), line('C[CO]300°')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('man3Q0.c_place1');
  });

  it('1.a: ABC rectangle en C (a diameter)', () => {
    playsToRecipe('an3Q1a', 'k_diam', ['ABC rectangle en C']);
  });

  it('1.a: the right angle at B is named at once', () => {
    namedAtOnce('an3Q1a', 'k_diam', [], 'ABC rectangle en B', 'c_claim');
  });

  it('1.a: BAC = 180 − 90 − 60 = 30', () => {
    playsToRecipe('an3Q1a2', 'k_sum', ['ang(BAC)=180-90-60=30']);
  });

  it('1.a: BAC = 120 (the right angle left out) is named at once', () => {
    namedAtOnce('an3Q1a2', 'k_sum', [], 'ang(BAC)=180-60=120', 'c_compute');
  });

  it('1.b: OBC équilatéral', () => {
    playsToRecipe('an3Q1b', 'k_iso60', ['OBC équilatéral']);
  });

  it('1.b: BC = 4, then AOC = 120', () => {
    playsToRecipe('an3Q1b2', 'k_eq', ['BC=OB=4', 'ang(AOC)=180-60=120']);
  });

  it('1.b: AOC = 60 is named at once', () => {
    namedAtOnce('an3Q1b2', 'k_eq', ['BC=OB=4'], 'ang(AOC)=60', 'c_compute2');
  });

  it('2.a: (OI) médiatrice de [AC]', () => {
    playsToRecipe('an3Q2a', 'k_two', ['(OI) médiatrice de [AC]']);
  });

  it('2.a: typed with the pad, « médiatrice de » one key among its family', () => {
    const ctx = playOn(ID, 'an3Q2a', []).ctx;
    const keys = padLayers({ notation: stepNotationOf(ctx.pack.main?.graph, 'claim') }).flatMap(l => l.rows.flat()) as string[];
    expect(keys).toEqual(expect.arrayContaining([' milieu de ', ' médiatrice de ', ' bissectrice de ']));
    const typed = toLine((['group', 'O', 'I', 'right', ' médiatrice de ', '[', 'A', 'C', ']'] as Key[]).reduce(apply, emptyEditor()).root);
    playsToRecipe('an3Q2a', 'k_two', [typed]);
  });

  it('2.a: the médiatrice of [AB] is named at once', () => {
    namedAtOnce('an3Q2a', 'k_two', [], '(OI) médiatrice de [AB]', 'c_claim');
  });

  it('2.b: (OI) ∥ (BC)', () => {
    playsToRecipe('an3Q2b', 'k_perp', ['(OI)//(BC)']);
  });

  it('2.c: AOI = ABC = 60 (corresponding angles)', () => {
    playsToRecipe('an3Q2c', 'k_corr', ['ang(AOI)=ang(ABC)=60']);
  });

  it('2.c: the neighbour angle 120 is named at once', () => {
    namedAtOnce('an3Q2c', 'k_corr', [], 'ang(AOI)=120', 'c_compute');
  });

  it('3.a: OAD and OCD équilatéraux', () => {
    playsToRecipe('an3Q3a', 'k_two', ['OAD équilatéral', 'OCD équilatéral']);
  });

  it('3.b: OADC losange', () => {
    playsToRecipe('an3Q3b', 'k_four', ['OADC losange']);
  });

  it('3.b: «carré» is named at once', () => {
    namedAtOnce('an3Q3b', 'k_four', [], 'OADC carré', 'c_claim');
  });

  it('4.a: ABD = AOD/2 = 30, then [BD) bisects ABC', () => {
    playsToRecipe('an3Q4a', 'k_ins', ['ang(ABD)=ang(AOD)/2=30', '[BD) bissectrice de ABC^']);
  });

  it('4.b: ACD = ABD = 30, then OCA = (180 − 120)/2 = 30', () => {
    playsToRecipe('an3Q4b', 'k_two', ['ang(ACD)=ang(ABD)=30', 'ang(OCA)=(180-120)/2=30']);
  });

  it('4.b: ACD = 60 is named at once', () => {
    namedAtOnce('an3Q4b', 'k_two', [], 'ang(ACD)=60', 'c_compute');
  });

  it('5.a: DA = DO and DC = DO', () => {
    playsToRecipe('an3Q5a', 'k_rad', ['DA=DO', 'DC=DO']);
  });

  it('5.b: OAE rectangle en A, then (AE) ⟂ (AB)', () => {
    playsToRecipe('an3Q5b', 'k_diam', ['OAE rectangle en A', '(AE)⊥(AB)']);
  });

  it('5.c: AEC = 120/2 = 60', () => {
    playsToRecipe('an3Q5c', 'k_half', ['ang(AEC)=120/2=60']);
  });

  it('5.c: AEC = 120 is named at once', () => {
    namedAtOnce('an3Q5c', 'k_half', [], 'ang(AEC)=120', 'c_compute');
  });

  it('5.d: ACE équilatéral', () => {
    playsToRecipe('an3Q5d', 'k_iso60', ['ACE équilatéral']);
  });

  it('5.d: AE and AC by Pythagore, √48 = 4√3', () => {
    playsToRecipe('an3Q5d2', 'k_py', ['AE=sqrt(64-16)=sqrt(48)', 'AC=sqrt(64-16)=sqrt(48)=4*sqrt(3)']);
  });

  it('5.d: adding the squares (√80) is named at once', () => {
    namedAtOnce('an3Q5d2', 'k_py', [], 'AE=sqrt(64+16)=sqrt(80)', 'c_compute');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'an3Q4b', [pick('k_two'), dontKnow]);
    expect(r.at).toBe('man3Q4b.c_compute');
  });
});
