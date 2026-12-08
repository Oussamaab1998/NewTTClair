/**
 * Every error the board can name in an exercise (docs/MISTAKES_PLAN.md):
 * the slips of its method graphs (their own roads and their traps), the
 * known wrong values of its content, and the cards that carry a
 * misconception. «Mes erreurs» shows an error with its French `title` and
 * `why`; words.test.ts checks they are written for these.
 */
import type { LoadedExercise, ResolvedAnswer } from '../content/loader';
import { LIMIT_SLIPS, type LimitSpec } from '../method/limitLine';
import type { RelationSpec } from '../method/relationLine';

/** The slips a limit step's judge can name (src/method/limitLine.ts), with the content's own. */
function limitSlipsOf(l: LimitSpec | undefined): string[] {
  if (!l) {
    return [];
  }
  return [
    ...LIMIT_SLIPS,
    ...l.knownWrong.map(w => w.id),
    ...l.valueSlips.map(v => v.id),
    ...l.lemmas.flatMap(x => x.slips.map(v => v.id)),
  ];
}

/** The slips a relation step's judge can name (src/method/relationLine.ts). */
function relationSlipsOf(r: RelationSpec | undefined): string[] {
  if (!r) {
    return [];
  }
  switch (r.kind) {
    case 'claim':
      return [
        'ineq_false_somewhere',
        'strict_needed',
        'ineq_direction',
        'ineq_strict',
        'iff_only_implies',
        ...r.knownWrong.map(w => w.id),
      ];
    case 'equiv':
      return [
        'ineq_direction',
        'ineq_strict',
        'iff_only_implies',
        'ineq_false_somewhere',
        ...(r.set ? ['set_outside_domain'] : []),
      ];
    case 'signs':
      return [];
    case 'alpha':
      return ['alpha_outside'];
    case 'numbers':
      return [];
  }
}

export function namedErrors(loaded: LoadedExercise, raw: unknown): string[] {
  const ids = new Set<string>();
  for (const a of loaded.answers.values()) {
    const answer = a as ResolvedAnswer;
    if (answer.kind !== 'method' || !('table' in answer)) {
      continue;
    }
    for (const c of [...answer.table.kept, ...(answer.table.traps ?? [])]) {
      ids.add(`mut.${c.id}`);
    }
    for (const x of answer.extra) {
      ids.add(x.misconceptionId);
    }
    // A step written with relations or limits names the slips of its judge
    // (relationLine.ts, limitLine.ts).
    for (const n of answer.graph.nodes) {
      for (const id of [
        ...relationSlipsOf(n.relation),
        ...limitSlipsOf(n.limit),
      ]) {
        ids.add(`mut.${id}`);
      }
    }
  }
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) {
      v.forEach(walk);
    } else if (v && typeof v === 'object') {
      const id = (v as { misconceptionId?: unknown }).misconceptionId;
      if (typeof id === 'string') {
        ids.add(id);
      }
      Object.values(v).forEach(walk);
    }
  };
  walk(raw);
  return [...ids].sort();
}
