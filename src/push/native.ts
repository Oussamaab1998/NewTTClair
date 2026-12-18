/**
 * The phone's push piece (Firebase Cloud Messaging through
 * `@react-native-firebase/messaging`, docs/PUSH_PLAN.md §4), behind a small
 * interface so the rest of the app and Jest never touch it directly.
 *
 * `nativePush()` is null when the native module is not in this build
 * (react-native.config.js keeps it out until the native stage; Jest; a build
 * without the Firebase files). Every call here may reject: callers catch.
 */
import {
  NativeModules,
  PermissionsAndroid,
  Platform,
  TurboModuleRegistry,
} from 'react-native';

export type PushPermission = 'granted' | 'denied' | 'undetermined';

export interface RemoteTap {
  data: unknown;
}

export interface NativePush {
  platform: 'ios' | 'android';
  permission(): Promise<PushPermission>;
  /** The system question (iOS alert, Android 13+ POST_NOTIFICATIONS). */
  requestPermission(): Promise<PushPermission>;
  token(): Promise<string | null>;
  onTokenRefresh(fn: (token: string) => void): () => void;
  /** The push that opened the app from closed, once. */
  initialTap(): Promise<RemoteTap | null>;
  /** A push tapped while the app was in the background. */
  onTap(fn: (tap: RemoteTap) => void): () => void;
}

/**
 * The few functions of `@react-native-firebase/messaging` (modular API, v27)
 * used here, typed by hand: the module is only `require`d at run time (and only
 * where the native module is built in), so the type check never reads it.
 */
interface MessagingInstance {
  readonly __brand?: 'messaging';
}
interface RemoteMessageLike {
  data?: Record<string, unknown>;
}
interface Messaging {
  AuthorizationStatus: {
    NOT_DETERMINED: number;
    DENIED: number;
    AUTHORIZED: number;
    PROVISIONAL: number;
    EPHEMERAL: number;
  };
  getMessaging(): MessagingInstance;
  hasPermission(m: MessagingInstance): Promise<number>;
  requestPermission(
    m: MessagingInstance,
    o?: { alert?: boolean; badge?: boolean; sound?: boolean },
  ): Promise<number>;
  getToken(m: MessagingInstance): Promise<string>;
  onTokenRefresh(m: MessagingInstance, fn: (token: string) => void): () => void;
  getInitialNotification(m: MessagingInstance): Promise<RemoteMessageLike | null>;
  onNotificationOpenedApp(
    m: MessagingInstance,
    fn: (r: RemoteMessageLike) => void,
  ): () => void;
}

let cached: NativePush | null | undefined;

/** True when the native Firebase module is linked into this build. */
function linked(): boolean {
  try {
    // The app module registers this TurboModule / native module when linked.
    return (
      NativeModules.RNFBAppModule != null ||
      TurboModuleRegistry.get('RNFBAppModule') != null
    );
  } catch {
    return false;
  }
}

function fromAuthorization(m: Messaging, status: number): PushPermission {
  const S = m.AuthorizationStatus;
  if (status === S.AUTHORIZED || status === S.PROVISIONAL || status === S.EPHEMERAL) {
    return 'granted';
  }
  return status === S.DENIED ? 'denied' : 'undetermined';
}

async function androidPermission(ask: boolean): Promise<PushPermission> {
  const level = typeof Platform.Version === 'number' ? Platform.Version : 0;
  if (level < 33) {
    return 'granted';
  }
  const perm = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
  if (!ask) {
    return (await PermissionsAndroid.check(perm)) ? 'granted' : 'undetermined';
  }
  const r = await PermissionsAndroid.request(perm);
  return r === PermissionsAndroid.RESULTS.GRANTED ? 'granted' : 'denied';
}

export function nativePush(): NativePush | null {
  if (cached !== undefined) {
    return cached;
  }
  cached = null;
  if (!linked()) {
    return cached;
  }
  try {
    const m = require('@react-native-firebase/messaging') as Messaging;
    const msg = m.getMessaging();
    const ios = Platform.OS === 'ios';
    cached = {
      platform: ios ? 'ios' : 'android',
      permission: async () =>
        ios ? fromAuthorization(m, await m.hasPermission(msg)) : androidPermission(false),
      requestPermission: async () =>
        ios
          ? fromAuthorization(
              m,
              await m.requestPermission(msg, { alert: true, badge: false, sound: true }),
            )
          : androidPermission(true),
      token: async () => {
        const t = await m.getToken(msg);
        return typeof t === 'string' && t.length > 0 ? t : null;
      },
      onTokenRefresh: fn => m.onTokenRefresh(msg, fn),
      initialTap: async () => {
        const r = await m.getInitialNotification(msg);
        return r ? { data: r.data ?? null } : null;
      },
      onTap: fn => m.onNotificationOpenedApp(msg, r => fn({ data: r.data ?? null })),
    };
  } catch {
    cached = null;
  }
  return cached;
}

/** Tests: forget the cached module. */
export function resetNativePushForTests(): void {
  cached = undefined;
}
