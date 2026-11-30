/**
 * « J'écris seul » (D115 choice 5): he fills the proof in any order, then
 * « Vérifier ma preuve » marks only the first weak slot. Several right
 * routes may be accepted (choice 9): the route he followed is the one that
 * works, and another right one is offered after the ✓.
 */
import { judgeReasons, SLIP } from './judge';
import type { ProofSpec, StepSpec } from './schema';
import {
  slotDone,
  slotsOf,
  type ProofOutcome,
  type ProofState,
} from './state';

export type WeakWhy =
  | 'missing'
  | 'claim'
  | 'reasons'
  | 'link'
  | 'negation'
  | 'contradicts'
  | 'verdict'
  | 'hr_unused';

export type SoloCheck =
  | { ok: true; route: number }
  | { ok: false; route: number; slot: string; why: WeakWhy; misconceptionId?: string };

/** The spec with its steps replaced by route `i` (0 = the main steps). */
export function routeSpec(p: ProofSpec, i: number): ProofSpec {
  if (i === 0) {
    return p;
  }
  const steps: StepSpec[] | undefined = p.routes[i - 1];
  if (!steps) {
    return p;
  }
  switch (p.shape) {
    case 'chain':
    case 'true_false':
    case 'contradiction':
      return { ...p, steps };
    default:
      return p;
  }
}

function checkOne(p: ProofSpec, s: ProofState, route: number): SoloCheck {
  for (const slot of slotsOf(p)) {
    if (slotDone(slot, s)) {
      continue;
    }
    switch (slot.kind) {
      case 'step': {
        const claim = s.claims[slot.key];
        if (!claim) {
          return { ok: false, route, slot: slot.key, why: 'missing' };
        }
        return claim.ok
          ? { ok: false, route, slot: slot.key, why: 'reasons' }
          : { ok: false, route, slot: slot.key, why: 'claim' };
      }
      case 'link':
        return { ok: false, route, slot: slot.key, why: 'link' };
      case 'negation':
        return { ok: false, route, slot: slot.key, why: 'negation' };
      case 'contradicts':
        return { ok: false, route, slot: slot.key, why: 'contradicts' };
      case 'verdict':
        return { ok: false, route, slot: slot.key, why: 'verdict' };
    }
  }
  if (p.shape === 'induction') {
    const used = p.heredity.some(h => (s.reasons[h.id] ?? []).includes('hr'));
    if (!used) {
      return {
        ok: false,
        route,
        slot: p.heredity[0]?.id ?? 'heredity',
        why: 'hr_unused',
        misconceptionId: SLIP.hrUnused,
      };
    }
  }
  return { ok: true, route };
}

/** How far a route got: its index of the first weak slot (all = done). */
function reach(p: ProofSpec, s: ProofState): number {
  const slots = slotsOf(p);
  const i = slots.findIndex(slot => !slotDone(slot, s));
  return i === -1 ? slots.length : i;
}

/** Checks every accepted route and keeps the one he followed furthest. */
export function soloCheck(p: ProofSpec, s: ProofState): SoloCheck {
  let best: { check: SoloCheck; reach: number } | null = null;
  for (let i = 0; i <= p.routes.length; i++) {
    const spec = routeSpec(p, i);
    const check = checkOne(spec, s, i);
    if (check.ok) {
      return check;
    }
    const r = reach(spec, s);
    if (!best || r > best.reach) {
      best = { check, reach: r };
    }
  }
  return best!.check;
}

/** After a right proof: another accepted route to show, if there is one. */
export function otherRoute(p: ProofSpec, used: number): number | null {
  const total = p.routes.length + 1;
  for (let i = 0; i < total; i++) {
    if (i !== used) {
      return i;
    }
  }
  return null;
}

/**
 * What « Vérifier ma preuve » says on the first weak slot, as the Pas à pas
 * outcome of that slot: an empty step, « Vrai, mais pas assez » with what is
 * missing, or the error a wrong claim or reason names.
 */
export function weakOutcome(
  p: ProofSpec,
  s: ProofState,
  check: Extract<SoloCheck, { ok: false }>,
): ProofOutcome {
  const slot = slotsOf(routeSpec(p, check.route)).find(
    x => x.key === check.slot,
  );
  const wrong = (misconceptionId: string): ProofOutcome => ({
    result: 'wrong',
    slot: check.slot,
    misconceptionId,
  });
  switch (check.why) {
    case 'missing':
      return { result: 'empty', slot: check.slot };
    case 'claim': {
      const claim = slot?.kind === 'step' ? slot.step.claim : undefined;
      const picked = s.claims[check.slot]?.value;
      const card =
        claim?.kind === 'pick'
          ? claim.cards.find(c => c.id === picked)
          : undefined;
      return wrong(card?.misconceptionId ?? SLIP.claimWrong);
    }
    case 'reasons':
    case 'contradicts': {
      const spec =
        slot?.kind === 'step'
          ? slot.step.reasons
          : slot?.kind === 'contradicts'
            ? slot.reasons
            : undefined;
      const v = spec ? judgeReasons(spec, s.reasons[check.slot] ?? []) : null;
      if (v?.kind === 'not_enough') {
        return { result: 'not_enough', slot: check.slot, missing: v.missing };
      }
      if (v?.kind === 'wrong') {
        return wrong(v.misconceptionId);
      }
      return { result: 'empty', slot: check.slot };
    }
    case 'link':
      return s.links[check.slot] === undefined
        ? { result: 'empty', slot: check.slot }
        : wrong(SLIP.linkOneWay);
    case 'negation':
      return s.negation === undefined
        ? { result: 'empty', slot: check.slot }
        : wrong(SLIP.negationWrong);
    case 'verdict':
      return s.verdict === undefined
        ? { result: 'empty', slot: check.slot }
        : wrong(SLIP.verdictWrong);
    case 'hr_unused':
      return wrong(check.misconceptionId ?? SLIP.hrUnused);
  }
}
