# Containers

## Notes

`WNote` renders a callout. `type` is one of `info`, `tip`, `warning`, `danger`,
`important` or `note`.

<WNote type="info" title="Information">
  The theme ships no CSS framework; every callout is a few lines of SCSS.
</WNote>

<WNote type="tip" title="Tip">
  Pass `title` to add a heading, or leave it out for a plain callout.
</WNote>

<WNote type="warning" title="Warning">
  The `sidebar` option is resolved per locale. Set it under `locales` when the
  site is translated.
</WNote>

<WNote type="danger" title="Danger">
  Deleting a post removes it from the listing, the tag pages and the archives on
  the next build.
</WNote>

## Details

`WDetails` maps to a native `<details>` element, so it works without JavaScript.

<WDetails title="Why native details?">
Because the browser already implements it, keyboard support and all.
</WDetails>

## Repository card

`WRepoCard` renders a GitHub-style repository card from a `owner/repo` slug or a
full URL.

<WRepoCard
  repo="vuepress/core"
  description="Vue-Powered Static Site Generator"
  language="TypeScript"
  stars="2.9k"
  forks="417"
/>

## Mark

`WMark` highlights inline text. `type` is `background` (default) or `underline`.

The theme keeps <WMark>every colour in a token</WMark> so the palette can be
replaced in one file. <WMark type="underline">Underline mode</WMark> works the
same way.
