---
home: true
hero:
  name: vuepress-theme-GitHub
  text: 看起来像一个仓库的文档站
  tagline: 一个完全独立实现的 VuePress 2 主题，整站由 GitHub Primer token 构建。
  image: /images/logo.png
  actions:
    - text: 快速开始
      link: /guide/getting-started.md
      theme: brand
    - text: 组件
      link: /components/
      theme: alt
features:
  - title: 仓库外观
    details: 吸顶头部、文件树侧边栏、Readme 排版与右侧页内目录，全部取自 GitHub Primer。
  - title: 文档站
    details: 多级侧边栏、右侧页内目录、上一页/下一页、本地全文搜索。
  - title: 内置博客
    details: 从 /posts/ 收集文章，按日期倒序，自带标签页、归档与分页。
  - title: Frontmatter 首页
    details: Hero、actions 与特性网格完全由 frontmatter 驱动。
  - title: 组件库
    details: 卡片、步骤、徽章、提示块与友链，全局注册，markdown 直接可用。
  - title: 独立架构
    details: 不依赖默认主题。运行时只有 vuepress、Vite bundler 与 sass。
---

## 为什么还要一个 GitHub 主题？

因为这个主题是独立的。它不继承 `@vuepress/theme-default`，因此不会带上那个主题的
`sass-palette` 弃用告警，也不会遇到它在 rc 之间漂移的 API。整套布局都由本包自己拥有。

```bash
npm install vuepress-theme-github
```

想安装就前往[指南](/guide/)，或直接跳到[配置参考](/guide/configuration.md)。

## 作者

<WAuthor
  name="科技酱"
  avatar="https://avatars.githubusercontent.com/u/306192419?v=4"
  description="vuepress-theme-GitHub 的作者，折腾文档站与前端工具链。"
  :links="[
    { name: '作者网站', link: 'https://docs.asoe.cn' },
    { name: 'GitHub', link: 'https://github.com/techjiang/' },
    { name: '哔哩哔哩', link: 'https://space.bilibili.com/1768832152' },
    { name: '玲珑', link: 'https://forums.asoe.cn/' },
    { name: 'QQ 群', link: '291974598' },
    { name: 'QQ 群②', link: '474819022' },
  ]"
/>
