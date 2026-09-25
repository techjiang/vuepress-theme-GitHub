---
title: Writing content with the built-in components
date: 2026-03-01
tags:
  - components
  - markdown
excerpt: Cards, steps, badges and friend links, available in any markdown file.
---

# Writing content with the built-in components

Every component is registered globally, so markdown can use it as-is.

## Cards

<WCardList :cols="2">
  <WCard title="Zero config" subtitle="Layouts">
  The sidebar, table of contents and previous/next links are all derived from
  the same config the theme already reads.
  </WCard>
  <WCard title="Dark mode" subtitle="Appearance">
  Following the system preference by default, with a manual toggle that persists.
  </WCard>
</WCardList>

## Badges

Inline badges work mid-sentence.

- Sidebar <Badge text="stable" type="tip" />
- Search <Badge text="new" type="info" />
- Blog <Badge text="beta" type="warning" />

## Steps

<WSteps>
<WStep title="Install the theme">
Add `vuepress-theme-github` to the project.
</WStep>
<WStep title="Point the config at it">
Pass `githubTheme({ ... })` as the theme.
</WStep>
<WStep title="Write markdown">
Everything else is markdown.
</WStep>
</WSteps>

## Collapsible sections

<WDetails title="A tiny markdown tip">
Fenced code blocks get a copy button from `@vuepress/plugin-copy-code`, so the
button follows the block only when it is hovered.
</WDetails>
