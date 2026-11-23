module.exports = {
  preset: '@react-native/jest-preset',
  setupFiles: ['./node_modules/react-native-gesture-handler/jestSetup.js'],
  setupFilesAfterEnv: ['./jest.setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native[^/]*|@react-native(-community)?|@testing-library)/)',
  ],
  // Tests never load the real LLM key (src/config/llmLocal.generated.ts is gitignored).
  moduleNameMapper: {
    'llmLocal\\.generated$': '<rootDir>/src/config/llmLocal.stub.ts',
  },
  // Worktrees under .claude/ are other checkouts: their own run tests them
  // (inside one, <rootDir> is the worktree, so its tests still run).
  testPathIgnorePatterns: [
    '/node_modules/',
    '/ios/',
    '/android/',
    '/vendor/',
    '<rootDir>/.claude/',
  ],
};
