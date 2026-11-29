/**
 * A « Montrer que » answer as a ladder of steps (C1, D115, canvas
 * « MathClair · Proof chain (C1) »): a numbered rail, each step a sentence
 * plus « car … » chips, the conclusion waiting at the bottom from the start.
 * The engine (src/proof) decides everything; this view only shows the state
 * and sends acts. A line claim is entered with the board's own line input,
 * given by the host as `renderLine` (so lines are judged as everywhere else).
 *
 * Pas à pas (`stepwise`): only the current slot is open, later ones are
 * dashed. « J'écris seul »: every slot is open, nothing is judged until the
 * host runs soloCheck.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { reasonById } from '../../../../content/reasons';
import type { ReasonSubject } from '../../../../content/reasons/schema';
import { kindOf } from '../../../../proof/judge';
import type { Link, ProofSpec, ReasonRef } from '../../../../proof/schema';
import {
  currentSlot,
  progress,
  proofComplete,
  slotDone,
  slotsOf,
  type ProofAct,
  type ProofState,
  type Slot,
} from '../../../../proof/state';
import { seededOrder } from '../../../../method/shuffle';
import { theme } from '../../../../theme';
import type { ProofLabels } from './labels';
import { ReasonSheet } from './ReasonSheet';

export interface ProofFeedback {
  slot: string;
  tone: 'wrong' | 'not_enough';
  text: string;
}

interface Props {
  spec: ProofSpec;
  state: ProofState;
  stepwise: boolean;
  subject: ReasonSubject;
  labels: ProofLabels;
  onAct: (act: ProofAct) => void;
  renderLine: (slot: string) => React.ReactNode;
  feedback?: ProofFeedback | null;
  readonly?: boolean;
}

export function ProofChain({
  spec,
  state,
  stepwise,
  subject,
  labels,
  onAct,
  renderLine,
  feedback = null,
  readonly = false,
}: Props) {
  const slots = slotsOf(spec);
  const current = currentSlot(spec, state);
  const numbers = new Map<string, number>();
  slots
    .filter(s => s.kind === 'step')
    .forEach((s, i) => numbers.set(s.key, i + 1));
  const refName = (ref: ReasonRef): string => {
    switch (kindOf(ref)) {
      case 'earlier_step':
        return labels.ref.step(numbers.get(ref.slice('step:'.length)) ?? 0);
      case 'earlier_question':
        return labels.ref.question(ref.slice('q:'.length));
      case 'statement':
        return labels.ref.statement;
      case 'hypothesis':
        return labels.ref.hypothesis;
      case 'calc':
        return labels.ref.calc;
      case 'theorem':
        return reasonById(ref)?.short ?? ref;
    }
  };
  const { done, total } = progress(spec, state);
  const complete = proofComplete(spec, state);
  let lastGroup: string | undefined;

  return (
    <View style={styles.wrap} testID={`proof-${spec.id}`}>
      <View style={styles.head}>
        <Text style={styles.headTitle}>{labels.yourProof}</Text>
        <Text style={styles.headCount} testID="proof-progress">
          {spec.shape === 'cases'
            ? labels.progressCases(done, total)
            : labels.progressSteps(done, total)}
        </Text>
      </View>

      {slots.map(slot => {
        const isDone = slotDone(slot, state);
        const open = !readonly && !isDone && (!stepwise || current?.key === slot.key);
        const group = slot.kind === 'step' ? slot.group : undefined;
        const header =
          group && group !== 'case' && group !== lastGroup ? group : undefined;
        lastGroup = group ?? lastGroup;
        return (
          <View key={slot.key}>
            {header ? (
              <View style={styles.groupHead}>
                <Text style={styles.groupTitle}>{labels.groups[header]}</Text>
                {header === 'heredity' && spec.shape === 'induction' ? (
                  <View style={styles.hr} testID="proof-hr">
                    <Text style={styles.hrTag}>{labels.hypothesisTag}</Text>
                    <Text style={styles.paper}>{spec.hypothesis}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
            <SlotRow
              slot={slot}
              n={numbers.get(slot.key)}
              done={isDone}
              open={open}
              future={!isDone && !open}
              state={state}
              labels={labels}
              subject={subject}
              refName={refName}
              readonly={readonly}
              onAct={onAct}
              renderLine={renderLine}
            />
            {feedback && feedback.slot === slot.key ? (
              <View
                style={[styles.note, feedback.tone === 'not_enough' && styles.noteWarn]}
                testID={`proof-feedback-${slot.key}`}
              >
                {feedback.tone === 'not_enough' ? (
                  <Text style={styles.noteTitle}>{labels.notEnoughTitle}</Text>
                ) : null}
                <Text style={styles.noteText}>{feedback.text}</Text>
              </View>
            ) : null}
          </View>
        );
      })}

      <View
        style={[styles.goal, !complete && styles.goalWaiting]}
        testID="proof-goal"
        accessibilityState={{ disabled: !complete }}
      >
        <Text style={styles.goalTag}>{labels.conclusionTag}</Text>
        <Text style={styles.paper}>{spec.goal}</Text>
      </View>
    </View>
  );
}

interface RowProps {
  slot: Slot;
  n: number | undefined;
  done: boolean;
  open: boolean;
  future: boolean;
  state: ProofState;
  labels: ProofLabels;
  subject: ReasonSubject;
  refName: (ref: ReasonRef) => string;
  readonly: boolean;
  onAct: (act: ProofAct) => void;
  renderLine: (slot: string) => React.ReactNode;
}

function SlotRow(p: RowProps) {
  const { slot, done, open, future } = p;
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View
          style={[
            styles.node,
            done && styles.nodeDone,
            open && styles.nodeOpen,
            future && styles.nodeFuture,
          ]}
        >
          <Text style={[styles.nodeText, (done || open) && styles.nodeTextOn]}>
            {done ? '✓' : p.n !== undefined ? String(p.n) : ''}
          </Text>
        </View>
        <View style={styles.railLine} />
      </View>
      <View
        style={[styles.body, open && styles.bodyOpen, future && styles.bodyFuture]}
        testID={`proof-slot-${slot.key}`}
      >
        {future ? null : <SlotBody {...p} />}
      </View>
    </View>
  );
}

function SlotBody(p: RowProps) {
  const { slot, state, labels, open, readonly, onAct } = p;
  switch (slot.kind) {
    case 'step': {
      const claim = state.claims[slot.key];
      const claimOk = claim?.ok === true;
      const label = slot.label ? <Text style={styles.caseLabel}>{slot.label}</Text> : null;
      const claimView =
        slot.step.claim.kind === 'pick' ? (
          claimOk ? (
            <Text style={styles.paper}>
              {slot.step.claim.cards.find(c => c.id === claim.value)?.text}
            </Text>
          ) : open ? (
            <View style={styles.cards}>
              <Text style={styles.prompt}>{labels.pickSentence}</Text>
              {seededOrder(
                slot.step.claim.cards.map(c => c.id),
                slot.key,
              ).map(id => {
                const card =
                  slot.step.claim.kind === 'pick'
                    ? slot.step.claim.cards.find(c => c.id === id)
                    : undefined;
                return card ? (
                  <Pressable
                    key={id}
                    disabled={readonly}
                    onPress={() => onAct({ t: 'claim_pick', step: slot.key, card: id })}
                    style={styles.card}
                    accessibilityRole="button"
                    testID={`proof-claim-${slot.key}-${id}`}
                  >
                    <Text style={styles.paper}>{card.text}</Text>
                  </Pressable>
                ) : null;
              })}
            </View>
          ) : null
        ) : claimOk ? (
          <Text style={styles.paper}>{claim.value}</Text>
        ) : open ? (
          <View>{p.renderLine(slot.key)}</View>
        ) : null;
      const picked = state.reasons[slot.key] ?? [];
      const reasonsView = !slot.step.reasons ? null : state.reasonsOk[slot.key] ? (
        <Chips because={labels.because} names={picked.map(p.refName)} />
      ) : claimOk && open ? (
        <ReasonSheet
          slot={slot.key}
          spec={slot.step.reasons}
          subject={p.subject}
          labels={labels}
          refName={p.refName}
          readonly={readonly}
          onValidate={refs => onAct({ t: 'reasons', step: slot.key, refs })}
        />
      ) : null;
      return (
        <View style={styles.stack}>
          {label}
          {claimView}
          {reasonsView}
        </View>
      );
    }
    case 'link': {
      const chosen = state.links[slot.key];
      return (
        <View style={styles.linkRow}>
          {(['iff', 'implies'] as const).map((link: Link) => (
            <Pressable
              key={link}
              disabled={readonly || p.done}
              onPress={() => onAct({ t: 'link', key: slot.key, link })}
              style={[styles.link, chosen === link && styles.linkOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: chosen === link }}
              testID={`proof-link-${slot.key}-${link}`}
            >
              <Text style={[styles.paper, chosen === link && styles.linkTextOn]}>
                {link === 'iff' ? '⇔' : '⇒'}
              </Text>
            </Pressable>
          ))}
          {open ? <Text style={styles.prompt}>{labels.chooseLink}</Text> : null}
        </View>
      );
    }
    case 'negation': {
      const chosen = state.negation;
      return (
        <View style={styles.stack}>
          <Text style={styles.prompt}>{labels.negationTitle}</Text>
          {chosen?.ok ? (
            <Text style={styles.paper}>
              {slot.cards.find(c => c.id === chosen.card)?.text}
            </Text>
          ) : (
            seededOrder(slot.cards.map(c => c.id), 'negation').map(id => {
              const card = slot.cards.find(c => c.id === id)!;
              return (
                <Pressable
                  key={id}
                  disabled={readonly}
                  onPress={() => onAct({ t: 'negation', card: id })}
                  style={styles.card}
                  accessibilityRole="button"
                  testID={`proof-negation-${id}`}
                >
                  <Text style={styles.paper}>{card.text}</Text>
                </Pressable>
              );
            })
          )}
        </View>
      );
    }
    case 'contradicts':
      return (
        <View style={styles.stack}>
          <Text style={styles.prompt}>{labels.contradictsTitle}</Text>
          {state.reasonsOk.contradicts ? (
            <Chips
              because=""
              names={(state.reasons.contradicts ?? []).map(p.refName)}
            />
          ) : (
            <ReasonSheet
              slot="contradicts"
              spec={slot.reasons}
              subject={p.subject}
              labels={labels}
              refName={p.refName}
              readonly={readonly}
              onValidate={refs => onAct({ t: 'reasons', step: 'contradicts', refs })}
            />
          )}
        </View>
      );
    case 'verdict': {
      const v = state.verdict;
      return (
        <View style={styles.linkRow}>
          {([true, false] as const).map(value => (
            <Pressable
              key={String(value)}
              disabled={readonly || p.done}
              onPress={() => onAct({ t: 'verdict', value })}
              style={[styles.verdict, v?.value === value && styles.linkOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: v?.value === value }}
              testID={`proof-verdict-${value ? 'true' : 'false'}`}
            >
              <Text style={[styles.verdictText, v?.value === value && styles.linkTextOn]}>
                {value ? labels.verdictTrue : labels.verdictFalse}
              </Text>
            </Pressable>
          ))}
        </View>
      );
    }
  }
}

function Chips({ because, names }: { because: string; names: readonly string[] }) {
  return (
    <View style={styles.chips}>
      {because ? <Text style={styles.because}>{because}</Text> : null}
      {names.map(name => (
        <View key={name} style={styles.chip}>
          <Text style={styles.chipText}>{name}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: theme.space.xs },
  head: {
    flexDirection: theme.mathSide.row,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headTitle: { ...theme.font.small, color: theme.color.textPrimary },
  headCount: { ...theme.font.small, color: theme.color.textSecondary },
  groupHead: { gap: theme.space.xs, marginTop: theme.space.sm },
  groupTitle: { ...theme.font.small, color: theme.color.pen },
  hr: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
    padding: theme.space.sm,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.surfaceMuted,
  },
  hrTag: {
    ...theme.font.small,
    color: theme.color.textOnAccent,
    backgroundColor: theme.color.penFill,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
  },
  row: { flexDirection: theme.mathSide.row, gap: theme.space.md },
  rail: { alignItems: 'center' },
  node: {
    width: theme.size.toneIcon,
    height: theme.size.toneIcon,
    borderRadius: theme.radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
  },
  nodeDone: {
    backgroundColor: theme.color.correct.fill,
    borderColor: theme.color.correct.fill,
  },
  nodeOpen: { backgroundColor: theme.color.penFill, borderColor: theme.color.penEdge },
  nodeFuture: { borderStyle: 'dashed' },
  nodeText: { ...theme.font.small, color: theme.color.textSecondary },
  nodeTextOn: { color: theme.color.textOnAccent },
  railLine: {
    flex: 1,
    width: theme.border.thick,
    backgroundColor: theme.color.track,
    marginVertical: theme.space.xxs,
  },
  body: {
    flex: 1,
    marginBottom: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
  },
  bodyOpen: {
    borderWidth: theme.border.active,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.surfaceMuted,
  },
  bodyFuture: {
    minHeight: theme.size.askChipMinHeight,
    borderStyle: 'dashed',
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.paper,
  },
  stack: { gap: theme.space.xs },
  caseLabel: { ...theme.font.paper, color: theme.color.pen },
  paper: { ...theme.font.paper, color: theme.color.textPrimary },
  prompt: { ...theme.font.small, color: theme.color.textSecondary },
  cards: { gap: theme.space.xs },
  card: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  linkRow: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
    flexWrap: 'wrap',
  },
  link: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  linkOn: { backgroundColor: theme.color.inkFill, borderColor: theme.color.inkEdge },
  linkTextOn: { color: theme.color.textOnInverse },
  verdict: {
    flex: 1,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  verdictText: { ...theme.font.body, color: theme.color.textPrimary },
  chips: {
    flexDirection: theme.mathSide.row,
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.space.xs,
  },
  because: { ...theme.font.small, color: theme.color.textSecondary },
  chip: {
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.tag,
    backgroundColor: theme.color.surfaceMuted,
  },
  chipText: { ...theme.font.small, color: theme.color.textPrimary },
  note: {
    marginBottom: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.error.noteBg,
  },
  noteWarn: { backgroundColor: theme.feedback.warning.surface },
  noteTitle: { ...theme.font.small, color: theme.feedback.warning.text },
  noteText: { ...theme.font.small, color: theme.color.textPrimary },
  goal: {
    flexDirection: theme.mathSide.row,
    gap: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.chip,
    backgroundColor: theme.color.highlighterSoft,
  },
  goalWaiting: { opacity: theme.opacity.disabled },
  goalTag: { ...theme.font.small, color: theme.color.textPrimary },
});
