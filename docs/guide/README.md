# Guide

The theme makes a VuePress site read like a GitHub repository: a header, a file
tree on the left, a readme in the middle, and a table of contents on the right.

## What is in the box

| Area | What you get |
| --- | --- |
| Documentation | Multi-level sidebar, table of contents, previous/next, local search |
| Blog | Post list, tag pages, archives, pagination |
| Home | Frontmatter-driven hero, actions and features |
| Components | `WCard`, `WSteps`, `Badge`, `FriendLinks`, `WNote`, `WRepoCard` |
| Locales | Per-locale chrome, per-locale blogs, translated UI strings |

## Sections

- [Getting started](/guide/getting-started.md) — install and wire up the theme
- [Using the theme](/guide/usage.md) — a guided tour from first page to finished site
- [Configuration](/guide/configuration.md) — every option the theme understands
- [Blog](/guide/blog.md) — how posts become listings, tags and archives
- [Search](/guide/search.md) — the local search index and its options
- [Locales](/guide/i18n.md) — multilingual sites and translated chrome
- [Deployment](/guide/deployment.md) — static hosts and the common failures
- [Development](/guide/development.md) — how the theme is put together inside
- [Testing](/guide/testing.md) — the four test layers and the fixture site

## Architecture

The theme is standalone. It does not extend another theme, and it does not rely
on a design system package: layouts, components and styles all live here.

```
src/
├── node/       theme entry, blog page generation, plugin assembly
└── client/
    ├── layouts/     Layout, NotFound
    ├── components/  navbar, sidebar, toc, blog, home, content components
    ├── composables/ theme data, sidebar, blog data, dark mode
    ├── utils/       link resolution, sidebar resolution, edit links
    └── styles/      Primer tokens and the SCSS for every block
```

<WNote type="tip" title="Only three runtime dependencies">
  `vuepress`, `@vuepress/bundler-vite` and `sass`. Everything else is an optional
  behaviour plugin that can be switched off in `themePlugins`.
</WNote>
