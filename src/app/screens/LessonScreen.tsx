import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  AccessibilityInfo,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';

import type { LoadedExercise } from '../../content/loader';
import {
  allParts,
  CATALOG,
  exerciseName,
  findPart,
  paperOfEntry,
  partLabel,
  resumeTarget,
  type Opened,
} from '../exercises';
import { useAccount } from '../../account/AccountProvider';
import { AccountFlow, type AccountRoute } from './account/AccountFlow';
import { chapterById } from '../../content/curriculum';
import type { PushTap } from '../../push/data';
import { ChaptersFlow } from './chapters/ChaptersFlow';
import { ClassPicker } from './chapters/ClassPicker';
import { loadStudentClass, saveStudentClass } from './chapters/studentClass';
import { OnboardingScreen } from './onboarding/OnboardingScreen';
import { isOnboarded, markOnboarded } from './onboarding/onboardingState';
import { ExercisePicker } from './ExercisePicker';
import {
  HomeScreen,
  useHomeListPicker,
  type HomeList,
} from './home/HomeScreen';
import { hasTutorNotes } from '../../ai/packs/notes';
import type { MessagesTransport } from '../../ai/transport/messagesApi';
import { TutorLessonScreen } from './tutor/TutorLessonScreen';
import { LiveHybridLessonScreen } from './hybrid/LiveHybridLessonScreen';
import { WarmupGate } from './hybrid/warmup/WarmupGate';
import type { Rich } from '../../content/schema';
import { hasConductorFrames } from './hybrid/useHybridSession';
import { tutorMode, type TutorMode } from '../../config/tutorMode';
import { aiPartDone } from './tutor/done';
import { AskField } from '../../lesson/feed/AskField';
import { LessonFeed, type FeedHandlers } from '../../lesson/feed/LessonFeed';
import { HelpContext, HelpUiContext } from '../../lesson/feed/help';
import { stepForRef } from '../../lesson/session/lesson';
import { formatMoves } from '../../telemetry/moves';
import {
  answerTimingStats,
  formatAnswerTiming,
} from '../../telemetry/answerTiming';
import type { Catalog } from '../../state/catalog';
import { formatHelpUsage, helpUsage } from '../../telemetry/helpUsage';
import { richToQuote, type Quote } from '../../lesson/feed/RichView';
import { LongPressMenu } from '../../lesson/feed/LongPressMenu';
import {
  FeedbackCard,
  feedbackCardAllowed,
} from '../../lesson/feed/FeedbackCard';
import {
  ReportSheet,
  type CardAction,
  type ReportSheetState,
} from '../../lesson/feed/ReportSheet';
import { SnapshotRegistry } from '../../lesson/feed/snapshots';
import type { ReportTarget } from '../../lesson/feed/reportTarget';
import type { LocalQueue } from '../../telemetry/reports';
import { appQueue } from '../appQueue';
import { appEventStore } from '../appEventStore';
import { noteAppEvent, noteHomeScreen } from '../appEventsLive';
import { trackFor } from '../../content/curriculum';
import type { ScreenName } from '../../telemetry/events';
import { appDoneRecord } from '../appDoneRecord';
import { doneParts, resetExercise } from '../../state/doneParts';
import { clearExerciseProgress } from '../../hybrid/records';
import { appStore } from '../../storage/appStore';
import { PaperSheet, type PaperCloseVia } from '../../lesson/feed/PaperSheet';
import {
  MethodSheet,
  type MethodSheetCloseVia,
} from '../../lesson/feed/method/MethodSheet';
import { NARROW_WIDTH, PadOpenContext } from '../../lesson/feed/method/padOpen';
import { MethodStrip } from '../../lesson/feed/method/MethodStrip';
import { roadmapFor } from '../../method/roadmap';
import { sheetFor } from '../../method/sheetData';
import { ExamPaperScreen } from './ExamPaperScreen';
import { LessonDownload } from './LessonDownload';
import { fetchLesson, needsDownload } from '../lessons/appLessons';
import { paperStyle } from '../paperStyle';
import type { EventStore } from '../../telemetry/eventStore';
import type { DoneRecord } from '../../state/doneParts';
import { appLessonLlm, appLlmRuntime } from '../appLlm';
import { LlmStatusLine } from '../LlmStatusLine';
import type * as DevOnly from '../dev';

import { deviceContext } from '../device';
import type { AskMode } from '../../lesson/session/types';
import { useLesson, type LessonLlm } from '../../lesson/useLesson';
import { LLM_CONFIG } from '../../config/llm';
import { aiAvailable } from '../aiConnection';
import { opensGate } from '../../components/registry';
import type { JsonObject } from '../../components/contract';
import type { TutorTurn } from '../../planner/llm/contextPack';
import { consultWith } from '../../planner/llm/consult';
import { buildSituation } from '../../planner/situation';
import { contextFor } from '../../telemetry/reports';
import { answerQuestion } from '../../tutor/tutor';
import {
  TutorDrawer,
  type DrawerChoice,
  type DrawerState,
} from '../../tutor/TutorDrawer';
import { mainProgress, type Progress } from '../../lesson/session/progress';
import { probe } from '../../perf/probe';
import {
  DEV_REVEAL_MS,
  devRevealAvailable,
  devToolsEnabled,
  setDevTools,
  useDevTools,
} from '../devFlags';
import type { EventLog, LogClock } from '../../telemetry/log';
import { theme } from '../../theme';
import { seedErrors } from '../../mistakes/seed';
import { MistakesFlow } from './mistakes/MistakesFlow';

/** Debug builds only; `__DEV__` is false in release, so Metro drops the require. */
const devOnly: typeof DevOnly | null = __DEV__
  ? (require('../dev') as typeof DevOnly)
  : null;

/** Debug launch: the scripted live check plays 1.b; `-devPart` opens a part. */
const launchPart = (): string | undefined =>
  devOnly?.devScenario() !== null && devOnly?.devScenario() !== undefined
    ? '1b'
    : devOnly?.devPartAtLaunch() ?? undefined;

interface LessonScreenProps {
  /** Injected in tests for deterministic ids and timestamps. */
  clock?: LogClock;
  /** Exposes the log (tests, export). */
  onLog?: (log: EventLog) => void;
  /** Opens this part directly; absent or unknown: the exercise picker. */
  initialPart?: string | undefined;
  /** Report / question queue (MMKV by default; tests inject a memory one). */
  queue?: LocalQueue;
  /** LLM wiring; default: the app's (on when a key is present). null = rules only. */
  llm?: LessonLlm | null;
  /** Persistent event log (MMKV by default; tests inject a memory one). */
  eventStore?: EventStore;
  /** Done-parts record (MMKV by default; tests inject a memory one). */
  doneRecord?: DoneRecord;
  /** Help under the active question: chips (default) or the «ما نعرفش» choice (tests; dev `-devHelpLayout`). */
  helpLayout?: 'chips' | 'choice';
  /**
   * The AI tutor leads the questions that have a tutor pack. Default: on when
   * the build has an Anthropic key (it cannot run without one).
   */
  aiTutor?: boolean;
  /** Tests of the AI route: a fake Messages API transport. */
  aiTransport?: MessagesTransport;
  /**
   * Which lesson a tutored question gets (src/config/tutorMode.ts): the
   * lesson board, the AI-led chat, or the old lesson. Default: the launch
   * choice in debug builds, else 'hybrid'.
   */
  tutorMode?: TutorMode;
  /**
   * The home screen first (App: on). A home card opens the exercise list
   * (all of it, a domain, a session), whose back button returns home. Off
   * (tests, the default): the exercise list is the first screen.
   */
  home?: boolean;
  /**
   * Whether the home itself shows (not the onboarding, a list, an account
   * page, the paper or a lesson): the bottom tabs show only then (MainTabs).
   */
  onAtHome?: (atHome: boolean) => void;
  /**
   * Another tab asks to open an exercise (the « Bac » tab, C4): it opens on
   * its first question not done; `key` changes for each request. When that
   * lesson closes, `onRequestClosed` sends him back to the asking tab.
   */
  openRequest?: { exerciseId: string; key: number } | null;
  onRequestClosed?: () => void;
  /**
   * A tapped push notification (docs/PUSH_PLAN.md §4): its target opens on
   * the home stack; `key` changes for each tap.
   */
  pushRequest?: { tap: PushTap; key: number } | null;
}

