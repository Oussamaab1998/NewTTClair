/**
 * The home screen (owner, 2026-11-17: design A, "continue first", in the
 * Cahier look): the greeting on squared paper, the ink «Continuer» card and
 * the domains with their progress. All in French (owner, 2026-11-19: French
 * names and buttons; no effort counts, no exam-session cards).
 * Computed on mount from what the app keeps (src/app/screens/home/home.ts);
 * mounted again after each lesson, so it is fresh then. With the account's
 * lock on (App, D95): the profile button at the top, and the access strip
 * under the hero («3 exercices ouverts sur 4», «J'ai un code»).
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { formatDay, useAccount } from '../../../account/AccountProvider';
import { loadProfile } from '../../../ai/profile/profile';
import { loadRecord } from '../../../hybrid/records';
import { PaperBackground } from '../../../lesson/paper/PaperBackground';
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
import { DomainIcon, SheetIcon } from './icons';

const SEP = ' · ';
const FORWARD = '←';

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
    if (!e.result.ok) {
      continue;
    }
    const parts = e.result.loaded.exercise.parts.map(p => p.id);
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
        <PaperBackground style="grid" />
        {account.gate && p.onProfile ? (
          // The greeting at the reading start, the profile at the end.
          <View style={styles.helloRow}>
            <Text
              style={[styles.hello, styles.helloText]}
              accessibilityRole="header"
            >
              {t(data.returning ? 'home.hello' : 'home.welcome')}
            </Text>
            <ProfileButton onPress={p.onProfile} />
          </View>
        ) : (
          <Text style={styles.hello} accessibilityRole="header">
            {t(data.returning ? 'home.hello' : 'home.welcome')}
          </Text>
        )}
        <Text style={styles.bac} testID="home-class">
          {classLine}
        </Text>
        <Hero hero={data.hero} catalog={catalog} {...p} />
        {account.gate && <AccessStrip onCode={p.onCode} />}
      </View>
      <View style={styles.body}>
        <Text style={styles.section}>{t('home.domainsTitle')}</Text>
        {live.map(d => (
          <DomainCard
            key={d.domain}
            card={d}
            onPress={() => p.onList({ kind: 'domain', domain: d.domain })}
          />
        ))}
        {soon.length > 0 && (
          <View style={styles.soonRow}>
            {soon.map(d => (
              <View
                key={d.domain}
                style={styles.soon}
                testID={`home-soon-${d.domain}`}
              >
                <Text style={styles.soonName}>
                  {t(`home.domain.${d.domain}.name`)}
                </Text>
                <Text style={styles.soonText}>{t('home.soon')}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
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
  if (!entry?.result.ok) {
    return null;
  }
  const exercise = entry.result.loaded.exercise;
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
        <Text style={styles.heroLabel}>
          {t(hero.kind === 'resume' ? 'home.resumeLabel' : 'home.startLabel')}
        </Text>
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
      </View>
      <Text
        style={styles.heroName}
        numberOfLines={2}
        accessibilityLanguage="fr"
        testID="home-hero-title"
      >
        {exerciseName(exercise.title.fr)}
      </Text>
      <Text style={styles.exam}>{exam}</Text>
      {hero.kind === 'resume' && (
        <View
          style={styles.progress}
          accessible
          accessibilityLabel={t('home.progressA11y', {
            done: hero.done,
            total: hero.total,
          })}
        >
          <View style={styles.segments}>
            {Array.from({ length: hero.total }, (_, i) => (
              <View
                key={i}
                style={[styles.segment, i < hero.done && styles.segmentOn]}
              />
            ))}
          </View>
          <Text style={styles.count}>
            {t('home.count', { done: hero.done, total: hero.total })}
          </Text>
        </View>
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
          stroke={theme.color.gridLine}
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
      <View style={styles.domainText}>
        <View style={styles.domainNameRow}>
          <Text style={styles.domainName}>
            {t(`home.domain.${card.domain}.name`)}
          </Text>
          <Text style={styles.domainCount}>{count(card.exercises)}</Text>
        </View>
        <Text style={styles.domainSub}>
          {t(`home.domain.${card.domain}.sub`)}
        </Text>
      </View>
      <Ring done={card.done} total={card.total} color={color} />
    </Pressable>
  );
}

// French lines (LTR) at the reading start of the right-to-left frame.
const ltrEnd = { textAlign: 'right', writingDirection: 'ltr' } as const;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.paper },
  content: { paddingBottom: theme.space.scrollEnd },
  top: {
    overflow: 'hidden',
    paddingHorizontal: theme.layout.gutter,
    paddingTop: theme.space.section,
    paddingBottom: theme.space.section,
    borderBottomWidth: theme.border.thin,
    borderBottomColor: theme.color.border,
  },
  hello: { ...theme.font.screenTitle, color: theme.color.ink, ...ltrEnd },
  helloRow: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  helloText: { flex: 1 },
  profile: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.radius.pill,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // The access strip: French words (LTR) at the reading start, the button at the end.
  strip: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.md,
    marginTop: theme.space.md,
    paddingVertical: theme.space.sm,
    paddingHorizontal: theme.space.lg,
    backgroundColor: theme.color.card,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
  },
  stripText: { flex: 1 },
  stripTitle: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    ...ltrEnd,
  },
  stripNote: { ...theme.font.small, color: theme.color.inkMuted, ...ltrEnd },
  stripButton: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.ink,
    backgroundColor: theme.color.card,
  },
  stripButtonText: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  bac: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.footnote,
    lineHeight: theme.font.lineHeight.body - theme.space.xs,
    color: theme.color.inkMuted,
    ...ltrEnd,
  },
  hero: {
    marginTop: theme.space.xxl,
    backgroundColor: theme.color.ink,
    borderRadius: theme.radius.hero,
    padding: theme.space.xxl,
    gap: theme.space.sm,
  },
  heroTop: {
    flexDirection: theme.reading.row,
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.space.sm,
  },
  heroLabel: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    backgroundColor: theme.color.highlighter,
    borderRadius: theme.radius.xs,
    paddingHorizontal: theme.space.xs,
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
  heroTitleText: {
    ...theme.font.header,
    color: theme.color.textOnAccent,
    ...ltrEnd,
  },
  heroName: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.title,
    lineHeight: theme.font.lineHeight.relaxed,
    color: theme.color.textOnAccent,
    ...ltrEnd,
  },
  exam: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.small,
    lineHeight: theme.font.lineHeight.body - theme.space.xxs,
    color: theme.color.onInk.muted,
    ...ltrEnd,
  },
  heroNote: { ...theme.font.small, color: theme.color.onInk.muted, ...ltrEnd },
  heroLink: {
    alignSelf: theme.reading.startAlign,
    minHeight: theme.size.touch,
    justifyContent: 'center',
  },
  heroLinkText: {
    ...theme.font.small,
    color: theme.color.textOnAccent,
    textDecorationLine: 'underline',
    writingDirection: 'ltr',
  },
  progress: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.sm,
    marginTop: theme.space.xs,
  },
  segments: { flex: 1, flexDirection: theme.reading.row, gap: theme.space.xxs },
  segment: {
    flex: 1,
    height: theme.size.progressBar,
    borderRadius: theme.size.progressBar,
    backgroundColor: theme.color.onInk.track,
  },
  segmentOn: { backgroundColor: theme.color.highlighter },
  count: {
    ...theme.font.small,
    color: theme.color.onInk.muted,
    writingDirection: 'ltr',
  },
  heroActions: {
    flexDirection: theme.reading.row,
    gap: theme.space.sm,
    marginTop: theme.space.sm,
  },
  heroButton: {
    minHeight: theme.size.touch,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
  },
  heroMain: {
    flex: 1,
    flexDirection: theme.reading.row,
    gap: theme.space.sm,
  },
  heroButtonText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  heroSheet: {
    minWidth: theme.size.touch + theme.space.xxs,
    minHeight: theme.size.touch,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.thin,
    borderColor: theme.color.onInk.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: theme.opacity.pressed },
  body: { paddingHorizontal: theme.layout.gutter },
  section: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.ink,
    marginTop: theme.space.section,
    marginBottom: theme.space.md,
    ...ltrEnd,
  },
  domain: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    gap: theme.space.lg,
    padding: theme.space.xl,
    marginBottom: theme.space.sm,
    backgroundColor: theme.color.card,
    borderWidth: theme.border.thin,
    borderColor: theme.color.border,
    borderRadius: theme.radius.sheet,
  },
  domainIcon: {
    width: theme.size.homeIcon,
    height: theme.size.homeIcon,
    borderRadius: theme.radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  domainText: { flex: 1 },
  domainNameRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'baseline',
    gap: theme.space.sm,
  },
  domainName: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.bodyLarge,
    lineHeight: theme.font.lineHeight.relaxed,
    color: theme.color.ink,
    writingDirection: 'ltr',
  },
  domainCount: {
    ...theme.font.small,
    color: theme.color.inkMuted,
    writingDirection: 'ltr',
  },
  domainSub: { ...theme.font.small, color: theme.color.inkMuted, ...ltrEnd },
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
  soonRow: { flexDirection: theme.reading.row, gap: theme.space.sm },
  soon: {
    flex: 1,
    paddingVertical: theme.space.md,
    paddingHorizontal: theme.space.lg,
    borderWidth: theme.border.medium,
    borderStyle: 'dashed',
    borderColor: theme.color.border,
    borderRadius: theme.radius.card,
  },
  soonName: {
    fontFamily: theme.font.family.math.family,
    fontSize: theme.font.size.callout,
    lineHeight: theme.font.lineHeight.body,
    color: theme.color.inkMuted,
    ...ltrEnd,
  },
  soonText: { ...theme.font.small, color: theme.color.inkMuted, ...ltrEnd },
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
