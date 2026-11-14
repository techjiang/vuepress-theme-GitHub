# 安装与使用

从零搭一个能跑的站点，装完就能 `docs:dev`。已经有一个 VuePress 站点的话，直接从
[第 3 步](#_3-安装主题) 开始。

## 环境要求

| 要求 | 版本 | 说明 |
| --- | --- | --- |
| Node.js | **>= 22.18.0** | `vuepress@2.0.0-rc.31` 自身的下限；主题 `engines` 声明 `22.11.0` 是为了覆盖 EdgeOne Makers 这类预装 Node 偏低的托管环境 |
| 包管理器 | npm 10+ / pnpm 9+ / yarn 4+ | 本文用 npm |
| VuePress | **`2.0.0-rc.31`** | 主题只对这个版本测过，见[版本兼容性](#版本兼容性) |

```bash
node -v   # v22.18.0 或更高
```

<WNote type="warning" title="Node 别踩在 22.12 以下">
  Vite 8 依赖的 rolldown 原生绑定声明 `engines.node: ^20.19.0 || >=22.12.0`，npm 在
  更早的 Node 上会**静默跳过**它，构建阶段才报 `Cannot find module '../rolldown-binding…node'`。
  主题内置 `scripts/ensure-rolldown-binding.mjs` 兜底，但把 Node 升上去才是正解。
</WNote>

## 1. 创建目录

```bash
mkdir my-site
cd my-site
git init
npm init -y
```

## 2. 安装 VuePress 与打包工具

`vue` 与 `vuepress` 都由**你的站点**安装，主题不替你锁定版本。

```bash
npm i -D vuepress@2.0.0-rc.31 vue vuepress-theme-github @vuepress/bundler-vite@2.0.0-rc.31
```

用 pnpm 时要额外确认 `vue` 是直接依赖（peerDependency 在 pnpm 的严格模式下不会自动提升）：

```bash
pnpm add -D vuepress@2.0.0-rc.31 vue vuepress-theme-github @vuepress/bundler-vite@2.0.0-rc.31
```

用 Yarn 2+ 时在 `.yarnrc.yml` 里关掉 PnP，否则 VuePress 找不到主题：

```yaml
nodeLinker: node-modules
```

## 3. 安装主题

上一步已经装上了。单独装（或升级）时：

```bash
npm i -D vuepress-theme-github@latest
```

> `vuepress` 是 peerDependency —— 主题不会和你的 VuePress 版本打架。

## 4. 配置构建脚本

```json
{
  "scripts": {
    "docs:dev": "vuepress dev docs",
    "docs:build": "vuepress build docs"
  }
}
```

## 5. 配置 .gitignore

```bash
echo 'node_modules' >> .gitignore
echo 'docs/.vuepress/.cache' >> .gitignore
echo 'docs/.vuepress/.temp' >> .gitignore
echo 'docs/.vuepress/dist' >> .gitignore
```

## 6. 配置主题

```js
// docs/.vuepress/config.js
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from 'vuepress-theme-github'

export default defineUserConfig({
  bundler: viteBundler(),
  lang: 'zh-CN',
  title: '我的项目',
  description: '一句话说明这个项目在做什么',
  theme: githubTheme({
    repo: 'https://github.com/you/your-repo',
    docsDir: 'docs',
    docsBranch: 'main',
    navbar: [
      { text: '指南', link: '/guide/' },
      { text: '博客', link: '/blog/' },
    ],
    sidebar: {
      '/guide/': ['/guide/README.md', '/guide/setup.md'],
    },
    blog: { perPage: 10 },
  }),
})
```

`lang` 建议显式写。它能决定页面的 `<html lang>`、RSS 的 `language` 与
`@vuepress/plugin-seo` 的 `og:locale`。

## 7. 创建首页

```bash
mkdir -p docs
```

```md
<!-- docs/README.md -->
---
home: true
hero:
  name: 我的项目
  text: 只做好一件事
  tagline: 并且在一个像仓库一样的文档站里告诉你怎么做。
  actions:
    - text: 开始使用
      link: /guide/
      theme: brand
---
```

不写 `home: true` 也完全能用：那样 `docs/README.md` 就是一篇普通的文档页。

## 8. 启动

```bash
npm run docs:dev      # http://localhost:8080，markdown 热更新
npm run docs:build    # 产物在 docs/.vuepress/dist
```

## 目录结构

```
docs/
├── .vuepress/
│   └── config.js
├── posts/            # 博客文章，一篇一个 markdown 文件
├── guide/
│   ├── README.md
│   └── setup.md
└── README.md         # 首页（frontmatter 里写 `home: true`）
```

`posts/` 下的页面会被自动收集：主题生成博客列表、每个标签一个页面、标签总览与归档，
无需手工登记。见[博客](/guide/blog.md)。

<WSteps>
<WStep title="装依赖">
`vuepress` + `vue` + `vuepress-theme-github` + `@vuepress/bundler-vite`。
</WStep>
<WStep title="写配置">
`.vuepress/config.js` 里 `githubTheme()`，`lang` 别省。
</WStep>
<WStep title="放内容">
落地页 `home: true`，文章丢进 `posts/`。
</WStep>
<WStep title="跑起来">
`vuepress dev docs`。
</WStep>
</WSteps>

## 版本兼容性

| 主题 | VuePress | Node |
| --- | --- | --- |
| `2.5.x` | `2.0.0-rc.31` | `>= 22.18.0`（构建）/ `>= 22.11.0`（`engines` 下限） |
| `2.0.x` | `2.0.0-rc.31` | 同上 |
| `1.x` | `2.0.0-rc.31` | 同上 |

`vuepress` 还在 rc 阶段，小版本之间会有破坏性改动。主题只对 `2.0.0-rc.31` 跑过四层
测试，换版本请一并跑一次 `npm run docs:build`。

## 从 Git 仓库安装

想试未发布的分支：

```bash
npm i -D github:techjiang/vuepress-theme-GitHub
```

包里的 `prepare` 脚本会在安装后构建 `lib/`（源码是纯 ESM 与 `.vue`，没有编译步骤，
只是复制），所以 Git 安装不需要你手工 `npm run build`。

## 更新

```bash
npm i -D vuepress-theme-github@latest   # 主题
npx vp-update                            # VuePress 生态一起升
```

升级后跑一次 `npm run docs:build`。破坏性变更写在 [CHANGELOG](./../CHANGELOG.md) 里，
`major` 版本务必读一遍。

## 下一步

- [使用文档](/guide/usage.md) —— 从第一页到成品站点的完整走查
- [配置参考](/guide/configuration.md) —— 主题理解的每一个选项
- [部署](/guide/deployment.md) —— 静态托管与常见失败
