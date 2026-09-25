# vuepress-theme-GitHub

A GitHub-style theme for VuePress 2. Documentation that looks like a GitHub
repository: a repository header, a file tree, a readme body, and a page table of
contents — plus a blog, a frontmatter-driven home page and a small component
library.

## Architecture

The theme is **standalone**. It does not extend `@vuepress/theme-default`, and
it does not depend on `sass-palette`; every layout is owned by this package. The
only required dependencies are `vuepress`, `@vuepress/bundler-vite` and `sass`.

That choice buys three things:

- no `sass-palette` deprecation warnings leaking in from the default theme
- no API drift when the default theme moves between release candidates
- one place to change when GitHub's design tokens move

```
src/
├── node/
│   ├── githubTheme.js            theme entry: hooks, plugins, page generation
│   └── utils/                    locale defaults, post collection, blog pages, plugins
└── client/
    ├── layouts/                  Layout, NotFound
    ├── components/               navbar, sidebar, toc, blog, home, content components
    ├── composables/              theme data, sidebar, headers, blog data, dark mode
    ├── utils/                    link / sidebar / page-nav / locale resolution
    └── styles/                   GitHub Primer tokens and the SCSS for every block

test/i18n/                        fixture site: a nested locale that moves its blog
scripts/                          build, clean, lint-adjacent and the three test suites
```

## Features

- **Repository chrome** — sticky header with logo, navbar links (one dropdown
  level), repo button and a color mode toggle
- **Docs** — multi-level collapsible sidebar, right hand table of contents,
  previous/next navigation, local full-text search
- **Blog** — posts collected from `/posts/`, sorted by date, with tag pages, a
  tag index, archives and pagination, all generated at build time
- **Home** — hero, actions and a feature grid, driven purely by frontmatter
- **Components** — `WCard`, `WCardList`, `WSteps`, `WStep`, `Badge`, `WNote`,
  `WDetails`, `WMark`, `WRepoCard`, `FriendLinks`, registered globally
- **Readme typography** — headings with underline rules, striped tables, task
  lists, `kbd`, `details`, and code blocks with a copy button
- **Page footer** — edit link for GitHub, GitLab, Gitee, Bitbucket and CNB, plus
  last-updated time and contributor avatars
- **Light and dark** — GitHub Primer palettes, following the system preference
  with a persisted manual override
- **Multilingual** — per-locale chrome, per-locale blogs and translated UI
  strings, with a language dropdown in the navbar
- **Reachable** — skip link, landmarks, labelled controls, visible focus, an
  Escape-closable mobile drawer, and a `prefers-reduced-motion` fallback

## Install

```bash
npm install vuepress@2.0.0-rc.31 vuepress-theme-github
```

> `vuepress` is a peer dependency. The theme is tested against `2.0.0-rc.31`,
> which itself requires **Node.js >= 22.18.0** — the same floor as the theme's
> own `engines` field, so pin your build image to Node 22 (or newer).

