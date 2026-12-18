/**
 * Autolinking overrides: none today.
 *
 * React Native Firebase (push notifications, docs/PUSH_PLAN.md) is linked on
 * both platforms. iOS builds with dynamic frameworks (the Podfile), as it
 * needs. Firebase starts only when its file is in the app
 * (GoogleService-Info.plist, google-services.json; docs/PUSH_SETUP_OWNER.md):
 * without it the app runs as before and pushes stay off (src/push/native.ts).
 */
module.exports = {
  dependencies: {},
};