/** An account screen shown as the page (D95), and the locked exercise that opened it. */
interface AccountPage {
  route: AccountRoute;
  exerciseId?: string | null;
}

/** The home (when on), the exercise picker, then a part played from JSON. */
export function LessonScreen({
  initialPart = launchPart(),
  ...props
}: LessonScreenProps) {
  // The account's lock (on in App's debug builds; without its provider
  // everything is open). Every way into an exercise goes through `open`.
  const account = useAccount();
  const [atLaunch] = useState<Opened | null>(() =>
    initialPart === undefined ? null : findPart(initialPart),
  );
  const launchLocked =
    atLaunch !== null && !account.isOpen(atLaunch.exerciseId);
  const [opened, setOpened] = useState<Opened | null>(() =>
    launchLocked ? null : atLaunch,
  );
  // An account screen as the page: a locked exercise's code screen, the
  // home's profile or «J'ai un code», the onboarding's «Se connecter»
  // (`-devAccountScreen` in debug builds).
  const [accountPage, setAccountPage] = useState<AccountPage | null>(() => {
    if (launchLocked && atLaunch) {
      return { route: 'code', exerciseId: atLaunch.exerciseId };
    }
    const route = devOnly?.devAccountScreenAtLaunch();
    return route ? { route } : null;
  });
  // The class picker opened from the profile's «Changer».
  const [classPage, setClassPage] = useState(false);
  // A lesson download finished: render again, the catalogue now reads it.
  const [, setLessonsTick] = useState(0);
  /** The guard: a closed exercise opens the code screen instead. */
  const open = (o: Opened): boolean => {
    if (!account.isOpen(o.exerciseId)) {
      setAccountPage({ route: 'code', exerciseId: o.exerciseId });
      return false;
    }
    account.started(o.exerciseId);
    setOpened(o);
    return true;
  };
  const eventStore = props.eventStore ?? appEventStore();
  const doneRecord = props.doneRecord ?? appDoneRecord();
  // A lesson another tab opened goes back to that tab when it closes.
  const fromRequest = useRef(false);
  const { onRequestClosed } = props;
  const close = useCallback(() => {
    setOpened(null);
    if (fromRequest.current) {
      fromRequest.current = false;
      onRequestClosed?.();
    }
  }, [onRequestClosed]);
  const requestKey = props.openRequest?.key;
  useEffect(() => {
    const req = props.openRequest;
    // The paper is enough to pick the part (a lesson not downloaded yet, §6.11).
    const found = req ? CATALOG.find(e => e.id === req.exerciseId) : undefined;
    const paper = found ? paperOfEntry(found) : null;
    if (!req || !paper) {
      return;
    }
    const done = doneParts(eventStore.load(), doneRecord);
    if (
      open({
        exerciseId: req.exerciseId,
        partId: resumeTarget(paper, done).partId,
      })
    ) {
      fromRequest.current = true;
    }
    // One opening per request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);
  // `-devReset <exerciseId>` (debug builds): the real reset, once, before the
  // picker reads its done parts (screenshots).
  useState(() => {
    const id = devOnly?.devResetAtLaunch();
    const entry = CATALOG.find(e => e.id === id)?.result;
    if (entry?.ok) {
      resetExercise(entry.loaded.exercise, { eventStore, doneRecord });
      // As «ابدا من جديد» on the picker: the lesson board's saved questions
      // and resume points go too, else a question reopens where it was left.
      clearExerciseProgress(
        appStore(),
        entry.loaded.exercise.id,
        entry.loaded.exercise.parts.map(q => q.id),
      );
    }
    // `-devErrors seed|open` (debug builds): «Mes erreurs» with 11 seeded errors.
    if (devOnly?.devErrorsAtLaunch()) {
      seedErrors(appStore(), Date.now());
    }
    // `-devMarkDone exerciseId/questionId` (debug builds): mark it done once.
    const mark = devOnly?.devMarkDoneAtLaunch();
    const slash = mark?.lastIndexOf('/') ?? -1;
    const marked =
      mark && slash > 0
        ? CATALOG.find(e => e.id === mark.slice(0, slash))?.result
        : undefined;
    if (mark && marked?.ok) {
      doneRecord.note(
        aiPartDone({
          exerciseId: marked.loaded.exercise.id,
          contentVersion: marked.loaded.exercise.contentVersion,
          questionId: mark.slice(slash + 1),
          answered: 1,
          now: Date.now(),
        }),
      );
    }
    return null;
  });
  // The exam paper screen of this exercise (from the picker, or
  // `-devPaperScreen` in debug builds).
  const [paperFor, setPaperFor] = useState<string | null>(
    () => devOnly?.devPaperScreenAtLaunch() ?? null,
  );
  // The home's card that opened the exercise list (null: the home itself).
  const [list, setList] = useState<HomeList | null>(null);
  const listPicker = useHomeListPicker();
  // «Mes erreurs» as a page (`-devErrors open`; the home card comes with stage 5).
  const [errorsPage, setErrorsPage] = useState(
    () => devOnly?.devErrorsAtLaunch() === 'open',
  );
  // The chapter open in the chapter picker (a lesson started there comes back to it).
  const [chapter, setChapter] = useState<string | null>(null);
  // «Changer» on the home's class pill: the class picker as the page.
  const [pickingClass, setPickingClass] = useState(false);
  // The onboarding, once per install, before the home (`-devOnboarding on|off`).
  const [onboarded, setOnboarded] = useState(() => {
    const dev = devOnly?.devOnboardingAtLaunch();
    return (
      !props.home || dev === 'off' || (dev !== 'on' && isOnboarded(appStore()))
    );
  });
  const result = CATALOG.find(e => e.id === opened?.exerciseId)?.result;
  const paperFound = CATALOG.find(e => e.id === paperFor);
  // The paper alone opens the paper screen (a lesson not downloaded yet, §6.11).
  const paperEntry = paperFound ? paperOfEntry(paperFound) : null;
  // The bottom tabs (MainTabs) show on the home itself only.
  const inLesson = !!opened && !!result?.ok;
  const atHome =
    !!props.home &&
    onboarded &&
    !inLesson &&
    list === null &&
    !errorsPage &&
    !classPage &&
    !accountPage &&
    !paperEntry;
  const { onAtHome } = props;
  useEffect(() => {
    onAtHome?.(atHome);
  }, [atHome, onAtHome]);
  // A tapped push: its target, from wherever he is (his lesson's progress is
  // kept as when he leaves it). An unknown chapter or exercise opens the home.
  const pushKey = props.pushRequest?.key;
  useEffect(() => {
    const tap = props.pushRequest?.tap;
    if (!tap || !props.home || !onboarded) {
      return;
    }
    setOpened(null);
    setPaperFor(null);
    setAccountPage(null);
    setErrorsPage(false);
    setClassPage(false);
    setPickingClass(false);
    setList(null);
    setChapter(null);
    fromRequest.current = false;
    const id = tap.targetId;
    if (tap.target === 'chapter' && id && chapterById(id)) {
      setList({ kind: 'chapter', chapterId: id });
      setChapter(id);
    } else if (tap.target === 'exercise' && id) {
      const found = CATALOG.find(e => e.id === id);
      const paper = found ? paperOfEntry(found) : null;
      if (paper) {
        const done = doneParts(eventStore.load(), doneRecord);
        open({ exerciseId: id, partId: resumeTarget(paper, done).partId });
      }
    } else if (tap.target === 'code' && account.gate) {
      setAccountPage({ route: 'code' });
    }
    // 'resume' and 'home': the home, whose first card is «Continuer».
    // One opening per tap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pushKey]);
  // Decision data: the screen this stack shows (docs/EVENTS_PLAN.md §5.1),
  // in the same order as the returns below.
  const shownScreen: ScreenName =
    errorsPage && !opened
      ? 'mistakes'
      : classPage && !opened
        ? 'class'
        : accountPage && !opened
          ? 'account'
          : opened && needsDownload(opened.exerciseId)
            ? 'download'
            : (!opened || !result?.ok) && paperEntry
              ? 'paper'
              : opened && result?.ok
                ? 'lesson'
                : props.home && !onboarded
                  ? 'onboarding'
                  : props.home && list === null && pickingClass
                    ? 'class'
                    : props.home && list === null
                      ? 'home'
                      : props.home && list?.kind === 'chapter'
                        ? 'chapter'
                        : props.home && list?.kind === 'domain'
                          ? 'chapters'
                          : 'exercises';
  const shownExercise =
    shownScreen === 'paper'
      ? (paperEntry?.id ?? null)
      : shownScreen === 'lesson' || shownScreen === 'download'
        ? (opened?.exerciseId ?? null)
        : null;
  const shownPart =
    shownScreen === 'account'
      ? (accountPage?.route ?? null)
      : shownScreen === 'lesson'
        ? (opened?.partId ?? null)
        : null;
  const shownChapter =
    shownScreen === 'chapter' && list?.kind === 'chapter'
      ? (chapter ?? list.chapterId)
      : shownScreen === 'chapters'
        ? chapter
        : null;
  const countsScreens = !!props.home;
  useEffect(() => {
    if (countsScreens) {
      noteHomeScreen(shownScreen, {
        exerciseId: shownExercise,
        part: shownPart,
        chapter: shownChapter,
      });
    }
  }, [countsScreens, shownScreen, shownExercise, shownPart, shownChapter]);
  if (errorsPage && !opened) {
    return <MistakesFlow onClose={() => setErrorsPage(false)} />;
  }
  if (classPage && !opened) {
    const kv = appStore();
    return (
      <ClassPicker
        initial={loadStudentClass(kv)}
        onPick={cls => {
          saveStudentClass(kv, cls);
          account.classChanged(cls);
          noteAppEvent({
            t: 'onboarding',
            action: 'changed',
            track: trackFor(cls.year, cls.section)?.id,
          });
          setClassPage(false);
        }}
        onBack={() => setClassPage(false)}
      />
    );
  }
  if (accountPage && !opened) {
    return (
      <AccountFlow
        initial={accountPage.route}
        exerciseId={accountPage.exerciseId ?? null}
        onClose={() => setAccountPage(null)}
        onOpenExercise={exerciseId => {
          // As a picker card: its first part not done (or its first part).
          const found = CATALOG.find(e => e.id === exerciseId);
          const paper = found ? paperOfEntry(found) : null;
          setAccountPage(null);
          if (paper) {
            const done = doneParts(eventStore.load(), doneRecord);
            open({
              exerciseId,
              partId: resumeTarget(paper, done).partId,
            });
          }
        }}
        onErrors={() => setErrorsPage(true)}
        onChangeClass={() => setClassPage(true)}
        onSignedIn={() => {
          // His class came back with the account: the onboarding is done.
          markOnboarded(appStore(), Date.now());
          setOnboarded(true);
        }}
      />
    );
  }
  // A lesson not on the phone downloads before it opens (docs/BACKEND_PLAN.md
  // §6.10; only `-devContent remote` for now). Every way in passes here.
  if (opened && needsDownload(opened.exerciseId)) {
    return (
      <LessonDownload
        exerciseId={opened.exerciseId}
        download={fetchLesson}
        onReady={() => setLessonsTick(n => n + 1)}
        onBack={close}
        eventSink={eventStore}
      />
    );
  }
  if ((!opened || !result?.ok) && paperEntry) {
    return (
      <ExamPaperScreen
        loaded={{ exercise: paperEntry }}
        eventStore={eventStore}
        doneRecord={doneRecord}
        onBack={() => setPaperFor(null)}
        onStart={partId => {
          // A locked exercise keeps its paper under the code screen.
          if (open({ exerciseId: paperEntry.id, partId })) {
            setPaperFor(null);
          }
        }}
        {...(props.clock && { clock: props.clock })}
      />
    );
  }
  if (!opened || !result?.ok) {
    if (props.home && !onboarded) {
      return (
        <OnboardingScreen
          initial={loadStudentClass(appStore())}
          onDone={cls => {
            const kv = appStore();
            saveStudentClass(kv, cls);
            account.classChanged(cls);
            markOnboarded(kv, Date.now());
            noteAppEvent({
              t: 'onboarding',
              action: 'done',
              track: trackFor(cls.year, cls.section)?.id,
            });
            setOnboarded(true);
          }}
          onSignIn={() => setAccountPage({ route: 'signin' })}
        />
      );
    }
    if (props.home && list === null && pickingClass) {
      const kv = appStore();
      return (
        <ClassPicker
          initial={loadStudentClass(kv)}
          onPick={next => {
            saveStudentClass(kv, next);
            account.classChanged(next);
            noteAppEvent({
              t: 'onboarding',
              action: 'changed',
              track: trackFor(next.year, next.section)?.id,
            });
            setPickingClass(false);
          }}
          onBack={() => setPickingClass(false)}
        />
      );
    }
    if (props.home && list === null) {
      // Mounted again after each lesson: what it shows is read fresh then.
      return (
        <HomeScreen
          onOpen={open}
          onPaper={setPaperFor}
          onList={l => {
            setList(l);
            if (l.kind === 'chapter') {
              setChapter(l.chapterId);
            }
          }}
          onClass={() => setPickingClass(true)}
          onProfile={() => setAccountPage({ route: 'profile' })}
          onCode={() => setAccountPage({ route: 'code' })}
          eventStore={eventStore}
          doneRecord={doneRecord}
        />
      );
    }
    if (props.home && list?.kind === 'chapter') {
      // A home chapter card opens the chapter on its exercises (owner,
      // 2026-11-22: no chapter list in between); back is the home.
      return (
        <ChaptersFlow
          onOpen={open}
          onPaper={setPaperFor}
          onBack={() => {
            setList(null);
            setChapter(null);
          }}
          chapterId={chapter ?? list.chapterId}
          onChapter={id => {
            setChapter(id);
            if (id === null) {
              setList(null);
            }
          }}
          eventStore={eventStore}
          doneRecord={doneRecord}
        />
      );
    }
    if (props.home && list?.kind === 'domain') {
      // A domain card opens the student's chapters, that domain's filter on.
      return (
        <ChaptersFlow
          domain={list.domain}
          onOpen={open}
          onPaper={setPaperFor}
          onBack={() => {
            setList(null);
            setChapter(null);
          }}
          chapterId={chapter}
          onChapter={setChapter}
          eventStore={eventStore}
          doneRecord={doneRecord}
        />
      );
    }
    // Mounted again after each lesson: done parts are read fresh then.
    return (
      <ExercisePicker
        onOpen={open}
        onPaper={setPaperFor}
        eventStore={eventStore}
        doneRecord={doneRecord}
        {...(props.home &&
          list !== null && {
            onBack: () => setList(null),
            ...listPicker(list),
          })}
      />
    );
  }
  // A tutor leads every question it can (owner, 2026-10-29: it replaces
  // this lesson): the lesson board when the question has conductor frames
  // (plan v2, the default), the AI-led chat under 'ai'; 'old' (or
  // `-devLesson old`) keeps the old lesson.
  const entry = CATALOG.find(e => e.id === opened.exerciseId);
  const aiOn = props.aiTutor ?? aiAvailable();
  const mode =
    props.tutorMode ??
    tutorMode(
      devOnly
        ? {
            mode: devOnly.devTutorModeAtLaunch(),
            oldLesson: devOnly.devOldLessonAtLaunch(),
          }
        : null,
    );
  if (
    aiOn &&
    mode === 'hybrid' &&
    entry?.raw !== undefined &&
    hasConductorFrames(result.loaded, entry.raw, opened.partId)
  ) {
    // The exercise's warm-up, once, before the whole exercise (owner, 2026-11-17).
    const warmActs = devOnly?.devWarmupActsAtLaunch();
    return (
      <WarmupGate
        key={`warmup:${opened.exerciseId}`}
        exerciseId={opened.exerciseId}
        warmup={result.loaded.exercise.warmup}
        title={result.loaded.exercise.title as Rich}
        onBack={close}
        skip={devOnly?.devWarmupAtLaunch() === 'off'}
        {...(warmActs && { acts: warmActs })}
      >
        <LiveHybridLessonScreen
          key={`${opened.exerciseId}/${opened.partId}`}
          loaded={result.loaded}
          raw={entry.raw}
          questionId={opened.partId}
          onBack={close}
          onNext={partId =>
            setOpened({ exerciseId: opened.exerciseId, partId })
          }
        />
      </WarmupGate>
    );
  }
  if (
    aiOn &&
    mode === 'ai' &&
    hasTutorNotes(opened.exerciseId, opened.partId) &&
    entry?.raw !== undefined
  ) {
    return (
      <TutorLessonScreen
        key={`${opened.exerciseId}/${opened.partId}`}
        loaded={result.loaded}
        raw={entry.raw}
        questionId={opened.partId}
        onBack={close}
        onNext={partId => setOpened({ exerciseId: opened.exerciseId, partId })}
        {...(props.aiTransport && { transport: props.aiTransport })}
      />
    );
  }
  return (
    <Lesson
      key={`${opened.exerciseId}/${opened.partId}`}
      loaded={result.loaded}
      part={opened.partId}
      onPart={setOpened}
      onBack={close}
      {...props}
    />
  );
}

/** Header glyphs (shape cues, not text: no i18n). */
const SUBTITLE_SEPARATOR = ' \u00b7 ';
/** «الورقة» button: a sheet-of-paper shape cue next to its label. */
const PAPER_MARK = '\u25a4';
const NOTHING_DONE: ReadonlySet<string> = new Set();
const BACK_MARK = '\u2192';

const newSessionId = () => `sess-${Date.now().toString(36)}`;

interface LessonProps extends Omit<LessonScreenProps, 'initialPart'> {
  loaded: LoadedExercise;
  part: string;
  /** Dev part switch. */
  onPart: (opened: Opened) => void;
  /** Back to the exercise picker. */
  onBack: () => void;
}

function Lesson({
  loaded,
  part,
  onPart,
  onBack,
  clock,
  onLog,
  queue: injectedQueue,
  llm: injectedLlm,
  eventStore: injectedStore,
  doneRecord: injectedDone,
  helpLayout,
}: LessonProps) {
  const { t } = useTranslation();
  const [sessionId] = useState(newSessionId);
  const [queue] = useState(() => injectedQueue ?? appQueue());
  const [llm] = useState(() =>
    injectedLlm === null ? undefined : injectedLlm ?? appLessonLlm(),
  );
  const [snapshots] = useState(() => new SnapshotRegistry());
  // No accounts yet: a pseudonymous local id (CLAUDE.md rule 8).
  const lesson = useLesson(
    loaded,
    part,
    { sessionId, studentId: 'local-anon' },
    clock,
    {
      queue,
      device: deviceContext,
      eventStore: injectedStore ?? appEventStore(),
      doneRecord: injectedDone ?? appDoneRecord(),
      ...(llm && { llm }),
    },
  );
  const { dispatch, logUi, logError, log, state, content, report } = lesson;
  // Help chips (2026-10-22): layout, and no chips while a repair offer is open.
  const helpUi = useMemo(
    () => ({
      layout: helpLayout ?? devOnly?.devHelpLayoutAtLaunch() ?? 'chips',
      ...(devOnly?.devHelpChoiceOpenAtLaunch() && { choiceOpen: true }),
      offerOpen: state.items.some(
        i =>
          i.kind === 'choice_card' &&
          i.purpose === 'repair' &&
          i.status === 'open',
      ),
    }),
    [helpLayout, state.items],
  );
  const { studentScrolled, sendFeedback } = lesson;
  // D19: after the question's done line, non-blocking.
  const showFeedback = state.finished && feedbackCardAllowed(state.items);
  const endCard = useMemo(
    () => (showFeedback ? <FeedbackCard onSend={sendFeedback} /> : null),
    [showFeedback, sendFeedback],
  );
  const [sheet, setSheet] = useState<ReportSheetState>(null);
  // «الورقة»: done parts read when it opens (stored sessions incl. this one,
  // plus the done record), focus back on its header button when it closes.
  const [paper, setPaper] = useState<ReadonlySet<string> | null>(null);
  // Read once per mount (theme, or `-devPaper` in debug builds).
  const [paperBackground] = useState(paperStyle);
  const paperButton = useRef<React.ComponentRef<typeof View>>(null);
  const openPaper = () => {
    logUi('PaperSheet', 'opened', {});
    setPaper(
      doneParts(
        (injectedStore ?? appEventStore()).load(),
        injectedDone ?? appDoneRecord(),
      ),
    );
  };
  const closePaper = (via: PaperCloseVia) => {
    logUi('PaperSheet', 'closed', { via });
    setPaper(null);
    if (paperButton.current) {
      AccessibilityInfo.sendAccessibilityEvent(paperButton.current, 'focus');
    }
  };
  // The route of a method question: strip under the progress bar, sheet on a tap.
  // `-devDemo methodSheet` (debug builds): the route sheet open from the start (screenshots).
  const [methodOpen, setMethodOpen] = useState(
    devOnly?.devDemoAtLaunch() === 'methodSheet',
  );
  const [padOpen, setPadOpen] = useState(false);
  const { width: windowWidth } = useWindowDimensions();
  const roadmap = useMemo(
    () => roadmapFor(content.question.groups, state),
    [content.question.groups, state],
  );
  const sheetData = useMemo(
    () =>
      sheetFor(
        loaded,
        content.question.id,
        content.question.groups,
        state.method,
      ),
    [loaded, content.question.id, content.question.groups, state.method],
  );
  const openMethod = () => {
    logUi('MethodSheet', 'opened', {});
    setMethodOpen(true);
  };
  const closeMethod = (via: MethodSheetCloseVia) => {
    logUi('MethodSheet', 'closed', { via });
    setMethodOpen(false);
  };
  /** The active card's key: its component state goes with an ask. */
  const activeCard = state.stack[state.stack.length - 1]?.cardKey;
  useEffect(() => onLog?.(log), [log, onLog]);

  const [showEvents, setShowEvents] = useState(false);
  const devTools = useDevTools();
  const [menu, setMenu] = useState<{
    blockId: string;
    quote: Quote;
    target: ReportTarget | null;
  } | null>(null);
  /** Report chosen in the long-press menu: opened once that menu is gone (iOS: one modal at a time). */
  const pendingReport = useRef<ReportTarget | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;
  const handlers = useMemo<FeedHandlers>(
    () => ({
      onSelect: optionId => dispatch({ type: 'answer', value: { optionId } }),
      onSubmitTyped: (raw, keys) =>
        dispatch({ type: 'answer', value: { raw }, keys }),
      onSubmitLine: (line, keys) =>
        dispatch({ type: 'answer', value: { line }, keys }),
      onSubmitMethod: value => dispatch({ type: 'answer', value }),
      onLinesInput: (stepId, name, payload) =>
        logUi('LinesEditor', name, payload, stepId),
      onNotSure: () => dispatch({ type: 'not_sure' }),
      onHint: () => dispatch({ type: 'hint' }),
      onReveal: () => dispatch({ type: 'reveal' }),
      onBack: () => dispatch({ type: 'leave_deep_dive' }),
      onLongPress: (blockId, quote, target) => {
        logUi('LongPressMenu', 'opened', { blockId });
        setMenu({ blockId, quote, target });
      },
      // Component taps are logged only: the feed does not re-render, except
      // the tap that opens a gate (PredictReveal), which lets the lesson go on.
      onComponentEvent: (stepId, e) => {
        logUi(
          e.component,
          e.name,
          { instanceId: e.instanceId, ...e.payload },
          stepId,
        );
        if (opensGate(e.component, e.name)) {
          dispatch({
            type: 'gate_passed',
            stepId,
            ...(e.payload.how === 'skipped' && { how: 'skipped' as const }),
          });
        }
        // A component tap while a detour is open (its visuals carry the parent's
        // stepId): the detour counts for the reveal unlock (once per detour).
        const top = stateRef.current.stack[stateRef.current.stack.length - 1];
        if (top && top.ref.scope !== 'main' && !top.acted) {
          dispatch({ type: 'detour_acted' });
        }
      },
      onComponentResult: r =>
        dispatch({
          type: 'component_result',
          correct: r.correct === true,
          details: r.details,
          ...(r.misconceptionHints && {
            misconceptionHints: r.misconceptionHints,
          }),
        }),
      onComponentError: logError,
      onSkip: reason => dispatch({ type: 'skip', reason }),
      onRequest: (kind, via) => dispatch({ type: 'request', kind, via }),
      // Help chips / choice: UI-only events, counted in the usage log.
      onHelpUi: (stepId, component, name, payload) =>
        logUi(component, name, payload, stepId),
      onCardChoice: (purpose, choice) =>
        dispatch({ type: 'card_choice', purpose, choice }),
      onWalkthroughNext: () => dispatch({ type: 'walkthrough_next' }),
      onKeypadHeight: h => probe.layout('keypad', h),
      onBlockMenu: (target, via) => {
        logUi('BlockMenu', 'opened', {
          blockId: target.blockId,
          ...(via && { via }),
        });
        setSheet({ stage: 'menu', target });
      },
      onReport: target => {
        logUi('ReportSheet', 'opened', { blockId: target.blockId });
        setSheet({ stage: 'report', target });
      },
      onCardMenu: (target, card) => {
        logUi('CardMenu', 'opened', {
          blockId: target.blockId,
          stepKey: card.stepKey,
        });
        setSheet({ stage: 'menu', target, card });
      },
    }),
    [dispatch, logUi, logError],
  );

  const sendReport: React.ComponentProps<typeof ReportSheet>['onSend'] = (
    target,
    reason,
    text,
  ) => {
    const snapshot =
      target.snapshotKey !== undefined
        ? snapshots.snapshotOf(target.snapshotKey)
        : undefined;
    report({
      blockId: target.blockId,
      source: target.source,
      reason,
      ...(text !== undefined && { text }),
      ...(snapshot && { snapshot }),
      ...(target.componentSpec && { componentSpec: target.componentSpec }),
      ...(target.llmRequestId !== undefined && {
        llmRequestId: target.llmRequestId,
      }),
    });
    setSheet({ stage: 'thanks' });
  };
  // Tutor drawer (free-text questions).
  const [drawer, setDrawer] = useState<DrawerState>(null);
  const history = useRef<TutorTurn[]>([]);
  const askTutor = (raw: string) => {
    const text = raw.trim().slice(0, 500);
    if (!text) {
      return;
    }
    const components = snapshots.collect(activeCard);
    const ctx = lesson.tutorContext();
    setDrawer({ question: text, status: 'loading' });
    answerQuestion(
      {
        content,
        question: text,
        stepKey: ctx.stepKey,
        hintsUsed: ctx.hintsUsed,
        hintCount: ctx.hintCount,
        skills: ctx.skills,
        ...(components && { components }),
        history: history.current,
      },
      llm && { ...llm, timeoutMs: LLM_CONFIG.tutorTimeoutMs },
    ).then(({ answer, record }) => {
      const blocks =
        answer.source === 'ai'
          ? answer.blocks.length
          : answer.source === 'verified'
          ? answer.parts.length
          : 0;
      const counts =
        answer.source === 'ai'
          ? { blocks, ...answer.counts }
          : { blocks, verified: 0, unverified: 0, dropped: 0 };
      lesson.logTutor({
        text,
        ...(components && { components }),
        answerSource: answer.source,
        ...(record && { record }),
        ...(answer.source === 'ai' && { requestId: answer.requestId }),
        counts,
      });
      if (
        answer.source === 'saved' ||
        (answer.source === 'ai' && answer.needsTeacher)
      ) {
        saveQuestion(text, components);
      }
      history.current = [
        ...history.current,
        { role: 'student' as const, text },
      ].slice(-6);
      setDrawer(d =>
        d?.question === text ? { question: text, status: 'done', answer } : d,
      );
    });
  };
  const saveQuestion = (text: string, components?: JsonObject) => {
    const ctx = lesson.tutorContext();
    const id = `q-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 6)}`;
    queue.add({
      kind: 'question',
      id,
      ts: Date.now(),
      exerciseId: loaded.exercise.id,
      contentVersion: loaded.exercise.contentVersion,
      questionId: state.questionId,
      stepId: ctx.stepId,
      text,
      ...(components && { snapshot: components }),
      context: contextFor(log.all(), deviceContext()),
    });
  };
  const chooseInDrawer = (choice: DrawerChoice) => {
    logUi('TutorDrawer', choice, {});
    if (choice === 'still_unclear' && drawer) {
      saveQuestion(drawer.question);
    }
    setDrawer(null);
  };

  // Debug builds only: the scripted live check (src/app/dev/).
  const live = useRef({ askTutor, chooseInDrawer });
  live.current = { askTutor, chooseInDrawer };
  useEffect(() => {
    devOnly?.runDevBench();
    // `-devActions notSure`: e.g. a deep dive in the real lesson (screenshots).
    for (const a of devOnly?.devActionsAtLaunch() ?? []) {
      if (a === 'notSure') {
        dispatch({ type: 'not_sure' });
      }
      // `wrong` / `declineOffer` / `back` (help chips screenshots): a wrong
      // option on the active choice card; «لا» on the repair offer; leave the detour.
      if (a === 'wrong') {
        const ref = state.stack[state.stack.length - 1]?.ref;
        const step = ref ? stepForRef(content, ref) : undefined;
        const right =
          step?.kind === 'choice' && step.answer.type === 'option'
            ? step.answer.id
            : undefined;
        const option =
          step?.kind === 'choice'
            ? step.options.find(o => o.id !== right)
            : undefined;
        if (option) {
          dispatch({ type: 'answer', value: { optionId: option.id } });
        }
      }
      if (a === 'declineOffer') {
        dispatch({ type: 'card_choice', purpose: 'repair', choice: 'no' });
      }
      if (a === 'acceptOffer') {
        dispatch({ type: 'card_choice', purpose: 'repair', choice: 'yes' });
      }
      if (a === 'back') {
        dispatch({ type: 'leave_deep_dive' });
      }
    }
    // `-devDemo paperSheet`: «الورقة» open from the start (screenshots).
    if (devOnly?.devDemoAtLaunch() === 'paperSheet') {
      openPaper();
    }
    if (devOnly?.devScenario() === 'timing' && part === '1b' && llm) {
      const rt = llm.runtime;
      devOnly.runTiming({
        runtime: rt,
        actions: [
          () => dispatch({ type: 'answer', value: { optionId: 'one' } }),
          () => dispatch({ type: 'answer', value: { optionId: 'two' } }),
          () => dispatch({ type: 'not_sure' }),
        ],
        // Outside the lesson: the same request, with a longer limit to see its full time.
        measurePlan: async timeoutMs => {
          const situation = buildSituation(log.all(), content.catalog);
          if (!rt.client || !situation) {
            throw new Error('no client or situation');
          }
          const r = await consultWith(rt.client, content, situation, {
            requestId: llm.newRequestId(),
            timeoutMs,
            reason: 'forced',
            devRaw: rt.devRaw,
          });
          return r.record;
        },
        showDevTools: () => setDevTools(true),
      });
      return;
    }
    if (devOnly?.devScenario() !== 'live1' || part !== '1b' || !llm) {
      return;
    }
    devOnly.runLive1({
      runtime: llm.runtime,
      log,
      answerWrong: () =>
        dispatch({ type: 'answer', value: { optionId: 'one' } }),
      ask: text => live.current.askTutor(text),
      closeDrawer: () => live.current.chooseInDrawer('back'),
      showDevTools: () => setDevTools(true),
    });
    // Once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // `-devActions answerAll` (debug builds): one right action per state until
  // the done line, so a real part_done is stored (screenshots). With
  // `-devUntil stepId`, it stops once that main step's card is open (or, for a
  // picture that holds the lesson, while its gate waits).
  const answerAll = useRef(
    devOnly?.devActionsAtLaunch().includes('answerAll') ?? false,
  );
  const until = useRef(devOnly?.devUntilAtLaunch() ?? null);
  // `-devThen` (debug builds): played once answerAll stopped at -devUntil.
  const then = useRef(devOnly?.devThenAtLaunch() ?? []);
  useEffect(() => {
    if (!answerAll.current || !devOnly) {
      return;
    }
    const ref = state.stack[state.stack.length - 1]?.ref;
    // A picture that holds the lesson (a gate) is a step too: stop while it waits.
    if (
      (ref?.scope === 'main' && ref.stepId === until.current) ||
      (state.gate !== undefined && state.gate.stepId === until.current)
    ) {
      answerAll.current = false;
      for (const a of then.current) {
        dispatch(
          a.type === 'notSure'
            ? { type: 'not_sure' }
            : a.type === 'line'
            ? { type: 'answer', value: { mline: a.raw } }
            : { type: 'answer', value: { raw: a.raw }, keys: [...a.raw] },
        );
      }
      return;
    }
    const next = devOnly.nextRightAction(state, loaded);
    if (next) {
      dispatch(next);
    } else if (state.finished) {
      answerAll.current = false;
    }
  }, [state, loaded, dispatch]);

  // `-devScript real1b` (debug builds): the real 1.b session, one action per
  // state, paused at `-devStopAt` (screenshots of round 2).
  const script = useRef(
    devOnly?.devScriptAtLaunch() === 'real1b'
      ? devOnly.realSessionPlayer(loaded)
      : null,
  );
  const stopAt = useRef(devOnly?.devStopAtLaunch() ?? null);
  useEffect(() => {
    const player = script.current;
    if (!player || state.pending || state.finished) {
      return;
    }
    const walk = state.items.find(i => i.kind === 'walkthrough');
    const ref = state.stack[state.stack.length - 1]?.ref;
    const stop =
      (stopAt.current === 'walkthrough' &&
        walk?.kind === 'walkthrough' &&
        !walk.done) ||
      (stopAt.current === 'walkthroughDone' &&
        walk?.kind === 'walkthrough' &&
        walk.done) ||
      (stopAt.current === 'fresh' &&
        ref?.scope === 'variant' &&
        ref.variantId === 'tr-1b-s5-fresh');
    const next = stop ? null : player.next(state);
    if (next) {
      dispatch(next.act as Parameters<typeof dispatch>[0]);
    } else {
      script.current = null;
    }
  }, [state, loaded, dispatch]);

  // `-devLongPress blockId:mode` (debug builds): once, after answerAll if any.
  const devLongPress = useRef(devOnly?.devLongPressAtLaunch() ?? null);
  useEffect(() => {
    const lp = devLongPress.current;
    if (!lp || answerAll.current || state.pending) {
      return;
    }
    const block = state.items.find(
      i => i.kind === 'tutor' && i.blockId === lp.blockId,
    );
    if (block?.kind === 'tutor') {
      devLongPress.current = null;
      const quote = richToQuote(block.rich);
      dispatch({
        type: 'ask_longpress',
        blockId: lp.blockId,
        mode: lp.mode,
        quoted: quote.text,
        ...(quote.math !== undefined && { quotedMath: quote.math }),
      });
    }
  }, [state, dispatch]);

  const dismissSheet = () => {
    if (sheet?.stage === 'menu' && sheet.card) {
      logUi('CardMenu', 'dismissed', {
        blockId: sheet.target.blockId,
        stepKey: sheet.card.stepKey,
      });
    } else if (sheet && sheet.stage !== 'thanks') {
      logUi('ReportSheet', 'dismissed', {
        blockId: sheet.target.blockId,
        stage: sheet.stage,
      });
    }
    if (sheet && sheet.stage !== 'thanks') {
      sheet.card?.focusBack?.();
    }
    setSheet(null);
  };
  /** A card menu action: close the menu, then act (the action logs its own event). */
  const runCardAction = (action: CardAction) => {
    setSheet(null);
    action.onPress();
  };

  const chooseMode = (mode: AskMode) => {
    if (menu) {
      const components = snapshots.collect(activeCard);
      dispatch({
        type: 'ask_longpress',
        blockId: menu.blockId,
        mode,
        quoted: menu.quote.text,
        ...(menu.quote.math !== undefined && { quotedMath: menu.quote.math }),
        ...(components && { components }),
      });
    }
    setMenu(null);
  };
  const dismissMenu = () => {
    if (menu) {
      logUi('LongPressMenu', 'dismissed', { blockId: menu.blockId });
    }
    setMenu(null);
  };
  /** «بلّغ على غلطة» in the long-press menu: that menu closes, then the report sheet opens. */
  const reportFromMenu = () => {
    if (!menu?.target) {
      return;
    }
    logUi('LongPressMenu', 'report', { blockId: menu.blockId });
    pendingReport.current = menu.target;
    setMenu(null);
    if (Platform.OS !== 'ios') {
      openPendingReport();
    }
  };
  const openPendingReport = () => {
    const target = pendingReport.current;
    pendingReport.current = null;
    if (target) {
      handlers.onReport(target);
    }
  };

  // `-devWidth 360` (debug builds): a narrow column for screenshots.
  const devWidth = devOnly?.devWidthAtLaunch() ?? null;
  const stripCompact =
    padOpen && Math.min(windowWidth, devWidth ?? windowWidth) <= NARROW_WIDTH;
  return (
    <KeyboardAvoidingView
      style={[
        styles.root,
        devWidth !== null && [styles.devColumn, { width: devWidth }],
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID="lesson-screen"
    >
      <View style={styles.header}>
        {/* Reading order (right to left): back, title, «الورقة». */}
        <Pressable
          onPress={() => {
            logUi('LessonHeader', 'back_to_picker', {});
            onBack();
          }}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel={t('picker.back')}
          testID="back-to-picker"
        >
          <Text style={styles.backGlyph}>{BACK_MARK}</Text>
        </Pressable>
        <View style={styles.titleBox}>
          <Pressable
            disabled={!devRevealAvailable()}
            delayLongPress={DEV_REVEAL_MS}
            onLongPress={() => setDevTools(!devToolsEnabled())}
            testID="lesson-title"
          >
            <Text style={styles.title} accessibilityLanguage="fr">
              {exerciseName(loaded.exercise.title.fr)}
            </Text>
          </Pressable>
          <View style={styles.subtitleRow}>
            <View style={styles.subtitle}>
              <Text style={styles.subtitleText}>
                {t('lesson.exerciseLabel', { n: loaded.exercise.number })}
                {SUBTITLE_SEPARATOR}
                {loaded.exercise.section !== undefined &&
                  `${t(
                    `lesson.sectionShort.${loaded.exercise.section}`,
                  )}${SUBTITLE_SEPARATOR}`}
              </Text>
              <Text
                style={styles.subtitleText}
                accessibilityLabel={`${t('lesson.part')} ${partLabel(part)}`}
                testID="lesson-part"
              >
                {partLabel(part)}
              </Text>
            </View>
            {!loaded.exercise.reviewed && (
              <Text
                style={styles.draftTag}
                accessibilityLabel={t('lesson.unreviewed')}
                testID="draft-tag"
              >
                {t('lesson.draftTag')}
              </Text>
            )}
          </View>
        </View>
        <Pressable
          ref={paperButton}
          onPress={openPaper}
          style={styles.paperButton}
          accessibilityRole="button"
          accessibilityLabel={t('paper.open')}
          testID="paper-open"
        >
          <Text style={styles.paperText}>{t('paper.open')}</Text>
          <Text style={styles.paperMark}>{PAPER_MARK}</Text>
        </Pressable>
      </View>
      <ProgressBar
        progress={mainProgress(content.question.groups, state)}
        label={t('lesson.progress')}
      />
      {roadmap && (
        <MethodStrip
          roadmap={roadmap}
          onOpen={openMethod}
          compact={stripCompact}
        />
      )}
      {devTools && (
        <View style={styles.devRow}>
          <ExportQueue queue={queue} />
          <ExportEvents store={injectedStore ?? appEventStore()} log={log} />
          <Pressable
            onPress={() => setShowEvents(v => !v)}
            style={styles.events}
            accessibilityRole="button"
            testID="toggle-events"
          >
            <EventCount log={log} />
            <Text style={styles.eventsLabel}>{t('lesson.events')}</Text>
          </Pressable>
          <View style={styles.parts}>
            {allParts().map(o => (
              <Pressable
                key={o.partId}
                onPress={() => onPart(o)}
                style={[styles.part, o.partId === part && styles.partOn]}
                accessibilityRole="tab"
                accessibilityLabel={`${t('lesson.part')} ${partLabel(
                  o.partId,
                )}`}
                accessibilityState={{ selected: o.partId === part }}
                testID={`part-${o.partId}`}
              >
                <Text style={styles.partText}>{partLabel(o.partId)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      {devTools && <LlmStatusLine runtime={llm?.runtime ?? appLlmRuntime()} />}
      {devTools && devOnly && (llm?.runtime ?? appLlmRuntime()).trace && (
        <devOnly.AiTracePanel
          runtime={llm?.runtime ?? appLlmRuntime()}
          initiallyOpen={
            // A scripted AI opens its trace; `-devLlm off` has nothing to trace.
            devOnly.devLlmAtLaunch() !== null &&
            devOnly.devLlmAtLaunch() !== 'off'
          }
        />
      )}
      {devTools && devOnly && (llm?.runtime ?? appLlmRuntime()).devRaw && (
        <devOnly.LlmRawPanel
          log={(llm?.runtime ?? appLlmRuntime()).devRaw!}
          initiallyOpen={devOnly.devScenario() !== null}
        />
      )}
      {devTools && (
        <StoredEvents store={injectedStore ?? appEventStore()} log={log} />
      )}
      {devTools && (
        <AnswerTimingLine
          store={injectedStore ?? appEventStore()}
          log={log}
          catalog={content.catalog}
        />
      )}
      {devTools && <HelpUsageLine log={log} />}
      {devTools && <MovesLine log={log} />}
      {devTools && showEvents && <EventPanel log={log} />}
      <PadOpenContext.Provider value={setPadOpen}>
        <HelpContext.Provider value={lesson.help}>
          <HelpUiContext.Provider value={helpUi}>
            <LessonFeed
              items={state.items}
              content={content}
              handlers={handlers}
              snapshots={snapshots}
              onUserScroll={studentScrolled}
              endCard={endCard}
              paper={paperBackground}
              devScrollToEnd={devOnly?.devScrollEndAtLaunch() ?? false}
              devScrollBack={devOnly?.devScrollAtLaunch() ?? 0}
            />
          </HelpUiContext.Provider>
        </HelpContext.Provider>
      </PadOpenContext.Provider>
      <AskField
        // Collapsed while a question card is on screen (DESIGN.md §3).
        foldFor={activeCard ?? null}
        chips={content.question.askChips ?? []}
        onChip={chipId => {
          const components = snapshots.collect(activeCard);
          dispatch({
            type: 'ask_field',
            chipId,
            ...(components && { components }),
          });
        }}
        onSend={askTutor}
      />
      <LongPressMenu
        quote={menu?.quote ?? null}
        {...(menu?.target && {
          trust: t(`lesson.trust.${menu.target.trust}`),
          onReport: reportFromMenu,
        })}
        onChoose={chooseMode}
        onDismiss={dismissMenu}
        onHidden={openPendingReport}
      />
      <TutorDrawer
        state={drawer}
        hidden={sheet !== null}
        onChoose={chooseInDrawer}
        onReport={handlers.onReport}
        onMenu={handlers.onBlockMenu}
      />
      {roadmap && (
        <MethodSheet
          visible={methodOpen && sheet === null}
          roadmap={roadmap}
          {...(sheetData && {
            found: sheetData.found,
            skeleton: sheetData.skeleton,
          })}
          onClose={closeMethod}
          paperStyle={paperBackground}
        />
      )}
      <PaperSheet
        visible={paper !== null}
        loaded={loaded}
        currentPartId={part}
        done={paper ?? NOTHING_DONE}
        onClose={closePaper}
        paperStyle={paperBackground}
      />
      <ReportSheet
        state={sheet}
        onOpenReport={(target, card) =>
          setSheet({ stage: 'report', target, ...(card && { card }) })
        }
        onSend={sendReport}
        onAction={runCardAction}
        onDismiss={dismissSheet}
      />
    </KeyboardAvoidingView>
  );
}

/** Dev only: shares the report / question queue as JSONL (share sheet -> Files, mail...). */
const ExportQueue = memo(function ExportQueueImpl({
  queue,
}: {
  queue: LocalQueue;
}) {
  const { t } = useTranslation();
  const count = useSyncExternalStore(
    useCallback(cb => queue.subscribe(cb), [queue]),
    () => queue.count(),
  );
  return (
    <Pressable
      onPress={() => {
        Share.share({
          title: 'tteclair-queue.jsonl',
          message: queue.toJsonl(),
        }).catch(() => undefined);
      }}
      style={styles.events}
      accessibilityRole="button"
      testID="export-queue"
    >
      <Text style={styles.eventsCount}>{count}</Text>
      <Text style={styles.eventsLabel}>{t('lesson.exportQueue')}</Text>
    </Pressable>
  );
});

/**
 * Dev only: shares the stored event log as JSONL, the format
 * `npm run replay -- table <file>` reads.
 */
const ExportEvents = memo(function ExportEventsImpl({
  store,
  log,
}: {
  store: EventStore;
  log: EventLog;
}) {
  const { t } = useTranslation();
  useEventCount(log);
  const count = store.stats().events;
  return (
    <Pressable
      onPress={() => {
        Share.share({
          title: 'tteclair-events.jsonl',
          message: store
            .load()
            .map(e => JSON.stringify(e))
            .join('\n'),
        }).catch(() => undefined);
      }}
      style={styles.events}
      accessibilityRole="button"
      testID="export-events"
    >
      <Text style={styles.eventsCount}>{count}</Text>
      <Text style={styles.eventsLabel}>{t('lesson.exportEvents')}</Text>
    </Pressable>
  );
});

/** Dev tools: how often the help paths were used in this lesson (help chips). */
function HelpUsageLine({ log }: { log: EventLog }) {
  useEventCount(log);
  return (
    <Text style={[styles.mono, styles.storedLine]} testID="help-usage">
      {formatHelpUsage(helpUsage(log.all()))}
    </Text>
  );
}

/**
 * Dev only: how often the "unusual answer time" self-report could fire, over
 * every stored event on this device (all sessions, dev runs included).
 */
function AnswerTimingLine({
  store,
  log,
  catalog,
}: {
  store: EventStore;
  log: EventLog;
  catalog: Catalog;
}) {
  const count = useEventCount(log);
  const line = useMemo(
    () => formatAnswerTiming(answerTimingStats(store.load(), catalog)),
    // Recount when the session logs something new.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, catalog, count],
  );
  return (
    <Text style={[styles.mono, styles.storedLine]} testID="answer-timing">
      {line}
    </Text>
  );
}

/** E2: the last nextMove decisions and the caps used (debug tools only). */
function MovesLine({ log }: { log: EventLog }) {
  useEventCount(log);
  return (
    <Text style={[styles.mono, styles.storedLine]} testID="next-moves">
      {formatMoves(log.all())}
    </Text>
  );
}

function useEventCount(log: EventLog): number {
  return useSyncExternalStore(
    useCallback(cb => log.subscribe(cb), [log]),
    () => log.all().length,
  );
}

/** Subscribes on its own, so a logged tap re-renders only this badge. */
const EventCount = memo(function EventCountImpl({ log }: { log: EventLog }) {
  const count = useEventCount(log);
  return (
    <Text style={styles.eventsCount} testID="event-count">
      {count}
    </Text>
  );
});

/** Dev only: what the persistent event log holds (survives relaunch). */
const StoredEvents = memo(function StoredEventsImpl({
  store,
  log,
}: {
  store: EventStore;
  log: EventLog;
}) {
  const { t } = useTranslation();
  useEventCount(log);
  const s = store.stats();
  const line = `${t('lesson.devLlm.stored')}: ${s.events} · chunks ${
    s.chunks
  } · ${s.chars} chars · dropped ${s.dropped}`;
  return (
    <Text style={[styles.mono, styles.storedLine]} testID="stored-events">
      {line}
    </Text>
  );
});

const EventPanel = memo(function EventPanelImpl({ log }: { log: EventLog }) {
  useEventCount(log);
  return (
    <ScrollView style={styles.eventPanel} testID="event-panel">
      {log
        .all()
        .slice(-40)
        .map(e => (
          <Text key={e.id} style={[styles.mono, styles.eventLine]}>
            {JSON.stringify({
              ...e,
              id: undefined,
              sessionId: undefined,
              studentId: undefined,
              exerciseId: undefined,
              contentVersion: undefined,
            })}
          </Text>
        ))}
    </ScrollView>
  );
});

/** Main-path progress under the header (DESIGN.md §3); no step count shown. */
function ProgressBar({
  progress,
  label,
}: {
  progress: Progress;
  label: string;
}) {
  const ratio = progress.total > 0 ? progress.passed / progress.total : 0;
  return (
    <View
      style={styles.progressTrack}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: progress.total, now: progress.passed }}
      testID="lesson-progress"
    >
      <View style={[styles.progressFill, { flex: ratio }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // `-devWidth` (debug builds): the narrow column is centred.
  devColumn: { alignSelf: 'center' },
  root: { flex: 1, backgroundColor: theme.color.backgroundApp },
  // Cahier header (DESIGN.md §3), in reading order: the back button at the
  // reading start (right), the title block, the «الورقة» button at the end.
  header: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    paddingHorizontal: theme.layout.gutter,
    paddingVertical: theme.space.sm,
    backgroundColor: theme.color.paper,
    gap: theme.space.lg,
  },
  titleBox: { flex: 1, alignItems: theme.reading.startAlign },
  subtitleRow: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  subtitle: { flexDirection: 'row', direction: 'ltr' },
  subtitleText: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  draftTag: {
    ...theme.font.small,
    color: theme.color.draft.text,
    backgroundColor: theme.color.draft.bg,
    borderColor: theme.color.draft.border,
    borderWidth: theme.border.line,
    borderRadius: theme.radius.tag,
    overflow: 'hidden',
    paddingHorizontal: theme.space.xs,
  },
  back: {
    width: theme.size.touch,
    height: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.card,
    borderColor: theme.color.inkEdge,
    borderWidth: theme.border.line,
    borderRadius: theme.radius.button,
  },
  backGlyph: { ...theme.font.header, color: theme.color.ink },
  // The label, then its mark at the reading end.
  paperButton: {
    minHeight: theme.size.touch,
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.xs,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  paperMark: { ...theme.font.body, color: theme.color.ink },
  paperText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
  },
  // The bar fills from the reading start (right).
  progressTrack: {
    flexDirection: theme.reading.row,
    height: theme.size.progressBar,
    marginHorizontal: theme.layout.gutter,
    marginBottom: theme.space.sm,
    borderRadius: theme.size.progressBar,
    backgroundColor: theme.color.track,
    overflow: 'hidden',
  },
  progressFill: { backgroundColor: theme.color.penFill },
  devRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    paddingHorizontal: theme.space.lg,
    paddingBottom: theme.space.xs,
    gap: theme.space.sm,
  },
  parts: { flexDirection: 'row', gap: theme.space.xxs },
  part: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    borderRadius: theme.radius.md,
    borderWidth: theme.border.thin,
    borderColor: theme.color.borderDefault,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.xs,
  },
  partOn: {
    borderColor: theme.color.penEdge,
    borderWidth: theme.border.thick,
  },
  partText: {
    fontSize: theme.font.size.callout,
    fontWeight: theme.font.weight.semibold,
    writingDirection: 'ltr',
  },
  title: {
    ...theme.font.header,
    textAlign: 'right',
    writingDirection: 'ltr',
    color: theme.color.ink,
  },
  events: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    borderWidth: theme.border.thin,
    borderColor: theme.color.borderDefault,
    paddingHorizontal: theme.space.xs,
  },
  eventsCount: {
    fontSize: theme.font.size.body,
    fontWeight: theme.font.weight.semibold,
    writingDirection: 'ltr',
  },
  eventsLabel: {
    fontSize: theme.font.size.micro,
    color: theme.color.textSecondary,
  },
  eventPanel: {
    maxHeight: theme.size.eventPanelMaxHeight,
    backgroundColor: theme.color.devConsoleBackground,
    padding: theme.space.xs,
  },
  mono: {
    fontFamily: theme.font.family.mono,
    fontSize: theme.font.size.micro,
    writingDirection: 'ltr',
  },
  eventLine: { color: theme.color.devConsoleText },
  storedLine: {
    color: theme.color.devConsoleText,
    backgroundColor: theme.color.devConsoleBackground,
    paddingHorizontal: theme.space.sm,
  },
});
