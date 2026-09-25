# 配置参考

所有选项都可以在顶层设置，并按 locale 覆盖。

## 站点选项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `hostname` | `string` | `null` | 站点域名。启用 SEO、sitemap 与 RSS |
| `logo` | `string` | `null` | 导航栏 logo |
| `logoDark` | `string` | `null` | 深色模式下的 logo |
| `repo` | `string` | `null` | 仓库地址，用于仓库按钮与编辑链接 |
| `docsDir` | `string` | `docs` | 仓库内文档所在目录 |
| `docsBranch` | `string` | `main` | 文档所在分支 |
| `locales` | `object` | `{}` | 按 locale 的覆盖 |
| `themePlugins` | `object` | `{}` | 开关或配置内置插件 |

## 布局选项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `navbar` | `array` | `[]` | 导航链接，支持一层 `children` |
| `sidebar` | `array \| object` | `false` | 侧边栏数组，或以路径前缀为键的映射 |
| `sidebarExtra` | `array` | `[]` | 追加在解析结果之后的侧边栏项 |
| `sidebarDepth` | `number` | `2` | 页内目录深度（`2`–`6`） |
| `notFound` | `string[]` | 内置 | 404 页面显示的文字 |
| `backToTop` | `boolean` | `true` | 显示返回顶部按钮 |
| `toggleColorMode` | `boolean` | `true` | 显示配色切换按钮 |
| `footer` | `object` | `null` | 站点页脚：`{ message, copyright }` |
| `author` | `object` | `null` | 作者信息，见下方「作者选项」 |
| `search` | `boolean \| object` | `true` | 本地搜索，见[搜索](/guide/search.md) |
| `blog` | `object \| false` | 见[博客](/guide/blog.md) | 博客选项，`false` 关闭 |
| `numbered` | `boolean` | `true` | 是否给页内目录的嵌套标题编号 |

## 文案选项

完整清单见[多语言](/guide/i18n.md)，这里只列常用的：

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `selectLanguageText` | `string` | `Languages` | 语言下拉的文案 |
| `tocTitle` | `string` | `On this page` | 页内目录上方的标题 |
| `skipToContent` | `string` | `Skip to content` | skip link 文案 |
| `toggleSidebar` | `string` | `Toggle sidebar` | 导航开关与移动端抽屉的文案 |
| `sidebarLabel` | `string` | 站点标题 + `navigation` | 侧边栏 landmark 的可访问名称 |
| `backToTop` | `string` | `Back to top` | 返回顶部按钮文案 |
| `siteNavLabel` | `string` | `Site navigation` | 导航栏 landmark 的可访问名称 |
| `pageNavLabel` | `string` | `Page navigation` | 上一页/下一页 landmark 的可访问名称 |
| `openRepoLabel` | `string` | `Open {host} repository` | 仓库链接的可访问名称 |
| `authorLabel` | `string` | `Author` | 页脚里作者名称前面的标签 |
| `blog.*` | `object` | 见[博客](/guide/blog.md) | 博客各处的标题与文案 |

## 作者选项

`author` 声明一次，全站页脚与首页即可复用；页脚永远用它生成作者区块，不需要逐页写组件。

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | — | 作者名称，必填 |
| `avatar` | `string` | `''` | 头像 URL，缺省时退化为名称首字 |
| `description` | `string` | `''` | 一句话简介 |
| `links` | `array` | `[]` | 联系方式，元素为 `{ name, link, icon? }` |

`links[].link` 是绝对 URL 时渲染成外链；**其它值只作为文本展示**，所以 QQ 群号这类
不是网址的条目不会变成死链。`links[].icon` 是可选的短标签。

```js
theme: githubTheme({
  authorLabel: '作者',
  author: {
    name: '科技酱',
    avatar: 'https://avatars.githubusercontent.com/u/306192419?v=4',
    description: 'vuepress-theme-GitHub 的作者。',
    links: [
      { name: '作者网站', link: 'https://docs.asoe.cn' },
      { name: 'GitHub', link: 'https://github.com/techjiang/' },
      { name: '哔哩哔哩', link: 'https://space.bilibili.com/1768832152' },
      { name: 'QQ 群', link: '291974598' },
    ],
  },
})
```

单个页面想要独立排版时，直接用 [`WAuthor`](/components/content.md) 组件。

