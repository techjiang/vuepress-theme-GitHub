# 测试

不用安装测试框架，也不用写配置：所有测试都是跑在公开入口上的普通 Node 脚本。

```bash
npm run lint          # ESLint，flat config
npm test              # 纯函数单测
npm run test:build    # 构建 fixture 站点并断言产物
npm run test:browser  # 在 Chromium 中实跑构建产物
npm run test:all      # 以上四层按序全跑
```

`npm run test:browser` 需要先在本地准备一次浏览器：

```bash
npx playwright install chromium
```

## 各层分别拦什么

| 层 | 文件 | 拦的问题 |
| --- | --- | --- |
| Lint | `eslint.config.js` | 无用代码、Vue 模板写法错误 |
| 单测 | `scripts/test.mjs` | 纯逻辑错误：链接解析、slug、locale 匹配、标题树、阅读时间 |
| 集成 | `scripts/test-build.mjs` | 接线错误：页面生成到了错误的 locale 下、链接指向没人创建的路由、标签链接逃出自己的 locale |
| 浏览器 | `scripts/test-browser.mjs` | 运行时错误：hydration 不一致、目录永远不高亮、抽屉不响应 Escape、配色图标与已绘制主题不符 |

分层是刻意的。构建打印 `success` 也可能生成了一个没人链接的页面；链接正确的页面也可能
在客户端抛错。每一层负责上一层覆盖不到的部分。

## fixture 站点

`test/i18n/` 是一个小站点，含一个嵌套 locale，并且挪走了自己的博客。这个形状刻意做得
别扭，因为它正是会压坏 locale 处理的形状：

```
test/i18n/docs/
├── posts/          # 3 篇文章，标签：shared / english
├── guide/
└── zh/
    ├── posts/      # 2 篇文章，标签：shared / C++ / 中文标签
    └── guide/
```

集成测试断言的其中几条：

- 根 locale 列表**不含**中文文章，尽管 `/zh/posts/one.html` 同样以 `/` 开头
- `shared` 在两个 locale 中都存在，内容各不同，而不是一方偷走另一方的归档
- `C++` 与非 ASCII 标签各自得到一个可访问的归档
- 每个生成页面里的每个内链都指向真实存在的路由
- 某个 locale 内的标签链接永不指向另一个 locale 的归档
- 文章以 `<time>` 元素展示日期，并显示阅读时间

## 测试你自己的改动

`scripts/test.mjs` 是一串扁平的 `test('名称', fn)` 调用，加一条用例就是一行。优先测试
纯函数而不是组件：「能用」与「看起来能用」的分界线通常就是一个小函数，而它们正是
fixture 站点端到端压到的东西。

发布前的完整检查清单见[发版](/guide/releasing.md) —— 四层测试只是其中一步，
`npm pack` 的消费者实测同样不能省。
