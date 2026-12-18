/**
 * Autolinking overrides.
 *
 * React Native Firebase (push notifications, docs/PUSH_PLAN.md) is installed
 * for its JavaScript but kept OUT of the native builds until its native stage
 * lands: on iOS it needs `use_frameworks! :linkage => :dynamic` for the whole
 * app (Firebase 13 comes through Swift Package Manager), on Android the
 * google-services files. Without these lines a `npm run pods` or an Android
 * build by anyone would pull it in half-configured. The app's JS finds no
 * native module and pushes stay off (src/push/native.ts).
 */
module.exports = {
  dependencies: {
    '@react-native-firebase/app': { platforms: { ios: null, android: null } },
    '@react-native-firebase/messaging': { platforms: { ios: null, android: null } },
  },
};
