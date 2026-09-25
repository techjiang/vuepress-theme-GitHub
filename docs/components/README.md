# Components

Every component below is registered globally by the theme. There is nothing to
import and nothing to register.

## Layout components

| Component | Global | Purpose |
| --- | --- | --- |
| `GithubNavbar` | no | Sticky header: brand, navbar links, repo button, color mode toggle |
| `GithubSidebar` | yes | Multi-level sidebar with collapsible groups, or the mobile drawer |
| `GithubToc` | yes | Right hand table of contents, nested and following the scroll position |
| `GithubPageNav` | no | Previous / next links, ordered by the sidebar |
| `GithubPageMeta` | no | Edit link, last updated time, contributor avatars |
| `GithubFooter` | no | Site footer, driven by the `footer` option |

These are composed by the layouts and rarely need to be used by hand. The
sidebar and the table of contents are registered anyway, because a site that
renders its own layout usually wants them.

## Content components

| Component | Purpose |
| --- | --- |
| [`WCard`](/components/content.md#cards) | Content card with optional image, icon and link |
| [`WCardList`](/components/content.md#cards) | Grid wrapper that lays out cards |
| [`WSteps` / `WStep`](/components/content.md#steps) | Numbered walkthrough |
| [`Badge`](/components/content.md#badges) | Inline status badge |
| [`FriendLinks`](/components/content.md#friend-links) | Blogroll grid |
| [`WNote`](/components/containers.md#notes) | Callout for info / tip / warning / danger |
| [`WDetails`](/components/containers.md#details) | Collapsible section |
| [`WRepoCard`](/components/containers.md#repository-card) | GitHub-style repository card |
| [`WMark`](/components/containers.md#mark) | Highlighted inline text |

## Importing instead of using globally

The theme registers the content components above. The blocks the layouts are
built from — the shell, the blog views, the home view — are *not* global, so a
site can compose a layout of its own without colliding with them:

```vue
<script setup>
import { GithubSidebar, GithubToc, GithubPostList } from 'vuepress-theme-github/client'
</script>
```

`GithubPostList` also takes a `posts` prop, so a custom listing can render a
subset:

```vue
<script setup>
import { GithubPostList, usePosts } from 'vuepress-theme-github/client'

const posts = usePosts()
</script>

<template>
  <GithubPostList :posts="posts.slice(0, 5)" />
</template>
```

| Export group | Registered globally? |
| --- | --- |
| Content components (`WCard`, `WNote`, …) | Yes |
| `GithubSidebar`, `GithubToc` | Yes — a custom layout composes them |
| Page blocks (`GithubNavbar`, `GithubPage`, …) | No — import them |
| Blog views (`GithubPostListLayout`, …) | No — selected by `blogView` frontmatter |
| Home blocks (`GithubHome`, …) | No — selected by `home: true` |

## Markdown styling

Everything markdown can produce is styled to match GitHub: headings with
underline rules, striped tables, fenced code blocks, task lists and `<kbd>`.

Inline `code` picks up the neutral muted background, while fenced blocks use the
subtle canvas background — the block style resets the inline padding so the two
never collide.

<kbd>Ctrl</kbd> + <kbd>C</kbd> is rendered from `<kbd>`.
