import 'i18next';

import type fr from './fr.json';
import type formulas from './formulas/fr.json';
import type nav from './nav/fr.json';
import type push from './push/fr.json';
import type openings from './openings/fr.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: {
      translation: typeof fr;
      formulas: typeof formulas;
      nav: typeof nav;
      push: typeof push;
      openings: typeof openings;
    };
  }
}
