const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  // Lets ESLint understand imports that start with "@/". See jsconfig.json.
  { settings: { 'import/resolver': { typescript: { project: './jsconfig.json' } } } },
  // ESLint cannot read AndroidImportance from the types of expo-notifications.
  { files: ['src/lib/reminders.js'], rules: { 'import/namespace': 'off' } },
  { ignores: ['dist/*', 'supabase/*'] },
]);
