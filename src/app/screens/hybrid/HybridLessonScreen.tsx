/**
 * The lesson board (plan v2, track B): one question, led by the conductor.
 * Header (back, title, question); a question opens with its trip (the
 * question's map, and «نبداو»). Then three segments that open the sheets
 * «التمرين», «الطريق» (the map with where he is; it flashes for a moment at
 * «نبداو»; no progress strip over the card, owner 2026-11-11), «اللي لقيناه»; his finished
 * steps folded to one line each; the card of the step he is on; the chat
 * drawer for free text. Instant replies need no network; the AI answers only where
 * the conductor asks for it (the Mover), and the prepared reply shows when
 * it does not. An exercise with a printed figure (a probability tree)
 * shows it on the trip, in «التمرين», small on the step card and, with what
 * he found, in «اللي لقيناه» (src/hybrid/figure.ts).
 *
 * The screen moves only to show what just appeared on the card (the top of
 * a new exchange, the case card, the paper back), and never while his
 * finger is on it or it is still gliding; growing content (a group he adds
 * on the case) does not move it.
 */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
} from 'react-native';

import { partContext, type LoadedExercise } from '../../../content/loader';
import { HELP_SOURCES } from '../../../content/help/help';
import { downloadedLesson } from '../../../content/lessons/downloaded';
import { appPaperQuestions, pinnedMath } from '../../../content/paper';
import { ComponentHost } from '../../../components/ComponentHost';
import type { ComponentEvent } from '../../../components/contract';
import { pinnedFigure } from '../../../hybrid/figure';
import { boardVectorArrows, withArrows } from '../../../hybrid/vectorArrows';
import type { Mover, Templates } from '../../../hybrid/mover';
import type { DoneRecord } from '../../../state/doneParts';
import type { KeyValueStore } from '../../../storage/kv';
import { RichView } from '../../../lesson/feed/RichView';
import {
  DockProvider,
  DockSlot,
  DockStore,
} from '../../../lesson/worksheet/Dock';
import { theme } from '../../../theme';
import { BrandMark } from '../../brand/BrandMark';
import type { DevHybridAct } from '../../dev/launch';
import { BoardSheet } from './board/BoardSheet';
import { ExerciseTab } from './board/ExerciseTab';
import { FoundTab } from './board/FoundTab';
import { RoadTab } from './board/RoadTab';
import { TabBar, type BoardTab } from './board/TabBar';
import { QuestionDone } from './QuestionDone';
import { CollapsedStep } from './CollapsedStep';
import { DevOverlay } from './DevOverlay';
import { Handoff } from './solo/Handoff';
import { PaperFirst } from './solo/PaperFirst';
import { SoloSheet } from './solo/SoloSheet';
import { hasFrenchTwins } from './LanguageChip';
import { ExchangeView, StepCard } from './StepCard';
import {
  AskProvider,
  noTeacher,
  TeacherScreen,
  type AskRequest,
  type TeacherAi,
} from './teacher';
import { useHybridSession } from './useHybridSession';
import { teacherDraft } from '../../toolEvents';

/** A figure the registry refuses shows its neutral fallback; the board goes on. */
const noFigureError = () => {};
import { AiHelpContext, useAiHelp } from './aihelp/useAiHelp';
import type { AiBudget } from '../../../ai/budget/monthly';
import type { Event } from '../../../telemetry/events';
import type { HelpAi, MenuEntry } from '../../../ai/help';
import type { QuestionCtx } from '../../../hybrid/conductor/conductor';
import { loadErrors } from '../../../mistakes/log';
import { errorView, type ErrorView } from '../../../mistakes/view';
import { appStore } from '../../../storage/appStore';
import { CATALOG, exerciseName } from '../../exercises';
import { ErrorsMet } from '../mistakes/ErrorsMet';
import { MistakesFlow } from '../mistakes/MistakesFlow';

