/**
 * The bottom tabs (owner, 2026-11-19, option A): «Accueil», «Bac» (C4,
 * D117: between Accueil and Formules; only for a bac class, owner
 * 2026-11-30, D124), «Formules», «Mes erreurs». The bar shows only on each tab's first screen (the home
 * itself, the formula feed, the error list) and never during onboarding, a
 * lesson, a drill or the Vérif rapide, so a task keeps the whole screen.
 * Order: «Accueil» first, at the left: the French frame reads left to right
 * (docs/REDESIGN_PLAN.md stage 2). The bar floats on the paper as a dark pill;
 * the chosen tab is the highlighter.
 *
 * «Accueil» stays mounted while another tab is open, so a lesson or a list
 * is where he left it. «Formules» and «Mes erreurs» mount when chosen, so
 * they read their record fresh each time.
 */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAccount } from '../../../account/AccountProvider';
import { aiBudget, aiConnection } from '../../aiConnection';
import { noteTab } from '../../appEventsLive';
import { noteFormulaEvent } from '../../toolEvents';
import type { SectionId, Year } from '../../../content/curriculum';
import { appStore } from '../../../storage/appStore';
import { BacFlow } from '../bac/BacFlow';
import type { KeyValueStore } from '../../../storage/kv';
import { theme } from '../../../theme';
import {
  loadStudentClass,
  onStudentClassChange,
} from '../chapters/studentClass';
import { FormulasFlow } from '../formulas/FormulasFlow';
import { liveTeacher, type TeacherAi } from '../hybrid/teacher';
import { LessonScreen } from '../LessonScreen';
import { MistakesFlow } from '../mistakes/MistakesFlow';
import type { PushTap } from '../../../push/data';
import { appPush, finishedExercises, onPushTap, startPush } from '../../../push/live';
import type { Push } from '../../../push/push';
import { PushAskSheet, usePushOffer } from '../push/PushAskSheet';
import { TabIcon } from './icons';
import { TabsNav } from './tabsNav';
import type * as DevOnly from '../../dev';

/** Debug builds only (`-devTeacher canned`); `__DEV__` is false in release, so Metro drops the require. */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../../dev') as typeof DevOnly)
  : null;

export const MAIN_TABS = ['home', 'bac', 'formulas', 'errors'] as const;
export type MainTab = (typeof MAIN_TABS)[number];

/** Without a saved class (the onboarding writes one): Bac Mathématiques. */
const DEFAULT_CLASS: { year: Year; section: SectionId | null } = {
  year: '4s',
  section: 'mathematiques',
};

/** «Bac» is for the bac year only (owner, 2026-11-30, D124): not 1ère, 2ème or 3ème. */
export const BAC_YEAR: Year = '4s';
export const tabsFor = (year: Year): readonly MainTab[] =>
  year === BAC_YEAR ? MAIN_TABS : MAIN_TABS.filter(t => t !== 'bac');

