# 部署

主题是普通的 VuePress 2 主题，所以文档站的部署方式和任何 VuePress 站点一样：先构建，
再托管 `docs/.vuepress/dist` 目录。

```bash
npm install
npm run docs:build  # 先把主题构建到 lib/，再把站点构建到 docs/.vuepress/dist
```

`docs:build` 会先构建主题，所以宿主只需要这一条命令：

```
install:  npm ci
build:    npm run docs:build
output:   docs/.vuepress/dist
```

仓库根目录下的 `edgeone.json` 把这四项写死了，EdgeOne Pages 会自动读取，
所以控制台里不用再手填：

```json
{
  "$schema": "https://edgeone.ai/schema/edgeone.json",
  "installCommand": "npm ci",
  "buildCommand": "npm run docs:build",
  "outputDirectory": "docs/.vuepress/dist",
  "nodeVersion": "22.20"
}
```

## 安装命令

无论用什么平台，构建都必须从仓库根目录运行，并且必须在构建**站点**之前先构建**主题**。
`docs/.vuepress/config.js` 从 `../../lib/node/index.js` 导入主题，而 `lib/` 是生成物
—— 它没有被提交。这也是 `docs:build` 写成 `node scripts/build.mjs && vuepress build
docs`、而不是裸 `vuepress build docs` 的原因。

顺序很重要。在全新检出上单跑 `vuepress build docs`，在渲染任何东西之前就会失败：

```
[UNRESOLVED_IMPORT] Could not resolve '../../lib/node/index.js' in docs/.vuepress/config.js
```

重复构建是无害的 —— `scripts/build.mjs` 会整体替换 `lib/`。如果宿主需要分开的构建
命令，`npm run build && npm run docs:build` 等价且依然正确。

`npm ci` 需要 lockfile 与 `package.json` 同步。如果你手工改过依赖，先跑一次
`npm install` 并提交更新后的 `package-lock.json`。

## 静态托管

生成物是纯 HTML、CSS 与 JS，所以任意静态托管都能用：

| 宿主 | 需要设置 |
| --- | --- |
| EdgeOne Pages | install `npm ci`，build `npm run docs:build`，output `docs/.vuepress/dist`，Node **22.18+** |
| Vercel | 同样的命令，输出目录 `docs/.vuepress/dist` |
| Netlify | 同样的命令，发布目录 `docs/.vuepress/dist` |
| GitHub Pages | 跑 `npm run docs:build`，把 `docs/.vuepress/dist` 发布到 Pages 分支 |
| 任意 Web 服务器 | 把 `docs/.vuepress/dist` 拷到站点根目录 |

## 会压坏静态构建的三件事

下面三种失败覆盖了绝大多数「VuePress 仓库接上宿主 Git 集成后构建失败」的情况。

### 1. 平台报 `CNB not authorized`

宿主读不到仓库。这是凭据问题，不是代码问题：私有 CNB 仓库需要用访问令牌把宿主连上 CNB
（对仓库有读权限即可），或者把仓库设为公开。构建根本没真正开始，所以仓库里改不动。

### 2. 从 `main` 分支构建失败

请确认部署分支上确实有 `package.json`。如果宿主报 `No package.json found` 或
`Could not read package.json`，说明部署根目录指到了子目录（比如 `docs`），而不是仓库
根。根目录填仓库根。输出目录固定是 `docs/.vuepress/dist`。

### 3. 缺少 `lib/` 导致的构建失败

`docs/.vuepress/config.js` 从 `../../lib/node/index.js` 导入。`lib/` 在 `.gitignore`
里，所以构建命令是裸 `vuepress build docs` 的宿主会因为找不到主题而失败，报
`Could not resolve '../../lib/node/index.js'`。

`npm run docs:build` 已经先构建了主题。只有把命令覆盖成 `vuepress build docs` 的宿主
才会踩到 —— 那里也用 `npm run docs:build`，或在前面加上 `npm run build`。

## Node 版本

构建需要 **Node 22.18 或更新**。这是 VuePress `2.0.0-rc.31` 自己声明的下限，而 Vite 8
与 `@vueuse/core` 把传递依赖抬到了至少 Node 20.19，所以更旧的运行时会在 `npm install`
阶段就失败，主题还来不及构建。`package.json` 在 `engines` 里声明了同一条下限，CI 固定在
`node:22.20`。

在平台设置里指定 Node 版本，或在仓库里用 `.nvmrc` 固定：

```
22.20
```

## SPA fallback

站点是带预渲染 HTML 的单页应用。每个生成的路由都会写出真实文件（`/guide/` 变成
`guide/index.html`，`404.html` 也会生成），所以通常不需要重写规则。如果你的宿主只提供
精确的文件路径，加一条指向 `/404.html` 的兜底，让未知 URL 渲染主题的 404 页面。