## 页脚选项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `editLink` | `boolean` | `true` | 显示编辑链接 |
| `editLinkText` | `string` | `Edit this page` | 编辑链接文案 |
| `editLinkPattern` | `string` | `null` | 自定义 href 模板 |
| `lastUpdated` | `boolean` | `true` | 显示更新时间 |
| `contributors` | `boolean` | `true` | 显示贡献者头像 |

## 页内目录

右侧的目录由页面**实际渲染出来的**标题生成，所以它不会列出不存在的章节。

- `sidebarDepth` 决定深度（`2`–`6`）。它总是从 `h2` 开始，因为 `h1` 是页面标题。
- 更深的标题会嵌套成树，折叠时仍保留在 DOM 中，所以每个条目都保留自己的锚点。
- `numbered: true`（默认）会给嵌套标题加上大纲编号，GitHub 风格：`1.1`、`1.2`、`2.1`。
  已经以数字开头的标题不动，页面第一个标题也不动 —— 与 GitHub 的行为一致。
- 页面 frontmatter 里写 `toc: false` 可隐藏本页的目录。

## 导航栏

条目要么是链接，要么是分组。分组会展开成下拉。

```js
navbar: [
  { text: '指南', link: '/guide/' },
  {
    text: '组件',
    children: [
      { text: '总览', link: '/components/' },
      { text: '容器', link: '/components/containers.md' },
    ],
  },
]
```

## 侧边栏

数组应用于所有页面。对象把路径前缀映射到各自的数组，最长匹配前缀生效。

```js
sidebar: {
  '/guide/': [
    { text: '介绍', children: ['/guide/README.md', '/guide/getting-started.md'] },
    { text: '参考', children: ['/guide/configuration.md'] },
  ],
}
```

侧边栏条目可以是纯字符串，也可以是带 `text`、`link`、`children` 的对象。分组可折叠，
当前页所在的分组会自动展开。

## Frontmatter

上面每个选项都可以按页面覆盖。

```yaml
---
title: 自定义标题
sidebar: false
toc: false
pageNav: false
meta: false
editLink: false
lastUpdated: false
---
```

| 键 | 默认值 | 说明 |
| --- | --- | --- |
| `home` | `false` | 渲染首页布局 |
| `blogView` | `page` | 博客视图：`blog`、`tag`、`tags`、`archives` 之一 |
| `sidebar` | 主题配置 | 本页的侧边栏配置，`false` 隐藏 |
| `toc` | `true` | 显示页内目录 |
| `pageNav` | `true` | 显示上一页/下一页 |
| `meta` | `true` | 显示页脚 |
| `title` | 取自 markdown | 页面标题 |
| `description` | `null` | 标题下方的副标题 |

## 插件

`themePlugins` 用来开关内置行为插件，或透传选项。把某个键设为 `false` 即关闭。

| 键 | 默认值 | 插件 |
| --- | --- | --- |
| `activeHeaderLinks` | 启用 | `@vuepress/plugin-active-header-links` |
| `autoFrontmatter` | 启用 | `@vuepress/plugin-auto-frontmatter` |
| `backToTop` | 启用 | `@vuepress/plugin-back-to-top` |
| `catalog` | 启用 | `@vuepress/plugin-catalog`，已排除 posts 目录 |
| `copyCode` | 启用 | `@vuepress/plugin-copy-code` |
| `feed` | 有 hostname 时 | `@vuepress/plugin-feed` |
| `git` | 启用 | `@vuepress/plugin-git` |
| `linksCheck` | 启用 | `@vuepress/plugin-links-check` |
| `mediumZoom` | 启用 | `@vuepress/plugin-medium-zoom` |
| `nprogress` | 启用 | `@vuepress/plugin-nprogress` |
| `prismjs` | 启用 | `@vuepress/plugin-prismjs` |
| `seo` | 有 hostname 时 | `@vuepress/plugin-seo` |
| `shiki` | 启用 | `@vuepress/plugin-shiki` |
| `sitemap` | 有 hostname 时 | `@vuepress/plugin-sitemap` |

```js
themePlugins: {
  shiki: { themes: { light: 'github-light', dark: 'github-dark' } },
  mediumZoom: false,
}
```

## 多语言

```js
theme: githubTheme({
  navbar: [{ text: 'Guide', link: '/guide/' }],
  locales: {
    '/zh/': {
      navbar: [{ text: '指南', link: '/zh/guide/' }],
      sidebar: { '/zh/guide/': ['/zh/guide/README.md'] },
    },
  },
})
```

站点级 `locales`（title、description、lang）留在 VuePress 配置里；主题只读自己的
theme options。
