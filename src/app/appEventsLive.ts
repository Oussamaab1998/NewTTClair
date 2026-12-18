/**
 * The app's one AppEvents (src/app/appEvents.ts), wired to the phone: the
 * settings store, its own event store (`tteclair-app-events`), AppState, the global JavaScript error
 * handler and the explanations language. Started once in App.tsx.
 */
import { AppState } from 'react-native';

import { explainLanguage, onExplainLanguageChange } from '../i18n/explain';
import { appStore } from '../storage/appStore';
import type { ScreenName } from '../telemetry/events';
import { appLifeEventStore } from './appEventStore';
import { createAppEvents, type AppDraft, type AppEvents } from './appEvents';

let live: AppEvents | null = null;
let started = false;

export function appEvents(): AppEvents {
  live ??= createAppEvents({
    kv: appStore(),
    sink: appLifeEventStore(),
    now: () => Date.now(),
    newId: () =>
      `ev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
  });
  return live;
}

type Handler = (error: unknown, isFatal?: boolean) => void;
type ErrorUtilsLike = {
  getGlobalHandler(): Handler;
  setGlobalHandler(h: Handler): void;
};

/** Once at launch (App.tsx). Never throws. */
export function startAppEvents(): void {
  if (started) {
    return;
  }
  started = true;
  try {
    const ev = appEvents();
    ev.open();
    let state = AppState.currentState;
    AppState.addEventListener('change', next => {
      try {
        if (next === 'active' && state !== 'active') {
          ev.foreground();
        } else if (next === 'background' && state !== 'background') {
          ev.background();
        }
        state = next;
      } catch {
        // Never in the way.
      }
    });
    const eu = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
    if (eu) {
      const previous = eu.getGlobalHandler();
      eu.setGlobalHandler((error, isFatal) => {
        try {
          ev.error(error, isFatal === true);
        } catch {
          // The error goes on to React Native as before.
        }
        previous(error, isFatal);
      });
    }
    onExplainLanguageChange(() => {
      ev.record({ t: 'setting', name: 'explain_language', choice: explainLanguage() });
    });
  } catch {
    // No decision data this run; the app is unchanged.
  }
}

/** A screen of the home stack (LessonScreen). Never throws. */
export function noteHomeScreen(
  name: ScreenName,
  o?: { exerciseId?: string | null; part?: string | null; chapter?: string | null },
): void {
  try {
    appEvents().homeScreen(name, o);
  } catch {
    // Never in the way.
  }
}

/** A tab shown (MainTabs). Never throws. */
export function noteTab(tab: 'home' | 'formulas' | 'bac' | 'mistakes'): void {
  try {
    appEvents().tab(tab);
  } catch {
    // Never in the way.
  }
}

/** Any app-level event (onboarding, setting). Never throws. */
export function noteAppEvent(draft: AppDraft): void {
  try {
    appEvents().record(draft);
  } catch {
    // Never in the way.
  }
}

/** The app restarts itself on purpose (night mode). Never throws. */
export function noteClosing(): void {
  try {
    appEvents().closing();
  } catch {
    // Never in the way.
  }
}
