import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from '../../lib/node/index.js'

export default defineUserConfig({
  lang: 'zh-CN',
  title: 'vuepress-theme-GitHub',
  description: '一个仿 GitHub 风格的 VuePress 2 主题',
  bundler: viteBundler(),
  head: [
    ['meta', { name: 'theme-color', content: '#0969da' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/images/logo-favicon.png' }],
  ],
  theme: githubTheme({
    hostname: 'https://vuepress-theme-github.pages.dev',
    repo: 'https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub',
    docsDir: 'docs',
    docsBranch: 'main',
    logo: '/images/logo.png',

    themePlugins: {
      prismjs: false,
      shiki: {
        themes: { light: 'github-light', dark: 'github-dark' },
      },
    },

    navbar: [
      { text: '指南', link: '/guide/' },
      { text: '阅读体验', link: '/guide/reading.md' },
      {
        text: '组件',
        children: [
          { text: '总览', link: '/components/' },
          { text: '内容组件', link: '/components/content.md' },
          { text: '容器组件', link: '/components/containers.md' },
        ],
      },
      { text: '博客', link: '/blog/' },
      { text: '关于', link: '/about/' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: '介绍',
          children: ['/guide/README.md', '/guide/getting-started.md'],
        },
        {
          text: '参考',
          children: [
            '/guide/usage.md',
            '/guide/configuration.md',
            '/guide/blog.md',
            '/guide/search.md',
            '/guide/reading.md',
            '/guide/i18n.md',
            '/guide/deployment.md',
          ],
        },
        {
          text: '参与开发',
          children: ['/guide/development.md', '/guide/testing.md', '/guide/releasing.md'],
        },
      ],
      '/about/': [
        {
          text: '关于',
          children: ['/about/README.md'],
        },
      ],
      '/components/': [
        {
          text: '组件',
          children: [
            '/components/README.md',
            '/components/content.md',
            '/components/containers.md',
          ],
        },
      ],
    },

    // 站点外壳的全部文案都走中文，与文档语言保持一致。
    selectLanguageName: '简体中文',
    selectLanguageText: '语言',
    selectLanguageAriaLabel: '选择语言',
    editLinkText: '在 GitHub 上编辑此页',
    lastUpdatedText: '最后更新',
    contributorsText: '贡献者',
    notFound: ['这里什么都没有。', '你是怎么走到这儿的？'],
    backToTop: '返回顶部',
    search: '搜索',
    searchPlaceholder: '搜索文档',
    searchEmpty: '没有找到结果',
    toggleColorMode: '切换配色',
    toggleSidebar: '切换导航',
    sidebarLabel: '文档导航',
    tocTitle: '本页目录',
    skipToContent: '跳到正文',
    paginationLabel: '翻页',
    breadcrumbLabel: '面包屑',
    codeBlockLabel: '复制代码',
    codeBlockCopied: '已复制',
    headingAnchorCopied: '链接已复制',
    noDatedPosts: '还没有带日期的文章。',
    archiveMonths: [
      '一月',
      '二月',
      '三月',
      '四月',
      '五月',
      '六月',
      '七月',
      '八月',
      '九月',
      '十月',
      '十一月',
      '十二月',
    ],
    pageNavPrev: '上一页',
    pageNavNext: '下一页',
    siteNavLabel: '站点导航',
    pageNavLabel: '翻页导航',
    openRepoLabel: '在 {host} 上查看仓库',
    authorLabel: '作者',

    relatedPosts: {
      title: '相关文章',
      limit: 3,
      tagWeight: 2,
    },

    // 作者信息：页脚（全站）与首页共用这一份。`link` 不是绝对 URL 的条目
    // 会渲染成纯文本，QQ 群号因此不会变成点不动的死链。
    author: {
      name: '科技酱',
      avatar: 'https://avatars.githubusercontent.com/u/306192419?v=4',
      description: 'vuepress-theme-GitHub 的作者，折腾文档站与前端工具链。',
      links: [
        { name: '作者网站', link: 'https://docs.asoe.cn' },
        { name: 'GitHub', link: 'https://github.com/techjiang/' },
        { name: '哔哩哔哩', link: 'https://space.bilibili.com/1768832152' },
        { name: '玲珑', link: 'https://forums.asoe.cn/' },
        { name: 'QQ 群', link: '291974598' },
        { name: 'QQ 群②', link: '474819022' },
      ],
    },

    blog: {
      postsDir: 'posts',
      postsPath: '/blog/',
      tagsPath: '/blog/tags/',
      archivesPath: '/blog/archives/',
      perPage: 4,
      title: '博客',
      intro: '关于这个主题的一些笔记。',
      posts: '文章',
      tags: '标签',
      archives: '归档',
      allTags: '全部标签',
      taggedWith: '标签',
      noPosts: '还没有文章。',
      readMore: '阅读全文',
      publishedAt: '发布于',
      backToBlog: '返回博客',
      prevPage: '更新的文章',
      nextPage: '更早的文章',
      readingTime: '预计阅读 :minutes 分钟',
      words: ':words 字',
      sticky: '置顶',
      toc: '本页目录',
    },

    footer: {
      message: '基于 MIT 许可证发布。',
      copyright: 'Copyright © 2026 vuepress-theme-GitHub',
    },
  }),
})
