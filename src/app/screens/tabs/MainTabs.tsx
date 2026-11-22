/**
 * The bottom tabs (owner, 2026-11-19, option A): «Accueil», «Formules»,
 * «Mes erreurs». The bar shows only on each tab's first screen (the home
 * itself, the formula feed, the error list) and never during onboarding, a
 * lesson, a drill or the Vérif rapide, so a task keeps the whole screen.
 * Reading order: «Accueil» at the reading start (right).
 *
 * «Accueil» stays mounted while another tab is open, so a lesson or a list
 * is where he left it. «Formules» and «Mes erreurs» mount when chosen, so
 * they read their record fresh each time.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { localLlmConfig } from '../../../config/llm';
import type { SectionId, Year } from '../../../content/curriculum';
import { appStore } from '../../../storage/appStore';
import type { KeyValueStore } from '../../../storage/kv';
import { theme } from '../../../theme';
import { loadStudentClass } from '../chapters/studentClass';
import { FormulasFlow } from '../formulas/FormulasFlow';
import { liveTeacher, type TeacherAi } from '../hybrid/teacher';
import { LessonScreen } from '../LessonScreen';
import { MistakesFlow } from '../mistakes/MistakesFlow';
import { TabIcon } from './icons';
import type * as DevOnly from '../../dev';

/** Debug builds only (`-devTeacher canned`); `__DEV__` is false in release, so Metro drops the require. */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../../dev') as typeof DevOnly)
  : null;

export const MAIN_TABS = ['home', 'formulas', 'errors'] as const;
export type MainTab = (typeof MAIN_TABS)[number];

/** Without a saved class (the onboarding writes one): Bac Mathématiques. */
const DEFAULT_CLASS: { year: Year; section: SectionId | null } = {
  year: '4s',
  section: 'mathematiques',
};

export function MainTabs({
  store,
  initialTab = 'home',
  home,
  teacher,
}: {
  store?: KeyValueStore;
  initialTab?: MainTab;
  /** The «Accueil» tab (tests): it reports whether its first screen shows. */
  home?: (onAtHome: (atHome: boolean) => void) => React.ReactNode;
  /** The feed's «TTeClair» (tests pass their own; else the app's live teacher). */
  teacher?: TeacherAi;
}) {
  const kv = useMemo(() => store ?? appStore(), [store]);
  const [liveTeacherAi] = useState(
    () =>
      teacher ??
      liveTeacher({
        store: kv,
        apiKey: localLlmConfig().anthropicApiKey,
        devTeacher: devOnly?.devTeacherAtLaunch() ?? null,
      }),
  );
  const [tab, setTab] = useState<MainTab>(initialTab);
  // «Accueil» reports itself (the onboarding comes first); the others start on their list.
  const [atRoot, setAtRoot] = useState<Record<MainTab, boolean>>({
    home: false,
    formulas: true,
    errors: true,
  });
  const report = useCallback(
    (t: MainTab) => (at: boolean) =>
      setAtRoot(r => (r[t] === at ? r : { ...r, [t]: at })),
    [],
  );
  const onHome = useMemo(() => report('home'), [report]);
  const onFormulas = useMemo(() => report('formulas'), [report]);
  const toHome = useCallback(() => setTab('home'), []);

  const cls = tab === 'formulas' ? (loadStudentClass(kv) ?? DEFAULT_CLASS) : null;

  return (
    <View style={styles.root} testID="main-tabs">
      <View style={[styles.fill, tab !== 'home' && styles.hidden]}>
        {home ? home(onHome) : <LessonScreen home onAtHome={onHome} />}
      </View>
      {tab === 'formulas' && cls && (
        <View style={styles.fill}>
          <FormulasFlow
            store={kv}
            year={cls.year}
            section={cls.section}
            teacher={liveTeacherAi}
            onAtRoot={onFormulas}
          />
        </View>
      )}
      {tab === 'errors' && (
        <View style={styles.fill}>
          <MistakesFlow store={kv} onClose={toHome} />
        </View>
      )}
      {atRoot[tab] && (
        <TabBar
          tab={tab}
          onTab={t => {
            setTab(t);
            if (t !== 'home') {
              setAtRoot(r => ({ ...r, [t]: true }));
            }
          }}
        />
      )}
    </View>
  );
}

function TabBar({ tab, onTab }: { tab: MainTab; onTab: (t: MainTab) => void }) {
  const { t } = useTranslation('nav');
  return (
    <View style={styles.bar} accessibilityRole="tablist" accessibilityLabel={t('tabs.a11y')}>
      {MAIN_TABS.map(name => {
        const on = name === tab;
        const color = on ? theme.color.ink : theme.color.inkMuted;
        return (
          <Pressable
            key={name}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={t(`tabs.${name}`)}
            testID={`main-tab-${name}`}
            onPress={() => onTab(name)}
          >
            <TabIcon name={name} size={theme.size.toneIcon} color={color} />
            <Text style={[styles.label, on && styles.labelOn]} numberOfLines={1}>
              {t(`tabs.${name}`)}
            </Text>
            <View style={[styles.mark, on && styles.markOn]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.backgroundApp },
  fill: { flex: 1 },
  hidden: { display: 'none' },
  bar: {
    flexDirection: theme.reading.row,
    borderTopWidth: theme.border.line,
    borderTopColor: theme.color.borderDefault,
    backgroundColor: theme.color.card,
    paddingTop: theme.space.xs,
    paddingBottom: theme.space.xs,
  },
  tab: {
    flex: 1,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.xxxs,
  },
  label: { ...theme.font.small, color: theme.color.inkMuted },
  labelOn: { fontFamily: theme.font.family.ui.bold, color: theme.color.ink },
  mark: {
    width: theme.size.homeIcon,
    height: theme.space.xxs,
    borderRadius: theme.radius.xs,
  },
  markOn: { backgroundColor: theme.color.highlighter },
});
