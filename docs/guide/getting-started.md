# Getting started

## Install

```bash
npm install vuepress@2.0.0-rc.31 vuepress-theme-github
```

`vuepress` is a peer dependency. The theme is tested against `2.0.0-rc.31`.

## Configure

```js
// docs/.vuepress/config.js
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from 'vuepress-theme-github'

export default defineUserConfig({
  bundler: viteBundler(),
  title: 'My project',
  theme: githubTheme({
    repo: 'https://github.com/you/your-repo',
    navbar: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Blog', link: '/blog/' },
    ],
    sidebar: {
      '/guide/': ['/guide/README.md', '/guide/setup.md'],
    },
  }),
})
```

## Commands

```bash
npm run docs:dev     # build the theme, then start the dev server
npm run docs:build   # build the theme, then the production site
```

## Directory layout

```
docs/
├── .vuepress/
│   └── config.js
├── posts/            # blog posts, one markdown file each
├── guide/
│   └── README.md
└── README.md         # home page (set `home: true` in frontmatter)
```

Pages under `posts/` are picked up automatically: the theme generates the blog
index, one page per tag, the tag index and the archives. See
[Blog](/guide/blog.md).

<WSteps>
<WStep title="Install the package">
Add `vuepress` and `vuepress-theme-github`.
</WStep>
<WStep title="Create the config">
Point `.vuepress/config.js` at `githubTheme`.
</WStep>
<WStep title="Add content">
Write markdown. Set `home: true` on the landing page.
</WStep>
<WStep title="Run the dev server">
`vuepress dev docs`
</WStep>
</WSteps>
