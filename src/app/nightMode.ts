/**
 * The profile's « Mode nuit » switch (owner, 2026-11-22: an option he changes
 * whenever he wants). The colours are chosen at launch (src/theme/night.ts),
 * so a change is saved, then the app restarts at once to load them. A build
 * without the restart module keeps the choice for the next launch.
 */
import NativeAppRestart from '../native/NativeAppRestart';
import type { KeyValueStore } from '../storage/kv';
import { NIGHT_KEY } from '../theme/night';
import { noteAppEvent, noteClosing } from './appEventsLive';

export function saveNightChoice(store: KeyValueStore, on: boolean): void {
  store.set(NIGHT_KEY, on ? 'on' : 'off');
  // Decision data; the restart that follows is not an unclean exit.
  noteAppEvent({ t: 'setting', name: 'night', choice: on ? 'on' : 'off' });
  noteClosing();
}

/** True: the app is restarting now; false: the choice applies at the next launch. */
export function restartForColours(
  restart: ((reason: string) => void) | null = NativeAppRestart
    ? (reason: string) => NativeAppRestart?.restart(reason)
    : null,
): boolean {
  if (!restart) {
    return false;
  }
  restart('night-mode');
  return true;
}
