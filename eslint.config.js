import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import globals from 'globals'

/**
 * Flat ESLint config for the theme.
 *
 * `@vuepress/client` injects a handful of globals (`__GITHUB_BLOG__`, …) into
 * the client bundle at build time, so they are declared here instead of being
 * reported as undefined.
 */
export default [
  {
    ignores: [
      'lib/**',
      'node_modules/**',
      // VuePress build output, for the docs site and for `test/` fixtures.
      '**/.vuepress/.cache/**',
      '**/.vuepress/.temp/**',
      '**/.vuepress/dist/**',
    ],
  },
  js.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.node,
        ...globals.browser,
        __GITHUB_BLOG__: 'readonly',
      },
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
      'vue/html-self-closing': [
        'error',
        { html: { void: 'always', normal: 'always', component: 'always' } },
      ],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      // The remaining `v-html` uses render author-owned content only: heading
      // titles produced by the markdown renderer, and icon/feature strings from
      // the site's own frontmatter. Keeping them as warnings documents the trust
      // boundary without failing the build on content the author controls.
      'vue/no-v-html': 'warn',
    },
  },
  {
    // `scripts/test-build.mjs` uses `execFileSync` to drive the real CLI.
    files: ['scripts/**'],
    languageOptions: { globals: { ...globals.node } },
  },
]
