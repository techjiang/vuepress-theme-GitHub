# Components

Every component below is registered globally by the theme. There is nothing to
import and nothing to register.

## Layout components

| Component | Purpose |
| --- | --- |
| `GithubNavbar` | Sticky header: brand, navbar links, repo button, color mode toggle |
| `GithubSidebar` | Multi-level sidebar with collapsible groups |
| `GithubToc` | Right hand table of contents, follows the scroll position |
| `GithubPageNav` | Previous / next links, ordered by the sidebar |
| `GithubPageMeta` | Edit link, last updated time, contributor avatars |
| `GithubFooter` | Site footer, driven by the `footer` option |

These are composed by the layouts and rarely need to be used by hand.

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

## Markdown styling

Everything markdown can produce is styled to match GitHub: headings with
underline rules, striped tables, fenced code blocks, task lists and `<kbd>`.

Inline `code` picks up the neutral muted background, while fenced blocks use the
subtle canvas background — the block style resets the inline padding so the two
never collide.

<kbd>Ctrl</kbd> + <kbd>C</kbd> is rendered from `<kbd>`.
