/**
 * 1s-somvec-1 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * a typical wrong line named at once, the arrows the pinned figure draws after
 * «Vérifier», and «ما نعرفش».
 *
 * The pack V1 pilot (docs/content/PACK_V_PLAN.md, mockup A): every vector
 * line is judged on the figure by src/engine/vectors.ts (each link equal on
 * the six positions of the free triangle ABC), every claim by engine.geo2d.
 * No value is typed here: the forms are the content's goals, which the
 * template checks against the figure when the graph is built.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-thales-2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { boardVectorArrows } from '../vectorArrows';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-somvec-1';

/** The right idea, his lines, the right conclusion: each one credited, to the recipe. */
function playsToRecipe(q: string, idea: string, lines: string[]): void {
  const acts: StudentAct[] = [pick(idea), ...lines.map(line), pick('k_ok')];
  const r = playOn(ID, q, acts);
  expect(r.reasons.slice(-acts.length)).toEqual(['pick_ok', ...lines.map(() => 'credit'), 'pick_ok']);
  expect(r.at).toBe(`m${q}.recipe`);
}

/** A typical wrong line: its slip is named at once (its «Mes erreurs» entry), he stays on the step. */
function namedAtOnce(q: string, idea: string, before: string[], wrong: string, step: string, slip: string): void {
  const r = playOn(ID, q, [pick(idea), ...before.map(line), line(wrong)]);
  expect(r.reasons.at(-1)).toBe('slip_first');
  expect(r.at).toBe(`m${q}.${step}`);
  expect(JSON.stringify(r.state)).toContain(slip);
}

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: the parallelogram rule, ABDC parallélogramme', () => {
    playsToRecipe('sv1Q1a', 'k_regle', ['ABDC parallélogramme']);
  });

  it('1.a: ABCD in the wrong order is named at once', () => {
    namedAtOnce('sv1Q1a', 'k_regle', [], 'ABCD parallélogramme', 'c_claim', 'sv1_parallelogramme_ordre');
  });

  it('1.b: the sum is the diagonal, then twice →AI', () => {
    playsToRecipe('sv1Q1b', 'k_diag', ['vec(AB)+vec(AC)=vec(AD)=2vec(AI)']);
  });

  it('1.b: the double of the midpoint forgotten is named at once', () => {
    namedAtOnce('sv1Q1b', 'k_diag', [], 'vec(AB)+vec(AC)=vec(AI)', 'c_vector', 'vec_midpoint_half');
  });

  it('2.a: opposite sides of BAEC, then of ABDC', () => {
    playsToRecipe('sv1Q2a', 'k_opp', ['vec(CE)=vec(BA)', 'vec(CD)=vec(AB)']);
  });

  it('2.a: →AB for →BA is named at once', () => {
    namedAtOnce('sv1Q2a', 'k_opp', [], 'vec(CE)=vec(AB)', 'c_vector', 'vec_reversed');
  });

  it('2.b: Chasles down to →0, then C is the midpoint of [DE]', () => {
    playsToRecipe('sv1Q2b', 'k_ok', ['vec(CD)+vec(CE)=vec(AB)+vec(BA)=vec(AA)=vec(0)', 'C=D*E']);
  });

  it('2.b: the midpoint at the wrong point is named at once', () => {
    namedAtOnce('sv1Q2b', 'k_ok', ['vec(CD)+vec(CE)=vec(AB)+vec(BA)=vec(0)'], 'D=C*E', 'c_claim', 'sv1_milieu_point');
  });

  it('3.a: Chasles through C, →ED = 2→AB', () => {
    playsToRecipe('sv1Q3a', 'k_ok', ['vec(ED)=vec(EC)+vec(CD)=vec(AB)+vec(AB)=2vec(AB)']);
  });

  it('3.a: the line in two pieces: right on the way, then a lone side finishes it', () => {
    const r = playOn(ID, 'sv1Q3a', [pick('k_ok'), line('vec(ED)=vec(EC)+vec(CD)'), line('=2vec(AB)'), pick('k_ok')]);
    expect(r.reasons.slice(-4)).toEqual(['pick_ok', 'line_note', 'credit', 'pick_ok']);
    expect(r.at).toBe('msv1Q3a.recipe');
  });

  it('3.a: →EC = →BA (mockup A) is named at once, and the figure draws his arrows, the wrong side dashed', () => {
    const wrong = 'vec(ED)=vec(EC)+vec(CD)=vec(BA)+vec(AB)';
    namedAtOnce('sv1Q3a', 'k_ok', [], wrong, 'c_vector', 'vec_reversed');
    // The screen keeps his sent line with the board's reason (HybridLessonScreen → boardVectorArrows).
    const r = playOn(ID, 'sv1Q3a', [pick('k_ok'), line(wrong)]);
    const sent = [{ his: [{ kind: 'typed', raw: wrong }], reason: r.reasons.at(-1)! }];
    const arrows = boardVectorArrows(r.ctx.pack.main?.graph, 'vector', sent);
    expect(arrows).not.toBeNull();
    expect(arrows!.some(a => a.tone === 'ok')).toBe(true);
    expect(arrows!.filter(a => a.tone === 'off').map(a => `${a.from}${a.to}`)).toEqual(expect.arrayContaining(['BA']));
  });

  it('3.a: Chasles reversed and Chasles without the common point are named', () => {
    namedAtOnce('sv1Q3a', 'k_ok', [], 'vec(ED)=vec(DC)+vec(CE)', 'c_vector', 'vec_chasles_reversed');
    namedAtOnce('sv1Q3a', 'k_ok', [], 'vec(ED)=vec(EA)+vec(CD)', 'c_vector', 'vec_chasles_unchained');
  });

  it('3.b: (AB) ∥ (ED), ED = 2AB, ABDE trapèze', () => {
    playsToRecipe('sv1Q3b', 'k_col', ['(AB)//(ED)', 'ED=2*AB', 'ABDE trapèze']);
  });

  it('3.b: ABDE called a parallelogram is named at once', () => {
    namedAtOnce('sv1Q3b', 'k_col', ['(AB)//(ED)', 'ED=2*AB'], 'ABDE parallélogramme', 'c_claim3', 'sv1_trapeze_parallelogramme');
  });

  it('4.a: →AG with →AI, then with →AD', () => {
    playsToRecipe('sv1Q4a', 'k_23', ['vec(AG)=2/3vec(AI)', 'vec(AG)=2/3vec(AI)=1/3vec(AD)']);
  });

  it('4.a: the centroid at a third is named at once', () => {
    namedAtOnce('sv1Q4a', 'k_23', [], 'vec(AG)=1/3vec(AI)', 'c_vector', 'sv1_centre_tiers');
  });

  it('4.b: Chasles through I, →IB + →IC = →0', () => {
    playsToRecipe('sv1Q4b', 'k_ok', ['vec(GB)+vec(GC)=vec(GI)+vec(IB)+vec(GI)+vec(IC)=2vec(GI)']);
  });

  it('4.c: the sum at the centroid is →0', () => {
    playsToRecipe('sv1Q4c', 'k_ok', ["vec(GA)+vec(GB)+vec(GC)=vec(GA)+2vec(GI)=vec(GA)+vec(GG')=vec(0)"]);
  });

  it('5.a: J is the midpoint of [BE]', () => {
    playsToRecipe('sv1Q5a', 'k_ok', ['J=B*E']);
  });

  it('5.b: →BG = (1/3)→BE, then B, G, E aligned', () => {
    playsToRecipe('sv1Q5b', 'k_ok', ['vec(BG)=2/3vec(BJ)=1/3vec(BE)', 'B, G, E alignés']);
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'sv1Q3a', [pick('k_ok'), dontKnow]);
    expect(r.at).toBe('msv1Q3a.c_vector');
  });
});
