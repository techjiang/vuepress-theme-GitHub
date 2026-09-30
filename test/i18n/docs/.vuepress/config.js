/**
 * Fixture site for the tests: a project with one nested locale that also moves
 * its blog, which is the shape that used to generate the wrong pages.
 */
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from '../../../../src/node/index.js'

export default defineUserConfig({
  lang: 'en-US',
  title: 'Fixture',
  description: 'test fixture',
  bundler: viteBundler(),
  locales: {
    '/': { lang: 'en-US', title: 'Fixture' },
    '/zh/': { lang: 'zh-CN', title: 'Fixture ZH' },
  },
  theme: githubTheme({
    hostname: 'https://example.com',
    // No `themePlugins` override at all, deliberately: this is the configuration
    // a user gets when they install the package and write nothing. The fixture
    // used to disable the highlighter, which meant `@vuepress/plugin-copy-code`
    // never found its `pre` inside a `div[class*="language-"]` wrapper — so the
    // plugin rendered no button here and a *second*, duplicate button the theme
    // added went unnoticed by the whole browser suite. Leaving the defaults alone
    // is also what caught two highlighters registering for the same fence.
    navbar: [{ text: 'Blog', link: '/blog/' }],
    sidebar: { '/guide/': ['/guide/README.md', '/guide/long.md', '/guide/components.md'] },
    blog: { perPage: 2 },
    locales: {
      '/zh/': {
        navbar: [{ text: '博客', link: '/zh/blog/' }],
        sidebar: { '/zh/guide/': ['/zh/guide/README.md'] },
        blog: {
          postsPath: '/zh/blog/',
          tagsPath: '/zh/blog/tags/',
          archivesPath: '/zh/blog/archives/',
        },
        selectLanguageText: '语言',
        tocTitle: '本页目录',
      },
    },
  }),
})