export function MainTabs({
  store,
  initialTab = 'home',
  home,
  teacher,
  push = appPush,
  finished = finishedExercises,
}: {
  store?: KeyValueStore;
  initialTab?: MainTab;
  /** The «Accueil» tab (tests): it reports whether its first screen shows. */
  home?: (onAtHome: (atHome: boolean) => void) => React.ReactNode;
  /** The feed's «TTeClair» (tests pass their own; else the app's live teacher). */
  teacher?: TeacherAi;
  /** Push notifications (tests pass their own; else the app's). */
  push?: () => Push;
  /** His exercises finished to the end (tests pass their own count). */
  finished?: () => number;
}) {
  const kv = useMemo(() => store ?? appStore(), [store]);
  const account = useAccount();
  const [liveTeacherAi] = useState(
    () =>
      teacher ??
      liveTeacher({
        store: kv,
        // The local key (debug) or our AI server (docs/BACKEND_PLAN.md §6.12).
        ...aiConnection(),
        devTeacher: devOnly?.devTeacherAtLaunch() ?? null,
        // The month's AI budget, shared with the lessons (D110).
        budget: aiBudget(kv, account.gate && !account.full),
      }),
  );
  // His class, read again each time it is saved (home, onboarding, account).
  const [studentClass, setStudentClass] = useState(
    () => loadStudentClass(kv) ?? DEFAULT_CLASS,
  );
  useEffect(
    () =>
      onStudentClassChange(() =>
        setStudentClass(loadStudentClass(kv) ?? DEFAULT_CLASS),
      ),
    [kv],
  );
  const tabs = tabsFor(studentClass.year);
  const hasBac = tabs.includes('bac');
  const [chosen, setTab] = useState<MainTab>(initialTab);
  // A class that is not a bac class has no «Bac»: «Accueil» instead.
  const tab: MainTab = chosen === 'bac' && !hasBac ? 'home' : chosen;
  // Decision data: the tab shown (docs/EVENTS_PLAN.md §5.1).
  useEffect(() => {
    noteTab(tab === 'errors' ? 'mistakes' : tab);
  }, [tab]);
  // «Accueil» reports itself (the onboarding comes first); the others start on their list.
  const [atRoot, setAtRoot] = useState<Record<MainTab, boolean>>({
    home: false,
    bac: true,
    formulas: true,
    errors: true,
  });
  // A bac exercise opened from the «Bac» tab: the lesson (under «Accueil»)
  // opens it, and its back button returns to «Bac».
  const [openRequest, setOpenRequest] = useState<{
    exerciseId: string;
    key: number;
  } | null>(null);
  const openFromBac = useCallback((exerciseId: string) => {
    setOpenRequest({ exerciseId, key: Date.now() });
    setTab('home');
  }, []);
  const backToBac = useCallback(() => {
    setOpenRequest(null);
    setTab('bac');
  }, []);
  // A tapped push notification opens its target on «Accueil» (docs/PUSH_PLAN.md §4).
  const [pushRequest, setPushRequest] = useState<{
    tap: PushTap;
    key: number;
  } | null>(null);
  useEffect(() => {
    startPush();
    return onPushTap(tap => {
      setOpenRequest(null);
      setPushRequest({ tap, key: Date.now() });
      setTab('home');
    });
  }, []);
  const report = useCallback(
    (t: MainTab) => (at: boolean) =>
      setAtRoot(r => (r[t] === at ? r : { ...r, [t]: at })),
    [],
  );
  const onHome = useMemo(() => report('home'), [report]);
  const onFormulas = useMemo(() => report('formulas'), [report]);
  const onBac = useMemo(() => report('bac'), [report]);
  const toHome = useCallback(() => setTab('home'), []);
  // The push sheet (mockup A): over the home itself, after a finished exercise.
  const pushAsk = usePushOffer(tab === 'home' && atRoot.home, push, finished);
  const goTab = useCallback(
    (t: MainTab) => {
      if (t === 'bac' && !hasBac) {
        return;
      }
      setTab(t);
      if (t !== 'home') {
        setAtRoot(r => ({ ...r, [t]: true }));
      }
    },
    [hasBac],
  );

  const cls = tab === 'formulas' || tab === 'bac' ? studentClass : null;

  return (
    <TabsNav.Provider value={goTab}>
      <View style={styles.root} testID="main-tabs">
        <View style={[styles.fill, tab !== 'home' && styles.hidden]}>
          {home ? (
            home(onHome)
          ) : (
            <LessonScreen
              home
              onAtHome={onHome}
              openRequest={openRequest}
              onRequestClosed={backToBac}
              pushRequest={pushRequest}
            />
          )}
        </View>
        {tab === 'bac' && cls && (
          <View style={styles.fill}>
            <BacFlow
              store={kv}
              section={cls.section}
              onOpenExercise={openFromBac}
              onAtRoot={onBac}
            />
          </View>
        )}
        {tab === 'formulas' && cls && (
          <View style={styles.fill}>
            <FormulasFlow
              store={kv}
              year={cls.year}
              section={cls.section}
              teacher={liveTeacherAi}
              onAtRoot={onFormulas}
              onEvent={noteFormulaEvent}
            />
          </View>
        )}
        {tab === 'errors' && (
          <View style={styles.fill}>
            <MistakesFlow store={kv} onClose={toHome} />
          </View>
        )}
        {atRoot[tab] && <TabBar tabs={tabs} tab={tab} onTab={goTab} />}
        <PushAskSheet {...pushAsk} />
      </View>
    </TabsNav.Provider>
  );
}

function TabBar({
  tabs,
  tab,
  onTab,
}: {
  tabs: readonly MainTab[];
  tab: MainTab;
  onTab: (t: MainTab) => void;
}) {
  const { t } = useTranslation('nav');
  return (
    <View style={styles.barWrap}>
      <View
        style={styles.bar}
        accessibilityRole="tablist"
        accessibilityLabel={t('tabs.a11y')}
      >
        {tabs.map(name => {
          const on = name === tab;
          const color = on ? theme.color.ink : theme.color.onInk.muted;
          return (
            <Pressable
              key={name}
              style={({ pressed }) => [
                styles.tab,
                on && styles.tabOn,
                pressed && styles.pressed,
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t(`tabs.${name}`)}
              testID={`main-tab-${name}`}
              onPress={() => onTab(name)}
            >
              <TabIcon name={name} size={theme.size.toneIcon} color={color} />
              <Text
                style={[styles.label, on && styles.labelOn]}
                numberOfLines={1}
              >
                {t(`tabs.${name}`)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.backgroundApp },
  fill: { flex: 1 },
  hidden: { display: 'none' },
  barWrap: {
    backgroundColor: theme.color.backgroundApp,
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.xs,
    paddingBottom: theme.space.sm,
  },
  bar: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    height: theme.size.tabBar,
    borderRadius: theme.radius.tabBar,
    backgroundColor: theme.color.inkFill,
    paddingHorizontal: (theme.size.tabBar - theme.size.tabPill) / 2,
    gap: theme.space.xxs,
  },
  tab: {
    flex: 1,
    height: theme.size.tabPill,
    borderRadius: theme.size.tabPill / 2,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxxs,
  },
  // The chosen tab: a highlighter pill, its icon and name side by side.
  tabOn: {
    flex: 1.35,
    flexDirection: theme.frame.row,
    gap: theme.space.sm,
    backgroundColor: theme.color.highlighter,
  },
  label: {
    ...theme.font.small,
    fontSize: theme.font.size.caption,
    lineHeight: theme.font.size.caption + theme.space.xs,
    fontFamily: theme.font.family.ui.medium,
    color: theme.color.onInk.muted,
  },
  labelOn: {
    fontSize: theme.font.size.callout,
    lineHeight: theme.font.size.callout + theme.space.xs,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
  },
  pressed: { opacity: theme.opacity.pressed },
});