## Usage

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
    docsDir: 'docs',
    docsBranch: 'main',
    navbar: [
      { text: 'Guide', link: '/guide/' },
      { text: 'Blog', link: '/blog/' },
    ],
    sidebar: {
      '/guide/': [
        { text: 'Introduction', children: ['/guide/README.md', '/guide/setup.md'] },
      ],
    },
    blog: { perPage: 10 },
  }),
})
```

## Options

Options can be set at the top level and overridden per locale.

### Site

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `hostname` | `string` | `null` | Site origin; enables SEO, sitemap and the feed |
| `logo` | `string` | `null` | Logo shown in the navbar |
| `logoDark` | `string` | `null` | Logo used in dark mode |
| `repo` | `string` | `null` | Repository URL for the repo button and edit link |
| `docsDir` | `string` | `docs` | Docs directory inside the repository |
| `docsBranch` | `string` | `main` | Branch the docs live on |
| `footer` | `object` | `null` | `{ message, copyright }` for the site footer |
| `search` | `boolean \| object` | `true` | Local search index |

### Layout

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `navbar` | `array` | `[]` | Navbar links, one level of `children` |
| `sidebar` | `array \| object` | `false` | Sidebar items, or a map keyed by path prefix |
| `sidebarExtra` | `array` | `[]` | Items appended after the resolved sidebar |
| `sidebarDepth` | `number` | `2` | How deep the table of contents goes (`2`–`6`) |
| `notFound` | `string[]` | built in | Lines shown on the 404 page |
| `backToTop` | `boolean` | `true` | Show the back-to-top button |
| `toggleColorMode` | `boolean` | `true` | Show the color mode toggle |
| `tocTitle` | `string` | `On this page` | Heading above the table of contents |
| `skipToContent` | `string` | `Skip to content` | Label of the skip link |
| `toggleSidebar` | `string` | `Toggle sidebar` | Label of the navigation toggle and the drawer |
| `sidebarLabel` | `string` | site title + `navigation` | Accessible name of the sidebar landmark |

### Page footer

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `editLink` | `boolean` | `true` | Show the edit link |
| `editLinkText` | `string` | `Edit this page` | Label of the edit link |
| `editLinkPattern` | `string` | `null` | Custom href pattern |
| `lastUpdated` | `boolean` | `true` | Show the last updated time |
| `contributors` | `boolean` | `true` | Show contributor avatars |

### Blog

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `blog` | `object \| false` | see below | Blog options, `false` to disable |
| `blog.postsDir` | `string` | `posts` | Directory posts are read from |
| `blog.postsPath` | `string` | `/blog/` | Route of the generated listing |
| `blog.tagsPath` | `string` | `/blog/tags/` | Route of the tag pages |
| `blog.archivesPath` | `string` | `/blog/archives/` | Route of the archives |
| `blog.perPage` | `number` | `12` | Posts per listing page |
| `blog.pagination` | `boolean` | `true` | Split the listing into pages |
| `blog.readingTime` | `string` | `:minutes min read` | Label next to the date, `:minutes` is replaced |

### Plugins

`themePlugins` switches bundled behaviour on and off, or passes options through.

```js
themePlugins: {
  shiki: { themes: { light: 'github-light', dark: 'github-dark' } },
  mediumZoom: false,
}
```

Keys: `activeHeaderLinks`, `autoFrontmatter`, `backToTop`, `catalog`,
`copyCode`, `feed`, `git`, `linksCheck`, `mediumZoom`, `nprogress`, `prismjs`,
`seo`, `shiki`, `sitemap`.

## Frontmatter

```yaml
---
title: Custom title
home: true          # renders the home layout
blogView: archives  # renders a blog view inside the normal shell
sidebar: false
toc: false
pageNav: false
meta: false
---
```

Blog posts use `title`, `date`, `tags`, `excerpt` and `sticky`. When `date` is
omitted the theme falls back to the git creation time of the file, and an
estimated reading time is shown next to it.

## Commands

```bash
npm install          # install dependencies
npm run build        # build the theme into lib/
npm run lint         # ESLint over src/, docs/ and scripts/
npm test             # unit tests for the pure helpers
npm run test:build   # builds the fixture site and asserts the generated output
npm run test:browser # drives the built fixture in Chromium
npm run test:all     # all four, in order
npm run docs:dev     # build the theme, then serve the documentation site
npm run docs:build   # build the theme, then build the documentation site
```

`npm run test:browser` needs `npx playwright install chromium` once. Lint, unit
tests and the integration suite all run in CI before the builds.

The layers exist because each catches a different class of bug: a build that
prints `success` can still have generated a page nobody links to, and a page that
links correctly can still throw on the client. See
[Testing](./docs/guide/testing.md).

## Deployment

The site is a regular VuePress site: build the theme, then the site, and publish
`docs/.vuepress/dist`.

```bash
npm ci
npm run docs:build
# output: docs/.vuepress/dist
```

`docs:build` builds the theme into `lib/` before it builds the site, because the
docs import the theme from that generated directory. A host whose build command
is a bare `vuepress build docs` fails on the missing theme with
`Could not resolve '../../lib/node/index.js'` — point it at `npm run docs:build`,
or prefix it with `npm run build`.

Use Node 22.18 or newer. That is the floor VuePress `2.0.0-rc.31` declares, and
the transitive tree (Vite 8, `@vueuse/core`) raises it well above Node 18. Older
runtimes fail inside `npm install` before the theme is built.

> Deploy the branch that contains the theme. This repository's `main` branch
> holds only a bootstrap commit, so a deploy that targets `main` fails on the
> missing `package.json`. If the host reports `CNB not authorized`, the host has
> no read access to the repository — connect it with a token or make the
> repository public.

Per-host settings and the common static build failures are covered in
[Deployment](./docs/guide/deployment.md).

## Localization

`docs/` and `test/i18n/` are both single-locale sites, but the theme is not. A
nested locale keeps its own chrome, its own blog routes and its own posts —
`postsDir` is resolved relative to the locale folder, and each locale only lists
the posts that belong to it.

```js
theme: githubTheme({
  navbar: [{ text: 'Guide', link: '/guide/' }],
  locales: {
    '/zh/': {
      selectLanguageText: '语言',
      navbar: [{ text: '指南', link: '/zh/guide/' }],
      blog: {
        postsPath: '/zh/blog/',
        tagsPath: '/zh/blog/tags/',
        archivesPath: '/zh/blog/archives/',
      },
    },
  },
})
```

See [Locales](./docs/guide/i18n.md) for the full guide and the string table.

## Development notes

- The theme source lives in `src/`; `npm run build` copies it to `lib/`, which is
  what gets published. There is no compilation step, because the sources are
  plain ESM and `.vue` files that VuePress compiles at site build time.
- `docs/` is a working VuePress site that consumes the theme from `lib/`. Both
  `docs:dev` and `docs:build` run `node scripts/build.mjs` first, so the two
  never see a stale or missing theme.
- The markdown renderer nests heading text *inside* `.header-anchor`, so the
  table of contents must not ignore that selector when reading titles.
- Blog pages are generated in the `onInitialized` hook and pushed into
  `app.pages`; `createPage` alone does not register a route.
- Tag archive slugs are restricted to `[a-z0-9-]` (see `src/node/utils/slugify.js`).
  VuePress resolves a page path with
  `encodeURI(path.split('/').map(sanitizeFileName).join('/'))`, so a slug
  containing `+`, `%` or non-ASCII characters produces a folder that the link
  pointing at it can never reach. Tags that lose characters get a short hash
  suffix so two tags cannot collapse onto one archive.
- `resolveHref` resolves root-relative routes through VuePress' own
  `inferRoutePath`, because a hand written rule gets `/guide/README.md` wrong:
  that link is served at `/guide/`, not `/guide/README.html`. Pure anchors
  (`#faq`), queries (`?q=1`) and relative links must pass through untouched, or
  the link stops resolving.
- The table of contents is built from the rendered DOM, which only exists on the
  client, so `Layout` renders it inside `<ClientOnly>`. Rendering it on the
  server emits an empty `<nav>` that the client then fills in — a hydration
  mismatch. Its active entry is computed from the scroll position rather than an
  `IntersectionObserver`, which only reports the headings currently on screen.

## Documentation

| Page | What it covers |
| --- | --- |
| [Guide](./docs/guide/README.md) | Overview and architecture |
| [Getting started](./docs/guide/getting-started.md) | Install and configure |
| [Using the theme](./docs/guide/usage.md) | A guided tour of every feature |
| [Configuration](./docs/guide/configuration.md) | Every option, with types |
| [Blog](./docs/guide/blog.md) | Posts, tags, archives, pagination |
| [Locales](./docs/guide/i18n.md) | Multilingual sites |
| [Deployment](./docs/guide/deployment.md) | Static hosts and common failures |
| [Development](./docs/guide/development.md) | How the theme is built internally |
| [Testing](./docs/guide/testing.md) | The four test layers |

## License

[MIT](./LICENSE)
