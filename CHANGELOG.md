# 更新日志

本文件记录 `vuepress-theme-github` 各版本的变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [2.5.0] - 2026-11-14

首个**正式对外发布**的版本（之前只存在于 Git 仓库里，npm 上从来没有过这个包）。因此这一
版的另一半工作不在代码里，而在「一个陌生人从 npm 装它，能不能装成功、跑起来」。

### 新增

- **面向 npm 正式发布**。产物已用 `npm pack` 装入全新站点验证可装可构建；
  `publishConfig.access` 为 `public`，`prepublishOnly` 会在发包前重建 `lib/`，安装文档按
  Plume / Reco 标准重写。发布到 registry 的最后一步需要账号的 2FA proof-of-presence：
  若采用暂存发布，`npm stage approve` / `reject` 无论令牌是否勾了 bypass 2FA 都要求一次性
  口令，须由维护者在本地完成，详见 `docs/guide/releasing.md`。
- **补上 `types` 声明文件**。`package.json` 一直写着 `"types": "./lib/node/index.d.ts"`，
  但那个文件从没被写出来过 —— TypeScript 消费者拿到的是一个「声明了类型却没有类型文件」
  的包，编辑器里所有主题选项都是 `any`（或者干脆报找不到声明）。现在 `src/node/index.d.ts`
  真正声明了 options 面并随 `lib/` 一起发布，`scripts/test.mjs` 新增一条单测：`main`、
  `types` 与 `exports` 里每一条具体路径都必须指向存在的文件 —— 下次再漏就是红的。
