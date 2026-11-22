/**
 * The small sheet over the feed: a rule's own example or its traps (the
 * rail), or the counter-example of a review answer. It covers the lower
 * part of the feed and scrolls on its own; a tap on the dimmed part or
 * «Fermer» closes it.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { theme } from '../../../../theme';
import { Button } from '../parts';

export function HelpSheet({
  title,
  subtitle,
  maxHeight,
  onClose,
  testID,
  children,
}: {
  title: string;
  subtitle: string;
  maxHeight: number;
  onClose: () => void;
  testID: string;
  children: React.ReactNode;
}) {
  const { t } = useTranslation('formulas');
  return (
    <View style={StyleSheet.absoluteFill} testID={testID}>
      <Pressable
        style={styles.scrim}
        accessibilityRole="button"
        accessibilityLabel={t('close')}
        onPress={onClose}
        testID="feed-sheet-scrim"
      />
      <View style={[styles.sheet, { maxHeight }]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.name}>{subtitle}</Text>
        <ScrollView contentContainerStyle={styles.content}>{children}</ScrollView>
        <Button label={t('close')} kind="quiet" onPress={onClose} testID="feed-sheet-close" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: theme.color.overlayScrim },
  sheet: {
    backgroundColor: theme.color.surfaceCard,
    borderTopLeftRadius: theme.radius.sheetTop,
    borderTopRightRadius: theme.radius.sheetTop,
    padding: theme.layout.gutter,
    gap: theme.space.sm,
  },
  title: { ...theme.font.header, color: theme.color.textPrimary, textAlign: 'center' },
  name: { ...theme.font.small, color: theme.color.textSecondary, textAlign: 'center' },
  content: { gap: theme.space.md, paddingBottom: theme.space.md },
});
