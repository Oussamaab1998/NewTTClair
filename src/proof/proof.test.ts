import { reasonById } from '../content/reasons';
import { copyOf } from './copy';
import {
  ALL_FIXTURES,
  BEZOUT_AS,
  FIXED_POINTS_EQUIV,
  INDUCTION_MOD6,
  LN_ALPHA,
  NO_INTEGER_POINT,
  RESIDUES_CASES,
  TRUE_FALSE_ISOMETRY,
  TWO_ROUTES,
} from './fixtures';
import { judgeReasons, kindOf } from './judge';
import { ProofSpecSchema, stepsOf, type ProofSpec } from './schema';
import { otherRoute, soloCheck } from './solo';
import {
  EMPTY_PROOF,
  applyProofAct,
  currentSlot,
  progress,
  proofComplete,
  type ProofAct,
  type ProofState,
} from './state';

/** Applies acts in order, failing on any outcome not listed as allowed. */
function run(
  p: ProofSpec,
  acts: readonly ProofAct[],
  stepwise = true,
): ProofState {
  let s = EMPTY_PROOF;
  for (const act of acts) {
    const r = applyProofAct(p, s, act, stepwise);
    if (r.outcome.result !== 'ok') {
      throw new Error(`${JSON.stringify(act)} → ${JSON.stringify(r.outcome)}`);
    }
    s = r.state;
  }
  return s;
}

describe('proof specs', () => {
  it('every fixture parses and every reason card exists in C22', () => {
    for (const p of ALL_FIXTURES) {
      expect(ProofSpecSchema.safeParse(p).success).toBe(true);
      const refs = [...stepsOf(p)].flatMap(s => [
        ...(s.reasons?.sets.flat() ?? []),
        ...(s.reasons?.distractors.map(d => d.ref) ?? []),
      ]);
      for (const r of refs) {
        if (kindOf(r) === 'theorem') {
          expect(reasonById(r)).toBeDefined();
        }
      }
    }
  });

  it('refuses an equiv without its links and an induction without hr', () => {
    expect(
      ProofSpecSchema.safeParse({ ...FIXED_POINTS_EQUIV, links: ['iff'] }).success,
    ).toBe(false);
    const noHr = {
      ...INDUCTION_MOD6,
      heredity: INDUCTION_MOD6.shape === 'induction'
        ? INDUCTION_MOD6.heredity.map(h => ({
            id: h.id,
            claim: h.claim,
            copy: h.copy,
          }))
        : [],
    };
    expect(ProofSpecSchema.safeParse(noHr).success).toBe(false);
  });
});

describe('judgeReasons', () => {
  const spec = {
    sets: [['step:s1', 'step:s2', 'an.bijection']],
    distractors: [{ ref: 'an.tvi', misconceptionId: 'proof.tvi_for_unique' }],
  };
  it('says what kind is missing without giving it', () => {
    expect(judgeReasons(spec, ['step:s1'])).toEqual({
      kind: 'not_enough',
      missing: ['earlier_step', 'theorem'],
    });
  });
  it('names a tempting wrong reason', () => {
    expect(judgeReasons(spec, ['an.tvi'])).toEqual({
      kind: 'wrong',
      ref: 'an.tvi',
      misconceptionId: 'proof.tvi_for_unique',
    });
  });
  it('accepts a full set in any order', () => {
    expect(
      judgeReasons(spec, ['an.bijection', 'step:s2', 'step:s1']).kind,
    ).toBe('ok');
  });
});

