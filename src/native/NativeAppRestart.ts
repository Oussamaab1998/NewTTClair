/**
 * Restarts the app's JavaScript (a Turbo Native Module, app codegen
 * `TteclairSpecs`): the « Mode nuit » switch of the profile (docs/
 * REDESIGN_PLAN.md stage 8b, owner 2026-11-22) needs it, because every style
 * is built when its file loads, so new colours need a fresh start. iOS
 * `ios/NewTTClair/AppRestart/RCTAppRestart.mm` (React Native's reload
 * command); Android `android/app/src/main/java/com/newttclair/apprestart/`
 * (`ReactHost.reload`). Null where the app was built without it.
 */
import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  /** Reload the JavaScript now; the saved state stays (MMKV). */
  restart(reason: string): void;
}

export default TurboModuleRegistry.get<Spec>('AppRestart');
