# 博客

博客不需要你写任何页面文件，一切都从文章本身生成。

## 文章

把 markdown 文件放在 `posts/` 下。目录名可配置。

```yaml
---
title: 你好，VuePress
date: 2026-01-12
tags:
  - vuepress
  - release
excerpt: 这个主题为什么存在。
cover: /images/hello.png
sticky: true
---
```

`date` 可以省略：省略时主题回退到文件的 git 创建时间，所以文章永远不会从归档里消失。

| Frontmatter | 类型 | 说明 |
| --- | --- | --- |
| `title` | `string` | 文章标题 |
| `date` | `string \| Date` | 发布日期，用于排序 |
| `tags` | `string \| string[]` | 标签，每个标签会得到一个页面 |
| `excerpt` | `string` | 列表中展示的摘要 |
| `cover` | `string` | 列表卡片封面图；相对路径按站点 base 解析（`image` 亦可） |
| `sticky` | `boolean \| number` | 置顶，数字表示顺序；列表里会显示置顶徽标 |
| `blog` | `false` | 把该文件排除在博客之外 |

每篇文章还会在日期旁显示预估阅读时间。估算在构建期完成（200 词/分钟，CJK 按字计），
并通过 `blog.readingTime` 本地化：

```js
blog: {
  // `:minutes` 会被替换为数字；默认是 `:minutes min read`。
  readingTime: '预计阅读 :minutes 分钟',
}
```

## 置顶与封面

`sticky` 会把文章排到列表最前，同时在卡片上显示一个置顶徽标（`blog.sticky` 文案）——
否则读者只看到"有一篇不在时间序上"却不知道为什么。数字越大越靠前。

`cover` 会在卡片上渲染一张 2:1 裁切的封面图，`loading="lazy"`、`decoding="async"`，
不阻塞列表渲染。相对路径会经过 `withBase` 解析，所以部署在子路径下也能正确取图。封面是
**装饰性**的（空 `alt`、不是链接），标题才是链接 —— 每张卡片因此只有一个可聚焦的入口。
紧凑列表（归档、相关文章）不渲染封面。

## 文章之间怎么走

一篇文章读完后有两条去路：

- **上一篇 / 下一篇**：按**列表顺序**（置顶优先、其余时间倒序）走，且严格限制在当前
  语言内。文章没有侧边栏，所以它不使用侧边栏顺序；**文档页仍按侧边栏顺序翻页**，两套
  规则互不干扰。
