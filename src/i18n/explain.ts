/**
 * The language of the tutor's explanations (owner, 2026-11-27, «Switch +
 * clearer derja»; canvas «Derja ou français simple», D114): derja (the
 * default) or simple French. One choice per student, asked at onboarding and
 * changed at any time with «Derja | FR» on the lesson board.
 *
 * It switches the tutor's words only:
 * - a sentence's `simple` twin (`RichSchema`, src/content/schema.ts) instead
 *   of its derja runs, where the content has one (else the derja stays);
 * - the app's texts (i18next goes to `fr`).
 *
 * The exam's French, the math and the app frame (already French, D96) stay.
 * Every view reads it live (`useExplainLanguage`): no restart.
 */
import { useSyncExternalStore } from 'react';

import i18n from './index';
import type { KeyValueStore } from '../storage/kv';

export type ExplainLanguage = 'ar' | 'fr';

/** Where the choice is kept (absent: never chosen, derja). */
export const EXPLAIN_KEY = 'explain.language.v1';

let current: ExplainLanguage = 'ar';
let keep: KeyValueStore | null = null;
const listeners = new Set<() => void>();

const parse = (v: string | undefined): ExplainLanguage | null =>
  v === 'fr' ? 'fr' : v === 'ar' ? 'ar' : null;

function apply(lang: ExplainLanguage): void {
  current = lang;
  const locale = lang === 'fr' ? 'fr' : 'ar-TN';
  if (i18n.language !== locale) {
    i18n.changeLanguage(locale).catch(() => {
      // Resources are bundled: the change cannot fail; the sentences' twins still switch.
    });
  }
  listeners.forEach(l => l());
}

/** The language now (derja until he chooses). */
export function explainLanguage(): ExplainLanguage {
  return current;
}

/**
 * At launch: his saved choice, and the store later choices are kept in.
 * A store that cannot be read leaves derja.
 */
export function initExplainLanguage(store: KeyValueStore): void {
  keep = store;
  let saved: ExplainLanguage | null = null;
  try {
    saved = parse(store.getString(EXPLAIN_KEY));
  } catch {
    saved = null;
  }
  apply(saved ?? 'ar');
}

/** He chose (onboarding, the board's «Derja | FR»): kept, and every view follows. */
export function setExplainLanguage(lang: ExplainLanguage): void {
  try {
    keep?.set(EXPLAIN_KEY, lang);
  } catch {
    // The choice still applies now; it is only not kept for the next launch.
  }
  if (lang !== current) {
    apply(lang);
  }
}

/** Whether he has chosen already (onboarding asks once). */
export function hasChosenExplainLanguage(store: KeyValueStore): boolean {
  try {
    return parse(store.getString(EXPLAIN_KEY)) !== null;
  } catch {
    return false;
  }
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Told after each change of language (the decision data's `setting` event). Returns the unsubscribe. */
export function onExplainLanguageChange(l: () => void): () => void {
  return subscribe(l);
}

/** The language, live: a view re-renders when he switches. */
export function useExplainLanguage(): ExplainLanguage {
  return useSyncExternalStore(subscribe, explainLanguage, explainLanguage);
}
