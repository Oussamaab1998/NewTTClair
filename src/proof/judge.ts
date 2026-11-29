/**
 * Pure judges of a proof chain (C1): reasons, links, verdicts. A line claim
 * is never judged here (the board's line judges do it); a reason is judged
 * against the step's sets of accepted references (schema.ts).
 */
import type { Link, ReasonRef, ReasonsSpec } from './schema';

/** What kind of reason is still missing, said without giving it. */
export type MissingKind =
  | 'theorem'
  | 'earlier_step'
  | 'earlier_question'
  | 'statement'
  | 'hypothesis'
  | 'calc';

export type ReasonVerdict =
  | { kind: 'empty' }
  | { kind: 'ok'; set: readonly ReasonRef[] }
  | { kind: 'not_enough'; missing: readonly MissingKind[] }
  | { kind: 'wrong'; ref: ReasonRef; misconceptionId: string };

export const SLIP = {
  reasonWrong: 'proof.reason_wrong',
  reasonNotEnough: 'proof.reason_not_enough',
  claimWrong: 'proof.claim_wrong',
  linkOneWay: 'proof.link_one_way',
  linkTooWeak: 'proof.link_too_weak',
  negationWrong: 'proof.negation_wrong',
  verdictWrong: 'proof.verdict_wrong',
  caseMissing: 'proof.case_missing',
  hrUnused: 'proof.hr_unused',
  synthesisMissing: 'proof.synthesis_missing',
} as const;

export function kindOf(ref: ReasonRef): MissingKind {
  if (ref.startsWith('step:')) {
    return 'earlier_step';
  }
  if (ref.startsWith('q:')) {
    return 'earlier_question';
  }
  if (ref.startsWith('given:')) {
    return 'statement';
  }
  if (ref === 'hr') {
    return 'hypothesis';
  }
  if (ref === 'calc') {
    return 'calc';
  }
  return 'theorem';
}

export function judgeReasons(
  spec: ReasonsSpec,
  picked: readonly ReasonRef[],
): ReasonVerdict {
  const chosen = [...new Set(picked)];
  if (chosen.length === 0) {
    return { kind: 'empty' };
  }
  const allowed = new Set(spec.sets.flat());
  const outside = chosen.find(r => !allowed.has(r));
  if (outside !== undefined) {
    const d = spec.distractors.find(x => x.ref === outside);
    return {
      kind: 'wrong',
      ref: outside,
      misconceptionId: d?.misconceptionId ?? SLIP.reasonWrong,
    };
  }
  const full = spec.sets.find(set => set.every(r => chosen.includes(r)));
  if (full) {
    return { kind: 'ok', set: full };
  }
  // Inside the accepted sets but short of each: the closest set says what
  // kind of reason is missing.
  let best: readonly ReasonRef[] | undefined;
  for (const set of spec.sets) {
    if (!chosen.every(r => set.includes(r))) {
      continue;
    }
    const missing = set.filter(r => !chosen.includes(r));
    if (!best || missing.length < best.length) {
      best = missing;
    }
  }
  if (!best) {
    // His cards come from two different sets: right pieces, wrong mix.
    const first = spec.sets[0] ?? [];
    best = first.filter(r => !chosen.includes(r));
  }
  return {
    kind: 'not_enough',
    missing: [...new Set(best.map(kindOf))],
  };
}

export type LinkVerdict =
  | { kind: 'ok' }
  | { kind: 'wrong'; misconceptionId: string };

/**
 * An ⇔ where only ⇒ holds is the bac's classic slip (the converse is not
 * true); an ⇒ where ⇔ is needed loses the converse the chain relies on.
 */
export function judgeLink(expected: Link, chosen: Link): LinkVerdict {
  if (expected === chosen) {
    return { kind: 'ok' };
  }
  return {
    kind: 'wrong',
    misconceptionId:
      chosen === 'iff' ? SLIP.linkOneWay : SLIP.linkTooWeak,
  };
}
