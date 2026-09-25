# 更新日志

本文件记录 `vuepress-theme-github` 各版本的变更。

## 1.2.0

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

- `.cnb.yml` 新增 `deploy-edgeone` 阶段：在 CNB 的 `node:22.20` 中构建，再用
  `edgeone` CLI 把静态产物直传到 EdgeOne Makers，彻底绕开平台构建环境的 Node 版本限制。
  需要仓库密钥 `EDGEONE_API_TOKEN`（可选 `EDGEONE_PROJECT_NAME`）；未配置时自动跳过。
- `docs/guide/deployment.md` 补充 EdgeOne 专项排障与两条部署路径。

### 变更

- `engines.node` 由 `>=22.18.0` 放宽到 `>=22.11.0`，以覆盖 EdgeOne Makers 预装 Node 的上限。
- CI 安装命令由 `npm install` 改为 `npm ci`，与 EdgeOne 保持一致。

## 1.1.0

- 版本号 `1.0.0` -> `1.1.0`，`description` 中文化，补齐 `repository` / `homepage` / `bugs` / `author` 元数据。
- 新增 `WAuthor` 组件与全站作者信息。

## 1.0.0

- 首个正式版：完全独立实现的 VuePress 2 仿 GitHub 主题，含文档站、博客、frontmatter 首页、
  组件库、多语言、无障碍与三套测试（单元 / 集成 / 浏览器）。
