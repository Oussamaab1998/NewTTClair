// Global test setup (runs after the test framework is installed).
// Our own stand-in: the package's mock throws under the RN preset (see the file).
jest.mock('react-native-reanimated', () => require('./jest.reanimatedMock'));
// Gesture Handler uses Reanimated whenever it can load it; with the old mock it
// never could, and its gestures are tested on that plain path. Keep it there.
jest.mock(
  'react-native-gesture-handler/src/handlers/gestures/reanimatedWrapper',
  () => ({
    ...jest.requireActual(
      'react-native-gesture-handler/src/handlers/gestures/reanimatedWrapper',
    ),
    Reanimated: undefined,
  }),
);
jest.mock(
  'react-native-gesture-handler/lib/module/handlers/gestures/reanimatedWrapper',
  () => ({
    ...jest.requireActual(
      'react-native-gesture-handler/lib/module/handlers/gestures/reanimatedWrapper',
    ),
    Reanimated: undefined,
  }),
);
jest.mock('react-native-worklets', () =>
  require('react-native-worklets/lib/module/mock'),
);
jest.mock('react-native-webview', () => {
  const { View } = require('react-native');
  return { __esModule: true, default: View, WebView: View };
});
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);
// react-native-mmkv loads Nitro (native) on import: an in-memory stand-in.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const data = new Map<string, string>();
    return {
      getString: (k: string) => data.get(k),
      set: (k: string, v: string) => data.set(k, v),
      remove: (k: string) => data.delete(k),
    };
  },
}));
// Each lesson mount gets a fresh, empty event store: one test's events never
// become another test's history (tests that need history inject a store).
jest.mock('./src/app/appEventStore', () => ({
  appEventStore: () =>
    require('./src/telemetry/eventStore').createKvEventStore(
      require('./src/storage/kv').memoryStore(),
    ),
}));
// No test ever talks to Supabase: the app's backend has no client in Jest
// (src/backend/index.ts then does nothing). Backend logic is tested on fakes.
jest.mock('./src/backend/client', () => ({
  makeSupabaseClient: () => {
    throw new Error('no Supabase client in Jest');
  },
}));
