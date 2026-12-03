/**
 * «Ce qui t'aide» in his profile (D125, mockup «Profile: what helps him» of
 * the canvas «Comment il comprend»): for each kind of help, how many times
 * reading it let him find the step on his own right after, the kind that
 * helps most, and what the app does with it. Under it, «Commencer toujours
 * par»: «Automatique» (the app learns) or a kind he fixes himself.
 */
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { kindOrder, leadKind } from '../../../ai/profile/kinds';
import { loadProfile, type StudentProfile } from '../../../ai/profile/profile';
import {
  EXPLANATION_KINDS,
  type ExplanationKind,
} from '../../../content/help/schema';
import type { KeyValueStore } from '../../../storage/kv';
import type { Event } from '../../../telemetry/events';
import { theme } from '../../../theme';
import { saveFirstKind } from '../../explain/explainPref';
import { KIND_ICON } from '../hybrid/ladder/kindIcons';
import { CHECK_MARK, styles as shared } from './parts';

const FIRST_CHOICES = ['auto', ...EXPLANATION_KINDS] as const;
type FirstChoice = (typeof FIRST_CHOICES)[number];

function KindIcon({ kind }: { kind: ExplanationKind }) {
  return (
    <Svg
      width={theme.size.ladderMark}
      height={theme.size.ladderMark}
      viewBox="0 0 24 24"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d={KIND_ICON[kind]}
        fill="none"
        stroke={theme.color.ink}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function HelpKindsCard({
  store,
  eventSink,
}: {
  store: KeyValueStore;
  /** Tests: where `explain_pref` goes (default: the app's event store). */
  eventSink?: { append(events: readonly Event[]): void };
}) {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<StudentProfile | null>(() =>
    loadProfile(store),
  );
  const [picking, setPicking] = useState(false);
  const counts = profile?.explain?.counts;
  const lead = leadKind(counts);
  const order = kindOrder(profile);
  const head = order.order[0] ?? 'picture';
  const first: FirstChoice = profile?.explain?.first ?? 'auto';
  const choiceLabel = (c: FirstChoice) =>
    c === 'auto'
      ? t('account.profile.helps.auto')
      : t(`hybrid.ladder.kinds.${c}`);

  const pick = (c: FirstChoice) => {
    setPicking(false);
    if (c === first) {
      return;
    }
    setProfile(saveFirstKind(store, c === 'auto' ? null : c, eventSink));
  };

  return (
    <>
      <View style={shared.card} testID="account-profile-helps">
        <Text style={styles.title}>{t('account.profile.helps.title')}</Text>
        <Text style={shared.muted}>{t('account.profile.helps.text')}</Text>
        {EXPLANATION_KINDS.map(k => {
          const c = counts?.[k];
          const shown = c?.shown ?? 0;
          const helped = c?.helped ?? 0;
          const share = shown > 0 ? helped / shown : 0;
          return (
            <View key={k} style={styles.kind} testID={`account-helps-${k}`}>
              <View style={styles.kindRow}>
                <KindIcon kind={k} />
                <Text style={shared.title}>
                  {t(`hybrid.ladder.kinds.${k}`)}
                </Text>
                {lead === k && (
                  <Text style={styles.lead} testID="account-helps-lead">
                    {t('account.profile.helps.lead')}
                  </Text>
                )}
                <Text style={[shared.muted, styles.count]}>
                  {shown > 0
                    ? t('account.profile.helps.count', { helped, shown })
                    : t('account.profile.helps.none')}
                </Text>
              </View>
              <View style={styles.track}>
                <View
                  style={[
                    styles.bar,
                    lead === k ? styles.barLead : styles.barOther,
                    { width: `${Math.round(share * 100)}%` },
                  ]}
                />
              </View>
            </View>
          );
        })}
        <Text style={styles.note} testID="account-helps-note">
          {t(`account.profile.helps.note.${order.why}`, {
            kind: t(`hybrid.ladder.kindWith.${head}`),
          })}
        </Text>
      </View>
      <View style={shared.card}>
        <Pressable
          style={[shared.rowSpread, styles.firstRow]}
          accessibilityRole="button"
          accessibilityState={{ expanded: picking }}
          testID="account-helps-first"
          onPress={() => setPicking(x => !x)}
        >
          <Text style={[shared.text, shared.grow]}>
            {t('account.profile.helps.first')}
          </Text>
          <Text style={shared.linkText} testID="account-helps-first-value">
            {choiceLabel(first)}
          </Text>
        </Pressable>
        {picking && (
          <View accessibilityRole="radiogroup">
            {FIRST_CHOICES.map(c => (
              <Pressable
                key={c}
                style={[shared.rowSpread, styles.option]}
                accessibilityRole="radio"
                accessibilityState={{ checked: c === first }}
                testID={`account-helps-first-${c}`}
                onPress={() => pick(c)}
              >
                <Text style={[shared.text, shared.grow]}>{choiceLabel(c)}</Text>
                {c === first && (
                  <Text style={shared.linkText}>{CHECK_MARK}</Text>
                )}
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  kind: { gap: theme.space.xxs },
  kindRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  lead: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
    backgroundColor: theme.color.correct.fill,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
    paddingHorizontal: theme.space.sm,
  },
  count: { marginStart: 'auto' },
  track: {
    height: theme.space.md,
    borderRadius: theme.radius.tag,
    backgroundColor: theme.color.track,
    overflow: 'hidden',
    direction: 'ltr',
  },
  bar: { height: theme.space.md, borderRadius: theme.radius.tag },
  barLead: { backgroundColor: theme.color.penFill },
  barOther: { backgroundColor: theme.color.inkDisabledFill },
  note: {
    ...theme.font.small,
    color: theme.color.textPrimary,
    backgroundColor: theme.color.highlighterSoft,
    borderRadius: theme.radius.chip,
    overflow: 'hidden',
    padding: theme.space.sm,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  firstRow: { minHeight: theme.size.touch },
  option: { minHeight: theme.size.touch },
});
