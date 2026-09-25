---
title: Hello, VuePress
date: 2026-01-12
tags:
  - vuepress
  - release
excerpt: Why this theme exists, and what "standalone" buys us.
---

# Hello, VuePress

This theme started as a fork of the default VuePress theme, and outgrew it. The
default theme ships a `sass-palette` based design system that predates the
current release candidates; extending it meant inheriting deprecation warnings
and an API surface that kept drifting between `rc`s.

So the theme was rewritten from scratch.

## What "standalone" means

- No `extends: '@vuepress/theme-default'`
- Every layout — navbar, sidebar, toc, home, blog, 404 — lives in this package
- The only runtime dependencies are `vuepress`, `@vuepress/bundler-vite` and `sass`
- Behaviour plugins (search, git, seo, shiki) are composed, not inherited

The upside is control: when GitHub changes its design tokens, one file changes.

```js
export default defineUserConfig({
  theme: githubTheme({ repo: 'https://github.com/you/repo' }),
})
```
