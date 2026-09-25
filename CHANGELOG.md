# 更新日志

本文件记录 `vuepress-theme-github` 各版本的变更。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 新增

- `docs/guide/releasing.md`：发版流程文档（版本增量规则、发布前最低验证、`npm pack`
  消费者实测）。
- `docs/guide/development.md` 补充「新增一个组件」「排查构建问题」两节。

### 修复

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

[Unreleased]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.2.0...HEAD
[1.2.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.1.0...v1.2.0
[1.1.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/compare/v1.0.0...v1.1.0
[1.0.0]: https://cnb.cool/asoe/TechSauce/vuepress-theme-GitHub/-/tags/v1.0.0
