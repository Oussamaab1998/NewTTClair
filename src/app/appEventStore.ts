/** The app's persistent event log (own MMKV instance), created on first use. */
import { appStore } from '../storage/appStore';
import { createKvEventStore, type EventStore } from '../telemetry/eventStore';

let store: EventStore | null = null;

export function appEventStore(): EventStore {
  if (!store) {
    store = createKvEventStore(appStore('tteclair-events'));
  }
  return store;
}

let lifeStore: EventStore | null = null;

/**
 * The app's own events (open, background, screens, errors; src/app/
 * appEvents.ts) in their own MMKV instance: the lesson's readers (the home's
 * activity, done parts, the planner) never see them, and they do not use
 * the lesson events' room. The uploader sends both stores.
 */
export function appLifeEventStore(): EventStore {
  if (!lifeStore) {
    lifeStore = createKvEventStore(appStore('tteclair-app-events'));
  }
  return lifeStore;
}