- **安装文档重写**，对齐 [Plume](https://theme-plume.vuejs.press/guide/usage/) 与
  [Reco](https://theme-reco.vuejs.press/docs/guide/getting-started.html) 的组织方式：
  环境要求 → 创建目录 → 装 VuePress 与打包工具 → 装主题 → 构建脚本 → `.gitignore` →
  配置 → 首页 → 启动 → 目录结构 → 版本兼容表 → Git 安装 → 更新。
  `pnpm` 要显式装 `vue`、Yarn 2+ 要设 `nodeLinker: node-modules` 这两条容易踩的坑写在
  安装步骤里，不再只藏在正文。
- **`package.json` 的 `repository` / `homepage` / `bugs` 指向 GitHub**。此前指向 CNB，
  从 npm 页面点「Repository」会跳到一个陌生人没有权限的仓库。

### 变更

- 版本号 `2.0.0` → `2.5.0`，`package-lock.json` 对齐（lockfile 与 `package.json` 版本
  不一致会让依赖 lockfile 校验的宿主直接失败）。
- README 安装段从「一行 `npm install`」改成**可直接粘贴的四件套**：
  `vuepress` + `vue` + 主题 + `@vuepress/bundler-vite`，并说明后两者为什么也由站点装。
- 版本徽章、`docs/guide/getting-started.md` 与 README 的 Node 版本口径统一：主题
  `engines` 仍是 `>=22.11.0`（覆盖 EdgeOne Makers 预装上限），但对**使用者的建议**明确
  写成 `>=22.18.0`，与 `vuepress@2.0.0-rc.31` 自身一致。

### 修复

- **首页从来没有 `og:title`**。`home: true` 的落地页没有 markdown 标题（标题是
  `hero.name`），`@vuepress/plugin-seo` 读到空的 `page.title` 就把 `og:title` 整个丢掉
  —— 站点的门面页分享出去没有标题，而所有断言都只查了生成页与文章页。现在主题给 seo
  插件补了一个 `ogp` 回调，回退顺序与 `<title>` 一致：frontmatter `title` → `hero.name`
  → 站点标题。
- `docs/guide/getting-started.md` 的安装命令漏了 `vue` 与 `@vuepress/bundler-vite`，
  照抄会得到 `Could not find a bundler`。

## [2.0.0] - 2026-10-01

首个大版本。这一版的主线是「列表能不能用」与「产物能不能被正确抓取」：前者补上了读者真正
需要的筛选与导读，后者修掉了两个一直存在的静默缺陷。

两个修复的共同点是**只在真实产物里可见**：四层测试一直全绿，因为夹具的 `perPage` 与
`postsPath` 组合恰好没走到出问题的那条路径，而「页面生成了没有 `<lastmod>`」不会让任何
断言变红——它只是让搜索引擎不知道该重新抓谁。

### 修复

- **分页列表的中间目录被生成为真实页面**。`@vuepress/plugin-catalog` 会为每一个「还没
  有对应页面」的祖先目录补一个目录索引页。分页列表的第 2 页是 `<列表>/page/2/`，于是
  `<列表>/page/` 被判定为缺失的目录索引，主题就多出了 `/blog/page/`；标签列表分页后，
  `/blog/tags/<slug>/page/` 同样冒出。两者都**没有任何链接指向**，却照样进了
  `sitemap.xml` 与本地搜索索引——一个可被抓取、可被搜索出来的死胡同。
  现在把两个层级都加进 catalog 的 `exclude`，按 locale 逐个推导（`postsPath` 可以是
  `/zh/blog/`，`postsDir` 则是相对 locale 的 `zh/posts/`）。

- **生成的博客页在 sitemap 里从来没有 `<lastmod>`**。`@vuepress/plugin-sitemap` 默认读
  `page.data.git.updatedTime`，而 `@vuepress/plugin-git` 对 `filePathRelative` 为
  `null` 的页面直接返回——于是博客首页、每个标签页、归档页、分页页**全部缺 `<lastmod>`**。
  这些恰好是文章一有变动就该重新被抓取的 URL，唯一的重新抓取信号却一直缺失。
  新增 `sitemapModifyTime`：文件页照旧读 git，生成页取**它所聚合文章里最新的那一篇的
  日期**。这样标签页之间的 `<lastmod>` 会各不相同，而不是全部重复站点级最新时间；
  值也稳定（不像构建时间，每次构建都变）。站点自己传 `modifyTimeGetter` 时仍然生效。

### 新增

- **列表筛选栏**。搜索框（折叠大小写、变音符号与全角）、标签片（多选，**OR**）、
  「仅看置顶」、实时结果计数（`aria-live`）、一键清除。查询会写进 `?q=`，
  因此筛选后的列表可以直接分享或刷新。规则抽成纯函数 `filterPosts.js`：
  **筛选从不重排序**（位置不会在每次按键时跳动），筛选发生在分页**之前**且筛选时不分页
  （否则第 1 页只搜第 1 页，第 3 页的命中永远看不到）。多词是 **AND**。
- **文章导读区**。文章页开头补上摘要、日期、阅读时长、字数与标签——这些在列表卡片上
  本来就有，点进去却全消失，读者无法在通读前确认自己打开的是不是想找的那篇。
  内容与卡片取自同一份构建期数据，两处不会互相矛盾。frontmatter `lead: false` 可单独关掉。
- **归档月份计数**。年份标题旁原本有计数，月份标题旁没有，同一份列表里两种标题不一致。
- **语言下拉标出当前语言**。下拉里列出四种语言却不标当前所处的那一种，读者得打开菜单
  自己找——而条目是按声明顺序排的，位置也推不出来。现在用 VuePress 自己的 locale 解析
  规则比较，`/zh/guide/` 归属 `/zh/` 而不是 `/`。

### 文档

`README.md`、`使用文档.md`、`改进开发文档.md`（新增 §15–§16）、本文件，以及 docs 站的
配置参考 / 博客 / 阅读体验 / 测试 / 组件各页同步更新。

## [1.7.1] - 2026-09-30

这一版修的全是**肉眼可见、但自动化一直没测出来**的问题。共同成因是测试夹具关掉了代码高亮
器：真实的站点（本主题默认开启 Shiki）走的是另一套 DOM 形状，而夹具走的是简化形状 —— 差集
里恰好藏着三个缺陷。

### 修复

- **代码块有两个复制按钮**。每段代码同时挂着 `@vuepress/plugin-copy-code` 的图标按钮
  （右上角）和主题自己渲染的文字按钮（右下角），两者做同一件事。
  主题不再渲染自己的按钮，并删掉为它预留空间的 `pre { padding-bottom }`。
- **代码块的语言标签**被插件按钮盖住。标签原来定位在右上角 `z-index: 1`，插件按钮同位置
  `z-index: 5` —— 悬停时按钮把标签整个遮掉，而这正是读者看代码的时刻。标签移到**左上角**
  （GitHub 自身的做法）。
- **置顶徽标与标题挤在同一行**。徽标是 `<p>`、标题是 inline-block 的 `<a>`，两者作为兄弟
  节点共享一个行盒：徽标紧贴标题（唯一的"间距"是药丸自身的右内边距），`margin-bottom`
  完全无效（行内盒不会推开下一行），基线也不对齐，药丸比它标注的标题低几像素。
  改为 `display: flex` + `width: fit-content` + 8px 下边距，真正堆叠在标题上方。
- **`codeBlockLabel` / `codeBlockCopied` 会随按钮一起失去意义**。复制按钮归
  `@vuepress/plugin-copy-code`，因此这两个文案改由 `copyCodeLocales` 喂给插件的
  `locales` 选项 —— 否则删掉按钮就会让两个有文档的配置项变成"改了不生效"。
- **默认配置同时注册了两个代码高亮器**。`prismjs !== false` 与 `shiki !== false` 在什么都不
  写时**同时成立**，于是 `prismjs` 与 `shiki` 都注册、都处理同一段 fence。谁赢是竞态：主题
  自己的文档站拿到 shiki 的产物，全新消费者站点拿到 prismjs 的；输的那个也会把自己的属性
  打在代码块上。现在 `highlighterOf` 只选一个（默认 shiki，`shiki: false` 退回 prismjs，
  两个都关则不启用），并补了单测与集成断言。
- **代码块语言标签读取位置过窄**。它只从 `<code>` 上找 `language-*`，而 prismjs 把类放在
  外层 `div`、`<code>` 是空的 —— 于是**正确配置的站点上标签会静默消失**（标签是装饰性的，
  不报错、只是没有）。现在依次从 `<code>`、外层 `div`、`data-ext` 三处读取。

### 测试

修的是"夹具看不见的缺陷"，所以先补夹具本身：

- 夹具**开启 Shiki**（`themePlugins` 只保留 `prismjs: false`）。之前关掉高亮器意味着插件
  按钮从不渲染，那个重复按钮因此对整套浏览器测试隐形。
- 浏览器 34 → 36：断言每段代码**恰好一个**复制按钮、点击真的写入剪贴板（用 Playwright
  授予 `clipboard-read/write` 权限，而不是替换 `navigator.clipboard` —— 插件经由 VueUse
  读取，在页面 setup 时就已捕获该对象，事后替换会得到一个"什么都没测"的假绿）；断言语言
  标签的矩形与按钮矩形**不相交**；断言置顶徽标的底边在标题顶边之上、间距 ≥ 6px、宽度不
  铺满卡片。
- 集成测试改为断言**高亮后的**外壳（`div[class*="language-"] > pre > code` +
  `data-highlighter="shiki"`），此前它断言的是无高亮器的简化形状。
- 单测 32 → 33：`copyCodeLocales` 的每语言派生、单键本地化、显式覆盖优先。

四个新断言都做了**反向验证**：把对应缺陷改回去，测试确实变红。

## [1.7.0] - 2026-09-27

这一版把博客从"能列出、能推荐"补成"能一路读下去"：文章之间可以按列表顺序前后走通，
列表能带封面并标出置顶，标题锚点能一键复制永久链接。改动集中在阅读动线，默认行为对老站
完全向后兼容（新开关默认开，但只影响新增能力）。

### 修复

- **文章页的上一篇 / 下一篇落到了全局页面顺序**（核心修复）。文章页**没有侧边栏**，于是
  `resolvePageNav` 在侧边栏里找不到当前页、落到兜底分支 —— VuePress 页面集合的
  `prev`/`next`。那个顺序是**全站**顺序：包含每一个 locale、包含 `guide/`、包含生成的博客
  页面。读者在一篇文章底部点"下一篇"，可能跳到一份指南、甚至跳到另一种语言的文章。
  现在文章页改用**列表顺序**（置顶优先、其余时间倒序）—— 也就是 `usePosts()` 已经排好的
  同一份数组，由新增纯函数 `resolveBlogPostNav` 取相邻项。规则抽成纯函数后，
  `isPost: false` 时把控制权交回侧边栏分支，**文档页的翻页完全不受影响**（两套顺序不能
  互相抢）。

### 新增

- **文章卡片封面图**。frontmatter 里写 `cover`（回退 `image`，方便从别的主题迁移）即可在
  列表里渲染一张 2:1 裁切、`loading="lazy"` 的封面。相对路径走 `withBase`，所以部署在
  子路径（`/docs/`）下也能正确取图。封面是**装饰性**的（空 `alt`、不是链接），标题才是
  链接 —— 避免每张卡片多出一个重复锚点。紧凑列表（归档、相关文章）不渲染封面。
- **置顶标识**。`sticky` 此前只是把文章排到最前，读者只看到"有一篇不在时间序上"却不知
  原因。现在被置顶的文章会显示一个圆点 + `blog.sticky` 文案的徽标。
- **标题锚点复制永久链接**。点击标题旁的 `#` 会把该小节的**绝对 URL** 写入剪贴板（不是
  裸 hash —— 裸 hash 粘给别人会指向对方的页面），随后在锚点旁显示 `headingAnchorCopied`
  确认，2 秒后自动消失（同一时刻只保留一个）。hash 照常更新：点击没有被拦截，只是被观察。
  确认写在 `data-` 属性 + `::after` 上，因为锚点 DOM 归 markdown 渲染器所有、每次导航
  都会重建。渲染器没有输出 `.header-anchor` 的站点自然不触发。`headingAnchor: false` 关闭。

### 改进

- 新增本地化文案 `blog.sticky`（默认 `Pinned`）与 `headingAnchorCopied`（默认
  `Link copied`），中文文档站已补齐。
- 新增开关 `headingAnchor`（默认开）。
- 文章页的翻页区现在与相关文章区、页脚连成一段阅读收尾，顺序为：正文 → 相关文章 →
  上一篇/下一篇 → 页脚信息。

### 测试

- 单测 29 → 32：文章翻页的顺序 / 边界 / 路由拼写 / 非文章页惰性。
- 集成 31 → 36：文章按博客顺序翻页且不跨语言、文档页仍走侧边栏、置顶标识唯一、封面为
  装饰性懒加载、feed 顺序跟随列表顺序（不再假设纯日期倒序）。
- 浏览器 30 → 34：相邻文章点击真的跳转、中文文章只在本语言内翻页、置顶与封面在各宽度
  不撑破卡片、锚点点击复制绝对永久链接且 hash 照常更新。

## [1.6.0]

这一版围绕「已经发布、但没人看得见的东西」：RSS 订阅与 OGP/JSON-LD 一直在配置里写着，
却从来没产生过产物；日志全绿，站点看起来完全正常。

### 修复

- **RSS / Atom / JSON feed 从来不产出任何文件**（阻塞级，文档承诺的功能完全不存在）。
  `@vuepress/plugin-feed` 默认把三种格式全部关掉、等调用方显式打开，而主题只传了
  `hostname` —— 于是 `/rss.xml` 不存在，HTML 里也没有 `<link rel="alternate">`。
  README 与配置文档却写着「`hostname` 启用 SEO、sitemap 与 RSS」。现在主题默认打开 RSS
  （`themePlugins.feed.rss: false` 可关），Atom 与 JSON 保持按需开启。

- **feed 的 `locales` 选项不会继承站点级设置。** 插件把 `locales` 当作覆盖表：某个
  locale 的条目只带它自己打开的格式，缺失的不从顶层继承。于是「整站开 RSS + 为 `/zh/`
  声明 locale 外壳」得到英文 feed 而没有中文 feed。位locale 现在会继承站点级选项。

- **生成的博客页完全没有 OGP 与 JSON-LD。** `@vuepress/plugin-seo` 在自己的
  `onInitialized` 里遍历 `app.pages`，而 VuePress 按注册顺序调用钩子 —— 主题对象注册在
  自己的 `plugins` 之后，博客页面却是在主题的 `onInitialized` 里生成的，于是
  `/blog/`、每个标签页与归档页面被 SEO 插件「看漏」。同一原因也让 sitemap 与 feed
  拿不到这些页面。博客页生成改为一个注册在最前面的插件，快照组件的插件因此看到与主题
  相同的页面列表。

- **订阅源里塞进了整个文档站。** feed 插件的默认过滤器是「除落地页以外的每个页面」，
  对一个文档站意味着订阅者会在阅读器里收到整棵指南树、按最后一次提交排序。现在过滤
  走主题自己的「什么算一篇文章」（`blog: false` / `home: true` 依旧可退出），排序与
  文章列表一致：置顶优先、其次日期倒序。docguide 站实测从 23 条降到 6 条纯文章。

- **feed 的摘要与站点不一致。** 传入了 `getter.excerpt`，让订阅源复用列表页展示的那份
  `excerpt`（已在 Node 端降为纯文本），而不是另算一份。

- **每个生成的博客页共用同一段站点描述。** `/blog/`、每个标签页、归档页的
  `<meta name="description">` 全部回退到站点描述，十几个 URL 在爬虫与链接预览里长得
  一模一样。现在描述由页面自己的标题推导（`<标题> - <博客标题>`）；博客列表页的标题
  就是博客标题，所以改用 `intro`（没有则只用标题，避免出现 `博客 - 博客`）。

- **`searchPlaceholder` / `searchEmpty` 是死配置。** 两个键在默认 locale 数据里、在
  配置文档里都有，但没有任何代码读它们 —— 搜索插件有自己的文案表，静静地保持英文默认值。
  现在转发到插件的 locale；显式的 `search.locales` 仍然优先。

- **没有 canonical URL。** 同一页面通过带/不带尾斜杠、或镜像域名可以有两个地址，会被
  收录两次。现在按部署域名生成 canonical。

- **SEO 的结构化数据与页面署名可能不一致。** 顶层的 `author` 选项现在也传给 SEO 插件，
  JSON-LD 的 `author` 与读者看到的署名因此来自同一处。

### 新增

- **相关文章（`GithubRelatedPosts`）。** 文章末尾按共享标签排序的相关文章，默认最多 3 篇。
  - 只在**同一 locale** 内匹配：标签名不是 locale（`shared` 在 `posts/` 与 `zh/posts/`
    可以指两件事），跨过去就会把中文文章链到无关的英文文章 —— 与标签归档已有的那层
    防护同一个道理。
  - 没有标签、不是文章、或站点关掉时整块不渲染，而不是留一个空标题。
  - 排序函数 `relatedScore` 是纯函数，单测直接覆盖；`NaN` 权重会回退而不是让比较器
    静默失效。
  - 选项：`relatedPosts: false` 关闭；`relatedPosts: { title, limit, tagWeight }` 调整。
    Frontmatter 里 `relatedPosts: false` 可关掉单页。

- `themePlugins.feed` 现在支持 `rss` / `atom` / `json` 三个格式开关（透传给插件），
  并新增了对 RSS 的默认开启。

### 变更

- 版本号 `1.5.0` -> `1.6.0`。
- fixture 站点打开了 seo / sitemap / feed，并新增一篇与现有中文文章共享标签的文章，
  以及一篇相关文章可见的英文用例 —— 这三类问题只有真去读产物才看得见。

### 修复（第二轮：打包与安装）

- **`vuepress-theme-github/client` 这个入口在消费者站点里解析不了。**
  `src/client/components/page/index.js` 的 14 个导出全部写成 `'./GithubXxx.vue'`，而
  那些 `.vue` 文件在**上一级目录** `src/client/components/`。仓库里没有任何一条路径会
  解析到它们：`npm run build` 只是把 `src/` 原样拷成 `lib/`（不解析 import），ESLint
  只做语法分析，主题自己的 layouts 直接 import 相邻的 `.vue` 文件。于是打包发布后，
  消费者只要用了文档里教的那一行：

  ```
  import { GithubPostList, usePosts } from 'vuepress-theme-github/client'
  → [UNRESOLVED_IMPORT] Could not resolve './GithubNavbar.vue' in
       node_modules/vuepress-theme-github/lib/client/components/page/index.js
  ```

  `GithubPostList`、`GithubPagination`、`GithubTagIndexLayout`、`usePosts` 等全部受影响，
  也就是 `docs/guide/blog.md` 与 `docs/components/README.md` 教的手写列表、手写分页
  用法装到消费者站点里构建不过。14 条路径已改为 `../GithubXxx.vue`。
- **从 Git 安装会得到装不起来的包。** `npm install git+https://.../vuepress-theme-GitHub.git`
  时 npm 只执行仓库里的 `prepare`，而本仓库只有 `prepublishOnly` —— 消费者拿到的是
  `src/`，没有 `lib/`，而 `main` / `exports` 全部指向 `./lib/...`。安装过程本身成功、
  无报错，之后每一次 import 都失败。已补 `prepare: node scripts/build.mjs`（与
  `prepublishOnly` 同一条构建，重复执行无害）。

  这两条都不是回归，而是**与 1.5.0 同一时期、同样只在包外才看得见**的缺陷：它们只在
  消费者侧或 Git 安装路径上成立，仓库内所有测试跑的都是主题自身，所以此前一直是绿的。
  集成层的 barrel 图断言与「装完自检」脚本已随这一版一起进来，反向验证过会变红。

### 修复（第三轮：打包发行前复查）

- **多语言站点的非默认语言订阅源静默消失。** `@vuepress/plugin-feed` 把
  `locales` 当作**覆盖表**：某个 locale 的条目只带它自己打开的格式，不从顶层继承。
  `1.6.0` 已经让每个 locale 都带上站点级开关，但**只有当站点在主题选项里声明过
  `locales` 时才成立** —— 一个只声明了根语言、其余语言靠 VuePress 的 `locales` 提供的
  站点，表里会缺条目，那些语言的 feed 一个文件都不产出，日志里只有一行 `added N pages
  in locale /`，没有报错、没有警告。本轮补齐并加了单测，反向验证会红。

  一并说明两处**不是** bug 的地方，避免被误当成回归：生成的条目里不带 `hostname`
  是正确的（插件在展开 locale 条目**之后**才应用站点级 `hostname`），带的格式开关
  也不会覆盖站点级默认值；这两点都在单测里写成了断言，而不是靠注释约定。

### 测试

- 单元 29（新增 `relatedScore` 的排序与退化用例、feed locale 表覆盖性）、集成 31（新增生成页描述唯一性、
  生成页 SEO 标签、feed 只含文章且按日期倒序、locale feed 不越界、相关文章不跨 locale）、
  浏览器 30（新增相关文章块的渲染、数量上限、导航与「文档页没有该块」），全部通过。

## [1.5.0]

### 修复（第一轮：配置与接线）

- **npm 包无法安装**（阻塞级）。`package.json` 的 `postinstall` 会执行
  `scripts/ensure-rolldown-binding.mjs`，但 `files` 只列了 `lib` / `templates` /
  `CHANGELOG.md` —— `scripts/` 没被打进 tarball。任何消费者执行 `npm install` 都会在
  `postinstall` 阶段直接失败：
  `Cannot find module '.../node_modules/vuepress-theme-github/scripts/ensure-rolldown-binding.mjs'`。
  仓库内测不出来，因为仓库里那个文件一直都在。已把该脚本加入 `files`，并把
  `postinstall` 改成脚本缺失时静默跳过（对历史版本与残缺依赖树都安全）。
  新增单测断言 `postinstall` 引用的文件必须在 `files` 里，防止再次回归。
- `CHANGELOG.md` 中 `WAuthor` 被错记进 `1.1.0` —— 它实际由 `1.2.0` 引入，
  `v1.1.0` 标签中并不存在该文件。已按事实更正。
- 文档站 `docs/.vuepress/config.js` 的 `repo` 仍是占位符 `example/vuepress-theme-github`，
  页脚「在 GitHub 上编辑此页」指向 404。已改为真实仓库地址。
- **嵌套 locale 下的链接解析**（核心修复）。`resolveHref` 先把路径推断成路由、再补语言
  前缀，前缀因此被拼进了路径中间：`/zh/` 里写的 `/guide/` 变成 `/guide/zh/`，路由表里
  没有这个页面。现在前缀在推断**之前**加上，`inferRoutePath` 拿到的是完整的源码路径。
- **侧边栏在嵌套 locale 下匹配不到自己的配置。** 按路径前缀选取侧边栏配置时只比较了
  路由与 key，而推荐写法是 key 不写语言前缀（`/guide/`）而路由带（`/zh/guide/`），
  于是整个侧边栏落到 `'/'` 分支或为空。现在两种拼法都会比较。
- **`WCardList`、`WCards`、`WStep`、`WSteps` 没有全局注册。** 文档让用户直接在
  markdown 里使用它们，但 `components/index.js` 漏了导出，运行时
  “Failed to resolve component”，页面上那块是空的 —— 而构建日志照样打印 `success`。
- **标签归档没有分页。** 主页有 `/blog/page/2/`，标签页却把全部文章塞进一页，而客户端
  按 `perPage` 切片，超出部分在任何地方都看不到。标签页现在与列表页共用同一段分页逻辑。
- **标签页第 2 页被读成一个叫 `2` 的标签。** 路由 `/blog/tags/release/page/2/` 的
  最后一段是页码，不再当作标签名。
- **两个标签可能塌到同一个归档。** 新增 `assignTagSlugs`，并在客户端 payload 里下发
  标签→slug 映射，链接与生成的目录出自同一个字符串，而不是两套实现碰巧一致。
- **首次访问时深色模式闪白。** 系统偏好深色且用户从未手动切换时，`onMounted` 会采用
  系统偏好；`localStorage` 访问加了容错（Safari 隐私模式会抛），并监听 `storage`
  事件让多个标签页保持一致。
- **移动端抽屉没有焦点管理。** 现在是 `role="dialog"` + `aria-modal`：打开时焦点移入、
  `Tab` 在内部循环、`Escape` 关闭并把焦点还给触发按钮。
- **下拉菜单只能再点一次按钮关闭。** 补上 `Escape` 与点击外部关闭（`Escape` 不会连带
  关掉抽屉）。
- **`WRepoCard` 会把非 GitHub 的仓库地址重写成 github.com**，`gitlab.com/a/b` 跳到不
  存在的页面。没有 scheme 的值现在按当前站点解析。
- **阅读时间的词数统计**把 HTML 实体（`&amp;` 数成 `amp`）、标签属性里的查询串与
  `script`/`style` 内容都算了进去。
- **写死的英文文案**：翻页区域、面包屑、代码复制按钮、归档空状态都改走 locale 选项。

### 新增

- **阅读进度条**：页面顶部 2px 进度，宽度由一个 CSS 变量直接写入元素样式，滚动期间
  不触发任何 Vue 重渲染；`progressBar: false` 关闭。
- **代码块语言标签与复制按钮**：右侧显示 fence 声明的语言，右下角一键复制。锚点在
  `pre > code` 上，因此有没有代码高亮器都能工作；复制用事件委托，一页 200 个片段也只有
  一个监听器。`codeBlockLanguage: false` 关闭。
- **字数**：文章卡片在阅读时间旁边显示字数，与阅读时间来自构建期同一趟统计，
  `blog.words` 定制文案。
- **新的 locale 选项**：`paginationLabel`、`breadcrumbLabel`、`codeBlockLabel`、
  `codeBlockCopied`、`archiveMonths`、`noDatedPosts`、`blog.words`。
- 新增文档：[使用文档](./使用文档.md)（面向使用者）与
  [改进开发文档](./改进开发文档.md)（面向维护者，逐条记录本版的修改与原因）。
- `docs/guide/releasing.md`：发版流程文档（版本增量规则、发布前最低验证、`npm pack`
  消费者实测）。
- `docs/guide/development.md` 补充「新增一个组件」「排查构建问题」两节。

### 修复（第二轮：页面位置与残留问题）

这一轮的共同特征是**构建日志全绿、静态检查全过，但页面上是坏的**。它们只在把产物放进
真浏览器、逐项量位置与可见性时才现形。

- **粘性导航栏完全失效**。`html`/`body` 上的 `overflow-x: hidden` 使它们成为滚动容器，
  在其内部的 `position: sticky` 于是改为相对它们吸附 —— 往下滚，导航栏跟着滚走。
  改用 `overflow-x: clip`：同样裁掉横向溢出，但不建立滚动容器。
- **每个锚点落点偏低 76px**。标题上的 `scroll-margin-top` 与根元素上的
  `scroll-padding-top` 设成了同一个值，而**两者会相加**；加上导航栏自身占位，
  点目录里的「发布」实际停在上一节的画面上。现在偏移只保留在标题的
  `scroll-margin-top` 一处。
- **页内目录的滚动高亮永远慢一格**。高亮阈值用 `--github-navbar-height + 8` 自己算，
  而锚点真正的落点是 `scroll-margin-top`（`+ 12`）；差出的几像素让刚跳到的标题够不到
  自己的阈值，于是选中了上一个。现在阈值直接读标题的 `scroll-margin-top`，不再抄算式。
- **404 页没有 `<h1>`、没有 skip link、`<main>` 没有 `id`**。它是照着主布局「简化」
  出来的，恰好把 skip link 的目标删掉了 —— 而 404 是读者从失效链接最常到达的页面。
  已补齐三者，并给装饰性的 `404` 数字加 `aria-hidden`。
- **首页没有 `main` 地标**。首页走的是另一条渲染分支，绕过了 `<main>`，于是它的
  skip link 指向一个不存在的 id，第一个 Tab 什么都不会发生。
- **贡献者渲染成空锚点**。git 插件给的字段是 `{ name, username, email, commits }`，
  而模板读的是 `username` / `avatar` —— 有些托管平台（CNB）两者都不提供，结果是
  `<a title="">` 加一个 0×0 的可聚焦元素。现在名称回退到 `name`/`email`，头像缺失时
  用首字母占位，并改用 `<span>`（没有 `href` 的 `<a>` 本就不是链接）。
- **每个页面有两个返回顶部按钮**。主题自带一个，同时启用了
  `@vuepress/plugin-back-to-top`，两者叠在一起；插件那个不由本主题设计样式，显示为
  一个没有底色的裸箭头。已移除该插件依赖，`themePlugins.backToTop: false` 语义不变。
- **`author.links` 在页脚与 `WAuthor` 里渲染结果不同**。两处各有一份过滤规则，且已经
  漂移（页脚会丢掉只有 `link` 的条目）。抽成共享的 `resolveAuthorLinks`。
- **导航栏在 320px 下溢出 49px**。品牌标题不收缩，把配色切换与菜单按钮挤出了右边缘；
  由于 `overflow-x` 又把滚动条一起藏了，这个控件实际上不可达。
- **`WSteps` 的序号在服务端渲染里全部是「1」**。编号由每个 `WStep` 在 `onMounted` 里向
  容器索取，而服务端渲染字符串时 `onMounted` 不会执行，于是四个步骤在 HTML 里都是 `1`，
  只有 hydration 之后才变成 `1/2/3/4` —— 每个用到 `WSteps` 的页面都有 hydration 不一致。
  改为渲染期发号（`provide` 一个在 `setup` 中就调用的函数），服务端与客户端在文档顺序上
  一致，产物即最终结果。
- **组件正文从未被当作 markdown 渲染**。写在 markdown 里的组件被整体交给 Vue，正文因此
  没进过渲染器：**全站 43 处** `WNote` / `WCard` / `WDetails` 把作者写的源码原样显示给
  读者（`\`themePlugins\`` 和 `**加粗**` 带着反引号与星号）。新增
  `src/node/utils/inlineComponentBody.js`，在**解析之前**改写源码，所以单段、多段、列表、
  代码围栏、标题都能统一处理 —— 在 token 层做不到，因为正文里的空行会把它拆成多个互不
  相邻的 token。代码围栏内的缩进会原样保留。

### 变更

- 页内目录的滚动处理合并进 `requestAnimationFrame`，长文档每帧最多测量一次布局。
- 打印样式集中到 `print.scss` 一处，并补上链接地址、代码折行与分页避断。
- 主题在 `app.config.globalProperties` 上暴露 `$resolveHref`。
- 移除 `@vuepress/plugin-back-to-top` 依赖（功能由主题自带）。
- 版本号 `1.2.0` -> `1.5.0`。

### 测试

- 单元 26、集成 26、浏览器 28，全部通过；`.cnb.yml` 里四层按序全跑。
- **浏览器层接进 CI。** 之前它只在本地跑，而这一轮的 6 个问题里有 5 个只有它能看见。
- **修掉浏览器层自身的两个假绿**：
  - 横向溢出断言用的是 `scrollWidth`，而它会被 `overflow-x: hidden` 一并截断，
    因此永远不会失败。改为遍历所有渲染盒，跳过自带滚动条的容器（代码块、宽表格），
    并单独断言导航栏里的每个可见控件都在视口内。
  - 浏览器层只读 `dist/`、**不重新构建**，所以改完源码直接跑它测的是上一次的产物。
    现在加了 mtime 守卫：产物比 `src/` 旧就直接报错退出。
- fixture 站新增带 `C++` 标签的文章、没有语言的代码 fence，以及一篇专门的
  `guide/long.md` —— 位置类断言需要比视口更长的页面，短页面上「差一格」根本不成立。
- 新增 `guide/components.md`：断言组件正文被渲染成 markdown、步骤序号在服务端产物里
  正确递增、以及**没有任何组件渲染出嵌套的 `<a>`**（链接卡片里再放一个链接是无效 HTML，
  浏览器会重排节点，表现为 hydration 不一致）。
- 每个新修复都做了反向验证：把 bug 放回去，确认对应的测试真的红。

## [1.2.0] - 2026-09-25

### 修复

- **EdgeOne Makers 部署失败**（核心修复）。EdgeOne 的构建容器预装 Node 最高只到
  `22.11.0`，而 Vite 8 依赖的 rolldown 原生绑定以 optionalDependency 分发、声明
  `engines.node >= 22.12.0`。npm 会因此在安装时**静默跳过**该绑定，构建阶段随即抛出
  `Cannot find module '../rolldown-binding.linux-x64-gnu.node'`，整个部署失败。
  - 新增 `scripts/ensure-rolldown-binding.mjs`：安装后与构建前检测原生绑定，缺失就按当前
    平台显式补装（直接安装可绕开 optional 的 engines 跳过）。同时挂在 `postinstall` 与
    `build` / `docs:build` / `docs:dev` 上，宿主用 `--ignore-scripts` 也拦不住。
  - `edgeone.json` 的 `nodeVersion` 由未预装的 `22.20` 改为预装列表内的 `22.11.0`，
    `outputDirectory` 明确为 `./docs/.vuepress/dist`。
- **CNB 推送不会触发 EdgeOne 部署**。CNB 原生不支持 Webhook，导入仓库后 EdgeOne 的
  Git 集成收不到事件。`.cnb.yml` 新增 `notify-edgeone` 阶段转发推送事件。

### 新增

- **`WAuthor` 组件**：头像、名称、简介与一组联系方式，全局注册，markdown 直接可用。
- **主题选项 `author` / `authorLabel`**：声明一次，全站页脚与首页复用。`author` 为
  `null` 时页脚不显示作者区块，对现有站点零影响。
- 文档站接入：`/about/` 页、首页作者区块、导航栏「关于」入口。
- `.cnb.yml` 新增 `deploy-edgeone` 阶段：在 CNB 的 `node:22.20` 中构建，再用
  `edgeone` CLI 把静态产物直传到 EdgeOne Makers，彻底绕开平台构建环境的 Node 版本限制。
  需要仓库密钥 `EDGEONE_API_TOKEN`（可选 `EDGEONE_PROJECT_NAME`）；未配置时自动跳过。
- `docs/guide/deployment.md` 补充 EdgeOne 专项排障与两条部署路径。
- `docs/guide/configuration.md` 补「作者选项」，`docs/components/content.md` 补
  `WAuthor` 用法。

### 变更

- `engines.node` 由 `>=22.18.0` 放宽到 `>=22.11.0`，以覆盖 EdgeOne Makers 预装 Node 的上限。
- CI 安装命令由 `npm install` 改为 `npm ci`，与 EdgeOne 保持一致。
- `package-lock.json` 与 `package.json` 版本重新对齐（此前 lock 停在 `1.0.0`）。

### 取舍说明

- `author.links[].link` 只有是绝对 URL（`http://` / `https://`）时才渲染成外链。
  QQ 群号不是网址，若照直塞进 `href` 就是一个点不动、复制出来还是错的死链 ——
  这类条目渲染为纯文本。

## [1.1.0] - 2026-09-25

### 新增

- 项目 Logo：裁掉留白并将白底转透明后接入导航栏、首页 Hero 与文档站，另生成
  `logo-favicon.png` 作为浏览器标签页图标。
- 补齐 npm 包元数据：`repository` / `homepage` / `bugs` / `author`。

### 变更

- 版本号 `1.0.0` -> `1.1.0`。
- `description` 中文化，与已中文化的 README / 文档站保持一致。
- 删除已无引用的占位图标 `logo.svg`（从 GitHub Primer 抄来的 Octocat）。

## [1.0.0] - 2026-09-25

### 新增

- 首个正式版：完全独立实现的 VuePress 2 仿 GitHub 主题。
- 仓库式头部、多级侧边栏、Readme 排版、页内目录、上一页/下一页、页脚编辑链接与贡献者。
- 博客：从 `/posts/` 收集文章，按日期倒序，构建期生成标签页、标签总览与归档，支持分页。
- Frontmatter 驱动的首页（Hero / actions / features）。
- 组件库：`WCard`、`WCardList`、`WSteps`、`WStep`、`Badge`、`WNote`、`WDetails`、
  `WMark`、`WRepoCard`、`FriendLinks`，全局注册。
- 浅色与深色配色（GitHub Primer），跟随系统偏好并可手动切换、持久化。
- 多语言：每个 locale 拥有自己的头部/侧边栏/博客路由与 UI 文案。
- 无障碍：skip link、landmark、带标签的控件、可见焦点、可 `Escape` 关闭的移动端抽屉、
  `prefers-reduced-motion` 兜底。
- 四层测试：ESLint、纯函数单测、fixture 站点集成测试、Chromium 实跑。

[Unreleased]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.6.0...HEAD
[1.6.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.5.0...v1.6.0
[1.5.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.2.0...v1.5.0
[1.2.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.1.0...v1.2.0
[1.1.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.0.0...v1.1.0
[1.0.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/tags/v1.0.0
