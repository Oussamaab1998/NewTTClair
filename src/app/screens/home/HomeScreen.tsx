/**
 * The home screen (owner, 2026-11-17: design A, "continue first"; restyled
 * 2026-11-22 as « Cahier vivant » mockup 1a, docs/REDESIGN_PLAN.md stage 2):
 * the MathClair mark, the greeting with the highlighter, the ink «Continuer»
 * card with its question road, the «Mes erreurs» and «Formules» tiles (inside
 * the tabs only), and the domains in a row. All in French, read left to right
 * (owner, 2026-11-19 and the plan's default 1; no effort counts, no
 * exam-session cards).
 * Computed on mount from what the app keeps (src/app/screens/home/home.ts);
 * mounted again after each lesson, so it is fresh then. With the account's
 * lock on (App, D95): the profile button at the top, and the access strip
 * under the hero («3 exercices ouverts sur 4», «J'ai un code»).
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { formatDay, useAccount } from '../../../account/AccountProvider';
import { loadProfile } from '../../../ai/profile/profile';
import { loadRecord } from '../../../hybrid/records';
import {
  doneParts,
  latestResets,
  type DoneRecord,
} from '../../../state/doneParts';
import { appStore } from '../../../storage/appStore';
import type { KeyValueStore } from '../../../storage/kv';
import type { EventStore } from '../../../telemetry/eventStore';
import { theme } from '../../../theme';
import {
  CATALOG,
  exerciseName,
  partLabel,
  summaryOf,
  type CatalogEntry,
  type Opened,
} from '../../exercises';
import { CURRICULUM, SECTION_IDS, trackFor } from '../../../content/curriculum';
import type { ExerciseSubject } from '../../../content/schema';
import {
  chapterList,
  type ChapterList,
  type ChapterRow,
  type StudentClass,
} from '../chapters/chapters';
import { ChapterDomainIcon } from '../chapters/icons';
import { loadStudentClass, saveStudentClass } from '../chapters/studentClass';
import {
  catalogOf,
  examSession,
  homeData,
  type Activity,
  type HomeData,
  type HomeDomain,
  type HomeHero,
} from './home';
import { BrandMark } from '../../brand/BrandMark';
import { Marker } from '../../brand/Marker';
import { SheetIcon } from './icons';
import { OpeningCard } from './OpeningCard';

const SEP = ' · ';
const FORWARD = '→';

/**
 * What a home card opens: the exercise list (all of it, or a domain's), or a
 * chapter straight on its exercises (owner, 2026-11-22: no chapter list in
 * between).
 */
export type HomeList =
  | { kind: 'all' }
  | { kind: 'domain'; domain: HomeDomain }
  | { kind: 'chapter'; chapterId: string };

export interface HomeScreenProps {
  onOpen: (opened: Opened) => void;
  /** The exam paper screen of an exercise. */
  onPaper: (exerciseId: string) => void;
  onList: (list: HomeList) => void;
  catalog?: readonly CatalogEntry[];
  eventStore?: Pick<EventStore, 'load'>;
  doneRecord?: Pick<DoneRecord, 'all'>;
  /** The lesson board's records and the profile. */
  store?: KeyValueStore;
  /** The profile button (shown with the account's lock on). */
  onProfile?: () => void;
  /** «J'ai un code» on the access strip (shown with the lock on). */
  onCode?: () => void;
  /** «Changer» on the class pill: the class picker. */
  onClass?: () => void;
}

