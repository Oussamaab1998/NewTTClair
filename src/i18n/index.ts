import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import arTN from './ar-TN.json';
import fr from './fr.json';
import formulasArTN from './formulas/ar-TN.json';
import formulasFr from './formulas/fr.json';
import navArTN from './nav/ar-TN.json';
import navFr from './nav/fr.json';
import pushArTN from './push/ar-TN.json';
import pushFr from './push/fr.json';
import openingsArTN from './openings/ar-TN.json';
import openingsFr from './openings/fr.json';

export const LOCALES = ['ar-TN', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];

/**
 * «Formules» (docs/FORMULAS_PLAN.md), the bottom tabs (`nav`) and the push
 * notifications' sheet (`push`, docs/PUSH_PLAN.md §4) and the openings' tag and
 * card (`openings`, docs/ADMIN_DASHBOARD_PLAN.md §2b) keep their words in their
 * own namespaces.
 */
export const resources = {
  'ar-TN': { translation: arTN, formulas: formulasArTN, nav: navArTN, push: pushArTN, openings: openingsArTN },
  fr: { translation: fr, formulas: formulasFr, nav: navFr, push: pushFr, openings: openingsFr },
} as const;

export function isRtlLocale(locale: Locale): boolean {
  return locale === 'ar-TN';
}

// Resources are bundled, so init is synchronous (initAsync: false).
i18next.use(initReactI18next).init({
  resources,
  lng: 'ar-TN',
  fallbackLng: 'fr',
  initAsync: false,
  interpolation: { escapeValue: false },
});

export default i18next;
