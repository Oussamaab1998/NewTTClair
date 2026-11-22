/**
 * Night mode (« Cahier vivant » stage 8b, docs/REDESIGN_PLAN.md): which colour
 * set the app uses, decided once at launch. Every style is built when its file
 * loads (StyleSheet.create), so the set cannot change while the app runs: the
 * profile's « Mode nuit » switch saves his choice and restarts the app
 * (src/app/nightMode.ts).
 *
 * Owner, 2026-11-22: an option in the profile he changes whenever he wants;
 * it does not follow the phone's own dark setting. The debug launch argument
 * `-devNight on|off` overrides his choice (screenshots).
 */
import { Settings } from 'react-native';

/** His choice, kept with the app's settings: 'on' or 'off' (absent: off). */
export const NIGHT_KEY = 'theme.night.v1';

function launchArg(): unknown {
  try {
    return __DEV__ ? Settings.get('devNight') : undefined;
  } catch {
    return undefined; // no native Settings module (Jest)
  }
}

function saved(): string | undefined {
  try {
    // Required here, not imported: the theme loads before anything else and
    // must not fail where the app's store has no native side (Jest).
    const { appStore } =
      require('../storage/appStore') as typeof import('../storage/appStore');
    return appStore().getString(NIGHT_KEY);
  } catch {
    return undefined;
  }
}

function decide(): boolean {
  const asked = launchArg();
  if (asked === 'on' || asked === 'off') {
    return asked === 'on';
  }
  return saved() === 'on';
}

/** True: the night set. Read once, at launch. */
export const night = decide();
