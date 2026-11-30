/**
 * The « Bac » tab (C4, D117 as changed by the owner, 2026-11-29): it opens on
 * one whole paper, the one he worked on last (the first time, the newest),
 * and « ← Tous les sujets » goes up to every paper, by year or by chapter.
 * A built exercise opens in the lesson (`onOpenExercise`); one not built yet
 * opens on its wording with « Bientôt dans MathClair » and « Me prévenir ».
 * His section first, with « Changer »; a section without papers says
 * « Bientôt ». Every act is a `bac` event (its own session `bac-…`).
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';

import {
  BAC_SECTIONS,
  bacChapters,
  paperById,
  papersOf,
  type BacExercise,
  type BacPaper,
} from '../../../content/bac';
import { CURRICULUM, sectionsOf, type SectionId } from '../../../content/curriculum';
import { appStore } from '../../../storage/appStore';
import type { KeyValueStore } from '../../../storage/kv';
import { doneParts, partKey, type DoneRecord } from '../../../state/doneParts';
import type { EventStore } from '../../../telemetry/eventStore';
import type { Event, EventDraft } from '../../../telemetry/events';
import { defaultClock, EventLog } from '../../../telemetry/log';
import { theme } from '../../../theme';
import { appDoneRecord } from '../../appDoneRecord';
import { appEventStore } from '../../appEventStore';
import { CATALOG, summaryOf } from '../../exercises';
import {
  AllView,
  ChapterView,
  OtherSectionView,
  PaperView,
  SectionSheet,
  SoonView,
  WordingView,
  type AllViewMode,
  type BacState,
} from './BacScreens';

/** The paper he worked on last (the tab opens on it). */
export const LAST_PAPER_KEY = 'bac.lastPaper';
/** The unbuilt exercises he asked to hear about (`2024-principale/2`). */
export const NOTIFY_KEY = 'bac.notify';
/** The section he chose here (« Changer »), when it differs from his class. */
const SECTION_KEY = 'bac.section';

type Route =
  | { kind: 'paper'; id: string }
  | { kind: 'all' }
  | { kind: 'chapter'; chapter: string }
  | { kind: 'soon'; paperId: string; n: number; from: Route }
  | { kind: 'wording'; paperId: string; from: Route };

type BacDraft = Omit<
  Extract<EventDraft, { t: 'bac' }>,
  't' | 'questionId' | 'stepId'
> & { stepId?: string };

export interface BacFlowProps {
  /** His class's section (null: none yet). */
  section: SectionId | null;
  onOpenExercise: (exerciseId: string) => void;
  /** Whether the screen is one of the tab's lists (the tab bar shows then). */
  onAtRoot?: (atRoot: boolean) => void;
  store?: KeyValueStore;
  eventStore?: Pick<EventStore, 'load'>;
  doneRecord?: Pick<DoneRecord, 'all'>;
  eventSink?: { append(events: readonly Event[]): void };
}

