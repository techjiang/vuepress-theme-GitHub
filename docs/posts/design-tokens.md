---
title: Design tokens from GitHub Primer
date: 2026-02-03
tags:
  - design
  - css
excerpt: Every colour in the theme resolves to a token, and every token has a dark counterpart.
---

# Design tokens from GitHub Primer

Colors are not written inline anywhere. `_variables.scss` declares the light
values from Primer, and the dark block re-declares the same names.

<WNote type="tip" title="Why tokens matter">
  A component only ever names a semantic token. Swapping the whole palette is a
  single-file change.
</WNote>

## The token set

| Token | Light | Dark |
| --- | --- | --- |
| `--github-canvas-default` | `#ffffff` | `#0d1117` |
| `--github-canvas-subtle` | `#f6f8fa` | `#151b23` |
| `--github-border-default` | `#d0d7de` | `#3d444d` |
| `--github-fg-default` | `#1f2328` | `#f0f6fc` |

<WSteps>
<WStep title="Declare light values">
Primer's light palette goes in `:root`.
</WStep>
<WStep title="Override in dark">
`html[data-theme='dark']` re-declares every token that changes.
</WStep>
<WStep title="Use semantic names">
Components reference a token, never a hex value.
</WStep>
</WSteps>
