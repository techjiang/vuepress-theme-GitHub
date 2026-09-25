# Components

The theme renders a small, fixed set of components. None of them need to be
registered by hand.

## Layout

The default layout is `Layout.vue`. It composes a sticky header, an optional
sidebar, and the page body.

## Markdown

Every markdown feature VuePress supports is styled to match GitHub: headings with
underline rules, tables with striped rows, fenced code blocks, task lists, and
`<kbd>` keys.

Inline `code` picks up the neutral muted background; fenced blocks get the
subtle canvas background instead. The two never collide because the block style
resets the inline padding.

<kbd>Ctrl</kbd> + <kbd>C</kbd> is rendered from `<kbd>`.
