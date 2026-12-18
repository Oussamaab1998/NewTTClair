/**
 * Push notifications: the sheet before the phone's own question (owner,
 * 2026-12-18, mockup A in docs/content/mockups/push-permission-mockups.html).
 * It rises over «Accueil» after his first finished exercise, says what the
 * notifications are for, and only «Oui, préviens-moi» opens the system
 * question (a «non» there is hard to undo). «Plus tard», a tap outside or the
 * back gesture closes it; it may come back once (src/push/push.ts).
 *
 * `usePushOffer` decides when it shows; the sheet itself only draws.
 * Events (ids only): `notif_permission` offer / later / asked / answered.
 */
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Push } from '../../../push/push';
import { theme } from '../../../theme';

/** Swallows taps inside the sheet (they never reach the scrim). */
const swallow = () => undefined;
/** Decorative: the title says what it is about. */
const BELL = '🔔';

export function PushAskSheet({
  visible,
  first,
  onYes,
  onLater,
}: {
  visible: boolean;
  /** The first time (after his first finished exercise) or the one more time. */
  first: boolean;
  onYes: () => void;
  onLater: () => void;
}) {
  const { t } = useTranslation('push');
  const rows = [
    { mark: '+', text: t('ask.new') },
    // U+FE0E: the text arrow, not the emoji.
    { mark: '↩\uFE0E', text: t('ask.resume') },
    { mark: '☾', text: t('ask.night') },
  ];
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onLater}
      testID="push-ask"
    >
      <Pressable
        style={styles.scrim}
        onPress={onLater}
        accessible={false}
        importantForAccessibility="no"
        testID="push-ask-scrim"
      >
        <Pressable
          style={styles.sheet}
          onPress={swallow}
          accessible={false}
          accessibilityViewIsModal
        >
          <View style={styles.handle} />
          <View style={styles.done}>
            <Text style={styles.doneText}>
              {t(first ? 'ask.doneFirst' : 'ask.doneAgain')}
            </Text>
          </View>
          <View style={styles.bell} importantForAccessibility="no-hide-descendants">
            <Text style={styles.bellText} accessible={false}>
              {BELL}
            </Text>
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {t('ask.title')}
          </Text>
          <View style={styles.rows}>
            {rows.map(r => (
              <View key={r.mark} style={styles.row}>
                <Text style={styles.mark} accessible={false}>
                  {r.mark}
                </Text>
                <Text style={styles.rowText}>{r.text}</Text>
              </View>
            ))}
          </View>
          <Pressable
            onPress={onYes}
            style={({ pressed }) => [styles.yes, pressed && styles.pressed]}
            accessibilityRole="button"
            testID="push-ask-yes"
          >
            <Text style={styles.yesText}>{t('ask.yes')}</Text>
          </Pressable>
          <Pressable
            onPress={onLater}
            style={({ pressed }) => [styles.later, pressed && styles.pressed]}
            accessibilityRole="button"
            testID="push-ask-later"
          >
            <Text style={styles.laterText}>{t('ask.later')}</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/**
 * Shows the sheet when `active` turns true (he is on the home itself) and the
 * rules say so. «Oui» closes it, then asks the phone.
 */
export function usePushOffer(
  active: boolean,
  push: () => Push,
  finished: () => number,
) {
  const [shown, setShown] = useState<{ first: boolean } | null>(null);
  useEffect(() => {
    if (!active) {
      return;
    }
    let live = true;
    push()
      .offerNow(finished)
      .then(r => {
        if (live && r) {
          setShown(r);
        }
      })
      .catch(() => {});
    return () => {
      live = false;
    };
    // Checked each time he comes back to the home.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
  return {
    visible: shown !== null,
    first: shown?.first ?? true,
    onYes: () => {
      setShown(null);
      push()
        .accept()
        .catch(() => {});
    },
    onLater: () => {
      setShown(null);
      push().later();
    },
  };
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: theme.color.scrim,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: theme.color.card,
    borderTopLeftRadius: theme.radius.sheetTop,
    borderTopRightRadius: theme.radius.sheetTop,
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.md,
    paddingBottom: theme.space.sheetBottom,
    gap: theme.space.lg,
  },
  handle: {
    alignSelf: 'center',
    width: theme.space.scrollEnd,
    height: theme.space.xxs,
    borderRadius: theme.space.xxs / 2,
    backgroundColor: theme.color.border,
  },
  // Done: a check and words (not colour alone; the ✓ is in the text).
  done: {
    alignSelf: 'center',
    backgroundColor: theme.color.correct.bg,
    borderRadius: theme.radius.chip,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.xxs,
  },
  doneText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.text,
    writingDirection: 'ltr',
  },
  bell: {
    alignSelf: 'center',
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.size.touch / 2,
    backgroundColor: theme.color.highlighter,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellText: { fontSize: theme.font.size.callout + theme.space.xs },
  title: {
    ...theme.font.header,
    color: theme.color.ink,
    textAlign: 'center',
    writingDirection: 'ltr',
  },
  rows: { gap: theme.space.sm },
  row: {
    flexDirection: theme.frame.row,
    alignItems: 'flex-start',
    gap: theme.space.md,
  },
  mark: {
    ...theme.font.body,
    width: theme.space.section,
    textAlign: 'center',
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.inkMuted,
  },
  rowText: {
    ...theme.font.body,
    flex: 1,
    color: theme.color.ink,
    textAlign: theme.frame.textAlign,
    writingDirection: 'ltr',
  },
  yes: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    marginTop: theme.space.xs,
  },
  yesText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
    writingDirection: 'ltr',
  },
  later: {
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laterText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    writingDirection: 'ltr',
  },
  pressed: { opacity: theme.opacity.pressed },
});