describe('ln B3 chain, Pas à pas (the pilot)', () => {
  it('opens one slot at a time', () => {
    const r = applyProofAct(LN_ALPHA, EMPTY_PROOF, {
      t: 'claim_pick',
      step: 's2',
      card: 's2.a',
    });
    expect(r.outcome.result).toBe('locked');
  });

  it('names a wrong claim and « vrai, mais pas assez »', () => {
    let s = EMPTY_PROOF;
    const wrong = applyProofAct(LN_ALPHA, s, {
      t: 'claim_pick',
      step: 's1',
      card: 's1.b',
    });
    expect(wrong.outcome.result).toBe('wrong');
    s = run(LN_ALPHA, [
      { t: 'claim_pick', step: 's1', card: 's1.a' },
      { t: 'reasons', step: 's1', refs: ['an.continuite-usuelles'] },
      { t: 'claim_pick', step: 's2', card: 's2.a' },
      { t: 'reasons', step: 's2', refs: ['q:2.b'] },
      { t: 'claim_pick', step: 's3', card: 's3.a' },
    ]);
    const short = applyProofAct(LN_ALPHA, s, {
      t: 'reasons',
      step: 's3',
      refs: ['step:s1'],
    });
    expect(short.outcome).toEqual({
      result: 'not_enough',
      slot: 's3',
      missing: ['earlier_step', 'theorem'],
    });
    expect(progress(LN_ALPHA, s)).toEqual({ done: 2, total: 4 });
  });

  it('completes, then writes « Ma copie » with his reasons', () => {
    const s = run(LN_ALPHA, [
      { t: 'claim_pick', step: 's1', card: 's1.a' },
      { t: 'reasons', step: 's1', refs: ['an.continuite-usuelles'] },
      { t: 'claim_pick', step: 's2', card: 's2.a' },
      { t: 'reasons', step: 's2', refs: ['q:2.b'] },
      { t: 'claim_pick', step: 's3', card: 's3.a' },
      { t: 'reasons', step: 's3', refs: ['step:s1', 'step:s2', 'an.bijection'] },
      { t: 'claim_line', step: 's4', raw: 'f(0,47)<0<f(0,48)', ok: true },
    ]);
    expect(proofComplete(LN_ALPHA, s)).toBe(true);
    expect(currentSlot(LN_ALPHA, s)).toBeNull();
    const copy = copyOf(LN_ALPHA, s);
    expect(copy.lines.map(l => l.n)).toEqual([1, 2, 3, 4]);
    expect(copy.lines[1]!.text).toBe(
      'f est strictement croissante sur ]0, +∞[ d’après la question 2.b.',
    );
    expect(copy.lines[2]!.text).toContain(
      'd’après l’étape 1, l’étape 2 et le théorème de la bijection',
    );
    expect(copy.conclusion).toBe(LN_ALPHA.goal);
  });

  it('marks only the first weak step in « J’écris seul »', () => {
    const s = run(
      LN_ALPHA,
      [
        { t: 'claim_pick', step: 's1', card: 's1.a' },
        { t: 'reasons', step: 's1', refs: ['an.continuite-usuelles'] },
        { t: 'claim_line', step: 's4', raw: '…', ok: true },
      ],
      false,
    );
    expect(soloCheck(LN_ALPHA, s)).toEqual({
      ok: false,
      route: 0,
      slot: 's2',
      why: 'missing',
    });
  });
});

