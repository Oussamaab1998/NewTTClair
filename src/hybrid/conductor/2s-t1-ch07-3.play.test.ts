/**
 * 2s-t1-ch07-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right pick, the right lines and the conclusion to the recipe,
 * a typical wrong line named at once (the content's slips and the judge's own,
 * tr_inverse and tr_line_segment), the images the pinned figure draws after
 * «Vérifier», and «ما نعرفش».
 *
 * The pack H pilot (docs/content/PACK_H_PLAN.md, mockup A): every line about
 * t is judged by src/engine/transformations.ts on the six positions of the
 * free triangle ABC (src/method/transformLine.ts); a claim with no map
 * («(JK) ∥ (AB)», «AIJA' parallélogramme») by engine.geo2d. No value is typed
 * here: the forms are the content's claims, which the template checks on the
 * figure when the graph is built.
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 1s-somvec-1.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import raw from '../../content/exercises/2s-t1-ch07-3.json';
import { boardVectorArrows } from '../vectorArrows';
import { checkBoards, withMistakes } from './board.testHelper';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '2s-t1-ch07-3';
const CIRCLE = '\u{1D49E}';
const C = CIRCLE;

// Each triple: the paper, the same-structure practice and the twist (their claims are the content's).
checkBoards(
  raw,
  withMistakes(
    {
      tc3Q1a: [['vec(IJ)=vec(IA)+vec(AJ)=1/2vec(BA)+1/2vec(AC)=1/2vec(BC)'], ['vec(PQ)=1/2vec(FG)'], ['vec(QR)=1/2vec(EF)']],
      tc3Q1b: [['t(I)=J', 't(B)=K', 't(K)=C'], ['t(P)=Q', 't(F)=R'], ['t(Q)=P', 't(R)=F']],
      tc3Q1c: [["t(A)=A'", "AIJA' parallélogramme"], ["t(E)=E'", "EPQE' parallélogramme"], ["t(G)=G'", "GQRG' parallélogramme"]],
      tc3Q2a: [['t((AB))=(JK)', '(JK)\u2225(AB)'], ['t((EF))=(QR)', '(QR)\u2225(EF)'], ['t((FG))=(FG)']],
      tc3Q2b: [['t([IB])=[JK]'], ['t([PF])=[QR]'], ['t([FR])=[RG]']],
      tc3Q3: [[`t(${C})=${C}(J;AB/2)`, `K\u2208t(${C})`], [`t(${C})=${C}(Q;EF/2)`, `R\u2208t(${C})`], [`t(${C})=${C}(G;FG/2)`, `R\u2208t(${C})`]],
    },
    {
      tc3Q1a: 'vec(IJ)=vec(BC)',
      tc3Q1b: 't(I)=K',
      tc3Q1c: 't(A)=J',
      tc3Q2a: 't((AB))=(IJ)',
      tc3Q2b: 't([IB])=[JC]',
      tc3Q3: `t(${C})=${C}(I;AB/2)`,
    },
  ),
  ['k_ok', 'k_w1', 'k_w2'],
  { namedSlips: true },
);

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

  it('1.a: Chasles through A, →IJ = (1/2)→BC', () => {
    playsToRecipe('tc3Q1a', 'k_ok', ['vec(IJ)=vec(IA)+vec(AJ)=1/2vec(BA)+1/2vec(AC)=1/2vec(BC)']);
  });

  it('1.a: the vector backwards is named at once', () => {
    namedAtOnce('tc3Q1a', 'k_ok', [], 'vec(IJ)=1/2vec(CB)', 'c_vector', 'vec_reversed');
  });

  it('1.b: t(I) = J, t(B) = K, t(K) = C (and K = t(B) the other way round)', () => {
    playsToRecipe('tc3Q1b', 'k_ok', ['t(I)=J', 't(B)=K', 't(K)=C']);
    playsToRecipe('tc3Q1b', 'k_ok', ['J=t(I)', 'K=t(B)', 'C=t(K)']);
  });

  it('1.b: t(B) = C (the vector →BC) is named at once, and the figure draws the arrow dashed', () => {
    namedAtOnce('tc3Q1b', 'k_ok', ['t(I)=J'], 't(B)=C', 'c_claim2', 'tc3_image_bc');
    const r = playOn(ID, 'tc3Q1b', [pick('k_ok'), line('t(I)=J'), line('t(B)=C')]);
    const sent = [{ his: [{ kind: 'typed', raw: 't(B)=C' }], reason: r.reasons.at(-1)! }];
    expect(boardVectorArrows(r.ctx.pack.main?.graph, 'claim2', sent)).toEqual([{ from: 'B', to: 'C', tone: 'off' }]);
  });

  it('1.b: the image taken backwards (the antécédent) is named by the judge', () => {
    namedAtOnce('tc3Q1b', 'k_ok', ['t(I)=J', 't(B)=K'], 't(K)=B', 'c_claim3', 'tr_inverse');
  });

  it("1.c: t(A) = A', then AIJA' parallélogramme", () => {
    playsToRecipe('tc3Q1c', 'k_ok', ["t(A)=A'", "AIJA' parallélogramme"]);
  });

  it("1.c: AIA'J in the wrong order is named at once", () => {
    namedAtOnce('tc3Q1c', 'k_ok', ["t(A)=A'"], "AIA'J parallélogramme", 'c_claim2', 'tc3_parallelogramme_ordre');
  });

  it('2.a: t⟨(AB)⟩ = (JK), then (JK) ∥ (AB)', () => {
    playsToRecipe('tc3Q2a', 'k_ok', ['t((AB))=(JK)', '(JK)\u2225(AB)']);
  });

  it('2.a: the line of the vector, and a segment for the line, are named at once', () => {
    namedAtOnce('tc3Q2a', 'k_ok', [], 't((AB))=(IJ)', 'c_claim', 'tc3_droite_vecteur');
    namedAtOnce('tc3Q2a', 'k_ok', [], 't((AB))=[JK]', 'c_claim', 'tr_line_segment');
  });

  it('2.b: t⟨[IB]⟩ = [JK]', () => {
    playsToRecipe('tc3Q2b', 'k_ok', ['t([IB])=[JK]']);
  });

  it('2.b: [JC] is named at once', () => {
    namedAtOnce('tc3Q2b', 'k_ok', [], 't([IB])=[JC]', 'c_claim', 'tc3_segment_c');
  });

  it('3: t⟨𝒞⟩ = 𝒞(J ; AB/2), then K ∈ t⟨𝒞⟩', () => {
    playsToRecipe('tc3Q3', 'k_ok', [`t(${CIRCLE})=${CIRCLE}(J;AB/2)`, `K\u2208t(${CIRCLE})`]);
  });

  it('3: the old centre and the diameter for the radius are named at once', () => {
    namedAtOnce('tc3Q3', 'k_ok', [], `t(${CIRCLE})=${CIRCLE}(I;AB/2)`, 'c_claim', 'tc3_centre_fixe');
    namedAtOnce('tc3Q3', 'k_ok', [], `t(${CIRCLE})=${CIRCLE}(J;AB)`, 'c_claim', 'tc3_rayon_diametre');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'tc3Q1b', [pick('k_ok'), dontKnow]);
    expect(r.at).toBe('mtc3Q1b.c_claim');
  });
});
