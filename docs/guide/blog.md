# Blog

The blog needs no page files. Everything is generated from the posts themselves.

## Posts

Put markdown files under `posts/`. The directory name is configurable.

```yaml
---
title: Hello, VuePress
date: 2026-01-12
tags:
  - vuepress
  - release
excerpt: Why this theme exists.
---
```

`date` is optional: when omitted the theme falls back to the git creation time of
the file, so a post is never missing from the archive.

| Frontmatter | Type | Description |
| --- | --- | --- |
| `title` | `string` | Post title |
| `date` | `string \| Date` | Publication date, used for sorting |
| `tags` | `string \| string[]` | Tags, each one gets its own page |
| `excerpt` | `string` | Summary shown in the listing |
| `sticky` | `boolean \| number` | Pin the post, a number sets the order |
| `blog` | `false` | Exclude the file from the blog |

Every post also shows an estimated reading time next to its date. The estimate
is computed at build time (200 words per minute, CJK counted per character) and
localised through `blog.readingTime`:

```js
blog: {
  // `:minutes` is replaced with the count; the default is `:minutes min read`.
  readingTime: '预计阅读 :minutes 分钟',
}
```

## Generated pages

From your posts, the theme creates:

- the listing at `blog.postsPath`, plus `/page/2/`, `/page/3/` … when pagination
  is on
- one page per tag under `blog.tagsPath`
- the tag index at `blog.tagsPath`
- the archives at `blog.archivesPath`, grouped by year and month

Adding a navbar link to `/blog/` is all that is needed to expose it.

Tag pages live at an ASCII slug derived from the tag: lowercase, spaces become
`-`, and anything else is dropped. A tag that loses characters gets a short hash
suffix (`C++` → `c-2ead0510`, `中文标签` → `tag-c42f0ba0`) so two different tags
never collide. The rule is shared by the Node and client sides, which keeps the
generated folder and the link pointing at it in agreement.

## Options

```js
theme: githubTheme({
  blog: {
    postsDir: 'posts',
    postsPath: '/blog/',
    tagsPath: '/blog/tags/',
    archivesPath: '/blog/archives/',
    perPage: 4,
    pagination: true,
    title: 'Blog',
    intro: 'Notes on building this theme.',
  },
})
```

| Option | Default | Description |
| --- | --- | --- |
| `postsDir` | `posts` | Directory the posts are read from |
| `postsPath` | `/blog/` | Route of the generated listing |
| `tagsPath` | `/blog/tags/` | Route of the tag pages |
| `archivesPath` | `/blog/archives/` | Route of the archives |
| `perPage` | `12` | Posts per listing page |
| `pagination` | `true` | Split the listing into pages |
| `title` | `Blog` | Heading of the listing |
| `intro` | `''` | Paragraph under the heading |
| `readingTime` | `:minutes min read` | Label next to a post's date |

Disable the whole blog with `blog: false`.

<WNote type="warning" title="Two locales, one posts folder">
  `postsDir` is relative to the locale folder, so `posts` under `/zh/` means
  `zh/posts/`. Pointing two locales at the *same* folder makes each one list the
  other's posts and generate archives for the other's tags; the theme prints a
  warning at build time rather than failing, because a single shared folder is a
  legitimate, if unusual, setup.
</WNote>

## Views

The theme registers a single layout and picks the blog view from the frontmatter,
so every generated page keeps the same shell — navbar, footer, sidebar.

| `blogView` | Renders |
| --- | --- |
| `blog` | The paginated post listing |
| `tag` | Posts carrying the tag in the route |
| `tags` | All tags with counts |
| `archives` | Posts grouped by year and month |

Set it on any page of your own to reuse one of the views:

```yaml
---
blogView: archives
---
```

## Components

`GithubPostList` and `GithubPostItem` are exported by the theme, so a custom page
can render a listing of its own:

```vue
<script setup>
import { GithubPostList, usePosts } from 'vuepress-theme-github/client'

const posts = usePosts()
</script>

<template>
  <GithubPostList :posts="posts.slice(0, 5)" />
</template>
```
