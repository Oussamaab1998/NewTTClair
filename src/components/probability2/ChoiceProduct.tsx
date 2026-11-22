import React, {
  memo,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { RichView } from '../../lesson/feed/RichView';
import { MathBlock } from '../../lesson/math/MathBlock';
import { MAX_STAGES } from '../../engine/stagedCount';
import { theme } from '../../theme';
import { colorIndexes } from '../probability/logic';
import { ActionButton, Panel, styles as ui } from '../probability/ui';
import { useEmit, type ViewProps } from '../host';
import { makeExplored } from './finding';
import {
  DOT_FREE,
  DOT_TAKEN,
  MAX_ROWS,
  STRIP_GATE,
  choiceCalc,
  choiceFinding,
  choiceModel,
  factorText,
  firstOpenable,
  stageDots,
  takenBefore,
  type ChoiceModel,
  type Item,
  type StageModel,
} from './logic';
import type { ChoiceProductProps } from './schemas';
import { SliceBar } from './SliceBar';
import { Dots } from './ui';

const SnapshotSchema = z.object({
  picks: z.array(z.number().int().nullable()).min(1).max(MAX_STAGES),
  mode: z.enum(['and', 'or']),
  explored: z.enum(['done', 'skipped']).nullable(),
  /** rows and strip: the stage whose choices are shown. */
  open: z.number().int().nullable().optional(),
  /** block: where it starts, and every start it has been at. */
  start: z.number().int().min(0).optional(),
  visited: z.array(z.number().int().min(0)).optional(),
});
type Snapshot = z.output<typeof SnapshotSchema>;
type Picks = readonly (number | null)[];

/** A cell above this many is not drawn one by one: the picture is a block. */
const MAX_CELLS = 60;
/** Stage names are words, never digits: a digit does not share a line with Arabic words. */
const STAGE_NAME = [
  'pv2.choice.stageFirst',
  'pv2.choice.stageSecond',
  'pv2.choiceStages.stageThird',
  'pv2.choiceStages.stageFourth',
] as const;
/** The cell the student's picks light. */
const MARK = '●';
/** Options a closed list stage shows before its count. */
const PREVIEW = 3;
const ELLIPSIS = '…';
const TIMES = '×';
const ARROW_BACK = '←';
const ARROW_ON = '→';

/** The snapshot fits these props (a recorded state of other props is ignored). */
function fits(s: Snapshot, m: ChoiceModel): boolean {
  if (s.picks.length !== Math.max(m.stages.length, 1)) {
    return false;
  }
  if (m.block) {
    const places = m.block.places;
    return (s.start ?? 0) < places && (s.visited ?? []).every(v => v < places);
  }
  return m.layout === 'grid'
    ? true
    : s.picks.every((x, i) => {
        const st = m.stages[i]!;
        return x === null || (st.kind === 'pool' ? st.candidates.includes(x) : x < st.options.length);
      });
}

const optionText = (opt: readonly Item[]) => opt.map(i => i.label).join(' ');
const takenText = (label: string) => `${DOT_TAKEN} ${label}`;
const pickedMark = (label: string) => `${theme.feedback.success.icon} ${label}`;

/**
 * Stages of choice and what they make together (2 to 10 stages, or one
 * block). Two list stages: the student picks one option in each; AND shows
 * rows x columns (the picked row and column, and the one cell where they
 * meet), OR the two lists end to end (the sum). A stage that picks 2 of 6
 * lists its 15 pairs.
 *
 * More stages, or stages that take from a pool (10 members: 10, 9, 8 without
 * repetition; 3 books for each voter: 3, 3, ..., 3; «a girl» 6 then «the 8
 * others»): one header per stage (more than 4: a compact strip of cells),
 * each with its count; the student taps a stage to see its choices and
 * picks one. Without repetition the stages are picked in order and what an
 * earlier stage took is drawn hollow. A block of k glued items slides over
 * the n places; once it has been at every one of its n - k + 1 places, the
 * places, the k! orderings inside and the (n - k)! of the others are written
 * as their own factors.
 *
 * The total is always the engine's (`choiceCalc`), written once the picture
 * has done its work: both picks (two lists), every stage (rows), three stages
 * (strip), every place (block). That also opens the gate (`explored`); "I do
 * not know, show me" does it for the student and logs `how: skipped`.
 */
export function ChoiceProduct(p: ViewProps<ChoiceProductProps>) {
  const { t } = useTranslation();
  const model = useMemo(() => choiceModel(p.props), [p.props]);
  const spoken = useMemo(() => {
    const names = new Map<string, string>();
    for (const s of p.props.stages) {
      if (s.balls) {
        const idx = colorIndexes(s.balls);
        for (const b of s.balls) {
          names.set(
            b.id,
            b.color ? t(`proba.ball.${b.color}`, { n: idx.get(b.id) }) : b.id,
          );
        }
      }
    }
    return (it: Item) => names.get(it.id) ?? it.label;
  }, [p.props.stages, t]);

  const initial = useMemo<Snapshot>(() => {
    const s = SnapshotSchema.safeParse(p.snapshot);
    if (s.success && fits(s.data, model)) {
      return s.data;
    }
    return {
      picks: Array.from({ length: model.stages.length }, () => null),
      mode: p.props.mode,
      explored: null,
      ...(model.layout !== 'grid' && model.layout !== 'block' && { open: null }),
      ...(model.block && { start: 0, visited: [0] }),
    };
    // Initial state only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [picks, setPicks] = useState<Picks>(initial.picks);
  const [mode, setMode] = useState<'and' | 'or'>(initial.mode);
  const [explored, setExplored] = useState(initial.explored);
  const [open, setOpen] = useState<number | null>(initial.open ?? null);
  const [start, setStart] = useState(initial.start ?? 0);
  const [visited, setVisited] = useState<readonly number[]>(initial.visited ?? [0]);
  const exploredRef = useRef(initial.explored);
  const picksRef = useRef<Picks>(initial.picks);
  const modeRef = useRef(initial.mode);
  const openRef = useRef<number | null>(initial.open ?? null);
  const startRef = useRef(initial.start ?? 0);
  const visitedRef = useRef<readonly number[]>(initial.visited ?? [0]);
  const route = useRef<string[]>([]);
  const emit = useEmit('ChoiceProduct', p);
  const live = p.mode === 'interactive';
  const layout = model.layout;

  useImperativeHandle(
    p.ref,
    () => ({
      getStateSnapshot: () =>
        layout === 'grid'
          ? { picks: [...picks], mode, explored }
          : layout === 'block'
            ? { picks: [...picks], mode, explored, start, visited: [...visited] }
            : { picks: [...picks], mode, explored, open },
    }),
    [layout, picks, mode, explored, open, start, visited],
  );

  const finish = useCallback(
    (why: string, how: 'done' | 'skipped') => {
      if (exploredRef.current !== null) {
        return;
      }
      exploredRef.current = how;
      setExplored(how);
      emit('explored', makeExplored(why, how));
      emit(
        'finding',
        choiceFinding(model, modeRef.current, route.current, how === 'done' ? 'found' : 'skipped'),
      );
    },
    [emit, model],
  );

  const setOpenStage = useCallback((i: number | null) => {
    openRef.current = i;
    setOpen(i);
  }, []);

  const pick = useCallback(
    (stage: number, option: number) => {
      if (!live) {
        return;
      }
      const before = picksRef.current;
      const next = [...before];
      next[stage] = option;
      if (model.inOrder && before[stage] !== option) {
        // What the later stages took may be this item: they are picked again.
        for (let j = stage + 1; j < next.length; j++) {
          next[j] = null;
        }
      }
      picksRef.current = next;
      setPicks(next);
      route.current.push(`pick:${stage + 1}:${option}`);
      const st = model.stages[stage]!;
      emit('option_picked', {
        stage,
        option,
        items:
          st.kind === 'pool'
            ? [model.pool!.items[option]!.id]
            : st.options[option]!.map(i => i.id),
      });
      if (layout !== 'grid') {
        const after = next.findIndex((x, j) => j > stage && x === null);
        setOpenStage(after === -1 ? null : after);
      }
      const done = next.filter(x => x !== null).length;
      if (layout === 'grid' ? done === 2 : layout === 'strip' ? done >= STRIP_GATE : done === next.length) {
        finish(layout === 'grid' ? 'both_stages' : layout === 'strip' ? 'three_stages' : 'all_stages', 'done');
      }
    },
    [emit, finish, layout, live, model, setOpenStage],
  );

  const openStage = useCallback(
    (stage: number) => {
      if (!live || stage > firstOpenable(model, picksRef.current)) {
        return;
      }
      if (openRef.current === stage) {
        setOpenStage(null);
        return;
      }
      setOpenStage(stage);
      route.current.push(`open:${stage + 1}`);
      emit('stage_opened', { stage, count: model.stages[stage]!.count });
    },
    [emit, live, model, setOpenStage],
  );

  const moveBlock = useCallback(
    (delta: -1 | 1) => {
      const b = model.block;
      if (!live || !b) {
        return;
      }
      const to = Math.min(Math.max(startRef.current + delta, 0), b.places - 1);
      if (to === startRef.current) {
        return;
      }
      startRef.current = to;
      setStart(to);
      const seen = visitedRef.current.includes(to)
        ? visitedRef.current
        : [...visitedRef.current, to];
      visitedRef.current = seen;
      setVisited(seen);
      route.current.push(`block:${to}`);
      emit('block_moved', { start: to, visited: seen.length });
      if (seen.length === b.places) {
        finish('all_places', 'done');
      }
    },
    [emit, finish, live, model],
  );

  const switchMode = (m: 'and' | 'or') => {
    if (!live || m === modeRef.current) {
      return;
    }
    modeRef.current = m;
    setMode(m);
    route.current.push(`switch:${m}`);
    emit('mode_switched', { mode: m });
  };
  const reveal = () => {
    if (!live || exploredRef.current !== null) {
      return;
    }
    if (model.block) {
      const all = Array.from({ length: model.block.places }, (_, i) => i);
      visitedRef.current = all;
      setVisited(all);
    } else {
      const next = [...picksRef.current];
      next.forEach((x, i) => {
        if (x === null) {
          const st = model.stages[i]!;
          const taken = takenBefore(model, i, next);
          next[i] = st.kind === 'pool' ? (st.candidates.find(c => !taken.has(c)) ?? null) : 0;
        }
      });
      picksRef.current = next;
      setPicks(next);
      if (layout !== 'grid') {
        setOpenStage(null);
      }
    }
    route.current.push('reveal');
    finish('reveal', 'skipped');
  };

  const itemsText = (opt: readonly Item[]) => opt.map(spoken).join('، ');
  const pickedText = (si: number): string | null => {
    const x = picks[si];
    const st = model.stages[si]!;
    if (x === null || x === undefined) {
      return null;
    }
    return st.kind === 'pool' ? model.pool!.items[x]!.label : optionText(st.options[x]!);
  };
  const stageName = (si: number, st: StageModel) =>
    st.title ? (
      <RichView rich={st.title} fontSize={theme.font.size.callout} />
    ) : si < STAGE_NAME.length && layout !== 'strip' ? (
      <Text style={ui.readoutLabel}>{t(STAGE_NAME[si]!)}</Text>
    ) : null;

  /** The chips of a stage: every option of a list stage; the items a pool stage may take (an earlier stage's item hollow). */
  const chips = (si: number) => {
    const st = model.stages[si]!;
    if (st.kind === 'pool') {
      const taken = takenBefore(model, si, picks);
      return (
        <View style={styles.options} testID={`choice-chips-${si}`}>
          {st.candidates.map(c => {
            const it = model.pool!.items[c]!;
            return taken.has(c) ? (
              <View key={c} style={[styles.option, styles.optionTaken]} testID={`choice-taken-${si}-${c}`}>
                <Text style={styles.wordMuted}>{takenText(it.label)}</Text>
              </View>
            ) : (
              <OptionChip
                key={c}
                stage={si}
                option={c}
                on={picks[si] === c}
                live={live}
                label={t('pv2.choice.option', { items: it.label })}
                text={it.label}
                onPick={pick}
              />
            );
          })}
        </View>
      );
    }
    return (
      <View style={styles.options} testID={`choice-chips-${si}`}>
        {st.options.map((opt, oi) => (
          <OptionChip
            key={oi}
            stage={si}
            option={oi}
            on={picks[si] === oi}
            live={live}
            label={t('pv2.choice.option', { items: itemsText(opt) })}
            {...(opt.some(i => i.color) ? { items: opt } : { text: optionText(opt) })}
            onPick={pick}
          />
        ))}
      </View>
    );
  };

  const gateOpen = explored !== null;
  const [rows, cols] = [model.stages[0]?.count ?? 0, model.stages[1]?.count ?? 0];
  const both = picks[0] !== null && picks[0] !== undefined && picks[1] !== null && picks[1] !== undefined;
  const blockText = `${rows} ${TIMES} ${cols}`;
  const showCalc = layout === 'grid' ? both : gateOpen;
  const reachable = firstOpenable(model, picks);

  return (
    <Panel testID={`choice-product-${p.instanceId}`}>
      {p.props.insight && (
        <RichView rich={p.props.insight} fontSize={theme.font.size.body} />
      )}

      {layout === 'grid' &&
        model.stages.map((stage, si) => (
          <View key={si} style={styles.stage}>
            {stage.title ? (
              <RichView rich={stage.title} fontSize={theme.font.size.callout} />
            ) : (
              <Text style={ui.readoutLabel}>{t(STAGE_NAME[si]!)}</Text>
            )}
            <View style={styles.options}>
              {stage.options.map((opt, oi) => {
                const on = picks[si] === oi;
                return (
                  <Pressable
                    key={oi}
                    disabled={!live}
                    onPress={() => pick(si, oi)}
                    accessibilityRole="button"
                    accessibilityLabel={t('pv2.choice.option', { items: itemsText(opt) })}
                    accessibilityState={{ selected: on, disabled: !live }}
                    testID={`choice-option-${si}-${oi}`}
                    style={[styles.option, on && styles.optionOn]}
                  >
                    {opt.some(i => i.color) ? (
                      <Dots items={opt} />
                    ) : (
                      <Text style={styles.word}>{opt.map(i => i.label).join(' ')}</Text>
                    )}
                    {on && <Text style={styles.check}>{theme.feedback.success.icon}</Text>}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}

      {layout === 'rows' &&
        model.stages.map((st, si) => (
          <View key={si} style={styles.stage}>
            {stageName(si, st)}
            <StageHeader
              stage={si}
              count={st.count}
              glance={
                st.kind === 'pool'
                  ? stageDots(model, si, picks)
                  : `${st.options.slice(0, PREVIEW).map(optionText).join('  ')}${
                      st.options.length > PREVIEW ? ` ${ELLIPSIS}` : ''
                    }`
              }
              picked={pickedText(si)}
              open={open === si}
              enabled={live && si <= reachable}
              label={t('pv2.choiceStages.stage', { n: si + 1, options: st.count })}
              onOpen={openStage}
            />
            {open === si && chips(si)}
          </View>
        ))}

      {layout === 'strip' && (
        <>
          <View style={styles.strip} testID="choice-strip">
            {model.stages.map((st, si) => (
              <StripCell
                key={si}
                stage={si}
                tag={st.tag}
                count={st.count}
                picked={pickedText(si)}
                open={open === si}
                enabled={live && si <= reachable}
                label={t('pv2.choiceStages.stage', { n: si + 1, options: st.count })}
                onOpen={openStage}
              />
            ))}
          </View>
          {open !== null && model.stages[open] && (
            <View style={styles.stage} testID={`choice-open-${open}`}>
              {stageName(open, model.stages[open])}
              {model.stages[open].kind === 'pool' && (
                <Text style={styles.glance}>{stageDots(model, open, picks)}</Text>
              )}
              {chips(open)}
            </View>
          )}
        </>
      )}

      {layout === 'block' && model.block && (
        <BlockRow
          model={model}
          start={start}
          visited={visited}
          live={live}
          label={t('pv2.choiceStages.blockAt', { from: start + 1, to: start + model.block.k })}
          prevLabel={t('pv2.choiceStages.prev')}
          nextLabel={t('pv2.choiceStages.next')}
          onMove={moveBlock}
        />
      )}

      {explored === null && live && (
        <Text style={ui.readoutLabel}>
          {t(
            layout === 'grid'
              ? 'pv2.choice.pick'
              : layout === 'block'
                ? 'pv2.choiceStages.slide'
                : 'pv2.choiceStages.open',
          )}
        </Text>
      )}

      {p.props.allowSwitch && layout !== 'block' && (
        <View style={styles.modes}>
          {(['and', 'or'] as const).map(m => (
            <Pressable
              key={m}
              disabled={!live}
              onPress={() => switchMode(m)}
              accessibilityRole="button"
              accessibilityLabel={t(`pv2.choice.${m}`)}
              accessibilityState={{ selected: mode === m, disabled: !live }}
              testID={`choice-mode-${m}`}
              style={[styles.mode, mode === m && styles.modeOn]}
            >
              <Text style={[styles.modeText, mode === m && styles.modeTextOn]}>
                {mode === m ? `${MARK} ` : ''}
                {t(`pv2.choice.${m}`)}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {layout === 'grid' &&
        (mode === 'and' ? (
          rows * cols <= MAX_CELLS ? (
            <View style={styles.matrix} testID="choice-matrix">
              {Array.from({ length: rows }, (_row, r) => (
                <View key={r} style={styles.matrixRow}>
                  {Array.from({ length: cols }, (_col, c) => {
                    const hit = both && picks[0] === r && picks[1] === c;
                    const line =
                      (picks[0] === r && picks[1] !== null) || (picks[1] === c && picks[0] !== null);
                    return (
                      <View
                        key={c}
                        testID={`choice-cell-${r}-${c}`}
                        style={[styles.cell, line && styles.cellLine, hit && styles.cellHit]}
                      >
                        {hit && <Text style={styles.cellMark}>{MARK}</Text>}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.block} testID="choice-block">
              <Text style={styles.word}>{blockText}</Text>
            </View>
          )
        ) : (
          <SliceBar
            slices={model.stages.map((s, i) => ({
              key: String(i),
              label: t(STAGE_NAME[i]!),
              count: s.count,
            }))}
            a11yLabel={s => `${s.label}: ${s.count}`}
            testIDPrefix="slice"
          />
        ))}

      {(layout === 'rows' || layout === 'strip') &&
        (mode === 'or' && model.stages.length <= MAX_ROWS ? (
          <SliceBar
            slices={model.stages.map((s, i) => ({ key: String(i), label: s.tag, count: s.count }))}
            a11yLabel={s => `${s.label}: ${s.count}`}
            testIDPrefix="slice"
          />
        ) : (
          <View style={styles.block} testID="choice-factors">
            <Text style={styles.word}>{factorText(model.counts, mode)}</Text>
          </View>
        ))}

      {layout === 'block' && model.block && gateOpen && (
        <View style={styles.factors} testID="choice-block-factors">
          <Factor value={String(model.block.places)} caption={t('pv2.choiceStages.places')} />
          <Text style={styles.times}>{TIMES}</Text>
          <Factor value={`${model.block.k}!`} caption={t('pv2.choiceStages.inside')} />
          <Text style={styles.times}>{TIMES}</Text>
          <Factor value={`${model.block.n - model.block.k}!`} caption={t('pv2.choiceStages.others')} />
        </View>
      )}

      {showCalc && (
        <View style={styles.calc} testID="choice-calc">
          <Text style={ui.readoutLabel}>{t('pv2.choice.total')}</Text>
          {choiceCalc(model, mode).map(line => (
            <MathBlock key={line} latex={line} fontSize={theme.font.size.bodyLarge} />
          ))}
        </View>
      )}

      {explored === null && live && (
        <ActionButton
          label={t('primitives.predict.reveal')}
          onPress={reveal}
          testID="choice-reveal"
        />
      )}
    </Panel>
  );
}

/** One chip of an open stage (memo: a pick re-draws only the chips whose state changed). */
const OptionChip = memo(function OptionChipImpl({
  stage,
  option,
  on,
  live,
  label,
  text,
  items,
  onPick,
}: {
  stage: number;
  option: number;
  on: boolean;
  live: boolean;
  label: string;
  text?: string;
  items?: readonly Item[];
  onPick: (stage: number, option: number) => void;
}) {
  return (
    <Pressable
      disabled={!live}
      onPress={() => onPick(stage, option)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on, disabled: !live }}
      testID={`choice-option-${stage}-${option}`}
      style={[styles.option, on && styles.optionOn]}
    >
      {items ? <Dots items={items} /> : <Text style={styles.word}>{text}</Text>}
      {on && <Text style={styles.check}>{theme.feedback.success.icon}</Text>}
    </Pressable>
  );
});

/** A stage of the rows layout: what it may take at a glance, its count, the item picked. Tap: its chips. */
const StageHeader = memo(function StageHeaderImpl({
  stage,
  count,
  glance,
  picked,
  open,
  enabled,
  label,
  onOpen,
}: {
  stage: number;
  count: number;
  glance: string;
  picked: string | null;
  open: boolean;
  enabled: boolean;
  label: string;
  onOpen: (stage: number) => void;
}) {
  return (
    <Pressable
      disabled={!enabled}
      onPress={() => onOpen(stage)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: open, disabled: !enabled }}
      testID={`choice-stage-${stage}`}
      style={[styles.header, open && styles.optionOn, !enabled && styles.headerLocked]}
    >
      <Text style={styles.glance} numberOfLines={1}>
        {glance}
      </Text>
      <Text style={styles.count} testID={`choice-count-${stage}`}>
        {count}
      </Text>
      {picked !== null && (
        <Text style={styles.word}>{pickedMark(picked)}</Text>
      )}
    </Pressable>
  );
});

/** A stage of the strip: its tag, its count, the item picked. Tap: its chips below the strip. */
const StripCell = memo(function StripCellImpl({
  stage,
  tag,
  count,
  picked,
  open,
  enabled,
  label,
  onOpen,
}: {
  stage: number;
  tag: string;
  count: number;
  picked: string | null;
  open: boolean;
  enabled: boolean;
  label: string;
  onOpen: (stage: number) => void;
}) {
  return (
    <Pressable
      disabled={!enabled}
      onPress={() => onOpen(stage)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: open, disabled: !enabled }}
      testID={`choice-stage-${stage}`}
      style={[styles.stripCell, open && styles.optionOn, !enabled && styles.headerLocked]}
    >
      <Text style={styles.tag}>{tag}</Text>
      <Text style={styles.count} testID={`choice-count-${stage}`}>
        {count}
      </Text>
      <Text style={styles.tag}>{picked ?? ' '}</Text>
    </Pressable>
  );
});

/**
 * The places of the pool in a row (math side, place 1 at the left), the
 * glued group as one bordered block and the others' group letters in the
 * free places; the two arrows slide it. A mark under every place where the
 * block has started: they are its places, counted by the student.
 */
function BlockRow({
  model,
  start,
  visited,
  live,
  label,
  prevLabel,
  nextLabel,
  onMove,
}: {
  model: ChoiceModel;
  start: number;
  visited: readonly number[];
  live: boolean;
  label: string;
  prevLabel: string;
  nextLabel: string;
  onMove: (delta: -1 | 1) => void;
}) {
  const b = model.block!;
  const before = b.otherLabels.slice(0, start);
  const after = b.otherLabels.slice(start);
  const seat = (text: string, key: string) => (
    <View key={key} style={styles.seat}>
      <Text style={styles.seatText}>{text}</Text>
    </View>
  );
  return (
    <View style={styles.stage}>
      <View style={styles.seats} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: b.n }, (_, i) => (
          <View key={i} style={styles.seatSlot}>
            <Text style={styles.tag}>{i + 1}</Text>
          </View>
        ))}
      </View>
      <View style={styles.seats} accessible accessibilityRole="image" accessibilityLabel={label} testID="choice-seats">
        {before.map((g, i) => seat(g, `b${i}`))}
        <View style={styles.blockGroup} testID={`choice-block-at-${start}`}>
          {Array.from({ length: b.k }, (_, i) => seat(b.group, `k${i}`))}
        </View>
        {after.map((g, i) => seat(g, `a${i}`))}
      </View>
      <View style={styles.seats} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {Array.from({ length: b.n }, (_, i) => (
          <View key={i} style={styles.seatSlot} testID={visited.includes(i) ? `choice-visited-${i}` : undefined}>
            <Text style={styles.tag}>{visited.includes(i) ? DOT_FREE : ' '}</Text>
          </View>
        ))}
      </View>
      <View style={styles.arrows}>
        {([-1, 1] as const).map(d => {
          const enabled = live && (d < 0 ? start > 0 : start < b.places - 1);
          return (
            <Pressable
              key={d}
              disabled={!enabled}
              onPress={() => onMove(d)}
              accessibilityRole="button"
              accessibilityLabel={d < 0 ? prevLabel : nextLabel}
              accessibilityState={{ disabled: !enabled }}
              testID={d < 0 ? 'choice-block-prev' : 'choice-block-next'}
              style={[styles.mode, !enabled && styles.headerLocked]}
            >
              <Text style={styles.count}>{d < 0 ? ARROW_BACK : ARROW_ON}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** A factor of the block, its formula above its name (two lines: a digit never shares a line with Arabic words). */
function Factor({ value, caption }: { value: string; caption: string }) {
  return (
    <View style={styles.factor}>
      <Text style={styles.count}>{value}</Text>
      <Text style={ui.readoutLabel}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { gap: theme.space.xs },
  options: {
    flexDirection: theme.mathSide.row,
    flexWrap: 'wrap',
    gap: theme.space.sm,
  },
  option: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xxs,
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  optionOn: {
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.selected,
    backgroundColor: theme.color.surfaceSelected,
  },
  // An item an earlier stage took: dashed and hollow-marked, not a button.
  optionTaken: {
    borderStyle: 'dashed',
    backgroundColor: theme.color.surfaceMuted,
  },
  word: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.body,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  wordMuted: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.body,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
  },
  check: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.callout,
    // Ink on the highlighter (12:1); the green of the success tone is 4.28:1 there.
    color: theme.color.textPrimary,
  },
  header: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  // A stage that waits for the ones before it (without repetition they are picked in order).
  headerLocked: { borderStyle: 'dashed', opacity: theme.opacity.disabled },
  glance: {
    flexShrink: 1,
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.callout,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  count: {
    fontFamily: theme.font.family.math.family,
    fontWeight: theme.font.weight.bold,
    fontSize: theme.font.size.bodyLarge,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  tag: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.caption,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  strip: {
    flexDirection: theme.mathSide.row,
    flexWrap: 'wrap',
    gap: theme.space.xxs,
  },
  stripCell: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.space.xxxs,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  seats: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.pv2.cellGap,
    alignSelf: 'center',
  },
  seatSlot: {
    width: theme.pv2.dot,
    alignItems: 'center',
  },
  seat: {
    width: theme.pv2.dot,
    height: theme.pv2.dot,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.border.hairline,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  seatText: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.caption,
    color: theme.color.textPrimary,
    writingDirection: 'ltr',
  },
  // The glued group: one ink border around its places, on the highlighter.
  blockGroup: {
    flexDirection: theme.mathSide.row,
    gap: theme.pv2.cellGap,
    borderWidth: theme.border.selected,
    borderColor: theme.color.inkEdge,
    borderRadius: theme.radius.xs,
    backgroundColor: theme.color.surfaceSelected,
  },
  arrows: {
    flexDirection: theme.mathSide.row,
    gap: theme.space.sm,
  },
  factors: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
  },
  factor: { alignItems: 'center', gap: theme.space.xxxs },
  times: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.bodyLarge,
    color: theme.color.textPrimary,
  },
  modes: { flexDirection: theme.reading.row, gap: theme.space.sm },
  mode: {
    flex: 1,
    minHeight: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  modeOn: {
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.selected,
    backgroundColor: theme.color.surfaceSelected,
  },
  modeText: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.callout,
    color: theme.color.ink,
    writingDirection: 'rtl',
  },
  modeTextOn: { fontFamily: theme.font.family.ui.bold },
  matrix: { gap: theme.pv2.cellGap, alignSelf: 'center' },
  matrixRow: { flexDirection: theme.mathSide.row, gap: theme.pv2.cellGap },
  cell: {
    width: theme.pv2.cell,
    height: theme.pv2.cell,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: theme.border.hairline,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  // The picked row and column: a tint. The cell where they meet: ink border, highlighter and a dot.
  cellLine: { backgroundColor: theme.color.surfaceMuted },
  cellHit: {
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.selected,
    backgroundColor: theme.color.surfaceSelected,
  },
  cellMark: {
    fontSize: theme.font.size.micro,
    color: theme.color.textPrimary,
  },
  block: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: theme.size.touch,
    borderRadius: theme.radius.chip,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.surfaceMuted,
  },
  calc: { gap: theme.space.xxs },
});
