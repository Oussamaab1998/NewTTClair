/**
 * The rule card (mockup 3, «Voir»): the formula (or a theorem's statement)
 * and its condition, how it is said, a worked example, its traps, and the
 * sentence for the exam copy; then «S’entraîner». Every formula here is
 * drawn from the checked law (display.ts); a part a rule has not is not shown.
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { lawLatex, shownExample, shownRule, shownTrap } from '../../../formulas/display';
import type { FormulaRule } from '../../../formulas/schema';
import { theme } from '../../../theme';
import { Bar, Button, Formula, FormulasHeader, Note, ShownView, styles } from './parts';

/** The parts of a derivative's example (u = …, v = …, n, k), drawn. */
function derivativeParts(rule: FormulaRule): string[] {
  if (rule.kind !== 'derivative') {
    return [];
  }
  const ex = rule.example;
  return [
    ...(ex.u !== undefined ? [`u=${lawLatex(ex.u)}`] : []),
    ...(ex.v !== undefined ? [`v=${lawLatex(ex.v)}`] : []),
    ...(ex.n !== undefined ? [`n=${ex.n}`] : []),
    ...(ex.k !== undefined ? [`k=${ex.k}`] : []),
  ];
}

export function RuleCard({
  rule,
  placeLabel,
  questions,
  onTrain,
  onBack,
}: {
  rule: FormulaRule;
  placeLabel: string;
  questions: number;
  onTrain: () => void;
  onBack: () => void;
}) {
  const { t } = useTranslation('formulas');
  const say = 'say' in rule ? rule.say : undefined;
  const copy = 'copy' in rule ? rule.copy : undefined;
  return (
    <View style={styles.root} testID="formula-card">
      <FormulasHeader title={rule.name} subtitle={placeLabel} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <ShownView shown={shownRule(rule)} size="title" testID="formula-card-rule" />
          {rule.condition !== undefined && <Note tone="draft" title={rule.condition} />}
          {say !== undefined && <Text style={styles.small}>{t('card.say', { text: say })}</Text>}
        </View>
        <RuleExample rule={rule} card />
        <RuleTraps rule={rule} />
        {copy !== undefined && (
          <View style={styles.card}>
            <Text style={styles.label}>{t('card.copy')}</Text>
            <Text style={styles.paper}>{copy}</Text>
          </View>
        )}
      </ScrollView>
      <Bar>
        <Button
          label={t('card.train', { count: questions })}
          onPress={onTrain}
          grow
          testID="formula-card-train"
        />
      </Bar>
    </View>
  );
}

/** The rule's worked example (none: nothing). In the card it sits in its own white box. */
export function RuleExample({ rule, card = false }: { rule: FormulaRule; card?: boolean }) {
  const { t } = useTranslation('formulas');
  const [first, ...rest] = shownExample(rule);
  if (first === undefined) {
    return null;
  }
  const where = rule.kind === 'derivative' ? rule.example.where : undefined;
  return (
    <View style={card ? styles.card : local.plain} testID="formula-example">
      {card && <Text style={styles.label}>{t('card.example')}</Text>}
      <Formula latex={first} size="reading" />
      {where !== undefined && <Text style={styles.small}>{where}</Text>}
      {derivativeParts(rule).map(p => (
        <Formula key={p} latex={p} />
      ))}
      {rest.map(l => (
        <Formula key={l} latex={l} size="reading" />
      ))}
    </View>
  );
}

/** Its traps: each one's title, the wrong formula, and why it is wrong. */
export function RuleTraps({ rule }: { rule: FormulaRule }) {
  const { t } = useTranslation('formulas');
  return (
    <Note tone="err" title={t('card.trap')} testID="formula-card-traps">
      {rule.traps.map(trap => (
        <View key={trap.id}>
          <Text style={styles.name}>{trap.title}</Text>
          <ShownView shown={shownTrap(rule, trap.id)} />
          <Text style={styles.text}>{trap.why}</Text>
        </View>
      ))}
    </Note>
  );
}

const local = StyleSheet.create({
  plain: { gap: theme.space.sm },
});
