import './src/i18n';

import React, { useEffect, useState } from 'react';
import { Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AccountProvider } from './src/account/AccountProvider';
import type { AccountService } from './src/account/service';
import { appAccountBackend } from './src/account/supabaseBackend';
import { supabaseAccountService } from './src/account/supabaseService';
import { startBackend } from './src/backend';
import { startEventsUpload } from './src/app/eventsUpload';
import { startAppEvents } from './src/app/appEventsLive';
import { appEventStore } from './src/app/appEventStore';
import { appLessons } from './src/app/lessons/appLessons';
import { AnalysisDemoScreen } from './src/app/screens/AnalysisDemoScreen';
import { BidiTestScreen } from './src/app/screens/BidiTestScreen';
import { LessonUiDemoScreen } from './src/app/screens/LessonUiDemoScreen';
import {
  PROBABILITY_DEMO_COMPONENTS,
  ProbabilityDemoScreen,
} from './src/app/screens/ProbabilityDemoScreen';
import { WorksheetDemoScreen } from './src/app/screens/WorksheetDemoScreen';
import { FormulasDemoScreen } from './src/app/screens/formulas/FormulasDemoScreen';
import { MainTabs } from './src/app/screens/tabs/MainTabs';
import { AppSplash } from './src/app/splash/AppSplash';
import { setDevTools, useDevTools } from './src/app/devFlags';
import type * as DevOnly from './src/app/dev';
import { initExplainLanguage, setExplainLanguage } from './src/i18n/explain';
import { appStore } from './src/storage/appStore';
import type { KeyValueStore } from './src/storage/kv';
import { theme } from './src/theme';

type Tab =
  | 'lesson'
  | 'demo'
  | 'proba'
  | 'analyse'
  | 'sheet'
  | 'formulas'
  | 'bidi';
const TABS: readonly Tab[] = [
  'lesson',
  'demo',
  'proba',
  'analyse',
  'sheet',
  'formulas',
  'bidi',
];
/** The worksheet tab's label lives in its own namespace (plan v2, track C). */
const tabLabel = (name: Exclude<Tab, 'formulas'>) =>
  name === 'sheet' ? ('worksheet.tab' as const) : (`app.tab.${name}` as const);

/** Debug builds only; `__DEV__` is false in release, so Metro drops the require. */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('./src/app/dev') as typeof DevOnly)
  : null;

/** `-devTab` / `-devComponent` launch arguments (screenshots without taps). */
function launchTab(): Tab | null {
  const tab = devOnly?.devTabAtLaunch();
  if (tab && (TABS as readonly string[]).includes(tab)) {
    return tab as Tab;
  }
  const component = devOnly?.devComponentAtLaunch()?.split('#')[0];
  if (!component) {
    return null;
  }
  return PROBABILITY_DEMO_COMPONENTS.includes(component) ? 'proba' : 'analyse';
}

function Root() {
  const { t } = useTranslation();
  // «Formules» keeps its words in its own namespace (docs/FORMULAS_PLAN.md).
  const { t: tf } = useTranslation('formulas');
  const insets = useSafeAreaInsets();
  const [atLaunch] = useState(launchTab);
  const [tab, setTab] = useState<Tab>(atLaunch ?? 'lesson');
  // Dev mode is off on every launch; on only with `-devMode on`, a dev tab
  // argument, or a 2 s press on the screen title (that run only).
  useEffect(() => {
    if (atLaunch || devOnly?.devModeAtLaunch()) {
      setDevTools(true);
    }
  }, [atLaunch]);
  const devTools = useDevTools();
  const shown: Tab = devTools ? tab : 'lesson';
  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      {/* BidiTestScreen handles its own top inset. */}
      <View
        style={[styles.screen, shown !== 'bidi' && { paddingTop: insets.top }]}
      >
        {shown === 'lesson' && <MainTabs />}
        {shown === 'demo' && <LessonUiDemoScreen />}
        {shown === 'proba' && <ProbabilityDemoScreen />}
        {shown === 'analyse' && <AnalysisDemoScreen />}
        {shown === 'sheet' && <WorksheetDemoScreen />}
        {shown === 'formulas' && <FormulasDemoScreen />}
        {shown === 'bidi' && <BidiTestScreen />}
      </View>
      {devTools && (
        <View style={styles.tabs}>
          {TABS.map(name => (
            <Pressable
              key={name}
              onPress={() => setTab(name)}
              style={[styles.tab, tab === name && styles.tabActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === name }}
              testID={`tab-${name}`}
            >
              <Text style={styles.tabText}>
                {name === 'formulas' ? tf('tab') : t(tabLabel(name))}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

/**
 * The account and its lock (D95, docs/ACCOUNTS_PLAN.md): on in debug builds
 * only for now. Debug talks to the real server on Supabase
 * (docs/BACKEND_PLAN.md §2), or to the fake one with `-devAccountServer
 * fake` or `-devAccount full|guest` (it holds its codes in clear, so it is
 * never bundled in release). Release: no provider, everything open as
 * before, until the owner turns the lock on for students.
 * `-devAccount guest|full|reset` is applied to the store before the
 * provider reads it.
 */
function Accounts({ children }: { children: React.ReactNode }) {
  const [wiring] = useState<{
    store: KeyValueStore;
    service: AccountService;
  } | null>(() => {
    if (!devOnly) {
      return null;
    }
    const store = appStore();
    devOnly.applyDevAccountAtLaunch(store);
    const backend =
      devOnly.devAccountServerAtLaunch() === 'supabase'
        ? appAccountBackend()
        : null;
    return {
      store,
      service: backend
        ? supabaseAccountService(backend, {
            log: m => console.log(`[account] ${m}`),
          })
        : devOnly.fakeAccountService(store),
    };
  });
  if (!wiring) {
    return <>{children}</>;
  }
  return (
    <AccountProvider
      service={wiring.service}
      store={wiring.store}
      eventSink={appEventStore()}
    >
      {children}
    </AccountProvider>
  );
}

function App() {
  // His explanations' language, before the first screen draws (D114).
  useState(() => {
    try {
      initExplainLanguage(appStore());
    } catch {
      // No store: derja, as before.
    }
    // Downloaded lessons come first in the catalogue (docs/BACKEND_PLAN.md §6.10).
    try {
      appLessons();
    } catch {
      // No store: the app's own lessons.
    }
    // The invisible guest signs in to Supabase in the background (§6.12).
    startBackend();
    // Decision data: the stored events go up in the background (docs/EVENTS_PLAN.md).
    startEventsUpload();
    const devLang = devOnly?.devExplainAtLaunch();
    if (devLang) {
      setExplainLanguage(devLang);
    }
    // Decision data: open, front / background, screens, errors (docs/EVENTS_PLAN.md §5.1).
    startAppEvents();
    return true;
  });
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar barStyle={theme.statusBar} />
        <Accounts>
          <Root />
        </Accounts>
        {/* Over the first screen until it has drawn itself and faded (D108). */}
        <AppSplash />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.backgroundRoot },
  screen: { flex: 1 },
  tabs: {
    flexDirection: 'row-reverse',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.color.borderDefault,
  },
  tab: {
    flex: 1,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    borderTopWidth: theme.border.thick,
    borderTopColor: theme.color.actionPrimary,
  },
  tabText: { fontSize: theme.font.size.small },
});

export default App;
