# 容器组件

## 提示块

`WNote` 渲染一个提示块。`type` 是 `info`、`tip`、`warning`、`danger`、`important` 或
`note` 之一。

<WNote type="info" title="信息">
  主题不附带任何 CSS 框架；每个提示块都只是几行 SCSS。
</WNote>

<WNote type="tip" title="提示">
  传 `title` 会增加一个标题，不传就是纯提示块。
</WNote>

<WNote type="warning" title="注意">
  `sidebar` 选项按 locale 解析。站点有翻译时，请在 `locales` 里设置。
</WNote>

<WNote type="danger" title="危险">
  删除一篇文章后，它会在下一次构建时从列表、标签页与归档中一并消失。
</WNote>

## 折叠块

`WDetails` 映射到原生 `<details>` 元素，所以不依赖 JavaScript 也能用。

<WDetails title="为什么用原生 details？">
因为浏览器已经实现了它，连键盘支持一起给了。
</WDetails>

## 仓库卡片

`WRepoCard` 从 `owner/repo` slug 或完整 URL 渲染一张 GitHub 风格仓库卡片。

<WRepoCard
  repo="vuepress/core"
  description="Vue 驱动的静态站点生成器"
  language="TypeScript"
  stars="2.9k"
  forks="417"
/>

## 高亮

`WMark` 高亮行内文字。`type` 是 `background`（默认）或 `underline`。

主题把 <WMark>每一种颜色都放在 token 里</WMark>，所以整套配色可以在一个文件里替换。
<WMark type="underline">下划线模式</WMark> 的用法相同。
