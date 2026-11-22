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
import { errorState, loadErrors } from '../../../mistakes/log';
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
import type { StudentClass } from '../chapters/chapters';
import { loadStudentClass } from '../chapters/studentClass';
import {
  catalogOf,
  examSession,
  homeData,
  type Activity,
  type HomeData,
  type HomeDomain,
  type HomeDomainCard,
  type HomeHero,
} from './home';
import { BrandMark } from '../../brand/BrandMark';
import { Marker } from '../../brand/Marker';
import { useTabsNav, type TabName } from '../tabs/tabsNav';
import { DomainIcon, SheetIcon } from './icons';

const SEP = ' · ';
const FORWARD = '→';

/** What a home card opens: the exercise list, all of it or a domain's. */
export type HomeList = { kind: 'all' } | { kind: 'domain'; domain: HomeDomain };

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
  const goTab = useTabsNav();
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
  const [toReview] = useState(() => countToReview(p.store ?? appStore()));
  // As the chapter screens write it: «Bac · Mathématiques».
  const sectionName = CURRICULUM.sections.find(x => x.id === cls.section)?.fr;
  const classLine = [
    t(`chapters.yearShort.${cls.year}`),
    ...(sectionName ? [sectionName] : []),
  ].join(SEP);
  const live = data.domains.filter(d => d.exercises > 0);
  const soon = data.domains.filter(d => d.exercises === 0);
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
        <Text style={styles.bac} testID="home-class">
          {classLine}
        </Text>
        <Hero hero={data.hero} catalog={catalog} {...p} />
        {account.gate && <AccessStrip onCode={p.onCode} />}
        {goTab && <Tiles toReview={toReview} onTab={goTab} />}
      </View>
      <Text style={styles.section}>{t('home.domainsTitle')}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.domains}
      >
        {live.map(d => (
          <DomainCard
            key={d.domain}
            card={d}
            onPress={() => p.onList({ kind: 'domain', domain: d.domain })}
          />
        ))}
        {soon.map(d => (
          <View
            key={d.domain}
            style={styles.soon}
            testID={`home-soon-${d.domain}`}
          >
            <View style={[styles.domainIcon, styles.soonIcon]}>
              <DomainIcon domain={d.domain} color={theme.color.inkMuted} />
            </View>
            <Text style={styles.soonName}>
              {t(`home.domain.${d.domain}.name`)}
            </Text>
            <Text style={styles.soonText}>{t('home.soon')}</Text>
          </View>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

/** «Mes erreurs» to review: the ones not «Réussie» yet (D94's statuses; never a score, D8). */
function countToReview(store: KeyValueStore): number {
  try {
    return Object.values(loadErrors(store).entries).filter(
      e => errorState(e).status !== 'reussie',
    ).length;
  } catch {
    return 0;
  }
}

/** Two tiles under the hero (mockup 1a): «Mes erreurs» and «Formules» open their tab. */
function Tiles({
  toReview,
  onTab,
}: {
  toReview: number;
  onTab: (tab: TabName) => void;
}) {
  const { t } = useTranslation();
  const reviewLine =
    toReview === 0
      ? t('home.tiles.errorsNone')
      : toReview === 1
      ? t('home.tiles.errorsOne')
      : t('home.tiles.errorsMany', { count: toReview });
  return (
    <View style={styles.tiles}>
      <Pressable
        style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
        accessibilityRole="button"
        testID="home-tile-errors"
        onPress={() => onTab('errors')}
      >
        <Text style={styles.tileTitle}>{t('home.tiles.errors')}</Text>
        <Text style={styles.tileText}>{reviewLine}</Text>
        <View style={styles.grow} />
        <Text style={styles.tileAction}>
          {t('home.tiles.errorsOpen')} {FORWARD}
        </Text>
      </Pressable>
      <Pressable
        style={({ pressed }) => [
          styles.tile,
          styles.tileFormulas,
          pressed && styles.pressed,
        ]}
        accessibilityRole="button"
        testID="home-tile-formulas"
        onPress={() => onTab('formulas')}
      >
        <Text style={styles.tileTitle}>{t('home.tiles.formulas')}</Text>
        <Text style={styles.tileText}>{t('home.tiles.formulasText')}</Text>
        <View style={styles.grow} />
        <Text style={styles.tileAction}>
          {t('home.tiles.formulasOpen')} {FORWARD}
        </Text>
      </Pressable>
    </View>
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
function HeroFigure({ subject }: { subject: 'analysis' | 'probability' }) {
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

/** The questions as a road: done ✓, the current one ringed, the rest to come. */
function Road({ done, total }: { done: number; total: number }) {
  const { t } = useTranslation();
  return (
    <View
      style={styles.road}
      accessible
      accessibilityLabel={t('home.progressA11y', { done, total })}
    >
      {Array.from({ length: total }, (_, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <View style={[styles.roadLine, i <= done && styles.roadLineOn]} />
          )}
          <View
            style={[
              styles.node,
              i < done && styles.nodeDone,
              i === done && styles.nodeNow,
            ]}
          >
            <Text
              style={[
                styles.nodeText,
                i < done && styles.nodeTextDone,
                i === done && styles.nodeTextNow,
              ]}
            >
              {i < done ? theme.feedback.success.icon : String(i + 1)}
            </Text>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

/** The ink card: «Reprends là où tu en étais», «Pour commencer», or everything done. */
function Hero({
  hero,
  catalog,
  onOpen,
  onPaper,
  onList,
}: { hero: HomeHero; catalog: readonly CatalogEntry[] } & HomeScreenProps) {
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
  const exam = [
    t('home.examLine', {
      session: session
        ? t(`home.session.${session.kind}`, { year: session.year })
        : '',
      section: t(`home.section.${exercise.section ?? 'mathematiques'}`),
      n: exercise.number,
    }),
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
      {hero.kind === 'resume' && <Road done={hero.done} total={hero.total} />}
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

/** A domain in the row (mockup 1a): its icon and ring, its name, how many exercises. */
function DomainCard({
  card,
  onPress,
}: {
  card: HomeDomainCard;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const count = useCount();
  const subject =
    card.domain === 'analysis' || card.domain === 'probability'
      ? card.domain
      : null;
  const color = subject ? theme.color.subject[subject] : theme.color.inkMuted;
  return (
    <Pressable
      style={({ pressed }) => [styles.domain, pressed && styles.pressed]}
      accessibilityRole="button"
      testID={`home-domain-${card.domain}`}
      onPress={onPress}
    >
      <View style={styles.domainTop}>
        <View
          style={[
            styles.domainIcon,
            {
              backgroundColor: subject
                ? theme.color.subjectTint[subject]
                : theme.color.surfaceMuted,
            },
          ]}
        >
          <DomainIcon domain={card.domain} color={color} />
        </View>
        <Ring done={card.done} total={card.total} color={color} />
      </View>
      <Text style={styles.domainName} numberOfLines={1}>
        {t(`home.domain.${card.domain}.name`)}
      </Text>
      <Text style={styles.domainCount}>{count(card.exercises)}</Text>
      <Text style={styles.domainSub} numberOfLines={2}>
        {t(`home.domain.${card.domain}.sub`)}
      </Text>
    </Pressable>
  );
}

// French lines read left to right (the French frame, theme.frame).
const ltr = {
  textAlign: theme.frame.textAlign,
  writingDirection: 'ltr',
} as const;
const DOMAIN_WIDTH = theme.size.homeIcon * 4;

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
  bac: {
    alignSelf: theme.frame.startAlign,
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.xxs,
    marginTop: -theme.space.xs,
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
  road: { flexDirection: theme.frame.row, alignItems: 'center' },
  roadLine: {
    flex: 1,
    height: theme.size.roadLine,
    backgroundColor: theme.color.onInk.track,
  },
  roadLineOn: { backgroundColor: theme.color.highlighter },
  node: {
    width: theme.size.roadNode,
    height: theme.size.roadNode,
    borderRadius: theme.size.roadNode / 2,
    backgroundColor: theme.color.onInk.track,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeDone: { backgroundColor: theme.color.highlighter },
  nodeNow: {
    backgroundColor: theme.color.inkFill,
    borderWidth: theme.border.focus,
    borderColor: theme.color.highlighter,
  },
  nodeText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.small,
    color: theme.color.onInk.muted,
  },
  nodeTextDone: { color: theme.color.ink },
  nodeTextNow: {
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.textOnAccent,
  },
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
  tiles: { flexDirection: theme.frame.row, gap: theme.space.lg },
  tile: {
    flex: 1,
    minHeight: theme.size.homeIcon * 3,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.tile,
    padding: theme.space.xl,
    gap: theme.space.xxs,
  },
  tileFormulas: { backgroundColor: theme.color.highlighterSoft },
  tileTitle: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    ...ltr,
  },
  tileText: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  tileAction: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...ltr,
  },
  section: {
    ...theme.font.header,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    marginTop: theme.space.section,
    marginBottom: theme.space.md,
    paddingHorizontal: theme.layout.gutter,
    ...ltr,
  },
  domains: {
    flexDirection: theme.frame.row,
    gap: theme.space.lg,
    paddingHorizontal: theme.layout.gutter,
  },
  domain: {
    width: DOMAIN_WIDTH,
    padding: theme.space.xl,
    gap: theme.space.xxs,
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.tile,
  },
  domainTop: {
    flexDirection: theme.frame.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.space.xs,
  },
  domainIcon: {
    width: theme.size.homeIcon,
    height: theme.size.homeIcon,
    borderRadius: theme.radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  domainName: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.ink,
    ...ltr,
  },
  domainCount: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
  domainSub: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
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
  soon: {
    width: DOMAIN_WIDTH,
    padding: theme.space.xl,
    gap: theme.space.xxs,
    borderWidth: theme.border.medium,
    borderStyle: 'dashed',
    borderColor: theme.color.borderControl,
    borderRadius: theme.radius.tile,
  },
  soonIcon: {
    backgroundColor: theme.color.sunken,
    marginBottom: theme.space.xs,
  },
  soonName: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.extraBold,
    color: theme.color.inkMuted,
    ...ltr,
  },
  soonText: { ...theme.font.small, color: theme.color.inkMuted, ...ltr },
});

/** The exercise list behind a home card: its exercises and its subtitle. */
export function useHomeListPicker(catalog: readonly CatalogEntry[] = CATALOG) {
  const { t } = useTranslation();
  return (list: HomeList): { catalog: CatalogEntry[]; subtitle?: string } => {
    if (list.kind === 'all') {
      return { catalog: [...catalog] };
    }
    return {
      catalog: catalogOf(catalog, { domain: list.domain }),
      subtitle: t(`home.domain.${list.domain}.name`),
    };
  };
}
