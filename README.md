<div align="center">
  <img src="./docs/.vuepress/public/images/logo-favicon.png" alt="vuepress-theme-GitHub logo" width="96" height="96" />
  <h1>vuepress-theme-GitHub</h1>
  <p>一个仿 GitHub 风格的 VuePress 2 主题 —— 文档站、博客与组件库，完全独立实现</p>
  <p>
    <img src="https://img.shields.io/badge/version-2.5.0-cb3837" alt="version" />
    <img src="https://img.shields.io/badge/node-%3E%3D22.11.0-3fb950" alt="node" />
    <img src="https://img.shields.io/badge/vuepress-2.0.0--rc.31-0969da" alt="vuepress" />
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="license" /></a>
  </p>
</div>

文档站看起来就像一个 GitHub 仓库：仓库式头部、文件树侧边栏、Readme 正文、右侧页内目录
—— 另外还内置博客、frontmatter 驱动的首页和一套轻量组件库。

<div align="center">

[快速开始](#安装) · [配置项](#配置项) · [文档索引](#文档索引) · [更新日志](./CHANGELOG.md) · [部署](#部署)

</div>

## 架构

主题是**完全独立实现**的：不 `extends @vuepress/theme-default`，也不依赖 `sass-palette`，
所有布局都由本包自己拥有。运行时必需的依赖只有 `vuepress`、`@vuepress/bundler-vite`
和 `sass`。

这样选换来三件事：

- 不会从默认主题漏进 `sass-palette` 的弃用告警
- 默认主题在 rc 之间漂移时，本主题不受影响
- GitHub 设计 token 变化时，只需要改一处

```
src/
├── node/
│   ├── githubTheme.js            主题入口：hooks、插件、页面生成
│   └── utils/                    locale 默认值、文章收集、博客页面、插件装配
└── client/
    ├── layouts/                  Layout、NotFound
    ├── components/               navbar、sidebar、toc、blog、home、内容组件
    ├── composables/              主题数据、侧边栏、标题、博客数据、深色模式
    ├── utils/                    链接 / 侧边栏 / 上下页 / locale 解析
    └── styles/                   GitHub Primer token 与各区块 SCSS

test/i18n/                        fixture 站点：一个嵌套 locale，且挪走了自己的博客
scripts/                          构建、清理，以及三套测试
```

## 特性

- **仓库式布局** — 吸顶头部，含 logo、导航链接（一层下拉）、仓库按钮与配色切换
- **文档站** — 多级可折叠侧边栏、右侧页内目录、上一页/下一页、本地全文搜索
- **博客** — 从 `/posts/` 收集文章并按日期倒序，构建期生成标签页、标签总览、归档与分页
- **首页** — Hero、actions 与特性网格，完全由 frontmatter 驱动
- **组件库** — `WCard`、`WCardList`、`WSteps`、`WStep`、`Badge`、`WNote`、`WDetails`、
  `WMark`、`WRepoCard`、`FriendLinks`、`WAuthor`，全局注册，markdown 直接可用。
  **组件的正文也按 markdown 渲染**，所以正文里可以放心写 `` `代码` ``、**加粗**、列表与
  代码围栏，不必嵌 HTML
- **Readme 排版** — 标题下划线、条纹表格、任务列表、`kbd`、`details`
- **代码块** — 左上角语言标签、右上角一键复制，有没有代码高亮器都能用
- **阅读体验** — 顶部阅读进度条（滚动不触发重渲染）、页内目录编号、预估阅读时间与字数、
  文章末尾的**相关文章**（按共享标签排序，只在本语言内匹配）、文章间按**列表顺序**
  前后翻页（置顶优先、时间倒序、不跨语言）、标题锚点一键复制小节永久链接
- **博客列表** — 卡片封面图（`cover`）、置顶徽标（`sticky`），以及一个**筛选栏**：
  搜索（折叠大小写/变音符号/全角）、标签片多选（OR）、仅看置顶、实时结果计数、一键清除；
  查询写进 `?q=`，筛选后的列表可以分享。**筛选从不重排序**，也不与分页打架
- **文章导读区** — 文章开头的摘要、日期、阅读时长、字数与标签，与列表卡片取自同一份数据
- **订阅与分享** — 生成 RSS / Atom / JSON feed（只含文章、按日期倒序），每个页面带
  OGP、JSON-LD 与 canonical URL
- **页脚** — 编辑链接（识别 GitHub / GitLab / Gitee / Bitbucket / CNB）、更新时间、
  贡献者（头像 + 名称，平台不提供头像时用首字母占位）
- **作者信息** — 主题选项 `author` 声明一次，全站页脚与首页复用；也可用 `WAuthor` 组件单页排版
- **浅色与深色** — GitHub Primer 配色，跟随系统偏好，手动切换后持久化
- **多语言** — 每个 locale 有自己的头部/侧边栏/博客路由与 UI 文案，语言下拉**标出当前语言**
- **可访问** — skip link、landmark、带标签的控件、可见焦点、`prefers-reduced-motion` 兜底，
  以及一个真正的模态抽屉（焦点移入、`Tab` 锁在内部、`Escape` 关闭并把焦点还回去）
- **位置可靠** — 吸顶导航栏真的吸顶、每个锚点都落在导航栏正下方、页内目录的高亮与
  读者所在章节一致（这三条只有真去量位置才测得出，见[测试](./docs/guide/testing.md)）

## 安装

```bash
# Node.js >= 22.18.0（构建），包管理器 npm / pnpm / yarn 皆可
npm i -D vuepress@2.0.0-rc.31 vue vuepress-theme-github @vuepress/bundler-vite@2.0.0-rc.31
```

`vuepress` 与 `vue` 是 peerDependency —— 由你的站点安装，主题不替你锁版本。
`@vuepress/bundler-vite` 也是站点自己装的：用哪个打包器是站点的选择，主题不依赖具体
实现。用 pnpm 时 `vue` 必须显式安装（严格模式下 peer 不会自动提升）；用 Yarn 2+ 时在
`.yarnrc.yml` 里设 `nodeLinker: node-modules`。

```bash
npm run docs:dev      # 启动 dev server
npm run docs:build    # 产物在 docs/.vuepress/dist
npm i -D vuepress-theme-github@latest   # 升级主题
```

完整走查（目录创建、`.gitignore`、目录结构、版本兼容性）见
[安装与使用](./docs/guide/getting-started.md)。

> 主题针对 `vuepress@2.0.0-rc.31` 测试，该版本自身要求 **Node.js >= 22.18.0**。主题
> `engines` 声明 `22.11.0` 是为了覆盖 EdgeOne Makers 这类预装 Node 偏低的托管环境，
> 本地与 CI 请用 Node 22.18 或更新。

## 使用

```js
// docs/.vuepress/config.js
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from 'vuepress-theme-github'

export default defineUserConfig({
  bundler: viteBundler(),
  title: '我的项目',
  theme: githubTheme({
    repo: 'https://github.com/you/your-repo',
    docsDir: 'docs',
    docsBranch: 'main',
    navbar: [
      { text: '指南', link: '/guide/' },
      { text: '博客', link: '/blog/' },
    ],
    sidebar: {
      '/guide/': [
        { text: '入门', children: ['/guide/README.md', '/guide/setup.md'] },
      ],
    },
    blog: { perPage: 10 },
  }),
})
```

## 配置项

所有选项都可以在顶层设置，并按 locale 覆盖。

### 站点

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `hostname` | `string` | `null` | 站点域名；启用 SEO、sitemap 与 RSS |
| `logo` | `string` | `null` | 导航栏 logo |
| `logoDark` | `string` | `null` | 深色模式下的 logo |
| `repo` | `string` | `null` | 仓库地址，用于仓库按钮与编辑链接 |
| `docsDir` | `string` | `docs` | 仓库内的文档目录 |
| `docsBranch` | `string` | `main` | 文档所在分支 |
| `footer` | `object` | `null` | 站点页脚：`{ message, copyright }` |
| `search` | `boolean \| object` | `true` | 本地搜索索引 |

### 布局

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `navbar` | `array` | `[]` | 导航链接，支持一层 `children` |
| `sidebar` | `array \| object` | `false` | 侧边栏数组，或以路径前缀为键的映射 |
| `sidebarExtra` | `array` | `[]` | 追加在解析结果之后的侧边栏项 |
| `sidebarDepth` | `number` | `2` | 页内目录深度（`2`–`6`） |
| `notFound` | `string[]` | 内置 | 404 页面显示的文字 |
| `backToTop` | `boolean` | `true` | 显示返回顶部按钮 |
| `toggleColorMode` | `boolean` | `true` | 显示配色切换按钮 |
| `progressBar` | `boolean` | `true` | 顶部阅读进度条 |
| `numbered` | `boolean` | `true` | 页内目录给嵌套标题编号 |
| `codeBlockLanguage` | `boolean` | `true` | 代码块语言标签（复制按钮由插件提供） |
| `headingAnchor` | `boolean` | `true` | 点击标题锚点复制小节永久链接 |
| `drawerTrapFocus` | `boolean` | `true` | 移动端抽屉锁定焦点 |
| `relatedPosts` | `boolean \| object` | `{ title, limit: 3, tagWeight: 2 }` | 文章末尾的相关文章；`false` 关闭 |
| `tocTitle` | `string` | `On this page` | 页内目录上方的标题 |
| `skipToContent` | `string` | `Skip to content` | skip link 文案 |
| `toggleSidebar` | `string` | `Toggle sidebar` | 导航开关与移动端抽屉的文案 |
| `sidebarLabel` | `string` | 站点标题 + `navigation` | 侧边栏 landmark 的可访问名称 |

### 页脚

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `editLink` | `boolean` | `true` | 显示编辑链接 |
| `editLinkText` | `string` | `Edit this page` | 编辑链接文案 |
| `editLinkPattern` | `string` | `null` | 自定义 href 模板 |
| `lastUpdated` | `boolean` | `true` | 显示更新时间 |
| `contributors` | `boolean` | `true` | 显示贡献者头像 |

### 博客

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `blog` | `object \| false` | 见下 | 博客选项，`false` 关闭 |
| `blog.postsDir` | `string` | `posts` | 文章所在目录 |
| `blog.postsPath` | `string` | `/blog/` | 生成的文章列表路由 |
| `blog.tagsPath` | `string` | `/blog/tags/` | 标签页路由 |
| `blog.archivesPath` | `string` | `/blog/archives/` | 归档路由 |
| `blog.perPage` | `number` | `12` | 每页文章数 |
| `blog.pagination` | `boolean` | `true` | 是否分页 |
| `blog.readingTime` | `string` | `:minutes min read` | 日期后的阅读时间文案，`:minutes` 会被替换 |
| `blog.words` | `string` | `:words words` | 阅读时间旁的字数文案，`:words` 会被替换；不设则不显示 |
| `blog.sticky` | `string` | `Pinned` | 置顶文章徽标文案 |

### 相关文章

按文章**共享的标签数**排序，同一篇文章里最多显示 `limit` 篇。只在同一 locale 内匹配 ——
标签名不是 locale，`shared` 在 `posts/` 与 `zh/posts/` 可以指两件不同的事。

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `relatedPosts` | `boolean \| object` | `{}` | `false` 关闭整个区块 |
| `relatedPosts.title` | `string` | `Related posts` | 区块标题 |
| `relatedPosts.limit` | `number` | `3` | 最多几篇 |
| `relatedPosts.tagWeight` | `number` | `2` | 每个共享标签的分值 |

### 插件

`themePlugins` 用来开关内置行为插件，或透传选项。

```js
themePlugins: {
  shiki: { themes: { light: 'github-light', dark: 'github-dark' } },
  mediumZoom: false,
}
```

可用键：`activeHeaderLinks`、`autoFrontmatter`、`backToTop`、`catalog`、`copyCode`、
`feed`、`git`、`linksCheck`、`mediumZoom`、`nprogress`、`prismjs`、`seo`、`shiki`、
`sitemap`。

设了 `hostname` 就会生成 SEO 标签、`sitemap.xml` 与 `rss.xml`。订阅源只包含
`blog.postsDir` 下的文章（按置顶与日期排序），而不是整个文档站；需要 Atom 或 JSON 格式
时显式打开：

```js
themePlugins: {
  feed: { rss: true, atom: true, json: true },
}
```

## Frontmatter

```yaml
---
title: 自定义标题
home: true          # 渲染首页布局
blogView: archives  # 在常规外壳中渲染某个博客视图
sidebar: false
toc: false
pageNav: false
meta: false
---
```

博客文章使用 `title`、`date`、`tags`、`excerpt`、`cover`、`sticky`。`date` 省略时回退到
文件的 git 创建时间，并在日期旁显示预估阅读时间与字数。

`sticky` 会把文章排到列表最前并显示置顶徽标；`cover` 渲染一张 2:1 裁切、懒加载的卡片
封面（相对路径按站点 base 解析）。文章页的**上一篇 / 下一篇**按列表顺序走且不跨语言 ——
文档页仍然按侧边栏顺序翻页，两套规则互不干扰。点击标题旁的 `#` 会复制该小节的绝对链接。

## 命令

```bash
npm install          # 安装依赖
npm run build        # 把主题构建到 lib/
npm run lint         # 对 src/、docs/、scripts/ 跑 ESLint
npm test             # 纯函数单测
npm run test:build   # 构建 fixture 站点并断言产物
npm run test:browser # 在 Chromium 中实跑构建产物
npm run test:all     # 以上四层按序全跑
                     # 当前：单元 41 / 集成 40 / 浏览器 34
npm run docs:dev     # 构建主题，然后启动文档站 dev server
npm run docs:build   # 构建主题，然后构建文档站
```

`npm run test:browser` 需要先执行一次 `npx playwright install chromium`，并且**必须先
构建 fixture**（`npm run test:build`）——产物比 `src/` 旧时它会直接报错，而不是拿上一次
的产物跑出一片绿。这四条在 CI 里按序全跑。

分层是有原因的：构建打印 `success` 也可能生成了一个没人链接的页面；链接正确的页面也
可能在客户端抛错；而**元素都在、位置全错**（导航栏不吸顶、锚点落点偏了一个导航栏的
高度）只有真去量位置才看得出来。见[测试](./docs/guide/testing.md)。

## 部署

本站就是一个普通的 VuePress 站点：先构建主题，再构建站点，然后发布
`docs/.vuepress/dist`。

```bash
npm ci
npm run docs:build
# 产物：docs/.vuepress/dist
```

`docs:build` 会先把主题构建到 `lib/`，因为文档站是从这个生成目录导入主题的。如果宿主
的构建命令是裸的 `vuepress build docs`，会因为找不到主题而失败（`Could not resolve
'../../lib/node/index.js'`）—— 请改成 `npm run docs:build`，或在前面加上 `npm run build`。

Node 请用 **22.11.0 或更新**（`package.json` 的 `engines` 声明），CI 使用
`node:22.20`。下限之所以是 `22.11.0` 而不是 VuePress 自己声明的 `22.18.0`，是为了覆盖
EdgeOne Makers 预装 Node 的上限；Vite 8 依赖的 rolldown 原生绑定在这类更早的 Node 上
会被 npm 静默跳过，主题的 `scripts/ensure-rolldown-binding.mjs` 会把它补回来。

> 本仓库的 `main` 分支是完整项目，直接部署 `main` 即可。
> 若宿主报 `CNB not authorized`，说明宿主没有本仓库的读取权限 —— 用 token 连接，或把
> 仓库设为公开。

各宿主的配置方式与常见的静态构建失败原因，见[部署](./docs/guide/deployment.md)。

## 多语言

`docs/` 与 `test/i18n/` 都是单语言站点，但主题不是。嵌套 locale 拥有自己的头部/侧边栏、
自己的博客路由和自己的文章 —— `postsDir` 相对 locale 目录解析，每个 locale 只列出属于
自己的文章。

```js
theme: githubTheme({
  navbar: [{ text: '指南', link: '/guide/' }],
  locales: {
    '/en/': {
      selectLanguageText: 'Language',
      navbar: [{ text: 'Guide', link: '/en/guide/' }],
      blog: {
        postsPath: '/en/blog/',
        tagsPath: '/en/blog/tags/',
        archivesPath: '/en/blog/archives/',
      },
    },
  },
})
```

完整说明与文案对照表见[多语言](./docs/guide/i18n.md)。

## 开发说明

- 主题源码在 `src/`；`npm run build` 把它复制到 `lib/`，发布的就是 `lib/`。没有编译
  步骤，因为源码是纯 ESM 与 `.vue` 文件，由 VuePress 在站点构建时编译。
- `docs/` 是一个可运行的 VuePress 站点，从 `lib/` 消费主题。`docs:dev` 与 `docs:build`
  都会先跑 `node scripts/build.mjs`，所以永远不会读到过期或不存在的主题。
- markdown 渲染器把标题文字嵌在 `.header-anchor` **内部**，所以读取标题时不能忽略这个
  选择器。
- 博客页面在 `onInitialized` 钩子里生成并 `app.pages.push` 注册；只调 `createPage`
  不会注册路由。
- 标签归档 slug 被限制在 `[a-z0-9-]`（见 `src/node/utils/slugify.js`）。VuePress 用
  `encodeURI(path.split('/').map(sanitizeFileName).join('/'))` 解析页面路径，含 `+`、
  `%` 或非 ASCII 的 slug 会生成一个链接永远到不了的目录。丢字符的标签会追加短哈希，
  避免两个标签塌到同一个归档。
- `resolveHref` 通过 VuePress 自己的 `inferRoutePath` 解析根相对路由：手写规则会把
  `/guide/README.md` 处理错 —— 它实际服务于 `/guide/`，不是 `/guide/README.html`。
  纯锚点（`#faq`）、查询串（`?q=1`）与相对链接必须原样透传，否则链接失效。
- 页内目录由渲染后的 DOM 构建，而 DOM 只存在于客户端，所以 `Layout` 把它放在
  `<ClientOnly>` 里。在服务端渲染会吐出一个空 `<nav>`、再由客户端填充 —— 那是
  hydration 不一致。它的激活项按滚动位置计算，而不是用 `IntersectionObserver`
  （后者只上报当前屏幕上的标题），并且滚动测量合并进 `requestAnimationFrame`。
- **locale 前缀要在 `inferRoutePath` 之前加。** 先算路由再补前缀会把前缀拼进路径中间
  （`/guide/zh/`）。同一个规则适用于侧边栏配置的 key 匹配：key 不写语言前缀而路由写，
  因此两种拼法都要比较。
- **两端共用的规则要把结果放进 payload，而不是各算一遍。** 标签 slug 走
  `assignTagSlugs`，构建期生成目录、客户端查同一张表，链接与目录不可能分叉。
- **组件名解析失败是运行时错误。** 文档里让用户直接用的组件必须全局注册（`WCard`、
  `WSteps` …），否则页面那块是空的，而构建日志照样打印 `success`。
- **客户端用的选择器要以最弱的渲染器为准。** 代码块包装（`div.language-x`）是可选
  （关了高亮器就没有），`pre > code` 才是稳定锚点。

## 文档索引

**上手**

| 页面 | 内容 |
| --- | --- |
| [指南](./docs/guide/README.md) | 总览与架构 |
| [安装与使用](./docs/guide/getting-started.md) | 环境要求、安装、配置与版本兼容 |
| [使用文档](./docs/guide/usage.md) | 从第一页到成品站点的完整走查 |

**参考**

| 页面 | 内容 |
| --- | --- |
| [配置参考](./docs/guide/configuration.md) | 全部选项与类型 |
| [组件](./docs/components/README.md) | 组件库与「哪些全局、哪些要 import」 |
| [博客](./docs/guide/blog.md) | 文章、标签、归档、分页 |
| [搜索](./docs/guide/search.md) | 本地搜索索引与其选项 |
| [多语言](./docs/guide/i18n.md) | 多语言站点与文案 |

**运维与开发**

| 页面 | 内容 |
| --- | --- |
| [部署](./docs/guide/deployment.md) | 静态托管与常见失败 |
| [发版](./docs/guide/releasing.md) | 版本增量规则、发布前验证、打包实测 |
| [开发文档](./docs/guide/development.md) | 主题内部构造、新增组件、排查构建问题 |
| [测试](./docs/guide/testing.md) | 四层测试与 fixture 站点 |
| [使用文档](./使用文档.md) | 从安装到上线的完整使用手册 |
| [改进开发文档](./改进开发文档.md) | 各版的修改、原因与要绕开的坑 |
| [更新日志](./CHANGELOG.md) | 各版本变更 |

## 许可证

[MIT](./LICENSE)

## 部署配置

仓库根目录下的 `edgeone.json` 已写好 EdgeOne Makers 需要的四项，平台会自动读取，
控制台不用手填：

```json
{
  "$schema": "https://edgeone.ai/schema/edgeone.json",
  "installCommand": "npm ci --no-audit --no-fund",
  "buildCommand": "npm run docs:build",
  "outputDirectory": "./docs/.vuepress/dist",
  "nodeVersion": "22.11.0"
}
```

`nodeVersion` **必须**取 EdgeOne 预装列表里的版本（14.21.3 / 16.20.2 / 18.20.4 / 20.18.0 /
22.11.0），否则平台可能直接部署失败。这里取预装上限 `22.11.0`。

EdgeOne 的构建容器没法满足 Vite 8 依赖的 rolldown 原生绑定（声明 Node >= 22.12.0，
npm 会静默跳过这个 optional 依赖），所以仓库用两条互相独立的路径解决：CI 里
`deploy-edgeone` 在 CNB 的 `node:22.20` 中构建后直传产物；同时
`scripts/ensure-rolldown-binding.mjs` 让 EdgeOne 自己的构建也能补齐绑定。
细节见 [部署文档](./docs/guide/deployment.md)，变更历史见 [CHANGELOG](./CHANGELOG.md)。
