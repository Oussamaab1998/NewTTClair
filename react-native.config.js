/**
 * Autolinking overrides.
 *
 * React Native Firebase (push notifications, docs/PUSH_PLAN.md) is linked on
 * iOS (the Podfile builds with dynamic frameworks, as it needs) and kept OUT
 * of the Android build until its Android stage lands (the google-services
 * plugin and file). The app's JS finds no native module there and pushes stay
 * off (src/push/native.ts).
 */
module.exports = {
  dependencies: {
    '@react-native-firebase/app': { platforms: { android: null } },
    '@react-native-firebase/messaging': { platforms: { android: null } },
  },
};