/** Everything the home reads, once. */
function readHome(
  catalog: readonly CatalogEntry[],
  eventStore: Pick<EventStore, 'load'> | undefined,
  doneRecord: Pick<DoneRecord, 'all'> | undefined,
  store: KeyValueStore,
  forClass: ReadonlySet<string> | null,
  isOpen: (exerciseId: string) => boolean,
): HomeData {
  const events = eventStore?.load() ?? [];
  const resets = latestResets(events);
  const activity: Activity[] = events
    .filter(e => e.ts >= (resets.get(e.exerciseId) ?? 0))
    .map(e => ({
      exerciseId: e.exerciseId,
      questionId: e.questionId,
      at: e.ts,
    }));
  const profile = loadProfile(store);
  for (const e of catalog) {
    const s = summaryOf(e);
    if (!s.ok) {
      continue;
    }
    const parts = s.parts;
    for (const q of parts) {
      const rec = loadRecord(store, e.id, q);
      if (rec) {
        activity.push({ exerciseId: e.id, questionId: q, at: rec.updatedAt });
      }
    }
    const warm = profile?.warmups?.[e.id];
    if (warm && parts[0] !== undefined) {
      activity.push({ exerciseId: e.id, questionId: parts[0], at: warm.at });
    }
  }
  return homeData({
    catalog,
    done: doneParts(events, doneRecord),
    activity,
    warmupSeen: id => profile?.warmups?.[id] !== undefined,
    forClass,
    isOpen,
  });
}

/**
 * His class: the one he picked in the class picker (`student.class.v1`, the
 * onboarding will write it too), else his profile's section in the bac year,
 * else the bac Maths (the app's first section).
 */
function readClass(store: KeyValueStore): StudentClass {
  const picked = loadStudentClass(store);
  if (picked) {
    return picked;
  }
  const s = loadProfile(store)?.section;
  const section = SECTION_IDS.find(id => id === s) ?? 'mathematiques';
  return { year: '4s', section };
}

/** The exercises of his class's programme (the curriculum map); null: unknown class. */
function exercisesOfClass(cls: StudentClass): ReadonlySet<string> | null {
  const track = trackFor(cls.year, cls.section);
  return track
    ? new Set(track.chapters.flatMap(c => c.exercises.map(e => e.id)))
    : null;
}

export function HomeScreen(p: HomeScreenProps) {
  const { t } = useTranslation();
  const catalog = p.catalog ?? CATALOG;
  const account = useAccount();
  const [cls] = useState(() => readClass(p.store ?? appStore()));
  const [data] = useState(() =>
    readHome(
      catalog,
      p.eventStore,
      p.doneRecord,
      p.store ?? appStore(),
      exercisesOfClass(cls),
      account.isOpen,
    ),
  );
  // His class's chapters (owner, 2026-11-22: all of them on the home, two
  // per line; «Mes erreurs» and «Formules» are tabs, not tiles here).
  const [chapters] = useState(() =>
    chapterList(
      cls,
      doneParts(p.eventStore?.load() ?? [], p.doneRecord),
      catalog,
    ),
  );
  // As the chapter screens write it: «Bac · Mathématiques».
  const sectionName = CURRICULUM.sections.find(x => x.id === cls.section)?.fr;
  const classLine = [
    t(`chapters.yearShort.${cls.year}`),
    ...(sectionName ? [sectionName] : []),
  ].join(SEP);
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={styles.content}
      testID="home-screen"
    >
      <View style={styles.top}>
        <View style={styles.brandRow}>
          <BrandMark />
          <View
            style={styles.wordmarkRow}
            accessible
            accessibilityRole="header"
            accessibilityLabel={`${t('onboarding.brandA')}${t(
              'onboarding.brandB',
            )}`}
          >
            <Text style={styles.wordmark}>{t('onboarding.brandA')}</Text>
            <Marker style={styles.wordmark}>{t('onboarding.brandB')}</Marker>
          </View>
          <View style={styles.grow} />
          {account.gate && p.onProfile && (
            <ProfileButton onPress={p.onProfile} />
          )}
        </View>
        <Marker style={styles.hello}>
          {t(data.returning ? 'home.hello' : 'home.welcome')}
        </Marker>
        <Pressable
          style={styles.classRow}
          accessibilityRole={p.onClass ? 'button' : 'text'}
          {...(p.onClass && { accessibilityHint: t('chapters.changeA11y') })}
          disabled={!p.onClass}
          testID="home-class-change"
          {...(p.onClass && { onPress: p.onClass })}
        >
          <Text style={styles.bac} testID="home-class">
            {classLine}
          </Text>
          {p.onClass && (
            <Text style={styles.classChange}>{t('chapters.change')}</Text>
          )}
        </Pressable>
        {account.gate && <OpeningCard cls={cls} onList={p.onList} />}
        <Hero hero={data.hero} catalog={catalog} cls={cls} {...p} />
        {account.gate && <AccessStrip onCode={p.onCode} />}
      </View>
      {chapters && (
        <ChapterGrid
          list={chapters}
          onOpen={chapterId => {
            // The class these chapters are from becomes his (the chapter
            // screen reads the saved one).
            const kv = p.store ?? appStore();
            if (!loadStudentClass(kv)) {
              saveStudentClass(kv, cls);
            }
            p.onList({ kind: 'chapter', chapterId });
          }}
        />
      )}
    </ScrollView>
  );
}

