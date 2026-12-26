// @ts-check

import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import unicorn from 'eslint-plugin-unicorn';

export default defineConfig({
  files: ['src/**/*.ts'],
  extends: [
    js.configs.recommended,
    tseslint.configs.strictTypeChecked,
    unicorn.configs.all,
  ],
  languageOptions: {
    parserOptions: {
      project: ['./tsconfig.json'],
    },
  },
  rules: {
    'unicorn/consistent-arrow-return-style': 'off',
    'unicorn/no-global-object-property-assignment': 'off',
    'unicorn/no-nested-ternary': 'off',
    'unicorn/no-top-level-side-effects': 'off',
    'unicorn/no-unreadable-new-expression': 'off',
  },
});
