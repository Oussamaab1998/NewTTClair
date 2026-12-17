/**
 * Where downloaded lessons live on the phone (docs/BACKEND_PLAN.md §6.3):
 * each package in its own MMKV instance (`tteclair-lesson-<id>`), read only
 * when that exercise is used, and one small index (`tteclair-content`) that
 * says which packages are on the phone. The index is read once; a lookup
 * for an exercise with no package never opens another instance.
 *
 * Reads are synchronous (MMKV), so the catalogue, the help, the maps and
 * the notes keep their shape. A package saved while a lesson is open is not
 * seen by the lookups until `publish()` (called before a lesson opens), so
 * a lesson never changes under the student. Nothing here throws: damaged data is as if
 * there were no package (the app's own files are used, or a download).
 */
import { z } from 'zod';

import {
  LessonPackSchema,
  type LessonPack,
} from '../../content/lessons/pack';
import type { KeyValueStore } from '../../storage/kv';

const INDEX_KEY = 'lessons.index.v1';
const PACK_KEY = 'pack';

const IndexSchema = z.record(
  z.string(),
  z.strictObject({
    version: z.string(),
    bytes: z.number(),
    savedAt: z.number(),
  }),
);
type Index = z.infer<typeof IndexSchema>;

export interface LessonStore {
  /** The published package, or null. Synchronous; parsed once per version. */
  get(exerciseId: string): LessonPack | null;
  /** The newest version kept for this exercise (published or not), without reading it. */
  versionOf(exerciseId: string): string | null;
  /** Packages saved since the last call become what the lookups see. */
  publish(): void;
  /** Keeps a package that `acceptLesson` passed. */
  save(pack: LessonPack, bytes: number, now: number): void;
  remove(exerciseId: string): void;
  /** Every kept package's id (tests, the dev panel). */
  ids(): string[];
}

/**
 * One lesson's instance. `trim`: shrink the file to what it holds. MMKV
 * keeps room for 8 more values the size of the last one it grew for, so a
 * 500 KB lesson took 4 MB on disk until trimmed (simulator, 2026-12-17).
 */
export type LessonInstance = KeyValueStore & { trim?: () => void };

/**
 * `open(id)`: the store of one MMKV instance (`appStore` in the app, memory
 * stores in tests). `content` is the instance holding the index.
 */
export function createLessonStore(
  content: KeyValueStore,
  open: (instanceId: string) => LessonInstance,
): LessonStore {
  let index: Index | null = null;
  /** What the lookups see (index as of the last publish). */
  let published: Index | null = null;
  const cache = new Map<string, LessonPack | null>();

  const readIndex = (): Index => {
    if (index) {
      return index;
    }
    try {
      const raw = content.getString(INDEX_KEY);
      const r = raw ? IndexSchema.safeParse(JSON.parse(raw)) : null;
      index = r?.success ? r.data : {};
    } catch {
      index = {};
    }
    return index;
  };
  const writeIndex = (next: Index) => {
    index = next;
    try {
      content.set(INDEX_KEY, JSON.stringify(next));
    } catch {
      // A lost index means a new download later, never a crash.
    }
  };
  const instanceOf = (id: string) => open(`tteclair-lesson-${id}`);

  return {
    get(id) {
      published ??= readIndex();
      const entry = published[id];
      if (!entry) {
        return null;
      }
      const key = `${id}@${entry.version}`;
      if (!cache.has(key)) {
        let pack: LessonPack | null = null;
        try {
          const raw = instanceOf(id).getString(PACK_KEY);
          const r = raw ? LessonPackSchema.safeParse(JSON.parse(raw)) : null;
          pack =
            r?.success && r.data.id === id && r.data.version === entry.version
              ? r.data
              : null;
        } catch {
          pack = null;
        }
        cache.set(key, pack);
      }
      return cache.get(key) ?? null;
    },
    versionOf(id) {
      return readIndex()[id]?.version ?? null;
    },
    publish() {
      published = readIndex();
    },
    save(pack, bytes, now) {
      try {
        // The package first, the index last: a phone killed in between keeps
        // the old index entry, whose version no longer matches, so it is ignored.
        const instance = instanceOf(pack.id);
        instance.set(PACK_KEY, JSON.stringify(pack));
        instance.trim?.();
        cache.set(`${pack.id}@${pack.version}`, pack);
        writeIndex({
          ...readIndex(),
          [pack.id]: { version: pack.version, bytes, savedAt: now },
        });
      } catch {
        // Not kept: the next opening downloads it again.
      }
    },
    remove(id) {
      try {
        const instance = instanceOf(id);
        instance.remove(PACK_KEY);
        instance.trim?.();
      } catch {
        // ignore
      }
      const next = { ...readIndex() };
      delete next[id];
      writeIndex(next);
      published = next;
    },
    ids() {
      return Object.keys(readIndex());
    },
  };
}
