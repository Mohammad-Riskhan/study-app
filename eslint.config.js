const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

/** Enforces the layer table in docs/architecture.md, section 3. */
function layer(folders, forbidden) {
  return {
    files: folders.map((folder) => `src/${folder}/**/*.{ts,tsx}`),
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: forbidden }] },
  };
}

const DATA = { group: ['@/db/*', '@/repositories/*', 'expo-sqlite'], message: 'Use a hook.' };
const PLATFORM = {
  group: ['@/platform/*', '@/use-cases/*', 'expo-notifications', 'expo-file-system', 'expo-sharing', 'expo-document-picker'],
  message: 'Use a hook.',
};
const UI = {
  group: ['react', 'react-native', 'expo-router', '@/app/*', '@/components/*', '@/hooks/*'],
  message: 'This layer must not depend on the UI.',
};

module.exports = defineConfig([
  globalIgnores(['dist/*', 'coverage/*', '.expo/*']),
  expoConfig,
  layer(['app', 'components'], [DATA, PLATFORM]),
  layer(['hooks'], [{ group: ['@/app/*', '@/components/*'], message: 'Hooks must not use UI.' }]),
  layer(['repositories', 'db'], [UI]),
  layer(['services', 'types'], [UI, DATA]),
  {
    // The root layout opens the database for the whole app.
    files: ['src/app/_layout.tsx'],
    rules: { 'no-restricted-imports': 'off' },
  },
]);
