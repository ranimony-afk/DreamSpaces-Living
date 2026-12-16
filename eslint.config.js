import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactX from 'eslint-plugin-react-x';

const sourceFiles = ['src/**/*.{js,jsx}'];

export default [
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  { ...reactX.configs.recommended, files: sourceFiles },
  { ...reactHooks.configs.flat.recommended, files: sourceFiles },
  {
    files: ['**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['api/**/*.js', 'server/**/*.js'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
];
