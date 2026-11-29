/**
 * « Pourquoi ? »: the reason cards of one proof step (D115). The step's own
 * cards first (its accepted references and its tempting ones, in a stable
 * shuffled order), then « Autre raison… » opens the subject's whole C22
 * list with a search box. Several cards may be chosen; « Valider » sends
 * them to the engine (state.ts `reasons` act).
 */
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { searchReasons } from '../../../../content/reasons';
import type { ReasonSubject } from '../../../../content/reasons/schema';
import type { ReasonRef, ReasonsSpec } from '../../../../proof/schema';
import { seededOrder } from '../../../../method/shuffle';
import { theme } from '../../../../theme';
import type { ProofLabels } from './labels';

interface Props {
  slot: string;
  spec: ReasonsSpec;
  subject: ReasonSubject;
  labels: ProofLabels;
  refName: (ref: ReasonRef) => string;
  readonly: boolean;
  onValidate: (refs: readonly ReasonRef[]) => void;
}

export function ReasonSheet({
  slot,
  spec,
  subject,
  labels,
  refName,
  readonly,
  onValidate,
}: Props) {
  const [chosen, setChosen] = useState<readonly ReasonRef[]>([]);
  const [other, setOther] = useState(false);
  const [query, setQuery] = useState('');
  const own = useMemo(
    () =>
      seededOrder(
        [...new Set([...spec.sets.flat(), ...spec.distractors.map(d => d.ref)])],
        slot,
      ),
    [spec, slot],
  );
  const found = useMemo(
    () =>
      other
        ? searchReasons(query, subject)
            .filter(c => !own.includes(c.id))
            .slice(0, 8)
        : [],
    [other, query, subject, own],
  );
  const toggle = (ref: ReasonRef) =>
    setChosen(xs => (xs.includes(ref) ? xs.filter(x => x !== ref) : [...xs, ref]));

  const option = (ref: ReasonRef, text: string) => {
    const on = chosen.includes(ref);
    return (
      <Pressable
        key={ref}
        disabled={readonly}
        onPress={() => toggle(ref)}
        style={[styles.option, on && styles.optionOn]}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: on, disabled: readonly }}
        testID={`proof-reason-${slot}-${ref}`}
      >
        <Text style={styles.optionText}>{text}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.sheet} testID={`proof-reasons-${slot}`}>
      <Text style={styles.title}>{labels.whyTitle}</Text>
      {own.map(ref => option(ref, refName(ref)))}
      {other ? (
        <View style={styles.other}>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={labels.searchPlaceholder}
            style={styles.search}
            testID={`proof-reason-search-${slot}`}
          />
          {found.map(c => option(c.id, c.short))}
        </View>
      ) : (
        <Pressable
          disabled={readonly}
          onPress={() => setOther(true)}
          style={styles.otherButton}
          accessibilityRole="button"
          testID={`proof-reason-other-${slot}`}
        >
          <Text style={styles.otherText}>{labels.otherReason}</Text>
        </Pressable>
      )}
      <Pressable
        disabled={readonly || chosen.length === 0}
        onPress={() => onValidate(chosen)}
        style={[styles.validate, chosen.length === 0 && styles.validateOff]}
        accessibilityRole="button"
        accessibilityState={{ disabled: readonly || chosen.length === 0 }}
        testID={`proof-reason-validate-${slot}`}
      >
        <Text style={styles.validateText}>{labels.validate}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    marginTop: theme.space.sm,
    padding: theme.space.lg,
    gap: theme.space.xs,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.surfaceCard,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
  },
  title: { ...theme.font.header, color: theme.color.textPrimary },
  option: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  optionOn: {
    borderColor: theme.color.inkEdge,
    backgroundColor: theme.color.surfaceSelected,
  },
  optionText: { ...theme.font.small, color: theme.color.textPrimary },
  other: { gap: theme.space.xs },
  search: {
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    color: theme.color.textPrimary,
  },
  otherButton: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
  },
  otherText: { ...theme.font.small, color: theme.color.pen },
  validate: {
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.penFill,
  },
  validateOff: { backgroundColor: theme.color.inkDisabledFill },
  validateText: { ...theme.font.body, color: theme.color.textOnAccent },
});
