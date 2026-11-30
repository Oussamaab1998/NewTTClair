/**
 * The state of a proof chain and the acts that change it (C1, D115). Pure:
 * `applyProofAct` returns the new state and an outcome the board turns into
 * feedback, « Mes erreurs » and an event. A line claim arrives already judged
 * by the board's line judges (`claim_line` carries the verdict).
 *
 * The proof is a list of slots (slotsOf): steps, links of an ⇔ chain, the
 * negation of a proof by contradiction, its « contradiction avec … », the
 * verdict of a true/false. « Pas à pas » opens them one at a time; « J'écris
 * seul » fills them in any order and is checked at the end (solo.ts).
 */
import {
  SLIP,
  judgeLink,
  judgeReasons,
  type MissingKind,
} from './judge';
import type { Link, ProofCard, ProofSpec, ReasonRef, ReasonsSpec, StepSpec } from './schema';

export type StepGroup =
  | 'init'
  | 'heredity'
  | 'analysis'
  | 'synthesis'
  | 'case';

export type Slot =
  | {
      kind: 'step';
      key: string;
      step: StepSpec;
      group?: StepGroup;
      /** A case's label (« x ≡ 3 [5] »). */
      label?: string;
    }
  | { kind: 'link'; key: string; index: number; expected: Link }
  | { kind: 'negation'; key: 'negation'; cards: readonly ProofCard[] }
  | { kind: 'contradicts'; key: 'contradicts'; reasons: ReasonsSpec }
  | { kind: 'verdict'; key: 'verdict'; verdict: boolean };

export function slotsOf(p: ProofSpec): readonly Slot[] {
  const step = (s: StepSpec, group?: StepGroup, label?: string): Slot => ({
    kind: 'step',
    key: s.id,
    step: s,
    ...(group ? { group } : {}),
    ...(label ? { label } : {}),
  });
  switch (p.shape) {
    case 'chain':
      return p.steps.map(s => step(s));
    case 'equiv': {
      const out: Slot[] = [];
      p.steps.forEach((s, i) => {
        if (i > 0) {
          out.push({
            kind: 'link',
            key: `link:${i - 1}`,
            index: i - 1,
            expected: p.links[i - 1] ?? 'iff',
          });
        }
        out.push(step(s));
      });
      return out;
    }
    case 'cases':
      return p.cases.map(c => step(c.step, 'case', c.label));
    case 'induction':
      return [step(p.init, 'init'), ...p.heredity.map(s => step(s, 'heredity'))];
    case 'contradiction':
      return [
        { kind: 'negation', key: 'negation', cards: p.negation },
        ...p.steps.map(s => step(s)),
        { kind: 'contradicts', key: 'contradicts', reasons: p.contradicts },
      ];
    case 'analysis_synthesis':
      return [
        ...p.analysis.map(s => step(s, 'analysis')),
        ...p.synthesis.map(s => step(s, 'synthesis')),
      ];
    case 'true_false':
      return [
        { kind: 'verdict', key: 'verdict', verdict: p.verdict },
        ...p.steps.map(s => step(s)),
      ];
  }
}

export interface ClaimState {
  ok: boolean;
  /** The picked card id, or his line as typed. */
  value: string;
}

export interface ProofState {
  claims: Readonly<Record<string, ClaimState>>;
  /** Reasons he picked, per step key (and `contradicts`). */
  reasons: Readonly<Record<string, readonly ReasonRef[]>>;
  reasonsOk: Readonly<Record<string, boolean>>;
  links: Readonly<Record<string, Link>>;
  linksOk: Readonly<Record<string, boolean>>;
  negation?: { card: string; ok: boolean };
  verdict?: { value: boolean; ok: boolean };
}

export const EMPTY_PROOF: ProofState = {
  claims: {},
  reasons: {},
  reasonsOk: {},
  links: {},
  linksOk: {},
};

export type ProofAct =
  /** A line claim, judged by the board (`ok` from evaluateLine). */
  | {
      t: 'claim_line';
      step: string;
      raw: string;
      ok: boolean;
      misconceptionId?: string;
    }
  | { t: 'claim_pick'; step: string; card: string }
  /** He validates the reasons he picked for a step (or `contradicts`). */
  | { t: 'reasons'; step: string; refs: readonly ReasonRef[] }
  | { t: 'link'; key: string; link: Link }
  | { t: 'negation'; card: string }
  | { t: 'verdict'; value: boolean };

export type ProofOutcome =
  | { result: 'ok'; slot: string }
  | { result: 'wrong'; slot: string; misconceptionId: string }
  /** « Vrai, mais pas assez »: what kind of reason is missing. */
  | { result: 'not_enough'; slot: string; missing: readonly MissingKind[] }
  | { result: 'empty'; slot: string }
  /** Not this slot's turn yet (Pas à pas), or an unknown slot. */
  | { result: 'locked'; slot: string };

export interface ProofStep {
  state: ProofState;
  outcome: ProofOutcome;
}

/** A step is done when its claim is right and its reasons are enough. */
export function slotDone(slot: Slot, s: ProofState): boolean {
  switch (slot.kind) {
    case 'step': {
      const claimOk = s.claims[slot.key]?.ok === true;
      const reasonsOk = slot.step.reasons ? s.reasonsOk[slot.key] === true : true;
      return claimOk && reasonsOk;
    }
    case 'link':
      return s.linksOk[slot.key] === true;
    case 'negation':
      return s.negation?.ok === true;
    case 'contradicts':
      return s.reasonsOk.contradicts === true;
    case 'verdict':
      return s.verdict?.ok === true;
  }
}