function readList(kv: KeyValueStore, key: string): string[] {
  try {
    const raw = kv.getString(key);
    const v: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function BacFlow(p: BacFlowProps) {
  const kv = useMemo(() => p.store ?? appStore(), [p.store]);
  const [section, setSection] = useState<SectionId | null>(
    () => (kv.getString(SECTION_KEY) as SectionId | undefined) ?? p.section,
  );
  const papers = useMemo(
    () => (section ? papersOf(section) : []),
    [section],
  );
  const firstPaper = (): string | null => {
    const last = kv.getString(LAST_PAPER_KEY);
    return (last && papers.some(x => x.id === last) ? last : papers[0]?.id) ?? null;
  };
  const [route, setRoute] = useState<Route>(() => {
    const id = firstPaper();
    return id ? { kind: 'paper', id } : { kind: 'all' };
  });
  const [mode, setMode] = useState<AllViewMode>('year');
  const [notify, setNotify] = useState(() => readList(kv, NOTIFY_KEY));
  const [changing, setChanging] = useState(false);

  // Where he is in each built exercise (read once per opening of the tab).
  const done = useMemo(() => {
    try {
      return doneParts(
        (p.eventStore ?? appEventStore()).load(),
        p.doneRecord ?? appDoneRecord(),
      );
    } catch {
      return new Set<string>();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const stateOf = useCallback(
    (e: BacExercise): BacState => {
      const entry = e.appId ? CATALOG.find(x => x.id === e.appId) : undefined;
      const s = entry ? summaryOf(entry) : null;
      if (!e.appId || !s?.ok) {
        return { kind: 'soon' };
      }
      const total = s.parts.length;
      const n = s.parts.filter(q => done.has(partKey(e.appId!, q))).length;
      return n === 0
        ? { kind: 'new' }
        : n >= total
        ? { kind: 'done' }
        : { kind: 'started', done: n, total };
    },
    [done],
  );

  const events = useRef<EventLog | null>(null);
  const sink = p.eventSink;
  const emit = useCallback(
    (d: BacDraft) => {
      try {
        events.current ??= new EventLog(
          {
            sessionId: `bac-${Date.now().toString(36)}`,
            studentId: 'local-anon',
            exerciseId: 'bac',
            contentVersion: 'bac-v1',
          },
          defaultClock,
          sink ?? appEventStore(),
        );
        const { stepId, ...rest } = d;
        events.current.append([
          {
            t: 'bac',
            questionId: section ?? 'none',
            stepId: stepId ?? 'all',
            ...rest,
          },
        ]);
      } catch {
        // The screen never stops for its notes.
      }
    },
    [sink, section],
  );

  const { onAtRoot } = p;
  const atRoot = route.kind === 'paper' || route.kind === 'all';
  useEffect(() => {
    onAtRoot?.(atRoot);
  }, [atRoot, onAtRoot]);

  // The paper shown first is logged once.
  useState(() => {
    if (route.kind === 'paper') {
      emit({ action: 'paper', stepId: route.id });
    }
    return null;
  });

  const go = (r: Route) => setRoute(r);
  const openPaper = (paper: BacPaper) => {
    emit({ action: 'paper', stepId: paper.id });
    go({ kind: 'paper', id: paper.id });
  };
  const openExercise = (paper: BacPaper, e: BacExercise, from: Route) => {
    kv.set(LAST_PAPER_KEY, paper.id);
    if (stateOf(e).kind !== 'soon' && e.appId) {
      emit({ action: 'exercise', stepId: paper.id, n: e.n, appId: e.appId });
      p.onOpenExercise(e.appId);
      return;
    }
    emit({ action: 'soon', stepId: paper.id, n: e.n });
    go({ kind: 'soon', paperId: paper.id, n: e.n, from });
  };

  const sectionLabel = (id: SectionId | null) =>
    CURRICULUM.sections.find(s => s.id === id)?.fr ?? '';
  const sheet = (
    <SectionSheet
      visible={changing}
      sections={sectionsOf('4s').map(id => ({ id, label: sectionLabel(id) }))}
      current={section ?? ''}
      available={BAC_SECTIONS}
      onPick={id => {
        kv.set(SECTION_KEY, id);
        setSection(id as SectionId);
        setChanging(false);
        go({ kind: 'all' });
      }}
      onClose={() => setChanging(false)}
    />
  );

  if (!section || !BAC_SECTIONS.includes(section)) {
    return (
      <View style={styles.fill} testID="bac-flow">
        <OtherSectionView
          sectionLabel={sectionLabel(section)}
          onMaths={() => {
            kv.set(SECTION_KEY, 'mathematiques');
            setSection('mathematiques');
            go({ kind: 'all' });
          }}
          onChange={() => setChanging(true)}
        />
        {sheet}
      </View>
    );
  }

  const body = (() => {
    switch (route.kind) {
      case 'paper': {
        const paper = paperById(route.id);
        if (!paper) {
          return null;
        }
        return (
          <PaperView
            paper={paper}
            sectionLabel={sectionLabel(section)}
            stateOf={stateOf}
            onAll={() => {
              emit({ action: 'all' });
              go({ kind: 'all' });
            }}
            onExercise={e => openExercise(paper, e, route)}
            onWording={() => {
              emit({ action: 'wording', stepId: paper.id });
              go({ kind: 'wording', paperId: paper.id, from: route });
            }}
          />
        );
      }
      case 'all':
        return (
          <AllView
            papers={papers}
            mode={mode}
            sectionLabel={sectionLabel(section)}
            onMode={m => {
              emit({ action: 'view', view: m });
              setMode(m);
            }}
            onPaper={openPaper}
            onChapter={chapter => {
              emit({ action: 'chapter', chapter });
              go({ kind: 'chapter', chapter });
            }}
            onChange={() => setChanging(true)}
          />
        );
      case 'chapter': {
        const chapter = bacChapters(papers).find(c => c.chapter === route.chapter);
        if (!chapter) {
          return null;
        }
        return (
          <ChapterView
            chapter={chapter}
            stateOf={stateOf}
            onBack={() => go({ kind: 'all' })}
            onExercise={(paper, e) => openExercise(paper, e, route)}
          />
        );
      }
      case 'soon': {
        const paper = paperById(route.paperId);
        const e = paper?.exercises.find(x => x.n === route.n);
        if (!paper || !e) {
          return null;
        }
        const key = `${paper.id}/${e.n}`;
        return (
          <SoonView
            paper={paper}
            exercise={e}
            notified={notify.includes(key)}
            onBack={() => go(route.from)}
            onNotify={() => {
              const next = [...notify, key];
              kv.set(NOTIFY_KEY, JSON.stringify(next));
              setNotify(next);
              emit({ action: 'notify', stepId: paper.id, n: e.n });
            }}
          />
        );
      }
      case 'wording': {
        const paper = paperById(route.paperId);
        return paper ? (
          <WordingView paper={paper} onBack={() => go(route.from)} />
        ) : null;
      }
    }
  })();

  return (
    <View style={styles.fill} testID="bac-flow">
      {body}
      {sheet}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: theme.color.paper },
});
