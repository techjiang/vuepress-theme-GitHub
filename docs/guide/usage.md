# Using the theme

A guided tour of what the theme does with your markdown, from a first page to a
finished site. [Configuration](/guide/configuration.md) is the reference; this
page is the walkthrough.

## 1. The shortest path

```js
// docs/.vuepress/config.js
import { viteBundler } from '@vuepress/bundler-vite'
import { defineUserConfig } from 'vuepress'
import { githubTheme } from 'vuepress-theme-github'

export default defineUserConfig({
  bundler: viteBundler(),
  title: 'My project',
  theme: githubTheme(),
})
```

Anything under `docs/` is now a page with the repository chrome around it.

## 2. A landing page

`docs/README.md` renders as the home view when it carries `home: true`:

```yaml
---
home: true
hero:
  name: My project
  text: Does one thing well
  tagline: And tells you how, in a docs site that reads like a repository.
  image: /images/logo.svg
  actions:
    - text: Get started
      link: /guide/getting-started.md
      theme: brand
    - text: GitHub
      link: https://github.com/you/your-repo
      theme: alt
features:
  - title: Fast
    details: Static output, no runtime.
  - title: Small
    details: One stylesheet, one script.
---
```

Hero fields are all optional; `actions` may also live at the top level. The
markdown body below the frontmatter is rendered under the hero, and `features`
becomes a grid below that.

## 3. Documentation pages

Write markdown. Headings become:

- the page's table of contents on the right
- the anchor targets (`#installation`)
- the previous/next chain, when a sidebar is configured

```yaml
---
title: Installation
sidebarDepth: 3      # how deep the table of contents goes
toc: false           # hide the table of contents on this page
sidebar: false       # hide the sidebar on this page
pageNav: false       # hide previous/next on this page
---
```

## 4. A sidebar

One array applies to every page; an object maps a path prefix to its own array,
and the longest matching prefix wins.

```js
sidebar: {
  '/guide/': [
    { text: 'Introduction', children: ['/guide/README.md', '/guide/install.md'] },
    { text: 'Reference', children: ['/guide/configuration.md'] },
  ],
}
```

Groups are collapsible and the group holding the current page opens by itself.
Items can be plain strings, or objects with `text`, `link`, `icon` and
`children`.

## 5. A blog

Put posts under `posts/`:

```yaml
---
title: Hello
date: 2026-03-01
tags: [release, notes]
excerpt: A short summary for the listing.
---
```

The theme then generates the listing (`/blog/`), a page per tag
(`/blog/tags/release/`), the tag index and the archives. No page files needed.
See [Blog](/guide/blog.md) for pagination, pinning and per-locale blogs.

## 6. Components in markdown

Everything below is registered globally: use it in any markdown file, with no
import.

```md
<WNote type="warning" title="Careful">
  Back up before you migrate.
</WNote>

<WCardList :cols="2">
  <WCard title="Docs" link="/guide/">Read the guide.</WCard>
  <WCard title="Blog" link="/blog/">Release notes.</WCard>
</WCardList>

<WSteps>
  <WStep title="Install">Add the package.</WStep>
  <WStep title="Configure">Point the theme at `githubTheme`.</WStep>
</WSteps>

Status: <Badge type="success">stable</Badge>
```

The full list is in [Components](/components/).

## 7. Navigation

```js
navbar: [
  { text: 'Guide', link: '/guide/' },
  {
    text: 'Components',
    children: [
      { text: 'Overview', link: '/components/' },
      { text: 'Containers', link: '/components/containers.md' },
    ],
  },
  { text: 'Blog', link: '/blog/' },
]
```

One level of `children` per item, rendered as a dropdown. A link may be written
as `/guide/`, `/guide/install.md` or `/guide/README.md` — the three resolve to
the same route.

## 8. Colors

The button in the navbar toggles light and dark. The choice:

- follows the operating system until the reader picks a side
- is stored in `localStorage` under `github-theme-color-scheme`
- is applied by an inline script before the first paint, so there is no flash

`logoDark` swaps the logo for a version that reads on a dark background.

## 9. Search

On by default, entirely local, and it indexes the rendered text of every page.
See [Search](/guide/search.md).

## 10. Locales

Declare the locales twice — once for VuePress, once for the theme — and each
locale gets its own navbar, blog routes and UI strings. See
[Locales](/guide/i18n.md).

## 11. Publishing

```bash
npm ci
npm run docs:build      # → docs/.vuepress/dist
```

Deploy the result to any static host. Set the build image to Node 22.18 or
newer. See [Deployment](/guide/deployment.md) for the host-by-host notes.

## Next

- [Configuration](/guide/configuration.md) — every option, with types
- [Blog](/guide/blog.md) — posts, tags, archives, pagination
- [Components](/components/) — the component library
- [Testing](/guide/testing.md) — the four test layers
- [Development](/guide/development.md) — how the theme is put together
