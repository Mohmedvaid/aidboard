import js from '@eslint/js';
import nextPlugin from '@next/eslint-plugin-next';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const ARBITRARY_VALUE_MESSAGE =
  'No arbitrary Tailwind values. Name the value in @theme (src/app/globals.css) and use the generated utility.';

/**
 * Clearing Tailwind's scales already stops `p-4` from compiling, but `p-[13px]`
 * and `bg-[#2F3AAE]` would still slip through with no CSS error to show for it.
 * A bracketed value in a className is a design value nobody has named yet.
 */
const noArbitraryValues = [
  {
    selector: 'JSXAttribute[name.name="className"] Literal[value=/\\[[^\\]]*\\]/]',
    message: ARBITRARY_VALUE_MESSAGE,
  },
  {
    selector: 'JSXAttribute[name.name="className"] TemplateElement[value.raw=/\\[[^\\]]*\\]/]',
    message: ARBITRARY_VALUE_MESSAGE,
  },
];

const AMBIENT_CLOCK_MESSAGE =
  'No ambient clock here. Take the current date as a parameter; it is read once in src/app.';

/**
 * The current date enters the application exactly once, at the route boundary,
 * and is passed down as a value. Anything that reads the clock for itself is
 * untestable at its own boundaries and rots the seed data along with it.
 */
const noAmbientClock = [
  {
    selector: 'NewExpression[callee.name="Date"][arguments.length=0]',
    message: AMBIENT_CLOCK_MESSAGE,
  },
  {
    selector: 'CallExpression[callee.object.name="Date"][callee.property.name="now"]',
    message: AMBIENT_CLOCK_MESSAGE,
  },
];

export default tseslint.config(
  {
    ignores: ['.next/**', 'coverage/**', 'node_modules/**', 'next-env.d.ts'],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
      react,
      'react-hooks': reactHooks,
      // Accessibility is treated as correctness here, so its rules run at the
      // same severity as type errors rather than as advisory warnings.
      'jsx-a11y': jsxA11y,
    },
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: 'detect' } },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      ...react.configs.flat.recommended.rules,
      ...react.configs.flat['jsx-runtime'].rules,
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.strict.rules,

      // `any` is a hole in the domain model, not a shortcut. An escape hatch
      // has to be a named type so the next reader can see what was assumed.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-ignore': true, 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
      ],
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'react/jsx-no-bind': 'off',
      'react/prop-types': 'off',
    },
  },

  /* -------------------------------------------------------------------------
     no-restricted-syntax is set once per file scope on purpose. Flat config
     replaces a rule's options wholesale rather than merging them, so a second
     block naming the same rule would silently disable the first.
     ------------------------------------------------------------------------- */
  {
    files: ['src/app/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', ...noArbitraryValues] },
  },

  {
    files: ['src/components/**/*.tsx'],
    rules: {
      'no-restricted-syntax': ['error', ...noArbitraryValues, ...noAmbientClock],
    },
  },

  {
    files: ['src/components/**/*.ts', 'src/domain/**/*.ts', 'src/data/**/*.ts', 'src/lib/**/*.ts'],
    rules: { 'no-restricted-syntax': ['error', ...noAmbientClock] },
  },

  /* -------------------------------------------------------------------------
     One-directional layer boundaries: app → components → domain → data.

     `lib` is open to everyone because it holds generic formatters with no
     product knowledge. Everything else points one way. A rule reaching back
     up the stack is a design error, so it is reported as an error.
     ------------------------------------------------------------------------- */
  {
    files: ['src/components/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '../app/*', './app/*'],
              message:
                'components must not import from app. Data flows down: app → components → domain → data.',
            },
            {
              // Copy is a downward dependency and is imported directly; seed
              // records are not. Applications enter at the route boundary and
              // arrive as props, so a component can never be written against
              // one particular student's data.
              group: ['@/data/applications'],
              message:
                'components must not import seed records. They enter through app and arrive as props.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['src/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/app', '@/app/*', '@/components', '@/components/*', '@/data', '@/data/*'],
              message:
                'domain is pure: data in, data out. It may not import app, components, or data.',
            },
            {
              group: ['react', 'react-dom', 'next', 'next/*'],
              message:
                'domain is pure: no React, no DOM, no framework. It may not import react or next.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['src/data/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/app',
                '@/app/*',
                '@/components',
                '@/components/*',
                '@/lib',
                '@/lib/*',
                // Every domain module except types.ts. Seed data is allowed
                // to be typed by the domain; it may not run the domain's logic.
                '@/domain/**',
                '!@/domain/types',
              ],
              message: 'data may import types from @/domain/types and nothing else.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['src/lib/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@/app',
                '@/app/*',
                '@/components',
                '@/components/*',
                '@/domain',
                '@/domain/*',
                '@/data',
                '@/data/*',
              ],
              message:
                'lib holds generic formatters with no product knowledge. It may not import from any other layer.',
            },
          ],
        },
      ],
    },
  },

  {
    files: ['**/*.test.{ts,tsx}', 'vitest.setup.ts'],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      // Tests are the one place a fixed clock is constructed on purpose.
      'no-restricted-syntax': 'off',
      'no-restricted-imports': 'off',
    },
  },
);