/** The first slot not done (Pas à pas opens only this one), or null. */
export function currentSlot(p: ProofSpec, s: ProofState): Slot | null {
  return slotsOf(p).find(slot => !slotDone(slot, s)) ?? null;
}

/** « 2 sur 4 étapes », « 3 sur 5 cas »: steps only (links are not counted). */
export function progress(
  p: ProofSpec,
  s: ProofState,
): { done: number; total: number } {
  const steps = slotsOf(p).filter(x => x.kind === 'step');
  return {
    done: steps.filter(x => slotDone(x, s)).length,
    total: steps.length,
  };
}

/** Every slot done: the conclusion can be written (D115). */
export function proofComplete(p: ProofSpec, s: ProofState): boolean {
  return slotsOf(p).every(slot => slotDone(slot, s));
}

/**
 * Applies one act. `stepwise` (Pas à pas) refuses an act on a later slot;
 * « J'écris seul » passes false and every slot is open.
 */
export function applyProofAct(
  p: ProofSpec,
  s: ProofState,
  act: ProofAct,
  stepwise = true,
): ProofStep {
  const slots = slotsOf(p);
  const key = keyOf(act);
  const slot = slots.find(x => x.key === key);
  const current = currentSlot(p, s);
  if (!slot || (stepwise && current && current.key !== slot.key && !slotDone(slot, s))) {
    return { state: s, outcome: { result: 'locked', slot: key } };
  }

  switch (act.t) {
    case 'claim_line': {
      if (slot.kind !== 'step' || slot.step.claim.kind !== 'line') {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const state: ProofState = {
        ...s,
        claims: { ...s.claims, [key]: { ok: act.ok, value: act.raw } },
      };
      return act.ok
        ? { state, outcome: { result: 'ok', slot: key } }
        : {
            state,
            outcome: {
              result: 'wrong',
              slot: key,
              misconceptionId: act.misconceptionId ?? SLIP.claimWrong,
            },
          };
    }
    case 'claim_pick': {
      if (slot.kind !== 'step' || slot.step.claim.kind !== 'pick') {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const card = slot.step.claim.cards.find(c => c.id === act.card);
      if (!card) {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const ok = card.truth === 'true';
      const state: ProofState = {
        ...s,
        claims: { ...s.claims, [key]: { ok, value: card.id } },
      };
      return ok
        ? { state, outcome: { result: 'ok', slot: key } }
        : {
            state,
            outcome: {
              result: 'wrong',
              slot: key,
              misconceptionId: card.misconceptionId ?? SLIP.claimWrong,
            },
          };
    }
    case 'reasons': {
      const spec =
        slot.kind === 'contradicts'
          ? slot.reasons
          : slot.kind === 'step'
            ? slot.step.reasons
            : undefined;
      if (!spec) {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const v = judgeReasons(spec, act.refs);
      const state: ProofState = {
        ...s,
        reasons: { ...s.reasons, [key]: [...act.refs] },
        reasonsOk: { ...s.reasonsOk, [key]: v.kind === 'ok' },
      };
      switch (v.kind) {
        case 'ok':
          return { state, outcome: { result: 'ok', slot: key } };
        case 'empty':
          return { state, outcome: { result: 'empty', slot: key } };
        case 'not_enough':
          return {
            state,
            outcome: { result: 'not_enough', slot: key, missing: v.missing },
          };
        case 'wrong':
          return {
            state,
            outcome: {
              result: 'wrong',
              slot: key,
              misconceptionId: v.misconceptionId,
            },
          };
      }
      return { state, outcome: { result: 'locked', slot: key } };
    }
    case 'link': {
      if (slot.kind !== 'link') {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const v = judgeLink(slot.expected, act.link);
      const state: ProofState = {
        ...s,
        links: { ...s.links, [key]: act.link },
        linksOk: { ...s.linksOk, [key]: v.kind === 'ok' },
      };
      return v.kind === 'ok'
        ? { state, outcome: { result: 'ok', slot: key } }
        : {
            state,
            outcome: {
              result: 'wrong',
              slot: key,
              misconceptionId: v.misconceptionId,
            },
          };
    }
    case 'negation': {
      if (slot.kind !== 'negation') {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const card = slot.cards.find(c => c.id === act.card);
      if (!card) {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const ok = card.truth === 'true';
      const state: ProofState = { ...s, negation: { card: card.id, ok } };
      return ok
        ? { state, outcome: { result: 'ok', slot: key } }
        : {
            state,
            outcome: {
              result: 'wrong',
              slot: key,
              misconceptionId: card.misconceptionId ?? SLIP.negationWrong,
            },
          };
    }
    case 'verdict': {
      if (slot.kind !== 'verdict') {
        return { state: s, outcome: { result: 'locked', slot: key } };
      }
      const ok = act.value === slot.verdict;
      const state: ProofState = { ...s, verdict: { value: act.value, ok } };
      return ok
        ? { state, outcome: { result: 'ok', slot: key } }
        : {
            state,
            outcome: {
              result: 'wrong',
              slot: key,
              misconceptionId: SLIP.verdictWrong,
            },
          };
    }
  }
}

/** The slot an act is on. */
export function keyOf(act: ProofAct): string {
  switch (act.t) {
    case 'claim_line':
    case 'claim_pick':
    case 'reasons':
      return act.step;
    case 'link':
      return act.key;
    case 'negation':
      return 'negation';
    case 'verdict':
      return 'verdict';
  }
}
