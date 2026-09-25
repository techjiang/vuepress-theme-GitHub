# 内容组件

## 卡片

`WCard` 接受 `title`、`subtitle`、`icon`、`image`、`link`、`footer`，以及
`horizontal` 开关。`WCardList` 是网格容器：用 `cols` 控制列数。

<WCardList :cols="3">
  <WCard title="博客" subtitle="内置">
  从 `/posts/` 收集文章，按日期排序并对列表分页。
  </WCard>
  <WCard title="搜索" subtitle="本地">
  在本地索引每个页面，并随站点发布一个 worker。
  </WCard>
  <WCard title="首页" subtitle="Frontmatter">
  Hero、actions 与特性网格都来自页面 frontmatter。
  </WCard>
</WCardList>

```md
<WCardList :cols="3">
  <WCard title="博客" subtitle="内置">
  从 <code>/posts/</code> 收集文章。
  </WCard>
</WCardList>
```

带链接的卡片渲染为 router link：

<WCardList :cols="2">
  <WCard title="指南" subtitle="从这里开始" link="/guide/">
  安装主题并跑起文档站。
  </WCard>
  <WCard title="配置参考" subtitle="查阅" link="/guide/configuration.md">
  主题理解的每一个选项。
  </WCard>
</WCardList>

## 步骤

`WSteps` 会给子项编号。`start` 可以改变起始编号，`type` 切换标记样式（`default` 或
`simple`）。

<WSteps>
<WStep title="创建站点">
  执行 `npm init vuepress`，或给已有项目加上 VuePress。
</WStep>
<WStep title="安装主题">
  `npm install vuepress-theme-github`
</WStep>
<WStep title="配置">
  在 `.vuepress/config.js` 里把 `githubTheme({ ... })` 作为主题传入。
</WStep>
<WStep title="写内容">
  添加 markdown 文件与 `sidebar` 配置。
</WStep>
</WSteps>

## 徽章

`Badge` 接受 `text` 与 `type`（`tip`、`info`、`warning`、`danger`、`success`、
`default`），以及控制对齐的 `vertical`。

<WBadgeGroup>
  <Badge text="tip" type="tip" />
  <Badge text="info" type="info" />
  <Badge text="warning" type="warning" />
  <Badge text="danger" type="danger" />
  <Badge text="success" type="success" />
  <Badge text="default" type="default" />
</WBadgeGroup>

## 友情链接

`FriendLinks` 渲染一个友链列表。把 `items` 传成 `{ name, link, desc, avatar }` 数组，
或者用打勾清单写在 markdown 里再传进去。

<FriendLinks :items="[
  { name: 'Vue', link: 'https://vuejs.org', desc: '渐进式 JavaScript 框架' },
  { name: 'VuePress', link: 'https://vuepress.vuejs.org', desc: 'Vue 驱动的静态站点生成器' },
  { name: 'Vite', link: 'https://vite.dev', desc: '下一代前端工具链' },
]" />

## 作者卡片

`WAuthor` 渲染一个作者区块：头像、名称、一句话简介，以及一组联系方式。用在「关于」
页或文章末尾。

`links` 的每一项是 `{ name, link, icon? }`。`link` 会按两种方式处理：

- 绝对 URL（`http://` / `https://`）→ 渲染成新窗口打开的外链
- 其它值（例如 QQ 群号）→ 只作为文本展示，**不会**生成点不动的死链

`icon` 是可选的短标签，渲染在名称前面。

<WAuthor
  name="科技酱"
  avatar="https://avatars.githubusercontent.com/u/306192419?v=4"
  description="vuepress-theme-GitHub 的作者，折腾文档站与前端工具链。"
  :links="[
    { name: '作者网站', link: 'https://docs.asoe.cn' },
    { name: 'GitHub', link: 'https://github.com/techjiang/' },
    { name: 'QQ 群', link: '291974598' },
  ]"
/>

想让整站页脚都显示作者与联系方式，改用主题选项 `author`（见
[配置参考](../guide/configuration.md)），不必逐页写组件。
