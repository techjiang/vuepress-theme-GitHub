# 更新日志

本文件记录 `vuepress-theme-github` 各版本的变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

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

[1.5.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.2.0...v1.5.0
[Unreleased]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.5.0...HEAD
[1.2.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.1.0...v1.2.0
[1.1.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.0.0...v1.1.0
[1.0.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/tags/v1.0.0