describe('the other shapes', () => {
  it('cases: counts « x sur 5 cas » and ends on the conclusion', () => {
    let s = run(RESIDUES_CASES, [
      { t: 'claim_line', step: 'c0', raw: '0', ok: true },
      { t: 'claim_line', step: 'c1', raw: '0', ok: true },
      { t: 'claim_line', step: 'c2', raw: '2', ok: true },
    ]);
    expect(progress(RESIDUES_CASES, s)).toEqual({ done: 3, total: 5 });
    expect(copyOf(RESIDUES_CASES, s).conclusion).toBeNull();
    s = run(RESIDUES_CASES, [
      { t: 'claim_line', step: 'c0', raw: '0', ok: true },
      { t: 'claim_line', step: 'c1', raw: '0', ok: true },
      { t: 'claim_line', step: 'c2', raw: '2', ok: true },
      { t: 'claim_line', step: 'c3', raw: '1', ok: true },
      { t: 'claim_line', step: 'c4', raw: '2', ok: true },
    ]);
    expect(copyOf(RESIDUES_CASES, s).lines[3]!.text).toBe(
      'Si x ≡ 3 [5] : x² − x ≡ 1 [5]',
    );
  });

  it('equiv: a ⇒ where ⇔ is needed is named', () => {
    const s = run(FIXED_POINTS_EQUIV, [
      { t: 'claim_line', step: 'e1', raw: '…', ok: true },
      { t: 'reasons', step: 'e1', refs: ['given:affix'] },
    ]);
    const r = applyProofAct(FIXED_POINTS_EQUIV, s, {
      t: 'link',
      key: 'link:0',
      link: 'implies',
    });
    expect(r.outcome).toEqual({
      result: 'wrong',
      slot: 'link:0',
      misconceptionId: 'proof.link_too_weak',
    });
  });

  it('induction: the hérédité needs HR and question 2', () => {
    const s = run(INDUCTION_MOD6, [
      { t: 'claim_line', step: 'i0', raw: 'a^1=a', ok: true },
      { t: 'claim_line', step: 'h1', raw: '…', ok: true },
      { t: 'claim_line', step: 'h2', raw: '…', ok: true },
    ]);
    const onlyHr = applyProofAct(INDUCTION_MOD6, s, {
      t: 'reasons',
      step: 'h2',
      refs: ['hr'],
    });
    expect(onlyHr.outcome.result).toBe('not_enough');
    const q2 = applyProofAct(INDUCTION_MOD6, s, {
      t: 'reasons',
      step: 'h2',
      refs: ['q:2'],
    });
    expect(q2.outcome.result).toBe('wrong');
  });

  it('contradiction: the negation is its own step, then what it contradicts', () => {
    const bad = applyProofAct(NO_INTEGER_POINT, EMPTY_PROOF, {
      t: 'negation',
      card: 'n.b',
    });
    expect(bad.outcome).toEqual({
      result: 'wrong',
      slot: 'negation',
      misconceptionId: 'proof.negation_wrong',
    });
    const s = run(NO_INTEGER_POINT, [
      { t: 'negation', card: 'n.a' },
      { t: 'claim_line', step: 'a1', raw: '…', ok: true },
      { t: 'reasons', step: 'a1', refs: ['q:4.a'] },
      { t: 'claim_line', step: 'a2', raw: '…', ok: true },
      { t: 'reasons', step: 'a2', refs: ['ar.operations-congruences'] },
      { t: 'reasons', step: 'contradicts', refs: ['q:2.b'] },
    ]);
    const copy = copyOf(NO_INTEGER_POINT, s);
    expect(copy.lines[0]!.text).toContain('Supposons qu’il existe');
    expect(copy.lines[copy.lines.length - 1]!.text).toBe(
      'C’est absurde, d’après la question 2.b.',
    );
    expect(copy.conclusion).toBe(NO_INTEGER_POINT.goal);
  });

  it('analyse-synthèse: the set is written only after the synthèse', () => {
    const analysisOnly = run(BEZOUT_AS, [
      { t: 'claim_line', step: 'an1', raw: '…', ok: true },
      { t: 'reasons', step: 'an1', refs: ['q:1.a'] },
      { t: 'claim_line', step: 'an2', raw: '…', ok: true },
      { t: 'reasons', step: 'an2', refs: ['ar.gauss'] },
    ]);
    expect(copyOf(BEZOUT_AS, analysisOnly).conclusion).toBeNull();
    const done = run(BEZOUT_AS, [
      { t: 'claim_line', step: 'an1', raw: '…', ok: true },
      { t: 'reasons', step: 'an1', refs: ['q:1.a'] },
      { t: 'claim_line', step: 'an2', raw: '…', ok: true },
      { t: 'reasons', step: 'an2', refs: ['ar.gauss'] },
      { t: 'claim_line', step: 'sy1', raw: '…', ok: true },
    ]);
    expect(copyOf(BEZOUT_AS, done).conclusion).toBe(BEZOUT_AS.goal);
  });

  it('true/false: the verdict first, then one counter-example', () => {
    const v = applyProofAct(TRUE_FALSE_ISOMETRY, EMPTY_PROOF, {
      t: 'verdict',
      value: true,
    });
    expect(v.outcome).toEqual({
      result: 'wrong',
      slot: 'verdict',
      misconceptionId: 'proof.verdict_wrong',
    });
    const s = run(TRUE_FALSE_ISOMETRY, [
      { t: 'verdict', value: false },
      { t: 'claim_pick', step: 't1', card: 't1.a' },
      { t: 'claim_pick', step: 't2', card: 't2.a' },
      { t: 'claim_pick', step: 't3', card: 't3.a' },
      { t: 'reasons', step: 't3', refs: ['tr.symetrie-orthogonale'] },
    ]);
    expect(proofComplete(TRUE_FALSE_ISOMETRY, s)).toBe(true);
    expect(copyOf(TRUE_FALSE_ISOMETRY, s).lines[0]!.text).toBe(
      'L’affirmation est fausse.',
    );
  });

  it('two routes: the other right route is accepted, the main one offered', () => {
    const s = run(
      TWO_ROUTES,
      [],
      false,
    );
    const other: ProofState = {
      ...s,
      claims: {
        p1: { ok: true, value: '…' },
        p2: { ok: true, value: '…' },
      },
    };
    expect(soloCheck(TWO_ROUTES, other)).toEqual({ ok: true, route: 1 });
    expect(otherRoute(TWO_ROUTES, 1)).toBe(0);
  });
});
