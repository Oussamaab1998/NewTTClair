const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

// Release bundles never contain the LLM key (docs/DECISIONS.md D21).
const { resolveKeyModule } = require('./tools/metro/keyResolver');
// Release bundles leave out the downloaded lessons (docs/BACKEND_PLAN.md §6.11).
const { dropDownloadedLessons } = require('./tools/metro/lessonResolver');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: { resolveRequest: dropDownloadedLessons(resolveKeyModule) },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
