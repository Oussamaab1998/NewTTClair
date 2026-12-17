/**
 * The `config` table (docs/BACKEND_PLAN.md §1 "Minimum app version,
 * switches", §6.12): small switches every phone reads once per launch,
 * after its guest sign-in. Readable by any signed-in user under row-level
 * security (supabase/migrations/20261217200000_config.sql); written only by
 * the owner in Studio.
 *
 * The last copy read is kept on the phone, so a launch without network
 * still has the switches of the last good read. Nothing in the app depends
 * on a value yet: this is the spike's proof that a table can be read.
 */
import type { KeyValueStore } from '../storage/kv';

const CACHE_KEY = 'backend.config.v1';

export type RemoteConfig = Readonly<Record<string, unknown>>;

/** The part of supabase-js the read needs. */
export interface ConfigReader {
  from(table: 'config'): {
    select(columns: 'key,value'): PromiseLike<{
      data: readonly { key: unknown; value: unknown }[] | null;
      error: unknown;
    }>;
  };
}

/** The last copy read (empty when never read). */
export function cachedRemoteConfig(store: KeyValueStore): RemoteConfig {
  try {
    const raw = store.getString(CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as RemoteConfig;
    }
  } catch {
    // A damaged copy: as if never read.
  }
  return {};
}

/**
 * Reads the table and keeps it. Null when the read failed (offline, a
 * refused read): the kept copy stays. Never throws.
 */
export async function readRemoteConfig(
  reader: ConfigReader,
  store: KeyValueStore,
): Promise<RemoteConfig | null> {
  try {
    const { data, error } = await reader.from('config').select('key,value');
    if (error || !data) {
      return null;
    }
    const config: Record<string, unknown> = {};
    for (const row of data) {
      if (typeof row.key === 'string') {
        config[row.key] = row.value;
      }
    }
    store.set(CACHE_KEY, JSON.stringify(config));
    return config;
  } catch {
    return null;
  }
}
