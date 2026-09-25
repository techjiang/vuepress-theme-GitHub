# Configuration

All options can be set at the top level and overridden per locale.

## Site options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `hostname` | `string` | `null` | Site origin. Enables SEO, sitemap and the RSS feed |
| `logo` | `string` | `null` | Logo in the navbar |
| `logoDark` | `string` | `null` | Logo used in dark mode |
| `repo` | `string` | `null` | Repository URL for the repo button and the edit link |
| `docsDir` | `string` | `docs` | Directory of the docs inside the repository |
| `docsBranch` | `string` | `main` | Branch the docs live on |
| `locales` | `object` | `{}` | Per-locale overrides |
| `themePlugins` | `object` | `{}` | Enable or configure the bundled plugins |

## Layout options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `navbar` | `array` | `[]` | Navbar links, supports one level of `children` |
| `sidebar` | `array \| object` | `false` | Sidebar items, or a map keyed by path prefix |
| `sidebarExtra` | `array` | `[]` | Items appended after the resolved sidebar |
| `sidebarDepth` | `number` | `2` | How deep the table of contents goes (`2`–`6`) |
| `notFound` | `string[]` | built in | Lines shown on the 404 page |
| `backToTop` | `boolean` | `true` | Show the back-to-top button |
| `toggleColorMode` | `boolean` | `true` | Show the color mode toggle |
| `footer` | `object` | `null` | `{ message, copyright }` rendered in the site footer |
| `search` | `boolean \| object` | `true` | Local search, see [Search](/guide/search.md) |
| `blog` | `object \| false` | see [Blog](/guide/blog.md) | Blog options, `false` to disable |
| `numbered` | `boolean` | `true` | Number nested headings in the table of contents |

## Localization options

See [Locales](/guide/i18n.md) for the full list. The short version:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `selectLanguageText` | `string` | `Languages` | Label of the language dropdown |
| `tocTitle` | `string` | `On this page` | Heading above the table of contents |
| `skipToContent` | `string` | `Skip to content` | Label of the skip link |
| `toggleSidebar` | `string` | `Toggle sidebar` | Label of the navigation toggle and the mobile drawer |
| `sidebarLabel` | `string` | site title + `navigation` | Accessible name of the sidebar landmark |
| `backToTop` | `string` | `Back to top` | Back-to-top button label |
| `blog.*` | `object` | see [Blog](/guide/blog.md) | Blog headings and labels |

## Page footer options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `editLink` | `boolean` | `true` | Show the edit link |
| `editLinkText` | `string` | `Edit this page` | Label of the edit link |
| `editLinkPattern` | `string` | `null` | Custom href pattern |
| `lastUpdated` | `boolean` | `true` | Show the last updated time |
| `contributors` | `boolean` | `true` | Show contributor avatars |

## Table of contents

The table on the right is generated from the headings the page actually
rendered, so it can never list a section that was not generated.

- `sidebarDepth` decides how deep it goes (`2`–`6`). It always starts at `h2`,
  because `h1` is the page title.
- Deeper headings are nested into a tree and stay in the DOM even while
  collapsed, so every entry keeps its anchor.
- `numbered: true` (the default) prefixes nested headings with their outline
  number, GitHub style: `1.1`, `1.2`, `2.1`. A heading that already starts with a
  number is left alone, as is the first heading of a page — the same shape
  GitHub produces.
- `toc: false` in a page's frontmatter hides the table for that page.

## Navbar

An item is either a link or a group. A group opens a dropdown.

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
]
```

## Sidebar

An array applies everywhere. An object maps a path prefix to its own array; the
longest matching prefix wins.

```js
sidebar: {
  '/guide/': [
    { text: 'Introduction', children: ['/guide/README.md', '/guide/getting-started.md'] },
    { text: 'Reference', children: ['/guide/configuration.md'] },
  ],
}
```

Sidebar items may be plain strings, or objects with `text`, `link` and
`children`. Groups are collapsible, and the group containing the current page
opens automatically.

## Frontmatter

Every option above can be overridden per page.

```yaml
---
title: Custom title
sidebar: false
toc: false
pageNav: false
meta: false
editLink: false
lastUpdated: false
---
```

| Key | Default | Description |
| --- | --- | --- |
| `home` | `false` | Render the home layout |
| `blogView` | `page` | Blog view: one of `blog`, `tag`, `tags`, `archives` |
| `sidebar` | theme value | Sidebar config for this page, `false` to hide it |
| `toc` | `true` | Show the table of contents |
| `pageNav` | `true` | Show previous / next |
| `meta` | `true` | Show the page footer |
| `title` | from markdown | Page title |
| `description` | `null` | Subtitle under the page title |

## Plugins

`themePlugins` switches bundled behaviour on and off, or passes options through.
Set a key to `false` to disable it.

| Key | Default | Plugin |
| --- | --- | --- |
| `activeHeaderLinks` | enabled | `@vuepress/plugin-active-header-links` |
| `autoFrontmatter` | enabled | `@vuepress/plugin-auto-frontmatter` |
| `backToTop` | enabled | `@vuepress/plugin-back-to-top` |
| `catalog` | enabled | `@vuepress/plugin-catalog`, posts dir excluded |
| `copyCode` | enabled | `@vuepress/plugin-copy-code` |
| `feed` | with hostname | `@vuepress/plugin-feed` |
| `git` | enabled | `@vuepress/plugin-git` |
| `linksCheck` | enabled | `@vuepress/plugin-links-check` |
| `mediumZoom` | enabled | `@vuepress/plugin-medium-zoom` |
| `nprogress` | enabled | `@vuepress/plugin-nprogress` |
| `prismjs` | enabled | `@vuepress/plugin-prismjs` |
| `seo` | with hostname | `@vuepress/plugin-seo` |
| `shiki` | enabled | `@vuepress/plugin-shiki` |
| `sitemap` | with hostname | `@vuepress/plugin-sitemap` |

```js
themePlugins: {
  shiki: { themes: { light: 'github-light', dark: 'github-dark' } },
  mediumZoom: false,
}
```

## Locales

```js
theme: githubTheme({
  navbar: [{ text: 'Guide', link: '/guide/' }],
  locales: {
    '/zh/': {
      selectLanguageText: '选择语言',
      navbar: [{ text: '指南', link: '/zh/guide/' }],
      sidebar: { '/zh/guide/': ['/zh/guide/README.md'] },
    },
  },
})
```

Site level `locales` (title, description, lang) stay in the VuePress config; the
theme only reads the theme options.
