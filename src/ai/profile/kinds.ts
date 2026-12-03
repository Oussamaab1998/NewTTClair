/**
 * What helps HIM when he is stuck (D125, docs/HELP_KINDS_PLAN.md stage 3):
 * levels 1 and 2 of «Je ne sais pas» come in three kinds, and the profile
 * learns which one lets him find the step on his own right after.
 *
 * - A reading of a kind starts when a level opens on it (or he switches to
 *   it) and ends at his next act on the step: «helped» when that act settles
 *   the step (his line or card is right; the engine judges it, never the AI),
 *   «missed» when it is a wrong try or he opens the next level.
 * - The profile keeps, per kind, how many readings ended and how many helped.
 * - A kind leads once its «helped» count is ahead of each other kind by 2
 *   (owner, choice 7). Before that, his warm-up answer comes first, then
 *   Dessin → Exemple → Règle. A kind he fixed in his profile always comes
 *   first; the counts go on but do not change the order.
 * Pure: the board and the screens load and save the profile around these.
 */
import {
  EXPLANATION_KINDS,
  type ExplanationKind,
} from '../../content/help/schema';
import type { ConductorState } from '../../hybrid/conductor/types';
import type { ExplainPrefs, KindCounts, StudentProfile } from './profile';

/** Why a kind comes first: shown to him in one line (none for `default`). */
export type KindWhy = 'default' | 'profile' | 'warmup' | 'chosen';

export interface KindOrder {
  /** The three kinds, the one that opens first at the head. */
  order: readonly ExplanationKind[];
  why: KindWhy;
}

export const DEFAULT_KIND_ORDER: KindOrder = {
  order: EXPLANATION_KINDS,
  why: 'default',
};

/** How far ahead a kind's «helped» count must be to lead (owner, choice 7). */
export const LEAD_BY = 2;

/** His answer to the warm-up question: a kind, or «Je ne sais pas encore». */
export type WarmupKindAnswer = ExplanationKind | 'unsure';

const front = (k: ExplanationKind): KindOrder['order'] => [
  k,
  ...EXPLANATION_KINDS.filter(x => x !== k),
];

const zero = (): KindCounts => ({
  picture: { shown: 0, helped: 0 },
  example: { shown: 0, helped: 0 },
  rule: { shown: 0, helped: 0 },
});

/** The kind whose «helped» count is ahead of each other one by LEAD_BY, if any. */
export function leadKind(
  counts: KindCounts | undefined,
): ExplanationKind | null {
  if (!counts) {
    return null;
  }
  for (const k of EXPLANATION_KINDS) {
    const mine = counts[k].helped;
    if (
      EXPLANATION_KINDS.every(
        j => j === k || mine >= counts[j].helped + LEAD_BY,
      )
    ) {
      return k;
    }
  }
  return null;
}

/** The order levels 1 and 2 open in for him, and why. */
export function kindOrder(p: StudentProfile | null): KindOrder {
  const e = p?.explain;
  if (e?.first) {
    return { order: front(e.first), why: 'chosen' };
  }
  const lead = leadKind(e?.counts);
  if (lead) {
    return { order: front(lead), why: 'profile' };
  }
  if (e?.warmup && e.warmup !== 'unsure') {
    return { order: front(e.warmup), why: 'warmup' };
  }
  return DEFAULT_KIND_ORDER;
}

const withExplain = (
  p: StudentProfile,
  f: (e: ExplainPrefs) => ExplainPrefs,
): StudentProfile => ({ ...p, explain: f(p.explain ?? {}) });

/** A reading of `kind` ended: counted, and as a help when `helped`. Pure. */
export function applyKindOutcome(
  p: StudentProfile,
  kind: ExplanationKind,
  helped: boolean,
): StudentProfile {
  return withExplain(p, e => {
    const counts = e.counts ? JSON.parse(JSON.stringify(e.counts)) : zero();
    const c = (counts as KindCounts)[kind];
    c.shown += 1;
    if (helped) {
      c.helped += 1;
    }
    return { ...e, counts };
  });
}

/** «Commencer toujours par»: a kind, or null for «Automatique». Pure. */
export function setFirstKind(
  p: StudentProfile,
  kind: ExplanationKind | null,
): StudentProfile {
  return withExplain(p, e => {
    const rest = { ...e };
    delete rest.first;
    return kind === null ? rest : { ...rest, first: kind };
  });
}

/** His answer to «Quand tu bloques en maths, qu'est-ce qui t'aide le plus ?». Pure. */
export function setWarmupKind(
  p: StudentProfile,
  answer: WarmupKindAnswer,
): StudentProfile {
  return withExplain(p, e => ({ ...e, warmup: answer }));
}

/** Has he been asked the warm-up question (answered or «pas encore»)? */
export const warmupKindAsked = (p: StudentProfile | null): boolean =>
  p?.explain?.warmup !== undefined;

export type KindOutcome = 'helped' | 'missed';

/**
 * What his act did to the kind he was reading on the step he was on: null
 * while the reading goes on (no level 1 or 2 open, or nothing judged yet).
 */
export function kindOutcome(
  prev: ConductorState,
  next: ConductorState,
): KindOutcome | null {
  const level = prev.progress.ladder ?? 0;
  if ((level !== 1 && level !== 2) || prev.done) {
    return null;
  }
  const frame = prev.route[prev.at];
  if (next.done || next.at !== prev.at || next.route[next.at] !== frame) {
    return 'helped';
  }
  if ((next.progress.ladder ?? 0) > level) {
    return 'missed';
  }
  if (next.progress.attempts > prev.progress.attempts) {
    return 'missed';
  }
  return null;
}

const KIND_NAME: Record<ExplanationKind, string> = {
  picture: 'a picture (a curve, a figure, a tree)',
  example: 'small numbers first (a worked example)',
  rule: 'the rule written cleanly, line by line',
};

/** The model-facing words for a kind (the help prompt, the digest). */
export const kindForModel = (k: ExplanationKind): string => KIND_NAME[k];

/** The tutor's line on what helps him (null: nothing known yet). */
export function kindDigestLine(p: StudentProfile | null): string | null {
  const e = p?.explain;
  if (!e || (!e.counts && !e.first && !e.warmup)) {
    return null;
  }
  const order = kindOrder(p);
  const parts: string[] = [];
  if (e.counts) {
    parts.push(
      EXPLANATION_KINDS.map(
        k => `${k} helped ${e.counts![k].helped} of ${e.counts![k].shown}`,
      ).join(', '),
    );
  }
  const why: Record<KindWhy, string> = {
    chosen: 'he chose it in his profile',
    profile: `it helped him most (ahead by ${LEAD_BY})`,
    warmup: 'his warm-up answer',
    default: 'no evidence yet',
  };
  const head = order.order[0]!;
  parts.push(
    order.why === 'default'
      ? 'no kind leads yet'
      : `start with ${kindForModel(head)}: ${why[order.why]}`,
  );
  return `What helps him when stuck (engine-measured: a kind «helped» when his next try on the step was right): ${parts.join(
    '; ',
  )}.`;
}
