/**
 * « Ma copie » of a proof chain (D100, D115): the French text a corrector
 * expects on the bac copy, built from the steps he did and the reasons he
 * picked. Numbered by step, so each number points back to the chain.
 */
import { reasonById } from '../content/reasons';
import { kindOf } from './judge';
import type { ProofSpec, ReasonRef } from './schema';
import { slotDone, slotsOf, type ProofState, type Slot } from './state';

export interface CopyLine {
  /** The step's number in the chain (0 for a line with no step). */
  n: number;
  slot: string;
  text: string;
}

export interface ProofCopy {
  lines: readonly CopyLine[];
  /** The conclusion, written once every slot is done. */
  conclusion: string | null;
}

/** « d'après le théorème de la bijection et l'étape 2 ». */
export function reasonsText(
  refs: readonly ReasonRef[],
  stepNumber: (id: string) => number | undefined,
): string {
  const names = refs
    .filter(r => kindOf(r) !== 'calc')
    .map(r => nameOf(r, stepNumber))
    .filter((x): x is string => x !== null);
  if (names.length === 0) {
    return '';
  }
  const joined =
    names.length === 1
      ? names[0]!
      : `${names.slice(0, -1).join(', ')} et ${names[names.length - 1]!}`;
  return `d’après ${joined}`;
}

function nameOf(
  ref: ReasonRef,
  stepNumber: (id: string) => number | undefined,
): string | null {
  switch (kindOf(ref)) {
    case 'earlier_step': {
      const n = stepNumber(ref.slice('step:'.length));
      return n === undefined ? null : `l’étape ${n}`;
    }
    case 'earlier_question':
      return `la question ${ref.slice('q:'.length)}`;
    case 'statement':
      return 'l’énoncé';
    case 'hypothesis':
      return 'l’hypothèse de récurrence';
    case 'calc':
      return null;
    case 'theorem': {
      const card = reasonById(ref);
      if (!card) {
        return null;
      }
      return lowerFirst(card.short);
    }
  }
}

/**
 * « Théorème de Gauss » → « le théorème de Gauss »; other titles are only
 * lowered (« Dérivable implique continue » → « dérivable implique
 * continue »): no card title starts with a name. An acronym (« TVI ») stays.
 */
function lowerFirst(short: string): string {
  const first = short.split(' ')[0] ?? '';
  const common = /^(Théorème|Propriété|Définition|Opérations|Corollaire|Relation|Limite|Dérivée|Somme|Produit|Composée|Image|Signe|Positivité|Linéarité|Croissance|Encadrement|Calcul|Forme|Formule)$/;
  if (!common.test(first)) {
    const acronym = /^\p{Lu}{2}/u.test(short);
    return acronym ? short : short.charAt(0).toLowerCase() + short.slice(1);
  }
  const lower = short.charAt(0).toLowerCase() + short.slice(1);
  const art = /^[aeiouhéè]/i.test(lower) ? 'l’' : /s$/.test(first) ? 'les ' : 'la ';
  return first === 'Théorème' || first === 'Corollaire' || first === 'Calcul' || first === 'Produit'
    ? `le ${lower}`
    : `${art}${lower}`;
}

export function copyOf(p: ProofSpec, s: ProofState): ProofCopy {
  const slots = slotsOf(p);
  const numbers = new Map<string, number>();
  let n = 0;
  for (const slot of slots) {
    if (slot.kind === 'step') {
      n += 1;
      numbers.set(slot.key, n);
    }
  }
  const stepNumber = (id: string) => numbers.get(id);
  const lines: CopyLine[] = [];
  for (const slot of slots) {
    if (!slotDone(slot, s)) {
      continue;
    }
    const text = lineOf(p, slot, s, stepNumber);
    if (text) {
      lines.push({ n: numbers.get(slot.key) ?? 0, slot: slot.key, text });
    }
  }
  const complete = slots.every(slot => slotDone(slot, s));
  return { lines, conclusion: complete ? p.goal : null };
}

function lineOf(
  p: ProofSpec,
  slot: Slot,
  s: ProofState,
  stepNumber: (id: string) => number | undefined,
): string | null {
  switch (slot.kind) {
    case 'step': {
      const why = reasonsText(s.reasons[slot.key] ?? [], stepNumber);
      const base = slot.step.copy;
      const withWhy = base.includes('{car}')
        ? base.replace('{car}', why)
        : why
          ? `${base} (${why})`
          : base;
      const label = slot.label ? `Si ${slot.label} : ` : '';
      const link =
        p.shape === 'equiv' ? linkBefore(p, slot.key, s) : '';
      return `${label}${link}${withWhy}`.replace(/\s+/g, ' ').trim();
    }
    case 'link':
      return null;
    case 'negation': {
      const card = slot.cards.find(c => c.id === s.negation?.card);
      return card ? card.text : null;
    }
    case 'contradicts': {
      const why = reasonsText(s.reasons.contradicts ?? [], stepNumber);
      return why ? `C’est absurde, ${why}.` : 'C’est absurde.';
    }
    case 'verdict':
      return s.verdict?.value ? 'L’affirmation est vraie.' : 'L’affirmation est fausse.';
  }
}

function linkBefore(p: ProofSpec, stepKey: string, s: ProofState): string {
  if (p.shape !== 'equiv') {
    return '';
  }
  const i = p.steps.findIndex(x => x.id === stepKey);
  if (i <= 0) {
    return '';
  }
  const link = s.links[`link:${i - 1}`];
  return link === 'iff' ? '⇔ ' : link === 'implies' ? '⇒ ' : '';
}
