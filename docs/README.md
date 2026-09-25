---
home: true
hero:
  name: vuepress-theme-GitHub
  text: Docs that look like a repository
  tagline: A standalone VuePress 2 theme built entirely from GitHub Primer tokens.
  image: /images/logo.svg
  actions:
    - text: Get started
      link: /guide/getting-started.md
      theme: brand
    - text: Components
      link: /components/
      theme: alt
features:
  - title: Repository look
    details: Sticky header, file-tree sidebar, readme typography and a page table of contents, all taken from GitHub Primer.
  - title: Documentation site
    details: Multi-level sidebar, right hand table of contents, previous/next navigation and local full-text search.
  - title: Blog included
    details: Posts collected from /posts/, sorted by date, with tag pages, archives and pagination.
  - title: Frontmatter home
    details: Hero, actions and feature grid are driven entirely by frontmatter.
  - title: Component library
    details: Cards, steps, badges, callouts and friend links, globally registered and ready in markdown.
  - title: Standalone architecture
    details: No dependency on the default theme. Only vuepress, the Vite bundler and sass.
---

## Why another GitHub theme?

Because the theme is standalone. It does not extend `@vuepress/theme-default`, so
it carries none of that theme's `sass-palette` deprecation warnings and none of
its release-candidate API drift. The whole layout is owned here.

```bash
npm install vuepress-theme-github
```

Head to the [guide](/guide/) to install it, or jump straight to the
[configuration reference](/guide/configuration.md).