const BACK_MARK = '→';
/** How long «الطريق» flashes once «نبداو» puts the map there. */
const FLASH_MS = 2500;
/** What just appeared is measured after its layout is in (ms). */
const SETTLE_MS = 80;
/** A top already in this upper part of the screen is left where it is. */
const REVEAL_BAND = 0.6;
/** Scroll events while he drags: often enough to know where the screen is. */
const SCROLL_THROTTLE_MS = 100;
/** A glide that never reported its end is over after this long (ms). */
const GLIDE_MAX_MS = 2000;
/** A finger that takes the board up this far folds the dock's keys (D97). */
const FOLD_SCROLL_PT = 24;

export interface HybridLessonScreenProps {
  loaded: LoadedExercise;
  raw: unknown;
  questionId: string;
  onBack: () => void;
  /** Opens another question of this exercise (the next one, after the end). */
  onNext?: (questionId: string) => void;
  /** The AI side (default: none, the prepared replies only). */
  mover?: Mover;
  templates?: Templates;
  /** The teacher's answers (default: none; the glossary still answers). */
  teacher?: TeacherAi;
  /** «Demande au prof» under the help levels (D110; default: no buttons). */
  help?: HelpAi;
  /** The month's AI budget the help reads (default: no limit). */
  helpBudget?: AiBudget;
  /** The components a help answer may show (default: none, text only). */
  helpMenu?: (ctx: QuestionCtx) => MenuEntry[];
  /** Tests: memory stores. */
  store?: KeyValueStore;
  doneRecord?: DoneRecord;
  /** Tests: where the board's events go (default: the app's event log). */
  eventSink?: { append(events: readonly Event[]): void };
  /**
   * Debug builds only (`-devHybridActs`, src/app/dev/launch.ts): acts played
   * once after the board opens, through the path its buttons use.
   */
  devActs?: readonly DevHybridAct[];
}

function Ended({
  next,
  onNext,
  onBack,
  bare = false,
  pop = false,
}: {
  next: { id: string; label: string } | null;
  onNext: () => void;
  onBack: () => void;
  /** Only the actions: the solo sheet's end card says it is done (D100). */
  bare?: boolean;
  /** He finished it here, now: the stamp pops once. */
  pop?: boolean;
}) {
  const { t } = useTranslation();
  const actions = (
    <View style={styles.endedActions}>
      {next && (
        <Pressable
          style={styles.primary}
          accessibilityRole="button"
          testID="hybrid-next-question"
          onPress={onNext}
        >
          <View style={styles.row}>
            <Text style={styles.primaryText}>{t('hybrid.ended.next')}</Text>
            <Text style={styles.primaryText}>{next.label}</Text>
          </View>
        </Pressable>
      )}
      <Pressable
        style={styles.secondary}
        accessibilityRole="button"
        testID="hybrid-back-to-list"
        onPress={onBack}
      >
        <Text style={styles.secondaryText}>{t('hybrid.ended.list')}</Text>
      </Pressable>
    </View>
  );
  if (bare) {
    return <View testID="hybrid-ended">{actions}</View>;
  }
  return (
    <QuestionDone
      heading={t('hybrid.solo.doneHead')}
      line={t('hybrid.ended.title')}
      burst={false}
      pop={pop}
      testID="hybrid-ended"
    >
      {actions}
    </QuestionDone>
  );
}

