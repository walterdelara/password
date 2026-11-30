import globals from 'globals';
export default [
  { ignores: ['dist/**', 'node_modules/**', 'public/**', 'coverage/**', 'playwright-report/**', 'test-results/**', 'js/vendor/**'] },
  { files: ['js/**/*.js'], languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.browser }, rules: { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-unreachable': 'error', 'no-constant-condition': ['error', {checkLoops: false}] } },
  { files: ['*.js', 'scripts/**/*.mjs', 'tests/**/*.js'], languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: globals.node }, rules: { 'no-undef': 'error', 'no-dupe-keys': 'error' } },
];
