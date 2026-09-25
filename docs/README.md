---
home: true
---

# vuepress-theme-GitHub

Documentation that looks like a GitHub repository.

- Repository header with logo, navbar links, and an **Edit on GitHub** button
- Readme-style typography that mirrors `github-markdown-css`
- Collapsible sidebar, page table of contents, and previous/next navigation
- Light and dark color schemes that follow the system preference

## Quick start

```bash
npm install vuepress@2.0.0-rc.31 vuepress-theme-github
```

```js
// docs/.vuepress/config.js
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from 'vuepress-theme-github'

export default defineUserConfig({
  bundler: viteBundler(),
  theme: githubTheme({
    repo: 'https://github.com/you/your-repo',
    navbar: [{ text: 'Guide', link: '/guide/' }],
    sidebar: { '/guide/': ['/guide/README.md', '/guide/setup.md'] },
  }),
})
```

Head to the [guide](/guide/) to see how it fits together.
