# vuepress-theme-GitHub

A GitHub-style theme for VuePress 2. Documentation that looks like a GitHub
repository: a repository header, a file tree, a readme body, and a page table of
contents.

## Features

- Sticky repository header with logo, navbar links, repo button, and a color mode toggle
- Readme typography modelled on `github-markdown-css` (headings, tables, task lists, `kbd`)
- Collapsible file tree sidebar with indent guides, and previous/next navigation
- Table of contents that follows the rendered headings
- Light and dark color schemes from GitHub Primer, following the system preference
- Edit links for GitHub, GitLab, Gitee, Bitbucket, and CNB repositories
- Last updated time and contributor avatars via `@vuepress/plugin-git`

## Install

```bash
npm install vuepress@2.0.0-rc.31 vuepress-theme-github
```

> `vuepress` is a peer dependency. The theme is tested against `2.0.0-rc.31`.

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
    navbar: [{ text: 'Guide', link: '/guide/' }],
    sidebar: {
      '/guide/': [
        { text: 'Guide', children: ['/guide/README.md', '/guide/setup.md'] },
      ],
    },
  }),
})
```

## Options

Options can be set at the top level and overridden per locale.

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `repo` | `string` | `null` | Repository URL, used by the repo button and edit link |
| `navbar` | `array` | `[]` | Navbar links |
| `sidebar` | `array \| object` | `false` | Sidebar items, or a map keyed by path prefix |
| `sidebarDepth` | `number` | `2` | Heading depth used by the sidebar and table of contents |
| `logo` | `string` | `null` | Logo shown next to the title |
| `editLink` | `boolean` | `true` | Show the edit link in the page footer |
| `editLinkText` | `string` | `Edit this page` | Label of the edit link |
| `editLinkPattern` | `string` | `null` | Custom href pattern for the edit link |
| `lastUpdated` | `boolean` | `true` | Show the last updated date |
| `contributors` | `boolean` | `true` | Show contributor avatars |
| `docsDir` | `string` | `docs` | Docs directory inside the repository |
| `docsBranch` | `string` | `main` | Branch the docs live on |
| `notFound` | `string[]` | built in | Lines shown on the 404 page |
| `hostname` | `string` | `null` | Site hostname, enables SEO and sitemap |
| `themePlugins` | `object` | `{}` | Enable or configure the bundled plugins |

See the [documentation site](./docs) for the full guide and the
[configuration reference](./docs/guide/configuration.md).

## Commands

```bash
npm install          # install dependencies
npm run build        # build the theme into lib/
npm run docs:dev     # run the documentation site locally
npm run docs:build   # build the documentation site
```

## Development notes

- The theme source lives in `src/`; `npm run build` copies it to `lib/`, which is
  what gets published. There is no compilation step, because the sources are
  plain ESM and `.vue` files that VuePress compiles at site build time.
- `docs/` is a working VuePress site that consumes the theme from `lib/`, so run
  `npm run build` before `npm run docs:dev`.
- The content wrapper carries the `vp-content` attribute on purpose:
  `useHeaders` from `@vuepress/helper` scans `[vp-content] h1 ... h6` to build
  the table of contents.

## License

[MIT](./LICENSE)
