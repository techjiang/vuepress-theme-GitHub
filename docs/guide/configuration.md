# Configuration

Every option is accepted at the top level and per locale.

## Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `repo` | `string` | `null` | Repository URL, used by the repo button and edit link |
| `navbar` | `array` | `[]` | Navbar links |
| `sidebar` | `array \| object` | `false` | Sidebar items, or a map keyed by path prefix |
| `sidebarDepth` | `number` | `2` | Heading depth shown in the sidebar and table of contents |
| `logo` | `string` | `null` | Logo shown next to the title |
| `editLink` | `boolean` | `true` | Show the edit link in the page footer |
| `editLinkPattern` | `string` | `null` | Custom href pattern for the edit link |
| `lastUpdated` | `boolean` | `true` | Show the last updated date |
| `contributors` | `boolean` | `true` | Show contributor avatars |
| `docsDir` | `string` | `docs` | Docs directory inside the repository |
| `docsBranch` | `string` | `main` | Branch the docs live on |
| `notFound` | `string[]` | built in | Lines shown on the 404 page |

## Custom edit links

When the repository host is not recognised, pass `editLinkPattern`:

```js
githubTheme({
  repo: 'https://git.example.com/team/project',
  editLinkPattern: ':repo/-/edit/:branch/:path',
})
```

Placeholders: `:repo`, `:branch`, `:docsDir`, `:path`.

## Locale options

Options can be set per locale, and the root locale falls back to the top level:

```js
githubTheme({
  locales: {
    '/': { navbar: [{ text: 'Guide', link: '/guide/' }] },
    '/zh/': { navbar: [{ text: '指南', link: '/zh/guide/' }] },
  },
})
```

## Disabling plugins

Individual bundled plugins can be turned off:

```js
githubTheme({
  themePlugins: {
    prismjs: false, // use shiki instead
    mediumZoom: false,
    seo: false,
  },
})
```
