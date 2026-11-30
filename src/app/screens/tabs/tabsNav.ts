/**
 * Lets a screen inside a tab open another tab (the home's « Mes erreurs » and
 * « Formules » tiles, docs/REDESIGN_PLAN.md stage 2). Null outside the tabs
 * (tests, the old lesson): those tiles do not show then.
 */
import { createContext, useContext } from 'react';

export type TabName = 'home' | 'bac' | 'formulas' | 'errors';

export const TabsNav = createContext<((tab: TabName) => void) | null>(null);

export const useTabsNav = () => useContext(TabsNav);
