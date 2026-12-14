/**
 * The worksheet: he writes a calculation line by line, like on paper
 * (`10 × 9 × 8 = 720`, then `720 ÷ (3 × 2 × 1) = 120`), each line under the
 * label of the plan step it belongs to. Lines are drawn stacked (÷ is a
 * fraction, so a divisor is always grouped); a tap on an earlier line
 * reopens it to fix it. Number tiles insert the statement's numbers and the
 * values he earned. A scaffold, built only from his own earlier line, can
 * show that line, or give the same shape with blanks to fill.
 *
 * The caller keeps the page (model.ts) and judges each line with the engine:
 * this component only edits and sends lines. Typing redraws the line being
 * written, not the page (memoized lines, keys and tiles). While the caller
 * waits for an answer, every control is off and dimmed (`disabled`), and
 * «نثبّت» shows a spinner when his line is the act being answered (`busy`).
 */
import React, {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Path } from 'react-native-svg';

import type { Rich } from '../../content/schema';
import { RichView } from '../feed/RichView';
import { isEmpty, toLine, type Key, type Node } from '../lines/editor';
import {
  EditorLine,
  FracIcon,
  KEY_LABEL,
  KeyButton,
  MathLine,
} from '../lines/MathEditor';
import { theme } from '../../theme';
import {
  finish,
  newDraft,
  intoExponent,
  press,
  pressAs,
  reopen,
  stepRuns,
  type Draft,
  type LineMark,
  type SheetLine,
  type SheetStep,
} from './model';
import {
  cleanHeard,
  hintsFor,
  readSpoken,
  type Candidate,
} from '../../voice/spokenMath';
import { useSpeech } from '../../voice/SpeechContext';
import type { VoiceStatus } from '../../voice/speech';
import { MicIcon, VoicePanel, type VoiceState } from '../../voice/VoicePanel';
import { useDock, useDockFolded, useDockHidden } from './Dock';
import {
  a11yName,
  editorKey,
  padLayers,
  TOOLS,
  VARIANT_KEYS,
  type PadKey,
  type PadOptions,
} from './keys';
import type { Variant } from './pieces';
import type { Scaffold } from './scaffold';
import type { Tile } from './tiles';
import { listenFigureNames } from '../../components/geometry/figureNames';
import { figureNameNodes } from './figureName';

export interface SubmitInfo {
  /** The line as written (blanks of a scaffold included), for the page. */
  nodes: Node[];
  /** The earlier line he rewrote (its id), or null for a new line. */
  fixes: string | null;
  /** Keys pressed for this line (event log). */
  keys: string[];
}

export interface WorksheetProps {
  /** The plan step his next line belongs to (its label heads that part of the page). */
  step: SheetStep;
  /** What to write now, or null. */
  prompt: Rich | null;
  /** The page so far, oldest first (kept by the caller with model.ts). */
  lines: readonly SheetLine[];
  /** Number tiles (tiles.ts) and piece chips (pieces.ts); keep the array stable between renders. */
  tiles: readonly Tile[];
  /** The long press on e (pieces.ts eVariants), lines with x; keep it stable. */
  variants?: readonly Variant[];
  /**
   * The long press on the other keys that have variants (lim, ∞: pieces.ts
   * limVariants, infVariants); keep it stable.
   */
  keyVariants?: Readonly<Partial<Record<PadKey, readonly Variant[]>>>;
  /**
   * The keys of the step's judge beyond its letters (relations, α, lim and
   * ∞: keys.ts `padLayers`); absent: none, every pad as before.
   */
  notation?: PadOptions['notation'];
  /** Support from his own earlier line (scaffold.ts), or null; keep it stable (useMemo). */
  scaffold: Scaffold | null;
  /**
   * A finished, readable line in the engine's syntax: "10*9*8=720",
   * "720/(3*2*1)=120", "C(10,3)=120". Never ambiguous: a divisor of more
   * than one number is always in parentheses (no readback needed).
   */
  onSubmit: (raw: string, info: SubmitInfo) => void;
  /**
   * Counting keys: `true` for formulas (n, k, ! and C(n, k)); `'numbers'` for
   * a count written with numbers only (! and C(n, k): a line with letters
   * cannot be read there); `'full'` for a dénombrement count with numbers
   * only (!, C(n, k), A(n, k) and powers: `A(10,3)`, `3^10`, `5 × 6! × 4!`).
   */
  counting?: boolean | 'numbers' | 'full';
  /**
   * A step written with a letter: x (with e and powers: f(−x), a
   * derivative) or n (with powers and C(n, k): a formula in n).
   */
  letters?: 'x' | 'n';
  /** Replay or a finished question: the page only. */
  readonly?: boolean;
  /**
   * An answer is on its way: the keys, tiles and «نثبّت» are off and dimmed
   * (the page and the line being written stay as they are).
   */
  disabled?: boolean;
  /** His line is the act being answered: «نثبّت» shows a spinner. */
  busy?: boolean;
  testID?: string;
}