export function HybridLessonScreen(p: HybridLessonScreenProps) {
  const { t } = useTranslation();
  const s = useHybridSession({
    loaded: p.loaded,
    raw: p.raw,
    questionId: p.questionId,
    ...(p.mover && { mover: p.mover }),
    ...(p.templates && { templates: p.templates }),
    ...(p.store && { store: p.store }),
    ...(p.doneRecord && { doneRecord: p.doneRecord }),
    ...(p.eventSink && { eventSink: p.eventSink }),
  });
  const [tab, setTab] = useState<BoardTab | null>(null);
  // «Mes erreurs» over the board (null: closed), on one error or its list.
  const [errorsAt, setErrorsAt] = useState<{ id: string | null } | null>(null);
  const [errorStore] = useState(() => p.store ?? appStore());
  // «Demande au prof» under the help levels (D110): its answers, and its
  // wait, which dims the board like a move's (B9).
  const help = useAiHelp({
    ai: p.help ?? null,
    budget: p.helpBudget ?? null,
    store: errorStore,
    ctx: s.ctx,
    state: s.state,
    ...(p.helpMenu && { menu: p.helpMenu }),
  });
  const boardWaiting = s.waiting || help.pending;
  const { ended: questionDone, errorsHere } = s;
  const errorsMet = useMemo(() => {
    if (!questionDone || errorsHere.length === 0) {
      return [];
    }
    const log = loadErrors(errorStore);
    return errorsHere.flatMap((id): ErrorView[] => {
      const v = errorView(log, id, CATALOG);
      return v ? [v] : [];
    });
  }, [questionDone, errorsHere, errorStore]);
  const scroll = useRef<ScrollViewInstance>(null);
  const openRoad = useCallback(() => setTab('road'), []);
  // «نبداو»: the map goes into «الطريق»; the segment flashes for a moment.
  const { touring, send } = s;
  const wasTouring = useRef(touring);
  const [flash, setFlash] = useState(false);
  useEffect(() => {
    const ended = wasTouring.current && !touring;
    wasTouring.current = touring;
    if (!ended) {
      return undefined;
    }
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), FLASH_MS);
    return () => clearTimeout(timer);
  }, [touring]);
  const start = useCallback(() => send({ kind: 'continue' }), [send]);
  const startSolo = useCallback(() => send({ kind: 'solo' }), [send]);
  // «تعطّلت؟» on the solo sheet: the hand-over shows before the steps go on.
  const [handoff, setHandoff] = useState(false);
  const { solo } = s;
  useEffect(() => {
    if (!solo) {
      setHandoff(false);
    }
  }, [solo]);
  const goSteps = useCallback(() => send({ kind: 'steps' }), [send]);
  // «الأستاذ»: his own screen; a long press opens it with the question asked.
  const [teacherOpen, setTeacherOpen] = useState(false);
  const [teacherAsk, setTeacherAsk] = useState<AskRequest | null>(null);
  const openTeacher = useCallback(() => {
    setTeacherAsk(null);
    setTeacherOpen(true);
  }, []);
  const askTeacher = useCallback((r: AskRequest) => {
    setTeacherAsk(r);
    setTeacherOpen(true);
  }, []);
  const closeTeacher = useCallback(() => setTeacherOpen(false), []);
  // From a sheet (its own modal): the sheet closes, then the teacher opens.
  const askFromSheet = useCallback(
    (r: AskRequest) => {
      setTab(null);
      askTeacher(r);
    },
    [askTeacher],
  );

  // Debug builds: the acts given at launch, one per answer (the next one
  // waits while the AI side is asked). An act that has no button at that
  // moment («نبداو» after the trip, «نرجعو للسؤال» with no example) is skipped.
  const { devActs } = p;
  const [devAt, setDevAt] = useState(0);
  const devPlayed = useRef(0);
  const { waiting } = s;
  const onExample = s.state.onCase !== null;
  useEffect(() => {
    const a = __DEV__ && !waiting ? devActs?.[devAt] : undefined;
    // Each act once, even if the effect runs again before the next render.
    if (!a || devPlayed.current !== devAt) {
      return;
    }
    devPlayed.current = devAt + 1;
    switch (a.type) {
      case 'start':
        if (touring) {
          send({ kind: 'continue' });
        }
        break;
      case 'back':
        if (onExample) {
          send({ kind: 'continue' });
        }
        break;
      case 'dontKnow':
        send({ kind: 'dont_know' });
        break;
      case 'line':
        send({ kind: 'line', raw: a.raw });
        break;
      case 'choice':
        send({ kind: 'choice', optionId: a.optionId });
        break;
      case 'sheet':
        setTab(a.tab);
        break;
    }
    setDevAt(devAt + 1);
  }, [devActs, devAt, waiting, touring, onExample, send]);

  // Where the screen is, and whether he is moving it (B11).
  const port = useRef({ height: 0, offset: 0, content: 0 });
  const touching = useRef(false);
  const glideUntil = useRef(0);
  const cardY = useRef(0);
  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (revealTimer.current) {
        clearTimeout(revealTimer.current);
      }
    },
    [],
  );
  /** Bring a top on the card into view, unless he is on the screen or it is in view already. */
  const reveal = useCallback((at: () => number | undefined) => {
    if (revealTimer.current) {
      clearTimeout(revealTimer.current);
    }
    revealTimer.current = setTimeout(() => {
      revealTimer.current = null;
      const y = at();
      if (
        y === undefined ||
        touching.current ||
        Date.now() < glideUntil.current
      ) {
        return;
      }
      const top = cardY.current + y;
      const v = port.current;
      if (
        v.height > 0 &&
        top >= v.offset &&
        top <= v.offset + v.height * REVEAL_BAND
      ) {
        return;
      }
      const want = Math.max(0, top - theme.space.sm);
      const max = Math.max(0, v.content - v.height);
      scroll.current?.scrollTo({
        y: v.content > 0 ? Math.min(want, max) : want,
        animated: true,
      });
    }, SETTLE_MS);
  }, []);
  // The dock (D97): the line and its keys at the bottom of the board. Each
  // fold to its «J'écris ma ligne» bar and each opening is logged (D121):
  // `stepId` the step he writes for, or `solo` on the solo sheet.
  const foldedAt = useRef({ note: s.note, stepId: 'solo', questionId: '' });
  foldedAt.current = {
    note: s.note,
    stepId: s.solo ? 'solo' : s.frame?.frameId ?? 'solo',
    questionId: s.ctx.questionId,
  };
  const [dock] = useState(
    () =>
      new DockStore((folded, via) => {
        const f = foldedAt.current;
        f.note({
          t: 'dock',
          questionId: f.questionId,
          stepId: f.stepId,
          action: folded ? 'fold' : 'unfold',
          via,
        });
      }),
  );
  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = e.nativeEvent.contentOffset.y;
      // His finger takes the board up to read earlier lines: fold the keys.
      if (touching.current && y < port.current.offset - FOLD_SCROLL_PT) {
        dock.fold(true, 'scroll');
      }
      port.current.offset = y;
    },
    [dock],
  );
  const onCardLayout = useCallback((e: LayoutChangeEvent) => {
    cardY.current = e.nativeEvent.layout.y;
  }, []);

  const questions = useMemo(
    () => appPaperQuestions(p.loaded.exercise),
    [p.loaded.exercise],
  );
  const questionLabels = useMemo(
    () => Object.fromEntries(questions.map(q => [q.id, q.label])),
    [questions],
  );
  const at = questions.findIndex(q => q.id === p.questionId);
  const label = questions[at]?.label ?? p.questionId;
  const nextQ = at >= 0 ? questions[at + 1] : undefined;
  const next =
    p.onNext && nextQ && nextQ.status === 'available'
      ? { id: nextQ.id, label: nextQ.label }
      : null;
  const step = s.frame ? s.ctx.frames.get(s.frame.frameId) : undefined;
  // A step he closes here with his own right answer gets the small flourish
  // (closeFlourish.tsx); not the ones already closed when the question
  // opened, a step reused from an earlier question, or one closed after the
  // full solution was shown.
  const [closedAtOpen] = useState(
    () => new Set(s.steps.filter(x => x.status === 'done').map(x => x.key)),
  );
  const [endedAtOpen] = useState(() => s.ended);
  const closedHere = (x: (typeof s.steps)[number]): boolean =>
    !closedAtOpen.has(x.key) &&
    x.fromQuestionId === null &&
    !(s.kept[x.key] ?? []).some(e => e.reason === 'reveal');
  // The question's own experiment (a bureau, a comité), else the exercise's.
  const experiment = partContext(p.loaded.exercise, p.questionId).experiment;
  const labelOf = (id: string) => questionLabels[id] ?? id;
  // Finished steps he opened again in the timeline (they fold by default).
  const [openSteps, setOpenSteps] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const toggleStep = useCallback(
    (key: string) =>
      setOpenSteps(o => {
        const n = new Set(o);
        if (!n.delete(key)) {
          n.add(key);
        }
        return n;
      }),
    [],
  );
  // An analysis exercise's function (« f(x) = … »), pinned with the goal
  // while he writes lines, to start from it (owner, 2026-11-22): the one of
  // the question's part (« φ(x) = … » in Partie A, « f(x) = … » in Partie
  // B), else the exercise's (UX retest 2026-11-25, K2); in a part that opens
  // on a list of limits, the question's own (pinnedMath, 2026-11-29).
  const definition = useMemo(() => {
    const e = p.loaded.exercise;
    if (e.subject !== 'analysis') {
      return null;
    }
    const math = pinnedMath(e, p.questionId);
    return math ? { math } : null;
  }, [p.loaded.exercise, p.questionId]);
  // «Derja | FR» only where the exercise or its help has French twins (D114).
  const [frenchTwins] = useState(() =>
    hasFrenchTwins(
      p.raw,
      // A downloaded lesson's help comes first (§6.10).
      downloadedLesson(p.loaded.exercise.id)?.help ??
        HELP_SOURCES[p.loaded.exercise.id],
    ),
  );
  // The function also on a pick about it (where its pieces go); the goal
  // only while he writes.
  const writing = solo || s.frame?.type === 'lines';
  const pinnedDefinition =
    writing || s.frame?.type === 'cards' ? definition : null;
  const pinnedGoal = writing ? s.target : null;
  // A plane figure (pack G1, mockup A «Figure épinglée»): pinned as a strip
  // above the board on every step; a tap opens it, a tap on a point or a
  // segment writes its name on his line. Its events go to the board's log.
  const geoFigure = useMemo(
    () => pinnedFigure(p.loaded, p.questionId),
    [p.loaded, p.questionId],
  );
  const figureAt = useRef({ note: s.note, stepId: 'solo', questionId: '' });
  figureAt.current = {
    note: s.note,
    stepId: s.solo ? 'solo' : s.frame?.frameId ?? 'solo',
    questionId: s.ctx.questionId,
  };
  const onFigureEvent = useCallback((e: ComponentEvent) => {
    const f = figureAt.current;
    f.note({
      t: 'component_event',
      questionId: f.questionId,
      stepId: f.stepId,
      component: e.component,
      name: e.name,
      payload: e.payload,
    });
  }, []);
  // The line step the solo sheet writes for (its keys: C(n,k), x...).
  const soloKey = useMemo(() => {
    const done = s.state.solo?.done ?? [];
    for (const id of s.state.route.slice(s.state.at)) {
      const f = s.ctx.frames.get(id)?.frame;
      if (f?.type === 'lines' && !done.includes(id)) {
        return f.key;
      }
    }
    return null;
  }, [s.ctx, s.state]);
  // Pack V1 (mockup A): after «Vérifier» on a vector step, the pinned figure
  // draws his last line's arrows (a wrong side dashed); never while he types.
  const vectorKey = s.solo ? soloKey : step?.frame.type === 'lines' ? step.frame.key : null;
  const pinnedSpec = useMemo(() => {
    if (!geoFigure) {
      return null;
    }
    const arrows = boardVectorArrows(s.ctx.pack.main?.graph, vectorKey, s.solo ? s.sheet : s.card);
    return withArrows(geoFigure, arrows);
  }, [geoFigure, s.ctx, vectorKey, s.solo, s.sheet, s.card]);
  // His solo lines that finished a step (the hand-over's green card).
  const soloLines = s.sheet
    .filter(x => x.reason === 'solo_credit')
    .flatMap(x => x.his.flatMap(c => (c.kind === 'typed' ? [c.raw] : [])));

  return (
    <KeyboardAvoidingView
      style={styles.root}
      // Android draws edge to edge (gradle edgeToEdgeEnabled): the window is
      // no longer resized for the keyboard (adjustResize does nothing), so
      // with no behavior the keyboard covered the input there (student test
      // 2026-11-18). 'padding' lifts the content on both platforms.
      behavior={Platform.select({ ios: 'padding', android: 'padding' })}
      testID="hybrid-screen"
    >
      {/* A long press on a formula or on the paper's French asks the teacher. */}
      <AskProvider exerciseId={s.ctx.exerciseId} onAsk={askTeacher}>
        <AiHelpContext.Provider value={help}>
        <DockProvider store={dock}>
          <View style={styles.header}>
            <Pressable
              style={styles.headerButton}
              accessibilityRole="button"
              accessibilityLabel={t('hybrid.back')}
              testID="hybrid-back"
              onPress={p.onBack}
            >
              <Text style={styles.headerMark}>{BACK_MARK}</Text>
            </Pressable>
            <View style={styles.headerTitle}>
              {/* Its French name (owner, 2026-11-19: no Arabic exercise names). */}
              <Text
                style={styles.headerName}
                numberOfLines={1}
                accessibilityLanguage="fr"
                testID="hybrid-exercise-name"
              >
                {exerciseName(p.loaded.exercise.title.fr)}
              </Text>
              <View style={styles.row}>
                <Text style={styles.headerSub}>{t('hybrid.question')}</Text>
                <Text style={styles.headerSub}>{label}</Text>
              </View>
            </View>
            <Pressable
              style={styles.teacher}
              accessibilityRole="button"
              testID="hybrid-teacher"
              onPress={openTeacher}
            >
              <Text style={styles.teacherText}>{t('hybrid.teacher.open')}</Text>
              <BrandMark size={theme.size.toneIcon + theme.space.xxs} />
            </Pressable>
          </View>
          <View style={styles.tabs}>
            <TabBar
              selected={null}
              flash={flash ? 'road' : null}
              onSelect={setTab}
            />
          </View>
          {!touring && pinnedSpec && (
            <View style={styles.figureStrip} testID="hybrid-figure">
              <ComponentHost
                spec={pinnedSpec}
                defaultInstanceId="pinned-figure"
                mode="interactive"
                onEvent={onFigureEvent}
                onError={noFigureError}
              />
            </View>
          )}
          {/* What the statement asks to show, pinned while he writes lines (D97). */}
          {!touring &&
            !(solo && handoff) &&
            (pinnedGoal || pinnedDefinition) && (
              <View style={styles.goalBox}>
                {pinnedDefinition && (
                  <View
                    style={styles.goal}
                    accessibilityLabel={t('hybrid.goal.definitionA11y')}
                    testID="hybrid-definition"
                  >
                    <View style={styles.goalMath}>
                      <RichView rich={pinnedDefinition} variant="paper" />
                    </View>
                  </View>
                )}
                {pinnedGoal && (
                  <View
                    style={styles.goal}
                    accessibilityLabel={t('hybrid.goal.a11y')}
                    testID="hybrid-goal"
                  >
                    <Text style={styles.goalTag}>{t('hybrid.goal.tag')}</Text>
                    <View style={styles.goalMath}>
                      <RichView rich={pinnedGoal} variant="paper" />
                    </View>
                  </View>
                )}
              </View>
            )}
          {touring ? (
            <PaperFirst
              sheet={s.sheets.exercise()}
              soloPossible={s.soloPossible}
              waiting={s.waiting}
              onSolo={startSolo}
              onSteps={start}
            />
          ) : solo && handoff ? (
            <Handoff
              lines={soloLines}
              steps={s.road.steps}
              waiting={s.waiting}
              onGo={goSteps}
              onBack={() => setHandoff(false)}
            />
          ) : solo ? (
            <SoloSheet
              paper={s.sheets.exercise}
              state={s.state}
              stepKey={soloKey}
              givens={s.givens}
              printed={s.printed}
              levelOf={s.levelOf}
              lettersOf={s.lettersOf}
              notationOf={s.notationOf}
              countingKeys={s.countingKeys}
              sheet={s.sheet}
              readback={s.readback}
              waiting={s.waiting}
              onLine={raw => send({ kind: 'line', raw })}
              onReadback={s.chooseReadback}
              onStuck={() => setHandoff(true)}
              parts={s.soloParts}
              onPick={(frame, optionId) =>
                send({ kind: 'choice', optionId, frame })
              }
              onProof={(frame, act) => send({ kind: 'proof', act, frame })}
              onProofCheck={frame => send({ kind: 'proof_check', frame })}
              done={s.ended}
              ended={
                <>
                  <ErrorsMet
                    errors={errorsMet}
                    onReview={id => setErrorsAt({ id })}
                    onAll={() => setErrorsAt({ id: null })}
                  />
                  <Ended
                    bare
                    next={next}
                    onNext={() => next && p.onNext?.(next.id)}
                    onBack={p.onBack}
                  />
                </>
              }
            />
          ) : (
            <ScrollView
              ref={scroll}
              style={styles.main}
              contentContainerStyle={styles.mainContent}
              keyboardShouldPersistTaps="handled"
              // Growing content never moves the screen (only `reveal` does).
              onContentSizeChange={(_w, h) => {
                port.current.content = h;
              }}
              onLayout={e => {
                port.current.height = e.nativeEvent.layout.height;
              }}
              onTouchStart={() => {
                touching.current = true;
                glideUntil.current = 0;
              }}
              onTouchEnd={() => {
                touching.current = false;
              }}
              onTouchCancel={() => {
                touching.current = false;
              }}
              onScrollBeginDrag={() => {
                touching.current = true;
              }}
              onMomentumScrollBegin={() => {
                glideUntil.current = Date.now() + GLIDE_MAX_MS;
              }}
              onMomentumScrollEnd={e => {
                glideUntil.current = 0;
                onScroll(e);
              }}
              onScrollEndDrag={e => {
                touching.current = false;
                onScroll(e);
              }}
              onScroll={onScroll}
              scrollEventThrottle={SCROLL_THROTTLE_MS}
              testID="hybrid-main"
            >
              {s.steps
                .filter(x => x.status === 'done')
                .map(x => (
                  <CollapsedStep
                    key={x.key}
                    step={x}
                    celebrate={closedHere(x)}
                    {...(s.kept[x.key] && { exchanges: s.kept[x.key] })}
                    open={openSteps.has(x.key)}
                    onToggle={toggleStep}
                    fromLabel={
                      x.fromQuestionId !== null
                        ? labelOf(x.fromQuestionId)
                        : null
                    }
                    onPress={openRoad}
                  />
                ))}
              {s.frame && step ? (
                <>
                  <StepCard
                    frame={s.frame}
                    step={step}
                    languageChip={frenchTwins}
                    stage={s.state.progress.stage}
                    similarLines={s.state.progress.lines}
                    next={s.strip.next}
                    exchanges={s.card}
                    readback={s.readback}
                    waiting={boardWaiting}
                    experiment={experiment}
                    live={s.live}
                    onAct={s.send}
                    onReadback={s.chooseReadback}
                    onFinishMove={exchangeId =>
                      s.finishComponent({ exchangeId })
                    }
                    onFinishPicture={spec => s.finishComponent({ spec })}
                    state={s.state}
                    levelOf={s.levelOf}
                    figure={s.figure}
                    givens={s.givens}
                    printed={s.printed}
                    lettersOf={s.lettersOf}
                    notationOf={s.notationOf}
                    similarKeys={s.similarKeys}
                    countingKeys={s.countingKeys}
                    onReveal={reveal}
                    onLayout={onCardLayout}
                  />
                  {/* He can switch to writing the rest alone at any step. */}
                  {s.soloPossible && (
                    <Pressable
                      style={[styles.switch, boardWaiting && styles.off]}
                      accessibilityRole="button"
                      disabled={boardWaiting}
                      testID="hybrid-switch-solo"
                      onPress={startSolo}
                    >
                      <Text style={styles.switchText}>
                        {t('hybrid.solo.switch')}
                      </Text>
                    </Pressable>
                  )}
                </>
              ) : (
                <>
                  {s.card.map(x => (
                    <ExchangeView key={x.id} x={x} live={null} />
                  ))}
                  <ErrorsMet
                    errors={errorsMet}
                    onReview={id => setErrorsAt({ id })}
                    onAll={() => setErrorsAt({ id: null })}
                  />
                  <Ended
                    next={next}
                    onNext={() => next && p.onNext?.(next.id)}
                    onBack={p.onBack}
                    pop={!endedAtOpen}
                  />
                </>
              )}
            </ScrollView>
          )}
          {/* The line being written and its keys (Worksheet), under the scroll. */}
          <DockSlot testID="hybrid-dock" />
          {__DEV__ && <DevOverlay entries={s.dev} />}
          <BoardSheet tab={tab} onTab={setTab} onClose={() => setTab(null)}>
            {/* The sheet is a modal of its own: its selection layer lives inside it. */}
            <AskProvider exerciseId={s.ctx.exerciseId} onAsk={askFromSheet}>
              {tab === 'exercise' && (
                <ExerciseTab sheet={s.sheets.exercise()} />
              )}
              {tab === 'road' && (
                <RoadTab
                  road={s.sheets.road()}
                  questionLabels={questionLabels}
                />
              )}
              {tab === 'found' && (
                <FoundTab
                  found={s.sheets.found()}
                  figure={s.sheets.foundFigure()}
                />
              )}
            </AskProvider>
          </BoardSheet>
        </DockProvider>
        </AiHelpContext.Provider>
      </AskProvider>
      {/* Last child of the root: it fills the board (not a Modal, see teacher/index.ts). */}
      <TeacherScreen
        visible={teacherOpen}
        onClose={closeTeacher}
        exerciseId={s.ctx.exerciseId}
        question={{ ctx: s.ctx, state: s.state }}
        ai={p.teacher ?? noTeacher}
        initial={teacherAsk}
        onEvent={e =>
          s.note(
            teacherDraft(
              e,
              s.ctx.questionId,
              s.solo ? 'solo' : (s.frame?.frameId ?? 'q'),
            ),
          )
        }
      />
      {errorsAt && (
        <View style={[StyleSheet.absoluteFill, styles.layer]}>
          <MistakesFlow
            initialId={errorsAt.id}
            onClose={() => setErrorsAt(null)}
            store={errorStore}
          />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.backgroundApp },
  header: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    gap: theme.space.md,
  },
  // « Cahier vivant » (docs/REDESIGN_PLAN.md stage 3): round, borderless header buttons.
  headerButton: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.size.touch / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.surfaceCard,
  },
  headerMark: { ...theme.font.header, color: theme.color.textPrimary },
  headerTitle: { flex: 1 },
  headerName: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textPrimary,
    textAlign: 'right',
    writingDirection: 'ltr',
  },
  // French words then their value («Question 1.b»): left to right, at the reading start (right).
  row: {
    flexDirection: theme.mathSide.row,
    justifyContent: 'flex-end',
    gap: theme.space.xs,
  },
  headerSub: { ...theme.font.small, color: theme.color.textSecondary },
  tabs: {
    paddingHorizontal: theme.layout.gutter,
    paddingVertical: theme.space.xs,
  },
  // « BUT »: highlighter strip under the tabs, a tag then the math.
  // The pinned box: the function (analysis), then what to show (« BUT »).
  goalBox: {
    gap: theme.space.xxs,
    marginHorizontal: theme.layout.gutter,
    marginBottom: theme.space.xs,
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.highlighterSoft,
  },
  goal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.sm,
    direction: 'ltr',
  },
  goalTag: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.caption,
    color: theme.color.ink,
    backgroundColor: theme.color.highlighter,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.xs,
    overflow: 'hidden',
    writingDirection: 'ltr',
  },
  goalMath: { flex: 1 },
  figureStrip: {
    marginHorizontal: theme.layout.gutter,
    marginBottom: theme.space.xs,
  },
  main: { flex: 1 },
  mainContent: {
    padding: theme.layout.gutter,
    gap: theme.space.sm,
    paddingBottom: theme.space.section,
  },
  // « Question finie » (stage 5): the next question full width, the list under it.
  endedActions: { gap: theme.space.sm },
  primary: {
    backgroundColor: theme.color.inkFill,
    borderRadius: theme.radius.button,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.xxl,
    minHeight: theme.size.touch + theme.space.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
  },
  secondary: {
    borderRadius: theme.radius.button,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.xxl,
    minHeight: theme.size.touch + theme.space.xs,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.color.wash,
  },
  secondaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
  },
  // «Le prof»: the MathClair mark and the word, on a white pill.
  teacher: {
    minHeight: theme.size.touch,
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.xs,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.card,
  },
  teacherText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
  },
  switch: {
    alignSelf: 'center',
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  switchText: {
    ...theme.font.small,
    color: theme.color.pen,
    textDecorationLine: 'underline',
    writingDirection: 'ltr',
  },
  off: { opacity: theme.opacity.disabled },
  layer: { backgroundColor: theme.color.backgroundApp },
});
