import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from '../../lib/node/index.js'

export default defineUserConfig({
  lang: 'en-US',
  title: 'vuepress-theme-GitHub',
  description: 'A GitHub-style theme for VuePress 2',
  bundler: viteBundler(),
  theme: githubTheme({
    hostname: 'https://example.com',
    repo: 'https://github.com/example/vuepress-theme-github',
    docsDir: 'docs',
    docsBranch: 'main',
    logo: '/images/logo.svg',
    themePlugins: {
      prismjs: false,
      shiki: {
        themes: { light: 'github-light', dark: 'github-dark' },
      },
    },
    navbar: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Components', link: '/components/' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          children: ['/guide/README.md', '/guide/getting-started.md', '/guide/configuration.md'],
        },
      ],
      '/components/': [
        {
          text: 'Components',
          children: ['/components/README.md'],
        },
      ],
    },
  }),
})