const CHECK_MARK = '✓';
/** The engine's mark beside a line: a shape first, colour second. */
const MARKS: Record<LineMark, { icon: string; color: string }> = {
  pending: { icon: '…', color: theme.color.inkMuted },
  right: {
    icon: theme.feedback.success.icon,
    color: theme.feedback.success.text,
  },
  wrong: {
    icon: theme.feedback.danger.icon,
    color: theme.feedback.danger.text,
  },
  neutral: { icon: '○', color: theme.color.inkMuted },
};

export function Worksheet({
  step,
  prompt,
  lines,
  tiles,
  variants = NO_VARIANTS,
  keyVariants,
  notation,
  scaffold,
  onSubmit,
  counting = false,
  letters,
  readonly = false,
  disabled = false,
  busy = false,
  testID = 'worksheet',
}: WorksheetProps) {
  const { t } = useTranslation();
  const template = scaffold?.level === 3 ? scaffold.template : null;
  const [draft, setDraft] = useState<Draft>(() => newDraft(template));
  const [dropped, setDropped] = useState(false);
  const [ownShown, setOwnShown] = useState(false);
  // Another scaffold (one more «ما نعرفش») replaces a line he has not started.
  useEffect(() => {
    setDropped(false);
    setOwnShown(false);
    setDraft(d => (d.touched || d.fixing !== null ? d : newDraft(template)));
  }, [scaffold, template]);

  const onKey = useCallback((k: Key) => setDraft(d => press(d, k)), []);
  // A tap on the figure (pack G1, GeometryCanvas) writes a point's or a
  // segment's name here, while this line can be typed in.
  useEffect(() => {
    if (readonly || disabled) {
      return undefined;
    }
    return listenFigureNames(name =>
      setDraft(d => pressAs(d, { insert: figureNameNodes(name), via: 'tile' }, `figure:${name}`)),
    );
  }, [readonly, disabled]);
  const onVariant = useCallback(
    (v: Variant) =>
      setDraft(d =>
        'insert' in v
          ? press(d, { insert: v.insert, via: 'variant' })
          : v.keys.reduce((dd, k) => pressAs(dd, k, `variant:${String(k)}`), d),
      ),
    [],
  );
  const onOpen = useCallback((line: SheetLine) => setDraft(reopen(line)), []);
  // « Mettre dans l'exposant », after a fraction key that put a power over a
  // bar (editor `alt`), until the next key (a 4 s timer was gone before a
  // tap on the simulator, 2026-11-21).
  const alt = draft.editor.alt;
  const onIntoExponent = useCallback(() => setDraft(intoExponent), []);
  // Only a line with x docks: its pad is two rows. The calculator of a
  // probability line is five, and docked it left the step card ~180 pt on an
  // iPhone 17 Pro (simulator, 2026-11-21): it stays under the page as before.
  const screenDock = useDock();
  const dock = letters === 'x' ? screenDock : null;
  const folded = useDockFolded(dock);
  const hiddenHere = useDockHidden();
  const owner = useId();
  // A tap on the line brings folded keys back (the line shows while folded
  // only under the voice panel).
  const onLineKey = useCallback(
    (k: Key) => {
      if (typeof k === 'object' && 'focus' in k) {
        dock?.fold(false, 'tap');
      }
      onKey(k);
    },
    [dock, onKey],
  );
  const onDrag = useCallback(
    (dir: 'left' | 'right') => setDraft(d => pressAs(d, dir, `drag:${dir}`)),
    [],
  );
  // «Dis ta ligne» (docs/VOICE_PLAN.md): lines with x, where the phone can.
  const speech = useSpeech();
  // «download»: French is not on the phone yet; the mic offers to get it.
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('none');
  const voiceOn = voiceStatus !== 'none';
  useEffect(() => {
    let alive = true;
    setVoiceStatus('none');
    if (speech && letters === 'x' && !readonly) {
      speech
        .status()
        .then(s => alive && setVoiceStatus(s))
        .catch(() => undefined);
    }
    return () => {
      alive = false;
    };
  }, [speech, letters, readonly]);
  const [voice, setVoice] = useState<VoiceState | null>(null);
  const stopVoice = useRef<(() => void) | null>(null);
  useEffect(() => () => stopVoice.current?.(), []);
  // What makes a reading more likely: the statement's pieces and his lines.
  const voiceContext = useMemo(
    () => [
      ...tiles.filter(x => x.source === 'piece').map(x => toLine(x.nodes)),
      ...lines.map(l => toLine(l.nodes)),
    ],
    [tiles, lines],
  );
  const listen = useCallback(async () => {
    if (!speech) {
      return;
    }
    if (voiceStatus === 'download') {
      setVoice({ kind: 'download' });
      return;
    }
    stopVoice.current?.();
    if (!(await speech.permission())) {
      setVoice({ kind: 'error', code: 'no_permission' });
      return;
    }
    let heard: string[] = [];
    let failed = false;
    setVoice({ kind: 'listening', words: '', level: 0, ready: false });
    stopVoice.current = speech.start(hintsFor(voiceContext), {
      onReady: () =>
        setVoice(v => (v?.kind === 'listening' ? { ...v, ready: true } : v)),
      onResult: (transcripts, final) => {
        heard = transcripts;
        if (!final) {
          // Words came: the recognizer hears, whatever it said before.
          setVoice(v =>
            v?.kind === 'listening'
              ? { ...v, ready: true, words: cleanHeard(transcripts[0] ?? '') }
              : v,
          );
        }
      },
      onLevel: level =>
        setVoice(v => (v?.kind === 'listening' ? { ...v, level } : v)),
      onError: code => {
        failed = true;
        setVoice({ kind: 'error', code });
      },
      onEnd: () => {
        stopVoice.current?.();
        stopVoice.current = null;
        if (failed) {
          return;
        }
        setVoice(v =>
          v?.kind === 'listening' || v?.kind === 'reading'
            ? heard.length === 0 || heard[0] === ''
              ? { kind: 'error', code: 'no_speech' }
              : {
                  kind: 'choosing',
                  heard: cleanHeard(heard[0] ?? ''),
                  candidates: readSpoken(heard, voiceContext).candidates,
                }
            : v,
        );
      },
    });
  }, [speech, voiceContext, voiceStatus]);
  const downloadFrench = useCallback(async () => {
    if (!speech) {
      return;
    }
    setVoice({ kind: 'downloading', percent: null });
    const result = await speech.download(percent =>
      setVoice(v => (v?.kind === 'downloading' ? { ...v, percent } : v)),
    );
    if (result === 'done') {
      setVoiceStatus('ready');
    }
    // He may have gone back to the keyboard meanwhile: then say nothing.
    setVoice(v =>
      v?.kind === 'downloading' ? { kind: 'downloaded', result } : v,
    );
  }, [speech]);
  const doneVoice = useCallback(() => {
    setVoice(v => (v?.kind === 'listening' ? { kind: 'reading' } : v));
    speech?.stop();
  }, [speech]);
  const closeVoice = useCallback(() => {
    speech?.cancel();
    stopVoice.current?.();
    stopVoice.current = null;
    setVoice(null);
  }, [speech]);
  // Hold the mic while speaking: let go to finish (a quick tap keeps listening).
  const micDown = useRef(0);
  const onPick = useCallback(
    (c: Candidate, index: number) => {
      const heard = voice?.kind === 'choosing' ? voice.heard : '';
      setDraft(d => {
        const p = press(d, { insert: c.nodes, via: 'voice' });
        return {
          ...p,
          keys: [
            ...d.keys,
            `heard:${heard}`,
            `voice_pick:${index}`,
            ...p.keys.slice(d.keys.length),
          ],
        };
      });
      setVoice(null);
    },
    [voice],
  );

  const fresh = () => newDraft(dropped ? null : template);
  const submit = () => {
    const r = finish(draft);
    if (!r.ok) {
      setDraft(r.draft);
      return;
    }
    onSubmit(r.raw, { nodes: r.nodes, fixes: r.fixes, keys: r.keys });
    setDraft(fresh());
  };

  const runs = stepRuns(lines);
  const numberOf = new Map(lines.map((l, i) => [l.id, i + 1]));
  const lastStep = runs[runs.length - 1]?.step.id;
  const empty = isEmpty(draft.editor);
  const canSubmit = !empty && !disabled;
  const issue =
    draft.issue &&
    `${theme.feedback.warning.icon} ${t(
      `worksheet.issue.${draft.issue.kind}`,
    )}`;
  const submitLabel = `${CHECK_MARK} ${t('worksheet.submit')}`;

  // The line, its chips and its keys: in the screen's dock when it has one.
  // Folded (D121, mockup option A): one bar, «J'écris ma ligne»; a tap
  // brings them back, his line as he left it (the draft stays here).
  const writing = readonly ? null : folded && !voice ? (
    <View style={styles.writing} testID={`${testID}-writing`}>
      <Pressable
        onPress={() => dock?.fold(false, 'tap')}
        style={({ pressed }) => [styles.unfold, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={t('worksheet.unfold')}
        accessibilityHint={t('worksheet.unfoldHint')}
        accessibilityState={{ expanded: false }}
        testID={`${testID}-unfold`}
      >
        <KeyboardIcon color={theme.color.ink} />
        <Text style={styles.unfoldLabel}>{t('worksheet.unfold')}</Text>
        <ChevronUpIcon color={theme.color.ink} />
      </Pressable>
    </View>
  ) : (
    <View style={styles.writing} testID={`${testID}-writing`}>
      {draft.fixing !== null && (
        <View style={styles.banner} testID={`${testID}-fixing`}>
          <Text style={styles.arabic}>{t('worksheet.fixing')}</Text>
          <Pressable
            onPress={() => setDraft(fresh())}
            disabled={disabled}
            style={[styles.textButton, disabled && styles.off]}
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            testID={`${testID}-fix-cancel`}
          >
            <Text style={styles.textButtonLabel}>
              {t('worksheet.cancelFix')}
            </Text>
          </Pressable>
        </View>
      )}
      {alt && (
        <Pressable
          onPress={onIntoExponent}
          disabled={disabled}
          style={({ pressed }) => [styles.altChip, pressed && styles.pressed]}
          accessibilityRole="button"
          testID={`${testID}-into-exponent`}
        >
          <Text style={styles.altChipLabel}>{t('worksheet.intoExponent')}</Text>
        </Pressable>
      )}
      <View style={styles.lineAndSubmit}>
        <View style={styles.draft} accessibilityLabel={t('worksheet.line')}>
          <EditorLine
            state={draft.editor}
            onKey={onLineKey}
            onDrag={onDrag}
            {...(draft.issue && { mark: draft.issue })}
            testID={`${testID}-draft`}
          />
        </View>
        {voiceOn && (
          <Pressable
            onPressIn={() => {
              micDown.current = Date.now();
              if (voice?.kind !== 'listening') {
                listen();
              }
            }}
            onPressOut={() => {
              if (Date.now() - micDown.current > HOLD_TO_TALK_MS) {
                doneVoice();
              }
            }}
            disabled={disabled}
            style={({ pressed }) => [
              styles.mic,
              (pressed || voice?.kind === 'listening') && styles.micOn,
              disabled && styles.off,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('worksheet.voice.mic')}
            accessibilityHint={t('worksheet.voice.micHint')}
            testID={`${testID}-mic`}
          >
            <MicIcon
              color={
                voice?.kind === 'listening'
                  ? theme.color.textOnAccent
                  : theme.color.pen
              }
            />
          </Pressable>
        )}
        {/* « Valider » keeps its word, beside the line (owner, 2026-11-21). */}
        <Pressable
          onPress={submit}
          disabled={!canSubmit}
          style={[styles.submit, !canSubmit && styles.submitDisabled]}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canSubmit, busy }}
          testID={`${testID}-submit`}
        >
          <View style={styles.submitRow}>
            {busy && (
              <ActivityIndicator
                size="small"
                color={theme.color.textOnAccent}
                testID={`${testID}-submit-busy`}
              />
            )}
            <Text style={styles.submitLabel}>{submitLabel}</Text>
          </View>
        </Pressable>
      </View>
      {issue && (
        <Text style={[styles.arabic, styles.issue]} testID={`${testID}-issue`}>
          {issue}
        </Text>
      )}
      {voice ? (
        <VoicePanel
          state={voice}
          onDone={doneVoice}
          onCancel={closeVoice}
          onPick={onPick}
          onAgain={listen}
          onKeyboard={closeVoice}
          onDownload={downloadFrench}
          testID={`${testID}-voice`}
        />
      ) : (
        <>
          <Tiles
            tiles={tiles}
            onKey={onKey}
            disabled={disabled}
            testID={testID}
          />
          <Pad
            counting={counting}
            {...(letters && { letters })}
            {...(notation && { notation })}
            variants={variants}
            {...(keyVariants && { keyVariants })}
            onKey={onKey}
            onVariant={onVariant}
            disabled={disabled}
            testID={testID}
          />
        </>
      )}
    </View>
  );
  useLayoutEffect(() => {
    if (dock) {
      if (writing && !hiddenHere) {
        dock.put(owner, writing);
      } else {
        dock.clear(owner);
      }
    }
  });
  useEffect(() => () => dock?.clear(owner), [dock, owner]);

  return (
    <View style={styles.root} testID={testID}>
      {prompt && (
        <RichView
          rich={prompt}
          fontFamily={theme.font.family.ui.bold}
          testID={`${testID}-prompt`}
        />
      )}
      <View accessibilityLabel={t('worksheet.page')} style={styles.page}>
        {runs.map((run, r) => (
          <View key={`${r}-${run.step.id}`} style={styles.run}>
            <StepLabel step={run.step} testID={`${testID}-step-${r}`} />
            {run.lines.map(line => (
              <PageLine
                key={line.id}
                line={line}
                n={numberOf.get(line.id) ?? 0}
                fixing={draft.fixing === line.id}
                onOpen={readonly || disabled ? null : onOpen}
                testID={testID}
              />
            ))}
          </View>
        ))}
      </View>
      {!readonly && lastStep !== step.id && (
        <StepLabel step={step} testID={`${testID}-step-now`} />
      )}
      {!readonly && scaffold && !dropped && draft.fixing === null && (
        <ScaffoldView
          scaffold={scaffold}
          shown={ownShown}
          disabled={disabled}
          onToggle={() => setOwnShown(o => !o)}
          onDrop={() => {
            setDropped(true);
            setDraft(newDraft(null));
          }}
          testID={testID}
        />
      )}
      {/* Without a dock, the writing part stays under the page (as before). */}
      {!dock && writing}
    </View>
  );
}

const StepLabel = memo(function StepLabelImpl({
  step,
  testID,
}: {
  step: SheetStep;
  testID: string;
}) {
  return (
    <RichView
      rich={step.label}
      fontSize={theme.font.size.small}
      color={theme.color.textSecondary}
      fontFamily={theme.font.family.ui.bold}
      testID={testID}
    />
  );
});

/** One line of the page: its number, the line as written, the engine's mark. */
const PageLine = memo(function PageLineImpl({
  line,
  n,
  fixing,
  onOpen,
  testID,
}: {
  line: SheetLine;
  n: number;
  fixing: boolean;
  onOpen: ((line: SheetLine) => void) | null;
  testID: string;
}) {
  const { t } = useTranslation();
  const mark = MARKS[line.mark];
  return (
    <Pressable
      disabled={!onOpen}
      {...(onOpen && {
        onPress: () => onOpen(line),
        accessibilityRole: 'button' as const,
        accessibilityHint: t('worksheet.fixHint'),
      })}
      style={[styles.pageLine, fixing && styles.fixingLine]}
      testID={`${testID}-line-${line.id}`}
    >
      <View style={styles.lineRow}>
        <Text style={styles.lineNumber}>{n}</Text>
        <View style={styles.lineMath}>
          <MathLine nodes={line.nodes} testID={`${testID}-math-${line.id}`} />
        </View>
        <Text
          style={[styles.mark, { color: mark.color }]}
          accessibilityLabel={t(`worksheet.mark.${line.mark}`)}
          testID={`${testID}-mark-${line.id}`}
        >
          {mark.icon}
        </Text>
      </View>
      {line.history.length > 0 && (
        <Text style={[styles.arabic, styles.fixed, styles.fr]}>
          {t('worksheet.fixed')}
        </Text>
      )}
    </Pressable>
  );
});

function ScaffoldView({
  scaffold,
  shown,
  disabled,
  onToggle,
  onDrop,
  testID,
}: {
  scaffold: Scaffold;
  shown: boolean;
  disabled: boolean;
  onToggle: () => void;
  onDrop: () => void;
  testID: string;
}) {
  const { t } = useTranslation();
  if (scaffold.level === 1) {
    return (
      <View style={styles.scaffold}>
        <Pressable
          onPress={onToggle}
          disabled={disabled}
          style={[styles.chip, disabled && styles.off]}
          accessibilityRole="button"
          accessibilityState={{ expanded: shown, disabled }}
          testID={`${testID}-scaffold-chip`}
        >
          <Text style={styles.chipLabel}>{t('worksheet.scaffold.chip')}</Text>
        </Pressable>
        {shown && (
          <MathLine
            nodes={scaffold.from.nodes}
            testID={`${testID}-scaffold-yours`}
          />
        )}
      </View>
    );
  }
  if (scaffold.level === 2) {
    return (
      <View style={styles.scaffold}>
        <Text style={[styles.arabic, styles.fr]}>
          {t('worksheet.scaffold.yours')}
        </Text>
        <MathLine
          nodes={scaffold.from.nodes}
          testID={`${testID}-scaffold-yours`}
        />
      </View>
    );
  }
  return (
    <View style={styles.scaffold}>
      <Text style={styles.arabic} testID={`${testID}-scaffold-same`}>
        {t('worksheet.scaffold.same')}
      </Text>
      <Pressable
        onPress={onDrop}
        disabled={disabled}
        style={[styles.textButton, disabled && styles.off]}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        testID={`${testID}-scaffold-drop`}
      >
        <Text style={styles.textButtonLabel}>
          {t('worksheet.scaffold.drop')}
        </Text>
      </Pressable>
    </View>
  );
}

const Tiles = memo(function TilesImpl({
  tiles,
  onKey,
  disabled,
  testID,
}: {
  tiles: readonly Tile[];
  onKey: (k: Key) => void;
  disabled: boolean;
  testID: string;
}) {
  const { t } = useTranslation();
  if (tiles.length === 0) {
    return null;
  }
  return (
    <View style={styles.tiles} accessibilityLabel={t('worksheet.tiles')}>
      {tiles.map((tile, i) => {
        const piece = tile.source === 'piece';
        return (
          <Pressable
            key={tile.text}
            onPress={() =>
              onKey({
                insert: tile.nodes,
                via: piece ? 'piece' : 'tile',
                ...(tile.into && { into: true as const }),
              })
            }
            disabled={disabled}
            style={({ pressed }) => [
              styles.tile,
              piece && styles.piece,
              pressed && styles.pressed,
              disabled && styles.off,
            ]}
            accessibilityRole="button"
            accessibilityLabel={tile.text}
            accessibilityHint={t(piece ? 'worksheet.piece' : 'worksheet.tile')}
            accessibilityState={{ disabled }}
            testID={`${testID}-tile-${i}`}
          >
            {piece ? (
              <MathLine nodes={tile.nodes} testID={`${testID}-piece-${i}`} />
            ) : (
              <Text style={styles.tileText}>{tile.text}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
});

const NO_VARIANTS: readonly Variant[] = [];
/** Held longer than this, letting go of the mic ends the listening. */
const HOLD_TO_TALK_MS = 400;

/** The folded dock's bar (D121): a keyboard (decorative, the bar has its words). */
function KeyboardIcon({ color }: { color: string }) {
  return (
    <Svg
      width={theme.size.toneIcon}
      height={theme.size.toneIcon}
      viewBox="0 0 24 24"
      fill="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
        stroke={color}
        strokeWidth={theme.border.thick}
      />
      <Path
        d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"
        stroke={color}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** The folded dock's bar: a chevron up, the dock opens upwards. */
function ChevronUpIcon({ color }: { color: string }) {
  return (
    <Svg
      width={theme.size.toneIcon}
      height={theme.size.toneIcon}
      viewBox="0 0 24 24"
      fill="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Path
        d="M6 15l6-6 6 6"
        stroke={color}
        strokeWidth={theme.border.thick}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

/** The keys of a line: one calculator, or layers (« f(x) », « 123 », « Fonctions »). */
const Pad = memo(function PadImpl({
  counting,
  letters,
  notation,
  variants,
  keyVariants,
  onKey,
  onVariant,
  disabled,
  testID,
}: {
  counting: boolean | 'numbers' | 'full';
  letters?: 'x' | 'n';
  notation?: PadOptions['notation'];
  variants: readonly Variant[];
  keyVariants?: Readonly<Partial<Record<PadKey, readonly Variant[]>>>;
  onKey: (k: Key) => void;
  onVariant: (v: Variant) => void;
  disabled: boolean;
  testID: string;
}) {
  const { t } = useTranslation();
  const layers = useMemo(
    () =>
      padLayers({
        counting,
        ...(letters && { letters }),
        ...(notation && { notation }),
      }),
    [counting, letters, notation],
  );
  const [at, setAt] = useState(0);
  /** The key whose variants are open, or null. */
  const [open, setOpenKey] = useState<PadKey | null>(null);
  const setOpen = useCallback(
    (v: PadKey | false) => setOpenKey(v === false ? null : v),
    [],
  );
  const variantsOf = (k: PadKey): readonly Variant[] =>
    k === 'e' ? variants : keyVariants?.[k] ?? NO_VARIANTS;
  const layer = layers[Math.min(at, layers.length - 1)]!;
  const layered = layers.length > 1;
  // Any key closes the variants (a tap elsewhere on the pad).
  const tap = useCallback(
    (k: PadKey) => {
      setOpen(false);
      onKey(editorKey(k));
    },
    [onKey, setOpen],
  );
  const key = (k: PadKey, grow = true) => {
    const name = a11yName(k);
    // A claim word (pack G1) is written with its spaces, labelled without.
    const label = KEY_LABEL[k] ?? k.trim();
    const withVariants = VARIANT_KEYS.includes(k) && variantsOf(k).length > 0;
    return (
      <KeyButton<PadKey>
        key={k}
        k={k}
        onKey={tap}
        label={label}
        a11y={name ? t(`worksheet.key.${name}`) : k.trim()}
        grow={grow}
        small={label.length > 2}
        tool={TOOLS.includes(k)}
        emphasis={
          k === 'div' ||
          k === 'choose' ||
          k === 'arrange' ||
          k === 'frac' ||
          k === 'pow' ||
          k === 'lim'
        }
        {...(k === 'frac' && { icon: <FracIcon /> })}
        {...(withVariants && {
          onLongPress: () => setOpen(k),
          hint: t(
            k === 'lim'
              ? 'worksheet.variantsLimHint'
              : k === 'inf'
              ? 'worksheet.variantsInfHint'
              : 'worksheet.variantsHint',
          ),
        })}
        disabled={disabled}
        testID={`${testID}-key-${k}`}
      />
    );
  };
  return (
    <View style={styles.pad}>
      {layered && (
        <View style={styles.layerRow} testID={`${testID}-layers`}>
          {layers.map((l, i) => {
            const selected = l.id === layer.id;
            return (
              <Pressable
                key={l.id}
                onPress={() => {
                  setOpen(false);
                  setAt(i);
                }}
                disabled={disabled}
                style={[
                  styles.layerChip,
                  selected && styles.layerChipOn,
                  disabled && styles.off,
                ]}
                accessibilityRole="tab"
                accessibilityState={{ selected, disabled }}
                testID={`${testID}-layer-${l.id}`}
              >
                <Text
                  style={[styles.layerLabel, selected && styles.layerLabelOn]}
                >
                  {t(`worksheet.layer.${l.id}`)}
                </Text>
              </Pressable>
            );
          })}
          <View style={styles.layerSpace} />
          {/* «+» and «−» stay inside an exponent (x^(n+1)): → steps out of it.
              The 123 layer has its own ← → row. */}
          {layer.id !== 'digits' && key('right', false)}
          {key('back', false)}
        </View>
      )}
      {open !== null && (
        <View
          style={styles.variants}
          accessibilityLabel={t(
            open === 'lim'
              ? 'worksheet.variantsLim'
              : open === 'inf'
              ? 'worksheet.variantsInf'
              : 'worksheet.variants',
          )}
          testID={`${testID}-variants`}
        >
          {open !== 'e' && (
            <Text style={styles.variantsTitle}>
              {t(
                open === 'lim'
                  ? 'worksheet.variantsLim'
                  : 'worksheet.variantsInf',
              )}
            </Text>
          )}
          {variantsOf(open).map(v => (
            <Pressable
              key={v.id}
              onPress={() => {
                setOpen(false);
                onVariant(v);
              }}
              style={({ pressed }) => [
                styles.variant,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={v.id}
              testID={`${testID}-variant-${v.id}`}
            >
              <MathLine nodes={v.nodes} />
            </Pressable>
          ))}
        </View>
      )}
      {layer.rows.map((row, r) => (
        <View key={`${layer.id}-${r}`} style={styles.padRow}>
          {/* Rows with fewer keys keep the key width of the first row. */}
          {row.map(k =>
            key(k, !layered || row.length === layer.rows[0]!.length),
          )}
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  // A French label (LTR) where the style is shared with derja sentences.
  fr: { writingDirection: 'ltr' },
  root: { gap: theme.space.sm },
  page: { gap: theme.space.sm },
  run: { gap: theme.space.xxs },
  writing: { gap: theme.space.sm },
  pageLine: {
    borderRadius: theme.radius.button,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxs,
    minHeight: theme.size.touch,
    justifyContent: 'center',
  },
  // The line being fixed: pen border (and the banner says so in words).
  fixingLine: {
    borderWidth: theme.border.active,
    borderColor: theme.color.penEdge,
  },
  lineRow: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.xs,
    direction: 'ltr',
  },
  lineNumber: {
    width: theme.editor.markColumn,
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.small,
    color: theme.color.textSecondary,
    writingDirection: 'ltr',
  },
  lineMath: { flex: 1 },
  mark: {
    width: theme.editor.markColumn,
    fontSize: theme.editor.mark,
    textAlign: 'center',
  },
  fixed: { fontSize: theme.font.size.caption, color: theme.color.inkMuted },
  arabic: {
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.small,
    color: theme.color.ink,
    textAlign: 'right',
  },
  issue: {
    padding: theme.space.sm,
    borderRadius: theme.radius.button,
    backgroundColor: theme.feedback.warning.surface,
    color: theme.feedback.warning.text,
  },
  banner: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
    padding: theme.space.sm,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.highlighterSoft,
  },
  textButton: {
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    justifyContent: 'center',
  },
  textButtonLabel: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.pen,
    textDecorationLine: 'underline',
  },
  scaffold: {
    gap: theme.space.xs,
    padding: theme.space.sm,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.thin,
    borderStyle: 'dashed',
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.surfaceMuted,
  },
  chip: {
    alignSelf: theme.reading.startAlign,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.border.line,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.card,
    justifyContent: 'center',
  },
  chipLabel: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.pen,
    writingDirection: 'ltr',
  },
  tiles: {
    flexDirection: theme.mathSide.row,
    flexWrap: 'wrap',
    gap: theme.space.xs,
    direction: 'ltr',
  },
  tile: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { backgroundColor: theme.color.highlighterSoft },
  tileText: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.title,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  pad: { gap: theme.editor.keyGap, direction: 'ltr' },
  // The layer chips, with ⌫ at their end (on every layer).
  layerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    direction: 'ltr',
  },
  layerSpace: { flex: 1 },
  layerChip: {
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.surfaceMuted,
    justifyContent: 'center',
  },
  layerChipOn: { backgroundColor: theme.color.inkFill },
  layerLabel: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  layerLabelOn: { color: theme.color.textOnAccent },
  // The long press on e: its variants, above the keys.
  variants: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.space.xs,
    padding: theme.space.xs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    direction: 'ltr',
  },
  // The popup's title (« x tend vers… », « L'infini »), French on the light ink.
  variantsTitle: {
    width: '100%',
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.textOnAccent,
    writingDirection: 'ltr',
  },
  variant: {
    minWidth: theme.size.touch,
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.sm,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // A piece of an expression: highlighter fill (a number tile has a pen border).
  piece: {
    backgroundColor: theme.color.highlighterSoft,
    borderColor: theme.color.highlighterSoft,
    paddingHorizontal: theme.space.sm,
  },
  padRow: { flexDirection: theme.mathSide.row, gap: theme.editor.keyGap },
  // The line and « Valider » share a row (the line takes the room left).
  lineAndSubmit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.xs,
    direction: 'ltr',
  },
  draft: { flex: 1 },
  submit: {
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.inkFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The other reading of the fraction key: a pen-bordered chip over the line.
  altChip: {
    alignSelf: 'flex-start',
    minHeight: theme.size.touch,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    borderWidth: theme.border.line,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.surfaceMuted,
    justifyContent: 'center',
  },
  altChipLabel: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.pen,
    writingDirection: 'ltr',
  },
  // The mic beside the line: pen tint, filled while it listens.
  mic: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.size.touch / 2,
    backgroundColor: theme.color.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micOn: { backgroundColor: theme.color.penFill },
  // The folded dock (D121, mockup option A): one bar, a keyboard, «J'écris
  // ma ligne», a chevron up; French, read left to right in both languages.
  unfold: {
    minHeight: theme.size.touch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.space.sm,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.penEdge,
    backgroundColor: theme.color.surfaceMuted,
  },
  unfoldLabel: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.body,
    color: theme.color.ink,
  },
  submitDisabled: { backgroundColor: theme.color.inkDisabledFill },
  submitRow: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  // Off while an answer is on its way: dimmed, and announced as disabled.
  off: { opacity: theme.opacity.disabled },
  submitLabel: {
    color: theme.color.textOnAccent,
    fontSize: theme.font.size.body,
    fontFamily: theme.font.family.ui.bold,
  },
});
