/**
 * A proof on the solo sheet (C1, D115 choice 5), on the pilot ln B.3: every
 * slot open, his acts kept unjudged, « Vérifier ma preuve » marks only the
 * first weak slot, and a right proof writes its part of « Ma copie ».
 */
import type { StudentAct } from '../../ai/checks/autoCheck';
import { proofEvents } from '../../mistakes/fromBoard';
import type { ProofAct } from '../../proof/state';
import { act, soloParts } from './conductor';
import { playOn } from './playKit';

const ID = '4s-m-ln-ex1';
const Q = 'ln1B3';
const FRAME = 'mln1B3.c_tvi';
const LINES: StudentAct[] = [
  { kind: 'line', raw: 'f(0,47)<0' },
  { kind: 'line', raw: 'f(0,48)>0' },
  { kind: 'line', raw: '0,47<α<0,48' },
];
const on = (a: ProofAct): StudentAct => ({ kind: 'proof', act: a, frame: FRAME });
const CHECK: StudentAct = { kind: 'proof_check', frame: FRAME };

/** His proof with s2's sentence wrong. */
const DRAFT: StudentAct[] = [
  on({ t: 'claim_pick', step: 's1', card: 's1_ok' }),
  on({ t: 'reasons', step: 's1', refs: ['an.derivable-continue'] }),
  on({ t: 'claim_pick', step: 's2', card: 's2_d' }),
  on({ t: 'reasons', step: 's2', refs: ['q:B.2.a', 'an.signe-derivee'] }),
  on({ t: 'claim_pick', step: 's3', card: 's3_ok' }),
  on({
    t: 'reasons',
    step: 's3',
    refs: ['step:s1', 'step:s2', 'an.bijection', 'q:B.1'],
  }),
  on({ t: 'reasons', step: 's5', refs: ['step:s4', 'step:s3', 'an.tvi'] }),
];

describe('a proof on the solo sheet (ln B.3)', () => {
  it('opens after the calculation, keeps his acts unjudged, then marks the first weak slot only', () => {
    const r = playOn(ID, Q, [{ kind: 'solo' }, ...LINES]);
    const parts = soloParts(r.ctx, r.state);
    expect(parts.map(p => `${p.kind}:${p.status}`)).toEqual([
      'calc:done',
      'proof:open',
    ]);

    const d = playOn(ID, Q, [{ kind: 'solo' }, ...LINES, ...DRAFT, CHECK]);
    expect(d.reasons.slice(-DRAFT.length - 1)).toEqual([
      ...DRAFT.map(() => 'solo_proof'),
      'solo_proof_weak',
    ]);
    // s2's wrong sentence: only it is marked (its reasons not judged yet).
    expect(d.state.proofs?.[FRAME]?.last).toEqual({
      result: 'wrong',
      slot: 's2',
      misconceptionId: 'proof.claim_wrong',
    });
    expect(d.state.done).toBe(false);
  });

  it('« vrai, mais pas assez » at the check, then the right proof writes its part', () => {
    const fixClaim = on({ t: 'claim_pick', step: 's2', card: 's2_ok' });
    const weak = playOn(ID, Q, [
      { kind: 'solo' },
      ...LINES,
      ...DRAFT,
      fixClaim,
      CHECK,
    ]);
    expect(weak.reasons.at(-1)).toBe('solo_proof_weak');
    expect(weak.state.proofs?.[FRAME]?.last).toEqual({
      result: 'not_enough',
      slot: 's2',
      missing: ['earlier_question'],
    });

    const right = playOn(ID, Q, [
      { kind: 'solo' },
      ...LINES,
      ...DRAFT,
      fixClaim,
      on({ t: 'reasons', step: 's2', refs: ['q:B.2.b'] }),
      CHECK,
    ]);
    expect(right.reasons.at(-1)).toBe('solo_proof_ok');
    expect(right.state.done).toBe(true);
    const part = soloParts(right.ctx, right.state).find(p => p.kind === 'proof');
    expect(part?.status).toBe('done');
    const written = part?.kind === 'proof' ? part.written ?? [] : [];
    expect(written[0]).toBe(
      '1. La fonction f est continue sur ]0, +∞[ d’après dérivable implique continue.',
    );
    expect(written.at(-1)).toBe(
      "Donc l'équation f(x) = 0 admet une unique solution α dans ]0, +∞[, et 0,47 < α < 0,48.",
    );
  });

  it('logs every act: kept on the sheet, then the check with its weak slot', () => {
    const r = playOn(ID, Q, [{ kind: 'solo' }, ...LINES]);
    const a = DRAFT[0]!;
    const after = act(r.ctx, JSON.parse(JSON.stringify(r.state)), a);
    expect(proofEvents(r.ctx, r.state, a, after)).toEqual([
      {
        t: 'proof_step',
        questionId: Q,
        stepId: FRAME,
        slot: 's1',
        act: 'claim',
        result: 'kept',
      },
    ]);
    const d = playOn(ID, Q, [{ kind: 'solo' }, ...LINES, ...DRAFT]);
    const checked = act(d.ctx, JSON.parse(JSON.stringify(d.state)), CHECK);
    expect(proofEvents(d.ctx, d.state, CHECK, checked)).toEqual([
      {
        t: 'proof_step',
        questionId: Q,
        stepId: FRAME,
        slot: 's2',
        act: 'check',
        result: 'wrong',
        misconceptionId: 'proof.claim_wrong',
      },
    ]);
  });
});
