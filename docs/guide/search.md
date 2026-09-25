# Search

Search is local: an index is built at build time, shipped with the site, and
queried from a web worker. No third-party service is involved.

## Enable

Search is on by default. Turn it off globally or shape it per option:

```js
theme: githubTheme({
  search: {
    indexContent: true,
    suggestion: true,
    searchDelay: 150,
    hotKeys: [{ key: 'k', ctrl: true }],
  },
})
```

`search: false` removes the index and the search box.

## How it works

`@vuepress/plugin-slimsearch` walks every page, tokenises it and writes a
`slimsearch.worker.js` next to the site. The search box in the navbar opens a
modal, and the modal talks to that worker — so keystrokes never block rendering.

<WNote type="info" title="Styling comes from the theme">
  The plugin's own stylesheet is deliberately not imported: the theme ships an
  equivalent one rewritten against the GitHub tokens, so the modal matches the
  rest of the site in both color schemes.
</WNote>

## Result behaviour

- Results are grouped per page and jump to the exact heading
- Recent queries and recent results are kept in local storage
- `Ctrl` + `K` or `Ctrl` + `/` focuses the input
- An empty query shows the history instead of a blank panel
