/**
 * 1s-num2-3 on the board, every question with no AI (docs/NEW_EXERCISE.md,
 * stage 4): the right picks, lines and proof steps to the recipe, a typical
 * wrong line named at once, a wrong or short reason refused, and «ما نعرفش».
 *
 * The pack G0 pilot (docs/content/PACK_G_PLAN.md): its three proofs take their
 * reasons from the lower cards (src/content/reasons/lowerCards.json). The lines are
 * his: the engine decides each verdict (num_exact checks ab = 1, num_claim
 * decides 4 < a < 5, letter_lines checks both identities in x and y).
 *
 * Helpers: src/hybrid/conductor/playKit.ts. Model: 4s-limites-ex2.play.test.ts.
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { CATALOG } from '../../app/exercises';
import { dontKnow, line, pick, playOn } from './playKit';

const ID = '1s-num2-3';

const claim = (step: string, card: string): StudentAct => ({
  kind: 'proof',
  act: { t: 'claim_pick', step, card },
});
const why = (step: string, refs: string[]): StudentAct => ({
  kind: 'proof',
  act: { t: 'reasons', step, refs },
});

const Q2A_PROOF: StudentAct[] = [
  claim('s1', 's1_ok'),
  why('s1', ['al.racine-ordre']),
  why('s2', ['step:s1', 'al.ajouter-membres']),
  claim('s3', 's3_ok'),
  why('s3', ['q:1.a', 'al.inverses-produit-un']),
  claim('s4', 's4_ok'),
  why('s4', ['step:s2', 'step:s3', 'al.inverse-ordre']),
];

const Q3A_PROOF: StudentAct[] = [
  claim('s2', 's2_ok'),
  why('s2', ['al.carre-positif']),
  claim('s3', 's3_ok'),
  why('s3', ['given:positifs', 'al.produit-signe']),
  claim('s4', 's4_ok'),
  why('s4', ['step:s2', 'step:s3', 'al.quotient-signe']),
  claim('s5', 's5_ok'),
  why('s5', ['step:s1', 'step:s4', 'al.signe-difference']),
];

const Q3B_PROOF: StudentAct[] = [
  claim('s2', 's2_ok'),
  why('s2', ['step:s1', 'q:3.a', 'al.ajouter-membres']),
  claim('s3', 's3_ok'),
  why('s3', ['step:s2', 'al.multiplier-positif']),
  claim('s4', 's4_ok'),
  why('s4', ['q:3.a', 'al.carre-nul']),
];

describe(`${ID} on the board, no AI`, () => {
  it('loads from the catalog', () => {
    const entry = CATALOG.find(e => e.id === ID);
    expect(entry?.result.ok).toBe(true);
  });

  it('1.a: the identity, one line to 1, a and b inverses', () => {
    const r = playOn(ID, 'n23Q1a', [
      pick('k_id'),
      line('(sqrt(5)+2)(sqrt(5)-2)=sqrt(5)^2-2^2=5-4=1'),
      pick('k_ok'),
    ]);
    expect(r.reasons.slice(1)).toEqual(['pick_ok', 'credit', 'pick_ok']);
    expect(r.at).toBe('mn23Q1a.recipe');
  });

  it('1.a: a plus in the identity is named at once', () => {
    const r = playOn(ID, 'n23Q1a', [pick('k_id'), line('5+4=9')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mn23Q1a.c_compute');
  });

  it('2.a: 4 < a < 5 on the board, then the proof down to 0 < b < 1/4', () => {
    const r = playOn(ID, 'n23Q2a', [
      pick('k_frame'),
      line('2+2<sqrt(5)+2<3+2'),
      ...Q2A_PROOF,
    ]);
    expect(r.reasons.slice(1, 3)).toEqual(['pick_ok', 'credit']);
    expect(r.reasons).toContain('proof_done');
    expect(r.at).toBe('mn23Q2a.recipe');
  });

  it('2.a: the claim alone finishes nothing', () => {
    const r = playOn(ID, 'n23Q2a', [pick('k_frame'), line('4<sqrt(5)+2<5')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mn23Q2a.c_compare');
  });

  it('2.a: inverses with the order kept is refused', () => {
    const r = playOn(ID, 'n23Q2a', [
      pick('k_frame'),
      line('2+2<sqrt(5)+2<3+2'),
      ...Q2A_PROOF.slice(0, 5),
      claim('s4', 's4_keep'),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('2.a: a reason short of its set is not enough', () => {
    const r = playOn(ID, 'n23Q2a', [
      pick('k_frame'),
      line('2+2<sqrt(5)+2<3+2'),
      ...Q2A_PROOF.slice(0, 5),
      claim('s4', 's4_ok'),
      why('s4', ['al.inverse-ordre']),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
    expect(r.reasons).not.toContain('proof_done');
  });

  it('3.a: the same denominator, the identity, then the proof of x/y + y/x ≥ 2', () => {
    const r = playOn(ID, 'n23Q3a', [
      pick('k_den'),
      line('x/y+y/x-2=(x^2+y^2-2xy)/(xy)=(x-y)^2/(xy)'),
      ...Q3A_PROOF,
    ]);
    expect(r.reasons.slice(1, 3)).toEqual(['pick_ok', 'credit']);
    expect(r.reasons).toContain('proof_done');
    expect(r.at).toBe('mn23Q3a.recipe');
  });

  it('3.a: (x + y)² is named at once', () => {
    const r = playOn(ID, 'n23Q3a', [pick('k_den'), line('x/y+y/x-2=(x+y)^2/(xy)')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mn23Q3a.c_compute');
  });

  it('3.a: a wrong rule as the reason is refused', () => {
    const r = playOn(ID, 'n23Q3a', [
      pick('k_den'),
      line('x/y+y/x-2=(x^2+y^2-2xy)/(xy)=(x-y)^2/(xy)'),
      claim('s2', 's2_ok'),
      why('s2', ['al.carre-ordre']),
    ]);
    expect(r.reasons.at(-1)).not.toBe('proof_ok');
  });

  it('3.b: four products, then the proof and the case of equality', () => {
    const r = playOn(ID, 'n23Q3b', [
      pick('k_dist'),
      line('(x+y)(1/x+1/y)=x/x+x/y+y/x+y/y=2+x/y+y/x'),
      ...Q3B_PROOF,
    ]);
    expect(r.reasons.slice(1, 3)).toEqual(['pick_ok', 'credit']);
    expect(r.reasons).toContain('proof_done');
    expect(r.at).toBe('mn23Q3b.recipe');
  });

  it('3.b: x/x and y/y counted once is named at once', () => {
    const r = playOn(ID, 'n23Q3b', [pick('k_dist'), line('(x+y)(1/x+1/y)=1+x/y+y/x')]);
    expect(r.reasons.at(-1)).not.toBe('credit');
    expect(r.at).toBe('mn23Q3b.c_compute');
  });

  it('«ما نعرفش» opens the help and keeps him on the step', () => {
    const r = playOn(ID, 'n23Q1a', [pick('k_id'), dontKnow]);
    expect(r.at).toBe('mn23Q1a.c_compute');
  });
});
