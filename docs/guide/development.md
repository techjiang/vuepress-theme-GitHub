# 开发文档

主题小到可以完整读完，但在改动之前了解内部构造是值得的：这里的多数坑不在代码本身，而
在**某个值是从哪来的**。

## 目录结构

```
src/
├── node/
│   ├── index.js              公开入口（`githubTheme` 与工具函数）
│   ├── githubTheme.js        主题对象：hooks、插件、页面生成
│   ├── types.js              选项面的 JSDoc typedef
│   └── utils/
│       ├── collectPosts.js   什么算一篇文章、阅读时间、日期
│       ├── createBlogPages.js 生成列表 / 标签 / 归档页面
│       ├── defineBlogData.js 注入客户端 bundle 的 payload
│       ├── resolveLocaleOptions.js 按 locale 的默认值
│       ├── resolveThemePlugins.js 内置行为插件
│       └── slugify.js        Node 与客户端共用的标签 → URL 段落规则
└── client/
    ├── index.js              客户端公开入口（`vuepress-theme-github/client`）
    ├── config.js             布局注册、全局组件、深色模式
    ├── layouts/              Layout、NotFound
    ├── components/           navbar、sidebar、toc、blog、home、内容组件
    ├── composables/          主题数据、侧边栏、博客数据、深色模式、抽屉
    ├── events/               唯一的跨组件信号通道
    ├── utils/                纯函数 —— 测试主要指向这里
    └── styles/               Primer token 与每个区块一份 SCSS
```

## 两个入口

| 入口 | 谁 import | 包含 |
| --- | --- | --- |
| `vuepress-theme-github` | `config.js`（Node 侧） | `githubTheme`、构建期工具 |
| `vuepress-theme-github/client` | 组件、用户页面 | 组件、composables、纯函数 |

两者都由 `npm run build` 生成，它把 `src/` 复制到 `lib/`。没有编译步骤：源码是纯 ESM
与 `.vue` 文件，由 VuePress 在站点构建时编译。

## 一个页面是怎样被渲染的

1. `<Page>` 来自用户的站点；`Layout` 由 `client/config.js` 注册。
2. `Layout` 读取 frontmatter 并选择视图：`home`、某个 `blogView` 值，或普通页面。
3. 每个视图都包在同一套外壳里 —— skip link、导航栏、可选侧边栏、main landmark、
   页内目录、页脚。
4. 页内目录在挂载之后从 DOM 构建，因为 VuePress 只给 Node 侧提取标题。这也是它必须
   放在 `<ClientOnly>` 里的原因。

## 博客是怎样构建的

```
onInitialized（Node）
  └─ 对每个 locale：createBlogPages
       ├─ collectPosts(app, { 该 locale 的 postsDir })
       └─ createPage(...) → app.pages.push(...)

define（Node）
  └─ defineBlogData → 客户端 bundle 里的 __GITHUB_BLOG__ 常量
       └─ usePosts() 按当前路由的 locale 过滤这份列表
```

从这个形状里掉出来两条规则，它们在成为规则之前都是 bug：

- **`postsDir` 相对 locale 目录解析。** `/zh/` 下的 `posts` 指的是 `zh/posts/`，也就是
  VuePress 为那些页面报告的文件路径。
- **一个 locale 只列出自己的文章。** `/zh/posts/a.html` 与 `/posts/a.html` 都以 `/`
  开头，所以过滤器比较的是**最长**匹配的 locale 前缀（`localeOf`）。

生成的页面由手工 `push` 进 `app.pages`：`createPage` 只是构建页面，并不注册路由。

## 状态放在哪

| 状态 | 归属 | 为什么放这 |
| --- | --- | --- |
| 配色方案 | `composables/useDarkMode.js` | 只 provide 一次，导航栏读取，持久化到 `localStorage` |
| 抽屉是否打开 | `composables/useDrawer.js` | 一个模态面只需要一个布尔量；它还负责 Escape 与滚动锁 |
| 侧边栏分组展开 | `components/GithubSidebarItem.vue` | 放在本地，点击才是即时的 |
| 「全部折叠」 | `Layout` → `provide` | 这是关闭一个自己持有状态的分组的唯一办法 |
| 跨组件信号 | `events/index.js` | 侧边栏被渲染两次（栅栏 + 抽屉）；抽屉必须在**另一份**副本导航时关闭 |

## 坑（Sharp edges）

这些点消耗过真实的调试时间，写在这里以免被重新发现。

- **markdown 渲染器把标题文字嵌在 `.header-anchor` 内部。** 匹配标题时如果不忽略这个
  选择器，就会把标题换成锚点，在页面上看起来像一个空标题。
- **页面路径用
  `encodeURI(path.split('/').map(sanitizeFileName).join('/'))` 解析。** 标签 slug 必须
  原样通过这一层，否则生成的目录和指向它的链接会对不上。这也是 `slugify.js` 里
  `[a-z0-9-]` 规则的由来。
- **`inferRoutePath` 是唯一正确的 markdown → 路由转换。** 手写规则会把
  `/guide/README.md` 处理错：它服务于 `/guide/`。
- **`useHeaders` 读 DOM，所以由它构建的东西只能是客户端的。** 在服务端渲染会吐出一个
  空 `<nav>`、再由客户端填充 —— hydration 不一致。
- **任何读 `window` 的代码都必须在 `onMounted` 里。** `@vueuse` 会在 setup 期间解析
  `window` 并弄坏 SSR；渲染器会吞掉异常、照样打印 `success`，所以要去看日志，而不是
  退出码。
- **一个从 `false` 起步、在 `onMounted` 里被纠正的 ref，在它被渲染的那一刻就会造成
  hydration 不一致**（`aria-pressed`、图标、class）。应该从 DOM 初始化 —— 见
  `useDarkMode`。

## 新增一个选项

1. 在 `src/node/utils/resolveLocaleOptions.js` 里给它一个默认值。
2. 在 `types.js` 与 [`configuration.md`](/guide/configuration.md) 里写文档。
3. 在客户端通过 `useThemeLocaleData()` 读取它。
4. 加测试：纯规则写进 `scripts/test.mjs`，会改变生成产物的写进 `scripts/test-build.mjs`。

## 风格

- 纯函数放在 `utils/`，只接受普通参数，因此不需要浏览器就能测试。测试套件大多指向这里。
- SCSS 只用 Primer token 名（`var(--github-*)`），不写字面色值。
- 每个颜色 token 都要在 `_variables.scss` 里有深色对应项。
- 注释解释**为什么**，而不是**做了什么**。一条不显然的规则应当带上它存在的原因，最好
  连带它防止的症状一起写。
