/**
 * This phone's key, kept outside the app's data so a reinstall gives the
 * same key (docs/BACKEND_PLAN.md §4, §6.12). A Turbo Native Module of our
 * own (app codegen `TteclairSpecs`), no third-party library:
 * - iOS `ios/NewTTClair/PhoneKey/RCTPhoneKey.mm`: a random id kept in the
 *   Keychain (`AfterFirstUnlockThisDeviceOnly`: never synced to another
 *   device, never restored onto another phone), which iOS keeps when the app
 *   is deleted;
 * - Android `android/app/src/main/java/com/newttclair/phonekey/`:
 *   `Settings.Secure.ANDROID_ID` (one per app signing key and phone; the same
 *   after a reinstall or « Effacer les données », new after a factory reset).
 * The raw id never leaves the native side: it returns only
 * sha256(salt + ':' + id) in lowercase hex. Null where the app was built
 * without it or the id cannot be read (src/account/phoneKey.ts falls back).
 */
import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  /** sha256(salt + ':' + this phone's id), 64 lowercase hex, or null. */
  hashedId(salt: string): string | null;
}

export default TurboModuleRegistry.get<Spec>('PhoneKey');