- **相关文章**：见[相关文章](#相关文章)一节。

## 生成的页面

主题会根据你的文章创建：

- `blog.postsPath` 处的列表页，开启分页时还有 `/page/2/`、`/page/3/` …
- `blog.tagsPath` 下每个标签一个页面
- `blog.tagsPath` 处的标签总览
- `blog.archivesPath` 处的归档，按年、按月分组

在导航栏加一个指向 `/blog/` 的链接就能暴露它。

**分页的中间目录不会被生成为页面。** 第 2 页住在 `<列表>/page/2/`，而 `<列表>/page/`
本身不是一个页面：它没有任何链接指向。`@vuepress/plugin-catalog` 会为「还没有页面的
祖先目录」补目录索引，所以主题把 `<列表>/page/` 与 `<标签列表>/<slug>/page/` 都排除掉了——
否则它们会带着一个没人需要的目录索引进 `sitemap.xml` 和本地搜索索引。

## 列表筛选

列表顶部有一条筛选栏：搜索框、标签片（可多选）、「仅看置顶」、结果计数与一键清除。
查询会写进地址栏的 `?q=`，所以筛选后的列表可以直接分享、刷新后仍在。

几条规则值得知道，因为它们是刻意的：

- **筛选从不重排序。** 结果始终是原列表的子序列，读者视线不会因为敲一个字母而跳走。
- **筛选发生在分页之前，且筛选时不分页。** 先分页再筛选的话，第 1 页只会在第 1 页里搜，
  第 3 页的命中永远看不到；而按未筛选的总数算页数又会给出被筛空的页。
- **搜索折叠大小写、变音符号与全角。** `vuepress` 能找到 `VuePress`，`uber` 能找到
  `über`，`vue` 能找到 `ｖｕｅ`。
- **多词是 AND，多标签是 OR。** 打两个词是「都要有」；点两个标签是「拓宽」。

## 文章导读区

文章页的正文上方会有一段导读：摘要、日期、阅读时长、字数与标签。这些在列表卡片上本来
就有，点进去却全消失，读者无法在通读前确认打开的是不是想找的那篇。两处取自同一份构建期
数据，不会互相矛盾。

frontmatter 写 `lead: false` 可以单独关掉一篇文章的导读区。

标签页位于由标签推导出的 ASCII slug：转小写、空格变 `-`，其余字符丢弃。丢字符的标签
会追加短哈希（`C++` → `c-2ead0510`、`中文标签` → `tag-c42f0ba0`），保证两个不同标签
永不撞车。这条规则由 Node 与客户端共用，所以生成的目录和指向它的链接始终一致。

## 选项

```js
theme: githubTheme({
  blog: {
    postsDir: 'posts',
    postsPath: '/blog/',
    tagsPath: '/blog/tags/',
    archivesPath: '/blog/archives/',
    perPage: 4,
    pagination: true,
    title: '博客',
    intro: '关于这个主题的一些笔记。',
  },
})
```

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `postsDir` | `posts` | 读取文章的目录 |
| `postsPath` | `/blog/` | 生成的列表路由 |
| `tagsPath` | `/blog/tags/` | 标签页路由 |
| `archivesPath` | `/blog/archives/` | 归档路由 |
| `perPage` | `12` | 列表每页文章数 |
| `pagination` | `true` | 是否把列表分页 |
| `title` | `Blog` | 列表标题 |
| `intro` | `''` | 标题下方的段落 |
| `readingTime` | `:minutes min read` | 日期旁的阅读时间文案 |
| `words` | `:words words` | 阅读时间旁的字数文案 |
| `sticky` | `Pinned` | 置顶文章徽标文案 |
| `lead` | 见下 | 文章导读区的文案（`label` / `meta`） |
| `filter` | 见下 | 列表筛选栏的文案（`label` / `search` / `searchPlaceholder` / `tags` / `stickyOnly` / `clear` / `resultCount` / `empty`） |

`lead.meta` 用 `:minutes` 与 `:words` 两个占位符，默认 `:minutes min read · :words words`。
`filter.resultCount` 用 `:count`，默认 `:count post(s)`。

用 `blog: false` 整体关闭博客。

<WNote type="warning" title="两个 locale，一个文章目录">
  `postsDir` 相对 locale 目录解析，所以 `/zh/` 下的 `posts` 指的是 `zh/posts/`。
  把两个 locale 指向**同一个**目录，会让彼此互相收录对方的文章、并给对方语言的标签生成
  归档；主题在构建期打印一条告警而不是失败，因为共享单一目录虽然少见，但也是合法用法。
</WNote>

## 视图

主题只注册一个布局，靠 frontmatter 选择博客视图，所以每个生成页面都保持同一套外壳
—— 导航栏、页脚、侧边栏。

| `blogView` | 渲染 |
| --- | --- |
| `blog` | 分页的文章列表 |
| `tag` | 路由中标签对应的文章 |
| `tags` | 所有标签及数量 |
| `archives` | 按年、按月分组的文章 |

在你自己的页面上设置它，即可复用某个视图：

```yaml
---
blogView: archives
---
```

## 相关文章

文章末尾会自动出现一个相关文章区块，按与当前文章**共享的标签数**排序：

```js
theme: githubTheme({
  relatedPosts: {
    title: '相关文章',
    limit: 3,
    tagWeight: 2,   // 每个共享标签算多少分
  },
})
```

| 选项 | 默认值 | 说明 |
| --- | --- | --- |
| `relatedPosts` | `{}` | `false` 关闭整个区块 |
| `relatedPosts.title` | `Related posts` | 区块标题 |
| `relatedPosts.limit` | `3` | 最多几篇 |
| `relatedPosts.tagWeight` | `2` | 每个共享标签的分值 |

单页可以用 frontmatter 关掉：

```yaml
---
relatedPosts: false
---
```

<WNote type="info" title="只在同一 locale 内匹配">
  标签名不是 locale：`shared` 在 `posts/` 与 `zh/posts/` 可以是两件不同的事。相关文章
  因此只在本语言的文章里找，否则中文文章可能链到一篇读者看不懂的英文文章。文章没有标签
  时，这一块直接不渲染 —— 而不是留一个空标题。
</WNote>

排序只用标签重叠度，因为客户端 payload 里没有文章正文；加内容相似度就等于把每篇文章都
发给浏览器。分数相同时按日期倒序，所以同一个文章集合永远得到同一个列表。

## 订阅

设了 `hostname` 就会生成 `rss.xml`，并在每个页面写入 `<link rel="alternate">`：

```js
theme: githubTheme({
  hostname: 'https://example.com',
  themePlugins: {
    feed: { rss: true, atom: true, json: true },   // rss 默认已开
  },
})
```

订阅源里只有 `postsDir` 下的**文章**，按置顶与日期倒序 —— 不包含文档页，也不按最后一次
提交时间排序。多语言站点每个 locale 生成自己的订阅源（`/zh/rss.xml`），且只列该语言的
文章。

`excerpt` 会被用于订阅条目的摘要，与列表页展示的是同一份文本。

## 组件

`GithubPostList` 与 `GithubPostItem` 由主题导出，自定义页面可以渲染自己的列表：

```vue
<script setup>
import { GithubPostList, usePosts } from 'vuepress-theme-github/client'

const posts = usePosts()
</script>

<template>
  <GithubPostList :posts="posts.slice(0, 5)" />
</template>
```
