// @ts-check
// Lint du projet : JavaScript, TypeScript et composants Astro.
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import globals from 'globals';

export default defineConfig(
  { ignores: ['api/', 'dist/', '.astro/', 'node_modules/', 'playwright-report/', 'test-results/'] },
  {
    files: ['**/*.{js,mjs,ts,astro}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      // on garde les ternaires et les && courts comme instructions : c'est le style du moteur
      '@typescript-eslint/no-unused-expressions': ['error', { allowTernary: true, allowShortCircuit: true }],
      // une variable inutilisée est une erreur, sauf si son nom commence par _
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
    },
  },
  ...astro.configs.recommended,
  {
    files: ['*.config.{js,ts,mjs}', 'tests/**'],
    languageOptions: { globals: { ...globals.node } },
  },
);