/** The profile: a person shape in a round button. */
function ProfileButton({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  const size = theme.font.size.title;
  return (
    <Pressable
      style={({ pressed }) => [styles.profile, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('account.profile.button')}
      testID="home-profile"
    >
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Circle
          cx="12"
          cy="8"
          r="4"
          fill="none"
          stroke={theme.color.ink}
          strokeWidth={theme.border.thick}
        />
        <Path
          d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"
          fill="none"
          stroke={theme.color.ink}
          strokeWidth={theme.border.thick}
          strokeLinecap="round"
        />
      </Svg>
    </Pressable>
  );
}

/**
 * What is open (D95, mockup 6b): «3 exercices ouverts sur 4» and «J'ai un
 * code» for a guest (or an account without a code); «Accès complet» and its
 * end date with a code. Never a word about buying (docs/ACCOUNTS_PLAN.md §5).
 * One quiet line under the hero (mockup 1a).
 */
function AccessStrip({ onCode }: { onCode: (() => void) | undefined }) {
  const { t } = useTranslation();
  const { counts, full, state } = useAccount();
  if (full && state.access.validUntil !== null) {
    return (
      <View style={styles.strip} testID="home-access-full">
        <View style={styles.stripText}>
          <Text style={styles.stripTitle}>{t('account.strip.full')}</Text>
          <Text style={styles.stripNote}>
            {t('account.strip.fullUntil', {
              // formatDay builds its keys (`account.months.m7`).
              date: formatDay(
                state.access.validUntil,
                t as unknown as Parameters<typeof formatDay>[1],
              ),
            })}
          </Text>
        </View>
      </View>
    );
  }
  return (
    <View style={styles.strip} testID="home-access-open">
      <View style={styles.stripText}>
        <Text style={styles.stripTitle}>
          {t('account.strip.open', { open: counts.open, total: counts.total })}
        </Text>
        <Text style={styles.stripNote}>{t('account.strip.openNote')}</Text>
      </View>
      {onCode && (
        <Pressable
          style={({ pressed }) => [
            styles.stripButton,
            pressed && styles.pressed,
          ]}
          onPress={onCode}
          accessibilityRole="button"
          testID="home-have-code"
        >
          <Text style={styles.stripButtonText}>
            {t('account.strip.haveCode')}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

function useCount() {
  const { t } = useTranslation();
  return (n: number) =>
    n === 1 ? t('home.exerciseOne') : t('home.exercisesMany', { count: n });
}

/** A small picture of the exercise's kind on the hero (decorative): a tree, or a curve. */
/** The hero's figure: a tree for probability, a curve for the other subjects. */
function HeroFigure({ subject }: { subject: ExerciseSubject }) {
  const muted = theme.color.onInk.track;
  const mark = theme.color.highlighter;
  return (
    <Svg
      width={theme.size.heroFigureWidth}
      height={theme.size.heroFigureHeight}
      viewBox="0 0 150 96"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {subject === 'probability' ? (
        <>
          <Line
            x1="10"
            y1="48"
            x2="70"
            y2="74"
            stroke={muted}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Line
            x1="82"
            y1="22"
            x2="140"
            y2="38"
            stroke={muted}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Line
            x1="82"
            y1="74"
            x2="140"
            y2="60"
            stroke={muted}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Line
            x1="82"
            y1="74"
            x2="140"
            y2="88"
            stroke={muted}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Line
            x1="10"
            y1="48"
            x2="70"
            y2="22"
            stroke={mark}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Line
            x1="82"
            y1="22"
            x2="140"
            y2="8"
            stroke={mark}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Circle cx="10" cy="48" r="4" fill={theme.color.textOnAccent} />
          <Circle cx="76" cy="22" r="4" fill={theme.color.textOnAccent} />
          <Circle cx="76" cy="74" r="4" fill={theme.color.textOnAccent} />
        </>
      ) : (
        <>
          <Path
            d="M8 86H146M14 92V6"
            stroke={muted}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <Path
            d="M16 80C34 78 44 20 64 20S88 62 104 54S128 14 142 12"
            fill="none"
            stroke={mark}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Circle cx="64" cy="20" r="4" fill={theme.color.textOnAccent} />
        </>
      )}
    </Svg>
  );
}

/**
 * How far he is in the exercise: a thin bar, no question numbers (owner,
 * 2026-11-22: a row of numbered circles told the student nothing).
 */
function HeroProgress({ done, total }: { done: number; total: number }) {
  const { t } = useTranslation();
  const frac = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <View
      style={styles.bar}
      accessible
      accessibilityLabel={t('home.progressA11y', { done, total })}
      testID="home-hero-progress"
    >
      <View style={[styles.barFill, { flex: frac }]} />
      <View style={{ flex: 1 - frac }} />
    </View>
  );
}

/** The ink card: «Reprends là où tu en étais», «Pour commencer», or everything done. */
function Hero({
  hero,
  catalog,
  cls,
  onOpen,
  onPaper,
  onList,
}: {
  hero: HomeHero;
  catalog: readonly CatalogEntry[];
  cls: StudentClass;
} & HomeScreenProps) {
  const { t } = useTranslation();
  if (hero.kind === 'soon') {
    // His class has no exercise yet: never a bac exercise pushed on him; the
    // bac ones stay one quiet link away.
    return (
      <View style={styles.hero} testID="home-hero-soon">
        <Text style={styles.heroTitleText}>{t('chapters.emptyTitle')}</Text>
        <Text style={styles.heroNote}>{t('home.soonNote')}</Text>
        <Pressable
          style={styles.heroLink}
          accessibilityRole="button"
          testID="home-see-bac"
          onPress={() => onList({ kind: 'all' })}
          hitSlop={theme.space.sm}
        >
          <Text style={styles.heroLinkText}>{t('home.seeBac')}</Text>
        </Pressable>
      </View>
    );
  }
  if (hero.kind === 'allDone') {
    return (
      <View style={styles.hero} testID="home-hero-allDone">
        <Text style={styles.heroTitleText}>{t('home.allDoneTitle')}</Text>
        <Text style={styles.heroNote}>{t('home.allDoneText')}</Text>
        <Pressable
          style={({ pressed }) => [
            styles.heroButton,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          testID="home-all"
          onPress={() => onList({ kind: 'all' })}
        >
          <Text style={styles.heroButtonText}>{t('home.seeAll')}</Text>
        </Pressable>
      </View>
    );
  }
  const entry = catalog.find(e => e.id === hero.exerciseId);
  // Its summary: the home shows before any exercise is loaded (launch time).
  const exercise = entry ? { ...summaryOf(entry), id: entry.id } : null;
  if (!exercise?.ok) {
    return null;
  }
  const session = examSession(exercise.id);
  // An exercise with no exam session (a training one) starts at its section:
  // no empty first part («· Sc. exp. · …»).
  const exam = [
    session
      ? t('home.examLine', {
          session: t(`home.session.${session.kind}`, { year: session.year }),
          section: t(`home.section.${exercise.section ?? 'mathematiques'}`),
          n: exercise.number,
        })
      : // An exercise shared between sections (D128) has none: his own.
        `${t(`home.section.${exercise.section ?? cls.section ?? 'mathematiques'}`)}${SEP}${t(
          'lesson.exerciseLabel',
          { n: exercise.number },
        )}`,
    ...(hero.kind === 'resume'
      ? [t('home.examQuestion', { q: partLabel(hero.partId) })]
      : []),
  ].join(SEP);
  const open = () => onOpen({ exerciseId: exercise.id, partId: hero.partId });
  return (
    <View style={styles.hero} testID={`home-hero-${hero.kind}`}>
      <View style={styles.heroTop}>
        <View
          style={[
            styles.subjectTag,
            { backgroundColor: theme.color.subject[exercise.subject] },
          ]}
        >
          <Text style={styles.subjectText}>
            {t(`home.domain.${exercise.subject}.name`)}
          </Text>
        </View>
        <Text style={styles.heroLabel}>
          {t(hero.kind === 'resume' ? 'home.resumeLabel' : 'home.startLabel')}
        </Text>
      </View>
      <View style={styles.heroMiddle}>
        <View style={styles.heroWords}>
          <Text
            style={styles.heroName}
            numberOfLines={2}
            accessibilityLanguage="fr"
            testID="home-hero-title"
          >
            {exerciseName(exercise.titleFr)}
          </Text>
          <Text style={styles.exam}>{exam}</Text>
        </View>
        <HeroFigure subject={exercise.subject} />
      </View>
      {hero.kind === 'resume' && (
        <HeroProgress done={hero.done} total={hero.total} />
      )}
      {hero.kind === 'start' && hero.warmup && (
        <Text style={styles.heroNote}>{t('home.warmupNote')}</Text>
      )}
      <View style={styles.heroActions}>
        <Pressable
          style={({ pressed }) => [
            styles.heroButton,
            styles.heroMain,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          testID={hero.kind === 'resume' ? 'home-resume' : 'home-start'}
          onPress={open}
        >
          <Text style={styles.heroButtonText}>
            {t(hero.kind === 'resume' ? 'home.resume' : 'home.start')}
          </Text>
          <Text style={styles.heroButtonText}>{FORWARD}</Text>
        </Pressable>
        {exercise.paper && (
          <Pressable
            style={({ pressed }) => [
              styles.heroSheet,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={t('home.paper')}
            testID="home-paper"
            onPress={() => onPaper(exercise.id)}
          >
            <SheetIcon color={theme.color.textOnAccent} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** A progress ring with its percentage (decorative: the label says it). */
function Ring({
  done,
  total,
  color,
}: {
  done: number;
  total: number;
  color: string;
}) {
  const { t } = useTranslation();
  const size = theme.size.homeRing;
  const stroke = theme.size.homeRingStroke;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const frac = total > 0 ? done / total : 0;
  return (
    <View
      style={styles.ring}
      accessible
      accessibilityLabel={t('home.progressA11y', { done, total })}
    >
      <Svg width={size} height={size} accessible={false}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={theme.color.sunken}
          strokeWidth={stroke}
        />
        {frac > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${len * frac} ${len}`}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      <Text style={styles.ringText}>
        {t('home.percent', { p: Math.round(frac * 100) })}
      </Text>
    </View>
  );
}

/** The subject colour a chapter's domain takes (others stay neutral). */
function subjectOf(row: ChapterRow): ExerciseSubject | null {
  switch (row.chapter.domain) {
    case 'analysis':
    case 'sequences':
      return 'analysis';
    case 'probability':
    case 'counting':
    case 'statistics':
      return 'probability';
    case 'arithmetic':
      return 'arithmetic';
    case 'complex':
      return 'complex';
    case 'geometry':
      return 'geometry';
    case 'space':
      return 'space';
    default:
      return null;
  }
}

/** A chapter with exercises (mockup «Home A»): its icon and ring, its name, how many exercises. */
function ChapterCard({
  row,
  onPress,
}: {
  row: ChapterRow;
  onPress: () => void;
}) {
  const count = useCount();
  const subject = subjectOf(row);
  const color = subject ? theme.color.subject[subject] : theme.color.inkMuted;
  return (
    <Pressable
      style={({ pressed }) => [styles.chapter, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLanguage="fr"
      testID={`home-chapter-${row.chapter.id}`}
      onPress={onPress}
    >
      <View style={styles.chapterTop}>
        <View
          style={[
            styles.chapterIcon,
            {
              backgroundColor: subject
                ? theme.color.subjectTint[subject]
                : theme.color.surfaceMuted,
            },
          ]}
        >
          <ChapterDomainIcon domain={row.chapter.domain} color={color} />
        </View>
        <Ring done={row.doneParts} total={row.totalParts} color={color} />
      </View>
      <Text style={styles.chapterName} numberOfLines={3}>
        {row.chapter.title.fr}
      </Text>
      <Text style={styles.chapterCount}>{count(row.exercises.length)}</Text>
    </Pressable>
  );
}

/** Two per line; an odd last one keeps its half. */
function pairs<T>(list: readonly T[]): [T, T | undefined][] {
  const out: [T, T | undefined][] = [];
  for (let i = 0; i < list.length; i += 2) {
    out.push([list[i]!, list[i + 1]]);
  }
  return out;
}

/**
 * His class's chapters: those with exercises first (full cards), then every
 * other chapter of the programme, in its order, small and muted («Bientôt»).
 */
function ChapterGrid({
  list,
  onOpen,
}: {
  list: ChapterList;
  onOpen: (chapterId: string) => void;
}) {
  const { t } = useTranslation();
  const ready = list.available;
  const soon = list.track.chapters.filter(
    c => !ready.some(r => r.chapter.id === c.id),
  );
  return (
    <View testID="home-chapters">
      {ready.length > 0 && (
        <>
          <Text style={styles.section}>{t('home.chaptersTitle')}</Text>
          <View style={styles.grid}>
            {pairs(ready).map(([a, b]) => (
              <View key={a.chapter.id} style={styles.gridRow}>
                <ChapterCard row={a} onPress={() => onOpen(a.chapter.id)} />
                {b ? (
                  <ChapterCard row={b} onPress={() => onOpen(b.chapter.id)} />
                ) : (
                  <View style={styles.grow} />
                )}
              </View>
            ))}
          </View>
        </>
      )}
      {soon.length > 0 && (
        <>
          <Text style={[styles.section, styles.soonSection]}>
            {t('home.soon')}
          </Text>
          <View style={styles.grid}>
            {pairs(soon).map(([a, b]) => (
              <View key={a.id} style={styles.gridRow}>
                {[a, b].map((c, k) =>
                  c ? (
                    <View
                      key={c.id}
                      style={styles.soon}
                      accessible
                      accessibilityLabel={`${c.title.fr}, ${t('home.soon')}`}
                      accessibilityLanguage="fr"
                      testID={`home-soon-${c.id}`}
                    >
                      <Text style={styles.soonName} numberOfLines={3}>
                        {c.title.fr}
                      </Text>
                    </View>
                  ) : (
                    <View key={k} style={styles.grow} />
                  ),
                )}
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

// French lines read left to right (the French frame, theme.frame).
const ltr = {
  textAlign: theme.frame.textAlign,
  writingDirection: 'ltr',
} as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.paper },
  content: { paddingBottom: theme.space.scrollEnd },
  grow: { flex: 1 },
  top: {
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.xxl,
    gap: theme.space.lg,
  },
  brandRow: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  wordmark: {
    fontFamily: theme.font.family.ui.extraBold,
    fontSize: theme.font.size.title,
    lineHeight: theme.font.lineHeight.relaxed,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  wordmarkRow: { flexDirection: theme.frame.row },
  hello: {
    ...theme.font.screenTitle,
    fontSize: theme.font.size.title + theme.space.sm,
    lineHeight: theme.font.size.title + theme.space.section,
    color: theme.color.ink,
    marginTop: theme.space.xs,
    ...ltr,
  },
  profile: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classRow: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    alignSelf: theme.frame.startAlign,
    gap: theme.space.sm,
    marginTop: -theme.space.xs,
  },
  classChange: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    textDecorationLine: 'underline',
    writingDirection: 'ltr',
  },
  bac: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.xxs,
    writingDirection: 'ltr',
  },
  // The access strip: one quiet line, French words then the button.
  strip: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.md,
  },
  stripText: { flex: 1 },
  stripTitle: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...ltr,
  },
  stripNote: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  stripButton: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.wash,
  },
  stripButtonText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  hero: {
    backgroundColor: theme.color.inkFill,
    borderRadius: theme.radius.hero,
    padding: theme.space.xxl,
    gap: theme.space.lg,
  },
  heroTop: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  heroLabel: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    backgroundColor: theme.color.highlighter,
    borderRadius: theme.radius.tag,
    paddingHorizontal: theme.space.sm,
    overflow: 'hidden',
    writingDirection: 'ltr',
  },
  subjectTag: {
    borderRadius: theme.radius.tag,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xxxs,
  },
  subjectText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.caption,
    lineHeight: theme.font.lineHeight.body - theme.space.xs,
    color: theme.color.textOnAccent,
    writingDirection: 'ltr',
  },
  heroMiddle: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    gap: theme.space.lg,
  },
  heroWords: { flex: 1, gap: theme.space.xxs },
  heroTitleText: {
    ...theme.font.header,
    color: theme.color.textOnAccent,
    ...ltr,
  },
  heroName: {
    fontFamily: theme.font.family.ui.extraBold,
    fontSize: theme.font.size.title + theme.space.xxs,
    lineHeight: theme.font.lineHeight.relaxed,
    color: theme.color.textOnAccent,
    ...ltr,
  },
  exam: {
    ...theme.font.small,
    color: theme.color.onInk.muted,
    ...ltr,
  },
  heroNote: { ...theme.font.small, color: theme.color.onInk.muted, ...ltr },
  heroLink: {
    alignSelf: theme.frame.startAlign,
    minHeight: theme.size.touch,
    justifyContent: 'center',
  },
  heroLinkText: {
    ...theme.font.small,
    color: theme.color.textOnAccent,
    textDecorationLine: 'underline',
    writingDirection: 'ltr',
  },
  bar: {
    flexDirection: theme.frame.row,
    height: theme.size.roadLine * 2,
    borderRadius: theme.size.roadLine,
    backgroundColor: theme.color.onInk.track,
    overflow: 'hidden',
  },
  barFill: { backgroundColor: theme.color.highlighter },
  heroActions: {
    flexDirection: theme.frame.row,
    gap: theme.space.md,
  },
  heroButton: {
    minHeight: theme.size.touch + theme.space.sm,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  heroMain: {
    flex: 1,
    flexDirection: theme.frame.row,
    gap: theme.space.sm,
  },
  heroButtonText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  heroSheet: {
    minWidth: theme.size.touch + theme.space.sm,
    minHeight: theme.size.touch + theme.space.sm,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.onInk.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: theme.opacity.pressed },
  section: {
    ...theme.font.header,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    marginTop: theme.space.section,
    marginBottom: theme.space.md,
    paddingHorizontal: theme.layout.gutter,
    ...ltr,
  },
  grid: { paddingHorizontal: theme.layout.gutter, gap: theme.space.md },
  gridRow: { flexDirection: theme.frame.row, gap: theme.space.md },
  chapter: {
    flex: 1,
    padding: theme.space.xl,
    gap: theme.space.xxs,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.tile,
  },
  chapterTop: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.space.xs,
  },
  chapterIcon: {
    width: theme.size.homeIcon,
    height: theme.size.homeIcon,
    borderRadius: theme.radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chapterName: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    ...ltr,
  },
  chapterCount: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  ring: {
    width: theme.size.homeRing,
    height: theme.size.homeRing,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringText: {
    position: 'absolute',
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.tiny,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  soonSection: { ...theme.font.body, color: theme.color.inkMuted },
  // A chapter to come: small, muted, dashed; not a button.
  soon: {
    flex: 1,
    minHeight: theme.size.touch + theme.space.sm,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.sm,
    borderWidth: theme.border.medium,
    borderStyle: 'dashed',
    borderColor: theme.color.borderControl,
    borderRadius: theme.radius.button,
  },
  soonName: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.inkMuted,
    ...ltr,
  },
});

/** The exercise list behind a home card: its exercises and its subtitle. */
export function useHomeListPicker(catalog: readonly CatalogEntry[] = CATALOG) {
  const { t } = useTranslation();
  return (list: HomeList): { catalog: CatalogEntry[]; subtitle?: string } => {
    if (list.kind !== 'domain') {
      return { catalog: [...catalog] };
    }
    return {
      catalog: catalogOf(catalog, { domain: list.domain }),
      subtitle: t(`home.domain.${list.domain}.name`),
    };
  };
}
