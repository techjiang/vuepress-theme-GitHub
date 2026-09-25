import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from '../../lib/node/index.js'

export default defineUserConfig({
  lang: 'en-US',
  title: 'vuepress-theme-GitHub',
  description: 'A GitHub-style theme for VuePress 2',
  bundler: viteBundler(),
  head: [['meta', { name: 'theme-color', content: '#0969da' }]],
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
      {
        text: 'Components',
        children: [
          { text: 'Overview', link: '/components/' },
          { text: 'Content', link: '/components/content.md' },
          { text: 'Containers', link: '/components/containers.md' },
        ],
      },
      { text: 'Blog', link: '/blog/' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Introduction',
          children: ['/guide/README.md', '/guide/getting-started.md'],
        },
        {
          text: 'Reference',
          children: [
            '/guide/usage.md',
            '/guide/configuration.md',
            '/guide/blog.md',
            '/guide/search.md',
            '/guide/i18n.md',
            '/guide/deployment.md',
          ],
        },
        {
          text: 'Contributing',
          children: ['/guide/development.md', '/guide/testing.md'],
        },
      ],
      '/components/': [
        {
          text: 'Components',
          children: [
            '/components/README.md',
            '/components/content.md',
            '/components/containers.md',
          ],
        },
      ],
    },

    blog: {
      postsDir: 'posts',
      postsPath: '/blog/',
      tagsPath: '/blog/tags/',
      archivesPath: '/blog/archives/',
      perPage: 4,
      title: 'Blog',
      intro: 'Notes on building this theme.',
    },

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 vuepress-theme-GitHub',
    },
  }),
})
